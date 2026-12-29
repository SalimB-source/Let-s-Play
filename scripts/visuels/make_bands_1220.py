#!/usr/bin/env python3
"""Bandeaux illustrés, sans texte — édition du 20.12.2026.

Les visuels sociaux ont besoin d'un fond par actu. Aucun visuel d'éditeur
utilisable n'est disponible pour les quatre sujets du 20 décembre (calendrier
Xbox Wire, DLC Bethesda, Ray Gunn, Muse Glimmer 1.5) : on dessine donc quatre
bandeaux **éditoriaux**, sans titre incrusté — le texte est posé par
`make_social_3_actus_1220.py` et `make_social_actu_slides_1220.py`, dans la
charte du site (violet #4F3494, jaune #f7d900, vert acide #e7fd52).

    .venv-visuels/bin/python scripts/visuels/make_bands_1220.py

Sortie : `scripts/visuels/assets/band-1220-*.jpg` (1600 × 900).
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


def band_xbox() -> Image.Image:
    """Calendrier de sorties : grille de tuiles, anneau vert, éclat jaune."""
    img = degrade_haut(((7, 26, 18), (16, 52, 34), (30, 88, 56)))
    draw = ImageDraw.Draw(img, "RGBA")
    # Tuiles de calendrier, trois colonnes de quatre.
    marge_x, marge_y = 120, 150
    colonne, ligne = 330, 150
    espace_x, espace_y = 28, 24
    for colonne_index in range(3):
        for ligne_index in range(4):
            x = marge_x + colonne_index * (colonne + espace_x)
            y = marge_y + ligne_index * (ligne + espace_y)
            teinte = (23, 66, 46, 200) if (colonne_index + ligne_index) % 2 else (12, 38, 27, 220)
            draw.rounded_rectangle([x, y, x + colonne, y + ligne], radius=18, fill=teinte)
            draw.rounded_rectangle([x, y, x + colonne, y + 34], radius=16, fill=(247, 217, 0, 40))
    # Anneau de lecture, derrière les tuiles.
    halo(img, (1220, 360), 360, (159, 232, 112), force=90)
    draw = ImageDraw.Draw(img, "RGBA")
    draw.ellipse([1060, 200, 1380, 520], outline=(233, 253, 82, 90), width=8)
    # Lignes de grille au sol.
    for k in range(-10, 11):
        x = W // 2 + k * 150
        draw.line([(W // 2 + k * 26, 720), (x, H)], fill=(233, 253, 82, 22), width=2)
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_gamepass() -> Image.Image:
    """Game Pass : anneau de validation, tuiles de DLC, coche."""
    img = degrade_haut(((10, 24, 18), (20, 52, 34), (34, 84, 54)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (800, 420), 420, (143, 224, 106), force=80)
    draw = ImageDraw.Draw(img, "RGBA")
    # Grande coche dans un cercle.
    draw.ellipse([640, 200, 960, 520], outline=(233, 253, 82, 220), width=14)
    draw.line([(720, 360), (786, 432), (900, 282)], fill=(233, 253, 82, 255),
              width=30, joint="curve")
    # Tuiles de DLC en bas.
    for index in range(6):
        x = 250 + index * 180
        draw.rounded_rectangle([x, 640, x + 140, 790], radius=16, fill=(12, 38, 27, 220))
        draw.rectangle([x, 640, x + 140, 676], fill=(247, 217, 0, 60))
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_raygunn() -> Image.Image:
    """Ray Gunn : ville rétro-futuriste, projecteur, silhouette de détective."""
    img = degrade_haut(((12, 18, 40), (28, 36, 74), (52, 52, 104)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (1180, 260), 300, (242, 208, 107), force=90)
    draw = ImageDraw.Draw(img, "RGBA")
    # Lune/projecteur.
    draw.ellipse([1080, 170, 1280, 370], fill=(242, 208, 107, 220))
    # Faisceau de projecteur.
    draw.polygon([(1180, 270), (520, 760), (900, 760)], fill=(242, 208, 107, 34))
    # Gratte-ciel Art déco.
    random.seed(20)
    x = 40
    while x < 1080:
        largeur = random.randint(90, 170)
        hauteur = random.randint(220, 520)
        base = 760
        draw.rectangle([x, base - hauteur, x + largeur, H], fill=(10, 14, 32, 240))
        # Fenêtres en damier.
        for fy in range(max(2, hauteur // 60)):
            for fx in range(max(1, largeur // 40)):
                wx = x + 16 + fx * 36
                wy = base - hauteur + 28 + fy * 56
                if wy + 22 < H and wx + 18 < x + largeur - 10:
                    draw.rectangle([wx, wy, wx + 18, wy + 22], fill=(242, 208, 107, random.choice((36, 70, 120))))
        x += largeur + random.randint(8, 24)
    # Silhouette de détective au premier plan.
    draw.ellipse([820, 560, 900, 640], fill=(6, 8, 18, 255))
    draw.polygon([(830, 640), (890, 640), (940, 780), (780, 780)], fill=(6, 8, 18, 255))
    draw.rectangle([806, 540, 914, 566], fill=(6, 8, 18, 255))
    return img.filter(ImageFilter.GaussianBlur(0.7))


def band_muse() -> Image.Image:
    """Muse Glimmer : réseau neuronal, grille, éclat violet et vert."""
    img = degrade_haut(((20, 12, 48), (42, 24, 84), (74, 46, 128)))
    draw = ImageDraw.Draw(img, "RGBA")
    # Grille de fond.
    for x in range(0, W, 80):
        draw.line([(x, 0), (x, H)], fill=(201, 182, 255, 18), width=2)
    for y in range(0, H, 80):
        draw.line([(0, y), (W, y)], fill=(201, 182, 255, 14), width=2)
    # Nœuds du réseau, reliés.
    random.seed(30)
    points = [(random.randint(80, W - 80), random.randint(100, H - 100)) for _ in range(22)]
    for index, (x, y) in enumerate(points):
        for (x2, y2) in points[index + 1:index + 4]:
            draw.line([(x, y), (x2, y2)], fill=(231, 253, 82, 26), width=2)
    for (x, y) in points:
        r = random.choice((5, 7, 9, 12))
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(231, 253, 82, random.randint(80, 180)))
    halo(img, (420, 300), 340, (106, 79, 208), force=110)
    halo(img, (1220, 640), 320, (231, 253, 82), force=50)
    return img.filter(ImageFilter.GaussianBlur(0.5))


BANDEAUX = {
    "band-1220-xbox.jpg": band_xbox,
    "band-1220-gamepass.jpg": band_gamepass,
    "band-1220-raygunn.jpg": band_raygunn,
    "band-1220-muse.jpg": band_muse,
}


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    for nom, fabrique in BANDEAUX.items():
        image = fabrique()
        image.save(ASSETS / nom, quality=90, optimize=True)
        print(f"{ASSETS / nom} — {(ASSETS / nom).stat().st_size} o")


if __name__ == "__main__":
    main()
