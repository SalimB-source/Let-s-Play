#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 06.12.2026.

Complète `make_social_3_actus_1206.py` (le récapitulatif gaming) par **quatre
slides 1080 × 1350 (4:5)**, un par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1206.py               # les douze
    python3 scripts/visuels/make_social_actu_slides_1206.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides_1206.py --slug fortnite  # une actu
    python3 scripts/visuels/make_social_actu_slides_1206.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-06-slide-1-fortnite-{fr,en,ar}.png  Fortnite Infinite — saison 1
    2026-12-06-slide-2-poe2-{fr,en,ar}.png      Path of Exile 2 — version 1.0
    2026-12-06-slide-3-pslink-{fr,en,ar}.png    PlayStation Link — accessoires
    2026-12-06-slide-4-spider-{fr,en,ar}.png    Spider-Verse 3 — teaser

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée,
assombrie vers le bas), puis le titre, l'accroche, trois points clés précédés
d'un **losange** (aucune numérotation) et le rappel de la source officielle.
Version arabe en RTL (texte composé via HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-06.js`) et de ses traductions : une image datée ne se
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

EDITION = "06.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "fortnite",
        "index": 1,
        "asset": "gaming-fortnite-infinite.jpg",
        "focus": 0.42,
        "langues": {
            "fr": {
                "rubrique": "GAMING · EPIC GAMES",
                "titre": "FORTNITE INFINITE",
                "accroche": "Fortnite a changé sa règle le 5 décembre : gagner un Battle Royale "
                            "ne termine plus la partie, il ouvre une « série ».",
                "points": [
                    "Le vainqueur revient dans une autre partie avec son équipement, et son "
                    "arrivée rend les armes Infinite Rarity accessibles à tous.",
                    "La nouvelle carte s’appelle Barrier Bay ; un mode Battle Royale à la "
                    "première personne arrive en Zero Build temporaire.",
                    "Mjolnir reste verrouillé jusqu’à ce qu’un joueur, quelque part, atteigne "
                    "une série de 22 victoires.",
                ],
                "source": "SOURCE : FORTNITE.COM · 05.12.2026",
            },
            "en": {
                "rubrique": "GAMING · EPIC GAMES",
                "titre": "FORTNITE INFINITE",
                "accroche": "Fortnite changed its rule on 5 December: winning a Battle Royale "
                            "no longer ends the match, it opens a “run”.",
                "points": [
                    "The winner comes back into another match with their loadout, and their "
                    "arrival makes Infinite Rarity weapons available to everyone.",
                    "The new map is called Barrier Bay; a first-person Battle Royale mode "
                    "arrives as a temporary Zero Build mode.",
                    "Mjolnir stays locked until a player, somewhere, reaches a 22-win run.",
                ],
                "source": "SOURCE: FORTNITE.COM · 05.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · EPIC GAMES",
                "titre": "FORTNITE INFINITE",
                "accroche": "غيّرت Fortnite قاعدتها في 5 ديسمبر: الفوز بمباراة Battle Royale "
                            "لم يعد ينهي الجولة، بل يفتح «جولة متواصلة».",
                "points": [
                    "يعود الفائز إلى مباراة أخرى بعدّته، ووصوله يجعل أسلحة Infinite Rarity "
                    "في متناول الجميع.",
                    "الخريطة الجديدة تسمّى Barrier Bay، ويصل نمط Battle Royale بمنظور الشخص "
                    "الأول بشكل Zero Build مؤقت.",
                    "يبقى Mjolnir مقفلًا حتى يبلغ لاعب، في أي مكان، جولة من 22 فوزًا.",
                ],
                "source": "المصدر: FORTNITE.COM · 05.12.2026",
            },
        },
    },
    {
        "slug": "poe2",
        "index": 2,
        "asset": "gaming-path-of-exile-2.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING · GRINDING GEAR GAMES",
                "titre": "PATH OF EXILE 2",
                "accroche": "Path of Exile 2 quitte l’accès anticipé le 11 décembre et devient "
                            "gratuit : deux actes, deux classes et une ligue de sièges.",
                "points": [
                    "Les actes 5 et 6 ferment la campagne, avec 24 zones et un retour à "
                    "Oriath dévastée.",
                    "Dix-huit boss uniques inédits et deux classes, Shadow et Duelist, "
                    "arrivent chacune avec deux ascendances.",
                    "La ligue Conquerors of Wraeclast fait recruter une armée pour assiéger "
                    "plus de cent châteaux.",
                ],
                "source": "SOURCE : PATHOFEXILE2.COM · 11.12.2026",
            },
            "en": {
                "rubrique": "GAMING · GRINDING GEAR GAMES",
                "titre": "PATH OF EXILE 2",
                "accroche": "Path of Exile 2 leaves early access on 11 December and becomes "
                            "free: two acts, two classes and a league of sieges.",
                "points": [
                    "Acts 5 and 6 close the campaign, with 24 areas and a return to a "
                    "ravaged Oriath.",
                    "Eighteen new unique bosses and two classes, Shadow and Duelist, each "
                    "arriving with two Ascendancies.",
                    "The Conquerors of Wraeclast league has you recruit an army to besiege "
                    "more than a hundred castles.",
                ],
                "source": "SOURCE: PATHOFEXILE2.COM · 11.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · GRINDING GEAR GAMES",
                "titre": "PATH OF EXILE 2",
                "accroche": "يخرج Path of Exile 2 من الوصول المبكر في 11 ديسمبر ويصبح مجانيًا: "
                            "فصلان، وطبقان، وليغ حصارات.",
                "points": [
                    "يُغلق الفصلان الخامس والسادس الحملة، بـ24 منطقة وعودة إلى Oriath "
                    "المدمّرة.",
                    "ثمانية عشر زعيمًا فريدًا جديدًا، وطبقا Shadow و Duelist، ولكل منهما "
                    "فئتا Ascendancy.",
                    "ليغ Conquerors of Wraeclast تُجنّد فيها جيشًا لمحاصرة أكثر من مئة "
                    "قلعة.",
                ],
                "source": "المصدر: PATHOFEXILE2.COM · 11.12.2026",
            },
        },
    },
    {
        "slug": "pslink",
        "index": 3,
        "asset": "gaming-playstation-link.jpg",
        "focus": 0.5,
        "langues": {
            "fr": {
                "rubrique": "GAMING · SONY INTERACTIVE",
                "titre": "PLAYSTATION LINK",
                "accroche": "Sony ouvre PlayStation Link à six partenaires : Audeze, Backbone, "
                            "JBL, Nacon, Razer et Turtle Beach.",
                "points": [
                    "Premier appareil licencié : la manette Backbone Neo – PlayStation "
                    "Edition, à 99,99 $, expédiée dès le 3 décembre.",
                    "Le lien transporte aussi les commandes, avec une latence faible, sur "
                    "PS5, PC et Mac via l’adaptateur USB.",
                    "Les cinq autres appareils annoncés n’ont ni nom, ni prix, ni date.",
                ],
                "source": "SOURCE : BLOG.PLAYSTATION.COM · 03.12.2026",
            },
            "en": {
                "rubrique": "GAMING · SONY INTERACTIVE",
                "titre": "PLAYSTATION LINK",
                "accroche": "Sony is opening PlayStation Link to six partners: Audeze, "
                            "Backbone, JBL, Nacon, Razer and Turtle Beach.",
                "points": [
                    "First licensed device: the Backbone Neo – PlayStation Edition phone "
                    "controller, at $99.99, shipping from 3 December.",
                    "The link also carries input, with low latency, on PS5, PC and Mac "
                    "through the USB adapter.",
                    "The five other announced devices have no name, no price and no date.",
                ],
                "source": "SOURCE: BLOG.PLAYSTATION.COM · 03.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب · SONY INTERACTIVE",
                "titre": "PLAYSTATION LINK",
                "accroche": "تفتح Sony تقنية PlayStation Link على ستة شركاء: Audeze و Backbone "
                            "و JBL و Nacon و Razer و Turtle Beach.",
                "points": [
                    "أول جهاز مرخّص: ذراع التحكّم Backbone Neo – PlayStation Edition بسعر "
                    "99,99 دولارًا، تُشحن بدءًا من 3 ديسمبر.",
                    "ينقل الربط إدخالات التحكّم أيضًا بزمن تأخير منخفض، على PS5 وPC وMac "
                    "عبر محوّل USB.",
                    "الأجهزة الخمسة الأخرى المعلنة بلا اسم ولا سعر ولا تاريخ.",
                ],
                "source": "المصدر: BLOG.PLAYSTATION.COM · 03.12.2026",
            },
        },
    },
    {
        "slug": "spider",
        "index": 4,
        "asset": "cinema-spider-verse-3.jpg",
        "focus": 0.4,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA · SONY PICTURES",
                "titre": "SPIDER-VERSE 3",
                "accroche": "Le premier teaser de Beyond the Spider-Verse a été dévoilé le "
                            "4 décembre : Miles affronte le Prowler, une version de lui-même.",
                "points": [
                    "Le film sort le 18 juin 2027 et sera le premier long métrage "
                    "d’animation tourné pour l’IMAX.",
                    "Bob Persichetti et Justin K. Thompson réalisent ; Phil Lord, "
                    "Christopher Miller et David Callaham écrivent.",
                    "Le teaser a été montré en salle avant Brand New Day, sorti le "
                    "4 décembre aux États-Unis.",
                ],
                "source": "SOURCE : MARVEL.COM · 04.12.2026",
            },
            "en": {
                "rubrique": "CINEMA · SONY PICTURES",
                "titre": "SPIDER-VERSE 3",
                "accroche": "The first Beyond the Spider-Verse teaser was unveiled on "
                            "4 December: Miles faces the Prowler, a version of himself.",
                "points": [
                    "The film opens on 18 June 2027 and will be the first animated feature "
                    "shot for IMAX.",
                    "Bob Persichetti and Justin K. Thompson direct; Phil Lord, Christopher "
                    "Miller and David Callaham write.",
                    "The teaser ran in cinemas before Brand New Day, released on 4 December "
                    "in the United States.",
                ],
                "source": "SOURCE: MARVEL.COM · 04.12.2026",
            },
            "ar": {
                "rubrique": "سينما · SONY PICTURES",
                "titre": "SPIDER-VERSE 3",
                "accroche": "كُشف أول إعلان تشويقي لـ Beyond the Spider-Verse في 4 ديسمبر: "
                            "يواجه Miles الـ Prowler، نسخة منه.",
                "points": [
                    "يعرض الفيلم في 18 يونيو 2027، وسيكون أول فيلم رسوم متحركة يُصوَّر "
                    "لـ IMAX.",
                    "الإخراج لـ Bob Persichetti و Justin K. Thompson، والسيناريو لـ Phil Lord "
                    "و Christopher Miller و David Callaham.",
                    "عُرض الإعلان في الصالات قبل Brand New Day، الذي صدر في 4 ديسمبر في "
                    "الولايات المتحدة.",
                ],
                "source": "المصدر: MARVEL.COM · 04.12.2026",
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
            nom = f"2026-12-06-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
