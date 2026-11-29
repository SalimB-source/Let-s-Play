#!/usr/bin/env python3
"""« La discussion de Lucia » posée dans l'écran du téléphone.

Variante de *la discussion seule* : au lieu d'un plein cadre de messagerie, la
conversation est **incrustée en perspective dans l'écran du smartphone** de la
capture in-game (Rockstar Games) : GTA VI, Vice City, la main qui tient le
téléphone, le quartier derrière. L'écran est repeint en messagerie, plaqué dans
le quadrilatère de la vitre, puis fondu dans la photo (reflet, léger flou).

    python3 scripts/visuels/make_lucia_telephone.py            # FR, EN, AR
    python3 scripts/visuels/make_lucia_telephone.py --lang ar  # arabe seul

Sorties (1080 × 1350) :

    visuels/social/lucia-discussion-v5-telephone-fr.png
    visuels/social/lucia-discussion-v5-telephone-en.png
    visuels/social/lucia-discussion-v5-telephone-ar.png   (RTL, HarfBuzz)

La mise en page de l'écran est **mesurée avant d'être dessinée** : le corps de
police descend jusqu'à ce que les quatre bulles remplissent la vitre.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

from arabic_text import ArabicText  # noqa: E402
from make_lucia_liste_courses import (  # noqa: E402
    ACCENT, ENTRANTE, ENTETE, FOND, LANGUES, MUTED, SORTANTE, TEXTE,
    avatar, dessiner, latin, mesurer,
)

ROOT = Path(__file__).resolve().parents[2]
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"

# ---- La photo source (616 × 498) et le quadrilatère de son écran --------
PHOTO = ASSETS / "gaming-gta-6-phone-screenshot.jpg"
QUAD = [(256, 114), (446, 112), (441, 420), (251, 414)]

# ---- Recadrage portrait : le combiné, la main, les boutons de la capture -
CROP = (192, 0, 590, 498)
W, H = 1080, 1350

# ---- Maquette de l'écran, rendue en 2× puis plaquée ---------------------
EW, EH = 700, 1114
SCALE = 2
ENTETE_H = 96

FICHIERS = {
    "fr": "lucia-discussion-v5-telephone-fr.png",
    "en": "lucia-discussion-v5-telephone-en.png",
    "ar": "lucia-discussion-v5-telephone-ar.png",
}

CREDITS = {
    "fr": ["Lucia et Jason — captures in-game de GTA VI",
           "© Rockstar Games. Montage d’humour."],
    "en": ["Lucia and Jason — GTA VI in-game captures",
           "© Rockstar Games. Humour edit."],
    "ar": ["لوسيا وجيسون — صور من داخل GTA VI",
           "© Rockstar Games. تركيب ساخر."],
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
def couper(texte: str, font, largeur: float) -> list[str]:
    """Césure aux espaces ; un `\\n` dans la source force un nouveau paragraphe."""
    if isinstance(font, ArabicText):
        return font.wrap(texte.replace("\n", " "), largeur)
    lignes: list[str] = []
    for paragraphe in texte.split("\n"):
        mots, ligne = paragraphe.split(), ""
        for mot in mots:
            essai = f"{ligne} {mot}".strip()
            if not ligne or mesurer(font, essai) <= largeur:
                ligne = essai
            else:
                lignes.append(ligne)
                ligne = mot
        if ligne:
            lignes.append(ligne)
    return lignes


def bulle(img, box, sens, lignes, font, interligne, rtl, pad):
    draw = ImageDraw.Draw(img)
    remplissage = SORTANTE if sens == "sortante" else ENTRANTE
    draw.rounded_rectangle(box, radius=16, fill=remplissage)
    x0, y0, x1, _ = box
    if sens == "sortante":
        queue = [(x1, y0 + 18), (x1 + 10, y0 + 29), (x1, y0 + 40)] if not rtl \
            else [(x0, y0 + 18), (x0 - 10, y0 + 29), (x0, y0 + 40)]
    else:
        queue = [(x0, y0 + 18), (x0 - 10, y0 + 29), (x0, y0 + 40)] if not rtl \
            else [(x1, y0 + 18), (x1 + 10, y0 + 29), (x1, y0 + 40)]
    draw.polygon(queue, fill=remplissage)
    y = y0 + pad
    for ligne in lignes:
        if rtl:
            dessiner(img, (x1 - pad, y), ligne, font, TEXTE, anchor="ra")
        else:
            dessiner(img, (x0 + pad, y), ligne, font, TEXTE)
        y += interligne


def rendu_ecran(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"
    u = SCALE                      # facteur des unités de maquette
    w, h = EW * u, EH * u

    img = Image.new("RGB", (w, h), FOND)
    draw = ImageDraw.Draw(img)

    # ---- En-tête de la conversation : avatar de Lucia, nom, destinataire --
    draw.rectangle([0, 0, w, ENTETE_H * u], fill=ENTETE)
    av = 58 * u
    ax = w - 24 * u - av if rtl else 24 * u
    tile = avatar(av)
    if tile is not None:
        masque = Image.new("L", tile.size, 0)
        ImageDraw.Draw(masque).ellipse([0, 0, tile.width, tile.height],
                                       fill=255)
        img.paste(tile, (ax, (ENTETE_H * u - av) // 2), masque)
    f_nom = ArabicText(FONTS / "Tajawal-Bold.ttf", 27 * u) if rtl \
        else latin("Inter-700.ttf", 27 * u)
    f_sous = ArabicText(FONTS / "Tajawal-Regular.ttf", 18 * u) if rtl \
        else latin("Inter-400.ttf", 18 * u)
    nx = ax - 16 * u if rtl else ax + av + 16 * u
    ancre = "ra" if rtl else "la"
    dessiner(img, (nx, 12 * u), data["nom"], f_nom, (255, 255, 255),
             anchor=ancre)
    dessiner(img, (nx, 50 * u), data["sous_titre"], f_sous, MUTED, anchor=ancre)
    draw.rectangle([0, ENTETE_H * u, w, ENTETE_H * u + u], fill=(9, 20, 15))

    # ---- Conversation : on mesure, puis on choisit le corps de police ----
    marge = 20 * u
    largeur_max = (EW - 2 * 20 - 74) * u
    largeur_liste = (EW - 2 * 20 - 40) * u
    pad = 16 * u
    ecart = 9 * u
    haut = (ENTETE_H + 12) * u
    bas = (EH - 12) * u

    for corps in range(32, 17, -1):
        c = corps * u
        if rtl:
            f_chat = ArabicText(FONTS / "Tajawal-Regular.ttf", c)
            f_liste = ArabicText(FONTS / "Tajawal-Regular.ttf", c - 2 * u)
        else:
            f_chat = latin("Inter-400.ttf", c)
            f_liste = latin("Inter-400.ttf", c - 2 * u)
        inter = c + 7 * u
        items = [couper(i, f_liste, largeur_liste - 2 * pad - 22 * u)
                 for i in data["courses"]]
        h_liste = pad + sum(len(i) for i in items) * (c + 3 * u) + \
            len(items) * 6 * u + pad - 4 * u

        bulles = [
            couper(data["entrant_1"], f_chat, largeur_max - 2 * pad),
            None,
            couper(data["sortant_1"], f_chat, largeur_max - 2 * pad),
            couper(data["entrant_2"], f_chat, largeur_max - 2 * pad),
        ]
        if any(l and len(l[-1]) <= 2 for l in bulles if l):
            continue                      # ponctuation orpheline : on réduit
        hauteurs = [h_liste if b is None else len(b) * inter + 2 * pad
                    for b in bulles]
        total = sum(hauteurs) + len(bulles) * ecart + 40 * u
        if haut + total <= bas:
            # L'écran est plein : l'espace libre se répartit entre les bulles.
            libre = bas - 40 * u - haut - total + len(bulles) * ecart
            ecart += max(0, min(46 * u, libre // (len(bulles) - 1)))
            break

    def poser(lignes, sens):
        nonlocal y
        x_left = marge if sens == "entrante" or rtl else EW * u - marge - largeur_max
        hh = len(lignes) * inter + 2 * pad
        bulle(img, (x_left, y, x_left + largeur_max, y + hh), sens, lignes,
              f_chat, inter, rtl, pad)
        y += hh + ecart

    y = haut
    poser(bulles[0], "entrante")

    # La liste, avec ses cases à cocher.
    x0 = marge if not rtl else EW * u - marge - largeur_liste
    draw.rounded_rectangle([x0, y, x0 + largeur_liste, y + h_liste], radius=16,
                           fill=ENTRANTE)
    yy = y + pad
    for lignes in items:
        if rtl:
            cx = x0 + largeur_liste - pad
            draw.rounded_rectangle([cx - 14 * u, yy + 5 * u, cx, yy + 19 * u],
                                   radius=3, outline=MUTED, width=2 * u)
            for ligne in lignes:
                dessiner(img, (cx - 22 * u, yy), ligne, f_liste, TEXTE,
                         anchor="ra")
                yy += c + 3 * u
        else:
            draw.rounded_rectangle([x0 + pad, yy + 5 * u, x0 + pad + 14 * u,
                                    yy + 19 * u], radius=3, outline=MUTED,
                                   width=2 * u)
            for ligne in lignes:
                dessiner(img, (x0 + pad + 22 * u, yy), ligne, f_liste, TEXTE)
                yy += c + 3 * u
        yy += 6 * u
    y += h_liste + ecart

    poser(bulles[2], "sortante")
    poser(bulles[3], "entrante")

    # ---- Carte du total, centrée, façon récapitulatif de commande -------
    f_total = ArabicText(FONTS / "Tajawal-Bold.ttf", 15 * u) if rtl \
        else latin("Inter-700.ttf", 15 * u)
    largeur_tot = mesurer(f_total, data["total"]) + 34 * u
    tx = (w - largeur_tot) // 2
    y += ecart
    draw.rounded_rectangle([tx, y, tx + largeur_tot, y + 38 * u],
                           radius=19 * u, fill=(23, 42, 34),
                           outline=(52, 82, 66), width=1 * u)
    dessiner(img, (w // 2, y + 9 * u), data["total"], f_total, ACCENT,
             anchor="ma")
    return img


def reflet(taille) -> Image.Image:
    """Bande lumineuse oblique, comme le ciel qui se reflète dans la vitre."""
    base = Image.linear_gradient("L").resize((200, 200))
    base = base.rotate(-34, expand=True, resample=Image.BICUBIC)
    base = base.resize(taille, Image.BICUBIC).point(lambda v: int(v * 0.14))
    return base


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

    # La vitre : un peu plus sombre, très légèrement floue, un reflet dessus.
    ecran = Image.eval(ecran.convert("RGB"), lambda v: int(v * 0.95))
    ecran = ecran.filter(ImageFilter.GaussianBlur(0.9))
    lueur = reflet(ecran.size)
    ecran = ImageChops.add(ecran, Image.merge("RGB", (lueur, lueur, lueur)))

    # Coins arrondis, bords adoucis, puis projection en perspective.
    masque = Image.new("L", ecran.size, 0)
    ImageDraw.Draw(masque).rounded_rectangle(
        [0, 0, ecran.width - 1, ecran.height - 1], radius=22, fill=255)
    masque = masque.filter(ImageFilter.GaussianBlur(1.2))
    ecran.putalpha(masque)

    source = [(0, 0), (ecran.width - 1, 0), (ecran.width - 1, ecran.height - 1),
              (0, ecran.height - 1)]
    plaque = ecran.transform((W, H), Image.PERSPECTIVE,
                             perspective(quad, source), Image.BICUBIC)
    fond = fond.convert("RGBA")
    fond.alpha_composite(plaque)

    # ---- Crédit, deux lignes en pied de photo -------------------------
    fond = pied(fond)
    rtl = LANGUES[lang]["dir"] == "rtl"
    f_cred = ArabicText(FONTS / "Tajawal-Regular.ttf", 18) if rtl \
        else latin("Inter-400.ttf", 17)
    # Le pied est à gauche dans les trois langues : à droite, les libellés
    # « REMINDERS / SELECT / EXIT » de la capture occupent le coin.
    x_cred = 26
    ancre = "la"
    for i, ligne in enumerate(reversed(CREDITS[lang])):
        cy = H - 18 - i * 30
        for dx, dy in ((2, 2), (1, 2), (2, 1)):
            dessiner(fond, (x_cred + dx, cy + dy), ligne, f_cred, (8, 12, 10),
                     anchor=ancre)
        dessiner(fond, (x_cred, cy), ligne, f_cred, (240, 242, 236),
                 anchor=ancre)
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
