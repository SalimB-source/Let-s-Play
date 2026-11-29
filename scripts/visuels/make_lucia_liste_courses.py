#!/usr/bin/env python3
"""« La liste de Lucia » — Lucia au téléphone, version algérienne.

Visuel d'humour, hors des actus : **Lucia** (capture in-game officielle de
GTA VI, © Rockstar Games) envoie à **Jason** la liste des courses du marché,
avec les prix en dinars, la semoule, la coriandre de la chorba et l'huile
d'olive de Kabylie. Jason répond qu'il est à Vice City ; elle lui dit de
prendre l'avion.

    python3 scripts/visuels/make_lucia_liste_courses.py           # FR, EN, AR
    python3 scripts/visuels/make_lucia_liste_courses.py --lang ar # arabe seul

Sorties (1080 × 1350) :

    visuels/social/lucia-liste-courses-v2-fr.png
    visuels/social/lucia-liste-courses-v2-en.png
    visuels/social/lucia-liste-courses-v2-ar.png   (RTL, HarfBuzz)

La photo occupe le haut de la carte, en bandeau, avec un dégradé vers le violet
pour que le titre reste lisible ; la conversation occupe le bas, dans un cadre
de téléphone, et elle est **mesurée avant d'être dessinée** : le corps de police
descend jusqu'à ce que les quatre bulles tiennent. Aucun emoji (pas de fonte à
couleur dans l'image) : le gag passe par les mots.
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from arabic_text import ArabicText

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"
LOGO = ROOT / "public" / "lets-play-logo.png"

W, H = 1080, 1350
INK = (79, 52, 148)
INK_SOMBRE = (43, 28, 80)
BAR = (247, 217, 0)
TITLE = (231, 253, 82)
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)
RULE = (140, 118, 208)

HERO_H = 520
BULLE_ENTRANTE = (37, 62, 51)
BULLE_SORTANTE = (74, 122, 92)
TEXTE_CHAT = (240, 246, 241)

LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "LE MARCHÉ, VERSION VICE CITY",
        "titre": ["LA LISTE", "DE LUCIA"],
        "accroche": "Lucia envoie les courses de la semaine à Jason. "
                    "Le problème, c’est le trajet.",
        "contact": "Jason",
        "statut": "en ligne · il y a 2 minutes",
        "entrant_1": "Habibi, je suis au marché. Il me faut :",
        "courses": [
            "2 kg de semoule fine, la bonne",
            "1 kg de tomates + hmiss",
            "Coriandre et menthe (chorba de vendredi)",
            "Huile d’olive de Kabylie, pas l’autre",
            "Café moulu, sucre, dattes Deglet Nour",
            "Sardines fraîches, pas congelées",
        ],
        "sortant_1": "Bébé, on est à Vice City. Il n’y a pas de marché "
                     "à Bab El Oued ici.",
        "entrant_2": "Prends l’avion alors. Et ramène le msemen.",
        "astuce_titre": "ASTUCE DE LUCIA",
        "astuce": "Prends un cabas, pas un sac à main.",
        "total": "TOTAL : 12 450 DA · LIVRAISON : PAR AVION",
        "legende": "Lucia, capture in-game de GTA VI — © Rockstar Games. "
                   "Montage d’humour.",
    },
    "en": {
        "dir": "ltr",
        "kicker": "THE MARKET, VICE CITY EDITION",
        "titre": ["LUCIA’S", "SHOPPING LIST"],
        "accroche": "Lucia sends Jason the shopping for the week. The tricky "
                    "part is the commute.",
        "contact": "Jason",
        "statut": "online · 2 minutes ago",
        "entrant_1": "Habibi, I’m at the market. I need:",
        "courses": [
            "2 kg of fine semolina, the good one",
            "1 kg of tomatoes + hmiss",
            "Coriander and mint (Friday’s chorba)",
            "Olive oil from Kabylie, not the other one",
            "Ground coffee, sugar, Deglet Nour dates",
            "Fresh sardines, not frozen",
        ],
        "sortant_1": "Babe, we’re in Vice City. There is no market in "
                     "Bab El Oued here.",
        "entrant_2": "Take the plane then. And bring msemen.",
        "astuce_titre": "LUCIA’S TIP",
        "astuce": "Bring a market bag, not a handbag.",
        "total": "TOTAL: 12,450 DA · DELIVERY: BY PLANE",
        "legende": "Lucia, GTA VI in-game capture — © Rockstar Games. "
                   "Humour edit.",
    },
    "ar": {
        "dir": "rtl",
        "kicker": "سوق فيس سيتي",
        "titre": ["لائحة", "لوسيا"],
        "accroche": "لوسيا ترسل لائحة سوق الأسبوع إلى جيسون. المشكلة في "
                    "الطريق فقط.",
        "contact": "جيسون",
        "statut": "متّصل · منذ دقيقتين",
        "entrant_1": "حبيبي، أنا في السوق. نحتاج:",
        "courses": [
            "2 كيلو سميد رقيق، النوع الجيد",
            "1 كيلو طماطم + حميص",
            "قصبر ونعناع (شوربة الجمعة)",
            "زيت زيتون من القبائل، لا الآخر",
            "قهوة مرحية وسكر وتمر دقلة نور",
            "سردين طازج، لا مجمّد",
        ],
        "sortant_1": "حبيبي، نحن في فيس سيتي. ما كانش سوق باب الوادي هنا.",
        "entrant_2": "خوذ الطيارة إذن. وجيب معاك المسمن.",
        "astuce_titre": "نصيحة لوسيا",
        "astuce": "خوذي قفة، لا شنطة يد.",
        "total": "المجموع: 12 450 دج · التوصيل: بالطائرة",
        "legende": "لوسيا، صورة من داخل GTA VI — © Rockstar Games. "
                   "تركيب ساخر.",
    },
}

FICHIERS = {
    "fr": "lucia-liste-courses-v2-fr.png",
    "en": "lucia-liste-courses-v2-en.png",
    "ar": "lucia-liste-courses-v2-ar.png",
}

PHOTO = ASSETS / "gaming-gta-6-lucia-ingame.jpg"


# --------------------------------------------------------------------------
# Outils : PIL pour le latin, HarfBuzz pour l'arabe — même interface
# --------------------------------------------------------------------------
def fond() -> Image.Image:
    img = Image.new("RGB", (W, H), INK)
    motif = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(motif)
    for x in range(-H, W + H, 44):
        d.line([(x, H), (x + H, 0)], fill=(88, 62, 160), width=3)
    for x in range(-H, W + H, 220):
        d.line([(x, H), (x + H, 0)], fill=(102, 74, 176), width=2)
    return Image.blend(img, motif, 0.85).filter(ImageFilter.GaussianBlur(0.5))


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


def hero() -> Image.Image | None:
    """Capture in-game recadrée en bandeau, assombrie sur le bas."""
    if not PHOTO.exists():
        return None
    src = Image.open(PHOTO).convert("RGB")
    ratio = max(W / src.width, HERO_H / src.height)
    tile = src.resize((round(src.width * ratio), round(src.height * ratio)),
                      Image.LANCZOS)
    # Lucia est à droite du cadre : on garde son visage, pas le centre.
    gauche = int((tile.width - W) * 0.62)
    haut = max(0, (tile.height - HERO_H) // 2)
    tile = tile.crop((gauche, haut, gauche + W, haut + HERO_H))
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.18)
    # Dégradé vers le violet : le titre respire en bas de la photo.
    fondu = Image.new("L", (1, HERO_H))
    for y in range(HERO_H):
        t = max(0.0, (y / HERO_H - 0.40) / 0.60)
        fondu.putpixel((0, y), int(255 * min(1.0, t) ** 1.15))
    tile.paste(Image.new("RGB", tile.size, INK), (0, 0), fondu.resize(tile.size))
    return tile


def bulle(img, box, sens: str, lignes, font, interligne: int,
          remplissage, rtl: bool, pad: int = 20) -> None:
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle(box, radius=18, fill=remplissage)
    x0, y0, x1, _ = box
    if sens == "entrant":
        queue = [(x0, y0 + 22), (x0 - 14, y0 + 34), (x0, y0 + 46)] if not rtl \
            else [(x1, y0 + 22), (x1 + 14, y0 + 34), (x1, y0 + 46)]
    else:
        queue = [(x1, y0 + 22), (x1 + 14, y0 + 34), (x1, y0 + 46)] if not rtl \
            else [(x0, y0 + 22), (x0 - 14, y0 + 34), (x0, y0 + 46)]
    draw.polygon(queue, fill=remplissage)

    y = y0 + pad
    for ligne in lignes:
        if rtl:
            dessiner(img, (x1 - pad, y), ligne, font, TEXTE_CHAT, anchor="ra")
        else:
            dessiner(img, (x0 + pad, y), ligne, font, TEXTE_CHAT)
        y += interligne


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 84)
        f_accroche = ArabicText(FONTS / "Tajawal-Regular.ttf", 25)
        f_nom = ArabicText(FONTS / "Tajawal-Bold.ttf", 28)
        f_statut = ArabicText(FONTS / "Tajawal-Regular.ttf", 19)
        f_astuce_titre = ArabicText(FONTS / "Tajawal-Bold.ttf", 19)
        f_astuce = ArabicText(FONTS / "Tajawal-Regular.ttf", 24)
        f_total = ArabicText(FONTS / "Tajawal-Bold.ttf", 19)
        f_legende = ArabicText(FONTS / "Tajawal-Regular.ttf", 17)
        f_initiale = ArabicText(FONTS / "Tajawal-Bold.ttf", 26)
    else:
        f_kicker = latin("Inter-700.ttf", 21)
        f_titre = latin("Anton.ttf", 86)
        f_accroche = latin("Inter-400.ttf", 25)
        f_nom = latin("Inter-700.ttf", 26)
        f_statut = latin("Inter-400.ttf", 18)
        f_astuce_titre = latin("Inter-700.ttf", 19)
        f_astuce = latin("Inter-400.ttf", 24)
        f_total = latin("Inter-700.ttf", 19)
        f_legende = latin("Inter-400.ttf", 17)
        f_initiale = latin("Inter-700.ttf", 26)

    img = fond()
    draw = ImageDraw.Draw(img)

    tile = hero()
    if tile is not None:
        img.paste(tile, (0, 0))

    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 150
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 56 - logo_w if rtl else 56, 46), logo)

    if rtl:
        dessiner(img, (56, 74), data["kicker"], f_kicker, BAR, anchor="la")
    else:
        dessiner(img, (W - 56, 78), data["kicker"], f_kicker, BAR, anchor="ra")

    # Titre sur la photo, aligné sur la marge de son côté.
    titre_x = W - 56 if rtl else 56
    ancre = "ra" if rtl else "la"
    y = HERO_H - 168
    for n, ligne in enumerate(data["titre"]):
        couleur = TITLE if n == 0 else WHITE
        calque = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        dessiner(calque, (titre_x + 4, y + 4), ligne, f_titre, (20, 8, 44, 170),
                 anchor=ancre)
        img.paste(calque.filter(ImageFilter.GaussianBlur(7)), (0, 0), calque)
        dessiner(img, (titre_x, y), ligne, f_titre, couleur, anchor=ancre)
        y += 84 if not rtl else 88

    # ---- Cadre du téléphone, sous la photo ------------------------------
    cadre = (70, HERO_H + 34, W - 70, 1244)
    draw.rounded_rectangle([cadre[0] - 6, cadre[1] - 6, cadre[2] + 6, cadre[3] + 6],
                           radius=44, fill=(30, 20, 54))
    ecran = (cadre[0] + 12, cadre[1] + 12, cadre[2] - 12, cadre[3] - 12)
    draw.rounded_rectangle(cadre, radius=40, fill=(18, 26, 22))
    draw.rounded_rectangle(ecran, radius=32, fill=(11, 26, 20))

    entete_y0, entete_y1 = ecran[1], ecran[1] + 84
    draw.rectangle([ecran[0], entete_y0, ecran[2], entete_y1], fill=(21, 46, 36))
    av = 26
    ax = ecran[2] - 22 - av * 2 if rtl else ecran[0] + 22
    draw.ellipse([ax, entete_y0 + 16, ax + av * 2, entete_y0 + 16 + av * 2],
                 fill=(126, 176, 136))
    dessiner(img, (ax + av, entete_y0 + 16 + av), "ج" if rtl else "J",
             f_initiale, (12, 32, 22), anchor="mm")
    nom_x = ax - 16 if rtl else ax + av * 2 + 16
    a_nom = "ra" if rtl else "la"
    dessiner(img, (nom_x, entete_y0 + 18), data["contact"], f_nom, WHITE, anchor=a_nom)
    dessiner(img, (nom_x, entete_y0 + 54), data["statut"], f_statut,
             (150, 200, 165), anchor=a_nom)

    # ---- Conversation : mesurée avant d'être dessinée --------------------
    bas_chat = ecran[3] - 62
    marge = 20
    largeur_bulle = ecran[2] - ecran[0] - 130
    largeur_liste = ecran[2] - ecran[0] - 78
    for corps in (23, 22, 21, 20, 19):
        if rtl:
            f_chat = ArabicText(FONTS / "Tajawal-Regular.ttf", corps)
            f_course = ArabicText(FONTS / "Tajawal-Regular.ttf", corps - 1)
        else:
            f_chat = latin("Inter-400.ttf", corps)
            f_course = latin("Inter-400.ttf", corps - 1)
        inter = corps + 8
        items = [couper(c, f_course, largeur_liste - 66) for c in data["courses"]]
        h_liste = 20 + sum(len(i) for i in items) * (corps + 4) + len(items) * 8 + 14

        bulles = [
            ("entrant", couper(data["entrant_1"], f_chat, largeur_bulle - 2 * marge)),
            ("liste", None),
            ("sortant", couper(data["sortant_1"], f_chat, largeur_bulle - 2 * marge)),
            ("entrant", couper(data["entrant_2"], f_chat, largeur_bulle - 2 * marge)),
        ]
        hauteurs = [h_liste if sens == "liste" else len(l) * inter + 2 * marge
                    for sens, l in bulles]
        total = sum(hauteurs) + 14 * (len(bulles) - 1)
        if entete_y1 + 18 + total <= bas_chat:
            libre = bas_chat - (entete_y1 + 18) - total
            ecart = 14 + max(0, min(26, libre // (len(bulles) - 1)))
            break

    def poser(lignes, sens):
        nonlocal y
        h = len(lignes) * inter + 2 * marge
        if sens == "entrant":
            x0 = ecran[0] + 22 if not rtl else ecran[2] - 22 - largeur_bulle
        else:
            x0 = ecran[2] - 22 - largeur_bulle if not rtl else ecran[0] + 22
        remplissage = BULLE_ENTRANTE if sens == "entrant" else BULLE_SORTANTE
        bulle(img, (x0, y, x0 + largeur_bulle, y + h), sens, lignes, f_chat,
              inter, remplissage, rtl, marge)
        y += h + ecart

    y = entete_y1 + 18
    poser(bulles[0][1], "entrant")

    x0 = ecran[0] + 22 if not rtl else ecran[2] - 22 - largeur_liste
    draw.rounded_rectangle([x0, y, x0 + largeur_liste, y + h_liste], radius=18,
                           fill=BULLE_ENTRANTE)
    yy = y + 20
    for lignes in items:
        if rtl:
            cx = x0 + largeur_liste - 22
            draw.rounded_rectangle([cx - 15, yy + 5, cx, yy + 20], radius=4,
                                   outline=(150, 200, 165), width=2)
            for ligne in lignes:
                dessiner(img, (cx - 26, yy), ligne, f_course, TEXTE_CHAT, anchor="ra")
                yy += corps + 4
        else:
            draw.rounded_rectangle([x0 + 20, yy + 5, x0 + 35, yy + 20], radius=4,
                                   outline=(150, 200, 165), width=2)
            for ligne in lignes:
                dessiner(img, (x0 + 46, yy), ligne, f_course, TEXTE_CHAT)
                yy += corps + 4
        yy += 8
    y += h_liste + ecart

    poser(bulles[2][1], "sortant")
    poser(bulles[3][1], "entrant")

    # ---- Pied du téléphone : total, astuce, légende ---------------------
    draw.rectangle([ecran[0] + 22, ecran[3] - 44, ecran[2] - 22, ecran[3] - 43],
                   fill=(46, 74, 60))
    if rtl:
        dessiner(img, (ecran[2] - 28, ecran[3] - 30), data["total"], f_total,
                 (255, 214, 90), anchor="ra")
    else:
        dessiner(img, (ecran[0] + 28, ecran[3] - 32), data["total"], f_total,
                 (255, 214, 90))

    # Astuce, puis crédit de la photo : deux lignes calmes sous le téléphone.
    ancre_col = "ra" if rtl else "la"
    y = 1268
    dessiner(img, (W - 56 if rtl else 56, y), data["astuce_titre"],
             f_astuce_titre, BAR, anchor=ancre_col)
    label_w = mesurer(f_astuce_titre, data["astuce_titre"] + " · ")
    dessiner(img, (W - 56 - label_w if rtl else 56 + label_w, y + 1),
             data["astuce"], f_astuce, WHITE, anchor=ancre_col)
    if rtl:
        dessiner(img, (W - 56, 1312), data["legende"], f_legende, MUTED, anchor="ra")
    else:
        dessiner(img, (56, 1312), data["legende"], f_legende, MUTED)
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
