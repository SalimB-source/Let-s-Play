#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Les cartes déjà panoramiques (2,35:1) gardent leur scène entière sur une
# toile 1600×900. Le flou ne sert qu'à remplir les bandes haut/bas : les neuf
# portraits verticaux du Monde sauvage ont, eux, des peintures 16:9 originales
# dans le dépôt et ne doivent jamais repasser par cette conversion.
make_16_9() {
  local source="$1" destination="$2"
  local source_width source_height foreground_width foreground_height left top
  read -r source_width source_height <<< "$(convert "$source" -auto-orient -format '%w %h' info:)"

  convert "$source" -auto-orient -colorspace sRGB \
    -resize '1600x900^' -gravity center -extent 1600x900 \
    -blur 0x42 -modulate 64,100,100 "$TMP/background.png"

  foreground_width=1600
  foreground_height=$((source_height * foreground_width / source_width))
  convert "$source" -auto-orient -colorspace sRGB -resize '1600x900' \
    -background none -gravity center -extent 1600x900 +repage "$TMP/foreground.png"

  left=$(((1600 - foreground_width) / 2))
  top=$(((900 - foreground_height) / 2))
  convert -size 1600x900 xc:black -fill white \
    -draw "rectangle $((left + 5)),$((top + 5)) $((left + foreground_width - 5)),$((top + foreground_height - 5))" \
    -blur 0x24 "$TMP/mask.png"
  convert "$TMP/foreground.png" \( "$TMP/mask.png" -alpha off \) \
    -compose CopyOpacity -composite "$TMP/foreground-feathered.png"

  mkdir -p "$(dirname "$destination")"
  convert "$TMP/background.png" "$TMP/foreground-feathered.png" -compose over -composite \
    -strip -sampling-factor 4:2:0 -quality 88 -interlace Plane "$destination"
  printf 'créé %s (%s → 1600×900)\n' "${destination#"$ROOT"/}" "${source#"$ROOT"/}"
}

# Les images de cartes sont des panoramas 2.35:1 : le plein cadre est conservé.
for id in \
  tin-hinan-des-pistes leviathan valkyrie-des-glaces pere-des-corbeaux \
  daimyo-du-soleil-rouge maitre-des-corbeaux dame-aux-ailes-d-or \
  kagutsuchi-flamme-originelle jormungandr passeur-au-masque-de-chacal; do
  make_16_9 "$ROOT/public/cards/landscape/$id.jpg" \
    "$ROOT/public/cards/landscape/chargement-16-9/$id.jpg"
done

# Les neuf toiles `sablier-conquete/tours/chargement-16-9/` sont des
# compositions originales peintes pour le format paysage. Elles sont gardées
# hors de cette conversion afin qu'une relance du script ne les remplace pas
# par un agrandissement flouté de leurs portraits canoniques.
