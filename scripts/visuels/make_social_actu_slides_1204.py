#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 04.12.2026.

Complète `make_social_3_actus_1204.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)**, un par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1204.py               # les douze
    python3 scripts/visuels/make_social_actu_slides_1204.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides_1204.py --slug halo   # une actu
    python3 scripts/visuels/make_social_actu_slides_1204.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-04-slide-1-halo-{fr,en,ar}.png       Halo — Methodical Games
    2026-12-04-slide-2-divinity-{fr,en,ar}.png   Divinity — n°1 du Most Wanted
    2026-12-04-slide-3-wilds-{fr,en,ar}.png      Monster Hunter Wilds sur Switch 2
    2026-12-04-slide-4-brises-{fr,en,ar}.png     Les Brises de décembre (Netflix)

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée,
assombrie vers le bas), puis le titre, l'accroche, trois points clés précédés
d'un **losange** (aucune numérotation) et le rappel de la source officielle.
Version arabe en RTL (texte composé via HarfBuzz, voir `arabic_text.py`).

Contrairement au script du 02.12, la composition n'a **qu'un seul chemin** : le
pied et le bloc de points sont écrits une fois, l'ancre et le sens de lecture
changeant seuls. Le gabarit précédent terminait plusieurs blocs `if rtl:` par un
`return img`, ce qui rendait le pied mort en arabe.

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-04.js`) et de ses traductions : une image datée ne se
régénère pas depuis le site.
"""
from __future__ import annotations

import argparse
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from arabic_text import ArabicText

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"
LOGO = ROOT / "public" / "lets-play-logo.png"

W, H = 1080, 1350
INK = (79, 52, 148)         # #4F3494 — violet Let's Play
BAR = (247, 217, 0)         # #f7d900 — jaune
TITLE = (231, 253, 82)      # #e7fd52 — vert acide
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)     # lilas — texte secondaire
RULE = (140, 118, 208)

EDITION = "04.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "halo",
        "index": 1,
        "asset": "gaming-halo-methodical.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "HALO CHANGE DE MAIN",
                "accroche": "Activision confie le prochain Halo à Methodical Games, son nouveau "
                            "studio de Raleigh. Ni date, ni plateforme, ni moteur.",
                "points": [
                    "Methodical Games devient un studio d’Activision dédié à la franchise ; "
                    "Halo Studios, qui s’en occupait, n’est pas cité dans le communiqué.",
                    "Frank Gigliotti, directeur du studio, est passé par Infinity Ward, "
                    "Respawn sur Titanfall, puis Epic sur Fortnite Battle Royale.",
                    "Aucune image de jeu n’a été montrée : la réserve, c’est que l’annonce "
                    "tient en une page, sans date ni moteur.",
                ],
                "source": "SOURCE : BLOG.ACTIVISION.COM · 03.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "HALO CHANGES HANDS",
                "accroche": "Activision hands the next Halo to Methodical Games, its new Raleigh "
                            "studio. No date, no platform, no engine.",
                "points": [
                    "Methodical Games becomes an Activision studio dedicated to the franchise; "
                    "Halo Studios, which handled it, is not named in the press release.",
                    "Frank Gigliotti, studio head, came through Infinity Ward, Respawn on "
                    "Titanfall, then Epic on Fortnite Battle Royale.",
                    "No image of the game has been shown: the caveat is that the announcement "
                    "is one page long, with no date and no engine.",
                ],
                "source": "SOURCE: BLOG.ACTIVISION.COM · 03.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "HALO إلى يد جديدة",
                "accroche": "تسند Activision لعبة Halo المقبلة إلى Methodical Games، استوديوها "
                            "الجديد في رالي. لا موعد ولا منصّة ولا محرّك.",
                "points": [
                    "يصبح Methodical Games استوديوًا تابعًا لـActivision مخصّصًا للسلسلة؛ "
                    "ولا يُذكر Halo Studios، الذي كان يتولاها، في البيان.",
                    "فرانك غيليوتي، مدير الاستوديو، عمل في Infinity Ward ثم Respawn على "
                    "Titanfall ثم Epic على Fortnite Battle Royale.",
                    "لم تُعرض أي صورة من اللعبة: التحفّظ أن الإعلان صفحة واحدة، بلا موعد "
                    "ولا محرّك.",
                ],
                "source": "المصدر: BLOG.ACTIVISION.COM · 03.12.2026",
            },
        },
    },
    {
        "slug": "divinity",
        "index": 2,
        "asset": "gaming-divinity.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "DIVINITY EN TÊTE",
                "accroche": "Le prochain RPG de Larian prend la première place du classement "
                            "Most Wanted 2026 du PC Gaming Show.",
                "points": [
                    "Devant The Witcher 4, deuxième, et Alien: Isolation 2, troisième : "
                    "un vote du jury de PC Gamer, pas une mesure de qualité.",
                    "Swen Vincke juge que les choix du jeu font paraître Baldur’s Gate 3 "
                    "« linéaire » ; Adam Smith parle de factions sans camp du bien.",
                    "Toujours aucune date et aucune plateforme : ce qui a été montré est un "
                    "documentaire d’une dizaine de minutes, pas une démo jouée.",
                ],
                "source": "SOURCE : DIVINITY.COM · PCGAMER.COM · 03.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "DIVINITY ON TOP",
                "accroche": "Larian’s next RPG takes first place in the PC Gaming Show’s "
                            "Most Wanted 2026 ranking.",
                "points": [
                    "Ahead of The Witcher 4 in second and Alien: Isolation 2 in third: a vote "
                    "by PC Gamer’s panel, not a quality measurement.",
                    "Swen Vincke says the game’s choices make Baldur’s Gate 3 look “linear”; "
                    "Adam Smith describes factions with no good side.",
                    "Still no date and no platform: what was shown is a ten-minute documentary, "
                    "not a played demo.",
                ],
                "source": "SOURCE: DIVINITY.COM · PCGAMER.COM · 03.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "DIVINITY في الصدارة",
                "accroche": "لعبة Larian القادمة تتصدّر تصنيف Most Wanted 2026 في "
                            "PC Gaming Show.",
                "points": [
                    "أمام The Witcher 4 في المرتبة الثانية وAlien: Isolation 2 في الثالثة: "
                    "تصويت لجنة PC Gamer، لا قياس جودة.",
                    "يرى سفين فينكه أن خيارات اللعبة تجعل Baldur’s Gate 3 تبدو «خطّية»؛ "
                    "ويتحدّث آدم سميث عن فصائل بلا طرف خيّر.",
                    "لا موعد إصدار ولا منصّة حتى اليوم: ما عُرض فيلم وثائقي من نحو عشر دقائق، "
                    "لا نسخة تُلعب.",
                ],
                "source": "المصدر: DIVINITY.COM · PCGAMER.COM · 03.12.2026",
            },
        },
    },
    {
        "slug": "wilds",
        "index": 3,
        "asset": "gaming-monster-hunter-wilds.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "WILDS SUR SWITCH 2",
                "accroche": "Monster Hunter Wilds sort ce 4 décembre sur Nintendo Switch 2, "
                            "à 39,99 $, avec le crossplay.",
                "points": [
                    "La fiche Nintendo annonce 36,4 Go, le local jusqu’à quatre et le jeu en "
                    "ligne jusqu’à quatre, avec l’abonnement Switch Online.",
                    "La page Capcom liste trois éditions — Standard, Gold à 79,99 $ avec 126 "
                    "packs cosmétiques, et une Deluxe physique sur carte-clé.",
                    "Aucune des deux pages officielles ne mentionne de transfert de sauvegarde : "
                    "les chasseurs venus d’ailleurs repartent de zéro.",
                ],
                "source": "SOURCE : MONSTERHUNTER.COM · NINTENDO.COM · 04.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "WILDS ON SWITCH 2",
                "accroche": "Monster Hunter Wilds launches this 4 December on Nintendo "
                            "Switch 2, at $39.99, with crossplay.",
                "points": [
                    "The Nintendo listing announces 36.4 GB, local play for up to four and "
                    "online play for up to four, with the Switch Online membership.",
                    "Capcom’s page lists three editions — Standard, Gold at $79.99 with 126 "
                    "cosmetic packs, and a physical Deluxe on a game-key card.",
                    "Neither official page mentions save transfer: hunters coming from "
                    "elsewhere start from scratch.",
                ],
                "source": "SOURCE: MONSTERHUNTER.COM · NINTENDO.COM · 04.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "WILDS على SWITCH 2",
                "accroche": "يصدر Monster Hunter Wilds في 4 ديسمبر على Nintendo Switch 2 "
                            "بسعر 39,99 دولارًا، مع اللعب المشترك بين المنصّات.",
                "points": [
                    "تعلن صفحة Nintendo حجمًا قدره 36,4 غيغابايت، ولعبًا محليًا حتى أربعة "
                    "ولعبًا عبر الإنترنت حتى أربعة، مع اشتراك Switch Online.",
                    "تذكر صفحة Capcom ثلاث طبعات — الأساسية، والذهبية بـ79,99 دولارًا مع "
                    "126 حزمة تجميلية، وDeluxe مادية على بطاقة مفتاح.",
                    "لا تذكر أي من الصفحتين الرسميتين نقل حفظ اللعب: من يأتي من منصّة أخرى "
                    "يبدأ من الصفر.",
                ],
                "source": "المصدر: MONSTERHUNTER.COM · NINTENDO.COM · 04.12.2026",
            },
        },
    },
    {
        "slug": "brises",
        "index": 4,
        "asset": "cinema-brises-de-decembre.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA & SÉRIES",
                "titre": "LES BRISES DE DÉCEMBRE",
                "accroche": "Netflix met en ligne ce 4 décembre les huit épisodes adaptés du "
                            "roman de Marvel Moreno.",
                "points": [
                    "Barranquilla, 1958 : Lina, Dora, Catalina et Beatriz, quatre amies de la "
                    "haute société colombienne, face à un avenir écrit par d’autres.",
                    "Production Dynamo, réalisation de Claudia Pedraza et Rafael Martínez ; "
                    "toute la saison arrive le même jour, épisode par épisode.",
                    "Le roman donne la parole à Lina depuis Paris ; le résumé du diffuseur met "
                    "les quatre femmes sur le même plan.",
                ],
                "source": "SOURCE : NETFLIX.COM · FICHE DU 04.12.2026",
            },
            "en": {
                "rubrique": "FILM & TV",
                "titre": "THE DECEMBER BREEZE",
                "accroche": "Netflix releases the eight episodes adapted from Marvel Moreno’s "
                            "novel this 4 December.",
                "points": [
                    "Barranquilla, 1958: Lina, Dora, Catalina and Beatriz, four friends from "
                    "Colombian high society, facing a future written by others.",
                    "Produced by Dynamo, directed by Claudia Pedraza and Rafael Martínez; the "
                    "whole season arrives the same day, episode by episode.",
                    "The novel gives the floor to Lina from Paris; the streamer’s summary puts "
                    "the four women on equal footing.",
                ],
                "source": "SOURCE: NETFLIX.COM · PAGE OF 04.12.2026",
            },
            "ar": {
                "rubrique": "سينما ومسلسلات",
                "titre": "THE DECEMBER BREEZE",
                "accroche": "تعرض Netflix في 4 ديسمبر الحلقات الثماني المقتبسة من رواية "
                            "مارفل مورينو.",
                "points": [
                    "بارانكيا، 1958: لينا ودورا وكاتالينا وبياتريث، أربع صديقات من الطبقة "
                    "العليا الكولومبية، أمام مستقبل يخطّه غيرهنّ.",
                    "إنتاج Dynamo وإخراج كلاوديا بيدراثا ورافاييل مارتينيث؛ والموسم كله يصل "
                    "في اليوم نفسه، حلقة بعد أخرى.",
                    "تمنح الرواية الكلمة للينا من باريس؛ أما ملخّص المنصّة فيضع النساء "
                    "الأربع في مرتبة واحدة.",
                ],
                "source": "المصدر: NETFLIX.COM · صفحة 04.12.2026",
            },
        },
    },
]


# --------------------------------------------------------------------------
# Fond et vignettes
# --------------------------------------------------------------------------
def fond(graine: int = 0) -> Image.Image:
    """Fond violet de la charte, hachuré de fines diagonales à 45°."""
    img = Image.new("RGB", (W, H), INK)
    motif = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(motif)
    decalage = (graine % 5) * 9
    teinte = (88, 62, 160)
    for x in range(-H + decalage, W + H, 44):
        d.line([(x, H), (x + H, 0)], fill=teinte, width=3)
    for x in range(-H + decalage, W + H, 220):
        d.line([(x, H), (x + H, 0)], fill=(102, 74, 176), width=2)
    img = Image.blend(img, motif, 0.85)
    return img.filter(ImageFilter.GaussianBlur(0.5))


def latin(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def recadre(src: Image.Image, box: tuple[int, int], focus: float, zoom: float) -> Image.Image:
    bw, bh = box
    ratio = max(bw / src.width, bh / src.height) * zoom
    taille = (max(bw, round(src.width * ratio)), max(bh, round(src.height * ratio)))
    src = src.resize(taille, Image.LANCZOS)
    gauche = (src.width - bw) // 2
    haut = round((src.height - bh) * min(1.0, max(0.0, focus)))
    return src.crop((gauche, haut, gauche + bw, haut + bh))


def bandeau(asset: str, box: tuple[int, int], focus: float) -> Image.Image | None:
    chemin = ASSETS / asset
    if not chemin.exists():
        return None
    src = Image.open(chemin).convert("RGB")
    tile = recadre(src, box, focus, zoom=1.0)
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.45)
    w, h = tile.size
    fondu = Image.new("L", (1, h))
    for y in range(h):
        t = max(0.0, (y / h - 0.30) / 0.70)
        fondu.putpixel((0, y), int(255 * min(1.0, t) ** 1.15))
    fondu = fondu.resize((w, h))
    tile.paste(Image.new("RGB", tile.size, INK), (0, 0), fondu)
    return tile.filter(ImageFilter.GaussianBlur(0.6))


def wrap_latin(texte: str, font: ImageFont.FreeTypeFont, largeur: float, draw) -> list[str]:
    mots, lignes, ligne = texte.split(), [], ""
    for mot in mots:
        essai = f"{ligne} {mot}".strip()
        if not ligne or draw.textlength(essai, font=font) <= largeur:
            ligne = essai
        else:
            lignes.append(ligne)
            ligne = mot
    if ligne:
        lignes.append(ligne)
    return lignes


# --------------------------------------------------------------------------
# Composition
# --------------------------------------------------------------------------
def rendre(slide: dict, lang: str) -> Image.Image:
    data = slide["langues"][lang]
    rtl = lang == "ar"

    if rtl:
        f_rubrique = ArabicText(FONTS / "Tajawal-Bold.ttf", 26)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 74)
        f_accroche = ArabicText(FONTS / "Tajawal-Bold.ttf", 34)
        f_point = ArabicText(FONTS / "Tajawal-Regular.ttf", 29)
        f_source = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
        f_footer = latin("Inter-700.ttf", 22)
    else:
        f_rubrique = latin("Inter-700.ttf", 26)
        f_titre = latin("Anton.ttf", 82)
        f_accroche = latin("Inter-600.ttf", 32)
        f_point = latin("Inter-400.ttf", 27)
        f_source = latin("Inter-600.ttf", 20)
        f_footer = latin("Inter-700.ttf", 22)
    f_date = latin("Anton.ttf", 44)

    img = fond(slide["index"])

    # 1. Bande illustrée du haut.
    tile = bandeau(slide["asset"], (W, PHOTO_H), slide["focus"])
    if tile is not None:
        img.paste(tile, (0, PHOTO_TOP))
    bas_bande = PHOTO_TOP + (PHOTO_H if tile is not None else 250)

    draw = ImageDraw.Draw(img)

    # Barre d'accent : à gauche, ou à droite en arabe.
    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

    # Bandeau supérieur : logo d'un côté, date de l'autre.
    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 150
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 64 - logo_w if rtl else 64, 40), logo)
    draw.text((64 if rtl else W - 64, 62), EDITION, font=f_date, fill=BAR,
              anchor="la" if rtl else "ra")

    # 2. Rubrique + titre, sur le bas de la bande illustrée.
    texte_x = W - 64 if rtl else 64
    ancre = "ra" if rtl else "la"

    # Un titre latin trop long (RTL) descend d'un corps, jamais hors de la bande.
    taille_titre = 82
    titre = data["titre"]
    if rtl and not re.search(r"[\u0600-\u06FF]", titre):
        while draw.textlength(titre, font=latin("Anton.ttf", taille_titre)) > W - 128 and taille_titre > 54:
            taille_titre -= 4
        f_titre_lat = latin("Anton.ttf", taille_titre)
    else:
        f_titre_lat = None

    if rtl:
        f_rubrique.draw(img, (texte_x, bas_bande - 166), data["rubrique"], MUTED, anchor=ancre)
        if f_titre_lat is not None:
            draw.text((texte_x, bas_bande - 132), titre, font=f_titre_lat, fill=TITLE, anchor=ancre)
        else:
            f_titre.draw(img, (texte_x, bas_bande - 128), titre, TITLE, anchor=ancre)
    else:
        draw.text((texte_x, bas_bande - 168), data["rubrique"], font=f_rubrique, fill=MUTED)
        draw.text((texte_x, bas_bande - 132), titre, font=f_titre, fill=TITLE)

    # 3. Accroche.
    y = bas_bande + 58
    largeur = W - 128
    if rtl:
        for ligne in f_accroche.wrap(data["accroche"], largeur):
            f_accroche.draw(img, (texte_x, y), ligne, WHITE, anchor=ancre)
            y += 52
    else:
        for ligne in wrap_latin(data["accroche"], f_accroche, largeur, draw):
            draw.text((texte_x, y), ligne, font=f_accroche, fill=WHITE)
            y += 46

    # 4. Trois points clés, précédés d'un losange (pas de numérotation).
    #    La zone est mesurée avant d'être dessinée : on part de la place libre
    #    pour choisir la plus grande taille qui tienne, jamais l'inverse.
    points = data["points"]
    zone_haut = y + 52
    zone_bas = 1188
    disponibles = zone_bas - zone_haut
    marge_puce = 116
    largeur_point = W - marge_puce - 64
    choisie = None
    for taille in (27, 26, 25, 24, 23, 22, 21):
        f = f_point if taille == 27 else (
            ArabicText(FONTS / "Tajawal-Regular.ttf", taille) if rtl
            else latin("Inter-400.ttf", taille)
        )
        interligne = round(taille * 1.48)
        blocs = [
            (f.wrap(point, largeur_point) if rtl
             else wrap_latin(point, f, largeur_point, draw))
            for point in points
        ]
        hauteur = sum(len(b) * interligne + 28 for b in blocs)
        if hauteur <= disponibles:
            choisie = (f, interligne, blocs)
            break
    if choisie is None:
        f, interligne, blocs = f_point, round(27 * 1.48), [
            (f_point.wrap(p, largeur_point) if rtl
             else wrap_latin(p, f_point, largeur_point, draw))
            for p in points
        ]
    else:
        f, interligne, blocs = choisie
    hauteur = sum(len(b) * interligne for b in blocs) + 28 * len(blocs)
    air = max(0, min(64, (disponibles - hauteur) / max(1, len(blocs))))
    ecart = 28 + air

    for lignes in blocs:
        cx = W - 68 if rtl else 68
        cy = y + 22
        r = 15
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR)
        draw.polygon([(cx, cy - 5), (cx + 5, cy), (cx, cy + 5), (cx - 5, cy)], fill=INK)
        for ligne in lignes:
            if rtl:
                f.draw(img, (W - marge_puce, y + 2), ligne, WHITE, anchor="ra")
            else:
                draw.text((marge_puce, y + 2), ligne, font=f, fill=WHITE)
            y += interligne
        y += ecart

    # 5. Pied : filet, source officielle, signature.
    draw.rectangle([64, 1204, W - 64, 1205], fill=RULE)
    if rtl:
        f_source.draw(img, (W - 64, 1230), data["source"], MUTED, anchor="ra")
        draw.text((W - 64, 1272), "LET’S PLAY · ACTUS DU JOUR", font=f_footer,
                  fill=BAR, anchor="ra")
    else:
        draw.text((64, 1232), data["source"], font=f_source, fill=MUTED)
        draw.text((64, 1272), "LET’S PLAY · ACTUS DU JOUR", font=f_footer, fill=BAR)

    return img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes", help="langue (défaut : les trois)")
    parser.add_argument("--slug", choices=["halo", "divinity", "wilds", "brises", "tous"],
                        default="tous", help="actu (défaut : les quatre)")
    args = parser.parse_args()

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    langues = ["fr", "en", "ar"] if args.lang == "toutes" else [args.lang]
    slides = SLIDES if args.slug == "tous" else [
        s for s in SLIDES if s["slug"] == args.slug
    ]

    for slide in slides:
        for lang in langues:
            img = rendre(slide, lang)
            nom = f"2026-12-04-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
