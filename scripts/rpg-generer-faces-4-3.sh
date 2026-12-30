#!/usr/bin/env bash
# Génère les faces écrites 4:3 sans toucher aux peintures sources du catalogue.
# Les 768×960 restent les originaux verrouillés ; ce script ne produit que des
# dérivés publics destinés aux cartes écrites (aperçus, catalogue, Souk, decks).
#
# Chaque dérivé est un vrai recadrage 4:3 de la peinture (1200 × 900), pas une
# copie posée dans un canevas : il remplit la chambre haute du cadre écrit
# (`rpgCadreSablier.js`, 428 × 321 unités = 4:3) sans bande noire.
# La fenêtre écrite lit la peinture à partir de `--cadrage` centièmes de sa
# hauteur (`rpg-cadrage-illustrations.css`) ; le recadrage commence donc à cet
# endroit, pour que le sujet tombe au même endroit qu'avant. Une peinture déjà
# en paysage est rognée au centre en largeur.
set -euo pipefail
cd "$(dirname "$0")/.."

command -v convert >/dev/null 2>&1 || { echo "ImageMagick (convert) est requis." >&2; exit 1; }
command -v identify >/dev/null 2>&1 || { echo "ImageMagick (identify) est requis." >&2; exit 1; }

mkdir -p public/cards/faces-4-3
node --input-type=module <<'JS' > /tmp/rpg-faces-4-3.tsv
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { RPG_DUEL_CARDS, cardArtId } from './src/games/rpgCards.js';
import { ARTS_LARGES_LIVRES } from './src/games/rpg-card-art-large.js';

// Où la fenêtre écrite commence dans chaque peinture, en centièmes de sa hauteur.
const css = readFileSync('src/games/rpg-cadrage-illustrations.css', 'utf8');
const cadrage = new Map();
for (const [, bloc, valeur] of css.matchAll(/:where\(([\s\S]*?)\)\s*\{\s*--cadrage: (-?\d+);\s*\}/g)) {
  for (const [, nom] of bloc.matchAll(/\/cards\/([^']+)\.'/g)) cadrage.set(nom, Number(valeur));
}

const ids = new Set();
for (const carte of RPG_DUEL_CARDS) ids.add(cardArtId(carte));
for (const liste of Object.values(ARTS_LARGES_LIVRES)) for (const id of liste) ids.add(id);

const RATIO = 4 / 3;

for (const id of [...ids].sort()) {
  let source = '';
  for (const ext of ['webp', 'jpg']) {
    if (existsSync(`public/cards/${id}.${ext}`)) { source = `public/cards/${id}.${ext}`; break; }
  }
  if (!source) { console.error(`source absente : ${id}`); process.exit(1); }
  const [largeur, hauteur] = execFileSync('identify', ['-format', '%w %h', source])
    .toString().trim().split(/\s+/).map(Number);
  const portrait = largeur / hauteur <= RATIO;
  const largeurCrop = portrait ? largeur : Math.round(hauteur * RATIO);
  const hauteurCrop = portrait ? Math.round(largeur / RATIO) : hauteur;
  const gauche = Math.round((largeur - largeurCrop) / 2);
  const haut = portrait
    ? Math.max(0, Math.min(hauteur - hauteurCrop, Math.round((cadrage.get(id) ?? 4) * hauteur / 100)))
    : 0;
  console.log([id, source, largeurCrop, hauteurCrop, gauche, haut].join('\t'));
}
JS

while IFS=$'\t' read -r id source largeur hauteur gauche haut; do
  [ -n "$id" ] || continue
  convert "$source" -crop "${largeur}x${hauteur}+${gauche}+${haut}" +repage \
    -resize '1200x900!' -quality 82 -strip "public/cards/faces-4-3/$id.jpg"
done < /tmp/rpg-faces-4-3.tsv
rm -f /tmp/rpg-faces-4-3.tsv
