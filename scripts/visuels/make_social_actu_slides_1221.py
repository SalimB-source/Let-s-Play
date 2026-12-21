#!/usr/bin/env python3
"""Quatre slides « une actu, une image » — édition du 21.12.2026.

Complète `make_social_3_actus_1221.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1221.py            # les douze
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1221.py --lang fr  # quatre
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1221.py --slug tech
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1221.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-21-slide-1-gaming-{fr,en,ar}.png     Wuthering Waves · version 4.0
    2026-12-21-slide-2-gaming2-{fr,en,ar}.png    Raft · The Deep
    2026-12-21-slide-3-cinema-{fr,en,ar}.png     Untold: One Giant Upset · Netflix
    2026-12-21-slide-4-tech-{fr,en,ar}.png       Anthropic · recherche pré-entraînement

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-21.js`)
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

EDITION = "21.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Outils de rendu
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



# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "gaming",
        "index": 1,
        "asset": "band-1221-wuthering.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING · WUTHERING WAVES",
                "titre": "VERSION 4.0 · 22 DÉCEMBRE",
                "accroche": "Kuro Games publie « Homebound, Into Twilight, "
                            "Scars and All » le 22 décembre.",
                "points": [
                    "Maintenance le 22 de 04:00 à 11:00 UTC+8, "
                    "compensation Astrite ×300 et Crystal Solvent ×2.",
                    "Pré-téléchargement ouvert le 20 : 56 Go sur PC, "
                    "22 Go sur mobile.",
                    "Deux résonateurs 5★, Anna et Lucielle, et le "
                    "Strider Mechsuit offert.",
                ],
                "source": "SOURCE : KURO GAMES · 18.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · WUTHERING WAVES",
                "titre": "VERSION 4.0 · 22 DECEMBER",
                "accroche": "Kuro Games releases “Homebound, Into Twilight, "
                            "Scars and All” on 22 December.",
                "points": [
                    "Maintenance on the 22nd, 04:00–11:00 UTC+8, with "
                    "Astrite ×300 and Crystal Solvent ×2.",
                    "Pre-download opened on the 20th: 56 GB on PC, "
                    "22 GB on mobile.",
                    "Two 5★ Resonators, Anna and Lucielle, plus a free "
                    "Strider Mechsuit.",
                ],
                "source": "SOURCE: KURO GAMES · 18 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · WUTHERING WAVES",
                "titre": "الإصدار 4.0 · 22 دجنبر",
                "accroche": "ينشر Kuro Games «Homebound, Into Twilight, "
                            "Scars and All» في 22 دجنبر.",
                "points": [
                    "صيانة في 22 من 04:00 إلى 11:00 UTC+8، مع تعويض "
                    "Astrite ×300 وCrystal Solvent ×2.",
                    "بدأ التحميل المسبق في 20: 56 غيغابايت على PC "
                    "و22 غيغابايت على الجوال.",
                    "مُرنّحان من الفئة 5★ هما Anna وLucielle، مع "
                    "Strider Mechsuit مجانًا.",
                ],
                "source": "المصدر: KURO GAMES · 18.12.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "band-1221-raft.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "GAMING · RAFT",
                "titre": "THE DEEP · DÉBUT 2027",
                "accroche": "Redbeet Interactive annonce la première "
                            "extension de Raft pour 2027.",
                "points": [
                    "Annonce publiée le 18 décembre sur le fil Steam de "
                    "Raft, bande-annonce à l’appui.",
                    "Une cloche de plongée, des ruines englouties et des "
                    "énigmes sous-marines.",
                    "Ni date exacte, ni prix, ni plateforme confirmés.",
                ],
                "source": "SOURCE : STEAM · 18.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · RAFT",
                "titre": "THE DEEP · EARLY 2027",
                "accroche": "Redbeet Interactive announces Raft’s first "
                            "expansion for 2027.",
                "points": [
                    "Announced on 18 December on Raft’s Steam news feed, "
                    "with a trailer.",
                    "A diving bell, sunken ruins and underwater puzzles.",
                    "No exact date, price or platform confirmed.",
                ],
                "source": "SOURCE: STEAM · 18 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · RAFT",
                "titre": "THE DEEP · 2027",
                "accroche": "يعلن Redbeet Interactive عن أول إضافة للعبة "
                            "Raft في 2027.",
                "points": [
                    "الإعلان صدر في 18 دجنبر على نشرة Steam الخاصة "
                    "باللعبة مع مقطورة.",
                    "جرس غوص وحدائق غارقة وألغاز تحت الماء.",
                    "لا تاريخ دقيق ولا سعر ولا منصة مؤكدة.",
                ],
                "source": "المصدر: STEAM · 18.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 3,
        "asset": "band-1221-untold.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA · NETFLIX",
                "titre": "ONE GIANT UPSET · 21 DÉCEMBRE",
                "accroche": "Le documentaire Untold revient sur le Super "
                            "Bowl XLII des Giants.",
                "points": [
                    "Première le 21 décembre 2026, 1 h 32, TV-MA.",
                    "Le 3 février 2008 : Giants 21, Patriots 18, à "
                    "l’University of Phoenix Stadium.",
                    "Strahan, Eli Manning, Tuck, Tyree, Coughlin et Tom "
                    "Brady aux images.",
                ],
                "source": "SOURCE : NETFLIX TUDUM · 03.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "CINEMA · NETFLIX",
                "titre": "ONE GIANT UPSET · 21 DECEMBER",
                "accroche": "The Untold documentary revisits the Giants’ "
                            "Super Bowl XLII.",
                "points": [
                    "Premiere on 21 December 2026, 1 h 32, TV-MA.",
                    "3 February 2008: Giants 21, Patriots 18, at the "
                    "University of Phoenix Stadium.",
                    "Strahan, Eli Manning, Tuck, Tyree, Coughlin and Tom "
                    "Brady on camera.",
                ],
                "source": "SOURCE: NETFLIX TUDUM · 03 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "سينما · NETFLIX",
                "titre": "ONE GIANT UPSET · 21 دجنبر",
                "accroche": "يعيد وثائقي Untold إلى الذاكرة Super Bowl "
                            "XLII للفاتيكان.",
                "points": [
                    "العرض الأول في 21 دجنبر 2026، ساعة و32 دقيقة، TV-MA.",
                    "في 3 فبراير 2008: جاينتس 21 وباتريوتس 18 في "
                    "University of Phoenix Stadium.",
                    "Strahan وEli Manning وTuck وTyree وCoughlin "
                    "وTom Brady في الصور.",
                ],
                "source": "المصدر: NETFLIX TUDUM · 03.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 4,
        "asset": "band-1221-anthropic.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "TECH · ANTHROPIC",
                "titre": "PRÉ-ENTRAÎNEMENT BLOQUÉ",
                "accroche": "À partir du prochain Opus, Claude bloque la "
                            "recherche pré-entraînement.",
                "points": [
                    "Données, tokenizers, architectures et optimiseurs "
                    "sont hors d’atteinte.",
                    "Un repli vers un modèle antérieur reste possible, en "
                    "opt-in côté API.",
                    "Le prochain run de pré-entraînement est retardé d’au "
                    "moins six semaines.",
                ],
                "source": "SOURCE : ANTHROPIC · 18.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "TECH · ANTHROPIC",
                "titre": "PRE-TRAINING BLOCKED",
                "accroche": "From the next Opus onward, Claude blocks "
                            "pre-training research.",
                "points": [
                    "Data, tokenizers, architectures and optimisers are "
                    "out of reach.",
                    "Falling back to an earlier model remains possible, "
                    "opt-in on the API.",
                    "The next pre-training run is delayed by at least six "
                    "weeks.",
                ],
                "source": "SOURCE: ANTHROPIC · 18 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "تقنية · ANTHROPIC",
                "titre": "حظر أبحاث ما قبل التدريب",
                "accroche": "ابتداءً من Opus المقبل، يمنع Claude أبحاث "
                            "ما قبل التدريب.",
                "points": [
                    "البيانات والمفكّكات والبنى والمحسّنات أصبحت خارج "
                    "المتناول.",
                    "يبقى الرجوع إلى نموذج سابق ممكنًا بطلب صريح عبر "
                    "الواجهة البرمجية.",
                    "تأخر الدورة المقبلة لما لا يقل عن ستة أسابيع.",
                ],
                "source": "المصدر: ANTHROPIC · 18.12.2026",
            },
        },
    },
]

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
        draw.text((64, 1272), data["pied"], font=f_pied, fill=BAR)

    return img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes", help="langue (défaut : les trois)")
    parser.add_argument("--slug", choices=["gaming", "gaming2", "cinema", "tech", "tous"],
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
            nom = f"2026-12-21-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
