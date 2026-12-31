#!/usr/bin/env python3
"""Génère les faces écrites 5:4 (1200 × 960) sans toucher aux peintures sources.

Les 768 × 960 (4:5) restent les originaux verrouillés ; ce script ne produit que
des dérivés publics destinés aux cartes écrites : aperçus, catalogue, Souk,
decks, boosters, coffret et flash.

Pourquoi 5:4 : la fenêtre écrite du cadre Sablier (`rpgCadreSablier.js`,
chambre haute 428 × 321 sur une carte 3:4 500 × 667) laisse voir l'image entre
5 % / 6 % / 58,5 % de padding, soit 88 × ~70 cqw : 1,259, un 5:4. Avec un
portrait 4:5 en `cover`, `--cadrage` (rpg-cadrage-illustrations.css) remontait
la peinture et découvrait le bas ; avec un dérivé 4:3, la fenêtre rognait les
côtés. Un dérivé exactement 5:4 remplit la chambre au repos et ne bouge plus.

Recette, par identifiant :

1. `scripts/rpg-faces-5-4-crops.json` donne, pour les peintures paysage qui
   contiennent le sujet, le rectangle 5:4 à recadrer (mesuré par corrélation).
   Aucune bande n'est inventée : la face est une peinture pleine.
2. `scripts/rpg-faces-5-4-outpaint.json` liste les faces repeintes en 5:4 par
   l'agent (prolongement peint de la scène à gauche et à droite) : leur dérivé
   est déjà celui du peintre, on n'y touche pas.
3. Sinon, la peinture portrait 4:5 est recadrée en 5:4, centrée sur le sujet à
   l'aide de `--cadrage` (rpg-cadrage-illustrations.css), comme la fenêtre
   écrite la montrait : image pleine, nette de bord à bord, sans bande floue.
4. Les sources plus larges que 5:4 sont recadrées au centre.

Usage :  python3 scripts/rpg-generer-faces-5-4.py
Nécessite Pillow (comme `scripts/generate-moba-ruins.py`).
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

from PIL import Image

RACINE = Path(__file__).resolve().parents[1]
SORTIE = RACINE / 'public' / 'cards' / 'faces-5-4'
CROPS = RACINE / 'scripts' / 'rpg-faces-5-4-crops.json'
OUTPAINT = RACINE / 'scripts' / 'rpg-faces-5-4-outpaint.json'
CADRAGE = RACINE / 'src' / 'games' / 'rpg-cadrage-illustrations.css'
LARGEUR, HAUTEUR = 1200, 960
RATIO_54 = LARGEUR / HAUTEUR


def ids_des_cartes() -> list[str]:
    """Les ids écrits, lus dans les modules du jeu.

    Camp de base, niveaux d'évolution (`-niveau-2`, `-niveau-3`), faces de
    Furie (`-furie`) et paliers des sites (`source-de-bimini-0`…) : tout ce
    que `cardArtEcrite` peut demander doit avoir son dérivé 5:4.
    """
    script = r"""
import { RPG_DUEL_CARDS, cardArtId } from './src/games/rpgCards.js';
import { ARTS_LARGES_LIVRES } from './src/games/rpg-card-art-large.js';
import { RPG_TOUR_SAUVAGE_CARTES } from './src/games/rpgToursMondeSauvage.js';
const ids = new Set();
for (const carte of RPG_DUEL_CARDS) {
  const id = cardArtId(carte);
  ids.add(id);
  for (const niveau of carte.evolution?.niveaux ?? []) if (niveau.art) ids.add(niveau.art);
  for (const art of Object.values(carte.site?.arts ?? {})) ids.add(art);
  if (carte.furie) {
    ids.add(`${id}-furie`);
    for (const niveau of carte.evolution?.niveaux ?? []) if (niveau.art) ids.add(`${niveau.art}-furie`);
  }
}
for (const carte of RPG_TOUR_SAUVAGE_CARTES) {
  const id = cardArtId(carte);
  ids.add(id);
  if (carte.furie) ids.add(`${id}-furie`);
}
for (const liste of Object.values(ARTS_LARGES_LIVRES)) for (const id of liste) ids.add(id);
console.log(JSON.stringify([...ids].sort()));
"""
    sortie = subprocess.run(
        ['node', '--input-type=module', '-e', script],
        cwd=RACINE, check=True, capture_output=True, text=True,
    ).stdout
    return json.loads(sortie)


def source_portrait(identifiant: str) -> Path | None:
    for extension in ('webp', 'jpg'):
        chemin = RACINE / 'public' / 'cards' / f'{identifiant}.{extension}'
        if chemin.exists():
            return chemin
    return None


def cadrages() -> dict[str, float]:
    """Le `--cadrage` de chaque peinture, en centièmes de hauteur."""
    if not CADRAGE.exists():
        return {}
    css = CADRAGE.read_text(encoding='utf8')
    table: dict[str, float] = {}
    for bloc in re.finditer(r':where\(([^}]*?)\)\s*\{\s*--cadrage:\s*(-?[\d.]+);', css, re.S):
        for peinture in re.findall(r"img\[src\*='/cards/([^']+)\.'\]", bloc.group(1)):
            table[peinture] = float(bloc.group(2))
    return table


def depuis_paysage(chemin: Path, cadre: list[float]) -> Image.Image | None:
    """Recadre la fraction `[x, y, largeur, hauteur]` du paysage peint en 5:4."""
    if not chemin.exists():
        return None
    peinture = Image.open(chemin).convert('RGB')
    largeur, hauteur = peinture.size
    x, y, l, h = cadre
    boite = (
        max(0, round(x * largeur)),
        max(0, round(y * hauteur)),
        min(largeur, round((x + l) * largeur)),
        min(hauteur, round((y + h) * hauteur)),
    )
    if boite[2] - boite[0] < 8 or boite[3] - boite[1] < 8:
        return None
    return peinture.crop(boite).resize((LARGEUR, HAUTEUR), Image.LANCZOS)


def recadrage_sujet(portrait: Image.Image, cadrage: float) -> Image.Image:
    """Recadre le portrait 4:5 en 5:4 plein, ancré sur le sujet.

    `cadrage` est le `--cadrage` de la fenêtre écrite (centièmes de hauteur
    où commence la moitié montrée). On garde toute la largeur et la hauteur
    5:4 correspondante, sans jamais inventer de bord.
    """
    largeur, hauteur = portrait.size
    hauteur_54 = max(1, round(largeur / RATIO_54))
    if hauteur_54 >= hauteur:
        return portrait.resize((LARGEUR, HAUTEUR), Image.LANCZOS)
    haut = round(cadrage / 100 * hauteur)
    haut = min(max(0, haut), hauteur - hauteur_54)
    return portrait.crop((0, haut, largeur, haut + hauteur_54)).resize((LARGEUR, HAUTEUR), Image.LANCZOS)


def main() -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    crops = json.loads(CROPS.read_text(encoding='utf8')) if CROPS.exists() else {}
    outpaint = set(json.loads(OUTPAINT.read_text(encoding='utf8'))) if OUTPAINT.exists() else set()
    cadrage = cadrages()
    manquants: list[str] = []
    for identifiant in ids_des_cartes():
        if identifiant in outpaint:
            # Face repeinte en 5:4 : le fichier livré est la référence.
            if not (SORTIE / f'{identifiant}.jpg').exists():
                raise SystemExit(f'face peinte absente : {identifiant}')
            continue
        portrait_chemin = source_portrait(identifiant)
        if not portrait_chemin:
            manquants.append(identifiant)
            continue
        portrait = Image.open(portrait_chemin).convert('RGB')
        recette = crops.get(identifiant)
        resultat = depuis_paysage(RACINE / 'public' / 'cards' / recette['p'], recette['f']) \
            if recette else None
        if resultat is None:
            resultat = recadrage_sujet(portrait, cadrage.get(identifiant, 4.0))
        if resultat.size != (LARGEUR, HAUTEUR):
            resultat = resultat.resize((LARGEUR, HAUTEUR), Image.LANCZOS)
        resultat.save(SORTIE / f'{identifiant}.jpg', quality=82, optimize=True, progressive=True)
    if manquants:
        raise SystemExit(f'source portrait absente : {", ".join(manquants)}')


if __name__ == '__main__':
    main()
