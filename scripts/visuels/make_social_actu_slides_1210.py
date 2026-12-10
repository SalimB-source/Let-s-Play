#!/usr/bin/env python3
"""Cinq slides « une actu, une image » — édition du 10.12.2026.

Complète `make_social_3_actus.py` (le récapitulatif) par **quatre slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides.py               # les douze
    python3 scripts/visuels/make_social_actu_slides.py --lang fr     # quatre
    python3 scripts/visuels/make_social_actu_slides.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-10-slide-1-gaming-{fr,en,ar}.png     Professor Layton · sortie
    2026-12-10-slide-2-gaming-{fr,en,ar}.png     Stage Tour · lancement
    2026-12-10-slide-3-gaming2-{fr,en,ar}.png    The Game Awards · ce soir
    2026-12-10-slide-4-cinema-{fr,en,ar}.png     JonBenét Ramsey · Netflix
    2026-12-10-slide-5-tech-{fr,en,ar}.png       Gemini · agent et minis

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

EDITION = "10.12.2026"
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
        "asset": "gaming-layton.jpg",
        "focus": 0.40,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "PROFESSOR LAYTON",
                "accroche": "Le Nouveau Monde à vapeur sort aujourd’hui, "
                            "et pour la première fois hors de Nintendo seul.",
                "points": [
                    "Switch, Switch 2, PS5 et Steam le même jour : une "
                    "première pour la série principale.",
                    "Layton rejoint Luke à Steam Bison, ville de vapeur ; "
                    "énigmes signées QuizKnock.",
                    "7 920 yens, 64,99 dollars, 13 Go sur Switch 2 ; thème "
                    "de Joe Hisaishi chanté par Lilas.",
                ],
                "source": "SOURCE : LAYTON.JP · 10.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "PROFESSOR LAYTON",
                "accroche": "The New World of Steam is out today, and for the "
                            "first time outside Nintendo alone.",
                "points": [
                    "Switch, Switch 2, PS5 and Steam on the same day: a "
                    "first for the main series.",
                    "Layton joins Luke in Steam Bison, a steam town; puzzles "
                    "written by QuizKnock.",
                    "7,920 yen, $64.99, 13 GB on Switch 2; a Joe Hisaishi "
                    "theme sung by Lilas.",
                ],
                "source": "SOURCE: LAYTON.JP · 10 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "البروفيسور لايتون",
                "accroche": "«العالم الجديد للبخار» يصدر اليوم، وللمرّة الأولى "
                            "خارج Nintendo وحدها.",
                "points": [
                    "Switch · Switch 2 · PS5 · Steam في اليوم نفسه: أوّل "
                    "مرّة في السلسلة الرئيسية.",
                    "لايتون يلتحق بلوك في ستيم بايسون، مدينة البخار؛ "
                    "والألغاز بتوقيع QuizKnock.",
                    "7 920 ينًا · 64,99 دولارًا · 13 غيغابايت على Switch 2؛ "
                    "وثيمة لجو هيسايشي بأداء Lilas.",
                ],
                "source": "المصدر: LAYTON.JP · 10.12.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "gaming-stage-tour.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "STAGE TOUR",
                "accroche": "RedOctane, l’éditeur du premier Guitar Hero, "
                            "remet une pièce dans le jeu de rythme.",
                "points": [
                    "95 morceaux sur six décennies, plus de 180 guitares "
                    "Gibson sous licence.",
                    "Un mode Arcade jouable à la manette ou au clavier, sans "
                    "instrument en plastique.",
                    "39,99 dollars en numérique ; bundles de 129,99 à "
                    "349,99 dollars aux États-Unis.",
                ],
                "source": "SOURCE : STAGETOUR.COM · 10.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "STAGE TOUR",
                "accroche": "RedOctane, the publisher of the first Guitar "
                            "Hero, puts another coin in the rhythm game.",
                "points": [
                    "95 tracks across six decades, more than 180 licensed "
                    "Gibson guitars.",
                    "An Arcade mode playable on a gamepad or keyboard, with "
                    "no plastic instrument.",
                    "$39.99 digitally; bundles from $129.99 to $349.99 in "
                    "the United States.",
                ],
                "source": "SOURCE: STAGETOUR.COM · 10 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "ستايج تور",
                "accroche": "RedOctane، ناشرة أوّل Guitar Hero، تعيد الحياة "
                            "إلى لعبة الإيقاع.",
                "points": [
                    "95 مقطوعة على ستّة عقود، وأكثر من 180 غيتار Gibson "
                    "بترخيص.",
                    "نمط Arcade يُلعب بذراع التحكّم أو لوحة المفاتيح، دون "
                    "آلة بلاستيكية.",
                    "39,99 دولارًا رقميًّا؛ والحِزَم من 129,99 إلى 349,99 "
                    "دولارًا في الولايات المتحدة.",
                ],
                "source": "المصدر: STAGETOUR.COM · 10.12.2026",
            },
        },
    },
    {
        "slug": "gaming3",
        "index": 3,
        "asset": "gaming-tga.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "THE GAME AWARDS",
                "accroche": "La cérémonie se tient ce soir à Los Angeles, pour "
                            "la première fois aussi sur Disney+ et Roblox.",
                "points": [
                    "GTA VI mène avec huit nominations, devant Resident Evil "
                    "Requiem et CONTROL Resonant (six).",
                    "Pré-show à 16 h 30 PT, show à 17 h : 1 h 30 et 2 h du "
                    "matin à Alger.",
                    "171 millions de vues en direct pour l’édition 2025, "
                    "selon l’organisation.",
                ],
                "source": "SOURCE : THEGAMEAWARDS.COM · 10.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "THE GAME AWARDS",
                "accroche": "The ceremony takes place tonight in Los Angeles, "
                            "and for the first time on Disney+ and Roblox too.",
                "points": [
                    "GTA VI leads with eight nominations, ahead of Resident "
                    "Evil Requiem and CONTROL Resonant (six).",
                    "Pre-show at 4:30 pm PT, show at 5 pm: 1:30 am and 2 am "
                    "in Algiers.",
                    "171 million livestream views for the 2025 edition, "
                    "according to the organisation.",
                ],
                "source": "SOURCE: THEGAMEAWARDS.COM · 10 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "ذا غيم أووردز",
                "accroche": "الحفل هذه الليلة في لوس أنجلوس، وللمرّة الأولى "
                            "أيضًا على Disney+ وداخل Roblox.",
                "points": [
                    "GTA VI يتصدّر بثمانية ترشيحات، أمام Resident Evil "
                    "Requiem · CONTROL Resonant (ستّة لكل منهما).",
                    "حفل تمهيدي 16:30 PT والعرض 17:00: 1:30 و2:00 صباحًا "
                    "في الجزائر.",
                    "171 مليون مشاهدة مباشرة لنسخة 2025 بحسب المنظِّمة.",
                ],
                "source": "المصدر: THEGAMEAWARDS.COM · 10.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 4,
        "asset": "cinema-jonbenet.jpg",
        "focus": 0.18,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA",
                "titre": "JONBENÉT RAMSEY",
                "accroche": "Netflix met en ligne ce soir les huit épisodes "
                            "d’un dossier jamais résolu depuis 1996.",
                "points": [
                    "Melissa McCarthy et Clive Owen jouent Patsy et John "
                    "Ramsey ; Emily Mitchell est JonBenét.",
                    "Richard LaGravenese est showrunner, Anne Sewitsky "
                    "réalise ; production 101 Studios.",
                    "Tourné à Calgary en 2024-2025 pour Paramount+, repris "
                    "par Netflix en juillet 2026.",
                ],
                "source": "SOURCE : NETFLIX.COM · 10.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "CINEMA",
                "titre": "JONBENÉT RAMSEY",
                "accroche": "Netflix releases tonight the eight episodes of a "
                            "case never solved since 1996.",
                "points": [
                    "Melissa McCarthy and Clive Owen play Patsy and John "
                    "Ramsey; Emily Mitchell is JonBenét.",
                    "Richard LaGravenese is showrunner, Anne Sewitsky "
                    "directs; 101 Studios produces.",
                    "Shot in Calgary in 2024-2025 for Paramount+, picked up "
                    "by Netflix in July 2026.",
                ],
                "source": "SOURCE: NETFLIX.COM · 10 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "سينما",
                "titre": "جونبنيه رامزي",
                "accroche": "Netflix تعرض هذه الليلة الحلقات الثماني من ملفّ "
                            "لم يُحلّ منذ 1996.",
                "points": [
                    "ميليسا مكارثي وكلايف أوين في دور باتسي وجون رامزي؛ "
                    "وإميلي ميتشل في دور جونبنيه.",
                    "ريتشارد لاغرافينيز مشرفًا، وآن سويتسكي مخرجة؛ "
                    "والإنتاج 101 Studios.",
                    "صُوّر في كالغاري بين 2024 و2025 لصالح Paramount+، "
                    "واستحوذت عليه Netflix في يوليو 2026.",
                ],
                "source": "المصدر: NETFLIX.COM · 10.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 5,
        "asset": "tech-gemini-band.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "GEMINI",
                "accroche": "Google ouvre son agent de bureau à toutes les "
                            "organisations, quelle que soit leur taille.",
                "points": [
                    "Des minis personnels et d’équipe, avec une adresse "
                    "vérifiée du type name@agents.entreprise.com.",
                    "Zéro accès par défaut, un badge d’agent, un propriétaire "
                    "humain et des points de validation.",
                    "Claude Opus 5.5 et Sonnet 5.5 activables dès maintenant ; "
                    "modèles OpenAI la semaine suivante.",
                ],
                "source": "SOURCE : WORKSPACE.GOOGLE.COM · 09.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "GEMINI",
                "accroche": "Google opens its office agent to every "
                            "organisation, whatever its size.",
                "points": [
                    "Personal and team minis, with a verified address such as "
                    "name@agents.company.com.",
                    "Zero access by default, an agent badge, a human owner and "
                    "approval checkpoints.",
                    "Claude Opus 5.5 and Sonnet 5.5 can be enabled now; "
                    "OpenAI models the following week.",
                ],
                "source": "SOURCE: WORKSPACE.GOOGLE.COM · 9 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "جيميني",
                "accroche": "Google تفتح وكيل مكتبها لكل المؤسسات، أيًّا كان "
                            "حجمها.",
                "points": [
                    "minis شخصية وفِرَقية، بعنوان موثَّق من نوع "
                    "name@agents.company.com.",
                    "صفر صلاحيات افتراضيًّا، وشارة وكيل، ومالك بشري، ونقاط "
                    "موافقة.",
                    "Claude Opus 5.5 · Sonnet 5.5 قابلان للتفعيل الآن؛ "
                    "ونماذج OpenAI الأسبوع التالي.",
                ],
                "source": "المصدر: WORKSPACE.GOOGLE.COM · 09.12.2026",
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
    parser.add_argument("--slug", choices=["gaming", "gaming2", "gaming3", "tech", "cinema", "tous"],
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
            nom = f"2026-12-10-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
