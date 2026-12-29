#!/usr/bin/env node
/**
 * Les vignettes de la carte de profil — tools/make-profil-vignettes.mjs
 * ---------------------------------------------------------------------
 * Deux bandeaux de choix vivent sur la carte de profil : douze visages de
 * personnages et douze terrains de duel. Leurs peintures d'origine font de
 * 160 Ko à 4 Mo — les charger toutes pour un choix, c'est plus lourd que la
 * partie qui suit. Cet outil en découpe donc des **vignettes**, écrites dans
 * `public/profil/` et suivies par le dépôt, comme les sprites du récit
 * (`public/sablier-story/stands/`, générés par `tools/make-stands.py`).
 *
 *     node tools/make-profil-vignettes.mjs            # régénère tout
 *     node tools/make-profil-vignettes.mjs --verifier # ne régénère rien
 *
 * Les visages ont leur propre cadrage explicite (`rpgAvatarCadrages.js`),
 * indépendant des portraits en pied du récit. Les carrés de duel (384 px)
 * et de profil (192 px) partagent la même découpe de la peinture canonique.
 *     node tools/make-profil-vignettes.mjs --visages # avatars et portraits de profil
 *     node tools/make-profil-vignettes.mjs --duel-visages-seuls # visages du duel uniquement
 *
 * L'outil lit les catalogues du jeu plutôt qu'une liste recopiée : ajouter un
 * personnage à `RPG_AVATAR_IDS` suffit pour que sa vignette existe au prochain
 * passage. Une figure **repeinte** (`rpgCardArt.js` change sa révision) doit
 * passer par ici, puis par `AVATAR_REVISION` / `PLATEAU_VIGNETTE_REVISION` pour
 * que les caches suivent.
 *
 * Dépendance : ImageMagick (`convert`), comme pour les sprites du récit.
 */

import { recadrageVisage } from '../src/games/rpgAvatarCadrages.js';
import { RPG_AVATARS_DUEL_IDS, AVATAR_DUEL_TAILLE, visageDuelRelative } from '../src/games/rpgDuelAvatars.js';
import { portraitHistoireRelative } from '../src/games/rpgStoryCast.js';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  AVATAR_TAILLE,
  RPG_AVATAR_IDS,
  figureDAvatar,
  vignetteAvatarRelative,
} from '../src/games/rpgAvatars.js';
import {
  PLATEAU_VIGNETTE_LARGEUR,
  RPG_PLATEAUX,
  vignettePlateauRelative,
} from '../src/games/rpgPlateaux.js';
import {
  DOS_DE_CARTE_LARGEUR,
  DOS_DE_CARTE_SOURCE,
  vignetteDosRelative,
} from '../src/games/rpgProfilGains.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = path.join(RACINE, 'public');
const VERIFIER = process.argv.includes('--verifier');
const VISAGES_SEULS = process.argv.includes('--visages');
const DUEL_VISAGES_SEULS = process.argv.includes('--duel-visages-seuls');

/** La taille d'une image, lue par ImageMagick. */
function dimensions(fichier) {
  const brut = execFileSync('convert', [fichier, '-format', '%w %h', 'info:'], { encoding: 'utf8' });
  const [largeur, hauteur] = brut.trim().split(/\s+/).map(Number);
  return { largeur, hauteur };
}

/**
 * Le recadrage `background-size: cover` + `background-position: px% py%`, dans
 * les coordonnées de l'image source. C'est le calcul du navigateur, à l'octave
 * près : la vignette montre ce que le cadre du jeu montre.
 */
function recadrageCover({ largeur, hauteur }, cible, position = '50% 50%') {
  const [px, py] = String(position).split(/\s+/).map((valeur) => {
    const nombre = Number.parseFloat(valeur);
    return Number.isFinite(nombre) ? Math.min(100, Math.max(0, nombre)) : 50;
  });
  const echelle = Math.max(cible.largeur / largeur, cible.hauteur / hauteur);
  const decoupe = {
    largeur: cible.largeur / echelle,
    hauteur: cible.hauteur / echelle,
  };
  return {
    ...decoupe,
    x: (largeur - decoupe.largeur) * (px / 100),
    y: (hauteur - decoupe.hauteur) * (py / 100),
  };
}

/** Une vignette : recadrage, mise à l'échelle, WebP. Rend le poids écrit. */
function ecrireVignette(source, sortie, cible, position, visageId = null) {
  const { largeur, hauteur } = dimensions(source);
  const coupe = visageId ? recadrageVisage(visageId, largeur, hauteur)
    : recadrageCover({ largeur, hauteur }, cible, position);
  const entier = (nombre) => String(Math.max(1, Math.round(nombre)));
  const arguments_ = [
    source,
    '-crop', `${entier(coupe.largeur)}x${entier(coupe.hauteur)}+${Math.round(coupe.x)}+${Math.round(coupe.y)}`,
    '+repage',
    '-resize', `${cible.largeur}x${cible.hauteur}`,
    '-strip',
    '-quality', '80',
    '-define', 'webp:method=6',
    sortie,
  ];
  if (!VERIFIER) {
    // ImageMagick ne crée pas les dossiers : `public/profil/` naît ici.
    mkdirSync(path.dirname(sortie), { recursive: true });
    execFileSync('convert', arguments_, { stdio: 'inherit' });
  }
  return sortie;
}

const ko = (fichier) => `${(statSync(fichier).size / 1024).toFixed(1)} Ko`;
const lignes = [];
const manquants = [];

// ── Les avatars du duel : carrés centrés sur les visages ────────────────────
for (const id of RPG_AVATARS_DUEL_IDS) {
  const portrait = portraitHistoireRelative(id);
  const source = portrait ? path.join(PUBLIC, portrait) : null;
  const sortie = path.join(PUBLIC, visageDuelRelative(id));
  if (!source || !existsSync(source)) { manquants.push(source ?? `${id} : portrait de duel absent`); continue; }
  if (VERIFIER) {
    if (existsSync(sortie)) lignes.push(['duel', id, ko(sortie)]);
    else manquants.push(sortie);
  } else {
    ecrireVignette(source, sortie, { largeur: AVATAR_DUEL_TAILLE, hauteur: AVATAR_DUEL_TAILLE }, null, id);
    lignes.push(['duel', id, ko(sortie)]);
  }
}

// ── Le profil : exactement le même cadrage, dans un fichier plus léger ──────
if (!DUEL_VISAGES_SEULS) for (const id of RPG_AVATAR_IDS) {
  const figure = figureDAvatar(id);
  const relative = vignetteAvatarRelative(id);
  const source = path.join(PUBLIC, figure.portrait);
  const sortie = path.join(PUBLIC, relative);
  if (!existsSync(source)) { manquants.push(source); continue; }
  if (VERIFIER) {
    if (existsSync(sortie)) lignes.push(['visage', id, ko(sortie)]);
    else manquants.push(sortie);
    continue;
  }
  ecrireVignette(source, sortie, { largeur: AVATAR_TAILLE, hauteur: AVATAR_TAILLE }, null, id);
  lignes.push(['visage', id, ko(sortie)]);
}

if (!VISAGES_SEULS && !DUEL_VISAGES_SEULS) {
// ── Les terrains : le ratio 3:2 de leurs fonds, recadré au centre ───────────
const ciblePlateau = {
  largeur: PLATEAU_VIGNETTE_LARGEUR,
  hauteur: Math.round((PLATEAU_VIGNETTE_LARGEUR * 2) / 3),
};
for (const plateau of RPG_PLATEAUX) {
  const source = path.join(PUBLIC, plateau.fichier);
  const sortie = path.join(PUBLIC, vignettePlateauRelative(plateau));
  if (!existsSync(source)) { manquants.push(source); continue; }
  if (VERIFIER) {
    if (existsSync(sortie)) lignes.push(['plateau', plateau.id, ko(sortie)]);
    else manquants.push(sortie);
    continue;
  }
  ecrireVignette(source, sortie, ciblePlateau, '50% 50%');
  lignes.push(['plateau', plateau.id, ko(sortie)]);
}

// ── Le dos de carte : la miniature que la piste montre pour un paquet ───────
// Cinq cartes face cachée — on montre le dos, jamais un tirage qui n'a pas eu
// lieu. 4:5 comme une carte en jeu.
{
  const source = path.join(PUBLIC, DOS_DE_CARTE_SOURCE);
  const sortie = path.join(PUBLIC, vignetteDosRelative());
  const cible = {
    largeur: DOS_DE_CARTE_LARGEUR,
    hauteur: Math.round((DOS_DE_CARTE_LARGEUR * 5) / 4),
  };
  if (!existsSync(source)) manquants.push(source);
  else if (VERIFIER) {
    if (existsSync(sortie)) lignes.push(['dos', 'dos-de-carte', ko(sortie)]);
    else manquants.push(sortie);
  } else {
    ecrireVignette(source, sortie, cible, '50% 40%');
    lignes.push(['dos', 'dos-de-carte', ko(sortie)]);
  }
}

} // Les décors et le dos ne changent pas avec --visages.

for (const [famille, id, poids] of lignes) {
  console.log(`${famille.padEnd(8)} ${id.padEnd(24)} ${poids}`);
}
const total = lignes.length;
console.log(`\n${total} vignettes (${VERIFIER ? 'vérifiées' : 'écrites'}) dans public/profil/ et public/sablier-story/visages/.`);

if (manquants.length) {
  console.error(`\nManquants :\n${manquants.map((fichier) => `  - ${fichier}`).join('\n')}`);
  process.exitCode = 1;
}
