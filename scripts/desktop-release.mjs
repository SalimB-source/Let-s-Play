/**
 * Publie une version PC sur sa GitHub Release — sans jamais la vider.
 *
 *   node scripts/desktop-release.mjs --tag desktop --fichier le-sablier-de-bab-el \
 *     --version 1.0.5704 --titre "…" --notes notes.md --dossier desktop/release
 *
 * La Release était supprimée puis recréée : le temps d'envoyer ~350 Mo,
 * `latest.yml` répondait 404 et la mise à jour échouait chez les joueurs (22
 * décembre 2026, une minute et demie). Elle emportait aussi le pack hors ligne,
 * publié par un autre workflow. La Release reste désormais en place :
 *
 *   1. chaque fichier est envoyé sous un nom d'attente, à côté de l'ancien ;
 *   2. une fois TOUT envoyé, chaque fichier prend sa place par renommage ;
 *   3. `latest.yml` passe en dernier : il n'annonce que des fichiers déjà là ;
 *   4. les versions précédentes restent un temps (un joueur a pu lire l'ancien
 *      `latest.yml` juste avant), puis les plus vieilles sont retirées.
 */
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const ATTENTE = 'attente-';
export const REMPLACE = 'remplace-';
/** Versions gardées sur la Release, la nouvelle comprise. */
export const VERSIONS_GARDEES = 3;

/** Les fichiers dans l'ordre de mise en place : versionnés, noms fixes, latest*.yml. */
export function ordonner(noms, version) {
  const rang = (nom) => (/^latest.*\.yml$/.test(nom) ? 2 : nom.includes(`-${version}-`) ? 0 : 1);
  return [...noms].sort((a, b) => rang(a) - rang(b) || a.localeCompare(b));
}

/** Les fichiers versionnés du jeu à retirer : tout sauf les dernières versions. */
export function perimes(noms, fichier, gardees = VERSIONS_GARDEES) {
  const versionDe = (nom) => {
    if (!nom.startsWith(`${fichier}-`)) return null;
    return nom.slice(fichier.length + 1).match(/^(\d+\.\d+\.\d+)-(?:setup|portable)\.exe(?:\.blockmap)?$/)?.[1] ?? null;
  };
  const versions = [...new Set(noms.map(versionDe).filter(Boolean))]
    .sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  const retirees = new Set(versions.slice(gardees));
  return noms.filter((nom) => retirees.has(versionDe(nom)));
}

/**
 * Publie `fichiers` (chemins). `client` parle à GitHub ; il est injectable pour
 * les tests (voir `clientGh` pour la version réelle).
 */
export function publier({ client, fichiers, fichier, version, titre, notes }) {
  const release = client.trouver();
  if (!release) {
    client.creer(fichiers, titre, notes);
    return;
  }
  const parNom = new Map(fichiers.map((chemin) => [basename(chemin), chemin]));
  const noms = ordonner(parNom.keys(), version);

  // Tout ce qui est long se passe ici, sans toucher à ce que lisent les joueurs.
  for (const nom of noms) client.envoyer(parNom.get(nom), ATTENTE + nom);

  let presents = new Map(client.lister(release.id).map((a) => [a.name, a.id]));
  for (const nom of noms) {
    const nouveau = presents.get(ATTENTE + nom);
    if (!nouveau) throw new Error(`Fichier envoyé mais absent de la Release : ${nom}`);
    const ancien = presents.get(nom);
    if (ancien) {
      // Reste d'une publication interrompue : il bloquerait le renommage.
      if (presents.has(REMPLACE + nom)) client.supprimer(presents.get(REMPLACE + nom));
      client.renommer(ancien, REMPLACE + nom);
    }
    try {
      client.renommer(nouveau, nom);
    } catch (erreur) {
      // L'ancien reprend sa place : mieux vaut l'ancienne version que rien.
      if (ancien) client.renommer(ancien, nom);
      throw erreur;
    }
  }
  client.decrire(titre, notes);

  presents = new Map(client.lister(release.id).map((a) => [a.name, a.id]));
  const restes = [...presents.keys()].filter((nom) => nom.startsWith(REMPLACE) || nom.startsWith(ATTENTE));
  for (const nom of [...restes, ...perimes([...presents.keys()], fichier)]) client.supprimer(presents.get(nom));
}

/** Le client réel, par la commande `gh`. */
export function clientGh({ depot, tag, commit }) {
  const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
  const api = (...args) => JSON.parse(gh('api', ...args) || 'null');
  // Une coupure entre deux renommages laisserait un fichier absent : on insiste.
  const insister = (action) => {
    for (let essai = 1; ; essai += 1) {
      try { return action(); } catch (erreur) {
        if (essai === 4) throw erreur;
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, essai * 1000);
      }
    }
  };
  return {
    // La liste, et non `releases/tags/<tag>` : elle montre aussi un brouillon
    // laissé par une création interrompue, que `decrire` publiera.
    trouver() {
      const candidates = insister(() => api(`repos/${depot}/releases?per_page=100`)).filter((r) => r.tag_name === tag);
      return candidates.find((r) => !r.draft) || candidates[0] || null;
    },
    creer(fichiers, titre, notes) {
      gh('release', 'create', tag, ...fichiers, '--repo', depot, '--target', commit, '--title', titre, '--notes-file', notes);
    },
    lister: (id) => insister(() => api(`repos/${depot}/releases/${id}/assets?per_page=100`)),
    envoyer(chemin, nom) {
      const dossier = mkdtempSync(join(tmpdir(), 'release-'));
      try {
        copyFileSync(chemin, join(dossier, nom));
        insister(() => gh('release', 'upload', tag, join(dossier, nom), '--repo', depot, '--clobber'));
      } finally {
        rmSync(dossier, { recursive: true, force: true });
      }
    },
    renommer: (id, nom) => insister(() => api('-X', 'PATCH', `repos/${depot}/releases/assets/${id}`, '-f', `name=${nom}`)),
    supprimer: (id) => insister(() => gh('api', '-X', 'DELETE', `repos/${depot}/releases/assets/${id}`)),
    decrire(titre, notes) {
      insister(() => gh('release', 'edit', tag, '--repo', depot, '--title', titre, '--notes-file', notes, '--draft=false'));
      // Le tag suit le commit publié. Purement indicatif : les téléchargements
      // n'en dépendent pas, un refus ne doit pas faire échouer la publication.
      try {
        api('-X', 'PATCH', `repos/${depot}/git/refs/tags/${tag}`, '-f', `sha=${commit}`, '-F', 'force=true');
      } catch {
        console.log(`::warning::Le tag ${tag} n'a pas pu être avancé sur ${commit}.`);
      }
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const texte = { type: 'string' };
  const { values: o } = parseArgs({
    options: { tag: texte, fichier: texte, version: texte, titre: texte, notes: texte, dossier: texte },
  });
  for (const cle of ['tag', 'fichier', 'version', 'titre', 'notes', 'dossier']) {
    if (!o[cle]) throw new Error(`Option manquante : --${cle}`);
  }
  const fichiers = readdirSync(o.dossier)
    .filter((nom) => /\.(exe|blockmap)$/.test(nom) || /^latest.*\.yml$/.test(nom))
    .map((nom) => join(o.dossier, nom));
  const client = clientGh({ depot: process.env.GITHUB_REPOSITORY, tag: o.tag, commit: process.env.GITHUB_SHA });
  publier({ client, fichiers, fichier: o.fichier, version: o.version, titre: o.titre, notes: o.notes });
  console.log(`Release publiée : ${o.tag} v${o.version} (${fichiers.map((f) => basename(f)).join(' ')})`);
}
