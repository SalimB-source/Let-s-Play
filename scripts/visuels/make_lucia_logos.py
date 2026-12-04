#!/usr/bin/env python3
"""Logos sur « la discussion de Lucia » incrustée dans le téléphone.

Pose deux marques sur le visuel v13 (aucune retouche de la conversation) :

* en **haut à gauche**, le logo *Let’s Play* (`public/lets-play-logo.png`) ;
* en **bas à gauche**, le logo officiel *Grand Theft Auto VI*
  (`assets/social/instagram/assets/gta6-logo.png`), juste au-dessus du crédit.

Les deux PNG ont un canal alpha : ils sont donc posés tels quels, avec une
ombre portée douce pour se détacher du ciel pastel et du bitume.

    python3 scripts/visuels/make_lucia_logos.py

Sorties : visuels/social/lucia-discussion-v14-telephone-{fr,en,dz}.png
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from make_lucia_telephone import ROOT, W, H, latin, dessiner  # noqa: E402

LETSPLAY = ROOT / "public" / "lets-play-logo.png"
GTA6 = ROOT / "assets/social/instagram" / "assets" / "gta6-logo.png"

ENTREE = {
    "fr": "lucia-discussion-v13-telephone-fr.png",
    "en": "lucia-discussion-v13-telephone-en.png",
    "ar": "lucia-discussion-v13-telephone-dz.png",
}
SORTIE = {
    lang: nom.replace("-v13-", "-v14-") for lang, nom in ENTREE.items()
}

# Largeur des logos sur le visuel 1080 × 1350, et marges.
LARGEUR_LETSPLAY = 300
LARGEUR_GTA6 = 250
MARGE = 30


def charger(chemin: Path, largeur: int) -> Image.Image:
    logo = Image.open(chemin).convert("RGBA")
    boite = logo.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    logo = logo.crop(boite)
    hauteur = round(logo.height * largeur / logo.width)
    return logo.resize((largeur, hauteur), Image.LANCZOS)


def poser(fond: Image.Image, logo: Image.Image, x: int, y: int) -> None:
    """Logo + ombre portée douce, pour rester lisible sur ciel et bitume."""
    ombre = Image.new("RGBA", fond.size, (0, 0, 0, 0))
    ombre.paste((4, 6, 10, 255), (x, y + 5), logo)
    ombre = ombre.filter(ImageFilter.GaussianBlur(7))
    ombre.putalpha(ombre.getchannel("A").point(lambda v: int(v * 0.42)))
    fond.alpha_composite(ombre)
    fond.alpha_composite(logo, dest=(x, y))


def rendre(lang: str) -> Image.Image:
    fond = Image.open(ROOT / "visuels" / "social" / ENTREE[lang]).convert("RGBA")

    lsp = charger(LETSPLAY, LARGEUR_LETSPLAY)
    poser(fond, lsp, MARGE, MARGE)

    gta = charger(GTA6, LARGEUR_GTA6)
    # Juste au-dessus du crédit (deux lignes, 30 px d'interligne).
    bas = H - 18 - 30 - 14
    poser(fond, gta, MARGE, bas - gta.height)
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
