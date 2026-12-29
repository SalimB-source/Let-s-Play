#!/usr/bin/env python3
"""Bandeaux illustrés, sans texte — édition du 21.12.2026.

Les visuels sociaux ont besoin d'un fond par actu. Aucun visuel d'éditeur
utilisable n'est disponible pour les quatre sujets du 21 décembre (version 4.0
de Wuthering Waves, extension The Deep pour Raft, documentaire Untold: One
Giant Upset, blocage de la recherche pré-entraînement chez Anthropic) : on
dessine donc quatre bandeaux **éditoriaux**, sans titre incrusté — le texte est
posé par `make_social_3_actus_1221.py` et `make_social_actu_slides_1221.py`,
dans la charte du site (violet #4F3494, jaune #f7d900, vert acide #e7fd52).

    .venv-visuels/bin/python scripts/visuels/make_bands_1221.py

Sortie : `scripts/visuels/assets/band-1221-*.jpg` (1600 × 900).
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


def band_wuthering() -> Image.Image:
    """Wuthering Waves 4.0 : crête de Buffalo, dunes de Sierra, météores violets."""
    img = degrade_haut(((24, 10, 52), (58, 22, 96), (106, 52, 140)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (1120, 240), 420, (196, 120, 240), force=80)
    draw = ImageDraw.Draw(img, "RGBA")
    # Soleil bas, cercle d'un monde pâle.
    draw.ellipse([960, 120, 1280, 440], fill=(240, 214, 190, 180))
    draw.ellipse([1020, 180, 1220, 380], fill=(248, 232, 214, 120))
    # Lignes d'horizon ondulées : la Dust Plains.
    for n in range(5):
        y = 500 + n * 78
        points = []
        for x in range(0, W + 20, 40):
            points.append((x, y + round(26 * math.sin((x / 190) + n * 0.7))))
        draw.line(points, fill=(188, 138, 226, 70), width=3)
    # Météores en croix, signature visuelle de Wuthering Waves.
    random.seed(41)
    for _ in range(14):
        x = random.randint(60, W - 60)
        y = random.randint(60, 380)
        long = random.randint(60, 200)
        draw.line([(x, y), (x + long // 2, y + long // 2)], fill=(233, 253, 82, 90), width=4)
        draw.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(233, 253, 82, 220))
    # Strider : silhouette mécanique à quatre pattes sur la crête.
    draw.polygon([(300, 560), (470, 560), (500, 660), (260, 660)], fill=(22, 8, 40, 240))
    draw.ellipse([350, 520, 440, 600], fill=(22, 8, 40, 240))
    draw.line([(320, 660), (290, 780)], fill=(22, 8, 40, 255), width=26)
    draw.line([(440, 660), (480, 780)], fill=(22, 8, 40, 255), width=26)
    draw.line([(380, 560), (380, 500)], fill=(233, 253, 82, 200), width=6)
    # Anneaux vert acide en traversée.
    for cx, cy, r in ((220, 300, 120), (1400, 640, 150)):
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], outline=(233, 253, 82, 60), width=7)
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_raft() -> Image.Image:
    """Raft : cloche de plongée, rayons dans l'eau, ruines englouties."""
    img = degrade_haut(((4, 26, 40), (10, 60, 84), (18, 104, 120)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (820, 220), 460, (70, 190, 190), force=70)
    draw = ImageDraw.Draw(img, "RGBA")
    # Rayons depuis la surface.
    for n in range(9):
        x = 120 + n * 150
        draw.polygon([(x, 0), (x + 90, 0), (x - 140, H)], fill=(190, 244, 238, 26))
    # Cloche de plongée.
    draw.ellipse([640, 260, 980, 560], outline=(233, 253, 82, 200), width=12)
    draw.ellipse([700, 330, 920, 520], outline=(233, 253, 82, 90), width=6)
    draw.rectangle([780, 180, 840, 270], fill=(14, 40, 52, 255))
    draw.ellipse([800, 160, 824, 184], fill=(247, 217, 0, 255))
    # Bulles.
    random.seed(21)
    for _ in range(26):
        x = random.randint(80, W - 80)
        y = random.randint(300, H - 60)
        r = random.choice((4, 6, 9, 13))
        draw.ellipse([x - r, y - r, x + r, y + r], outline=(200, 246, 240, 120), width=3)
    # Colonnes englouties au fond.
    for x, h in ((180, 260), (320, 380), (1240, 300), (1380, 220)):
        draw.rectangle([x, H - h, x + 54, H], fill=(6, 32, 44, 230))
        draw.rectangle([x - 14, H - h - 26, x + 68, H - h], fill=(6, 32, 44, 230))
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_untold() -> Image.Image:
    """One Giant Upset : turf, ballon, gradins et projecteurs d'un 21-18."""
    img = degrade_haut(((10, 16, 34), (20, 34, 58), (34, 58, 88)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (820, 180), 420, (233, 253, 82), force=70)
    draw = ImageDraw.Draw(img, "RGBA")
    # Gradins.
    for n in range(6):
        y = 90 + n * 74
        draw.rectangle([0, y, W, y + 66], fill=(8 + n * 3, 14 + n * 4, 28 + n * 5, 255))
        for x in range(30, W, 62):
            draw.rectangle([x, y + 16, x + 26, y + 40], fill=(200, 210, 235, random.choice((20, 40, 70))))
    # Pelouse et lignes.
    draw.rectangle([0, 560, W, H], fill=(26, 78, 46, 255))
    for y in range(560, H, 46):
        draw.rectangle([0, y, W, y + 23], fill=(22, 70, 42, 255))
    draw.line([(120, 560), (120, H)], fill=(238, 244, 238, 160), width=8)
    draw.line([(W - 120, 560), (W - 120, H)], fill=(238, 244, 238, 160), width=8)
    # Ballon de Super Bowl, posé.
    draw.ellipse([740, 640, 900, 780], fill=(86, 44, 24, 255))
    draw.line([(740, 700), (900, 720)], fill=(238, 244, 238, 200), width=10)
    draw.line([(770, 780), (870, 640)], fill=(238, 244, 238, 160), width=8)
    # Score géant 21-18, en vert acide.
    draw.text((150, 210), "21", font=None, fill=(233, 253, 82, 255))
    # Projecteurs.
    for cx in (220, 1380):
        draw.rectangle([cx - 26, 60, cx + 26, 150], fill=(6, 10, 22, 255))
        draw.polygon([(cx, 150), (cx - 160, 560), (cx + 160, 560)], fill=(233, 253, 82, 30))
    return img.filter(ImageFilter.GaussianBlur(0.6))


def band_anthropic() -> Image.Image:
    """Anthropic : interrupteur d'entraînement, poids, graphe qui se ferme."""
    img = degrade_haut(((18, 8, 44), (40, 18, 78), (72, 40, 120)))
    draw = ImageDraw.Draw(img, "RGBA")
    halo(img, (1180, 300), 420, (150, 100, 230), force=90)
    draw = ImageDraw.Draw(img, "RGBA")
    # Grille technique.
    for x in range(0, W, 74):
        draw.line([(x, 0), (x, H)], fill=(198, 182, 255, 18), width=2)
    for y in range(0, H, 74):
        draw.line([(0, y), (W, y)], fill=(198, 182, 255, 14), width=2)
    # Graphe : courbe montante puis verrouillée.
    points = [(120, 700), (340, 620), (560, 540), (760, 470), (940, 430)]
    for a, b in zip(points, points[1:]):
        draw.line([a, b], fill=(233, 253, 82, 220), width=10)
    for (x, y) in points:
        draw.ellipse([x - 14, y - 14, x + 14, y + 14], fill=(233, 253, 82, 255))
    # Le verrou : la recherche pré-entraînement bloquée.
    draw.rounded_rectangle([980, 300, 1240, 470], radius=26, fill=(247, 217, 0, 235))
    draw.ellipse([1060, 240, 1160, 360], outline=(247, 217, 0, 255), width=26)
    draw.rectangle([1096, 380, 1124, 440], fill=(36, 22, 72, 255))
    # Jetons de données à gauche, abandonnés.
    random.seed(51)
    for _ in range(18):
        x = random.randint(90, 900)
        y = random.randint(560, 840)
        r = random.choice((8, 11, 15))
        draw.rounded_rectangle([x - r, y - r, x + r, y + r], radius=6,
                               outline=(198, 182, 255, 90), width=3)
    return img.filter(ImageFilter.GaussianBlur(0.6))


BANDEAUX = {
    "band-1221-wuthering.jpg": band_wuthering,
    "band-1221-raft.jpg": band_raft,
    "band-1221-untold.jpg": band_untold,
    "band-1221-anthropic.jpg": band_anthropic,
}


def main() -> None:
    ASSETS.mkdir(parents=True, exist_ok=True)
    for nom, fabrique in BANDEAUX.items():
        image = fabrique()
        image.save(ASSETS / nom, quality=90, optimize=True)
        print(f"{ASSETS / nom} — {(ASSETS / nom).stat().st_size} o")


if __name__ == "__main__":
    main()
