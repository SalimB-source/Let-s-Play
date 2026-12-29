"""Construit la carte de hauteurs de la Nécropole des dalles (Nil sur le bord droit).

Usage : python3 tools/make-plateau-necropole-relief.py <illustration> <sortie.png>
Dépendances : numpy, pillow, scipy.
Affiche la plage `bas`/`haut` (fraction de la largeur de l'image) à reporter
dans `terrainModele` du thème `necropole-des-dalles`.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import gaussian_filter, binary_opening, binary_closing

src, out = sys.argv[1], sys.argv[2]
img = Image.open(src).convert("RGB")
NX, NY = 640, 360                 # grille au format 16:9 de la peinture
W = 1.5                           # largeur de référence du plateau (unités)

# repères relevés sur la peinture réduite à 1200×675
gx = np.linspace(0, 1200, NX)[None, :].repeat(NY, 0)
gy = np.linspace(0, 675, NY)[:, None].repeat(NX, 1)
rgb = np.asarray(img.resize((NX, NY)).filter(ImageFilter.GaussianBlur(1.5)), np.float32)
r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]

def rect(x0, y0, x1, y1):
    return (gx >= x0) & (gx <= x1) & (gy >= y0) & (gy <= y1)

h = np.zeros((NY, NX), np.float32)

# le Nil : l'eau (bleue) se creuse, la berge descend en pente douce
eau = (b > r + 8) & (gx > 900)
eau = binary_closing(binary_opening(eau, iterations=2), iterations=3)
h -= gaussian_filter(eau.astype(np.float32), 4) * 0.05

# roseaux, papyrus et palmiers de la rive (verts) : touffes en relief
vert = (g > r * 0.92) & (g > b) & (gx > 820) & ~eau
h += gaussian_filter(vert.astype(np.float32), 2) * 0.022
for cx, cy in [(915, 30), (865, 90), (955, 340), (915, 570), (85, 195)]:
    d = np.hypot(gx - cx, gy - cy)
    m = d < 55
    h[m] = np.maximum(h[m], (1 - d[m] / 55) * 0.05)

# le grand cercle : dalle surélevée, anneau gravé un peu plus haut
d = np.hypot(gx - 590, gy - 325)
h[d < 222] = np.maximum(h[d < 222], 0.016)
anneau = (d > 158) & (d < 216)
h[anneau] = 0.024
h[(d > 216) & (d < 222)] = 0.011

# pyramides vues d'en haut : quatre faces jusqu'à la pointe
def pyramide(x0, y0, x1, y1, haut):
    cx, cy, rx, ry = (x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2
    t = np.maximum(np.abs(gx - cx) / rx, np.abs(gy - cy) / ry)
    m = t < 1
    h[m] = np.maximum(h[m], (1 - t[m]) * haut)

pyramide(35, 18, 163, 150, 0.13)
pyramide(35, 500, 163, 638, 0.13)

# vases canopes : trois cylindres alignés en haut et en bas
for cy in (58, 568):
    for cx in (250, 290, 328):
        dd = np.hypot(gx - cx, gy - cy)
        h[dd < 20] = np.maximum(h[dd < 20], 0.045)

# obélisque couché, blocs tombés et stèles de la rive
for zone, haut in [((40, 250, 255, 335), 0.03), ((340, 585, 440, 645), 0.025),
                   ((790, 0, 832, 80), 0.04), ((885, 240, 925, 310), 0.035), ((790, 565, 832, 670), 0.04)]:
    m = rect(*zone)
    h[m] = np.maximum(h[m], haut)

h = gaussian_filter(h, 0.9)

# grain de la pierre et des blocs épars : relief tiré de la luminance
lum = (0.3 * r + 0.59 * g + 0.11 * b) / 255
grain = np.where(eau, 0.003, 0.016)
h = (h + (lum - lum[~eau].mean()) * grain).astype(np.float32)

lo, hi = float(h.min()), float(h.max())
Image.fromarray(np.round((h - lo) / (hi - lo) * 255).astype(np.uint8)).save(out)
print("relief", out, "bas", round(lo / W, 5), "haut", round(hi / W, 5))
