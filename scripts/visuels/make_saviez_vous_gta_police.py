#!/usr/bin/env python3
"""« Le saviez-vous ? » — la police du logo Grand Theft Auto.

Un visuel **1080 × 1350 (4:5)** en trois langues, dans la charte violette de
Let's Play (`#4F3494`, jaune `#f7d900`, vert acide `#e7fd52`) :

    python3 scripts/visuels/make_saviez_vous_gta_police.py            # les trois
    python3 scripts/visuels/make_saviez_vous_gta_police.py --lang fr  # une seule
    python3 scripts/visuels/make_saviez_vous_gta_police.py --out /tmp

- `2026-11-29-saviez-vous-gta-police-fr.png`
- `2026-11-29-saviez-vous-gta-police-en.png`
- `2026-11-29-saviez-vous-gta-police-ar.png` (droite à gauche, HarfBuzz)

Même gabarit que les slides du jour : bandeau illustré en haut (recadrage serré
sur le lettrage « grand theft auto » de la jaquette officielle, © Rockstar
Games), titre, accroche, puces en **losanges** (aucune numérotation) et sources
en pied, sans URL de site.

Les faits sont figés ici, pas lus depuis le site : le logo GTA utilise
**Pricedown**, dessinée par Ray Larabie (Typodermic), inspirée de **Pinto Flare**
— la fonte du logo du jeu télévisé *The Price Is Right*. Rockstar l'emploie
depuis GTA III (2001), avec des retouches maison ; le « VI » de GTA VI est un
lettrage dessiné, pas une police. Sources : Typodermic (histoire de la fonte),
Fonts In Use et le dossier public de Ray Larabie.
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
INK = (79, 52, 148)
BAR = (247, 217, 0)
TITLE = (231, 253, 82)
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)
RULE = (140, 118, 208)

PHOTO_H = 470
PHOTO_TOP = 190

# La jaquette (16:9) est mise à la largeur de la carte, puis recadrée en
# hauteur pour laisser le lettrage « grand theft auto » entier dans le bandeau.
PHOTO_TOP_CROP = (470 - round(1080 * 576 / 1024)) // 2

LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "LE SAVIEZ-VOUS ?",
        "titre": ["PRICEDOWN"],
        "accroche": "La police du logo Grand Theft Auto n’a pas été dessinée "
                    "pour GTA.",
        "points": [
            "Pricedown vient d’un typographe canadien, Ray Larabie : "
            "Rockstar l’emploie pour le logo depuis GTA III, en 2001.",
            "Elle reprend Pinto Flare, la fonte du logo du jeu télévisé "
            "américain « The Price Is Right » — d’où son nom.",
            "Le « VI » de GTA VI est un lettrage dessiné, pas une police : "
            "aucune fonte vendue ne le reproduit.",
            "Le poids « Pricedown Black » est gratuit pour l’impression, "
            "mais pas pour le web ni pour un jeu.",
        ],
        "sources": "SOURCES : TYPODERMICFONTS.COM · FONTSINUSE.COM",
    },
    "en": {
        "dir": "ltr",
        "kicker": "DID YOU KNOW?",
        "titre": ["PRICEDOWN"],
        "accroche": "The font in the Grand Theft Auto logo was not drawn "
                    "for GTA.",
        "points": [
            "Pricedown comes from Canadian type designer Ray Larabie: "
            "Rockstar has used it in the logo since GTA III, in 2001.",
            "It reworks Pinto Flare, the typeface of the US game show "
            "“The Price Is Right” — hence the name.",
            "The “VI” in GTA VI is hand-drawn lettering, not a font: no "
            "retail typeface reproduces it.",
            "The “Pricedown Black” weight is free for print work, but not "
            "for the web or for a game.",
        ],
        "sources": "SOURCES: TYPODERMICFONTS.COM · FONTSINUSE.COM",
    },
    "ar": {
        "dir": "rtl",
        "kicker": "هل تعلم؟",
        "titre": ["PRICEDOWN"],
        "accroche": "خط شعار Grand Theft Auto لم يُرسم من أجل GTA.",
        "points": [
            "«Pricedown» من تصميم الكندي Ray Larabie، وتستخدمه روكستار في "
            "الشعار منذ GTA III عام 2001.",
            "إنه إعادة صياغة لخط Pinto Flare، خط شعار برنامج المسابقات "
            "الأميركي «The Price Is Right»، ومنه جاء الاسم.",
            "أما «VI» في GTA VI فهو حروف مرسومة لا خط جاهز: لا خط يُباع "
            "يعيد إنتاجها.",
            "وزن «Pricedown Black» مجاني للطباعة، لكن ليس للويب ولا "
            "للألعاب.",
        ],
        "sources": "TYPODERMICFONTS.COM · FONTSINUSE.COM · مصادر",
    },
}

FICHIERS = {
    "fr": "2026-11-29-saviez-vous-gta-police-fr.png",
    "en": "2026-11-29-saviez-vous-gta-police-en.png",
    "ar": "2026-11-29-saviez-vous-gta-police-ar.png",
}


# --------------------------------------------------------------------------
# Outils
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


def bandeau() -> Image.Image | None:
    """Recadrage sur le lettrage officiel, assombri puis fondu vers le violet."""
    chemin = ASSETS / "gaming-gta-6-cover.jpg"
    if not chemin.exists():
        return None
    src = Image.open(chemin).convert("RGB")
    ratio = W / src.width
    tile = src.resize((W, round(src.height * ratio)), Image.LANCZOS)
    haut = max(0, (tile.height - PHOTO_H) // 2)
    tile = tile.crop((0, haut, W, haut + PHOTO_H))
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.26)
    # Fondu du bas : le titre respire sur le haut de l'image.
    fondu = Image.new("L", (1, PHOTO_H))
    for y in range(PHOTO_H):
        t = max(0.0, (y / PHOTO_H - 0.42) / 0.58)
        fondu.putpixel((0, y), int(255 * min(1.0, t) ** 1.2))
    tile.paste(Image.new("RGB", tile.size, INK), (0, 0), fondu.resize(tile.size))
    return tile.filter(ImageFilter.GaussianBlur(0.5))


def wrap_latin(texte: str, font, largeur: float, draw) -> list[str]:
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


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    # Pricedown n'est pas embarquée : le titre s'écrit en Anton, le même
    # esprit condensé, et le lettrage officiel reste visible dans le bandeau.
    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 30)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 30)
        f_accroche = ArabicText(FONTS / "Tajawal-Bold.ttf", 36)
        f_point = ArabicText(FONTS / "Tajawal-Regular.ttf", 29)
        f_source = ArabicText(FONTS / "Tajawal-Bold.ttf", 20)
    else:
        f_kicker = latin("Inter-700.ttf", 26)
        f_accroche = latin("Inter-600.ttf", 36)
        f_point = latin("Inter-400.ttf", 28)
        f_source = latin("Inter-600.ttf", 20)
    f_titre = latin("Anton.ttf", 120)

    img = fond(sum(map(ord, lang)))

    tile = bandeau()
    if tile is not None:
        img.paste(tile, (0, PHOTO_TOP))

    draw = ImageDraw.Draw(img)

    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

    logo = Image.open(LOGO).convert("RGBA")
    logo_w = 168
    logo_h = round(logo.height * logo_w / logo.width)
    logo = logo.resize((logo_w, logo_h), Image.LANCZOS)
    img.paste(logo, (W - 58 - logo_w if rtl else 58, 52), logo)

    if rtl:
        f_kicker.draw(img, (58, 74), data["kicker"], BAR, anchor="la")
    else:
        draw.text((W - 58, 74), data["kicker"], font=f_kicker, fill=BAR, anchor="ra")
    draw.rectangle([58, 176, W - 58, 177], fill=RULE)

    # Titre : toujours latin, donc dessiné par PIL et non par le moteur bidi.
    texte_x = W - 58 if rtl else 58
    ancre = "ra" if rtl else "la"
    # Ombre portée : le titre chevauche le bas du lettrage officiel.
    ombre = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(ombre).text((texte_x + 5, PHOTO_TOP + PHOTO_H - 165),
                               data["titre"][0], font=f_titre,
                               fill=(24, 10, 52, 130), anchor=ancre)
    img.paste(ombre.filter(ImageFilter.GaussianBlur(4)), (0, 0), ombre)
    draw.text((texte_x, PHOTO_TOP + PHOTO_H - 170), data["titre"][0],
              font=f_titre, fill=TITLE, anchor=ancre)

    # Accroche.
    y = PHOTO_TOP + PHOTO_H + 40
    if rtl:
        for ligne in f_accroche.wrap(data["accroche"], W - 140):
            f_accroche.draw(img, (texte_x, y), ligne, WHITE, anchor=ancre)
            y += 54
    else:
        for ligne in wrap_latin(data["accroche"], f_accroche, W - 140, draw):
            draw.text((texte_x, y), ligne, font=f_accroche, fill=WHITE)
            y += 48

    # Puces en losange, jamais de numéro. Les blocs sont mesurés puis
    # répartis entre l'accroche et le filet de pied : pas de vide en bas.
    lh = 40 if rtl else 40
    blocs = []
    for point in data["points"]:
        if rtl:
            lignes = f_point.wrap(point, W - 112 - 40)
        else:
            lignes = wrap_latin(point, f_point, W - 112 - 62, draw)
        blocs.append(lignes)
    hauteurs = [len(l) * lh for l in blocs]
    ecart = 30
    total = sum(hauteurs) + ecart * (len(blocs) - 1)
    haut_zone = y + 30
    bas_zone = 1176                       # le filet de pied est à 1256
    y = haut_zone + max(0, (bas_zone - haut_zone - total) // 2)
    for lignes in blocs:
        cx = W - 66 if rtl else 66
        cy = y + 24
        r = 15
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)],
                     fill=BAR)
        draw.polygon([(cx, cy - 5), (cx + 5, cy), (cx, cy + 5), (cx - 5, cy)],
                     fill=INK)
        for ligne in lignes:
            if rtl:
                f_point.draw(img, (W - 112, y + 2), ligne, WHITE, anchor="ra")
            else:
                draw.text((112, y + 2), ligne, font=f_point, fill=WHITE)
            y += lh
        y += ecart

    draw.rectangle([58, 1256, W - 58, 1257], fill=RULE)
    if rtl:
        f_source.draw(img, (W - 58, 1276), data["sources"], MUTED, anchor="ra")
    else:
        draw.text((58, 1278), data["sources"], font=f_source, fill=MUTED)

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
