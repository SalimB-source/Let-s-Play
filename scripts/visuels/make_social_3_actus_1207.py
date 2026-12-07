#!/usr/bin/env python3
"""Récapitulatif social multilingue — les actus du 07.12.2026.

Trois versions d'une même image **1080 × 1350 (4:5, Instagram / Facebook /
LinkedIn)**, dans la charte violette de Let's Play (`#4F3494`, jaune
`#f7d900`, vert acide `#e7fd52`) :

    python3 scripts/visuels/make_social_3_actus_1207.py
    python3 scripts/visuels/make_social_3_actus_1207.py --lang fr
    python3 scripts/visuels/make_social_3_actus_1207.py --out /tmp

- `2026-12-07-trois-actus-fr.png` — français
- `2026-12-07-trois-actus-en.png` — anglais
- `2026-12-07-trois-actus-ar.png` — arabe (droite à gauche, composition
  HarfBuzz/FreeType via `arabic_text.py`)

Même gabarit que l'édition du 06.12 : trois bandeaux illustrés effacés
derrière le texte, des **losanges** comme puces, aucun rappel d'URL de site en
pied, et les seules sources officielles sous les actus. L'édition du 07.12
compte exactement trois actus — deux gaming et un volet cinéma —, qui tiennent
donc tous dans le récapitulatif ; les slides unitaires sont produites par
`make_social_actu_slides_1207.py`.

Les visuels de fond sont dans `scripts/visuels/assets/` (© Stairway Games,
© Games Workshop / Fatshark, © Sony Pictures Animation / Marvel — voir
`CREDITS.txt`). Les textes sont figés ici : une image datée ne se régénère pas
depuis les données du site.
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
INK = (79, 52, 148)         # #4F3494 — violet Let's Play (fond)
BAR = (247, 217, 0)         # #f7d900 — barre d'accent
TITLE = (231, 253, 82)      # #e7fd52 — titres
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)     # violet très clair — texte secondaire
RULE = (140, 118, 208)      # filet violet clair

EDITION = "07.12.2026"

BLOCK_TOP = 520
BLOCK_H = 212
BLOCK_GAP = 14
BLOCK_LEFT = 40
BLOCK_RIGHT = W - 40
THUMB = 208


# --------------------------------------------------------------------------
# Textes, par langue. Chaque actu : (rubrique, titre, résumé, vignette,
# cadrage vertical 0 haut → 1 bas).
# --------------------------------------------------------------------------
LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "ACTUS DU JOUR",
        "titre": ["TROIS ACTUS,", "UNE JOURNÉE."],
        "actus": [
            ("GAMING", "CORAL ISLAND",
             "La ferme arrive sur Switch 2 à 29,99 $, avec la\n"
             "mise à jour 1.4 « Kids Grow Up » le même jour\n"
             "sur Steam, PS5 et Xbox.",
             "gaming-coral-island.jpg", 0.5),
            ("GAMING", "DARKTIDE",
             "Les Sisters Novitiate, quatrième classe payante,\n"
             "débarquent à 11,99 $ avec six Actes de foi et un\n"
             "Meltagun gratuit.",
             "gaming-darktide-sisters.jpg", 0.5),
            ("CINÉMA", "SPIDER-MAN",
             "Sony met en ligne la bande-annonce de Beyond the\n"
             "Spider-Verse : trois minutes sur le choix de Miles,\n"
             "avant le 18 juin 2027.",
             "cinema-spider-verse-trailer.jpg", 0.45),
        ],
        "sources": ("SOURCES · STAIRWAYGAMES.COM · FATSHARK.SE · SONY PICTURES ENTERTAINMENT"),
    },
    "en": {
        "dir": "ltr",
        "kicker": "TODAY’S STORIES",
        "titre": ["THREE STORIES,", "ONE DAY."],
        "actus": [
            ("GAMING", "CORAL ISLAND",
             "The farm finally lands on Switch 2 at $29.99, with\n"
             "the free 1.4 “Kids Grow Up” update the same day\n"
             "on Steam, PS5 and Xbox.",
             "gaming-coral-island.jpg", 0.5),
            ("GAMING", "DARKTIDE",
             "The Sisters Novitiate, a fourth paid class, arrive\n"
             "at $11.99 with six Acts of Faith and a free\n"
             "Meltagun for everyone.",
             "gaming-darktide-sisters.jpg", 0.5),
            ("CINEMA", "SPIDER-MAN",
             "Sony posts the Beyond the Spider-Verse trailer:\n"
             "three minutes on Miles’s choice, ahead of the\n"
             "18 June 2027 release.",
             "cinema-spider-verse-trailer.jpg", 0.45),
        ],
        "sources": "SOURCES · STAIRWAYGAMES.COM · FATSHARK.SE · SONY PICTURES ENTERTAINMENT",
    },
    "ar": {
        "dir": "rtl",
        "kicker": "أخبار اليوم",
        "titre": ["ثلاثة أخبار،", "في يوم واحد."],
        "actus": [
            ("ألعاب", "CORAL ISLAND",
             "تصل المزرعة إلى Switch 2 بسعر 29,99 دولارًا، مع\n"
             "تحديث 1.4 «Kids Grow Up» في اليوم نفسه على\n"
             "Steam وPS5 وXbox.",
             "gaming-coral-island.jpg", 0.5),
            ("ألعاب", "DARKTIDE",
             "يصل Sisters Novitiate، الصف الرابع المدفوع، بسعر\n"
             "11,99 دولارًا مع ستة أعمال إيمان وسلاح Meltagun\n"
             "مجاني للجميع.",
             "gaming-darktide-sisters.jpg", 0.5),
            ("سينما", "SPIDER-MAN",
             "تنشر Sony إعلان Beyond the Spider-Verse: ثلاث\n"
             "دقائق عن خيار Miles، قبل صدور 18 يونيو 2027.",
             "cinema-spider-verse-trailer.jpg", 0.45),
        ],
        "sources": "مصادر · STAIRWAYGAMES.COM · FATSHARK.SE · SONY PICTURES ENTERTAINMENT",
    },
}


FICHIERS = {
    "fr": "2026-12-07-trois-actus-fr.png",
    "en": "2026-12-07-trois-actus-en.png",
    "ar": "2026-12-07-trois-actus-ar.png",
}


# --------------------------------------------------------------------------
# Vignettes
# --------------------------------------------------------------------------
def recadre(src: Image.Image, box: tuple[int, int], focus: float, zoom: float) -> Image.Image:
    """Recadrage « cover » à la taille voulue, en gardant `focus` en hauteur."""
    bw, bh = box
    ratio = max(bw / src.width, bh / src.height) * zoom
    taille = (max(bw, round(src.width * ratio)), max(bh, round(src.height * ratio)))
    src = src.resize(taille, Image.LANCZOS)
    gauche = (src.width - bw) // 2
    haut = round((src.height - bh) * min(1.0, max(0.0, focus)))
    return src.crop((gauche, haut, gauche + bw, haut + bh))


def vignette(nom: str, box: tuple[int, int], focus: float,
             contain: bool = False) -> Image.Image | None:
    """Bandeau illustré effacé, prêt à être posé sous le texte.

    `contain=True` pour les logos : entiers, jamais rognés.
    """
    chemin = ASSETS / nom
    if not chemin.exists():
        return None
    src = Image.open(chemin)
    if contain:
        src = src.convert("RGBA")
        bw, bh = box
        tile = Image.new("RGB", box, (62, 41, 120))
        ratio = min(bw * 0.90 / src.width, bh * 0.74 / src.height)
        taille = (max(1, round(src.width * ratio)), max(1, round(src.height * ratio)))
        logo = src.resize(taille, Image.LANCZOS)
        tile.paste(logo, ((bw - taille[0]) // 2, (bh - taille[1]) // 2), logo)
        return tile.filter(ImageFilter.GaussianBlur(0.8))
    tile = recadre(src.convert("RGB"), box, focus, zoom=1.04)
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.52)
    tile = Image.blend(tile, Image.new("RGB", tile.size, INK), 0.24)
    return tile.filter(ImageFilter.GaussianBlur(1.4))


def degrade(tile: Image.Image, fin: float = 0.46, rtl: bool = False) -> Image.Image:
    """La vignette s'efface progressivement sous le texte (gauche, ou droite en RTL)."""
    w, h = tile.size
    masque = Image.new("L", (w, 1))
    for x in range(w):
        t = (w - 1 - x) / max(1, w - 1) if rtl else x / max(1, w - 1)
        k = t / fin
        masque.putpixel((x, 0), int(255 * min(1.0, max(0.0, k)) ** 1.2))
    masque = masque.resize((w, h))
    out = Image.new("RGB", (w, h), INK)
    out.paste(tile, (0, 0), masque)
    return out


# --------------------------------------------------------------------------
# Fond : hachures diagonales discrètes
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


def pied_segments(img: Image.Image, draw: ImageDraw.ImageDraw, texte: str,
                  f_ar, f_lat, rtl: bool, y: int) -> None:
    """Pied composé segment par segment par « · », dans le bon sens.

    Un seul chemin de composition : en RTL, on part de la marge droite et on
    avance vers la gauche ; les domaines latins gardent leur sens de lecture
    (« THETALOSPRINCIPLE.COM » ne se lit jamais à l'envers).
    """
    morceaux = [m.strip() for m in texte.split("·") if m.strip()]
    sep = " · "
    x = W - 64 if rtl else 64
    for n, morceau in enumerate(morceaux):
        if rtl:
            if n:
                w_sep = f_lat.getlength(sep)
                x -= w_sep
                draw.text((x, y), sep, font=f_lat, fill=MUTED)
            if morceau.isascii():
                w = f_lat.getlength(morceau)
                x -= w
                draw.text((x, y), morceau, font=f_lat, fill=MUTED)
            else:
                w = f_ar.width(morceau)
                x -= w
                f_ar.draw(img, (x, y), morceau, MUTED, anchor="la")
        else:
            if n:
                draw.text((x, y), sep, font=f_lat, fill=MUTED)
                x += f_lat.getlength(sep)
            if morceau.isascii():
                draw.text((x, y), morceau, font=f_lat, fill=MUTED)
                x += f_lat.getlength(morceau)
            else:
                f_ar.draw(img, (x, y), morceau, MUTED, anchor="la")
                x += f_ar.width(morceau)


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 27)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 50)
        f_cat = ArabicText(FONTS / "Tajawal-Bold.ttf", 22)
        f_titre_actu = ArabicText(FONTS / "Tajawal-Black.ttf", 34)
        f_resume = ArabicText(FONTS / "Tajawal-Regular.ttf", 24)
        f_sources = ArabicText(FONTS / "Tajawal-Bold.ttf", 18)
        f_sources_lat = latin("Inter-600.ttf", 18)
    else:
        f_kicker = latin("Inter-700.ttf", 26)
        f_titre = latin("Anton.ttf", 70)
        f_cat = latin("Inter-700.ttf", 21)
        f_titre_actu = latin("Anton.ttf", 34)
        f_resume = latin("Inter-400.ttf", 23)
        f_sources = latin("Inter-600.ttf", 20)
        f_sources_lat = f_sources
    f_date = latin("Anton.ttf", 92)

    img = fond(sum(map(ord, lang)))

    # 1. Les trois bandeaux illustrés, posés avant tout le texte.
    bw = BLOCK_RIGHT - BLOCK_LEFT
    for index, actus in enumerate(data["actus"]):
        asset, focus = actus[3], actus[4]
        contain = len(actus) > 5 and bool(actus[5])
        haut = BLOCK_TOP + index * (BLOCK_H + BLOCK_GAP)
        if contain:
            # Un logo ne se lit pas sous un texte : il occupe un carré réservé
            # à gauche (à droite en RTL) du bandeau, et le texte commence après.
            carre = vignette(asset, (THUMB, BLOCK_H), focus, contain=True)
            if carre is None:
                continue
            carre = carre.filter(ImageFilter.GaussianBlur(0.6))
            masque = Image.new("L", (THUMB, BLOCK_H), 0)
            ImageDraw.Draw(masque).rounded_rectangle(
                [0, 0, THUMB - 1, BLOCK_H - 1], radius=14, fill=255
            )
            img.paste(carre, (W - 40 - THUMB if rtl else BLOCK_LEFT, haut), masque)
            continue
        tile = vignette(asset, (bw, BLOCK_H), focus)
        if tile is None:
            continue
        tile = degrade(tile, rtl=rtl)
        masque = Image.new("L", (bw, BLOCK_H), 0)
        ImageDraw.Draw(masque).rounded_rectangle(
            [0, 0, bw - 1, BLOCK_H - 1], radius=14, fill=255
        )
        img.paste(tile, (BLOCK_LEFT, haut), masque)

    draw = ImageDraw.Draw(img)

    # Barre d'accent : à gauche, ou à droite en arabe.
    draw.rectangle([W - 14 if rtl else 0, 0, W - 1 if rtl else 14, H], fill=BAR)

    # Bandeau : logo d'un côté, mention d'édition de l'autre.
    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 190
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 64 - logo_w if rtl else 64, 58), logo)

    if rtl:
        f_kicker.draw(img, (64, 74), data["kicker"], MUTED, anchor="la")
    else:
        draw.text((W - 64, 74), data["kicker"], font=f_kicker, fill=MUTED, anchor="ra")
    draw.rectangle([64, 196, W - 64, 198], fill=RULE)

    # Date et titre principal.
    if rtl:
        draw.text((W - 64, 214), EDITION, font=f_date, fill=BAR, anchor="ra")
        for n, ligne in enumerate(data["titre"]):
            f_titre.draw(img, (W - 64, 384 + n * 66), ligne,
                         WHITE if n == 0 else TITLE, anchor="ra")
    else:
        draw.text((64, 226), EDITION, font=f_date, fill=BAR)
        draw.text((64, 326), data["titre"][0], font=f_titre, fill=WHITE)
        draw.text((64, 402), data["titre"][1], font=f_titre, fill=TITLE)

    # 2. Le texte des actus par-dessus les bandeaux, une puce en losange par actu.
    for index, actus in enumerate(data["actus"]):
        category, title, summary = actus[0], actus[1], actus[2]
        y = BLOCK_TOP + index * (BLOCK_H + BLOCK_GAP)

        logo_bloc = len(actus) > 5 and bool(actus[5])
        cy = y + BLOCK_H // 2
        # Puce en losange : dans la marge, ou après le carré du logo, mais
        # toujours du côté où commence le texte.
        if rtl:
            cx = (W - (BLOCK_LEFT + THUMB + 44)) + 22 if logo_bloc else W - 98
        else:
            cx = (BLOCK_LEFT + THUMB + 44) - 22 if logo_bloc else 98
        r = 17
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR)
        draw.polygon([(cx, cy - 6), (cx + 6, cy), (cx, cy + 6), (cx - 6, cy)], fill=INK)

        texte_x = W - 152 if rtl else 152
        if len(actus) > 5 and actus[5]:
            # Bandeau du logo : le texte s'écarte du carré réservé.
            texte_x = W - (BLOCK_LEFT + THUMB + 44) if rtl else BLOCK_LEFT + THUMB + 44
        ancre = "ra" if rtl else "la"

        if rtl:
            f_cat.draw(img, (texte_x, y + 8), category, MUTED, anchor=ancre)
            categ_w = f_cat.width(category)
            titre_x = texte_x - categ_w - 12
            # Titre latin (« WOLVERINE », « TALOS 3 ») : Anton, pour ne pas
            # l'inverser en RTL.
            if re.search(r"[\u0600-\u06FF]", title):
                f_titre_actu.draw(img, (titre_x, y + 0), title, TITLE, anchor=ancre)
            else:
                draw.text((titre_x, y + 0), title, font=latin("Anton.ttf", 34),
                          fill=TITLE, anchor=ancre)
            lignes = f_resume.wrap(summary, texte_x - 214)
            for n, ligne in enumerate(lignes[:3]):
                f_resume.draw(img, (texte_x, y + 60 + n * 34), ligne, WHITE, anchor=ancre)
        else:
            draw.text((texte_x, y + 10), category, font=f_cat, fill=MUTED)
            titre_x = texte_x + draw.textlength(category, font=f_cat) + 14
            draw.text((titre_x, y + 0), title, font=f_titre_actu, fill=TITLE)
            draw.multiline_text(
                (texte_x, y + 58), summary, font=f_resume, fill=WHITE, spacing=10
            )

    # 3. Pied : rappel des seules sources officielles (pas d'URL de site).
    draw.rectangle([64, 1232, W - 64, 1233], fill=RULE)
    pied_segments(img, draw, data["sources"], f_sources, f_sources_lat, rtl, 1256)

    return img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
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
