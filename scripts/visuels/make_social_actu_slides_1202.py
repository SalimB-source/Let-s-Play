#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 02.12.2026.

Complète `make_social_3_actus_1202.py` (le récapitulatif) par **trois slides
1080 × 1350 (4:5)**, une par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1202.py               # les neuf
    python3 scripts/visuels/make_social_actu_slides_1202.py --lang fr     # trois
    python3 scripts/visuels/make_social_actu_slides_1202.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides_1202.py --out /tmp

Fichiers produits dans `visuels/social/` (trois actus × trois langues) :

    2026-12-02-slide-1-gaming-{fr,en,ar}.png    Gears of War: E-Day — saison 2 « Legacy »
    2026-12-02-slide-2-cinema-{fr,en,ar}.png    Trinity sur Netflix
    2026-12-02-slide-3-tech-{fr,en,ar}.png      NVIDIA Nemotron 4 — annoncé, pas sorti

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
précédés d'un **losange** (aucune numérotation) et le rappel de la source
officielle. Version arabe en RTL (texte composé via HarfBuzz, voir
`arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-02.js`) et de ses traductions : une image datée ne se
régénère pas depuis le site.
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
INK = (79, 52, 148)         # #4F3494 — violet Let's Play
BAR = (247, 217, 0)         # #f7d900 — jaune
TITLE = (231, 253, 82)      # #e7fd52 — vert acide
WHITE = (255, 255, 255)
MUTED = (196, 184, 230)     # lilas — texte secondaire
RULE = (140, 118, 208)
NUMBER_INK = (36, 22, 72)

EDITION = "02.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "gaming",
        "index": 1,
        "asset": "gaming-gta-6-time.jpg",
        "focus": 0.32,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "GTA 6 EN TÊTE",
                "accroche": "TIME place GTA VI premier de son classement des dix meilleurs jeux de 2026. "
                            "Un ordre de rédaction, pas un prix.",
                "points": [
                    "Le top dix : GTA VI, 007 First Light, Cairn, The Blood of "
                    "Dawnwalker, Control Resonant, Castlevania, MARVEL Tokon, "
                    "Resident Evil Requiem, Wolverine et Lego Batman.",
                    "TIME détaille la relation entre Jason Duval et Lucia Caminos, les tâches "
                    "domestiques et le sommeil qui pèsent sur les missions, plutôt que la "
                    "seule escalade criminelle.",
                    "Le magazine signe aussi le bilan de l’année : fin du physique "
                    "PlayStation en 2028, Physint repris par Xbox, EA ferme BioWare.",
                ],
                "source": "SOURCE : TIME.COM · ARTICLE DU 01.12.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "GTA 6 FIRST",
                "accroche": "TIME puts GTA VI first in its ten best games of 2026. "
                            "A newsroom order, not an award.",
                "points": [
                    "The top ten: GTA VI, 007 First Light, Cairn, The Blood of Dawnwalker, "
                    "Control Resonant, Castlevania: Belmont’s Curse, MARVEL Tokon, "
                    "Resident Evil Requiem, Marvel’s Wolverine and Lego Batman.",
                    "TIME details the relationship between Jason Duval and Lucia Caminos, the "
                    "household chores and the sleep schedule that weigh on missions, rather "
                    "than criminal escalation alone.",
                    "The magazine also sums up the industry’s year: the end of PlayStation "
                    "physical games in 2028, Xbox taking over Physint, EA shutting BioWare.",
                ],
                "source": "SOURCE: TIME.COM · ARTICLE OF 01.12.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "GTA 6 في الصدارة",
                "accroche": "تضع TIME لعبة GTA VI في صدارة قائمتها لأفضل عشر ألعاب في 2026. "
                            "ترتيب تحريري لا جائزة.",
                "points": [
                    "القائمة: GTA VI ثم 007 First Light ثم Cairn ثم The Blood of Dawnwalker "
                    "ثم Control Resonant ثم Castlevania ثم MARVEL Tokon ثم Resident Evil "
                    "Requiem ثم Wolverine ثم Lego Batman.",
                    "تتوقّف المجلة عند علاقة جيسون ولوسيا، والأعمال المنزلية والنوم الذي "
                    "يثقل المهام، بدل التصعيد الإجرامي وحده.",
                    "وتلخّص المجلة سنة الصناعة: نهاية الألعاب المادية على PlayStation في "
                    "2028، وانتقال Physint إلى Xbox، وإغلاق EA لـ BioWare.",
                ],
                "source": "المصدر: TIME.COM · مقال 01.12.2026",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 2,
        "asset": "cinema-in-a-holidaze.jpg",
        "focus": 0.42,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA & SÉRIES",
                "titre": "UN NOËL SANS FIN",
                "accroche": "Netflix met en ligne ce 2 décembre la comédie romantique "
                            "In a Holidaze, avec Maddie Ziegler et Rob Lowe.",
                "points": [
                    "Le film adapte le roman de Christina Lauren, publié en 2020 : une boucle "
                    "temporelle où la même journée de Noël recommence jusqu’à ce que "
                    "l’héroïne avoue ses sentiments.",
                    "Tiffany Paulsen signe la réalisation ; la distribution réunit Graham "
                    "Phillips, Elias Kacavas, Patton Oswalt et Jackie Sandler.",
                    "La fiche consultée depuis l’Algérie affiche le titre et le résumé "
                    "anglais : la disponibilité et les langues dépendent du pays.",
                ],
                "source": "SOURCE : NETFLIX.COM · FICHE DU 02.12.2026",
            },
            "en": {
                "rubrique": "FILM & TV",
                "titre": "IN A HOLIDAZE",
                "accroche": "Netflix releases the time-loop romantic comedy In a Holidaze "
                            "on 2 December, with Maddie Ziegler and Rob Lowe.",
                "points": [
                    "The film adapts Christina Lauren’s 2020 novel: the same Christmas Day "
                    "starts over until the heroine confesses her feelings.",
                    "Tiffany Paulsen directs; the cast includes Graham Phillips, Elias "
                    "Kacavas, Patton Oswalt and Jackie Sandler.",
                    "The page read from Algeria shows the English title and synopsis: "
                    "availability and languages depend on the country.",
                ],
                "source": "SOURCE: NETFLIX.COM · PAGE OF 02.12.2026",
            },
            "ar": {
                "rubrique": "سينما ومسلسلات",
                "titre": "عيد بلا نهاية",
                "accroche": "تعرض Netflix في 2 ديسمبر الكوميديا الرومانسية In a Holidaze "
                            "مع مادي زيغلر وروب لو.",
                "points": [
                    "يقتبس الفيلم رواية كريستينا لورين الصادرة في 2020: حلقة زمنية يعود "
                    "فيها يوم العيد نفسه حتى تعترف البطلة بمشاعرها.",
                    "تيفاني بولسن توقّع الإخراج، ويشارك في التمثيل غراهام فيليبس وإلياس "
                    "كاكافاس وباتون أوزوالد وجاكي ساندلر.",
                    "الصفحة التي اطّلعنا عليها من الجزائر تعرض العنوان والملخّص بالإنكليزية: "
                    "الإتاحة واللغات تتوقّفان على البلد.",
                ],
                "source": "المصدر: NETFLIX.COM · صفحة 02.12.2026",
            },
        },
    },
    {
        "slug": "tech",
        "index": 3,
        "asset": "tech-cellgemma.jpg",
        "focus": 0.45,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "CELLGEMMA",
                "accroche": "Google DeepMind publie un modèle ouvert qui prédit la réponse "
                            "des cellules aux traitements.",
                "points": [
                    "CellGemma est bâti sur Gemma 4 E4B, entraîné sur plus de 564 millions "
                    "d’états cellulaires et diffusé sous licence Apache 2.0, exécutable sur "
                    "un seul GPU de station de travail.",
                    "Une expérience contre la résistance aux CAR T ciblant GPNMB a éliminé "
                    "des cellules tumorales en laboratoire, sur lignées cellulaires.",
                    "Le résultat est in vitro et les 32 benchmarks viennent d’un rapport de "
                    "développeur : c’est une piste de recherche, pas un traitement.",
                ],
                "source": "SOURCE : BLOG.GOOGLE · BILLET DU 01.12.2026",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "CELLGEMMA",
                "accroche": "Google DeepMind releases an open model that predicts how cells "
                            "respond to treatments.",
                "points": [
                    "CellGemma is built on Gemma 4 E4B, trained on more than 564 million cell "
                    "states and released under Apache 2.0, runnable on a single workstation GPU.",
                    "An experiment against resistance to GPNMB-targeting CAR T cells cleared "
                    "tumour cells in the lab, on cell lines.",
                    "The result is in vitro and the 32 benchmarks come from a developer "
                    "report: this is a research lead, not a treatment.",
                ],
                "source": "SOURCE: BLOG.GOOGLE · POST OF 01.12.2026",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "سيلجيمّا",
                "accroche": "تنشر Google DeepMind نموذجًا مفتوحًا يتوقّع استجابة الخلايا "
                            "للعلاجات.",
                "points": [
                    "بُني CellGemma على Gemma 4 E4B ودُرّب على أكثر من 564 مليون حالة خلوية، "
                    "وصدر برخصة Apache 2.0 ويعمل على وحدة معالجة رسومية واحدة.",
                    "التجربة ضد مقاومة علاج CAR T الموجّه إلى GPNMB أزالت خلايا سرطانية في "
                    "المختبر، على سلالات خلوية.",
                    "النتيجة مخبرية، والمعايير الاثنان والثلاثون من تقرير مطوّر: مسار بحثي "
                    "لا علاج.",
                ],
                "source": "المصدر: BLOG.GOOGLE · تدوينة 01.12.2026",
            },
        },
    },
]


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

    img = fond(slide["index"])

    # 1. Bande illustrée du haut.
    tile = bandeau(slide["asset"], (W, PHOTO_H), slide["focus"])
    if tile is not None:
        img.paste(tile, (0, PHOTO_TOP))
    # Sans vignette (l'actu tech n'a qu'une page de texte), on ne garde pas une
    # bande vide de 520 px : le titre remonte sur une bande courte.
    bas_bande = PHOTO_TOP + PHOTO_H if tile is not None else PHOTO_TOP + 250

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
        f_rubrique.draw(img, (texte_x, bas_bande - 166), data["rubrique"],
                        MUTED, anchor=ancre)
        # Titre purement latin (« AGA 2026 », « 14TH ») : composé en Anton,
        # jamais par le moteur bidi arabe, qui inverserait « AGA 2026 ».
        if re.search(r"[\u0600-\u06FF]", data["titre"]):
            f_titre.draw(img, (texte_x, bas_bande - 132), data["titre"],
                         TITLE, anchor=ancre)
        else:
            draw.text((texte_x, bas_bande - 132), data["titre"],
                      font=latin("Anton.ttf", 82), fill=TITLE, anchor=ancre)
    else:
        draw.text((texte_x, bas_bande - 168), data["rubrique"],
                  font=f_rubrique, fill=MUTED)
        draw.text((texte_x, bas_bande - 132), data["titre"],
                  font=f_titre, fill=TITLE)

    # 3. Accroche. Un peu plus bas que dans le gabarit du 01.12 : sur les
    #    accroches de deux lignes, la première puce collait au dernier mot.
    y = bas_bande + 58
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
    #    La zone est mesurée avant d'être dessinée : trois points de deux à trois
    #    lignes débordaient sur le pied en 27 px. On part de la zone libre pour
    #    choisir la plus grande taille qui tienne, jamais l'inverse.
    points = data["points"]
    zone_haut = y + 52
    zone_bas = 1188
    disponibles = zone_bas - zone_haut
    px_rtl, px_ltr = 116, 116
    largeur_point = (W - px_ltr - 64) if not rtl else (W - px_rtl - 64)
    choisie = None
    for taille in (27, 26, 25, 24, 23, 22, 21):
        f = f_point if taille == 27 else (
            ArabicText(FONTS / "Tajawal-Regular.ttf", taille) if rtl
            else latin("Inter-400.ttf", taille)
        )
        interligne = round(taille * 1.48)
        blocs = []
        for point in points:
            lignes = (f.wrap(point, largeur_point) if rtl
                      else wrap_latin(point, f, largeur_point, draw))
            blocs.append(lignes)
        hauteur = sum(len(b) * interligne + 28 for b in blocs)
        if hauteur <= disponibles:
            choisie = (f, interligne, blocs)
            break
    if choisie is None:
        f, interligne, blocs = f_point, round(27 * 1.48), [
            (f_point.wrap(p, largeur_point) if rtl else wrap_latin(p, f_point, largeur_point, draw))
            for p in points
        ]
    else:
        f, interligne, blocs = choisie
    # L'air qui reste est réparti entre les points : un slide de trois points
    # courts ne laisse pas un vide de 300 px en bas.
    hauteur = sum(len(b) * interligne for b in blocs) + 28 * len(blocs)
    air = max(0, min(64, (disponibles - hauteur) / max(1, len(blocs))))
    ecart = 28 + air

    for lignes in blocs:
        cx = W - 68 if rtl else 68
        cy = y + 22
        r = 15
        draw.polygon(
            [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)], fill=BAR
        )
        draw.polygon(
            [(cx, cy - 5), (cx + 5, cy), (cx, cy + 5), (cx - 5, cy)], fill=INK
        )
        for ligne in lignes:
            if rtl:
                f.draw(img, (W - px_rtl, y + 2), ligne, WHITE, anchor="ra")
            else:
                draw.text((px_ltr, y + 2), ligne, font=f, fill=WHITE)
            y += interligne
        y += ecart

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
    parser.add_argument("--slug", choices=["gaming", "cinema", "tech", "tous"],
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
            nom = f"2026-12-02-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
