#!/usr/bin/env python3
"""Cinq slides « une actu, une image » — édition du 13.12.2026.

Complète `make_social_3_actus_1213.py` (le récapitulatif) par **cinq slides
1080 × 1350 (4:5)** qui résument chacun une actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1213.py            # les quinze
    python3 scripts/visuels/make_social_actu_slides_1213.py --lang fr  # cinq
    python3 scripts/visuels/make_social_actu_slides_1213.py --slug tech
    python3 scripts/visuels/make_social_actu_slides_1213.py --out /tmp

Fichiers produits dans `visuels/social/` :

    2026-12-13-slide-1-gaming-{fr,en,ar}.png     PUBG PGC · la finale
    2026-12-13-slide-2-gaming-{fr,en,ar}.png     The Game Awards · palmarès
    2026-12-13-slide-3-gaming-{fr,en,ar}.png     Silver Palace · lancement
    2026-12-13-slide-4-cinema-{fr,en,ar}.png     Tantara · Netflix
    2026-12-13-slide-5-tech-{fr,en,ar}.png       GPT-6.3 Astra · OpenAI

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
numérotés et le rappel de la source. Version arabe en RTL (texte composé via
HarfBuzz, voir `arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée (`src/news/daily/2026-12-13.js`)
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

EDITION = "13.12.2026"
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
        "asset": "band-1213-pgc.jpg",
        "focus": 0.55,
        "langues": {
            "fr": {
                "rubrique": "GAMING · ESPORT",
                "titre": "PUBG PGC",
                "accroche": "La finale du championnat du monde se joue ce "
                            "dimanche à Istanbul.",
                "points": [
                    "Seize équipes, quinze matchs en trois jours, sans remise "
                    "à zéro des points.",
                    "1,5 million de dollars de dotation de base : 500 000 "
                    "pour le champion.",
                    "Dernière journée à 9 h UTC, 10 h à Alger ; S2G joue à "
                    "domicile.",
                ],
                "source": "SOURCE : PUBGESPORTS.COM · 13.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · ESPORTS",
                "titre": "PUBG PGC",
                "accroche": "The world championship final is played this "
                            "Sunday in Istanbul.",
                "points": [
                    "Sixteen teams, fifteen matches over three days, with no "
                    "points reset.",
                    "$1.5 million base prize pool: $500,000 for the champion.",
                    "Final day at 09:00 UTC, 10:00 in Algiers; S2G plays at "
                    "home.",
                ],
                "source": "SOURCE: PUBGESPORTS.COM · 13 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · رياضة إلكترونية",
                "titre": "PUBG PGC",
                "accroche": "نهائي بطولة العالم يُقام هذا الأحد في إسطنبول.",
                "points": [
                    "ستة عشر فريقًا، وخمس عشرة مباراة في ثلاثة أيام، دون "
                    "تصفير النقاط.",
                    "1,5 مليون دولار جوائز أساسية: 500 ألف للبطل.",
                    "آخر يوم عند 9:00 UTC، أي 10:00 في الجزائر؛ وS2G يلعب "
                    "على أرضه.",
                ],
                "source": "المصدر: PUBGESPORTS.COM · 13.12.2026",
            },
        },
    },
    {
        "slug": "gaming2",
        "index": 2,
        "asset": "gaming-tga.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "GAMING · PALMARÈS",
                "titre": "THE GAME AWARDS",
                "accroche": "GTA VI sacré jeu de l’année, avec huit trophées "
                            "sur neuf nominations.",
                "points": [
                    "Jeu de l’année, réalisation, narration, bande-son et "
                    "design sonore pour Rockstar.",
                    "Manni L. Perez remporte l’interprétation ; le prix du "
                    "public revient aussi au jeu.",
                    "Seule la direction artistique échappe : le remake "
                    "d’Ocarina of Time la gagne.",
                ],
                "source": "SOURCE : THEGAMEAWARDS.COM · 13.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · RESULTS",
                "titre": "THE GAME AWARDS",
                "accroche": "GTA VI crowned Game of the Year, with eight "
                            "trophies out of nine nominations.",
                "points": [
                    "Game of the Year, Game Direction, Narrative, Score and "
                    "Audio Design for Rockstar.",
                    "Manni L. Perez wins Best Performance; the Players’ Voice "
                    "award goes to the game too.",
                    "Only art direction escapes it: the Ocarina of Time "
                    "remake takes it.",
                ],
                "source": "SOURCE: THEGAMEAWARDS.COM · 13 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · نتائج",
                "titre": "ذا غيم أووردز",
                "accroche": "تتويج GTA VI بلعبة العام، بثماني جوائز من تسعة "
                            "ترشيحات.",
                "points": [
                    "لعبة العام، والإخراج، والسرد، والموسيقى، وتصميم الصوت "
                    "لصالح Rockstar.",
                    "مانّي ل. بيريز تنال جائزة الأداء؛ وجائزة الجمهور تعود "
                    "إلى اللعبة أيضًا.",
                    "الإخراج الفني وحده أفلت: ناله ريميك Ocarina of Time.",
                ],
                "source": "المصدر: THEGAMEAWARDS.COM · 13.12.2026",
            },
        },
    },
    {
        "slug": "gaming3",
        "index": 3,
        "asset": "band-1213-silver.jpg",
        "focus": 0.25,
        "langues": {
            "fr": {
                "rubrique": "GAMING · MONDE OUVERT",
                "titre": "SILVER PALACE",
                "accroche": "Le jeu de détective d’Elementa sort le "
                            "14 décembre à 3 h UTC.",
                "points": [
                    "PC, PS5, iOS et Android le même jour ; pré-téléchargement "
                    "ouvert depuis le 11.",
                    "35 millions de pré-inscriptions revendiquées, tous les "
                    "paliers de récompenses débloqués.",
                    "Un monde ouvert sous Unreal Engine 5, douze langues, "
                    "sans l’arabe.",
                ],
                "source": "SOURCE : SILVERPALACE.ELEMENTAGAMES.COM · 13.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "GAMING · OPEN WORLD",
                "titre": "SILVER PALACE",
                "accroche": "Elementa’s detective game launches on "
                            "14 December at 03:00 UTC.",
                "points": [
                    "PC, PS5, iOS and Android the same day; pre-download open "
                    "since 11 December.",
                    "35 million pre-registrations claimed, every reward "
                    "milestone unlocked.",
                    "An open world on Unreal Engine 5, twelve languages, "
                    "without Arabic.",
                ],
                "source": "SOURCE: SILVERPALACE.ELEMENTAGAMES.COM · 13 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "ألعاب · عالم مفتوح",
                "titre": "سيلفر بالاس",
                "accroche": "لعبة التحقيق من Elementa تصدر في 14 ديسمبر عند "
                            "3:00 UTC.",
                "points": [
                    "PC · PS5 · iOS · Android في اليوم نفسه؛ والتحميل المسبق "
                    "مفتوح منذ 11.",
                    "35 مليون تسجيل مسبق معلن، وكل مراحل المكافآت مفتوحة.",
                    "عالم مفتوح على Unreal Engine 5، باثنتي عشرة لغة، دون "
                    "العربية.",
                ],
                "source": "المصدر: SILVERPALACE.ELEMENTAGAMES.COM · 13.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 4,
        "asset": "band-1213-tantara.jpg",
        "focus": 0.20,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA & SÉRIES · NETFLIX",
                "titre": "TANTARA",
                "accroche": "Les huit premiers épisodes sont en ligne depuis "
                            "le 11 décembre.",
                "points": [
                    "Song Hye-kyo et Gong Yoo, leur première collaboration, "
                    "dans vingt ans de spectacle coréen.",
                    "22 épisodes en trois parties : 11, 18 et 25 décembre, à "
                    "9 h à Alger.",
                    "En Corée du Sud, les 22 épisodes sont classés 19+.",
                ],
                "source": "SOURCE : ABOUT.NETFLIX.COM · 13.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "CINEMA & SERIES · NETFLIX",
                "titre": "TANTARA",
                "accroche": "The first eight episodes have been online since "
                            "11 December.",
                "points": [
                    "Song Hye-kyo and Gong Yoo, their first collaboration, "
                    "across twenty years of Korean showbiz.",
                    "22 episodes in three parts: 11, 18 and 25 December, at "
                    "09:00 in Algiers.",
                    "In South Korea, all 22 episodes are rated 19+.",
                ],
                "source": "SOURCE: ABOUT.NETFLIX.COM · 13 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "سينما ومسلسلات · نتفليكس",
                "titre": "تانتارا",
                "accroche": "الحلقات الثماني الأولى متاحة منذ 11 ديسمبر.",
                "points": [
                    "سونغ هي-كيو وغونغ يو، في أول تعاون بينهما، عبر عشرين "
                    "سنة من صناعة الترفيه الكورية.",
                    "22 حلقة في ثلاثة أجزاء: 11 و18 و25 ديسمبر، عند 9:00 في "
                    "الجزائر.",
                    "في كوريا الجنوبية، الحلقات الـ22 كلها مصنّفة +19.",
                ],
                "source": "المصدر: ABOUT.NETFLIX.COM · 13.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 5,
        "asset": "band-1213-astra.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "TECH · OPENAI",
                "titre": "GPT-6.3 ASTRA",
                "accroche": "OpenAI publie un modèle qui perçoit le son et "
                            "le mouvement sans transcription.",
                "points": [
                    "Mode persistant dans Codex et l’API : plus de vingt-quatre "
                    "heures sur une même tâche.",
                    "Tarifs inchangés : 8 dollars en entrée, 40 en sortie, "
                    "par million de jetons.",
                    "La fiche de sûreté le place au seuil critique en "
                    "cybersécurité.",
                ],
                "source": "SOURCE : OPENAI.COM · 11.12.2026",
                "pied": "LET’S PLAY · ACTUS DU JOUR",
            },
            "en": {
                "rubrique": "TECH · OPENAI",
                "titre": "GPT-6.3 ASTRA",
                "accroche": "OpenAI ships a model that perceives sound and "
                            "motion without a transcript.",
                "points": [
                    "Persistent mode in Codex and the API: more than "
                    "twenty-four hours on a single task.",
                    "Pricing unchanged: $8 input, $40 output, per million "
                    "tokens.",
                    "The safety card places it at the critical threshold for "
                    "cybersecurity.",
                ],
                "source": "SOURCE: OPENAI.COM · 11 DEC 2026",
                "pied": "LET’S PLAY · TODAY’S STORIES",
            },
            "ar": {
                "rubrique": "تقنية · OpenAI",
                "titre": "GPT-6.3 أسترا",
                "accroche": "OpenAI تنشر نموذجًا يدرك الصوت والحركة دون نسخ "
                            "نصّي.",
                "points": [
                    "وضع مستمر في Codex والواجهة البرمجية: أكثر من أربع "
                    "وعشرين ساعة على مهمة واحدة.",
                    "التسعير ثابت: 8 دولارات إدخالًا و40 إخراجًا لكل مليون "
                    "رمز.",
                    "نشرة السلامة تضعه عند العتبة الحرجة في الأمن السيبراني.",
                ],
                "source": "المصدر: OPENAI.COM · 11.12.2026",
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
    parser.add_argument("--slug", choices=["gaming", "gaming2", "gaming3", "cinema", "tech", "tous"],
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
            nom = f"2026-12-13-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
