#!/usr/bin/env python3
"""Visuel social multilingue — les actus du 22.12.2026.

Trois versions d'une même image **1080 × 1350 (4:5, Instagram / Facebook /
LinkedIn)**, dans la charte violette de Let's Play (`#4F3494`, jaune
`#f7d900`, vert acide `#e7fd52`) :

    .venv-visuels/bin/python scripts/visuels/make_social_3_actus_1222.py              # les trois
    .venv-visuels/bin/python scripts/visuels/make_social_3_actus_1222.py --lang fr   # une seule
    .venv-visuels/bin/python scripts/visuels/make_social_3_actus_1222.py --out /tmp

- `2026-12-22-quatre-actus-fr.png` — français
- `2026-12-22-quatre-actus-en.png` — anglais
- `2026-12-22-quatre-actus-ar.png` — arabe (mise en page de droite à gauche,
  composition HarfBuzz/FreeType via `arabic_text.py`)

Chaque actu porte un **bandeau illustré** derrière son texte : vignette
recadrée, assombrie, voilée vers le violet du fond et légèrement floutée, puis
effacée en dégradé pour que rubrique, titre et résumé restent nets.

Les vignettes sont dans `scripts/visuels/assets/` : quatre bandeaux éditoriaux
sans texte dessinés par `make_bands_1222.py` (`band-1222-stalker/xbox/onepiece/windows`), faute de visuel d'éditeur utilisable pour ces quatre sujets. Si
l'une manque, le bloc retombe sur le fond uni. Les textes sont figés ici : une
image datée ne se régénère pas depuis les données du site.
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
INK = (79, 52, 148)         # #4F3494 — violet Let's Play (fond)
BAR = (247, 217, 0)         # #f7d900 — barre d'accent
TITLE = (231, 253, 82)      # #e7fd52 — titres
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)     # violet très clair — texte secondaire
RULE = (140, 118, 208)      # filet violet clair
NUMBER_INK = (36, 22, 72)   # chiffre des pastilles, sur le jaune

EDITION = "22.12.2026"

# Blocs d'actus : un bandeau illustré par actu — quatre actus cette fois, donc
# 176 px de haut et 8 px d'écart : le dernier bloc finit à 1210 px, sous le
# filet du pied de page (1216 px).
BLOCK_TOP = 482
BLOCK_H = 176
BLOCK_GAP = 8
BLOCK_LEFT = 40
BLOCK_RIGHT = W - 40

# --------------------------------------------------------------------------
# Textes, par langue. Chaque actu : (numéro, rubrique, titre, résumé, vignette,
# cadrage vertical 0 haut → 1 bas).
# --------------------------------------------------------------------------
LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "ACTUS DU JOUR",
        "titre": ["QUATRE ACTUS,", "UNE JOURNÉE."],
        "actus": [
            ("01", "GAMING", "S.T.A.L.K.E.R. 2 · MODS PS5",
             "La mise à jour 2.1.5 ouvre les\n"
             "mods officiels sur PS5.",
             "band-1222-stalker.jpg", 0.55),
            ("02", "GAMING", "XBOX · BILAN 2026",
             "L’interface console fait son bilan,\n"
             "sans nouveauté annoncée.",
             "band-1222-xbox.jpg", 0.45),
            ("03", "CINÉMA", "ONE PIECE · GOD VALLEY",
             "Le film sort au Japon le\n"
             "6 août 2027, teaser dévoilé.",
             "band-1222-onepiece.jpg", 0.55),
            ("04", "TECH", "WINDOWS 11 · BUILD 28120",
             "Sous-titres en braille et LE Audio\n"
             "dans la dernière build Insider.",
             "band-1222-windows.jpg", 0.40),
        ],
        "sources": ("SOURCES OFFICIELLES · GSC GAME WORLD · XBOX WIRE · TOEI · MICROSOFT"),
    },
    "en": {
        "dir": "ltr",
        "kicker": "TODAY’S STORIES",
        "titre": ["FOUR STORIES,", "ONE DAY."],
        "actus": [
            ("01", "GAMING", "S.T.A.L.K.E.R. 2 · PS5 MODS",
             "Update 2.1.5 opens official\n"
             "mods on PS5.",
             "band-1222-stalker.jpg", 0.55),
            ("02", "GAMING", "XBOX · 2026 RECAP",
             "The console interface looks back,\n"
             "no new feature announced.",
             "band-1222-xbox.jpg", 0.45),
            ("03", "CINEMA", "ONE PIECE · GOD VALLEY",
             "Opens in Japan on 6 August\n"
             "2027, teaser revealed.",
             "band-1222-onepiece.jpg", 0.55),
            ("04", "TECH", "WINDOWS 11 · BUILD 28120",
             "Braille captions and LE Audio\n"
             "in the last Insider build.",
             "band-1222-windows.jpg", 0.40),
        ],
        "sources": ("OFFICIAL SOURCES · GSC GAME WORLD · XBOX WIRE · TOEI · MICROSOFT"),
    },
    "ar": {
        "dir": "rtl",
        "kicker": "أخبار اليوم",
        "titre": ["أربعة أخبار،", "في يوم واحد."],
        "actus": [
            ("01", "ألعاب", "S.T.A.L.K.E.R. 2 · PS5",
             "تعديلات رسمية على PS5\n"
             "مع التحديث 2.1.5",
             "band-1222-stalker.jpg", 0.55),
            ("02", "ألعاب", "XBOX · حصيلة 2026",
             "واجهة المنصة تستعرض حصيلتها،\n"
             "دون ميزة جديدة معلنة.",
             "band-1222-xbox.jpg", 0.45),
            ("03", "سينما", "ONE PIECE · GOD VALLEY",
             "يُعرض في اليابان في 6 أغسطس\n"
             "2027، مع مقطع تشويقي.",
             "band-1222-onepiece.jpg", 0.55),
            ("04", "تقنية", "WINDOWS 11 · 28120",
             "ترجمة بالبرايل ودعم LE Audio\n"
             "في آخر إصدار تجريبي.",
             "band-1222-windows.jpg", 0.40),
        ],
        "sources": ("مصادر رسمية · GSC GAME WORLD · XBOX WIRE · TOEI · MICROSOFT"),
    },
}

FICHIERS = {
    "fr": "2026-12-22-quatre-actus-fr.png",
    "en": "2026-12-22-quatre-actus-en.png",
    "ar": "2026-12-22-quatre-actus-ar.png",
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


def vignette(nom: str, box: tuple[int, int], focus: float) -> Image.Image | None:
    """Bandeau illustré effacé, prêt à être posé sous le texte."""
    chemin = ASSETS / nom
    if not chemin.exists():
        return None
    src = Image.open(chemin).convert("RGB")
    tile = recadre(src, box, focus, zoom=1.04)
    # Effacement : assombrissement, voile vers le violet du fond, léger flou.
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.60)
    tile = Image.blend(tile, Image.new("RGB", tile.size, INK), 0.30)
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
# Composition du visuel
# --------------------------------------------------------------------------
def latin(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def rendre(lang: str) -> str:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    # Polices : Anton/Inter en latin, Tajawal en arabe (titres plus gras).
    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 27)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 44)
        f_cat = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
        f_titre_actu = ArabicText(FONTS / "Tajawal-Black.ttf", 30)
        f_resume = ArabicText(FONTS / "Tajawal-Regular.ttf", 20)
        f_sources = ArabicText(FONTS / "Tajawal-Bold.ttf", 21)
    else:
        f_kicker = latin("Inter-700.ttf", 26)
        f_titre = latin("Anton.ttf", 64)
        f_cat = latin("Inter-700.ttf", 21)
        f_titre_actu = latin("Anton.ttf", 32)
        f_resume = latin("Inter-400.ttf", 20)
        f_sources = latin("Inter-600.ttf", 20)
    f_date = latin("Anton.ttf", 86)
    f_num = latin("Anton.ttf", 40)

    img = Image.new("RGB", (W, H), INK)

    # 1. Les quatre bandeaux illustrés, posés avant tout le texte.
    bw = BLOCK_RIGHT - BLOCK_LEFT
    for index, actus in enumerate(data["actus"]):
        asset, focus = actus[4], actus[5]
        haut = BLOCK_TOP + index * (BLOCK_H + BLOCK_GAP)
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
    if rtl:
        draw.rectangle([W - 14, 0, W - 1, H], fill=BAR)
    else:
        draw.rectangle([0, 0, 14, H], fill=BAR)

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
        draw.text((W - 64, 232), EDITION, font=f_date, fill=BAR, anchor="ra")
        for n, ligne in enumerate(data["titre"]):
            f_titre.draw(img, (W - 64, 372 + n * 62), ligne,
                         WHITE if n == 0 else TITLE, anchor="ra")
    else:
        draw.text((64, 232), EDITION, font=f_date, fill=BAR)
        draw.text((64, 330), data["titre"][0], font=f_titre, fill=WHITE)
        draw.text((64, 404), data["titre"][1], font=f_titre, fill=TITLE)

    # 2. Le texte des actus par-dessus les bandeaux.
    for index, (number, category, title, summary, _, _) in enumerate(data["actus"]):
        y = BLOCK_TOP + index * (BLOCK_H + BLOCK_GAP)

        # Pastille numérotée.
        if rtl:
            x0, x1, xc = W - 132, W - 64, W - 98
        else:
            x0, x1, xc = 64, 132, 98
        draw.rounded_rectangle([x0, y + 40, x1, y + 100], radius=10, fill=BAR)
        draw.text((xc, y + 70), number, font=f_num, fill=NUMBER_INK, anchor="mm")

        texte_x = W - 152 if rtl else 152
        ancre = "ra" if rtl else "la"

        if rtl:
            f_cat.draw(img, (texte_x, y + 18), category, MUTED, anchor=ancre)
            f_titre_actu.draw(img, (texte_x, y + 46), title, TITLE, anchor=ancre)
            # Résumé : retour à la ligne automatique, deux lignes au plus.
            lignes = f_resume.wrap(summary, texte_x - 170)
            for n, ligne in enumerate(lignes[:2]):
                f_resume.draw(img, (texte_x, y + 88 + n * 30), ligne, WHITE,
                              anchor=ancre)
        else:
            draw.text((texte_x, y + 22), category, font=f_cat, fill=MUTED)
            draw.text((texte_x, y + 48), title, font=f_titre_actu, fill=TITLE)
            draw.multiline_text(
                (texte_x, y + 92), summary, font=f_resume, fill=WHITE, spacing=3
            )

    # Pied : rappel des sources.
    draw.rectangle([64, 1216, W - 64, 1217], fill=RULE)
    if rtl:
        f_sources.draw(img, (W - 64, 1243), data["sources"], MUTED, anchor="ra")
    else:
        draw.text((64, 1246), data["sources"], font=f_sources, fill=MUTED)

    return lang, img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out",
        default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
    parser.add_argument(
        "--lang", choices=["fr", "en", "ar", "toutes"], default="toutes",
        help="langue à produire (défaut : les trois)",
    )
    args = parser.parse_args()
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    langues = ["fr", "en", "ar"] if args.lang == "toutes" else [args.lang]
    for lang in langues:
        _, img = rendre(lang)
        target = out_dir / FICHIERS[lang]
        img.save(target, optimize=True)
        print(f"Visuel {lang} écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
