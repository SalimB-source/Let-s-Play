#!/usr/bin/env python3
"""Quatre slides « une actu, une image » — édition du 20.12.2026.

Complète `make_social_3_actus_1220.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1220.py            # les douze
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1220.py --lang fr  # quatre
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1220.py --slug tech
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1220.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-20-slide-1-gaming-{fr,en,ar}.png     Xbox · sorties du 21 au 25
    2026-12-20-slide-2-gaming2-{fr,en,ar}.png    Game Pass · six DLC Bethesda
    2026-12-20-slide-3-cinema-{fr,en,ar}.png     Ray Gunn · Netflix
    2026-12-20-slide-4-tech-{fr,en,ar}.png       Muse Glimmer 1.5 · Meta

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-20.js`)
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

EDITION = "20.12.2026"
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
        "asset": "band-1220-xbox.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING · XBOX",
                "titre": "XBOX · SORTIES 21-25",
                "accroche": "Neuf jeux indépendants du 21 au 25 "
                            "décembre, sans sortie le 25.",
                "points": [
                    "Deux jeux le 21, deux le 22, trois le 23 et deux "
                    "le 24 décembre.",
                    "Xbox Play Anywhere pour Infernal Reaper, Warhounds "
                    "et Die in the Dungeon.",
                    "Aucun des neuf n’est annoncé en Game Pass le jour de "
                    "sa sortie.",
                ],
                "source": "SOURCE : XBOX WIRE · 18.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · XBOX",
                "titre": "XBOX · RELEASES 21–25",
                "accroche": "Nine independent games from 21 to 25 "
                            "December, nothing on the 25th.",
                "points": [
                    "Two games on the 21st, two on the 22nd, three on the "
                    "23rd and two on the 24th.",
                    "Xbox Play Anywhere for Infernal Reaper, Warhounds "
                    "and Die in the Dungeon.",
                    "None of the nine is announced as a day-one Game Pass "
                    "release.",
                ],
                "source": "SOURCE: XBOX WIRE · 18 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · XBOX",
                "titre": "إكس بوكس · إصدارات 21–25",
                "accroche": "تسع ألعاب مستقلة من 21 إلى 25 ديسمبر، دون "
                            "إصدار في 25.",
                "points": [
                    "لعبتان في 21، ولعبتان في 22، وثلاث في 23 ولعبتان في "
                    "24 ديسمبر.",
                    "Xbox Play Anywhere للعبات Infernal Reaper وWarhounds "
                    "وDie in the Dungeon.",
                    "لا يُعلن أي من التسع كإصدار يوم أول على Game Pass.",
                ],
                "source": "المصدر: XBOX WIRE · 18.12.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "band-1220-gamepass.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "GAMING · XBOX GAME PASS",
                "titre": "GAME PASS · DLC",
                "accroche": "Six extensions Bethesda disponibles depuis "
                            "le 17 décembre, selon la formule.",
                "points": [
                    "Ultimate et Premium couvrent les six ; PC Game Pass "
                    "quatre, Essential une.",
                    "Starfield: Shattered Space, DOOM Eternal, Wolfenstein "
                    "II, Prey, The Evil Within, RAGE.",
                    "Le jeu de base reste requis pour DOOM Eternal et Prey.",
                ],
                "source": "SOURCE : XBOX WIRE · 17.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · XBOX GAME PASS",
                "titre": "GAME PASS · DLC",
                "accroche": "Six Bethesda expansions available since 17 "
                            "December, depending on your plan.",
                "points": [
                    "Ultimate and Premium cover all six; PC Game Pass "
                    "four, Essential one.",
                    "Starfield: Shattered Space, DOOM Eternal, Wolfenstein "
                    "II, Prey, The Evil Within, RAGE.",
                    "The base game is still required for DOOM Eternal and "
                    "Prey.",
                ],
                "source": "SOURCE: XBOX WIRE · 17 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · XBOX GAME PASS",
                "titre": "جيم باس · إضافات",
                "accroche": "ست إضافات من Bethesda متاحة منذ 17 ديسمبر، "
                            "حسب الفئة.",
                "points": [
                    "تشمل Ultimate وPremium الإضافات الست؛ وPC Game Pass "
                    "أربعًا، وEssential واحدة.",
                    "Starfield: Shattered Space وDOOM Eternal وWolfenstein "
                    "II وPrey وThe Evil Within وRAGE.",
                    "تبقى اللعبة الأساسية مطلوبة لـ DOOM Eternal وPrey.",
                ],
                "source": "المصدر: XBOX WIRE · 17.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 3,
        "asset": "band-1220-raygunn.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA · NETFLIX",
                "titre": "RAY GUNN",
                "accroche": "Le film animé de Brad Bird est disponible sur "
                            "Netflix depuis le 18 décembre.",
                "points": [
                    "Sam Rockwell, Scarlett Johansson et Tom Waits au "
                    "casting vocal.",
                    "1 h 59, classé PG, après une sortie en salles "
                    "sélectionnées le 4 décembre.",
                    "La bande-annonce est consultable sur Netflix Tudum.",
                ],
                "source": "SOURCE : NETFLIX TUDUM · 19.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "CINEMA · NETFLIX",
                "titre": "RAY GUNN",
                "accroche": "Brad Bird’s animated film has been on Netflix "
                            "since 18 December.",
                "points": [
                    "Sam Rockwell, Scarlett Johansson and Tom Waits lead "
                    "the voice cast.",
                    "1 h 59, rated PG, after a selected-cinema release on "
                    "4 December.",
                    "The trailer can be watched on Netflix Tudum.",
                ],
                "source": "SOURCE: NETFLIX TUDUM · 19 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "سينما · نتفليكس",
                "titre": "راي غون",
                "accroche": "فيلم براد بيرد الرسومي متاح على Netflix منذ "
                            "18 ديسمبر.",
                "points": [
                    "Sam Rockwell وScarlett Johansson وTom Waits في "
                    "الأصوات الرئيسية.",
                    "ساعة و59 دقيقة، بتصنيف PG، بعد عرض في قاعات "
                    "مختارة في 4 ديسمبر.",
                    "يمكن مشاهدة المقطورة على Netflix Tudum.",
                ],
                "source": "المصدر: NETFLIX TUDUM · 19.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 4,
        "asset": "band-1220-muse.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "TECH · META",
                "titre": "MUSE GLIMMER 1.5",
                "accroche": "Meta publie un modèle ouvert de 30 milliards "
                            "de paramètres qui tourne en local.",
                "points": [
                    "Un million de tokens de contexte avec 32 Go de RAM en "
                    "quantifié 4 bits.",
                    "Images et vidéos en entrée, agents et code en cible.",
                    "Poids sous Apache 2.0, moteur muse-inference en open "
                    "source.",
                ],
                "source": "SOURCE : META · 18.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "TECH · META",
                "titre": "MUSE GLIMMER 1.5",
                "accroche": "Meta ships an open 30-billion-parameter "
                            "model that runs locally.",
                "points": [
                    "A one-million-token context window with 32 GB of RAM "
                    "in 4-bit quantisation.",
                    "Images and video as input, agents and coding as "
                    "targets.",
                    "Weights under Apache 2.0, muse-inference engine open "
                    "source.",
                ],
                "source": "SOURCE: META · 18 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "تقنية · ميتا",
                "titre": "MUSE GLIMMER 1.5",
                "accroche": "ميتا تنشر نموذجًا مفتوحًا بـ30 مليار معامل "
                            "يعمل محليًا.",
                "points": [
                    "نافذة سياق بمليون رمز مع 32 جيجابايت من الذاكرة في "
                    "تكميم 4 بت.",
                    "الصور والفيديو مدخلات، والوكلاء والبرمجة أهداف.",
                    "الأوزان برخصة Apache 2.0، ومحرك muse-inference مفتوح "
                    "المصدر.",
                ],
                "source": "المصدر: META · 18.12.2026",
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
            nom = f"2026-12-20-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
