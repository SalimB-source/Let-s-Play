#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 05.12.2026.

Complète `make_social_3_actus_1205.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)**, un par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1205.py               # les douze
    python3 scripts/visuels/make_social_actu_slides_1205.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides_1205.py --slug talos  # une actu
    python3 scripts/visuels/make_social_actu_slides_1205.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-05-slide-1-wolverine-{fr,en,ar}.png  Marvel’s Wolverine — mise à jour
    2026-12-05-slide-2-wholesome-{fr,en,ar}.png  Wholesome Snack 2026 — récap
    2026-12-05-slide-3-talos-{fr,en,ar}.png      The Talos Principle 3 — date
    2026-12-05-slide-4-gift-{fr,en,ar}.png       Gift (Netflix) — mise en ligne

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée,
assombrie vers le bas), puis le titre, l'accroche, trois points clés précédés
d'un **losange** (aucune numérotation) et le rappel de la source officielle.
Version arabe en RTL (texte composé via HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-05.js`) et de ses traductions : une image datée ne se
régénère pas depuis le site. Les visuels de fond sont dans
`scripts/visuels/assets/` (voir `CREDITS.txt`).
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

EDITION = "05.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "wolverine",
        "index": 1,
        "asset": "gaming-wolverine-maj-decembre.jpg",
        "focus": 0.42,
        "langues": {
            "fr": {
                "rubrique": "GAMING · INSOMNIAC GAMES",
                "titre": "WOLVERINE CHANGE DE RYTHME",
                "accroche": "Insomniac a livré le 4 décembre une mise à jour gratuite de "
                            "Marvel’s Wolverine : un mode mort permanente et quatre Nightmare Trials.",
                "points": [
                    "The Death of Wolverine renvoie la progression de l’histoire au début "
                    "à la première mort.",
                    "Quatre Nightmare Trials inédits, dont un gauntlet sans fin et un enchaînement "
                    "de trois boss.",
                    "Les récompenses débloquent la tenue Bone Claw Animated, inspirée de la "
                    "saison 2 de X-Men ’97.",
                ],
                "source": "SOURCE : BLOG.PLAYSTATION.COM · 04.12.2026",
            },
            "en": {
                "rubrique": "GAMING · INSOMNIAC GAMES",
                "titre": "WOLVERINE SHIFTS GEAR",
                "accroche": "Insomniac shipped a free Marvel’s Wolverine update on 4 December: "
                            "a permadeath mode and four Nightmare Trials.",
                "points": [
                    "The Death of Wolverine sends story progress back to the start on the "
                    "first death.",
                    "Four new Nightmare Trials, including an endless gauntlet and a run through "
                    "three bosses.",
                    "Their rewards unlock the Bone Claw Animated suit, inspired by season 2 "
                    "of X-Men ’97.",
                ],
                "source": "SOURCE: BLOG.PLAYSTATION.COM · 04.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · INSOMNIAC GAMES",
                "titre": "WOLVERINE يتشدّد",
                "accroche": "أصدرت Insomniac في 4 ديسمبر تحديثًا مجانيًا للعبة Marvel’s Wolverine: "
                            "نمط موت نهائي وأربع تجارب Nightmare.",
                "points": [
                    "يعيد The Death of Wolverine تقدّم القصة إلى البداية عند أول موت.",
                    "أربع تجارب Nightmare جديدة، منها تحدٍّ بلا نهاية وتسلسل من ثلاثة زعماء.",
                    "تفتح مكافآتها زيّ Bone Claw Animated المستوحى من الموسم الثاني "
                    "من X-Men ’97.",
                ],
                "source": "المصدر: BLOG.PLAYSTATION.COM · 04.12.2026",
            },
        },
    },
    {
        "slug": "wholesome",
        "index": 2,
        "asset": "gaming-wholesome-snack-2026.png",
        "focus": 0.50,
        "contain": True,
        "langues": {
            "fr": {
                "rubrique": "GAMING · WHOLESOME GAMES",
                "titre": "LE SNACK A TOUT LIVRÉ",
                "accroche": "Le Wholesome Snack 2026 a livré ses annonces le 5 décembre : plus de "
                            "vingt-cinq jeux, des premières mondiales et des démos.",
                "points": [
                    "Dressmaker, Kitaria Fables 2, Tiny Bookshop, Everbloom et Moomintroll: "
                    "Winter’s Warmth figurent sur la page officielle de l’émission.",
                    "Un bundle caritatif au profit de RAINN accompagne l’édition 2026.",
                    "Les « sorties du jour même » annoncées à l’avance n’ont jamais été "
                    "détaillées par l’organisation.",
                ],
                "source": "SOURCE : WHOLESOMEGAMES.COM · 05.12.2026",
            },
            "en": {
                "rubrique": "GAMING · WHOLESOME GAMES",
                "titre": "THE SNACK DELIVERED",
                "accroche": "Wholesome Snack 2026 delivered its announcements on 5 December: more "
                            "than twenty-five games, world premieres and demos.",
                "points": [
                    "Dressmaker, Kitaria Fables 2, Tiny Bookshop, Everbloom and Moomintroll: "
                    "Winter’s Warmth appear on the show’s official page.",
                    "A charity bundle benefiting RAINN comes with the 2026 edition.",
                    "The “same-day releases” teased in advance were never detailed by the "
                    "organisation.",
                ],
                "source": "SOURCE: WHOLESOMEGAMES.COM · 05.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · WHOLESOME GAMES",
                "titre": "الإمساكية قدّمت كل شيء",
                "accroche": "قدّمت Wholesome Snack 2026 إعلاناتها في 5 ديسمبر: أكثر من خمس "
                            "وعشرين لعبة، وعروض عالمية أولى، ونسخ تجريبية.",
                "points": [
                    "تظهر Dressmaker وKitaria Fables 2 وTiny Bookshop وEverbloom "
                    "وMoomintroll: Winter’s Warmth على صفحة الإمساكية الرسمية.",
                    "ترافق نسخة 2026 حزمة خيرية يعود ريعها إلى RAINN.",
                    "أما «إصدارات اليوم نفسه» التي وُعد بها مسبقًا فلم تفصّلها المنظّمة.",
                ],
                "source": "المصدر: WHOLESOMEGAMES.COM · 05.12.2026",
            },
        },
    },
    {
        "slug": "talos",
        "index": 3,
        "asset": "gaming-talos-principle-3.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "GAMING · CROTEAM",
                "titre": "TALOS 3 A SA DATE",
                "accroche": "The Talos Principle 3 sortira le 11 mars 2027 sur PC, PS5 et "
                            "Xbox Series X|S, annoncent Croteam et Devolver Digital.",
                "points": [
                    "Le point de départ s’appelle l’Anomalie, décrite comme un conduit vers "
                    "les souvenirs d’autres mondes.",
                    "La campagne traverse plus d’une dizaine de mondes, avec des énigmes "
                    "optionnelles très dures.",
                    "Ni prix, ni édition, ni configuration recommandée n’ont été communiqués.",
                ],
                "source": "SOURCE : THETALOSPRINCIPLE.COM · 03.12.2026",
            },
            "en": {
                "rubrique": "GAMING · CROTEAM",
                "titre": "TALOS 3 HAS A DATE",
                "accroche": "The Talos Principle 3 will release on 11 March 2027 on PC, PS5 and "
                            "Xbox Series X|S, Croteam and Devolver Digital have announced.",
                "points": [
                    "The starting point is called the Anomaly, described as a conduit to the "
                    "memories of other worlds.",
                    "The campaign crosses more than a dozen worlds, with optional puzzles that "
                    "are very hard.",
                    "No price, no edition and no recommended specs have been communicated.",
                ],
                "source": "SOURCE: THETALOSPRINCIPLE.COM · 03.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · CROTEAM",
                "titre": "TALOS 3 بتاريخ",
                "accroche": "يصدر The Talos Principle 3 في 11 مارس 2027 على PC وPS5 "
                            "وXbox Series X|S، كما تعلن Croteam وDevolver Digital.",
                "points": [
                    "نقطة البداية تُسمّى Anomaly، وتُوصف بأنها ممرّ إلى ذكريات عوالم أخرى.",
                    "تجتاز الحملة أكثر من عشرة عوالم، مع ألغاز اختيارية شديدة الصعوبة.",
                    "ولم يُعلن سعر ولا طبعة ولا إعدادات موصى بها.",
                ],
                "source": "المصدر: THETALOSPRINCIPLE.COM · 03.12.2026",
            },
        },
    },
    {
        "slug": "gift",
        "index": 4,
        "asset": "cinema-gift-netflix.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA & SÉRIES · NETFLIX",
                "titre": "GIFT ARRIVE SUR NETFLIX",
                "accroche": "Gift, la série coréenne de Kim Woo-bin, arrive sur Netflix le "
                            "5 décembre : douze épisodes dans un lycée de baseball.",
                "points": [
                    "Un entraîneur en difficulté se découvre un don pour prédire le talent "
                    "des joueurs.",
                    "Diffusion en Corée sur tvN le samedi et le dimanche, deux épisodes "
                    "par week-end.",
                    "Classée TV-14, avec un premier épisode de 1 h 07 intitulé "
                    "A Game of Faith.",
                ],
                "source": "SOURCE : NETFLIX.COM · 05.12.2026",
            },
            "en": {
                "rubrique": "CINEMA & SERIES · NETFLIX",
                "titre": "GIFT REACHES NETFLIX",
                "accroche": "Gift, Kim Woo-bin’s Korean series, reaches Netflix on 5 December: "
                            "twelve episodes in a baseball high school.",
                "points": [
                    "A struggling coach discovers a gift for predicting players’ talent.",
                    "It airs in Korea on tvN on Saturdays and Sundays, two episodes "
                    "per weekend.",
                    "Rated TV-14, with a first episode running 1 h 07, titled "
                    "A Game of Faith.",
                ],
                "source": "SOURCE: NETFLIX.COM · 05.12.2026",
            },
            "ar": {
                "rubrique": "سينما ومسلسلات · NETFLIX",
                "titre": "GIFT يصل إلى NETFLIX",
                "accroche": "يصل Gift، مسلسل كيم وو-بين الكوري، إلى Netflix في 5 ديسمبر: "
                            "اثنتا عشرة حلقة في ثانوية للبيسبول.",
                "points": [
                    "مدرّب متعثّر يكتشف موهبة في توقّع موهبة اللاعبين.",
                    "يُعرض في كوريا على tvN السبت والأحد، بحلقتين كل نهاية أسبوع.",
                    "بتصنيف TV-14، وحلقة أولى مدّتها 1:07 بعنوان A Game of Faith.",
                ],
                "source": "المصدر: NETFLIX.COM · 05.12.2026",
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


def recadre(src: Image.Image, box: tuple[int, int], focus: float,
            zoom: float = 1.0) -> Image.Image:
    """Recadrage « cover » à la taille voulue, en gardant `focus` en hauteur."""
    bw, bh = box
    ratio = max(bw / src.width, bh / src.height) * zoom
    taille = (max(bw, round(src.width * ratio)), max(bh, round(src.height * ratio)))
    src = src.resize(taille, Image.LANCZOS)
    gauche = (src.width - bw) // 2
    haut = round((src.height - bh) * min(1.0, max(0.0, focus)))
    return src.crop((gauche, haut, gauche + bw, haut + bh))


def bandeau(asset: str, box: tuple[int, int], focus: float,
            contain: bool = False) -> Image.Image | None:
    """Bande illustrée du haut, effacée vers le bas pour laisser lire le titre.

    `contain=True` pour les visuels qui sont des logos : on les pose entiers sur
    le violet de la charte, sans jamais les rogner (un logo coupé ne se lit plus).
    """
    chemin = ASSETS / asset
    if not chemin.exists():
        return None
    src = Image.open(chemin)
    if contain:
        src = src.convert("RGBA")
        bw, bh = box
        tile = Image.new("RGB", box, (60, 40, 118))
        ratio = min(bw * 0.90 / src.width, bh * 0.74 / src.height)
        taille = (max(1, round(src.width * ratio)), max(1, round(src.height * ratio)))
        logo = src.resize(taille, Image.LANCZOS)
        tile.paste(logo, ((bw - taille[0]) // 2, (bh - taille[1]) // 2), logo)
        return tile
    tile = recadre(src.convert("RGB"), box, focus)
    w, h = tile.size
    masque = Image.new("L", (1, h))
    for y in range(h):
        t = y / max(1, h - 1)
        masque.putpixel((0, y), int(255 * (1.0 - 0.55 * t ** 2)))
    masque = masque.resize((w, h))
    out = Image.new("RGB", (w, h), INK)
    out.paste(tile, (0, 0), masque)
    return out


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


def rendre(slide: dict, lang: str) -> Image.Image:
    data = slide["langues"][lang]
    rtl = lang == "ar"
    if rtl:
        f_rub = ArabicText(FONTS / "Tajawal-Bold.ttf", 25)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 58)
        f_accroche = ArabicText(FONTS / "Tajawal-Regular.ttf", 27)
        f_point = ArabicText(FONTS / "Tajawal-Regular.ttf", 24)
        f_source = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
    else:
        f_rub = latin("Inter-700.ttf", 24)
        f_titre = latin("Anton.ttf", 66)
        f_accroche = latin("Inter-400.ttf", 28)
        f_point = latin("Inter-400.ttf", 24)
        f_source = latin("Inter-600.ttf", 20)
    f_footer = latin("Inter-700.ttf", 22)
    f_date = latin("Anton.ttf", 44)

    img = fond(slide["index"])
    tile = bandeau(slide["asset"], (W, PHOTO_H), slide["focus"],
                   contain=slide.get("contain", False))
    if tile is not None:
        img.paste(tile, (0, PHOTO_TOP))

    draw = ImageDraw.Draw(img)
    draw.rectangle([0, PHOTO_TOP + PHOTO_H, W, PHOTO_TOP + PHOTO_H + 7], fill=BAR)
    draw.rectangle([W - 14 if rtl else 0, 0, W - 1 if rtl else 14, H], fill=BAR)

    logo = Image.open(LOGO).convert("RGBA")
    lw = 150
    lh = round(logo.height * lw / logo.width)
    logo = logo.resize((lw, lh), Image.LANCZOS)
    img.paste(logo, (W - 64 - lw if rtl else 64, 40), logo)
    draw.text((64 if rtl else W - 64, 62), EDITION, font=f_date, fill=BAR,
              anchor="la" if rtl else "ra")

    texte_x = W - 64 if rtl else 64
    ancre = "ra" if rtl else "la"
    y = PHOTO_TOP + PHOTO_H + 7 + 26

    if rtl:
        f_rub.draw(img, (texte_x, y), data["rubrique"], MUTED, anchor=ancre)
    else:
        draw.text((texte_x, y), data["rubrique"], font=f_rub, fill=MUTED)
    y += 36

    # Titre : on réduit le corps jusqu'à ce qu'il tienne sur une ligne.
    titre = data["titre"]
    largeur_titre = W - 128
    if re.search(r"[\u0600-\u06FF]", titre):
        taille = 58
        while f_titre.width(titre) > largeur_titre and taille > 34:
            taille -= 2
            f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", taille)
        f_titre.draw(img, (texte_x, y - 4), titre, TITLE, anchor=ancre)
        y += f_titre.size + 8
    else:
        taille = 62
        while draw.textlength(titre, font=latin("Anton.ttf", taille)) > largeur_titre and taille > 30:
            taille -= 2
        draw.text((texte_x, y - 4), titre, font=latin("Anton.ttf", taille), fill=TITLE, anchor=ancre)
        y += taille + 8

    # Accroche.
    largeur = W - 128
    lignes = (f_accroche.wrap(data["accroche"], largeur) if rtl
              else wrap_latin(data["accroche"], f_accroche, largeur, draw))
    for ligne in lignes:
        if rtl:
            f_accroche.draw(img, (texte_x, y), ligne, WHITE, anchor=ancre)
        else:
            draw.text((texte_x, y), ligne, font=f_accroche, fill=WHITE)
        y += round(27 * 1.42)
    y += 22

    # Trois points clés, puce en losange.
    for point in data["points"]:
        cx = W - 72 if rtl else 72
        cy = y + 12
        r = 7
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR)
        px = W - 96 if rtl else 96
        plignes = (f_point.wrap(point, largeur - 40) if rtl
                   else wrap_latin(point, f_point, largeur - 40, draw))
        for ligne in plignes:
            if rtl:
                f_point.draw(img, (px, y), ligne, WHITE, anchor=ancre)
            else:
                draw.text((px, y), ligne, font=f_point, fill=WHITE)
            y += round(24 * 1.42)
        y += 12

    draw.rectangle([64, 1204, W - 64, 1205], fill=RULE)
    if rtl:
        f_source.draw(img, (W - 64, 1230), data["source"], MUTED, anchor="ra")
        draw.text((W - 64, 1272), "LET’S PLAY · ACTUS DU JOUR",
                  font=f_footer, fill=BAR, anchor="ra")
    else:
        draw.text((64, 1230), data["source"], font=f_source, fill=MUTED)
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
    parser.add_argument("--slug", choices=[s["slug"] for s in SLIDES] + ["tous"],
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
            nom = f"2026-12-05-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
