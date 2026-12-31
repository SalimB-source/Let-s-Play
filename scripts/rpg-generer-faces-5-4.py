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

1. `scripts/rpg-faces-5-4-crops.json` donne, pour les peintures paysage de la
   table qui contiennent la fenêtre portrait 4:5, le rectangle 5:4 à recadrer
   (mesuré par corrélation, voir l'historique). Le sujet reste intact.
2. Sinon, extension procédurale du portrait : +216 px de chaque côté, bande
   miroir de la peinture dilatée, floutée et assombrie vers l'extérieur.
3. Les sources plus larges que 5:4 sont recadrées au centre ; les sources non
   4:5 sont ramenées à 960 px de haut puis complétées par symétrie.

Usage :  python3 scripts/rpg-generer-faces-5-4.py
Nécessite Pillow (comme `scripts/generate-moba-ruins.py`).
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

from PIL import Image, ImageChops, ImageFilter

RACINE = Path(__file__).resolve().parents[1]
SORTIE = RACINE / 'public' / 'cards' / 'faces-5-4'
CROPS = RACINE / 'scripts' / 'rpg-faces-5-4-crops.json'
LARGEUR, HAUTEUR = 1200, 960
RATIO_54 = LARGEUR / HAUTEUR


def ids_des_cartes() -> list[str]:
    """Les ids écrits, lus dans les modules du jeu."""
    script = r"""
import { RPG_DUEL_CARDS, cardArtId } from './src/games/rpgCards.js';
import { ARTS_LARGES_LIVRES } from './src/games/rpg-card-art-large.js';
const ids = new Set();
for (const carte of RPG_DUEL_CARDS) ids.add(cardArtId(carte));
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


def hauteur_960(portrait: Image.Image) -> Image.Image:
    """Le portrait ramené à 960 px de haut (768 × 960 est déjà à l'échelle)."""
    if portrait.height == HAUTEUR:
        return portrait
    largeur = max(1, round(portrait.width * HAUTEUR / portrait.height))
    return portrait.resize((largeur, HAUTEUR), Image.LANCZOS)


def extension_procedurale(portrait: Image.Image) -> Image.Image:
    """Étend le portrait 4:5 à 5:4 : +216 px de chaque côté, sans bande noire.

    La bande extérieure de la peinture est reflétée, dilatée sur la largeur
    ajoutée puis floutée ; très loin du sujet, un étalement de la couleur du
    bord prend le relais. Un dégradé assombrit les côtés vers l'extérieur pour
    que le regard reste sur la fenêtre centrale.
    """
    largeur, _ = portrait.size
    cote = (LARGEUR - largeur) // 2
    if cote <= 0:
        return portrait.resize((LARGEUR, HAUTEUR), Image.LANCZOS)
    canevas = Image.new('RGB', (LARGEUR, HAUTEUR))
    canevas.paste(portrait, (cote, 0))
    for gauche in (True, False):
        bande_largeur = min(170, max(40, largeur // 3))
        bande = portrait.crop((0, 0, bande_largeur, HAUTEUR)) if gauche \
            else portrait.crop((largeur - bande_largeur, 0, largeur, HAUTEUR))
        if gauche:
            bande = bande.transpose(Image.FLIP_LEFT_RIGHT)
        reflet = bande.resize((cote, HAUTEUR), Image.LANCZOS).filter(ImageFilter.GaussianBlur(18))
        bord = portrait.crop((0, 0, 8, HAUTEUR)) if gauche \
            else portrait.crop((largeur - 8, 0, largeur, HAUTEUR))
        etalement = bord.resize((cote, HAUTEUR), Image.LANCZOS).filter(ImageFilter.GaussianBlur(30))
        degrade = Image.linear_gradient('L').rotate(-90 if gauche else 90, expand=True).resize((cote, HAUTEUR))
        if gauche:
            degrade = degrade.transpose(Image.FLIP_LEFT_RIGHT)
        morceau = Image.composite(reflet, etalement, degrade)
        ombre = Image.new('L', (cote, 1))
        pixels = ombre.load()
        for x in range(cote):
            t = x / max(1, cote - 1)
            if gauche:
                t = 1 - t
            pixels[x, 0] = int(255 * (0.98 + (0.58 - 0.98) * t ** 1.3))
        ombre = ombre.resize((cote, HAUTEUR))
        morceau = ImageChops.multiply(morceau, Image.merge('RGB', (ombre, ombre, ombre)))
        canevas.paste(morceau, (0, 0) if gauche else (cote + largeur, 0))
    return canevas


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


def deplacer(canevas: Image.Image, dx: int) -> Image.Image:
    """Décale l'image et complète le vide par symétrie (portraits non 4:5)."""
    if dx == 0 or abs(dx) >= canevas.width:
        return canevas
    sortie = Image.new('RGB', canevas.size)
    sortie.paste(canevas, (dx, 0))
    if dx > 0:
        bord = canevas.crop((0, 0, dx, canevas.height)).transpose(Image.FLIP_LEFT_RIGHT)
        sortie.paste(bord, (canevas.width - dx, 0))
    else:
        bord = canevas.crop((canevas.width + dx, 0, canevas.width, canevas.height)).transpose(Image.FLIP_LEFT_RIGHT)
        sortie.paste(bord, (0, 0))
    return sortie


def main() -> None:
    SORTIE.mkdir(parents=True, exist_ok=True)
    crops = json.loads(CROPS.read_text(encoding='utf8')) if CROPS.exists() else {}
    manquants: list[str] = []
    for identifiant in ids_des_cartes():
        portrait_chemin = source_portrait(identifiant)
        if not portrait_chemin:
            manquants.append(identifiant)
            continue
        portrait = hauteur_960(Image.open(portrait_chemin).convert('RGB'))
        largeur = portrait.width
        if largeur == LARGEUR:
            resultat = portrait
        elif largeur > LARGEUR:
            # Source plus large que 5:4 : recadrage centré.
            gauche = (largeur - LARGEUR) // 2
            resultat = portrait.crop((gauche, 0, gauche + LARGEUR, HAUTEUR))
        else:
            recette = crops.get(identifiant)
            resultat = depuis_paysage(RACINE / 'public' / 'cards' / recette['p'], recette['f']) \
                if recette else None
            resultat = resultat or extension_procedurale(portrait)
        if resultat.size != (LARGEUR, HAUTEUR):
            resultat = resultat.resize((LARGEUR, HAUTEUR), Image.LANCZOS)
        resultat.save(SORTIE / f'{identifiant}.jpg', quality=82, optimize=True, progressive=True)
    if manquants:
        raise SystemExit(f'source portrait absente : {", ".join(manquants)}')


if __name__ == '__main__':
    main()
