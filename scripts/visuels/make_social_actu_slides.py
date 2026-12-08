#!/usr/bin/env python3
"""Quatre slides « une actu, une image » — édition du 08.12.2026.

Complète `make_social_3_actus.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides.py               # les douze
    python3 scripts/visuels/make_social_actu_slides.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-08-slide-1-gaming-{fr,en,ar}.png     Dragonwilds · Luminance
    2026-12-08-slide-2-gaming-{fr,en,ar}.png     Minecraft · Deep Freeze
    2026-12-08-slide-3-cinema-{fr,en,ar}.png     Only Murders in London
    2026-12-08-slide-4-tech-{fr,en,ar}.png       Interoperable Context

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
numérotés et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-08.js`)
et de ses traductions : une image datée ne se régénère pas depuis le site.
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
INK = (79, 52, 148)         # #4F3494 — violet Let's Play
BAR = (247, 217, 0)         # #f7d900 — jaune
TITLE = (231, 253, 82)      # #e7fd52 — vert acide
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)     # lilas — texte secondaire
RULE = (140, 118, 208)
NUMBER_INK = (36, 22, 72)

EDITION = "08.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "gaming",
        "index": 1,
        "asset": "gaming-dragonwilds-luminance.jpg",
        "focus": 0.42,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "DRAGONWILDS",
                "accroche": "Luminance, la mise à jour gratuite de RuneScape: "
                            "Dragonwilds, arrive aujourd’hui.",
                "points": [
                    "Zone boisée de Disgleiried, au-delà des marais de "
                    "Brynmoor, et Elven Outpost pour les elfes en fuite.",
                    "La Lyre résonne avec les cercles de fées et les "
                    "songstones, qui paient en cristaux harmonisés.",
                    "Nouvelle compétence Prayer : pouvoirs divins temporaires "
                    "payés en points, rechargés aux autels.",
                ],
                "source": "SOURCE : DRAGONWILDS.RUNESCAPE.COM · 03.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "DRAGONWILDS",
                "accroche": "Luminance, the free RuneScape: Dragonwilds "
                            "update, lands today.",
                "points": [
                    "The wooded region of Disgleiried, beyond the Brynmoor "
                    "swamps, and the Elven Outpost for refugee elves.",
                    "The Lyre resonates with fairy rings and songstones, "
                    "which pay out in harmonised crystals.",
                    "A new Prayer skill: temporary divine powers paid for in "
                    "points, refilled at altars.",
                ],
                "source": "SOURCE: DRAGONWILDS.RUNESCAPE.COM · 3 DEC 2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "دراغون ويلدز",
                "accroche": "تحديث Luminance المجاني لـ RuneScape: Dragonwilds "
                            "يصل اليوم.",
                "points": [
                    "منطقة Disgleiried الحرجية وراء مستنقعات Brynmoor، "
                    "مع Elven Outpost للآلاف الهاربين.",
                    "القيثارة تتناغم مع حلقات الجنّيات؛ أما songstones فتدفع "
                    "ببلّورات متناغمة.",
                    "مهارة Prayer جديدة: قوى إلهية مؤقتة تُدفع بالنقاط وتُستعاد "
                    "عند المذابح.",
                ],
                "source": "المصدر: DRAGONWILDS.RUNESCAPE.COM · 03.12.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "gaming-minecraft-deep-freeze.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "MINECRAFT",
                "accroche": "The Deep Freeze débarque aujourd’hui dans "
                            "Minecraft.",
                "points": [
                    "Nouveau biome de grottes de glace, avec ses stalactites "
                    "et ses cristaux.",
                    "Le frostbite, zombie glacé, attaque à distance avec des "
                    "boules de glace — et ses bébés existent aussi.",
                    "La glace fragile craquelle si l’on s’y attarde ; deux jeux "
                    "de briques et un disque de Hyper Potions.",
                ],
                "source": "SOURCE : MINECRAFT.NET · 04.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "MINECRAFT",
                "accroche": "The Deep Freeze lands in Minecraft today.",
                "points": [
                    "A new ice cave biome, with its icicles and crystals.",
                    "The frostbite, a frozen zombie, attacks at range with ice "
                    "balls — and the babies exist too.",
                    "Brittle ice cracks if you linger; two brick sets and a "
                    "Hyper Potions disc.",
                ],
                "source": "SOURCE: MINECRAFT.NET · 4 DEC 2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "ماينكرافت",
                "accroche": "تحديث The Deep Freeze يصل اليوم إلى Minecraft.",
                "points": [
                    "بيئة كهوف جليدية جديدة، بنوازلها البلّورية وبلّوراتها.",
                    "الـ frostbite، زومبي متجمّد، يهجم عن بُعد بكرات جليد — "
                    "وصغاره موجودون أيضًا.",
                    "الجليد الهشّ يتشقّق إن تأخّرت عليه؛ وطقما طوب وأسطوانة "
                    "من Hyper Potions.",
                ],
                "source": "المصدر: MINECRAFT.NET · 04.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 3,
        "asset": "cinema-only-murders-london.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA",
                "titre": "ONLY MURDERS",
                "accroche": "« Only Murders in London » ouvre la saison 6 ce "
                            "8 décembre.",
                "points": [
                    "Deux épisodes d’entrée, puis un chaque mardi, jusqu’au "
                    "final du 26 janvier 2027.",
                    "Cinda Canning meurt devant l’Arconia et envoie le trio "
                    "à Londres.",
                    "Tina Fey, Olivia Colman, Meryl Streep, David Tennant et "
                    "Martin Freeman parmi les invités.",
                ],
                "source": "SOURCE : PRESS.DISNEY.CO.UK · 17.11.2026",
            },
            "en": {
                "rubrique": "CINEMA",
                "titre": "ONLY MURDERS",
                "accroche": "“Only Murders in London” opens season 6 this "
                            "8 December.",
                "points": [
                    "Two episodes up front, then one every Tuesday, until the "
                    "26 January 2027 finale.",
                    "Cinda Canning dies in front of the Arconia and sends the "
                    "trio to London.",
                    "Tina Fey, Olivia Colman, Meryl Streep, David Tennant and "
                    "Martin Freeman among the guests.",
                ],
                "source": "SOURCE: PRESS.DISNEY.CO.UK · 17 NOV 2026",
            },
            "ar": {
                "rubrique": "سينما",
                "titre": "أونلي موردرز",
                "accroche": "«Only Murders in London» يفتتح الموسم السادس في "
                            "8 ديسمبر.",
                "points": [
                    "حلقتان في البداية، ثم حلقة كل ثلاثاء، حتى خاتمة 26 "
                    "يناير 2027.",
                    "Cinda Canning تموت أمام الأركونيا وترسل الثلاثي إلى لندن.",
                    "ضيوف الموسم: Tina Fey · Olivia Colman · Meryl Streep · "
                    "David Tennant · Martin Freeman.",
                ],
                "source": "المصدر: PRESS.DISNEY.CO.UK · 17.11.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 4,
        "asset": "tech-contexte-interoperable.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "INTEROPÉRABLE",
                "accroche": "Notion, OpenAI, Microsoft et NVIDIA veulent faire "
                            "circuler le contexte des agents.",
                "points": [
                    "Une lettre publique publiée le 7 décembre : bases de "
                    "connaissances, compétences et documents doivent suivre.",
                    "Quatre standards cités : MCP, AGENTS.md, Agent Skills et "
                    "Agent Plugins.",
                    "Ni calendrier ni gouvernance — et Anthropic comme Google "
                    "ne figurent pas parmi les signataires.",
                ],
                "source": "SOURCE : INTEROPERABLE-CONTEXT.ORG · 07.12.2026",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "INTEROPERABLE",
                "accroche": "Notion, OpenAI, Microsoft and NVIDIA want agent "
                            "context to travel.",
                "points": [
                    "A public letter published on 7 December: knowledge bases, "
                    "skills and documents should follow the user.",
                    "Four standards named: MCP, AGENTS.md, Agent Skills and "
                    "Agent Plugins.",
                    "No schedule and no governance — and neither Anthropic nor "
                    "Google signed.",
                ],
                "source": "SOURCE: INTEROPERABLE-CONTEXT.ORG · 7 DEC 2026",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "التشغيل البيني",
                "accroche": "أربع شركات تريد نقل سياق الوكلاء: Notion · OpenAI · "
                            "Microsoft · NVIDIA.",
                "points": [
                    "رسالة علنية في 7 ديسمبر: قواعد المعرفة والمهارات "
                    "والمستندات يجب أن ترافق المستخدم.",
                    "أربعة معايير مذكورة: MCP · AGENTS.md · Agent Skills · "
                    "Agent Plugins.",
                    "لا جدول زمني ولا حوكمة، ولم توقّع Anthropic ولا Google.",
                ],
                "source": "المصدر: INTEROPERABLE-CONTEXT.ORG · 07.12.2026",
            },
        },
    },
]


LANG_NAMES = {"fr": "fr", "en": "en", "ar": "ar"}


# --------------------------------------------------------------------------
# Outils de dessin
# --------------------------------------------------------------------------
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

    img = Image.new("RGB", (W, H), INK)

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
        f_titre.draw(img, (texte_x, PHOTO_TOP + PHOTO_H - 132), data["titre"],
                     TITLE, anchor=ancre)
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
    parser.add_argument("--slug", choices=["gaming", "gaming2", "tech", "cinema", "tous"],
                        default="tous", help="actu (défaut : les trois)")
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
            nom = f"2026-12-08-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
