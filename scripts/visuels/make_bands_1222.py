#!/usr/bin/env python3
"""Bandeaux illustrés, sans texte — édition du 22.12.2026.

Les visuels officiels des quatre sujets (mods de S.T.A.L.K.E.R. 2 sur PS5,
bilan console Xbox 2026, One Piece Film God Valley, build Windows Insider
28120) ne sont pas téléchargeables depuis l'atelier : on dessine donc quatre
bandeaux **éditoriaux**, sans titre incrusté — le texte est posé par
`make_social_3_actus_1222.py` et `make_social_actu_slides_1222.py`.

    .venv-visuels/bin/python scripts/visuels/make_bands_1222.py

Sortie : `scripts/visuels/assets/band-1222-*.jpg` (1600 × 900).
"""
from __future__ import annotations

import math
import random

from PIL import Image, ImageDraw, ImageFilter

from make_bands_1221 import ASSETS, H, W, degrade_haut, halo


def band_stalker() -> Image.Image:
    """S.T.A.L.K.E.R. 2 : ciel d'Émission, radar de la Duga, herbes de la Zone."""
    img = degrade_haut(((40, 30, 22), (92, 64, 34), (28, 24, 18)))
    halo(img, (1180, 260), 360, (230, 150, 60), force=90)
    draw = ImageDraw.Draw(img, "RGBA")
    # Antenne en treillis (silhouette du radar).
    base_y = 700
    for i in range(14):
        x = 860 + i * 34
        haut = 300 + int(40 * math.sin(i / 2))
        draw.line([x, base_y, x, haut], fill=(18, 14, 10, 255), width=6)
        if i:
            draw.line([x - 34, haut + 30, x, haut + 90], fill=(18, 14, 10, 220), width=3)
            draw.line([x - 34, haut + 90, x, haut + 30], fill=(18, 14, 10, 220), width=3)
    draw.line([850, 300, 1310, 300], fill=(18, 14, 10, 255), width=8)
    # Éclairs d'Émission.
    rnd = random.Random(1222)
    for _ in range(3):
        x, y = rnd.randint(200, 700), 60
        pts = [(x, y)]
        while y < 420:
            x += rnd.randint(-40, 40)
            y += rnd.randint(30, 60)
            pts.append((x, y))
        draw.line(pts, fill=(255, 214, 150, 170), width=4)
    # Sol et herbes.
    draw.rectangle([0, base_y, W, H], fill=(20, 18, 12, 255))
    for _ in range(420):
        x = rnd.randint(0, W)
        h = rnd.randint(20, 90)
        draw.line([x, H, x + rnd.randint(-12, 12), base_y + 160 - h],
                  fill=(60, 52, 30, 200), width=2)
    return img.filter(ImageFilter.GaussianBlur(0.8))


def band_xbox() -> Image.Image:
    """Xbox : tuiles d'accueil, halo vert, badges en orbite."""
    img = degrade_haut(((6, 28, 12), (14, 60, 24), (4, 18, 8)))
    halo(img, (800, 420), 420, (60, 200, 80), force=90)
    draw = ImageDraw.Draw(img, "RGBA")
    tuiles = [(260, 220, 560, 420), (590, 220, 890, 420), (920, 220, 1340, 420),
              (260, 450, 700, 650), (730, 450, 1030, 650), (1060, 450, 1340, 650)]
    for i, (x0, y0, x1, y1) in enumerate(tuiles):
        draw.rounded_rectangle([x0, y0, x1, y1], radius=18,
                               fill=(30, 90 + i * 12, 40, 150), outline=(140, 240, 140, 120), width=3)
    for k in range(9):
        a = k / 9 * 2 * math.pi
        cx, cy = 800 + 640 * math.cos(a), 440 + 330 * math.sin(a)
        draw.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], outline=(200, 255, 190, 150), width=4)
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_onepiece() -> Image.Image:
    """God Valley : ciel bleu, nuages, île lointaine, voile au vent."""
    img = degrade_haut(((40, 110, 200), (110, 170, 230), (210, 230, 245)))
    halo(img, (1200, 200), 300, (255, 250, 220), force=110)
    draw = ImageDraw.Draw(img, "RGBA")
    rnd = random.Random(806)
    for _ in range(14):
        x, y = rnd.randint(-100, W), rnd.randint(80, 420)
        for j in range(5):
            r = rnd.randint(50, 110)
            draw.ellipse([x + j * 60 - r, y - r // 2, x + j * 60 + r, y + r // 2],
                         fill=(255, 255, 255, 70))
    # Mer et île.
    draw.rectangle([0, 680, W, H], fill=(24, 70, 130, 255))
    draw.polygon([(980, 680), (1120, 560), (1200, 600), (1320, 520), (1460, 680)], fill=(40, 60, 70, 255))
    # Voile rouge au premier plan.
    draw.polygon([(260, 760), (330, 300), (520, 700)], fill=(190, 30, 36, 235))
    draw.line([330, 280, 330, 820], fill=(60, 40, 30, 255), width=10)
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_windows() -> Image.Image:
    """Windows 11 : vitres bleues, points braille, ondes sonores."""
    img = degrade_haut(((8, 22, 52), (20, 60, 120), (6, 18, 40)))
    halo(img, (520, 420), 380, (90, 170, 255), force=100)
    draw = ImageDraw.Draw(img, "RGBA")
    for i, (dx, dy) in enumerate(((0, 0), (1, 0), (0, 1), (1, 1))):
        x0, y0 = 300 + dx * 230, 190 + dy * 230
        draw.rounded_rectangle([x0, y0, x0 + 210, y0 + 210], radius=10,
                               fill=(70, 150, 240, 120 + i * 20))
    # Cellules braille.
    for c in range(6):
        for r in range(3):
            for col in range(2):
                if (c + r + col) % 3:
                    x, y = 900 + c * 90 + col * 30, 260 + r * 36
                    draw.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(200, 230, 255, 220))
    # Ondes LE Audio.
    for k in range(5):
        draw.arc([880 - k * 40, 470 - k * 40, 1300 + k * 40, 760 + k * 40], 200, 340,
                 fill=(140, 200, 255, 160 - k * 25), width=5)
    return img.filter(ImageFilter.GaussianBlur(0.6))


BANDEAUX = {
    "band-1222-stalker.jpg": band_stalker,
    "band-1222-xbox.jpg": band_xbox,
    "band-1222-onepiece.jpg": band_onepiece,
    "band-1222-windows.jpg": band_windows,
}


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    for nom, fabrique in BANDEAUX.items():
        image = fabrique().convert("RGB")
        image.save(ASSETS / nom, quality=90, optimize=True)
        print(f"{ASSETS / nom} — {(ASSETS / nom).stat().st_size} o")


if __name__ == "__main__":
    main()
