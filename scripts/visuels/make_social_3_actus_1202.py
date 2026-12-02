#!/usr/bin/env python3
"""Récapitulatif social multilingue — les trois actus du 02.12.2026.

Trois versions d'une même image **1080 × 1350 (4:5, Instagram / Facebook /
LinkedIn)**, dans la charte violette de Let's Play (`#4F3494`, jaune
`#f7d900`, vert acide `#e7fd52`) :

    python3 scripts/visuels/make_social_3_actus_1202.py              # les trois
    python3 scripts/visuels/make_social_3_actus_1202.py --lang fr    # une seule
    python3 scripts/visuels/make_social_3_actus_1202.py --out /tmp

- `2026-12-02-trois-actus-fr.png` — français
- `2026-12-02-trois-actus-en.png` — anglais
- `2026-12-02-trois-actus-ar.png` — arabe (droite à gauche, composition
  HarfBuzz/FreeType via `arabic_text.py`)

Même gabarit que les éditions du 29 et du 30.11.2026 : trois bandeaux illustrés
effacés derrière le texte, pas de numéro mais des **losanges** comme puces,
aucun rappel d'URL de site en pied, et les seules sources officielles sous les
actus.

Les visuels de fond sont dans `scripts/visuels/assets/` (© Microsoft / The Coalition,
© Netflix / 20th Television, © NVIDIA — voir `CREDITS.txt`). Les textes
sont figés ici : une image datée ne se régénère pas depuis les données du site.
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
DIAMOND_INK = (79, 52, 148)  # creux du losange, sur le jaune

EDITION = "02.12.2026"

# Blocs d'actus : un bandeau illustré par actu. Le visuel ne reprend que les
# TROIS actus ajoutées à l'édition du 29 (GTA VI, skate., Alien: Isolation 2) :
# trois blocs de 196 px, bien plus lisibles que les sept blocs d'une version
# précédente qui entassaient toute l'édition.
BLOCK_TOP = 520
BLOCK_H = 212
BLOCK_GAP = 14
BLOCK_LEFT = 40
BLOCK_RIGHT = W - 40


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
            ("GAMING", "GTA 6",
             "TIME place GTA VI en tête de son classement\n"
             "des dix meilleurs jeux de 2026, devant 007 First\n"
             "Light et Cairn : un ordre de rédaction, pas un prix.",
             "gaming-gta-6-time.jpg", 0.32),
            ("GAMING", "PLAYERS VOICE",
             "Le premier tour du vote du public est fermé depuis\n"
             "le 1er décembre ; le deuxième ouvre le 3 avec dix\n"
             "jeux, avant la cérémonie du 10 décembre.",
             "gaming-players-voice.jpg", 0.42),
            ("GAMING", "RAYMAN RETOLD",
             "Sortie le 3 décembre : minuit local sur consoles,\n"
             "16 h UTC sur PC. Standard à 39,99 $, deluxe à\n"
             "49,99 $, avec Rayman Origins: Enhanced Edition.",
             "gaming-rayman-retold.jpg", 0.34),
        ],
        "sources": ("SOURCES · TIME.COM · THEGAMEAWARDS.COM · UBISOFT.COM"),
    },
    "en": {
        "dir": "ltr",
        "kicker": "TODAY’S STORIES",
        "titre": ["THREE STORIES,", "ONE DAY."],
        "actus": [
            ("GAMING", "GTA 6",
             "TIME puts GTA VI first in its ten best games\n"
             "of 2026, ahead of 007 First Light and Cairn:\n"
             "a newsroom order, not an award.",
             "gaming-gta-6-time.jpg", 0.32),
            ("GAMING", "PLAYERS VOICE",
             "Round one of the public vote closed on 1 December;\n"
             "round two opens on 3 December with ten games,\n"
             "ahead of the 10 December ceremony.",
             "gaming-players-voice.jpg", 0.42),
            ("GAMING", "RAYMAN RETOLD",
             "Out on 3 December: midnight local on consoles,\n"
             "4 p.m. UTC on PC. $39.99 standard, $49.99\n"
             "deluxe, with Rayman Origins: Enhanced Edition.",
             "gaming-rayman-retold.jpg", 0.34),
        ],
        "sources": ("SOURCES · TIME.COM · THEGAMEAWARDS.COM · UBISOFT.COM"),
    },
    "ar": {
        "dir": "rtl",
        "kicker": "أخبار اليوم",
        "titre": ["ثلاثة أخبار،", "في يوم واحد."],
        "actus": [
            ("ألعاب", "GTA 6",
             "تضع TIME لعبة GTA VI في صدارة\n"
             "قائمتها لأفضل عشر ألعاب في 2026، أمام\n"
             "007 First Light و Cairn: ترتيب لا جائزة.",
             "gaming-gta-6-time.jpg", 0.32),
            ("ألعاب", "PLAYERS VOICE",
             "أُغلقت الجولة الأولى من تصويت الجمهور\n"
             "في 1 ديسمبر، وتُفتح الثانية بعشر ألعاب\n"
             "قبل حفل 10 ديسمبر.",
             "gaming-players-voice.jpg", 0.42),
            ("ألعاب", "RAYMAN RETOLD",
             "الإصدار في 3 ديسمبر: منتصف الليل محليًا\n"
             "على الأجهزة، والرابعة مساءً بتوقيت UTC\n"
             "على الحاسوب. العادية بـ 39.99 دولارًا.",
             "gaming-rayman-retold.jpg", 0.34),
        ],
        "sources": ("مصادر · TIME.COM · THEGAMEAWARDS.COM · UBISOFT.COM"),
    },
}


FICHIERS = {
    "fr": "2026-12-02-trois-actus-fr.png",
    "en": "2026-12-02-trois-actus-en.png",
    "ar": "2026-12-02-trois-actus-ar.png",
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
    # Les photographies gardent plus de matière que les fonds éditoriaux.
    sombre, voile = (0.52, 0.24) if nom.endswith(".jpg") else (0.66, 0.30)
    if nom.startswith("tech-nvidia"):
        # Le visuel NVIDIA est presque noir : un assombrissement standard le
        # transforme en aplat, et le mot « Nemotron 4 » se lit mal derrière le
        # texte de l'actu. On l'éclaircit au contraire, puis on pose le voile.
        tile = Image.blend(tile, Image.new("RGB", tile.size, (255, 255, 255)), 0.18)
        sombre, voile = (0.30, 0.30)
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), sombre)
    tile = Image.blend(tile, Image.new("RGB", tile.size, INK), voile)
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


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"

    # Polices : Anton/Inter en latin, Tajawal en arabe (titres plus gras).
    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 27)
        f_titre = ArabicText(FONTS / "Tajawal-Black.ttf", 50)
        f_cat = ArabicText(FONTS / "Tajawal-Bold.ttf", 22)
        f_titre_actu = ArabicText(FONTS / "Tajawal-Black.ttf", 40)
        f_resume = ArabicText(FONTS / "Tajawal-Regular.ttf", 24)
        f_sources = ArabicText(FONTS / "Tajawal-Bold.ttf", 18)
        # Le latin du pied est mesuré dans la même fonte et composé par PIL :
        # deux moteurs de rendu mélangés finissent toujours par se chevaucher.
        f_sources_lat = latin("Inter-600.ttf", 18)
    else:
        f_kicker = latin("Inter-700.ttf", 26)
        f_titre = latin("Anton.ttf", 70)
        f_cat = latin("Inter-700.ttf", 21)
        f_titre_actu = latin("Anton.ttf", 40)
        f_resume = latin("Inter-400.ttf", 23)
        f_sources = latin("Inter-600.ttf", 20)
    f_date = latin("Anton.ttf", 92)

    img = fond(sum(map(ord, lang)))

    # 1. Les trois bandeaux illustrés, posés avant tout le texte.
    bw = BLOCK_RIGHT - BLOCK_LEFT
    for index, actus in enumerate(data["actus"]):
        asset, focus = actus[3], actus[4]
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
        draw.text((W - 64, 214), EDITION, font=f_date, fill=BAR, anchor="ra")
        # Deux lignes de titre : elles doivent finir au-dessus du premier
        # bandeau illustré (BLOCK_TOP), sinon l’arabe chevauche l’image.
        for n, ligne in enumerate(data["titre"]):
            f_titre.draw(img, (W - 64, 384 + n * 66), ligne,
                         WHITE if n == 0 else TITLE, anchor="ra")
    else:
        draw.text((64, 226), EDITION, font=f_date, fill=BAR)
        draw.text((64, 326), data["titre"][0], font=f_titre, fill=WHITE)
        draw.text((64, 402), data["titre"][1], font=f_titre, fill=TITLE)

    # 2. Le texte des actus par-dessus les bandeaux, une puce en losange par actu.
    for index, (category, title, summary, _, _) in enumerate(data["actus"]):
        y = BLOCK_TOP + index * (BLOCK_H + BLOCK_GAP)

        # Losange : puce, jamais un numéro.
        cx = W - 98 if rtl else 98
        cy = y + BLOCK_H // 2
        r = 17
        draw.polygon([(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR)
        draw.polygon([(cx, cy - 6), (cx + 6, cy), (cx, cy + 6), (cx - 6, cy)], fill=INK)

        texte_x = W - 152 if rtl else 152
        ancre = "ra" if rtl else "la"

        # Sept blocs tiennent dans 104 px : rubrique et titre partagent une
        # ligne, le résumé occupe les deux lignes suivantes.
        if rtl:
            f_cat.draw(img, (texte_x, y + 8), category, MUTED, anchor=ancre)
            categ_w = f_cat.width(category)
            titre_x = texte_x - categ_w - 12
            # Titre latin (« AGA 2026 », « GTA VI ») : Anton, pour ne pas
            # l’inverser en RTL.
            if re.search(r"[\u0600-\u06FF]", title):
                f_titre_actu.draw(img, (titre_x, y + 0), title, TITLE, anchor=ancre)
            else:
                draw.text((titre_x, y + 0), title, font=latin("Anton.ttf", 40),
                          fill=TITLE, anchor=ancre)
            # Résumé : retour à la ligne automatique, deux lignes au plus.
            lignes = f_resume.wrap(summary, texte_x - 214)
            for n, ligne in enumerate(lignes[:3]):
                f_resume.draw(img, (texte_x, y + 60 + n * 34), ligne, WHITE,
                              anchor=ancre)
        else:
            draw.text((texte_x, y + 10), category, font=f_cat, fill=MUTED)
            titre_x = texte_x + draw.textlength(category, font=f_cat) + 14
            draw.text((titre_x, y + 0), title, font=latin("Anton.ttf", 40),
                      fill=TITLE)
            draw.multiline_text(
                (texte_x, y + 58), summary, font=f_resume, fill=WHITE, spacing=10
            )

    # Pied : rappel des seules sources officielles (pas d'URL de site).
    draw.rectangle([64, 1232, W - 64, 1233], fill=RULE)
    # Pied : les sept domaines ne tiennent pas sur une ligne en arabe. On
    # compose le texte en segments séparés par « · » et on mesure chaque ligne
    # avant de la poser — jamais de retrait hérité du saut de ligne.
    lignes: list[str] = []
    morceaux = [m.strip() for m in data["sources"].split("·") if m.strip()]
    if rtl:
        # Ordre logique (mention arabe d'abord, domaines ensuite), mais chaque
        # segment est dessiné dans le bon sens, de la droite vers la gauche :
        # « TAKE2GAMES.COM » ne se lit jamais à l'envers.
        sep = " · "
        x, y_pied = W - 64, 1256
        for n, morceau in enumerate(morceaux):
            if n:
                w = f_sources_lat.getlength(sep)
                x -= w
                draw.text((x, y_pied), sep, font=f_sources_lat, fill=MUTED)
            if morceau.isascii():
                w = f_sources_lat.getlength(morceau)
                x -= w
                draw.text((x, y_pied), morceau, font=f_sources_lat, fill=MUTED)
            else:
                w = f_sources.width(morceau)
                x -= w
                f_sources.draw(img, (x, y_pied), morceau, MUTED, anchor="la")
        return img

    lignes: list[str] = []
    morceaux = [m.strip() for m in data["sources"].split("·") if m.strip()]
    if rtl:
        # Composition segment par segment, de droite à gauche : la mention
        # arabe tombe à droite, chaque domaine latin garde son sens de lecture
        # (« TAKE2GAMES.COM » ne se lit jamais à l'envers).
        sep = " · "
        x, y_pied = W - 64, 1256
        for n, morceau in enumerate(morceaux):
            w_sep = f_sources_lat.getlength(sep) if n else 0
            if n:
                x -= w_sep + 6
                draw.text((x + w_sep + 6, y_pied), sep, font=f_sources_lat,
                          fill=MUTED, anchor="ra")
            if morceau.isascii():
                w = f_sources_lat.getlength(morceau)
                draw.text((x - w, y_pied), morceau, font=f_sources_lat,
                          fill=MUTED)
                x -= w
            else:
                w = f_sources.width(morceau)
                f_sources.draw(img, (x - w, y_pied), morceau, MUTED, anchor="ra")
                x -= w
        return img

    lignes: list[str] = []
    morceaux = [m.strip() for m in data["sources"].split("·") if m.strip()]
    if rtl:
        # Composition segment par segment, de droite à gauche : la mention
        # arabe tombe à droite, chaque domaine latin garde son sens de lecture
        # (« TAKE2GAMES.COM » ne se lit jamais à l'envers).
        sep = " · "
        x, y_pied = W - 64, 1252
        for n, morceau in enumerate(morceaux):
            if n:
                w = f_sources.width(sep)
                f_sources.draw(img, (x - w, y_pied), sep, MUTED, anchor="ra")
                x -= w
            w = f_sources.width(morceau)
            f_sources.draw(img, (x - w, y_pied), morceau, MUTED, anchor="ra")
            x -= w
        return img

    lignes: list[str] = []
    for morceau in morceaux:
        essai = f"{lignes[-1]} · {morceau}" if lignes else morceau
        if lignes and draw.textlength(essai, font=f_sources) > W - 128:
            lignes.append(morceau)
        else:
            if lignes:
                lignes[-1] = essai
            else:
                lignes.append(essai)
    for n, ligne in enumerate(lignes[:3]):
        draw.text((64, 1254 + n * 32), ligne, font=f_sources, fill=MUTED)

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
