/**
 * Les assets du Sablier gardés sur l'appareil — versions PC et Android
 * ====================================================================
 * Les deux applications ouvrent le site en ligne. Le cache du service worker
 * porte l'identité du build : il repart de zéro à chaque mise en ligne, et le
 * jeu retéléchargeait ses images et ses sons. Ici, ils vont dans un cache à
 * part (`CACHE_JEU`), que `src/sw.js` lit en premier et ne vide jamais.
 *
 * `jeu-assets.json` (`scripts/lib/jeu-assets.mjs`) donne l'empreinte de chaque
 * fichier. À l'ouverture, on oublie ceux qui ont changé ou disparu, puis on ne
 * prend que ce qui manque. Une coupure ne perd rien : on reprend où on en était.
 *
 * Sur PC le téléchargement part seul. Sur Android aussi en Wi-Fi ; sinon le
 * joueur choisit, parce que ce sont ses données mobiles.
 */

/** Mêmes noms dans `src/sw.js`. */
export const CACHE_JEU = 'lp-jeu-assets-v1';
export const PARAMETRE_TELECHARGEMENT = 'lp-jeu';

const CLE_CHOIX = 'lp-jeu-assets';
const FICHIER_INDEX = '__jeu-index__.json';
const EN_PARALLELE = 4;
const SAUVER_TOUS_LES = 25;

/** Adresse unique d'un fichier, quelle que soit la façon dont le jeu l'encode. */
export function adresseAsset(chemin, base) {
  return new URL(chemin.split('/').map(encodeURIComponent).join('/'), base).toString();
}

/** Ce qui est à prendre et à oublier, entre l'appareil et la mise en ligne. */
export function comparer(fichiers, index) {
  const attendus = new Map(fichiers.map(([chemin, empreinte]) => [chemin, empreinte]));
  return {
    aPrendre: fichiers.filter(([chemin, empreinte]) => index[chemin] !== empreinte),
    aOublier: Object.keys(index).filter((chemin) => attendus.get(chemin) !== index[chemin]),
  };
}

export function assetsJeuDisponibles(win = globalThis.window) {
  if (!win || !(win.letsPlayDesktop || win.LetsPlayAndroid)) return false;
  // Le pack hors ligne du PC est servi par 127.0.0.1 : tout y est déjà local.
  return Boolean(win.isSecureContext && win.caches && win.navigator?.serviceWorker
    && win.location.hostname !== '127.0.0.1');
}

function peutPartirSeul(win) {
  if (win.letsPlayDesktop) return true;
  const reseau = win.navigator.connection;
  return ['wifi', 'ethernet'].includes(reseau?.type) && !reseau.saveData;
}

async function empreinteDe(octets, crypto) {
  const resume = new Uint8Array(await crypto.subtle.digest('SHA-256', octets));
  return Array.from(resume.slice(0, 8), (octet) => octet.toString(16).padStart(2, '0')).join('');
}

const estManqueDePlace = (erreur) => erreur?.name === 'QuotaExceededError';

/**
 * Phases : `repos`, `verification`, `attente` (le joueur doit accepter),
 * `telechargement`, `pause`, `complet`, `erreur` (`reseau`, `espace`).
 */
export function creerAssetsJeu({ win = globalThis.window, base = '/' } = {}) {
  const disponible = assetsJeuDisponibles(win);
  const racine = disponible ? new URL(base, win.location.href).toString() : '';
  const abonnes = new Set();
  let etat = { phase: 'repos', faits: 0, total: 0, octetsFaits: 0, octetsTotal: 0, erreur: '' };
  let enCours = null;
  let arret = null;

  const diffuser = (suite) => {
    etat = { ...etat, ...suite };
    abonnes.forEach((abonne) => abonne(etat));
  };
  const lireChoix = () => {
    try { return win.localStorage.getItem(CLE_CHOIX); } catch { return null; }
  };
  const garderChoix = (choix) => {
    try { win.localStorage.setItem(CLE_CHOIX, choix); } catch { /* stockage refusé */ }
  };

  const adresseIndex = () => adresseAsset(FICHIER_INDEX, racine);
  const sauverIndex = (cache, index) => cache.put(adresseIndex(), new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json' },
  }));
  /** L'index, réduit aux fichiers réellement présents. */
  async function lireIndex(cache) {
    const reponse = await cache.match(adresseIndex());
    const index = reponse ? await reponse.json().catch(() => ({})) : {};
    const presents = new Set((await cache.keys()).map((requete) => requete.url));
    return Object.fromEntries(Object.entries(index)
      .filter(([chemin]) => presents.has(adresseAsset(chemin, racine))));
  }

  /** Un fichier vérifié, repris du cache du build s'il y est déjà ; sinon `null`. */
  async function obtenir(adresse, [, empreinte], signal) {
    const verifier = async (reponse) => {
      if (!reponse?.ok) return null;
      const octets = await reponse.arrayBuffer();
      if (await empreinteDe(octets, win.crypto) !== empreinte) return null;
      return new Response(octets, {
        headers: {
          'Content-Type': reponse.headers.get('Content-Type') || 'application/octet-stream',
          'Content-Length': String(octets.byteLength),
        },
      });
    };
    for (const nom of await win.caches.keys()) {
      if (nom === CACHE_JEU) continue;
      const autre = await win.caches.open(nom);
      const copie = await verifier(await autre.match(adresse));
      if (copie) return { reponse: copie, liberer: () => autre.delete(adresse) };
    }
    // Le paramètre fait passer la requête à côté du service worker (qui en
    // garderait une seconde copie) et change avec le contenu du fichier.
    const reponse = await verifier(await win.fetch(`${adresse}?${PARAMETRE_TELECHARGEMENT}=${empreinte}`, {
      signal, priority: 'low',
    }));
    return reponse && { reponse };
  }

  async function synchroniser(accepte) {
    arret = new win.AbortController();
    const { signal } = arret;
    diffuser({ phase: 'verification', erreur: '' });
    try {
      const reponse = await win.fetch(adresseAsset('jeu-assets.json', racine), { cache: 'no-store', signal });
      if (!reponse.ok) throw new Error(`jeu-assets.json : ${reponse.status}`);
      const { fichiers, octets } = await reponse.json();
      const cache = await win.caches.open(CACHE_JEU);
      const index = await lireIndex(cache);
      const { aPrendre, aOublier } = comparer(fichiers, index);

      // D'abord oublier l'ancien, même sans télécharger la suite : une carte
      // repeinte ne doit pas garder son ancienne image.
      for (const chemin of aOublier) delete index[chemin];
      if (aOublier.length) await sauverIndex(cache, index);
      await Promise.all(aOublier.map((chemin) => cache.delete(adresseAsset(chemin, racine))));

      const reste = aPrendre.reduce((somme, [, , taille]) => somme + taille, 0);
      diffuser({
        faits: fichiers.length - aPrendre.length, total: fichiers.length,
        octetsFaits: octets - reste, octetsTotal: octets,
      });
      if (signal.aborted) return;
      if (!aPrendre.length) { diffuser({ phase: 'complet' }); return; }
      if (lireChoix() === 'non' && !accepte) { diffuser({ phase: 'pause' }); return; }
      if (!accepte && lireChoix() !== 'oui' && !peutPartirSeul(win)) { diffuser({ phase: 'attente' }); return; }

      const { quota, usage } = await win.navigator.storage?.estimate?.() ?? {};
      if (quota && quota - usage < reste) { diffuser({ phase: 'erreur', erreur: 'espace' }); return; }
      // Sans ce statut, le système peut effacer les fichiers quand la place manque.
      await win.navigator.storage?.persist?.().catch(() => false);

      diffuser({ phase: 'telechargement' });
      await telecharger(cache, index, aPrendre, signal);
    } catch (erreur) {
      if (signal.aborted) return;
      diffuser({ phase: 'erreur', erreur: estManqueDePlace(erreur) ? 'espace' : 'reseau' });
    }
  }

  async function telecharger(cache, index, aPrendre, signal) {
    const file = [...aPrendre];
    let manques = 0;
    let depuisSauvegarde = 0;
    let bloquant = null;
    const ouvrier = async () => {
      while (file.length && !signal.aborted && !bloquant) {
        const fichier = file.shift();
        const [chemin, empreinte, taille] = fichier;
        const adresse = adresseAsset(chemin, racine);
        try {
          const obtenu = await obtenir(adresse, fichier, signal);
          if (!obtenu) { manques += 1; continue; }
          await cache.put(adresse, obtenu.reponse);
          await obtenu.liberer?.();
          index[chemin] = empreinte;
          diffuser({ faits: etat.faits + 1, octetsFaits: etat.octetsFaits + taille });
          depuisSauvegarde += 1;
          if (depuisSauvegarde >= SAUVER_TOUS_LES) {
            depuisSauvegarde = 0;
            await sauverIndex(cache, index);
          }
        } catch (erreur) {
          // Coupure ou disque plein : insister sur chaque fichier ne sert à rien.
          if (!signal.aborted) bloquant = erreur;
        }
      }
    };
    await Promise.all(Array.from({ length: EN_PARALLELE }, ouvrier));
    await sauverIndex(cache, index);
    if (signal.aborted) return;
    if (bloquant) throw bloquant;
    // Un fichier refusé (mise en ligne pendant le téléchargement) reste servi en ligne.
    diffuser(manques ? { phase: 'erreur', erreur: 'reseau' } : { phase: 'complet' });
  }

  function lancer(accepte = false) {
    if (!disponible) return Promise.resolve();
    enCours ??= synchroniser(accepte).finally(() => { enCours = null; });
    return enCours;
  }

  return {
    disponible,
    getEtat: () => etat,
    abonner(abonne) {
      abonnes.add(abonne);
      abonne(etat);
      return () => abonnes.delete(abonne);
    },
    /** À l'ouverture du jeu et au retour du réseau. */
    verifier: () => lancer(false),
    /** Le joueur accepte, reprend ou réessaie. */
    async telecharger() {
      garderChoix('oui');
      await enCours;
      return lancer(true);
    },
    async suspendre() {
      garderChoix('non');
      arret?.abort();
      await enCours;
      diffuser({ phase: 'pause' });
    },
    async supprimer() {
      garderChoix('non');
      arret?.abort();
      await enCours;
      await win.caches.delete(CACHE_JEU);
      diffuser({ phase: 'pause', faits: 0, octetsFaits: 0, erreur: '' });
    },
  };
}

let partage = null;
/** Un seul téléchargement pour la pastille et la carte des Paramètres. */
export function assetsJeu() {
  partage ??= creerAssetsJeu({ base: import.meta.env?.BASE_URL || '/' });
  return partage;
}
