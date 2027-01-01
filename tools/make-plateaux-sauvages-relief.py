"""Cartes de relief des trois plateaux du Monde sauvage (1200x800, RVB).

Usage : python3 tools/make-plateaux-sauvages-relief.py [sylve predateurs colosses]
Rouge : hauteur du terrain, lue par `buildModeledTerrainGeometry`.
Vert : souplesse des feuillages (0 = fixe), lue par `rpgSauvageVivant.js`.
Bleu : matière liquide, eau ou lave, lue par `rpgSauvageVivant.js`.
Dépendances : numpy, pillow, scipy."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter as flou

PUBLIC = Path(__file__).resolve().parent.parent / 'public'
W, H = 1200, 800
X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5)
SOL = .25  # le sol des cartes, dans une plage -0,03 / 0,09


def pas(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def dome(x, y, rx, ry, angle=0):
    """1 au centre, 0 au bord : bombé, avec un flanc net."""
    a = np.radians(angle)
    u = ((X - x) * np.cos(a) + (Y - y) * np.sin(a)) / rx
    v = (-(X - x) * np.sin(a) + (Y - y) * np.cos(a)) / ry
    return np.sqrt(np.clip(1 - u * u - v * v, 0, 1))


def boudin(points, r):
    """Un os ou une branche : demi-cylindre le long de la ligne brisée."""
    d = np.full((H, W), 1e9)
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        dx, dy = x1 - x0, y1 - y0
        k = np.clip(((X - x0) * dx + (Y - y0) * dy) / (dx * dx + dy * dy), 0, 1)
        d = np.minimum(d, np.hypot(X - x0 - k * dx, Y - y0 - k * dy))
    return np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1))


def polygone(points, bord=3):
    image = Image.new('L', (W, H))
    ImageDraw.Draw(image).polygon([tuple(p) for p in points], fill=255)
    return flou(np.asarray(image, np.float32) / 255, bord)


def construire(nom, plateau, zones):
    image = Image.open(PUBLIC / f'plateau-{plateau}-4k-v2.jpg').convert('RGB').resize((W, H), Image.LANCZOS)
    p = np.asarray(image, np.float32) / 255
    r, v, b = p[..., 0], p[..., 1], p[..., 2]
    lum = .3 * r + .59 * v + .11 * b
    detail = flou(lum, .8) - flou(lum, 14)
    liquide = zones['liquide'](p, lum)
    bosses = np.zeros((H, W))
    for hauteur, ellipses in zones['bosses']:
        for e in ellipses:
            # Une pierre plate sur le dessus : le dôme est aplati.
            bosses = np.maximum(bosses, hauteur * dome(*e) ** .6)
    for hauteur, rayon, *lignes in zones.get('boudins', []):
        for ligne in lignes:
            bosses = np.maximum(bosses, hauteur * boudin(ligne, rayon))
    souple = np.zeros((H, W))
    feuille = np.zeros((H, W))
    for hauteur, force, ellipses in zones['feuillages']:
        for e in ellipses:
            d = dome(*e)
            souple = np.maximum(souple, force * pas(0, .55, d))
            feuille = np.maximum(feuille, hauteur * d)
    # Les feuilles claires sont en haut de la ramure, les trous sombres en bas.
    clair = np.clip((flou(lum, 1.2) - .1) / .3, 0, 1)
    bosses = np.maximum(bosses, feuille * (.35 + .65 * clair))
    souple *= 1 - pas(.02, .2, sum(h * dome(*e) for h, es in zones['bosses'] for e in es))
    marge = pas(0, 1, np.maximum(pas(385, 300, X), pas(815, 900, X)))
    h = SOL + marge * .05 + bosses * .72 * (1 - SOL)
    h += detail * (.3 + .9 * np.clip(bosses * 2, 0, 1) + .25 * marge)
    h = h * (1 - liquide) + (.03 + .05 * lum) * liquide
    for profondeur, ellipses in zones.get('creux', []):
        for e in ellipses:
            h -= profondeur * dome(*e)
    h = flou(np.clip(h, 0, 1), .7)
    souple = flou(souple * (1 - liquide), 2)
    sortie = np.stack([h, np.clip(souple, 0, 1), np.clip(liquide, 0, 1)], -1)
    # Vert et bleu en 32 paliers : le fichier reste léger.
    sortie[..., 1:] = np.round(sortie[..., 1:] * 31) / 31
    cible = PUBLIC / f'plateau-{plateau}-relief.png'
    Image.fromarray(np.round(sortie * 255).astype(np.uint8)).save(cible, optimize=True)
    print(cible.name, cible.stat().st_size, 'sol', round(float(h[600:640, 560:640].mean()), 3))


def sans(masque, rochers, marge=1.0):
    for (x, y, rx, ry, *a) in rochers:
        masque = masque * (1 - pas(0, .5, dome(x, y, rx * marge, ry * marge, *a)))
    return masque


# --- La Sylve des Anciens ---
SYLVE_EAU = [(38, 420, 22, 33), (37, 320, 16, 20), (45, 22, 18, 25), (15, 75, 12, 20), (42, 125, 14, 20), (8, 190, 14, 45),
             (25, 632, 12, 12), (5, 460, 12, 25), (66, 345, 18, 20), (8, 125, 14, 28), (1152, 245, 15, 18), (1150, 365, 15, 18),
             (1180, 420, 25, 48), (1170, 700, 17, 15), (1185, 310, 16, 20), (1196, 140, 12, 30), (1175, 545, 17, 17)]
SYLVE_BERGE = [(85, 392, 20, 30), (80, 150, 18, 32), (83, 440, 15, 15), (68, 610, 20, 32), (1137, 480, 21, 40), (1128, 405, 16, 25),
               (1135, 575, 18, 28), (1135, 672, 16, 28), (1124, 250, 12, 40)]


def sylve_eau(p, lum):
    gauche = polygone([(20, 0), (18, 300), (12, 400), (18, 500), (14, 600), (0, 690), (0, 800), (20, 800), (28, 760), (50, 700), (48, 620),
                       (60, 540), (60, 400), (62, 350), (78, 280), (70, 200), (62, 140), (65, 60), (75, 0)])
    droite = polygone([(1130, 0), (1136, 100), (1130, 200), (1124, 300), (1140, 360), (1145, 450), (1160, 520), (1148, 600), (1152, 680),
                       (1176, 740), (1186, 800), (1200, 800), (1200, 400), (1195, 300), (1178, 200), (1185, 100), (1170, 0)])
    return sans(np.maximum(gauche, droite), SYLVE_EAU + SYLVE_BERGE)


SYLVE = dict(
    liquide=sylve_eau,
    bosses=[
        (.8, [(210, 275, 42, 76, -6), (1050, 440, 42, 78, 24)]),
        (.62, [(195, 455, 80, 60, 12), (940, 285, 52, 56), (1000, 662, 105, 42, -33)]),
        (.5, [(205, 612, 55, 38), (957, 478, 34, 28), (340, 670, 40, 36), *[e for e in SYLVE_BERGE]]),
        (.4, [(285, 628, 27, 24), (155, 377, 22, 20), (908, 622, 24, 22), *SYLVE_EAU]),
        (.42, [(139, 312, 15, 11), (124, 329, 11, 9), (159, 326, 12, 10), (146, 342, 10, 8),
               (1091, 511, 15, 10), (1071, 529, 11, 9), (1105, 529, 11, 9), (1086, 544, 9, 8)]),
    ],
    boudins=[(.35, 11, [(220, 180), (150, 230), (120, 250)], [(240, 180), (300, 190), (345, 205)], [(200, 185), (150, 190), (110, 190)],
              [(1030, 215), (1010, 290), (1000, 350), (965, 410)], [(1040, 230), (1070, 280), (1080, 330)], [(1020, 250), (985, 320), (970, 360)]),
             (.3, 5, [(125, 615), (165, 580), (200, 555), (228, 555)], [(135, 585), (155, 545), (160, 512)], [(155, 545), (195, 530)], [(195, 560), (203, 525)])],
    feuillages=[
        (1, 1, [(200, 75, 140, 105), (1000, 90, 130, 112), (170, 730, 140, 90), (1055, 745, 120, 82)]),
        (.8, 1, [(290, 740, 90, 75), (215, 150, 62, 38), (915, 100, 52, 70), (1060, 165, 50, 38), (950, 775, 60, 50)]),
        (.42, .8, [(235, 360, 70, 66), (955, 540, 66, 58), (112, 262, 44, 40), (325, 605, 36, 46), (385, 720, 36, 50), (335, 110, 38, 75),
                   (850, 680, 36, 36), (845, 45, 32, 50), (870, 760, 42, 42)]),
        (.25, .45, [(270, 250, 60, 50), (110, 555, 45, 50), (270, 530, 48, 50), (870, 240, 45, 55), (940, 385, 48, 42), (1030, 575, 45, 35),
                    (865, 180, 35, 40), (1095, 290, 25, 45), (330, 30, 50, 40), (100, 620, 30, 30)]),
    ],
)

# --- Les Prédateurs de la Canopée ---
ROCHES = [(965, 385, 33, 36), (1090, 740, 66, 44, 20), (265, 632, 36, 28), (330, 525, 32, 28), (250, 740, 40, 42), (180, 20, 45, 26)]
NID = (1022, 210, 92, 78)


def lave(p, lum):
    r, v, b = p[..., 0], p[..., 1], p[..., 2]
    chaud = flou(pas(.42, .72, r) * pas(.18, .4, r - b), 1)
    coulee = polygone([(0, 0), (62, 0), (58, 110), (34, 200), (36, 260), (25, 330), (32, 420), (46, 480), (30, 540), (12, 620), (30, 660),
                       (62, 720), (50, 800), (0, 800)], 4)
    coulee = np.maximum(coulee, polygone([(1165, 0), (1150, 60), (1165, 130), (1172, 200), (1172, 280), (1180, 340), (1172, 420), (1165, 500),
                                          (1172, 560), (1160, 640), (1165, 700), (1145, 800), (1185, 800), (1200, 720), (1200, 0)], 4))
    return np.clip(chaud * coulee * 1.3, 0, 1)


PREDATEURS = dict(
    liquide=lave,
    bosses=[
        (.6, ROCHES), (.35, [(365, 625, 22, 20), (380, 670, 16, 16), (317, 470, 20, 20), (815, 165, 18, 16), (793, 700, 14, 14)]),
        (.62, [(165, 490, 62, 45), (225, 525, 42, 34, 25), (165, 570, 65, 30, 42)]),
        (.5, [(1026, 190, 21, 27), (993, 214, 20, 26), (1055, 220, 24, 21), (1015, 247, 20, 25)]),
        (.28, [(600, 210, 11, 34), (600, 562, 11, 32), (432, 390, 30, 10, -8), (768, 390, 30, 10, 8)]),
    ],
    boudins=[(.6, 17, [(140, 65), (185, 110), (230, 170), (262, 220), (285, 280), (288, 340), (275, 375)]),
             (.42, 7, [(185, 150), (140, 165), (120, 205)], [(200, 165), (155, 190), (140, 230)], [(210, 182), (165, 215), (150, 260)],
              [(220, 208), (170, 245), (158, 290)], [(232, 232), (185, 275), (170, 320)], [(248, 255), (205, 290), (190, 335)]),
             (.45, 13, [(1000, 525), (1080, 560), (1105, 600), (1120, 645)]), (.3, 6, [(1000, 555), (1050, 585), (1075, 620)]),
             (.3, 6, [(170, 745), (215, 700), (245, 655)], [(225, 690), (300, 680)]),
             (.4, 10, [(930 + 92 - 84 * np.cos(a) , 210 + 70 * np.sin(a)) for a in np.linspace(0, 6.3, 40)])],
    feuillages=[
        (.6, 1, [(110, 275, 64, 78), (90, 580, 60, 54), (1080, 340, 66, 62), (880, 20, 64, 52), (880, 735, 84, 64), (145, 665, 66, 42),
                 (140, 775, 62, 42), (300, 35, 50, 46)]),
        (.5, 1, [(272, 95, 46, 52), (75, 385, 46, 56), (905, 180, 48, 52), (885, 75, 38, 42), (945, 110, 26, 46), (1030, 40, 104, 38),
                 (1105, 120, 45, 85), (1090, 440, 46, 48), (1138, 550, 34, 40), (335, 755, 56, 52), (1000, 705, 50, 46)]),
        (.35, .9, [(352, 90, 30, 36), (330, 145, 24, 52), (297, 412, 27, 29), (100, 735, 30, 26), (190, 405, 62, 40), (325, 275, 32, 42),
                   (70, 505, 28, 38), (315, 585, 32, 32), (185, 345, 32, 26), (380, 715, 32, 32), (980, 330, 28, 29), (925, 270, 42, 36),
                   (885, 335, 27, 32), (1012, 375, 24, 32), (1060, 525, 52, 32), (1070, 620, 32, 48), (965, 770, 36, 42), (1010, 465, 32, 27),
                   (930, 672, 46, 26), (280, 475, 38, 32)]),
    ],
    creux=[(.16, [(917, 490, 38, 56), (895, 600, 34, 46)])],
)

# --- Les Colosses du Sous-Bois ---
PAS = [(298, 195), (300, 320), (312, 485), (878, 205), (920, 360), (895, 505)]
ILOTS = [(37, 218, 15, 15), (8, 270, 19, 30), (8, 100, 12, 20), (12, 378, 18, 20), (1167, 170, 15, 17), (1186, 285, 30, 42),
         (1157, 765, 16, 16), (50, 580, 17, 19), (1198, 95, 9, 16), (1198, 572, 8, 14)]


def riviere(p, lum):
    r, v, b = p[..., 0], p[..., 1], p[..., 2]
    gauche = polygone([(0, 0), (100, 0), (100, 150), (96, 250), (72, 320), (66, 400), (60, 470), (54, 560), (48, 650), (42, 800), (0, 800)], 5)
    droite = polygone([(1108, 0), (1108, 90), (1082, 130), (1088, 200), (1096, 290), (1130, 340), (1142, 400), (1150, 480), (1152, 560),
                       (1152, 640), (1148, 720), (1150, 800), (1200, 800), (1200, 0)], 5)
    fleuve = sans(np.maximum(gauche, droite), ILOTS, 1.1)
    # L'eau des empreintes est froide, la boue est chaude.
    froid = pas(-.02, .045, flou(b, 1.5) - flou(r, 1.5))
    mares = np.zeros((H, W))
    for x, y in PAS:
        mares = np.maximum(mares, pas(0, .4, dome(x, y, 47, 50)) * froid)
    return np.maximum(fleuve, flou(mares, 1))


COLOSSES = dict(
    liquide=riviere,
    bosses=[
        (.62, [(222, 585, 56, 48), (262, 655, 36, 45, 20), (1060, 600, 68, 46, 32), (1052, 745, 44, 54), (165, 680, 34, 38)]),
        (.5, [(215, 245, 32, 35), (235, 45, 36, 42), (137, 470, 32, 28), (1120, 500, 26, 40), (1090, 40, 20, 42), (990, 22, 40, 34),
              (1055, 405, 30, 28), (1055, 285, 23, 23), (1085, 365, 23, 23)]),
        (.38, [(325, 45, 20, 25), (90, 435, 16, 19), (128, 620, 21, 26), (115, 190, 16, 18), (110, 230, 12, 14), (350, 660, 21, 16),
               (345, 722, 22, 14), (1037, 240, 16, 18), (1075, 190, 15, 18), (1012, 430, 18, 15), (322, 685, 14, 13), *ILOTS]),
    ],
    boudins=[(.42, 13, [(148, 215), (155, 265), (190, 310), (215, 350), (228, 400), (225, 440), (205, 490), (185, 520), (160, 570)],
              [(932, 75), (952, 118), (968, 165), (985, 215), (998, 270), (1005, 320), (1030, 372)]),
             (.42, 10, [(1060, 430), (1078, 470), (1087, 505)], [(893, 642), (925, 610)], [(945, 645), (985, 700)]),
             (.6, 7, [(255, 620), (298, 590)], [(265, 625), (325, 607)], [(280, 665), (298, 658)])],
    feuillages=[
        (.55, 1, [(225, 770, 70, 64), (937, 757, 56, 48), (150, 375, 47, 44), (155, 120, 33, 32), (885, 60, 38, 42)]),
        (.4, 1, [(190, 160, 36, 42), (105, 655, 32, 48), (120, 320, 32, 27), (110, 550, 26, 28), (175, 430, 22, 24), (345, 82, 20, 27),
                 (385, 165, 15, 28), (385, 270, 15, 28), (378, 415, 14, 22), (385, 700, 20, 27), (368, 772, 22, 27), (1030, 160, 27, 38),
                 (1115, 400, 24, 44), (1015, 490, 34, 52), (1120, 660, 40, 48), (955, 582, 27, 32), (835, 120, 25, 32), (815, 250, 14, 32),
                 (835, 325, 20, 27), (965, 432, 20, 22), (1010, 92, 26, 36), (825, 575, 20, 26)]),
        (.4, .9, [(947, 262, 29, 31), (1053, 515, 25, 25), (1010, 655, 29, 31)]),
    ],
    creux=[(.05, [(x, y, 44, 48) for x, y in PAS])],
)

TOUS = {'sylve': ('sylve-des-anciens', SYLVE), 'predateurs': ('predateurs-de-la-canopee', PREDATEURS),
        'colosses': ('colosses-du-sous-bois', COLOSSES)}
if __name__ == '__main__':
    for nom in sys.argv[1:] or TOUS:
        construire(nom, *TOUS[nom])
