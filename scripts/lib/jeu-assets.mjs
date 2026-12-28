/**
 * La liste des assets du Sablier — `jeu-assets.json`
 * --------------------------------------------------
 * Écrite au build, lue par les versions PC et Android (`src/updates/assets-jeu.js`)
 * qui gardent ces fichiers sur l'appareil. Chaque entrée porte l'empreinte du
 * fichier : après une mise en ligne, seuls les fichiers modifiés sont repris.
 *
 * `public/` contient aussi les actus, les vidéos et les autres jeux. On retient :
 *   - les dossiers propres au Sablier, en entier (leurs noms sont composés à
 *     partir des identifiants de cartes) ;
 *   - ailleurs, les seuls fichiers que le code du jeu nomme.
 * Un fichier oublié ici n'est pas perdu : le jeu le charge en ligne, comme avant.
 */
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DOSSIERS_DU_JEU = [
  'cards/', 'coffres/', 'icons/', 'portraits/', 'profil/', 'sablier-conquete/',
  'sablier-moba/', 'sablier-promo/', 'sablier-story/', 'sablier-tours/',
];
const MEDIA = /\.(?:jpe?g|png|webp|avif|gif|svg|mp3|wav|ogg|m4a|mp4|webm|woff2?|ttf)$/i;
const SOURCE_DU_JEU = /^(?:rpg|effet|card|chargement)|sablier/i;

export function lister(racine, prefixe = '') {
  return readdirSync(join(racine, prefixe), { withFileTypes: true }).flatMap((entree) => {
    if (entree.name.startsWith('.')) return [];
    const relatif = `${prefixe}${entree.name}`;
    return entree.isDirectory() ? lister(racine, `${relatif}/`) : [relatif];
  });
}

/** Le code du jeu en un seul texte, noms de fichiers décodés (`%C3%A9` → `é`). */
export function texteDuJeu(dossierJeux) {
  return readdirSync(dossierJeux)
    .filter((nom) => /\.(?:jsx?|css)$/.test(nom) && SOURCE_DU_JEU.test(nom))
    .map((nom) => readFileSync(join(dossierJeux, nom), 'utf8'))
    .join('\n')
    .replace(/(?:%[0-9a-f]{2})+/gi, (code) => {
      try { return decodeURIComponent(code); } catch { return code; }
    })
    .normalize('NFC');
}

export function estAssetDuJeu(chemin, texte) {
  if (!MEDIA.test(chemin)) return false;
  if (DOSSIERS_DU_JEU.some((dossier) => chemin.startsWith(dossier))) return true;
  return texte.includes(chemin.split('/').pop().normalize('NFC'));
}

const entree = (chemin, contenu) => [
  chemin,
  createHash('sha256').update(contenu).digest('hex').slice(0, 16),
  Buffer.byteLength(contenu),
];

/**
 * @param {object} options
 * @param {string} options.publicDir
 * @param {string} options.gamesDir
 * @param {Record<string, {type: string, source?: string|Uint8Array}>} [options.bundle]
 *   sortie de Vite : sons, images et polices importés par le code.
 */
export function construireManifesteJeu({ publicDir, gamesDir, bundle = {} }) {
  const texte = texteDuJeu(gamesDir);
  const fichiers = lister(publicDir)
    .filter((chemin) => estAssetDuJeu(chemin, texte))
    .map((chemin) => entree(chemin, readFileSync(join(publicDir, chemin))));
  for (const [chemin, sortie] of Object.entries(bundle)) {
    if (sortie.type === 'asset' && chemin.startsWith('assets/') && MEDIA.test(chemin)) {
      fichiers.push(entree(chemin, sortie.source));
    }
  }
  fichiers.sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return { version: 1, octets: fichiers.reduce((somme, [, , taille]) => somme + taille, 0), fichiers };
}
