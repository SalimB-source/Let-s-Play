#!/usr/bin/env python3
"""« Le saviez-vous ? » — visuel autonome sur la police du logo Grand Theft Auto.

Ce visuel **ne fait pas partie du post des actus du 29.11** : c'est une carte
indépendante, une seule idée, dans la charte violette (`#4F3494`, jaune
`#f7d900`, vert acide `#e7fd52`).

    python3 scripts/visuels/make_saviez_vous_gta_police.py           # FR, EN, AR
    python3 scripts/visuels/make_saviez_vous_gta_police.py --lang ar # arabe seul

Sorties (1080 × 1350, 4:5) :

    visuels/social/saviez-vous-gta-pricedown-fr.png
    visuels/social/saviez-vous-gta-pricedown-en.png
    visuels/social/saviez-vous-gta-pricedown-ar.png   (RTL, HarfBuzz)

Une seule phrase par langue, en gros corps : le logo GTA n'utilise pas une
police maison mais **Pricedown**, dessinée par Ray Larabie, elle-même inspirée
de Pinto Flare — la fonte du générique de *The Price Is Right*. Pas de liste,
pas de puces, pas de sources empilées : juste la phrase, le lettrage officiel
en bandeau et la signature Let's Play.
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
INK = (79, 52, 148)
BAR = (247, 217, 0)
TITLE = (231, 253, 82)
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)
RULE = (140, 118, 208)

PHOTO_H = 500
PHOTO_TOP = 180

LANGUES = {
    "fr": {
        "dir": "ltr",
        "kicker": "LE SAVIEZ-VOUS ?",
        "avant": "Le logo de Grand Theft Auto n’utilise pas une police maison, "
                 "mais ",
        "accent": "Pricedown",
        "apres": " — née du générique de « The Price Is Right ».",
        "note": "Une fonte de Ray Larabie (Typodermic), adoptée par Rockstar "
                "depuis GTA III en 2001.",
        "pied": "LET’S PLAY · TYPODERMICFONTS.COM",
    },
    "en": {
        "dir": "ltr",
        "kicker": "DID YOU KNOW?",
        "avant": "The Grand Theft Auto logo does not use an in-house "
                 "typeface, but ",
        "accent": "Pricedown",
        "apres": " — born from the title card of “The Price Is Right”.",
        "note": "A typeface by Ray Larabie (Typodermic), used by Rockstar "
                "since GTA III in 2001.",
        "pied": "LET’S PLAY · TYPODERMICFONTS.COM",
    },
    "ar": {
        "dir": "rtl",
        "kicker": "هل تعلم؟",
        "avant": "شعار Grand Theft Auto لا يستخدم خطًا داخليًا، بل خط",
        "accent": "Pricedown",
        "apres": "المستوحى من شارة «The Price Is Right».",
        "note": "خط من تصميم Ray Larabie (Typodermic)، تستخدمه روكستار منذ "
                "GTA III عام 2001.",
        "pied": "TYPODERMICFONTS.COM · LET’S PLAY",
    },
}

FICHIERS = {
    "fr": "saviez-vous-gta-pricedown-fr.png",
    "en": "saviez-vous-gta-pricedown-en.png",
    "ar": "saviez-vous-gta-pricedown-ar.png",
}

# Corps de la phrase, réglé à la main pour tenir en 4 à 5 lignes dans les
# trois langues sans jamais toucher les marges.
CORPS = {"fr": 62, "en": 58, "ar": 60}
INTERLIGNE = {"fr": 76, "en": 72, "ar": 88}


def fond() -> Image.Image:
    """Fond violet de la charte, hachuré de fines diagonales à 45°."""
    img = Image.new("RGB", (W, H), INK)
    motif = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(motif)
    for x in range(-H, W + H, 44):
        d.line([(x, H), (x + H, 0)], fill=(88, 62, 160), width=3)
    for x in range(-H, W + H, 220):
        d.line([(x, H), (x + H, 0)], fill=(102, 74, 176), width=2)
    return Image.blend(img, motif, 0.85).filter(ImageFilter.GaussianBlur(0.5))


def latin(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def bandeau() -> Image.Image | None:
    """Le lettrage officiel « grand theft auto », assombri, fondu vers le violet."""
    chemin = ASSETS / "gaming-gta-6-cover.jpg"
    if not chemin.exists():
        return None
    src = Image.open(chemin).convert("RGB")
    ratio = W / src.width
    tile = src.resize((W, round(src.height * ratio)), Image.LANCZOS)
    haut = max(0, (tile.height - PHOTO_H) // 2)
    tile = tile.crop((0, haut, W, haut + PHOTO_H))
    tile = Image.blend(tile, Image.new("RGB", tile.size, (0, 0, 0)), 0.28)
    fondu = Image.new("L", (1, PHOTO_H))
    for y in range(PHOTO_H):
        t = max(0.0, (y / PHOTO_H - 0.45) / 0.55)
        fondu.putpixel((0, y), int(255 * min(1.0, t) ** 1.2))
    tile.paste(Image.new("RGB", tile.size, INK), (0, 0), fondu.resize(tile.size))
    return tile.filter(ImageFilter.GaussianBlur(0.4))


def rendre(lang: str) -> Image.Image:
    data = LANGUES[lang]
    rtl = data["dir"] == "rtl"
    taille = CORPS[lang]
    interligne = INTERLIGNE[lang]

    if rtl:
        f_kicker = ArabicText(FONTS / "Tajawal-Bold.ttf", 30)
        f_phrase = ArabicText(FONTS / "Tajawal-Bold.ttf", taille)
        f_note = ArabicText(FONTS / "Tajawal-Regular.ttf", 27)
        f_pied = latin("Inter-600.ttf", 20)   # latin : jamais recomposé
    else:
        f_kicker = latin("Inter-700.ttf", 26)
        f_phrase = latin("Inter-600.ttf", taille)
        f_note = latin("Inter-400.ttf", 27)
        f_pied = latin("Inter-600.ttf", 20)
    # Le mot mis en avant est toujours latin : il se compose avec PIL.
    f_accent = latin("Anton.ttf", round(taille * 1.28))

    img = fond()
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
    draw.rectangle([58, 168, W - 58, 169], fill=RULE)

    # ---- La phrase, seule, en gros corps --------------------------------
    gauche, droite = 58, W - 58
    largeur = droite - gauche
    y = PHOTO_TOP + PHOTO_H + 46

    if rtl:
        # Composition manuelle : le nom latin « Pricedown » occupe sa propre
        # ligne, en Anton jaune, alignée sur la même marge droite.
        for ligne in f_phrase.wrap(data["avant"], largeur):
            f_phrase.draw(img, (droite, y + interligne // 2), ligne, WHITE,
                          anchor="rm")
            y += interligne

        acc_w = f_accent.getlength(data["accent"])
        yc = y + interligne // 2
        ombre = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(ombre).text((droite - acc_w + 4, yc + 4), data["accent"],
                                   font=f_accent, fill=(24, 10, 52, 140),
                                   anchor="lm")
        img.paste(ombre.filter(ImageFilter.GaussianBlur(3)), (0, 0), ombre)
        draw.text((droite - acc_w, yc), data["accent"], font=f_accent,
                  fill=TITLE, anchor="lm")
        y += interligne + 6

        for ligne in f_phrase.wrap(data["apres"], largeur):
            f_phrase.draw(img, (droite, y + interligne // 2), ligne, WHITE,
                          anchor="rm")
            y += interligne
    else:
        # Placement mot à mot, le mot accent composé dans sa propre fonte.
        jetons = []
        for bloc, genre in (("avant", "mot"), ("accent", "acc"), ("apres", "mot")):
            for rang, mot in enumerate(data[bloc].split()):
                jetons.append((mot, genre, rang == 0))
        acc_w = draw.textlength(data["accent"], font=f_accent)
        esp = draw.textlength(" ", font=f_phrase)

        lignes, ligne, courant = [], [], 0.0
        for texte, genre, debut_bloc in jetons:
            l = acc_w if genre == "acc" else draw.textlength(texte, font=f_phrase)
            essai = courant + (0 if not ligne else esp) + l
            if ligne and essai > largeur:
                lignes.append(ligne)
                ligne, courant = [], 0.0
                essai = l
            ligne.append((texte, genre, debut_bloc))
            courant = essai
        if ligne:
            lignes.append(ligne)

        for ligne in lignes:
            x = gauche
            yc = y + interligne // 2          # même axe médian pour tout
            for n, (texte, genre, debut_bloc) in enumerate(ligne):
                if n:
                    x += esp
                if genre == "acc":
                    ombre = Image.new("RGBA", (W, H), (0, 0, 0, 0))
                    ImageDraw.Draw(ombre).text((x + 4, yc + 4), texte,
                                               font=f_accent,
                                               fill=(24, 10, 52, 140), anchor="lm")
                    img.paste(ombre.filter(ImageFilter.GaussianBlur(3)), (0, 0), ombre)
                    draw.text((x, yc), texte, font=f_accent, fill=TITLE, anchor="lm")
                    x += acc_w
                else:
                    draw.text((x, yc), texte, font=f_phrase, fill=WHITE, anchor="lm")
                    x += draw.textlength(texte, font=f_phrase)
            y += interligne

    # ---- La note, deux lignes au plus ----------------------------------
    y += 30
    draw.rectangle([gauche, y, gauche + 96, y + 6], fill=BAR)
    y += 30
    if rtl:
        for ligne in f_note.wrap(data["note"], largeur):
            f_note.draw(img, (droite, y + 20), ligne, MUTED, anchor="rm")
            y += 40
    else:
        for ligne in _wrap(data["note"], f_note, largeur, draw):
            draw.text((gauche, y), ligne, font=f_note, fill=MUTED)
            y += 40

    # ---- Signature -----------------------------------------------------
    draw.rectangle([gauche, 1256, droite, 1257], fill=RULE)
    if rtl:
        draw.text((droite, 1278), data["pied"], font=f_pied, fill=MUTED,
                  anchor="ra")
    else:
        draw.text((gauche, 1278), data["pied"], font=f_pied, fill=MUTED)
    return img


def _wrap(texte: str, font, largeur: float, draw) -> list[str]:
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
