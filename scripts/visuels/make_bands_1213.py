#!/usr/bin/env python3
"""Bandeaux illustrés, sans texte — édition du 13.12.2026.

Les visuels sociaux ont besoin d'un fond par actu. Faute de visuel d'éditeur
utilisable pour le PGC, Silver Palace, Tantara et GPT-6.3 Astra, on dessine ici
quatre bandeaux **éditoriaux** (aucun titre incrusté : le texte est posé par
`make_social_3_actus_1213.py` et `make_social_actu_slides_1213.py`), dans la
charte du site. Le cinquième visuel — les Game Awards — réutilise le visuel
officiel déjà présent (`assets/gaming-tga.jpg`).

    python3 scripts/visuels/make_bands_1213.py

Sortie : `scripts/visuels/assets/band-1213-*.jpg` (1600 × 900).
"""
from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
ASSETS = Path(__file__).resolve().parent / "assets"

W, H = 1600, 900


def degrade_haut(colors: tuple[tuple[int, int, int], ...]) -> Image.Image:
    """Dégradé vertical multi-arrêts, du haut vers le bas."""
    bandes = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1) * (len(colors) - 1)
        i = min(len(colors) - 2, int(t))
        k = t - i
        c = tuple(round(colors[i][j] * (1 - k) + colors[i + 1][j] * k) for j in range(3))
        bandes.putpixel((0, y), c)
    return bandes.resize((W, H))


def halo(img: Image.Image, centre: tuple[int, int], rayon: int, color, force: int = 120) -> None:
    """Halo lumineux flou, ajouté en mode écran (addition douce)."""
    calque = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(calque).ellipse(
        [centre[0] - rayon, centre[1] - rayon, centre[0] + rayon, centre[1] + rayon], fill=color
    )
    calque = calque.filter(ImageFilter.GaussianBlur(rayon // 2))
    img.paste(Image.blend(img, calque, force / 255))


def band_pgc() -> Image.Image:
    """Arène en perspective : lignes de grille, anneau de scène, éclat jaune."""
    img = degrade_haut(((9, 12, 30), (26, 20, 58), (52, 36, 96)))
    draw = ImageDraw.Draw(img, "RGBA")
    # Anneau de stade, ellipses concentriques aplaties.
    for i, r in enumerate(range(120, 780, 60)):
        a = max(8, 46 - i * 3)
        draw.ellipse([W // 2 - r * 2, 470 - r // 2, W // 2 + r * 2, 470 + r // 2],
                     outline=(120, 150, 255, a), width=2)
    # Grille au sol en perspective.
    sol = 640
    for k in range(-14, 15):
        x = W // 2 + k * 130
        draw.line([(W // 2 + k * 22, sol), (x, H)], fill=(247, 217, 0, 26), width=2)
    for j in range(1, 8):
        y = sol + int((H - sol) * (j / 8) ** 1.9)
        draw.line([(0, y), (W, y)], fill=(247, 217, 0, 20), width=2)
    # Éclat de scène.
    halo(img, (W // 2, 470), 300, (247, 217, 0), force=70)
    halo(img, (W - 260, 220), 220, (120, 90, 220), force=90)
    return img.filter(ImageFilter.GaussianBlur(0.5))


def band_silver() -> Image.Image:
    """Silvernia : silhouette victorienne, arches, lune pâle."""
    img = degrade_haut(((14, 12, 28), (34, 26, 68), (58, 46, 104)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (1120, 250), 260, (210, 220, 255), force=80)
    draw = ImageDraw.Draw(img, "RGBA")
    # Lune.
    draw.ellipse([1040, 170, 1200, 330], fill=(226, 232, 248, 235))
    draw.ellipse([1085, 205, 1155, 275], fill=(196, 206, 236, 90))
    # Toits et flèches, de gauche à droite.
    random.seed(13)
    x = -40
    while x < W + 40:
        largeur = random.randint(70, 150)
        hauteur = random.randint(150, 330)
        base = 760
        draw.rectangle([x, base - hauteur, x + largeur, H], fill=(16, 14, 34, 245))
        # Flèche ou dôme.
        if random.random() < 0.55:
            draw.polygon([(x, base - hauteur), (x + largeur // 2, base - hauteur - random.randint(50, 110)),
                          (x + largeur, base - hauteur)], fill=(16, 14, 34, 245))
        else:
            draw.ellipse([x + 10, base - hauteur - 22, x + largeur - 10, base - hauteur + 22],
                         fill=(16, 14, 34, 245))
        # Fenêtres : arches allumées.
        for fy in range(3):
            for fx in range(max(1, largeur // 44)):
                wx = x + 16 + fx * 40
                wy = base - hauteur + 40 + fy * 70
                if wy + 34 < H and wx + 20 < x + largeur - 8:
                    draw.rounded_rectangle([wx, wy, wx + 20, wy + 34], radius=9,
                                           fill=(247, 217, 0, random.choice((40, 70, 120))))
        x += largeur + random.randint(0, 6)
    # Brume au sol.
    brume = Image.new("RGB", (W, H), (0, 0, 0))
    ImageDraw.Draw(brume).ellipse([-200, 640, W + 200, 1100], fill=(90, 110, 190))
    img = Image.blend(img, Image.blend(img, brume, 0.35), 0.5)
    halo(img, (300, H - 60), 320, (140, 120, 240), force=110)
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_tantara() -> Image.Image:
    """Scène et faisceaux : les années 1960-1980 du spectacle coréen."""
    img = degrade_haut(((28, 14, 34), (62, 24, 52), (104, 44, 74)))
    draw = ImageDraw.Draw(img, "RGBA")
    # Faisceaux de projecteurs depuis le haut.
    for x0, angle, col in ((260, -0.42, (247, 217, 0)), (760, 0.05, (255, 244, 210)),
                           (1300, 0.38, (247, 190, 90))):
        draw.polygon([(x0 - 50, -40), (x0 + 50, -40),
                      (x0 + int(math.tan(angle) * 1200) + 260, H),
                      (x0 + int(math.tan(angle) * 1200) - 260, H)],
                     fill=(*col, 24))
    # Rideau : plis verticaux.
    for x in range(0, W, 46):
        largeur = 46
        teinte = 30 + (x // 46 % 5) * 10
        draw.rectangle([x, 0, x + largeur, H], fill=(teinte + 34, teinte // 4, teinte // 2, 80))
    # Scène et silhouette de micro.
    draw.rectangle([0, 700, W, H], fill=(22, 10, 16, 220))
    draw.line([(540, 700), (540, 470)], fill=(12, 8, 14, 255), width=10)
    draw.ellipse([496, 402, 584, 490], fill=(12, 8, 14, 255))
    halo(img, (W // 2, 380), 340, (247, 190, 90), force=80)
    return img.filter(ImageFilter.GaussianBlur(1.0))


def band_astra() -> Image.Image:
    """Réseau de nœuds, formes d'onde : le son et le mouvement perçus."""
    img = degrade_haut(((8, 20, 26), (18, 42, 52), (30, 62, 72)))
    draw = ImageDraw.Draw(img, "RGBA")
    # Ondes audio horizontales, décalées.
    for n in range(6):
        y0 = 250 + n * 90
        points = []
        for x in range(0, W + 1, 12):
            t = x / W * math.tau * (1.1 + n * 0.23)
            amp = 44 - n * 4
            points.append((x, y0 + math.sin(t) * amp * (0.5 + 0.5 * math.sin(x / 190))))
        draw.line(points, fill=(231, 253, 82, 60 + n * 18), width=3)
    # Nœuds du réseau.
    random.seed(7)
    for _ in range(46):
        x, y = random.randint(60, W - 60), random.randint(120, H - 120)
        r = random.choice((3, 4, 5, 7))
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(231, 253, 82, random.randint(70, 170)))
    # Traînées de mouvement.
    for _ in range(16):
        x, y = random.randint(0, W), random.randint(0, H)
        draw.line([(x, y), (x + random.randint(60, 220), y - random.randint(0, 40))],
                  fill=(180, 240, 255, 40), width=2)
    halo(img, (300, 300), 300, (40, 190, 200), force=100)
    halo(img, (1250, 700), 320, (231, 253, 82), force=45)
    return img.filter(ImageFilter.GaussianBlur(0.4))


BANDEAUX = {
    "band-1213-pgc.jpg": band_pgc,
    "band-1213-silver.jpg": band_silver,
    "band-1213-tantara.jpg": band_tantara,
    "band-1213-astra.jpg": band_astra,
}


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    for nom, fabrique in BANDEAUX.items():
        image = fabrique()
        image.save(ASSETS / nom, quality=90, optimize=True)
        print(f"{ASSETS / nom} — {(ASSETS / nom).stat().st_size} o")


if __name__ == "__main__":
    main()
