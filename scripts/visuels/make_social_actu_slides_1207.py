#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 07.12.2026.

Complète `make_social_3_actus_1207.py` (le récapitulatif) par **trois slides
1080 × 1350 (4:5)**, un par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1207.py               # les neuf
    python3 scripts/visuels/make_social_actu_slides_1207.py --lang fr     # trois
    python3 scripts/visuels/make_social_actu_slides_1207.py --slug coral  # une actu
    python3 scripts/visuels/make_social_actu_slides_1207.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-07-slide-1-coral-{fr,en,ar}.png     Coral Island — Switch 2 + 1.4
    2026-12-07-slide-2-darktide-{fr,en,ar}.png  Darktide — Sisters Novitiate
    2026-12-07-slide-3-spider-{fr,en,ar}.png    Spider-Verse 3 — bande-annonce

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée,
assombrie vers le bas), puis le titre, l'accroche, trois points clés précédés
d'un **losange** (aucune numérotation) et le rappel de la source officielle.
Version arabe en RTL (texte composé via HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-07.js`) et de ses traductions : une image datée ne se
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

EDITION = "07.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "coral",
        "index": 1,
        "asset": "gaming-coral-island.jpg",
        "focus": 0.5,
        "langues": {
            "fr": {
                "rubrique": "GAMING · STAIRWAY GAMES",
                "titre": "CORAL ISLAND",
                "accroche": "Coral Island arrive enfin sur Nintendo Switch 2 le 7 décembre, "
                            "avec la mise à jour 1.4 « Kids Grow Up » incluse.",
                "points": [
                    "29,99 $ sur l’eShop américain ; aucune version Switch première du "
                    "nom n’est proposée.",
                    "40 images par seconde en portable, 60 docké — mais 30 pour l’hôte "
                    "d’une partie multijoueur.",
                    "La mise à jour est gratuite le même jour sur Steam, PS5 et Xbox "
                    "Series X|S, avec cross-play à quatre.",
                ],
                "source": "SOURCE : BLOG.STAIRWAYGAMES.COM · 07.12.2026",
            },
            "en": {
                "rubrique": "GAMING · STAIRWAY GAMES",
                "titre": "CORAL ISLAND",
                "accroche": "Coral Island finally arrives on Nintendo Switch 2 on "
                            "7 December, with update 1.4 “Kids Grow Up” included.",
                "points": [
                    "$29.99 on the US eShop; no original Switch version is offered.",
                    "40 frames per second handheld, 60 docked — but 30 for the host of "
                    "a multiplayer session.",
                    "The update is free the same day on Steam, PS5 and Xbox Series X|S, "
                    "with four-player cross-play.",
                ],
                "source": "SOURCE: BLOG.STAIRWAYGAMES.COM · 07.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · STAIRWAY GAMES",
                "titre": "CORAL ISLAND",
                "accroche": "تصل Coral Island أخيرًا إلى Nintendo Switch 2 في 7 ديسمبر، "
                            "مع تضمين تحديث 1.4 «Kids Grow Up».",
                "points": [
                    "بسعر 29,99 دولارًا في متجر eShop الأميركي؛ ولا توجد نسخة لجهاز "
                    "Switch الأول.",
                    "40 إطارًا في الثانية محمولًا و60 عند التوصيل، لكن 30 لمضيف اللعب "
                    "الجماعي.",
                    "التحديث مجاني في اليوم نفسه على Steam وPS5 وXbox Series X|S، مع "
                    "لعب مشترك لأربعة.",
                ],
                "source": "المصدر: BLOG.STAIRWAYGAMES.COM · 07.12.2026",
            },
        },
    },
    {
        "slug": "darktide",
        "index": 2,
        "asset": "gaming-darktide-sisters.jpg",
        "focus": 0.5,
        "langues": {
            "fr": {
                "rubrique": "GAMING · FATSHARK",
                "titre": "DARKTIDE",
                "accroche": "Les Sisters Novitiate, quatrième classe payante de Darktide, "
                            "sortent ce 7 décembre à 11,99 $.",
                "points": [
                    "Six Actes de foi remplacent blitz et capacité de combat ; deux "
                    "seulement s’équipent à la fois.",
                    "Une réserve de Foi s’alimente en combat par des Doctrines et des "
                    "Pledges de l’arbre de talents.",
                    "La mise à jour gratuite ajoute le Meltagun, partagé avec la classe "
                    "Veteran.",
                ],
                "source": "SOURCE : FATSHARK.SE · 07.12.2026",
            },
            "en": {
                "rubrique": "GAMING · FATSHARK",
                "titre": "DARKTIDE",
                "accroche": "The Sisters Novitiate, Darktide’s fourth paid class, launch "
                            "this 7 December at $11.99.",
                "points": [
                    "Six Acts of Faith replace the blitz and combat ability; only two "
                    "can be equipped at once.",
                    "A Faith reserve fills in combat through Doctrines and Pledges in "
                    "the talent tree.",
                    "The free update adds the Meltagun, shared with the Veteran class.",
                ],
                "source": "SOURCE: FATSHARK.SE · 07.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · FATSHARK",
                "titre": "DARKTIDE",
                "accroche": "يصل Sisters Novitiate، الصف الرابع المدفوع في Darktide، في "
                            "7 ديسمبر بسعر 11,99 دولارًا.",
                "points": [
                    "ستة أعمال إيمان تحلّ محل الانقضاض وقدرة القتال؛ ولا يُجهَّز منها "
                    "سوى اثنان.",
                    "يمتلئ رصيد الإيمان في القتال عبر Doctrines و Pledges في شجرة "
                    "المواهب.",
                    "التحديث المجاني يضيف سلاح Meltagun، مشتركًا مع صف Veteran.",
                ],
                "source": "المصدر: FATSHARK.SE · 07.12.2026",
            },
        },
    },
    {
        "slug": "spider",
        "index": 3,
        "asset": "cinema-spider-verse-trailer.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA · SONY PICTURES ANIMATION",
                "titre": "SPIDER-VERSE 3",
                "accroche": "Sony met en ligne la bande-annonce officielle de Beyond the "
                            "Spider-Verse ce 7 décembre.",
                "points": [
                    "Trois minutes et deux secondes, après un teaser de 27 secondes "
                    "le 4 décembre.",
                    "Miles affronte le Prowler de la Terre-42 et la Spider Society de "
                    "Miguel O’Hara.",
                    "Sortie le 18 juin 2027 ; le studio le présente comme le premier "
                    "film d’animation tourné pour l’IMAX.",
                ],
                "source": "SOURCE : SONY PICTURES ENTERTAINMENT · 07.12.2026",
            },
            "en": {
                "rubrique": "CINEMA · SONY PICTURES ANIMATION",
                "titre": "SPIDER-VERSE 3",
                "accroche": "Sony posts the official Beyond the Spider-Verse trailer "
                            "this 7 December.",
                "points": [
                    "Three minutes and two seconds, after a 27-second teaser on "
                    "4 December.",
                    "Miles faces the Prowler of Earth-42 and Miguel O’Hara’s Spider "
                    "Society.",
                    "Out on 18 June 2027; the studio bills it as the first animated "
                    "movie filmed for IMAX.",
                ],
                "source": "SOURCE: SONY PICTURES ENTERTAINMENT · 07.12.2026",
            },
            "ar": {
                "rubrique": "سينما · SONY PICTURES ANIMATION",
                "titre": "SPIDER-VERSE 3",
                "accroche": "تنشر Sony الإعلان الرسمي لـ Beyond the Spider-Verse في "
                            "7 ديسمبر.",
                "points": [
                    "ثلاث دقائق وثانيتان، بعد تشويق من 27 ثانية في 4 ديسمبر.",
                    "يواجه Miles الـ Prowler من الأرض-42 وجمعية Spider Society بقيادة "
                    "Miguel O’Hara.",
                    "يصدر في 18 يونيو 2027؛ ويقدّمه الاستوديو أول فيلم تحريك يُصوّر "
                    "لـ IMAX.",
                ],
                "source": "المصدر: SONY PICTURES ENTERTAINMENT · 07.12.2026",
            },
        },
    },
]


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
            nom = f"2026-12-07-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
