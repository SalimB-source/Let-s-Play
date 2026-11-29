#!/usr/bin/env python3
"""« La liste de Khalti Zohra » — Lucia au téléphone, version algérienne.

Visuel d'humour, hors des actus : Lucia (artwork officiel GTA VI, © Rockstar
Games) répond à sa tante qui lui envoie la liste des courses du marché — avec
les prix en dinars, la semoule, la coriandre de la chorba et l'huile d'olive de
Kabylie. Le gag : la liste arrive à Vice City.

    python3 scripts/visuels/make_lucia_liste_courses.py           # FR, EN, AR
    python3 scripts/visuels/make_lucia_liste_courses.py --lang ar # arabe seul

Sorties (1080 × 1350) :

    visuels/social/lucia-liste-courses-fr.png
    visuels/social/lucia-liste-courses-en.png
    visuels/social/lucia-liste-courses-ar.png   (RTL, HarfBuzz)

Aucun emoji : la machine n'a pas de fonte à couleur. Les états d'âme passent
par les mots (« khlas, je pars à pied »), pas par des pictogrammes.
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

# Téléphone (cadre) et zone de conversation.
PHONE = (446, 276, 1022, 1204)
ECRAN = (PHONE[0] + 14, PHONE[1] + 14, PHONE[2] - 14, PHONE[3] - 14)
BULLE_ENTRANTE = (37, 62, 51)
BULLE_SORTANTE = (74, 122, 92)
TEXTE_CHAT = (240, 246, 241)

LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "LE MARCHÉ, VERSION VICE CITY",
        "titre": ["LA LISTE", "DE KHALTI"],
        "accroche": "Lucia reçoit les courses de la famille. Le problème, "
                    "c’est le trajet.",
        "contact": "Khalti Zohra",
        "statut": "en ligne · il y a 2 minutes",
        "entrant_1": "Habibti, ramène-moi ça du marché :",
        "courses": [
            "2 kg de semoule fine, la bonne",
            "1 kg de tomates + hmiss",
            "Coriandre et menthe (chorba de vendredi)",
            "Huile d’olive de Kabylie, pas l’autre",
            "Café moulu, sucre, dattes Deglet Nour",
            "Sardines fraîches, pas congelées",
        ],
        "sortant_1": "Khalti, je suis à Vice City. Il n’y a pas de marché "
                     "à Bab El Oued ici.",
        "entrant_2": "Prends l’avion. Et ramène aussi le msemen.",
        "astuce_titre": "ASTUCE DE KHALTI",
        "astuce": "Prends un cabas, pas un sac à main.",
        "total": "TOTAL : 12 450 DA · LIVRAISON : PAR AVION",
        "legende": "Lucia, GTA VI — artwork officiel © Rockstar Games. "
                   "Montage d’humour.",
    },
    "en": {
        "dir": "ltr",
        "kicker": "THE MARKET, VICE CITY EDITION",
        "titre": ["THE LIST", "FROM KHALTI"],
        "accroche": "Lucia gets the family shopping list. The tricky part is "
                    "the commute.",
        "contact": "Khalti Zohra",
        "statut": "online · 2 minutes ago",
        "entrant_1": "Habibti, bring me all this from the market:",
        "courses": [
            "2 kg of fine semolina, the good one",
            "1 kg of tomatoes + hmiss",
            "Coriander and mint (Friday’s chorba)",
            "Olive oil from Kabylie, not the other one",
            "Ground coffee, sugar, Deglet Nour dates",
            "Fresh sardines, not frozen",
        ],
        "sortant_1": "Khalti, I’m in Vice City. There is no market in "
                     "Bab El Oued here.",
        "entrant_2": "Take the plane. And bring msemen too.",
        "astuce_titre": "KHALTI’S TIP",
        "astuce": "Bring a market bag, not a handbag.",
        "total": "TOTAL: 12,450 DA · DELIVERY: BY PLANE",
        "legende": "Lucia, GTA VI — official artwork © Rockstar Games. "
                   "Humour edit.",
    },
    "ar": {
        "dir": "rtl",
        "kicker": "سوق فيس سيتي",
        "titre": ["لائحة الخالة", "زهرة"],
        "accroche": "لوسيا تستقبل لائحة السوق من العائلة. المشكلة في الطريق "
                    "فقط.",
        "contact": "الخالة زهرة",
        "statut": "متّصلة · منذ دقيقتين",
        "entrant_1": "حبيبتي، جيبيلي هذا كله من السوق:",
        "courses": [
            "2 كيلو سميد رقيق، النوع الجيد",
            "1 كيلو طماطم + حميص",
            "قصبر ونعناع (شوربة الجمعة)",
            "زيت زيتون من القبائل، لا الآخر",
            "قهوة مرحية وسكر وتمر دقلة نور",
            "سردين طازج، لا مجمّد",
        ],
        "sortant_1": "خالتي، أنا في فيس سيتي. ما كانش سوق باب الوادي هنا.",
        "entrant_2": "خوذي الطيارة. وجيبي معاك المسمن.",
        "astuce_titre": "نصيحة الخالة",
        "astuce": "خوذي قفة، لا شنطة يد.",
        "total": "المجموع: 12 450 دج · التوصيل: بالطائرة",
        "legende": "لوسيا، GTA VI — عمل فني © Rockstar Games. تركيب ساخر.",
    },
}

FICHIERS = {
    "fr": "lucia-liste-courses-fr.png",
    "en": "lucia-liste-courses-en.png",
    "ar": "lucia-liste-courses-ar.png",
}

# Portrait de Lucia dans la jaquette officielle (1024 × 576).
PORTRAIT = (4, 268, 250, 560)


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


# --------------------------------------------------------------------------
# Texte : PIL pour le latin, HarfBuzz pour l'arabe — même interface
# --------------------------------------------------------------------------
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


# --------------------------------------------------------------------------
# Éléments
# --------------------------------------------------------------------------
def portrait() -> Image.Image | None:
    chemin = ASSETS / "gaming-gta-6-cover.jpg"
    if not chemin.exists():
        return None
    src = Image.open(chemin).convert("RGB")
    tile = src.crop(PORTRAIT)
    ratio = 360 / tile.width
    tile = tile.resize((360, round(tile.height * ratio)), Image.LANCZOS)
    return tile


def bulle(img, box, sens: str, lignes, font, taille_ligne: int,
          remplissage: tuple[int, int, int], rtl: bool, pad: int = 20) -> int:
    """Bulles de conversation : coin arrondi, petite queue, texte à l'intérieur."""
    x0, y0, x1, y1 = box
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle(box, radius=18, fill=remplissage)
    # Queue de la bulle, du côté de son émetteur.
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
        y += taille_ligne
    return y


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    # Le téléphone est à gauche en arabe, à droite sinon : la colonne de texte
    # occupe l'autre moitié. Tout le reste se mesure par rapport à ces deux
    # zones, jamais en dur.
    if rtl:
        phone = (58, 286, 634, 1300)
        col_x, col_w, col_ancre = W - 56, 344, "ra"
    else:
        phone = (446, 286, 1022, 1300)
        col_x, col_w, col_ancre = 56, 344, "la"
    ecran = (phone[0] + 14, phone[1] + 14, phone[2] - 14, phone[3] - 14)

    if rtl:
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 70)
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 22)
        f_accroche = ArabicText(FONTS / "Tajawal-Regular.ttf", 25)
        f_nom = ArabicText(FONTS / "Tajawal-Bold.ttf", 29)
        f_statut = ArabicText(FONTS / "Tajawal-Regular.ttf", 19)
        f_legende = ArabicText(FONTS / "Tajawal-Regular.ttf", 17)
    else:
        f_kicker = latin("Inter-700.ttf", 21)
        f_titre = latin("Anton.ttf", 74)
        f_accroche = latin("Inter-400.ttf", 25)
        f_nom = latin("Inter-700.ttf", 26)
        f_statut = latin("Inter-400.ttf", 18)
        f_legende = latin("Inter-400.ttf", 17)

    img = fond()
    draw = ImageDraw.Draw(img)

    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 150
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 56 - logo_w if rtl else 56, 52), logo)

    # Kicker à l'opposé du logo, comme sur les autres cartes.
    if rtl:
        dessiner(img, (56, 80), data["kicker"], f_kicker, BAR, anchor="la")
    else:
        dessiner(img, (W - 56, 84), data["kicker"], f_kicker, BAR, anchor="ra")
    draw.rectangle([56, 168, W - 56, 169], fill=RULE)

    # Titre, deux lignes, interligne généreux (Anton monte haut).
    y = 196
    for n, ligne in enumerate(data["titre"]):
        couleur = TITLE if n == 0 else WHITE
        dessiner(img, (col_x, y), ligne, f_titre, couleur, anchor=col_ancre)
        y += 84 if not rtl else 88
    y += 12

    for ligne in couper(data["accroche"], f_accroche, col_w):
        dessiner(img, (col_x, y), ligne, f_accroche, MUTED, anchor=col_ancre)
        y += 33

    # Portrait de Lucia, encadré, sous le texte.
    tile = portrait()
    if tile is not None:
        cx0 = col_x if not rtl else col_x - tile.width
        cadre = (cx0 - 8, 508, cx0 + tile.width + 8, 508 + tile.height + 16)
        draw.rounded_rectangle(cadre, radius=16, fill=INK_SOMBRE)
        img.paste(tile, (cadre[0] + 8, cadre[1] + 8))
        leg_y = cadre[3] + 14
        for ligne in couper(data["legende"], f_legende, col_w):
            dessiner(img, (col_x, leg_y), ligne, f_legende, MUTED, anchor=col_ancre)
            leg_y += 23

    # Astuce de khalti, sous la légende : remplit la colonne et fait le gag.
    if "astuce" in data:
        ay = 1042
        draw.rectangle([col_x - (0 if not rtl else 150), 1016,
                        col_x + (150 if not rtl else 0), 1017], fill=RULE)
        f_astuce_titre = (ArabicText(FONTS / "Tajawal-Bold.ttf", 19) if rtl
                          else latin("Inter-700.ttf", 19))
        f_astuce = (ArabicText(FONTS / "Tajawal-Regular.ttf", 24) if rtl
                    else latin("Inter-400.ttf", 24))
        lignes = couper(data["astuce"], f_astuce, col_w - 26)
        barre_h = 34 + len(lignes) * 32
        if rtl:
            draw.rectangle([col_x - 4, ay, col_x, ay + barre_h], fill=BAR)
            dessiner(img, (col_x - 20, ay), data["astuce_titre"],
                     f_astuce_titre, BAR, anchor=col_ancre)
        else:
            draw.rectangle([col_x, ay, col_x + 4, ay + barre_h], fill=BAR)
            dessiner(img, (col_x + 20, ay), data["astuce_titre"],
                     f_astuce_titre, BAR, anchor=col_ancre)
        ay += 32
        for ligne in lignes:
            dessiner(img, (col_x + (20 if not rtl else -20), ay), ligne,
                     f_astuce, WHITE, anchor=col_ancre)
            ay += 32

    # ---- Le téléphone --------------------------------------------------
    draw.rounded_rectangle([phone[0] - 6, phone[1] - 6, phone[2] + 6, phone[3] + 6],
                           radius=54, fill=(26, 18, 48))
    draw.rounded_rectangle(phone, radius=48, fill=(18, 26, 22))
    draw.rounded_rectangle(ecran, radius=40, fill=(11, 26, 20))
    draw.rounded_rectangle([(phone[0] + phone[2]) // 2 - 62, ecran[1] + 12,
                            (phone[0] + phone[2]) // 2 + 62, ecran[1] + 30],
                           radius=9, fill=(8, 20, 15))

    entete_y0, entete_y1 = ecran[1] + 44, ecran[1] + 130
    draw.rectangle([ecran[0], entete_y0, ecran[2], entete_y1], fill=(21, 46, 36))
    av = 28
    ax = ecran[2] - 22 - av * 2 if rtl else ecran[0] + 22
    draw.ellipse([ax, entete_y0 + 18, ax + av * 2, entete_y0 + 18 + av * 2],
                 fill=(126, 176, 136))
    if rtl:
        f_initiale = ArabicText(FONTS / "Tajawal-Bold.ttf", 26)
        dessiner(img, (ax + av, entete_y0 + 18 + av), "ز", f_initiale,
                 (12, 32, 22), anchor="mm")
    else:
        f_initiale = latin("Inter-700.ttf", 26)
        dessiner(img, (ax + av, entete_y0 + 18 + av), data["contact"][:1],
                 f_initiale, (12, 32, 22), anchor="mm")
    nom_x = ax - 16 if rtl else ax + av * 2 + 16
    ancre = "ra" if rtl else "la"
    dessiner(img, (nom_x, entete_y0 + 20), data["contact"], f_nom, WHITE, anchor=ancre)
    dessiner(img, (nom_x, entete_y0 + 62), data["statut"], f_statut,
             (150, 200, 165), anchor=ancre)

    # ---- Conversation : on mesure tout, puis on choisit le corps de police
    # qui tient dans l'écran. Pas de texte coupé, pas de bulle qui déborde.
    bas_chat = 1226
    marge = 20
    largeur_bulle = ecran[2] - ecran[0] - 150
    largeur_liste = ecran[2] - ecran[0] - 92
    for corps in (24, 23, 22, 21, 20):
        if rtl:
            f_chat = ArabicText(FONTS / "Tajawal-Regular.ttf", corps)
            f_course = ArabicText(FONTS / "Tajawal-Regular.ttf", corps - 1)
        else:
            f_chat = latin("Inter-400.ttf", corps)
            f_course = latin("Inter-400.ttf", corps - 1)
        inter = corps + 8

        # Hauteur de la liste, item par item.
        items = [couper(c, f_course, largeur_liste - 66) for c in data["courses"]]
        h_liste = 20 + sum(len(i) for i in items) * (corps + 4) + \
            len(items) * 8 + 16

        bulles = [
            ("entrant", couper(data["entrant_1"], f_chat, largeur_bulle - 2 * marge)),
            ("liste", None),
            ("sortant", couper(data["sortant_1"], f_chat, largeur_bulle - 2 * marge)),
            ("entrant", couper(data["entrant_2"], f_chat, largeur_bulle - 2 * marge)),
        ]
        hauteurs = []
        for sens, lignes in bulles:
            if sens == "liste":
                hauteurs.append(h_liste)
            else:
                hauteurs.append(len(lignes) * inter + 2 * marge)
        total = sum(hauteurs) + 16 * (len(bulles) - 1)
        if entete_y1 + 22 + total <= bas_chat:
            # L'espace qui reste est réparti entre les bulles : la colonne
            # « chat » occupe toute la hauteur de l'écran, quelle que soit la
            # langue (l'arabe est plus court que le français).
            libre = bas_chat - (entete_y1 + 22) - total
            ecart = 16 + max(0, min(34, libre // (len(bulles) - 1)))
            break

    def poser(lignes, sens):
        nonlocal y
        h = len(lignes) * inter + 2 * marge
        if sens == "entrant":
            x0 = ecran[0] + 24 if not rtl else ecran[2] - 24 - largeur_bulle
        else:
            x0 = ecran[2] - 24 - largeur_bulle if not rtl else ecran[0] + 24
        remplissage = BULLE_ENTRANTE if sens == "entrant" else BULLE_SORTANTE
        bulle(img, (x0, y, x0 + largeur_bulle, y + h), sens, lignes, f_chat,
              inter, remplissage, rtl, marge)
        y += h + ecart

    y = entete_y1 + 22
    poser(bulles[0][1], "entrant")

    # La liste, avec ses cases à cocher — comme sur un vrai papier.
    x0 = ecran[0] + 24 if not rtl else ecran[2] - 24 - largeur_liste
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

    # ---- Pied -----------------------------------------------------------
    if rtl:
        f_total = ArabicText(FONTS / "Tajawal-Bold.ttf", 19)
    else:
        f_total = latin("Inter-700.ttf", 19)
    draw.rectangle([ecran[0] + 24, 1242, ecran[2] - 24, 1243], fill=(46, 74, 60))
    if rtl:
        dessiner(img, (ecran[2] - 30, 1258), data["total"], f_total,
                 (255, 214, 90), anchor="ra")
    else:
        dessiner(img, (ecran[0] + 30, 1260), data["total"], f_total, (255, 214, 90))

    # Signature discrète en bas de la colonne, pour fermer la composition.
    f_sig = latin("Inter-700.ttf", 18)
    draw.rectangle([col_x - (150 if rtl else 0), 1278,
                    col_x + (0 if rtl else 150), 1279], fill=RULE)
    dessiner(img, (col_x, 1294), "LET’S PLAY", f_sig, MUTED, anchor=col_ancre)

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
