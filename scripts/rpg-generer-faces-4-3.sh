#!/usr/bin/env bash
# Génère les faces écrites 4:3 sans toucher aux peintures sources du catalogue.
# Les 768×960 restent les originaux verrouillés ; ce script ne produit que des
# dérivés publics destinés aux cartes écrites (aperçus, catalogue, Souk, decks).
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p public/cards/faces-4-3
node --input-type=module <<'JS' > /tmp/rpg-faces-4-3.txt
import { RPG_DUEL_CARDS, cardArtId } from './src/games/rpgCards.js';
import { ARTS_LARGES_LIVRES } from './src/games/rpg-card-art-large.js';
for (const carte of RPG_DUEL_CARDS) console.log(cardArtId(carte));
for (const ids of Object.values(ARTS_LARGES_LIVRES)) for (const id of ids) console.log(id);
JS

while IFS= read -r id; do
  [ -n "$id" ] || continue
  source=""
  for ext in webp jpg; do
    if [ -f "public/cards/$id.$ext" ]; then source="public/cards/$id.$ext"; break; fi
  done
  [ -n "$source" ] || { echo "source absente: $id" >&2; exit 1; }
  convert "$source" -resize '1200x1200^' -gravity center -extent 1200x900 -quality 86 -strip "public/cards/faces-4-3/$id.jpg"
done < <(sort -u /tmp/rpg-faces-4-3.txt)
rm -f /tmp/rpg-faces-4-3.txt
