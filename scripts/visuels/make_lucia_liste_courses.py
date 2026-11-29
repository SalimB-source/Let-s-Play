#!/usr/bin/env python3
"""« La liste de Lucia » — plein écran sur la conversation, style messenger.

Visuel d'humour, hors des actus : **la discussion seule**, plein cadre, comme
une capture d'écran de messagerie. Lucia demande à **Jason** de passer au marché
et lui donne la liste des courses, en dinars ; Jason répond qu'ils sont à Vice
City, à 7 000 km de Bab El Oued ; elle lui dit de prendre l'avion.

    python3 scripts/visuels/make_lucia_liste_courses.py           # FR, EN, AR
    python3 scripts/visuels/make_lucia_liste_courses.py --lang ar # arabe seul

Sorties (1080 × 1350) :

    visuels/social/lucia-discussion-v6-messenger-fr.png
    visuels/social/lucia-discussion-v6-messenger-en.png
    visuels/social/lucia-discussion-v6-messenger-ar.png   (RTL, HarfBuzz)

Palette « messenger » : fond blanc, **bulles de Jason en bleu** (à gauche) et
**bulles de Lucia en rose** (à droite, à gauche en arabe), texte blanc.

Le portrait de Lucia (capture in-game officielle, © Rockstar Games) sert
d'avatar dans l'en-tête de la conversation : c'est la seule image, le reste est
du texte. La mise en page est **mesurée avant d'être dessinée** : le corps de
police descend jusqu'à ce que les quatre bulles remplissent l'écran.
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from arabic_text import ArabicText
from bulles import poser_bulle

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"

W, H = 1080, 1350
MARGIN = 34
ENTETE_H = 150
# Palette « messenger » : fond blanc, bulles roses pour Lucia (à droite),
# bulles bleues pour Jason (à gauche), texte blanc sur les deux.
FOND = (255, 255, 255)
ENTETE = (255, 255, 255)
SORTANTE = (37, 99, 235)       # bleu — Jason (à droite : c'est son téléphone)
ENTRANTE = (232, 45, 121)      # rose — Lucia (à gauche)
TEXTE = (255, 255, 255)
ENCRE = (5, 5, 5)
MUTED = (101, 103, 107)
LIGNE = (228, 230, 237)
ACCENT = (232, 45, 121)
WHITE = (255, 255, 255)

PHOTO = ASSETS / "gaming-gta-6-lucia-ingame.jpg"

LANGUES = {
    "fr": {
        "dir": "ltr",
        "nom": "Lucia",
        "sous_titre": "à Jason · en ligne",
        "entrant_1": "Habibi, passe au marché. Il me faut :",
        "courses": [
            "2 kg de semoule fine, la bonne",
            "1 kg de tomates + hmiss",
            "Coriandre et menthe (chorba de vendredi)",
            "Huile d’olive de Kabylie, pas l’autre",
            "Café moulu, sucre, dattes Deglet Nour",
            "Sardines fraîches, pas congelées",
        ],
        "sortant_1": "Bébé, on est à Vice City. Bab El Oued, c’est à "
                     "7 000 km d’ici.",
        "entrant_2": "Prends l’avion alors. Et ramène le msemen.",
        "total": "TOTAL : 12 450 DA · LIVRAISON : PAR AVION",
        "credit": "Lucia, capture in-game de GTA VI — © Rockstar Games. "
                  "Montage d’humour.",
    },
    "en": {
        "dir": "ltr",
        "nom": "Lucia",
        "sous_titre": "to Jason · online",
        "entrant_1": "Habibi, go to the market. I need:",
        "courses": [
            "2 kg of fine semolina, the good one",
            "1 kg of tomatoes + hmiss",
            "Coriander and mint (Friday’s chorba)",
            "Olive oil from Kabylie, not the other one",
            "Ground coffee, sugar, Deglet Nour dates",
            "Fresh sardines, not frozen",
        ],
        "sortant_1": "Babe, we’re in Vice City. Bab El Oued is 7,000 km "
                     "from here.",
        "entrant_2": "Take the plane then. And bring msemen.",
        "total": "TOTAL: 12,450 DA · DELIVERY: BY PLANE",
        "credit": "Lucia, GTA VI in-game capture — © Rockstar Games. "
                  "Humour edit.",
    },
    # Derja algérienne en lettres latines : pas de graphie arabe ici, donc
    # lecture de gauche à droite (3 = ع, 7 = ح, 9 = ق, kh = خ).
    "ar": {
        "dir": "ltr",
        "nom": "Lucia",
        "sous_titre": "l Jason · mawjouda dork",
        "entrant_1": "Habibi, dour 3la soug f blasti. N7taj:",
        "courses": [
            "2 kilo smid r9i9, li mli7",
            "1 kilo tomatich + hmiss",
            "Ksbour w na3na3 (chorba n jem3a)",
            "Zit zitoun n Lqbayel, machi l okhra",
            "Qahwa mre7ya, sukkar, tmar Deglet Nour",
            "Sardin tazi, machi mjammed",
        ],
        "sortant_1": "Habibi, 7na f Vice City. Bab El Oued 3la 7 alaf "
                     "kilomitr mn hna.",
        "entrant_2": "Khoud tayara idhan. W jib m3ak l msemen.",
        "total": "TOTAL: 12 450 DA · LIVRAISON: B TAYARA",
        "credit": "Lucia, capture in-game de GTA VI — © Rockstar Games. "
                  "Montage d’humour (derja en lettres latines).",
    },
}

FICHIERS = {
    "fr": "lucia-discussion-v7-messenger-fr.png",
    "en": "lucia-discussion-v7-messenger-en.png",
    "ar": "lucia-discussion-v7-messenger-dz.png",
}


# --------------------------------------------------------------------------
# Outils : PIL pour le latin, HarfBuzz pour l'arabe — même interface
# --------------------------------------------------------------------------
def latin(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def mesurer(font, texte: str) -> float:
    return font.width(texte) if isinstance(font, ArabicText) else font.getlength(texte)


def dessiner(img, xy, texte, font, fill, anchor="la"):
    if isinstance(font, ArabicText):
        font.draw(img, xy, texte, fill, anchor=anchor)
    else:
        ImageDraw.Draw(img).text(xy, texte, font=font, fill=fill, anchor=anchor)


def couper(texte: str, font, largeur: float) -> list[str]:
    if isinstance(font, ArabicText):
        return font.wrap(texte, largeur)
    mots, lignes, ligne = texte.split(), [], ""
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


def avatar(taille: int) -> Image.Image | None:
    """Portrait de Lucia recadré en carré, pour l'en-tête de la conversation."""
    if not PHOTO.exists():
        return None
    src = Image.open(PHOTO).convert("RGB")
    # Lucia est à droite du cadre : on cadre sur son visage.
    box = (int(src.width * 0.55), int(src.height * 0.02),
           src.width, int(src.height * 0.86))
    tile = src.crop(box)
    cote = min(tile.size)
    gauche = (tile.width - cote) // 2
    haut = (tile.height - cote) // 3
    tile = tile.crop((gauche, haut, gauche + cote, haut + cote))
    return tile.resize((taille, taille), Image.LANCZOS)


def bulle(img, box, sens: str, lignes, font, interligne: int, rtl: bool) -> None:
    draw = ImageDraw.Draw(img)
    remplissage = SORTANTE if sens == "sortante" else ENTRANTE
    x0, y0, x1, _ = box
    # Bulle très arrondie : pilule sur une ligne, coins généreux au-delà.
    cote = ("droite" if not rtl else "gauche") if sens == "sortante" \
        else ("gauche" if not rtl else "droite")
    poser_bulle(draw, box, remplissage, cote=cote, rayon_max=48, bec=16)

    pad = 28
    y = y0 + pad
    for ligne in lignes:
        if rtl:
            dessiner(img, (x1 - pad, y), ligne, font, TEXTE, anchor="ra")
        else:
            dessiner(img, (x0 + pad, y), ligne, font, TEXTE)
        y += interligne


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    img = Image.new("RGB", (W, H), FOND)
    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, W, ENTETE_H], fill=ENTETE)
    draw.rectangle([0, ENTETE_H - 1, W, ENTETE_H], fill=LIGNE)

    # ---- En-tête : avatar de Lucia, nom, destinataire ------------------
    av = 54
    ax = W - MARGIN - av if rtl else MARGIN
    tile = avatar(av * 2)
    if tile is not None:
        masque = Image.new("L", tile.size, 0)
        ImageDraw.Draw(masque).ellipse([0, 0, tile.width, tile.height], fill=255)
        img.paste(tile, (ax, (ENTETE_H - tile.height) // 2), masque)
    else:
        draw.ellipse([ax, (ENTETE_H - av * 2) // 2, ax + av * 2,
                      (ENTETE_H + av * 2) // 2], fill=MUTED)

    f_nom_d = ArabicText(FONTS / "Tajawal-Bold.ttf", 34) if rtl else latin("Inter-700.ttf", 30)
    f_sous_d = ArabicText(FONTS / "Tajawal-Regular.ttf", 21) if rtl else latin("Inter-400.ttf", 20)
    a_nom = "ra" if rtl else "la"
    nx = ax - 20 if rtl else ax + av * 2 + 20
    dessiner(img, (nx, 42), data["nom"], f_nom_d, ENCRE, anchor=a_nom)
    dessiner(img, (nx, 90), data["sous_titre"], f_sous_d, MUTED, anchor=a_nom)

    # ---- Conversation : on mesure, puis on choisit le corps de police ----
    bas = H - 118
    longueur_max = W - 2 * MARGIN - 150
    largeur_liste = W - 2 * MARGIN - 96
    pad = 28

    for corps in (38, 37, 36, 35, 34, 33, 32, 31, 30, 29, 28, 27, 26):
        if rtl:
            f_chat = ArabicText(FONTS / "Tajawal-Regular.ttf", corps)
            f_course = ArabicText(FONTS / "Tajawal-Regular.ttf", corps - 1)
        else:
            f_chat = latin("Inter-400.ttf", corps)
            f_course = latin("Inter-400.ttf", corps - 1)
        inter = corps + 12
        items = [couper(c, f_course, largeur_liste - 2 * pad - 30)
                 for c in data["courses"]]
        h_liste = pad + sum(len(i) for i in items) * (corps + 6) + \
            len(items) * 10 + pad - 8

        bulles = [
            ("entrante", couper(data["entrant_1"], f_chat, longueur_max - 2 * pad)),
            ("liste", None),
            ("sortante", couper(data["sortant_1"], f_chat, longueur_max - 2 * pad)),
            ("entrante", couper(data["entrant_2"], f_chat, longueur_max - 2 * pad)),
        ]
        hauteurs = [h_liste if sens == "liste" else len(l) * inter + 2 * pad
                    for sens, l in bulles]
        total = sum(hauteurs) + 18 * (len(bulles) - 1)
        if ENTETE_H + 30 + total <= bas:
            libre = bas - (ENTETE_H + 30) - total
            ecart = 18 + max(0, min(76, libre // (len(bulles) - 1)))
            break

    def poser(lignes, sens):
        nonlocal y
        h = len(lignes) * inter + 2 * pad
        if sens == "sortante":
            x0 = W - MARGIN - longueur_max if not rtl else MARGIN
        else:
            x0 = MARGIN if not rtl else W - MARGIN - longueur_max
        bulle(img, (x0, y, x0 + longueur_max, y + h), sens, lignes, f_chat,
              inter, rtl)
        y += h + ecart

    y = ENTETE_H + 30
    poser(bulles[0][1], "entrante")

    # La liste, avec ses cases à cocher.
    x0 = MARGIN if not rtl else W - MARGIN - largeur_liste
    poser_bulle(draw, (x0, y, x0 + largeur_liste, y + h_liste), ENTRANTE,
                cote="droite" if rtl else "gauche", rayon_max=48, bec=16)
    yy = y + pad
    for lignes in items:
        if rtl:
            cx = x0 + largeur_liste - pad
            draw.rounded_rectangle([cx - 19, yy + 8, cx, yy + 27], radius=5,
                                   outline=WHITE, width=3)
            for ligne in lignes:
                dessiner(img, (cx - 32, yy), ligne, f_course, TEXTE, anchor="ra")
                yy += corps + 6
        else:
            draw.rounded_rectangle([x0 + pad, yy + 8, x0 + pad + 19, yy + 27],
                                   radius=5, outline=WHITE, width=3)
            for ligne in lignes:
                dessiner(img, (x0 + pad + 32, yy), ligne, f_course, TEXTE)
                yy += corps + 6
        yy += 10
    y += h_liste + ecart

    poser(bulles[2][1], "sortante")
    poser(bulles[3][1], "entrante")

    # ---- Pied : total, puis crédit ------------------------------------
    f_total = ArabicText(FONTS / "Tajawal-Bold.ttf", 22) if rtl else latin("Inter-700.ttf", 22)
    f_credit = ArabicText(FONTS / "Tajawal-Regular.ttf", 17) if rtl else latin("Inter-400.ttf", 16)
    draw.rectangle([MARGIN, H - 108, W - MARGIN, H - 107], fill=LIGNE)
    a_pied = "ra" if rtl else "la"
    dessiner(img, (W - MARGIN if rtl else MARGIN, H - 92), data["total"],
             f_total, ACCENT, anchor=a_pied)
    dessiner(img, (W - MARGIN if rtl else MARGIN, H - 54), data["credit"],
             f_credit, MUTED, anchor=a_pied)
    return img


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
        target = out_dir / FICHIERS[lang]
        rendre(lang).save(target, optimize=True)
        print(f"Visuel écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
