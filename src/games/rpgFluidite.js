/**
 * Le mode fluide du Sablier : moins de décor et d'effets quand l'appareil peine.
 *
 * Quatre paliers, qui ne touchent jamais aux cartes, aux règles ni aux textes.
 * Le relief et les ombres de la table restent à tous les paliers :
 *   - 0, complet : tout est affiché ;
 *   - 1, allégé  : décor 3D un peu moins défini, à 24 images/s, effets un peu
 *     moins fins, deux fois moins de particules ;
 *   - 2, très allégé : décor 3D encore animé, à 14 images/s, sans calque SVG ;
 *   - 3, figé    : décor 3D arrêté sur une image complète, particules masquées.
 *
 * En automatique, la cadence réelle est relevée par fenêtres de deux secondes
 * pendant un duel. Le joueur peut aussi imposer « Complet » ou « Léger ».
 */

export const RPG_FLUIDITE_MODES = Object.freeze([
  Object.freeze({ id: 'auto', label: 'Auto' }),
  Object.freeze({ id: 'complet', label: 'Complet' }),
  Object.freeze({ id: 'leger', label: 'Léger' }),
]);
export const RPG_FLUIDITE_CLE = 'letsplay_sablier_fluidite_v1';
export const RPG_FLUIDITE_NIVEAU_CLE = 'letsplay_sablier_fluidite_niveau_v1';
export const NIVEAU_MAX = 3;

const FENETRE_MS = 2000;
const REPOS_MS = 4000;
/** Le chargement du plateau et des images ne doit pas compter comme une lenteur. */
const GRACE_MS = 2500;
/** Au-delà, un fichier se décodait sans doute : la fenêtre est rejetée. Un second
 * trou de suite, lui, compte comme une table arrêtée. */
const TROU_MS = 1500;
/** Fenêtres fluides de suite avant de tenter de rendre un palier (environ une minute). */
const FENETRES_AVANT_REMONTEE = 10;
/** Écart moyen (ms) au-delà duquel une table est lente, par palier. Le décor
 * s'allège sous 50 images/s ; il s'allège encore sous 38 et ne se fige que sous 24.
 * Repère : 42 images/s relevées en décor complet sur un vrai téléphone Android. */
const SEUILS_MS = [20, 26, 42, 42];
const SEUIL_ECRAN_BRIDE_MS = 38;
const FINESSE = [1, 0.8, 0.65, 0.5];

// ── Le jugement, pur ────────────────────────────────────────────────────────

export function nouveauJuge(niveau = 0) {
  return { niveau, ips: null, cadence: Infinity, recentes: [], fluides: 0, remonte: false, verrou: false };
}

/**
 * Juge une fenêtre d'écarts entre images (ms) et rend le nouvel état.
 * Un écran limité à 30 images/s par l'économie d'énergie n'est pas jugé lent
 * tant qu'il n'a jamais montré mieux : alléger ne l'accélérerait pas.
 */
export function jugerFenetre(etat, ecarts) {
  if (ecarts.length < 3) return etat;
  const tries = [...ecarts].sort((a, b) => a - b);
  // Le pire écart est écarté : un accroc isolé n'est pas un appareil lent.
  const gardes = tries.slice(0, -1);
  const moyenne = gardes.reduce((somme, ecart) => somme + ecart, 0) / gardes.length;
  const cadence = Math.min(etat.cadence, tries[Math.floor(tries.length * 0.1)]);
  const ecranRapide = cadence < 22;
  const lente = moyenne > (ecranRapide ? SEUILS_MS[etat.niveau] : Math.max(SEUILS_MS[etat.niveau], SEUIL_ECRAN_BRIDE_MS));
  // Rendre un palier demande la cadence exigée du décor complet.
  const aisee = !lente && !(ecranRapide && moyenne > SEUILS_MS[0]);
  const recentes = [...etat.recentes, lente].slice(-4);
  const suite = { ...etat, ips: Math.round(1000 / moyenne), cadence, recentes, fluides: aisee ? etat.fluides + 1 : 0 };
  // Deux fenêtres lentes sur quatre, ou une seule si la table est presque arrêtée.
  if (lente && etat.niveau < NIVEAU_MAX && (moyenne > 66 || recentes.filter(Boolean).length > 1)) {
    // Une remontée qui échoue n'est pas retentée : le décor ne clignote pas.
    return { ...suite, niveau: etat.niveau + 1, recentes: [], fluides: 0, remonte: false, verrou: etat.verrou || etat.remonte };
  }
  if (etat.niveau > 0 && !etat.verrou && suite.fluides >= FENETRES_AVANT_REMONTEE) {
    return { ...suite, niveau: etat.niveau - 1, recentes: [], fluides: 0, remonte: true };
  }
  return suite;
}

export function niveauEffectif(mode, niveauAuto) {
  return mode === 'complet' ? 0 : mode === 'leger' ? NIVEAU_MAX : niveauAuto;
}

// ── L'état partagé de la page ───────────────────────────────────────────────

function lire(cle) {
  try { return window.localStorage?.getItem(cle) ?? null; } catch { return null; }
}
function ecrire(cle, valeur) {
  try { window.localStorage?.setItem(cle, valeur); } catch { /* le réglage ne vit que la session */ }
}

let mode = null;
let juge = null;
let instantane = null;
const abonnes = new Set();

function publier() {
  const niveau = niveauEffectif(mode, juge.niveau);
  if (instantane?.mode === mode && instantane.niveau === niveau && instantane.ips === juge.ips) return;
  instantane = Object.freeze({ mode, niveau, ips: juge.ips });
  for (const abonne of abonnes) abonne();
}

/** `{ mode, niveau, ips }` : le même objet tant que rien ne change. */
export function etatFluidite() {
  if (!instantane) {
    const choisi = lire(RPG_FLUIDITE_CLE);
    mode = RPG_FLUIDITE_MODES.some(({ id }) => id === choisi) ? choisi : 'auto';
    // L'appareil déjà reconnu lent repart allégé, sans saccader à chaque duel.
    const retenu = Number(lire(RPG_FLUIDITE_NIVEAU_CLE));
    juge = nouveauJuge([1, 2, 3].includes(retenu) ? retenu : 0);
    publier();
  }
  return instantane;
}

export function abonnerFluidite(abonne) {
  abonnes.add(abonne);
  return () => abonnes.delete(abonne);
}

export function choisirModeFluidite(id) {
  etatFluidite();
  mode = RPG_FLUIDITE_MODES.some((choix) => choix.id === id) ? id : 'auto';
  ecrire(RPG_FLUIDITE_CLE, mode);
  // Revenir en automatique repart d'un jugement neuf.
  if (mode === 'auto') { juge = nouveauJuge(); ecrire(RPG_FLUIDITE_NIVEAU_CLE, '0'); }
  publier();
}

/** Définition d'une toile d'effet après allègement. */
export function densiteFluide(densite) {
  return densite * FINESSE[etatFluidite().niveau];
}

// ── La mesure ───────────────────────────────────────────────────────────────

let reveiller = null;

/** Un effet commence : c'est le moment le plus utile à mesurer. */
export function mesurerPendantEffet() { reveiller?.(); }

/** Relève la cadence jusqu'à l'appel de la fonction rendue. */
export function demarrerMesureFluidite() {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') return () => {};
  etatFluidite();
  let trous = 0, trame = 0, minuterie = 0, precedent = null, duree = 0, ecarts = [];
  const pretA = performance.now() + GRACE_MS;
  const arreter = () => {
    window.cancelAnimationFrame(trame);
    window.clearTimeout(minuterie);
    trame = 0; minuterie = 0; precedent = null; duree = 0; ecarts = [];
  };
  const attendre = (ms) => { arreter(); minuterie = window.setTimeout(ouvrir, ms); };
  function ouvrir() {
    arreter();
    if (!document.hidden) trame = window.requestAnimationFrame(relever);
  }
  function relever(instant) {
    if (precedent !== null) {
      const ecart = instant - precedent;
      if (ecart > TROU_MS) {
        trous += 1;
        if (trous < 2) { ouvrir(); return; }
        ecarts = [ecart, ecart];
      }
      ecarts.push(ecart);
      duree += ecart;
    }
    precedent = instant;
    if (duree < FENETRE_MS || ecarts.length < 3) { trame = window.requestAnimationFrame(relever); return; }
    trous = 0;
    const avant = juge.niveau;
    juge = jugerFenetre(juge, ecarts);
    // Imposé par le joueur, le palier ne bouge pas : seule la cadence s'affiche.
    if (mode !== 'auto') juge = { ...nouveauJuge(avant), ips: juge.ips, cadence: juge.cadence };
    else if (juge.niveau !== avant) ecrire(RPG_FLUIDITE_NIVEAU_CLE, String(juge.niveau));
    const change = juge.niveau !== avant;
    publier();
    // Une lenteur se vérifie aussitôt ; un changement de palier, une seconde après.
    attendre(change ? 1000 : juge.recentes.at(-1) ? 0 : REPOS_MS);
  }
  const visibilite = () => { trous = 0; if (document.hidden) arreter(); else attendre(1000); };
  reveiller = () => { if (!trame && !document.hidden && performance.now() >= pretA) ouvrir(); };
  const reveil = reveiller;
  document.addEventListener('visibilitychange', visibilite);
  attendre(GRACE_MS);
  return () => {
    arreter();
    document.removeEventListener('visibilitychange', visibilite);
    if (reveiller === reveil) reveiller = null;
  };
}
