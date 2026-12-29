#!/usr/bin/env python3
"""Quatre slides « une actu, une image » — édition du 22.12.2026.

Complète `make_social_3_actus_1222.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1222.py            # les douze
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1222.py --lang fr  # quatre
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1222.py --slug tech
    .venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1222.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-22-slide-1-gaming-{fr,en,ar}.png     S.T.A.L.K.E.R. 2 · mods PS5
    2026-12-22-slide-2-gaming2-{fr,en,ar}.png    Xbox · bilan console 2026
    2026-12-22-slide-3-cinema-{fr,en,ar}.png     One Piece Film God Valley · Toei
    2026-12-22-slide-4-tech-{fr,en,ar}.png       Windows 11 · build 28120

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-22.js`)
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

EDITION = "22.12.2026"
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
        "asset": "band-1222-stalker.jpg",
        "focus": 0.55,
        "langues": {
            "fr": {
                "rubrique": 'GAMING · S.T.A.L.K.E.R. 2',
                "titre": 'LES MODS ARRIVENT SUR PS5',
                "accroche": 'La mise à jour 2.1.5 ajoute un navigateur de mods au menu principal, depuis le 21 décembre.',
                "points": [
                    'Choisir un mod, appuyer sur Télécharger : il est installé.',
                    '20 Go réservés aux mods, ajoutés à la taille du jeu sur chaque PS5.',
                    'Trophées désactivés avec un mod actif ; certains mods peuvent entrer en conflit.',
                ],
                "source": 'SOURCE : GSC GAME WORLD · PLAYSTATION BLOG · 21.12.2026',
                "pied": 'LET’S PLAY · ACTUS DU JOUR',
            },
            "en": {
                "rubrique": 'GAMING · S.T.A.L.K.E.R. 2',
                "titre": 'MODS ARRIVE ON PS5',
                "accroche": 'Update 2.1.5 adds a mod browser to the main menu, since 21 December.',
                "points": [
                    'Pick a mod, press Download: it is installed.',
                    '20 GB reserved for mods, added to the game’s size on every PS5.',
                    'Trophies disabled while a mod is active; some mods may conflict.',
                ],
                "source": 'SOURCE: GSC GAME WORLD · PLAYSTATION BLOG · 21 DEC 2026',
                "pied": 'LET’S PLAY · TODAY’S STORIES',
            },
            "ar": {
                "rubrique": 'ألعاب · S.T.A.L.K.E.R. 2',
                "titre": 'التعديلات تصل إلى PS5',
                "accroche": 'يضيف التحديث 2.1.5 متصفح تعديلات إلى القائمة الرئيسية منذ 21 ديسمبر.',
                "points": [
                    'اختر تعديلًا واضغط «تنزيل» فيُثبَّت مباشرة.',
                    '20 غيغابايت محجوزة للتعديلات تُضاف إلى حجم اللعبة على كل جهاز.',
                    'تُعطَّل الجوائز عند تفعيل أي تعديل، وقد تتعارض بعض التعديلات.',
                ],
                "source": 'المصدر: GSC GAME WORLD · مدونة PLAYSTATION · 21.12.2026',
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "band-1222-xbox.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": 'GAMING · XBOX',
                "titre": 'LE BILAN CONSOLE 2026',
                "accroche": 'L’Official Xbox Podcast revient le 21 décembre sur l’interface console en 2026.',
                "points": [
                    'Groupes sur l’accueil, animations de démarrage, Gamertags plus longs.',
                    'Quick Resume par jeu et cloud pendant le téléchargement.',
                    'Aucune nouvelle fonction ni date annoncée pour 2027.',
                ],
                "source": 'SOURCE : XBOX WIRE · 21.12.2026',
                "pied": 'LET’S PLAY · ACTUS DU JOUR',
            },
            "en": {
                "rubrique": 'GAMING · XBOX',
                "titre": 'THE 2026 CONSOLE RECAP',
                "accroche": 'The Official Xbox Podcast looks back on 21 December at the 2026 console interface.',
                "points": [
                    'Groups on Home, boot animations, longer Gamertags.',
                    'Per-game Quick Resume and cloud play while downloading.',
                    'No new feature or date announced for 2027.',
                ],
                "source": 'SOURCE: XBOX WIRE · 21 DEC 2026',
                "pied": 'LET’S PLAY · TODAY’S STORIES',
            },
            "ar": {
                "rubrique": 'ألعاب · XBOX',
                "titre": 'حصيلة واجهة المنصة 2026',
                "accroche": 'يستعرض بودكاست Xbox الرسمي في 21 ديسمبر واجهة المنصة خلال 2026.',
                "points": [
                    'مجموعات في الشاشة الرئيسية، ورسوم إقلاع، وأسماء Gamertag أطول.',
                    'إعدادات Quick Resume لكل لعبة واللعب السحابي أثناء التنزيل.',
                    'لا ميزة جديدة ولا تاريخ معلنًا لعام 2027.',
                ],
                "source": 'المصدر: XBOX WIRE · 21.12.2026',
            },
        },
    },
    {
        "slug": "cinema",
        "index": 3,
        "asset": "band-1222-onepiece.jpg",
        "focus": 0.55,
        "langues": {
            "fr": {
                "rubrique": 'CINÉMA · TOEI',
                "titre": 'GOD VALLEY LE 6 AOÛT 2027',
                "accroche": 'Toei annonce la sortie japonaise de One Piece Film God Valley après la Jump Festa 2027.',
                "points": [
                    'Sortie au Japon le vendredi 6 août 2027.',
                    'Teaser avec Roger, Garp et Rocks, puis des croquis d’Eiichiro Oda.',
                    'Aucune date internationale annoncée à ce jour.',
                ],
                "source": 'SOURCE : TOEI · 21.12.2026',
                "pied": 'LET’S PLAY · ACTUS DU JOUR',
            },
            "en": {
                "rubrique": 'CINEMA · TOEI',
                "titre": 'GOD VALLEY ON 6 AUG 2027',
                "accroche": 'Toei announces the Japanese release of One Piece Film God Valley after Jump Festa 2027.',
                "points": [
                    'Opens in Japan on Friday 6 August 2027.',
                    'Teaser with Roger, Garp and Rocks, then sketches by Eiichiro Oda.',
                    'No international date announced so far.',
                ],
                "source": 'SOURCE: TOEI · 21 DEC 2026',
                "pied": 'LET’S PLAY · TODAY’S STORIES',
            },
            "ar": {
                "rubrique": 'سينما · TOEI',
                "titre": 'GOD VALLEY في 6 أغسطس',
                "accroche": 'تعلن Toei عن عرض One Piece Film God Valley في اليابان بعد Jump Festa 2027.',
                "points": [
                    'العرض في اليابان يوم الجمعة 6 أغسطس 2027.',
                    'مقطع تشويقي يُظهر Roger و Garp و Rocks، ثم رسومات المؤلف.',
                    'لم يُعلن أي موعد دولي حتى الآن.',
                ],
                "source": 'المصدر: TOEI · 21.12.2026',
            },
        },
    },
    {
        "slug": "tech",
        "index": 4,
        "asset": "band-1222-windows.jpg",
        "focus": 0.4,
        "langues": {
            "fr": {
                "rubrique": 'TECH · MICROSOFT',
                "titre": 'WINDOWS 11 · BUILD 28120',
                "accroche": 'La dernière build Insider de l’année sort le 21 décembre sur le canal Experimental (26H1).',
                "points": [
                    'Sous-titres en direct lisibles sur plage braille via le Narrateur.',
                    'Bluetooth LE Audio : stéréo pleine bande avec le micro actif.',
                    'Recherche : calculs, conversions et nouvelles actions.',
                ],
                "source": 'SOURCE : MICROSOFT · WINDOWS INSIDER · 21.12.2026',
                "pied": 'LET’S PLAY · ACTUS DU JOUR',
            },
            "en": {
                "rubrique": 'TECH · MICROSOFT',
                "titre": 'WINDOWS 11 · BUILD 28120',
                "accroche": 'The year’s last Insider build ships on 21 December in the Experimental (26H1) channel.',
                "points": [
                    'Live captions readable on Braille displays through Narrator.',
                    'Bluetooth LE Audio: full-range stereo with the mic on.',
                    'Search: calculations, conversions and new actions.',
                ],
                "source": 'SOURCE: MICROSOFT · WINDOWS INSIDER · 21 DEC 2026',
                "pied": 'LET’S PLAY · TODAY’S STORIES',
            },
            "ar": {
                "rubrique": 'تقنية · MICROSOFT',
                "titre": 'WINDOWS 11 · الإصدار 28120',
                "accroche": 'صدر آخر إصدار Insider لهذا العام في 21 ديسمبر على قناة Experimental (26H1).',
                "points": [
                    'ترجمة مباشرة تُقرأ على شاشات برايل عبر «الراوي».',
                    'صوت مجسم كامل النطاق مع تشغيل الميكروفون في LE Audio.',
                    'البحث: حسابات وتحويلات وإجراءات جديدة.',
                ],
                "source": 'المصدر: MICROSOFT · WINDOWS INSIDER · 21.12.2026',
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
            nom = f"2026-12-22-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
