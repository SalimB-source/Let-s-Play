#!/usr/bin/env python3
"""« La discussion de Lucia » posée dans l'écran du téléphone, refonte v12.

La conversation est **incrustée en perspective dans l'écran du smartphone** de
la capture in-game (Rockstar Games) : GTA VI, Vice City, la main qui tient le
téléphone, le quartier derrière. L'écran est repeint en messagerie, plaqué dans
le quadrilatère de la vitre, puis fondu dans la photo.

    python3 scripts/visuels/make_lucia_telephone.py            # FR, EN, DZ
    python3 scripts/visuels/make_lucia_telephone.py --lang ar  # derja seule

Sorties (1080 × 1350, `-dz` = derja en lettres latines) :

    visuels/social/lucia-discussion-v12-telephone-fr.png
    visuels/social/lucia-discussion-v12-telephone-en.png
    visuels/social/lucia-discussion-v12-telephone-dz.png

Même langage visuel que la version plein cadre : pastille de présence,
horodatages discrets, bulles en dégradé (rose Lucia / bleu Jason), ombres
douces, cases rondes. La mise en page de l'écran est **mesurée avant d'être
dessinée** : le corps de police monte jusqu'à remplir la vitre.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from bulles import couper as _couper, poser_bulle  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"

# ---- La photo source (896 × 1200) et le quadrilatère du verre ----------
# Coins du verre relevés sur l'image (intérieur du liseré noir du combiné).
PHOTO = ASSETS / "phone-vice-city-v4b.jpg"
QUAD = [(296, 259), (601, 258), (607, 884), (296, 886)]

# Coins du combiné lui-même, pour plaquer un masque fidèle.
COINS_COMBINE = 52       # rayon des coins hauts, en px photo
COINS_BAS = 52

# ---- Recadrage portrait : la main, le téléphone, la rue derrière --------
CROP = (0, 0, 896, 1200)
W, H = 1080, 1350

# ---- Maquette de l'écran : même rapport que la vitre (306 × 628) ------
EC_W = 612                       # 2 × 306 : la maquette est dessinée en 2×
EC_H = 1254                      # 2 × 627
SAFE_BAS = 22                    # marge sous la dernière bulle

# Encoche du combiné, relevée sur la photo (boîtier + haut-parleur). Le
# verre la laisse voir : la maquette la perce au lieu de la recouvrir.
ENC_HAUT, ENC_BAS, ENC_GAUCHE, ENC_DROITE = -24, 84, 146, 434
ENC_RAYON = 12
HP = (232, 44, 380, 52)          # haut-parleur, dans l'encoche
BARRE = False   # l'écran du combiné garde sa propre barre système

ENCRE = (15, 18, 24)
MUTED = (122, 126, 136)
FILET = (232, 234, 240)
ROSE_HAUT, ROSE_BAS = (255, 96, 158), (226, 32, 112)
BLEU_HAUT, BLEU_BAS = (74, 138, 255), (28, 84, 224)
TEXTE = (255, 255, 255)

FICHIERS = {
    "fr": "lucia-discussion-v12-telephone-fr.png",
    "en": "lucia-discussion-v12-telephone-en.png",
    "ar": "lucia-discussion-v12-telephone-dz.png",
}

CREDITS = {
    "fr": ["Lucia et Jason — captures in-game de GTA VI",
           "© Rockstar Games. Montage d’humour."],
    "en": ["Lucia and Jason — GTA VI in-game captures",
           "© Rockstar Games. Humour edit."],
    "ar": ["Lucia w Jason — captures in-game de GTA VI",
           "© Rockstar Games. Montage d’humour (derja)."],
}


# --------------------------------------------------------------------------
# Perspective : résolution d'un système 8 × 8 (pas de numpy ici)
# --------------------------------------------------------------------------
def _resoudre(matrice, second):
    n = len(matrice)
    m = [ligne[:] + [second[i]] for i, ligne in enumerate(matrice)]
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        m[col], m[pivot] = m[pivot], m[col]
        valeur = m[col][col]
        for j in range(col, n + 1):
            m[col][j] /= valeur
        for r in range(n):
            if r != col and m[r][col]:
                facteur = m[r][col]
                for j in range(col, n + 1):
                    m[r][j] -= facteur * m[col][j]
    return [m[i][n] for i in range(n)]


def perspective(dst, src):
    """Coefficients PIL : la sortie (dst) est échantillonnée dans la source."""
    a, b = [], []
    for (x_d, y_d), (x_s, y_s) in zip(dst, src):
        a.append([x_d, y_d, 1, 0, 0, 0, -x_d * x_s, -y_d * x_s])
        b.append(x_s)
        a.append([0, 0, 0, x_d, y_d, 1, -x_d * y_s, -y_d * y_s])
        b.append(y_s)
    return _resoudre(a, b)


# --------------------------------------------------------------------------
# Texte
# --------------------------------------------------------------------------
def latin(name: str, size: int) -> "ImageFont.FreeTypeFont":
    from PIL import ImageFont
    return ImageFont.truetype(str(FONTS / name), size)


def mesurer(font, texte: str) -> float:
    return font.width(texte) if hasattr(font, "width") else font.getlength(texte)


def dessiner(img, xy, texte, font, fill, anchor="la"):
    if hasattr(font, "draw"):
        font.draw(img, xy, texte, fill, anchor=anchor)
    else:
        ImageDraw.Draw(img).text(xy, texte, font=font, fill=fill, anchor=anchor)


def couper(texte: str, font, largeur: float) -> list[str]:
    return _couper(texte, font, largeur, mesurer)


def avatar(taille: int) -> Image.Image | None:
    from make_lucia_liste_courses import avatar as _avatar
    return _avatar(taille)


def rendu_ecran(lang: str) -> Image.Image:
    """Maquette de la messagerie, dessinée à la taille exacte de la vitre.

    Aucune zone interactive ne touche le bord : une marge de sécurité garde
    l'avatar, les points d'action et les bulles à distance des coins arrondis
    du combiné, et la zone sûre sous l'encoche reste vide.
    """
    from make_lucia_liste_courses import LANGUES

    data = LANGUES[lang]
    marge = 30                      # marge de sécurité, en px de maquette
    w, h = EC_W, EC_H

    img = Image.new("RGBA", (w, h), (255, 255, 255, 255))
    draw = ImageDraw.Draw(img)

    # ---- En-tête : avatar, nom, présence, points d'action --------------
    av = 74
    ax, ay = marge, ENC_BAS + 16
    tile = avatar(av)
    if tile is not None:
        masque = Image.new("L", tile.size, 0)
        ImageDraw.Draw(masque).ellipse([0, 0, tile.width, tile.height], fill=255)
        img.paste(tile, (ax, ay), masque)
    pr = 10
    px, py = ax + av - pr - 3, ay + av - pr - 3
    draw.ellipse([px - pr - 4, py - pr - 4, px + pr + 4, py + pr + 4],
                 fill=(255, 255, 255))
    draw.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(52, 199, 123))

    f_nom = latin("Inter-700.ttf", 30)
    f_sous = latin("Inter-400.ttf", 18)
    tx = ax + av + 20
    dessiner(img, (tx, ay + av / 2 - 28), data["nom"], f_nom, ENCRE)
    dessiner(img, (tx, ay + av / 2 + 6), data["sous_titre"], f_sous, MUTED)
    cy_points = round(ay + av / 2)
    for i in range(3):
        cx = w - marge - 6 - (2 - i) * 16
        draw.ellipse([cx - 5, cy_points - 5, cx + 5, cy_points + 5],
                     fill=(198, 202, 210))
    entete_h = ay + av + 16
    draw.rectangle([0, entete_h, w, entete_h + 1.5], fill=FILET)

    # ---- Géométrie de la conversation ---------------------------------
    pad = 18
    largeur_max = w - 2 * marge - 64
    largeur_liste = w - 2 * marge - 40
    haut = entete_h + 34
    bas = h - SAFE_BAS
    inter = 1.34

    for corps in range(40, 15, -1):
        f_chat = latin("Inter-400.ttf", corps)
        f_liste = latin("Inter-400.ttf", corps - 2)
        interligne = int(corps * inter)
        items = [couper(i, f_liste, largeur_liste - 2 * pad - 26)
                 for i in data["courses"]]
        h_liste = (pad + sum(len(i) for i in items) * interligne
                   + len(items) * 7 + pad)
        bulles = [
            couper(data["entrant_1"], f_chat, largeur_max - 2 * pad),
            None,
            couper(data["sortant_1"], f_chat, largeur_max - 2 * pad),
            couper(data["entrant_2"], f_chat, largeur_max - 2 * pad),
        ]
        hauteurs = [h_liste if b is None else len(b) * interligne + 2 * pad
                    for b in bulles]
        ecart = 12
        total = sum(hauteurs) + len(bulles) * ecart + 64
        if haut + total <= bas:
            libre = bas - 64 - haut - (total - len(bulles) * ecart)
            ecart += max(0, libre // (len(bulles) - 1))
            break

    f_horo = latin("Inter-400.ttf", 15)

    def horo(texte: str, y: int) -> int:
        largeur = mesurer(f_horo, texte)
        dessiner(img, ((w - largeur) / 2, y), texte, f_horo, (168, 172, 182))
        return y + 26

    def bulle(lignes, sens, largeur, y):
        hh = len(lignes) * interligne + 2 * pad
        x0 = w - marge - largeur if sens == "droite" else marge
        haut_, bas_ = (BLEU_HAUT, BLEU_BAS) if sens == "droite" \
            else (ROSE_HAUT, ROSE_BAS)
        poser_bulle(img, (x0, y, x0 + largeur, y + hh), cote=sens,
                    haut=haut_, bas=bas_, rayon_max=30, bec=13,
                    ombre=0.10, decalage=3)
        yy = y + pad
        for ligne in lignes:
            dessiner(img, (x0 + pad, yy), ligne, f_chat, TEXTE)
            yy += interligne
        return y + hh

    y = horo(data["horodatage_1"], haut)
    y = bulle(bulles[0], "gauche", largeur_max, y) + ecart

    x0 = marge
    poser_bulle(img, (x0, y, x0 + largeur_liste, y + h_liste), cote="gauche",
                haut=ROSE_HAUT, bas=ROSE_BAS, rayon_max=30, bec=13,
                ombre=0.10, decalage=3)
    yy = y + pad
    for lignes in items:
        draw.ellipse([x0 + pad, yy + 5, x0 + pad + 17, yy + 22],
                     outline=TEXTE, width=2)
        for ligne in lignes:
            dessiner(img, (x0 + pad + 28, yy), ligne, f_liste, TEXTE)
            yy += interligne
        yy += 7
    y += h_liste + ecart

    y = bulle(bulles[2], "droite", largeur_max, y) + ecart
    y = bulle(bulles[3], "gauche", largeur_max, y) + 14
    horo(data["horodatage_2"], min(y, bas - 30))

    # ---- Barre de saisie, quand l'écran n'en a pas déjà une -----------
    if BARRE:
        barre_h = 62 * u
        haut_barre = h - barre_h
        draw.rectangle([0, haut_barre, w, haut_barre + u], fill=FILET)
        champ = [18 * u, haut_barre + 12 * u, w - 74 * u, h - 12 * u]
        draw.rounded_rectangle(champ, radius=(champ[3] - champ[1]) // 2,
                               fill=(244, 245, 248), outline=(232, 234, 240),
                               width=1 * u)
        f_msg = latin("Inter-400.ttf", 16 * u)
        dessiner(img, (champ[0] + 22 * u, champ[1] + 10 * u), "Message…",
                 f_msg, (150, 154, 164))
        # Bouton d'envoi, rose, avec sa flèche.
        cx, cy, r = w - 40 * u, haut_barre + barre_h // 2, 22 * u
        draw.ellipse([cx - r, cy - r, cx + r, cy + r], fill=ROSE_BAS)
        draw.polygon([(cx - 7 * u, cy - 8 * u), (cx + 9 * u, cy),
                      (cx - 7 * u, cy + 8 * u)], fill=(255, 255, 255))
    # ---- Encoche du combiné, par-dessus la maquette --------------------
    calque = Image.new("L", (w, h), 0)
    ImageDraw.Draw(calque).rounded_rectangle(
        [ENC_GAUCHE, ENC_HAUT, ENC_DROITE, ENC_BAS], radius=ENC_RAYON,
        fill=255)
    calque = calque.filter(ImageFilter.GaussianBlur(1.2))
    img.paste(Image.new("RGBA", (w, h), (10, 13, 13, 255)), (0, 0), calque)
    # Haut-parleur et capteur photo, comme sur le combiné.
    boite = Image.new("L", (w, h), 0)
    ImageDraw.Draw(boite).rounded_rectangle(HP, radius=4, fill=255)
    boite = boite.filter(ImageFilter.GaussianBlur(1.0))
    img.paste(Image.new("RGBA", (w, h), (4, 5, 5, 255)), (0, 0), boite)
    return img


def reflet(taille) -> Image.Image:
    """Bande lumineuse oblique, comme le ciel qui se reflète dans la vitre."""
    base = Image.linear_gradient("L").resize((200, 200))
    base = base.rotate(-34, expand=True, resample=Image.BICUBIC)
    return base.resize(taille, Image.BICUBIC).point(lambda v: int(v * 0.02))


def pied(fond: Image.Image) -> Image.Image:
    """Voile sombre dégradé en bas : le crédit reste lisible sur la main."""
    voile = Image.linear_gradient("L")
    voile = voile.resize((fond.width, 220), Image.BILINEAR)
    voile = voile.point(lambda v: int((v / 255) ** 1.6 * 205))
    noir = Image.new("RGB", (fond.width, 220), (6, 10, 8))
    base = fond.convert("RGB").crop((0, fond.height - 220, fond.width,
                                     fond.height))
    base = Image.composite(noir, base, voile)
    fond = fond.convert("RGB")
    fond.paste(base, (0, fond.height - 220))
    return fond


def rendre(lang: str) -> Image.Image:
    photo = Image.open(PHOTO).convert("RGB")
    fond = photo.crop(CROP).resize((W, H), Image.LANCZOS)
    fond = fond.filter(ImageFilter.UnsharpMask(radius=2, percent=45, threshold=3))

    # Quadrilatère de l'écran, ramené dans le repère du visuel final.
    kx = W / (CROP[2] - CROP[0])
    ky = H / (CROP[3] - CROP[1])
    quad = [((x - CROP[0]) * kx, (y - CROP[1]) * ky) for x, y in QUAD]

    ecran = rendu_ecran(lang).convert("RGBA")

    # La vitre : très légèrement floue, avec un reflet discret.
    ecran = Image.eval(ecran.convert("RGB"), lambda v: int(v * 0.97))
    ecran = ecran.filter(ImageFilter.GaussianBlur(0.9))
    lueur = reflet(ecran.size)
    ecran = ImageChops.add(ecran, Image.merge("RGB", (lueur, lueur, lueur)))

    # Coins de la maquette au même rayon que ceux du combiné (mesuré sur la
    # photo), sinon le verre déborde en pointe dans les coins de l'appareil.
    rayon = COINS_COMBINE * ecran.width / (QUAD[1][0] - QUAD[0][0])
    masque = Image.new("L", ecran.size, 0)
    ImageDraw.Draw(masque).rounded_rectangle(
        [0, 0, ecran.width - 1, ecran.height - 1], radius=round(rayon),
        fill=255)
    masque = masque.filter(ImageFilter.GaussianBlur(0.8))
    ecran.putalpha(masque)

    source = [(0, 0), (ecran.width - 1, 0), (ecran.width - 1, ecran.height - 1),
              (0, ecran.height - 1)]
    plaque = ecran.transform((W, H), Image.PERSPECTIVE,
                             perspective(quad, source), Image.BICUBIC)
    fond = fond.convert("RGBA")
    fond.alpha_composite(plaque)

    # ---- Crédit, deux lignes en pied de photo -------------------------
    fond = pied(fond)
    f_cred = latin("Inter-400.ttf", 17)
    x_cred = 26
    for i, ligne in enumerate(reversed(CREDITS[lang])):
        cy = H - 18 - i * 30
        for dx, dy in ((2, 2), (1, 2), (2, 1)):
            dessiner(fond, (x_cred + dx, cy + dy), ligne, f_cred, (8, 12, 10))
        dessiner(fond, (x_cred, cy), ligne, f_cred, (240, 242, 236))
    return fond.convert("RGB")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", default=str(ROOT / "visuels" / "social"),
                        help="dossier de sortie (défaut : visuels/social)")
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes", help="langue (défaut : les trois)")
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    langues = ["fr", "en", "ar"] if args.lang == "toutes" else [args.lang]
    for lang in langues:
        cible = out_dir / FICHIERS[lang]
        rendre(lang).save(cible, optimize=True)
        print(f"Visuel écrit : {cible} ({W} × {H})")


if __name__ == "__main__":
    main()
