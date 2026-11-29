#!/usr/bin/env python3
"""« La discussion de Lucia » — incrustation générée (version v13).

La maquette de messagerie est rendue par `make_lucia_telephone.py`, puis
**c'est le modèle d'édition d'image** qui la plaque dans l'écran du combiné,
à partir de la photo 3D (`assets/phone-vice-city-v4b.jpg`). Le résultat est
rangé dans `assets/incruste-<lang>.jpg` ; ce script ne fait plus que le
recadrer en 1080 × 1350 et poser le crédit en pied.

    python3 scripts/visuels/make_lucia_telephone_gen.py

Sorties : visuels/social/lucia-discussion-v13-telephone-{fr,en,dz}.png
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from make_lucia_telephone import (  # noqa: E402
    ASSETS, CREDITS, FICHIERS, H, ROOT, W, dessiner, latin, pied,
)

SOURCE = {
    "fr": ASSETS / "incruste-fr.jpg",
    "en": ASSETS / "incruste-en.jpg",
    "ar": ASSETS / "incruste-dz.jpg",
}
SORTIE = {
    lang: nom.replace("-v12-", "-v13-") for lang, nom in FICHIERS.items()
}


def rendre(lang: str) -> Image.Image:
    photo = Image.open(SOURCE[lang]).convert("RGB")
    # 4:5 sans déformer : on rogne la hauteur, le combiné reste entier.
    ratio = W / H
    if photo.width / photo.height > ratio:
        largeur = round(photo.height * ratio)
        gauche = (photo.width - largeur) // 2
        photo = photo.crop((gauche, 0, gauche + largeur, photo.height))
    else:
        hauteur = round(photo.width / ratio)
        haut = (photo.height - hauteur) // 2
        photo = photo.crop((0, haut, photo.width, haut + hauteur))
    fond = photo.resize((W, H), Image.LANCZOS)
    fond = fond.filter(ImageFilter.UnsharpMask(radius=1.2, percent=28,
                                              threshold=3))

    fond = pied(fond)
    f_cred = latin("Inter-400.ttf", 17)
    for i, ligne in enumerate(reversed(CREDITS[lang])):
        cy = H - 18 - i * 30
        for dx, dy in ((2, 2), (1, 2), (2, 1)):
            dessiner(fond, (26 + dx, cy + dy), ligne, f_cred, (8, 12, 10))
        dessiner(fond, (26, cy), ligne, f_cred, (240, 242, 236))
    return fond.convert("RGB")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default=str(ROOT / "visuels" / "social"))
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes")
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    langues = ["fr", "en", "ar"] if args.lang == "toutes" else [args.lang]
    for lang in langues:
        cible = out_dir / SORTIE[lang]
        rendre(lang).save(cible, optimize=True)
        print(f"Visuel écrit : {cible} ({W} × {H})")


if __name__ == "__main__":
    main()
