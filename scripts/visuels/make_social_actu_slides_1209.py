#!/usr/bin/env python3
"""Quatre slides « une actu, une image » — édition du 09.12.2026.

Complète `make_social_3_actus.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides.py               # les douze
    python3 scripts/visuels/make_social_actu_slides.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-09-slide-1-gaming-{fr,en,ar}.png     Riders Republic · Switch 2
    2026-12-09-slide-2-gaming-{fr,en,ar}.png     Arkheron · fin de service
    2026-12-09-slide-3-cinema-{fr,en,ar}.png     Maxton Hall · saison 3
    2026-12-09-slide-4-tech-{fr,en,ar}.png       Anthropic · cryptanalyse

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
numérotés et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-08.js`)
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

EDITION = "09.12.2026"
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
        "asset": "gaming-riders-republic-switch-2.jpg",
        "focus": 0.42,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "RIDERS REPUBLIC",
                "accroche": "Le terrain de jeu extrême d’Ubisoft arrive sur "
                            "Switch 2, cinq ans après les autres plateformes.",
                "points": [
                    "Switch 2 aujourd’hui, en téléchargement sur l’eShop : "
                    "vélo, ski et wingsuit dans les parcs nationaux.",
                    "Mode Nomad hors ligne le même jour partout : exploration "
                    "libre, carrières solo et personnalisation.",
                    "Le jeu reste à services : boutique, saisons, sponsors, "
                    "multijoueur et événements restent en ligne.",
                ],
                "source": "SOURCE : NEWS.UBISOFT.COM · 20.10.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "RIDERS REPUBLIC",
                "accroche": "Ubisoft’s extreme-sports playground arrives on "
                            "Switch 2, five years after the other platforms.",
                "points": [
                    "Switch 2 today, as an eShop download: bikes, skis and "
                    "wingsuits across the US national parks.",
                    "Nomad offline mode the same day everywhere: free "
                    "exploration, solo careers and customisation.",
                    "It stays a live game: shop, seasons, sponsors, "
                    "multiplayer and events still need a connection.",
                ],
                "source": "SOURCE: NEWS.UBISOFT.COM · 20 OCT 2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "رايدرز ريبابليك",
                "accroche": "ساحة الرياضات القصوى من Ubisoft تصل إلى Switch 2 "
                            "بعد خمس سنوات من المنصّات الأخرى.",
                "points": [
                    "Switch 2 اليوم، تنزيلًا من eShop: دراجة وتزلّج وبدلة "
                    "تحليق في الحدائق الوطنية الأمريكية.",
                    "وضع Nomad دون اتصال في اليوم نفسه: استكشاف ومسارات "
                    "فردية وتخصيص.",
                    "تبقى لعبة خدمات: المتجر والمواسم والرعاة واللعب الجماعي "
                    "تحتاج اتصالًا.",
                ],
                "source": "المصدر: NEWS.UBISOFT.COM · 20.10.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "gaming-arkheron.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "ARKHERON",
                "accroche": "Bonfire Studios ferme dix jours après l’accès "
                            "anticipé de son premier jeu.",
                "points": [
                    "Serveurs arrêtés le 31 décembre ; le studio veut "
                    "rembourser tous les achats, sans calendrier fixé.",
                    "Le Friend Pass ouvre tous les modes gratuitement jusqu’à "
                    "la fermeture, sur Steam, PS5 et Xbox Series.",
                    "Ultime mise à jour ce 9 décembre : Derus et Horizon, "
                    "quinze Éternels en Spires, cosmétiques gratuits.",
                ],
                "source": "SOURCE : ARKHERON.COM · 07.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "ARKHERON",
                "accroche": "Bonfire Studios closes ten days after its first "
                            "game’s early access.",
                "points": [
                    "Servers stop on 31 December; the studio intends to "
                    "refund every purchase, with no fixed schedule.",
                    "The Friend Pass opens every mode for free until "
                    "shutdown, on Steam, PS5 and Xbox Series.",
                    "Final update today, 9 December: Derus and Horizon, "
                    "fifteen Eternals in Spires, free cosmetics.",
                ],
                "source": "SOURCE: ARKHERON.COM · 7 DEC 2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "أركيرون",
                "accroche": "Bonfire Studios يُغلق عشرة أيام بعد الوصول "
                            "المبكر لأول ألعابه.",
                "points": [
                    "الخوادم تتوقّف في 31 ديسمبر؛ والاستوديو يعتزم ردّ كل "
                    "المشتريات دون جدول محدّد.",
                    "Friend Pass يفتح كل الأنماط مجانًا حتى الإغلاق، على "
                    "Steam · PS5 · Xbox Series",
                    "التحديث الأخير اليوم 9 ديسمبر: Derus وHorizon، "
                    "مع خمسة عشر كائنًا في Spires.",
                ],
                "source": "المصدر: ARKHERON.COM · 07.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 3,
        "asset": "cinema-maxton-hall-saison-3.jpg",
        "focus": 0.12,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA",
                "titre": "MAXTON HALL",
                "accroche": "La saison 3 et dernière de la série la plus "
                            "regardée de Prime Video arrive aujourd’hui.",
                "points": [
                    "Deux épisodes ce 9 décembre, puis deux chaque semaine "
                    "jusqu’au final du 23 décembre.",
                    "Six épisodes adaptés de « Save Us » : Ruby, suspendue, "
                    "tente de prouver son innocence avec James.",
                    "Harriet Herbig-Matten et Damian Hardung reviennent ; "
                    "diffusion dans plus de 240 pays et régions.",
                ],
                "source": "SOURCE : ABOUTAMAZON.COM · 09.12.2026",
            },
            "en": {
                "rubrique": "CINEMA",
                "titre": "MAXTON HALL",
                "accroche": "The third and final season of Prime Video’s most "
                            "watched series arrives today.",
                "points": [
                    "Two episodes this 9 December, then two each week until "
                    "the 23 December finale.",
                    "Six episodes adapted from “Save Us”: Ruby, suspended, "
                    "tries to prove her innocence with James.",
                    "Harriet Herbig-Matten and Damian Hardung return; "
                    "streaming in more than 240 countries and regions.",
                ],
                "source": "SOURCE: ABOUTAMAZON.COM · 9 DEC 2026",
            },
            "ar": {
                "rubrique": "سينما",
                "titre": "ماكستون هول",
                "accroche": "الموسم الثالث والأخير من أنجح مسلسلات "
                            "Prime Video يصل اليوم.",
                "points": [
                    "حلقتان في 9 ديسمبر، ثم حلقتان كل أسبوع حتى الخاتمة في "
                    "23 ديسمبر.",
                    "ستّ حلقات مقتبسة من «Save Us»: Ruby الموقوفة تحاول "
                    "إثبات براءتها مع James.",
                    "تعود Harriet Herbig-Matten وDamian Hardung؛ والعرض في "
                    "أكثر من 240 دولة ومنطقة.",
                ],
                "source": "المصدر: ABOUTAMAZON.COM · 09.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 4,
        "asset": "tech-anthropic-cryptanalyse-large.jpg",
        "focus": 0.50,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "ANTHROPIC",
                "accroche": "Anthropic modifie sa politique d’usage : Claude "
                            "ne doit plus casser la cryptographie déployée.",
                "points": [
                    "Interdiction de développer des méthodes nouvelles ou "
                    "améliorées de cassage, schémas dépréciés compris.",
                    "Garde-fous actifs sur Opus 5.5, Fable 5.2 et Mythos 5.2 ; "
                    "moins de 0,006 % des sessions Opus touchées.",
                    "Apprendre, enseigner ou implémenter la cryptographie "
                    "reste permis ; des faux positifs sont admis.",
                ],
                "source": "SOURCE : CLAUDE.COM · 08.12.2026",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "ANTHROPIC",
                "accroche": "Anthropic updates its usage policy: Claude may no "
                            "longer break deployed cryptography.",
                "points": [
                    "No developing new or improved methods of breaking it, "
                    "deprecated schemes included.",
                    "Safeguards live on Opus 5.5, Fable 5.2 and Mythos 5.2; "
                    "under 0.006% of Opus sessions affected.",
                    "Learning, teaching or implementing cryptography stays "
                    "allowed; false positives are admitted.",
                ],
                "source": "SOURCE: CLAUDE.COM · 8 DEC 2026",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "أنثروبيك",
                "accroche": "Anthropic تحدّث سياسة الاستخدام: Claude لا يكسر "
                            "بعد اليوم التشفير المنتشر.",
                "points": [
                    "يُمنع تطوير طرائق جديدة أو محسّنة للكسر، بما فيه "
                    "المخططات المهجورة.",
                    "الضوابط مفعّلة على Opus 5.5 · Fable 5.2 · Mythos 5.2؛ "
                    "وأقلّ من 0,006% من جلسات Opus.",
                    "يبقى التعلّم والتدريس وتنفيذ التشفير مسموحًا؛ وتُقَرّ "
                    "إيجابيات كاذبة.",
                ],
                "source": "المصدر: CLAUDE.COM · 08.12.2026",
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
        draw.text((64, 1272), "LET’S PLAY · ACTUS DU JOUR", font=f_pied, fill=BAR)

    return img


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--out", default=str(ROOT / "visuels" / "social"),
        help="dossier de sortie (défaut : visuels/social)",
    )
    parser.add_argument("--lang", choices=["fr", "en", "ar", "toutes"],
                        default="toutes", help="langue (défaut : les trois)")
    parser.add_argument("--slug", choices=["gaming", "gaming2", "tech", "cinema", "tous"],
                        default="tous", help="actu (défaut : les trois)")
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
            nom = f"2026-12-09-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
