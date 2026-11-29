#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 29.11.2026.

Complète `make_social_3_actus_1129.py` (le récapitulatif) par **sept slides
1080 × 1350 (4:5)**, une par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1129.py               # les neuf
    python3 scripts/visuels/make_social_actu_slides_1129.py --lang fr     # trois
    python3 scripts/visuels/make_social_actu_slides_1129.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides_1129.py --out /tmp

Fichiers produits dans `visuels/social/` (sept actus × trois langues) :

    2026-11-29-slide-1-gaming-{fr,en,ar}.png    GTA VI — ventes record
    2026-11-29-slide-2-skate-{fr,en,ar}.png     skate. — fin des saisons
    2026-11-29-slide-3-alien-{fr,en,ar}.png     Alien: Isolation 2 — Kurosaki
    2026-11-29-slide-4-silksong-{fr,en,ar}.png  Silksong — Sea of Sorrow
    2026-11-29-slide-5-aga-{fr,en,ar}.png       Algeria Game Awards 2026
    2026-11-29-slide-6-tech-{fr,en,ar}.png      Anthropic — entrée en bourse
    2026-11-29-slide-7-cinema-{fr,en,ar}.png    14TH — Ava DuVernay

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
précédés d'un **losange** (aucune numérotation) et le rappel de la source
officielle. Version arabe en RTL (texte composé via HarfBuzz, voir
`arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-11-29.js`) et de ses traductions : une image datée ne se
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
NUMBER_INK = (36, 22, 72)

EDITION = "29.11.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "gaming",
        "index": 1,
        "asset": "gaming-gta-6-cover.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "GTA VI",
                "accroche": "Les seuls chiffres officiels de GTA VI sont "
                            "ceux du communiqué de Take-Two.",
                "points": [
                    "3,79 milliards de dollars de ventes au détail le "
                    "premier jour, 32,5 millions d’exemplaires prévendus.",
                    "Depuis, 53 millions de copies en dix jours circulent : "
                    "une estimation d’Alinea Analytics, pas de Rockstar.",
                    "Aucune version PC annoncée ; Rockstar n’a rien publié "
                    "sur son newswire depuis le 23 novembre.",
                ],
                "source": "SOURCE : TAKE2GAMES.COM · COMMUNIQUÉ DU 20.11.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "GTA VI",
                "accroche": "The only official GTA VI figures are the ones "
                            "in Take-Two’s release.",
                "points": [
                    "$3.79 billion in day-one retail sales, 32.5 million "
                    "units sold before launch.",
                    "Since then, 53 million copies in ten days has been "
                    "circulating: an Alinea Analytics estimate, not Rockstar’s.",
                    "No PC version announced; Rockstar has posted nothing "
                    "on its newswire since 23 November.",
                ],
                "source": "SOURCE: TAKE2GAMES.COM · RELEASE OF 20.11.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "GTA VI",
                "accroche": "الأرقام الرسمية الوحيدة عن GTA VI هي تلك التي "
                            "وردت في بيان Take-Two.",
                "points": [
                    "3.79 مليار دولار مبيعات تجزئة في اليوم الأول، و32 "
                    "مليون نسخة مطلوبة مسبقًا.",
                    "ومنذ ذلك الحين يُتداول رقم 53 مليون نسخة في عشرة أيام: "
                    "تقدير Alinea Analytics لا روكستار.",
                    "لا إصدار للحاسوب مُعلن، وروكستار لم تنشر شيئًا منذ "
                    "23 نوفمبر.",
                ],
                "source": "المصدر: TAKE2GAMES.COM · بيان 20.11.2026",
            },
        },
    },
    {
        "slug": "skate",
        "index": 2,
        "asset": "gaming-skate-san-vansterdam.jpg",
        "focus": 0.55,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "SKATE",
                "accroche": "Full Circle ferme le chapitre des saisons et "
                            "change de méthode.",
                "points": [
                    "La saison 5 s’achève le 1er décembre 2026 : plus de "
                    "skate.Pass, de Premium Pass ni de Tix.",
                    "La 0.33.1 arrive le même jour avec le mode S.K.A.T.E. "
                    "(2 à 10 joueurs) et le chat de proximité.",
                    "Les zones restent ouvertes par Rip Chips, avec un "
                    "laissez-passer de 24 heures ; notes le 30 novembre.",
                ],
                "source": "SOURCE : EA.COM · BILLET DU 24.11.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "SKATE",
                "accroche": "Full Circle is closing the seasonal chapter and "
                            "changing method.",
                "points": [
                    "Season 5 ends on 1 December 2026: no more skate.Pass, "
                    "Premium Pass or Tix.",
                    "Update 0.33.1 lands the same day with the S.K.A.T.E. "
                    "mode (2 to 10 players) and proximity chat.",
                    "Areas stay open through Rip Chips, with a 24-hour pass; "
                    "patch notes on 30 November.",
                ],
                "source": "SOURCE: EA.COM · POST OF 24.11.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "سكيت",
                "accroche": "تُغلق Full Circle فصل المواسم وتغيّر منهجها.",
                "points": [
                    "ينتهي الموسم الخامس في 1 ديسمبر 2026: لا skate.Pass "
                    "ولا Premium Pass ولا Tix.",
                    "يصل التحديث 0.33.1 في اليوم نفسه بوضع S.K.A.T.E. "
                    "(من لاعبين إلى عشرة) والدردشة القريبة.",
                    "تبقى المناطق مفتوحة عبر Rip Chips بتصريح 24 ساعة؛ "
                    "والملاحظات في 30 نوفمبر.",
                ],
                "source": "المصدر: EA.COM · تدوينة 24.11.2026",
            },
        },
    },
    {
        "slug": "alien",
        "index": 3,
        "asset": "gaming-alien-isolation-2.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "ALIEN 2",
                "accroche": "Creative Assembly sort de ses couloirs et "
                            "détaille la pré-alpha.",
                "points": [
                    "Une planète coloniale balayée par les tempêtes et la "
                    "station Kurosaki, chez Weyland-Yutani.",
                    "Un xénomorphe plus adaptatif, que la pluie et les "
                    "éclairs aident à masquer ses déplacements.",
                    "Entretien de 17 minutes le 26 novembre ; Unreal Engine 5, "
                    "édition physique, aucune date.",
                ],
                "source": "SOURCE : SEGA.COM · ENTRETIEN DU 26.11.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "ALIEN 2",
                "accroche": "Creative Assembly steps out of its corridors and "
                            "details the pre-alpha.",
                "points": [
                    "A storm-battered colony planet and the Kurosaki station, "
                    "owned by Weyland-Yutani.",
                    "A more adaptive Xenomorph, helped by rain and lightning "
                    "to hide its movements.",
                    "17-minute interview on 26 November; Unreal Engine 5, a "
                    "physical edition, no date.",
                ],
                "source": "SOURCE: SEGA.COM · INTERVIEW OF 26.11.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "أليين 2",
                "accroche": "يخرج Creative Assembly من ممرّاته ويفصّل مرحلة "
                            "ما قبل الألفا.",
                "points": [
                    "كوكب مستعمَرات تضربه العواصف ومحطة كوروساكي التابعة "
                    "لشركة Weyland-Yutani.",
                    "زينومورف أكثر تكيّفًا، يساعده المطر والبرق على إخفاء "
                    "تحرّكاته.",
                    "مقابلة من 17 دقيقة في 26 نوفمبر؛ Unreal Engine 5 "
                    "وإصدار مادي، دون موعد.",
                ],
                "source": "المصدر: SEGA.COM · مقابلة 26.11.2026",
            },
        },
    },
    {
        "slug": "silksong",
        "index": 4,
        "asset": "gaming-sea-of-sorrow.webp",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "SILKSONG",
                "accroche": "Sea of Sorrow, la première extension de "
                            "Hollow Knight: Silksong, sort le 11 décembre.",
                "points": [
                    "Gratuite pour tous les joueurs, sur les plateformes où "
                    "le jeu est déjà disponible.",
                    "Le studio promet un voyage au-dessus et sous l’océan "
                    "oublié de Pharloom, avec de nouveaux boss.",
                    "Aucune liste de zones n’a été publiée : le billet et le "
                    "trailer officiels s’en tiennent au cadre.",
                ],
                "source": "SOURCE : TEAMCHERRY.COM.AU · BILLET DU 27.11.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "SILKSONG",
                "accroche": "Sea of Sorrow, the first Hollow Knight: Silksong "
                            "expansion, lands on 11 December.",
                "points": [
                    "Free for every player, on the platforms where the game "
                    "already runs.",
                    "The studio promises a voyage above and beneath "
                    "Pharloom’s forgotten ocean, with new bosses.",
                    "No list of areas has been published: the official post "
                    "and trailer stick to the frame.",
                ],
                "source": "SOURCE: TEAMCHERRY.COM.AU · POST OF 27.11.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "سيلكسونغ",
                "accroche": "«بحر الأحزان»، أول توسعة لهولوك نايت: سيلكسونغ، "
                            "يصدر في 11 ديسمبر.",
                "points": [
                    "مجانًا لكل اللاعبين، على المنصّات التي تعمل عليها "
                    "اللعبة أصلًا.",
                    "يَعِد الاستوديو برحلة فوق محيط فارلوم المنسي وتحته، "
                    "مع زعماء جدد.",
                    "لم تُنشر أي قائمة مناطق: التدوينة والباندب-البداية "
                    "الرسميان يلتزمان الإطار.",
                ],
                "source": "المصدر: TEAMCHERRY.COM.AU · تدوينة 27.11.2026",
            },
        },
    },
    {
        "slug": "aga",
        "index": 5,
        "asset": "gaming-aga-2026.png",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "AGA 2026",
                "accroche": "Les Algeria Game Awards ont publié leurs "
                            "nominés : le vote du public est ouvert.",
                "points": [
                    "32 catégories, dont quatre réservées à la scène "
                    "algérienne sous l’intitulé « Made in DZ ».",
                    "Cérémonie le 22 janvier 2027 au Cosmos Cinema, à Alger : "
                    "Gaming Floor à 14 h, spectacle à 19 h.",
                    "Vote modifiable jusqu’au 21 janvier, 19 h ; 35 médias "
                    "votent aux côtés du public.",
                ],
                "source": "SOURCE : ALGERIAGAMEAWARDS.COM · VOTE 2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "AGA 2026",
                "accroche": "The Algeria Game Awards have published their "
                            "nominees: public voting is open.",
                "points": [
                    "32 categories, four of them reserved for the Algerian "
                    "scene under the “Made in DZ” heading.",
                    "Ceremony on 22 January 2027 at the Cosmos Cinema in "
                    "Algiers: Gaming Floor at 2 p.m., show at 7 p.m.",
                    "Voting stays editable until 21 January, 7 p.m.; 35 media "
                    "outlets vote alongside the public.",
                ],
                "source": "SOURCE: ALGERIAGAMEAWARDS.COM · 2026 VOTE",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "AGA 2026",
                "accroche": "نشرت جوائز الألعاب الجزائرية مرشّحيها: تصويت "
                            "الجمهور مفتوح الآن.",
                "points": [
                    "32 فئة، منها أربع مخصّصة للمشهد الجزائري تحت عنوان "
                    "«Made in DZ».",
                    "الحفل في 22 جانفي 2027 بقاعة Cosmos Cinema بالعاصمة: "
                    "فضاء الألعاب 14:00 والعرض 19:00.",
                    "التصويت قابل للتعديل حتى 21 جانفي 19:00؛ و35 وسيطًا "
                    "إعلاميًا يصوّتون مع الجمهور.",
                ],
                "source": "المصدر: ALGERIAGAMEAWARDS.COM · تصويت 2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 6,
        "asset": "tech-anthropic-nasdaq.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "ANTHROPIC",
                "accroche": "L’entreprise d’IA a clôturé son introduction "
                            "en bourse le 20 novembre.",
                "points": [
                    "1 127 000 000 d’actions Class A à 83 dollars, option "
                    "des banques exercée en totalité.",
                    "Première cotation le 19 novembre sur le Nasdaq, sous le "
                    "symbole ANT.",
                    "Un communiqué financier, pas un résultat technique : les "
                    "performances des modèles ne sont pas validées ici.",
                ],
                "source": "SOURCE : ANTHROPIC.COM · COMMUNIQUÉ DU 20.11.2026",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "ANTHROPIC",
                "accroche": "The AI company closed its initial public "
                            "offering on 20 November.",
                "points": [
                    "1,127,000,000 Class A shares at $83, the banks’ option "
                    "exercised in full.",
                    "First trading on 19 November on the Nasdaq, under the "
                    "symbol ANT.",
                    "A financial release, not a technical result: the models’ "
                    "performance is not validated here.",
                ],
                "source": "SOURCE: ANTHROPIC.COM · RELEASE OF 20.11.2026",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "أنثروبيك",
                "accroche": "شركة الذكاء الاصطناعي أغلقت طرحها العام الأولي "
                            "في 20 نوفمبر.",
                "points": [
                    "1.127 مليار سهم من الفئة A بسعر 83 دولارًا، مع تنفيذ "
                    "خيار البنوك بالكامل.",
                    "أول تداول في 19 نوفمبر على ناسداك تحت رمز ANT.",
                    "بيان مالي لا نتيجة تقنية: أداء النماذج لا يُصادَق عليه "
                    "هنا.",
                ],
                "source": "المصدر: ANTHROPIC.COM · بيان 20.11.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 7,
        "asset": "cinema-14th-still.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA",
                "titre": "14TH",
                "accroche": "Ava DuVernay consacre un documentaire au "
                            "quatorzième amendement.",
                "points": [
                    "En salles aux États-Unis et au Royaume-Uni depuis le "
                    "27 novembre 2026.",
                    "Mise en ligne mondiale sur Netflix le 4 décembre, "
                    "classé R.",
                    "La disponibilité en Algérie reste à vérifier sur sa "
                    "propre page Netflix le jour dit.",
                ],
                "source": "SOURCE : NETFLIX.COM · PAGE DU FILM (2026)",
            },
            "en": {
                "rubrique": "CINEMA",
                "titre": "14TH",
                "accroche": "Ava DuVernay devotes a documentary to the "
                            "fourteenth amendment.",
                "points": [
                    "In US and UK cinemas since 27 November 2026.",
                    "Worldwide on Netflix from 4 December, rated R.",
                    "Availability in Algeria still has to be checked on your "
                    "own Netflix page on the day.",
                ],
                "source": "SOURCE: NETFLIX.COM · TITLE PAGE (2026)",
            },
            "ar": {
                "rubrique": "سينما",
                "titre": "14TH",
                "accroche": "أفا دوفيرني تخصّص وثائقيًا للتعديل الرابع عشر.",
                "points": [
                    "في صالات الولايات المتحدة والمملكة المتحدة منذ "
                    "27 نوفمبر 2026.",
                    "إطلاق عالمي على نتفليكس في 4 ديسمبر، بتصنيف R.",
                    "التوفّر في الجزائر يبقى بحاجة إلى تحقّق على صفحتك في "
                    "نتفليكس يوم الإطلاق.",
                ],
                "source": "المصدر: NETFLIX.COM · صفحة الفيلم (2026)",
            },
        },
    },
]


LANG_NAMES = {"fr": "fr", "en": "en", "ar": "ar"}


# --------------------------------------------------------------------------
# Outils de dessin
# --------------------------------------------------------------------------
# --------------------------------------------------------------------------
# Fond : hachures diagonales discrètes
# --------------------------------------------------------------------------
def fond(graine: int = 0) -> Image.Image:
    """Fond violet de la charte, hachuré de fines diagonales à 45°.

    Deux trames de traits inclinés, très peu contrastées par rapport au violet
    `#4F3494`, donnent de la matière au fond sans jamais gêner la lecture :
    une trame principale (trait de 3 px tous les 44 px) et une trame plus
    espacée, à peine plus claire, pour éviter l’effet « papier peint ».
    `graine` décale les hachures d’un visuel à l’autre.
    """
    img = Image.new("RGB", (W, H), INK)
    motif = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(motif)
    # Une seule direction : bas-gauche → haut-droite, comme la barre jaune.
    decalage = (graine % 5) * 9
    teinte = (88, 62, 160)          # violet un peu plus clair, à peine visible
    for x in range(-H + decalage, W + H, 44):
        d.line([(x, H), (x + H, 0)], fill=teinte, width=3)
    # Trame large : un trait plus net tous les cinq traits, léger rythme.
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
    if asset.endswith("tech-neuralink-n1.jpg"):
        # Détouré sur blanc : négatif pour rester sur fond sombre.
        src = Image.eval(src, lambda v: 255 - v)
    tile = recadre(src, box, focus, zoom=1.0)
    # Assombri, puis fondu vers le violet en bas : le texte respire.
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


def rendre(slide: dict, lang: str) -> Image.Image:
    data = slide["langues"][lang]
    rtl = lang == "ar"

    # Polices.
    if rtl:
        f_rubrique = ArabicText(FONTS / "Tajawal-Bold.ttf", 26)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 74)
        f_accroche = ArabicText(FONTS / "Tajawal-Bold.ttf", 34)
        f_point = ArabicText(FONTS / "Tajawal-Regular.ttf", 29)
        f_source = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
        f_pied = latin("Inter-700.ttf", 22)
    else:
        f_rubrique = latin("Inter-700.ttf", 26)
        f_titre = latin("Anton.ttf", 82)
        f_accroche = latin("Inter-600.ttf", 32)
        f_point = latin("Inter-400.ttf", 27)
        f_source = latin("Inter-600.ttf", 20)
        f_pied = latin("Inter-700.ttf", 22)
    f_date = latin("Anton.ttf", 44)

    img = fond(slide["index"])

    # 1. Bande illustrée du haut.
    tile = bandeau(slide["asset"], (W, PHOTO_H), slide["focus"])
    if tile is not None:
        img.paste(tile, (0, PHOTO_TOP))

    draw = ImageDraw.Draw(img)

    # Barre d'accent : à gauche, ou à droite en arabe.
    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

    # Bandeau supérieur : logo + date.
    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 150
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 64 - logo_w if rtl else 64, 40), logo)
    if rtl:
        draw.text((64, 62), EDITION, font=f_date, fill=BAR, anchor="la")
    else:
        draw.text((W - 64, 62), EDITION, font=f_date, fill=BAR, anchor="ra")

    # 2. Rubrique + titre, sur le bas de la bande illustrée.
    texte_x = W - 64 if rtl else 64
    ancre = "ra" if rtl else "la"

    if rtl:
        f_rubrique.draw(img, (texte_x, PHOTO_TOP + PHOTO_H - 166), data["rubrique"],
                        MUTED, anchor=ancre)
        # Titre purement latin (« AGA 2026 », « 14TH ») : composé en Anton,
        # jamais par le moteur bidi arabe, qui inverserait « AGA 2026 ».
        if re.search(r"[\u0600-\u06FF]", data["titre"]):
            f_titre.draw(img, (texte_x, PHOTO_TOP + PHOTO_H - 132), data["titre"],
                         TITLE, anchor=ancre)
        else:
            draw.text((texte_x, PHOTO_TOP + PHOTO_H - 132), data["titre"],
                      font=latin("Anton.ttf", 82), fill=TITLE, anchor=ancre)
    else:
        draw.text((texte_x, PHOTO_TOP + PHOTO_H - 168), data["rubrique"],
                  font=f_rubrique, fill=MUTED)
        draw.text((texte_x, PHOTO_TOP + PHOTO_H - 132), data["titre"],
                  font=f_titre, fill=TITLE)

    # 3. Accroche.
    y = PHOTO_TOP + PHOTO_H + 44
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
    y += 34
    for point in data["points"]:
        # Losange : deux triangles qui se rejoignent, en jaune.
        cx = W - 68 if rtl else 68
        cy = y + 26
        r = 15
        draw.polygon(
            [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR
        )
        # Petit creux intérieur : le losange se lit comme une puce, pas comme
        # une forme pleine.
        draw.polygon(
            [(cx, cy - 5), (cx + 5, cy), (cx, cy + 5), (cx - 5, cy)], fill=INK
        )

        # Texte.
        if rtl:
            px = W - 116
            for ligne in f_point.wrap(point, px - 48):
                f_point.draw(img, (px, y + 6), ligne, WHITE, anchor="ra")
                y += 42
        else:
            px = 116
            for ligne in wrap_latin(point, f_point, W - px - 64, draw):
                draw.text((px, y + 6), ligne, font=f_point, fill=WHITE)
                y += 40
        y += 28

    # 5. Pied : source, puis rappel du site.
    draw.rectangle([64, 1204, W - 64, 1205], fill=RULE)
    if rtl:
        f_source.draw(img, (W - 64, 1230), data["source"], MUTED, anchor="ra")
        # Signature latine : dessinée par PIL, un moteur bidi la retournerait.
        draw.text((W - 64, 1272), "LET'S PLAY", font=f_pied, fill=BAR, anchor="ra")
    else:
        draw.text((64, 1232), data["source"], font=f_source, fill=MUTED)
        draw.text((64, 1272), "LET’S PLAY · ACTUS DU JOUR", font=f_pied, fill=BAR)

    return img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes", help="langue (défaut : les trois)")
    parser.add_argument("--slug",
                        choices=["gaming", "skate", "alien", "silksong", "aga",
                                 "tech", "cinema", "tous"],
                        default="tous", help="actu (défaut : les sept)")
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
            nom = f"2026-11-29-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
