#!/usr/bin/env python3
"""Slides « une actu, une image » — édition du 01.12.2026.

Complète `make_social_3_actus_1130.py` (le récapitulatif) par **trois slides
1080 × 1350 (4:5)**, une par actu, en trois langues :

    python3 scripts/visuels/make_social_actu_slides_1201.py               # les neuf
    python3 scripts/visuels/make_social_actu_slides_1201.py --lang fr     # trois
    python3 scripts/visuels/make_social_actu_slides_1201.py --slug tech   # une actu
    python3 scripts/visuels/make_social_actu_slides_1201.py --out /tmp

Fichiers produits dans `visuels/social/` (trois actus × trois langues) :

    2026-12-01-slide-1-gaming-{fr,en,ar}.png    Gears of War: E-Day — saison 2 « Legacy »
    2026-12-01-slide-2-cinema-{fr,en,ar}.png    Trinity sur Netflix
    2026-12-01-slide-3-tech-{fr,en,ar}.png      NVIDIA Nemotron 4 — annoncé, pas sorti

Structure d'un slide : la vignette de l'actu occupe le haut de l'image (recadrée
en 4:3, assombrie vers le bas), puis le titre, l'accroche, trois points clés
précédés d'un **losange** (aucune numérotation) et le rappel de la source
officielle. Version arabe en RTL (texte composé via HarfBuzz, voir
`arabic_text.py`).

Les faits sont figés ici, repris de l'édition publiée
(`src/news/daily/2026-12-01.js`) et de ses traductions : une image datée ne se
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

EDITION = "01.12.2026"
PHOTO_H = 520               # bande illustrée du haut
PHOTO_TOP = 196


# --------------------------------------------------------------------------
# Contenus : chaque slide = visuel de fond + textes par langue.
# --------------------------------------------------------------------------
SLIDES = [
    {
        "slug": "gaming",
        "index": 1,
        "asset": "gaming-gears-e-day-legacy.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "GAMING",
                "titre": "GEARS E-DAY",
                "accroche": "La saison 2 « Legacy » démarre ce 1er décembre, "
                            "pour les vingt ans de la série.",
                "points": [
                    "Cole Train, Baird, la reine Myrrah et le général RAAM "
                    "rejoignent le multijoueur ; l’annonce officielle date du "
                    "30 novembre, le lancement du 1er décembre.",
                    "Horde Siege accueille la classe Bulwark et son Ballistic "
                    "Ward, l’objectif Terminate et la carte Octus District.",
                    "Raven Down et War Machine reviennent réimaginées à "
                    "Kalona ; Wingman devient permanent. Xbox Series X|S et "
                    "PC via Steam.",
                ],
                "source": "SOURCE : GEARSOFWAR.COM · BILLET DU 30.11.2026",
            },
            "en": {
                "rubrique": "GAMING",
                "titre": "GEARS E-DAY",
                "accroche": "Season 2, “Legacy”, starts this 1 December, for "
                            "the series’ twentieth anniversary.",
                "points": [
                    "Cole Train, Baird, Queen Myrrah and General RAAM join "
                    "multiplayer; the official announcement is dated "
                    "30 November, the launch 1 December.",
                    "Horde Siege gains the Bulwark class and its Ballistic "
                    "Ward, the Terminate objective and the Octus District map.",
                    "Raven Down and War Machine return re-imagined in Kalona; "
                    "Wingman becomes permanent. Xbox Series X|S and PC via "
                    "Steam.",
                ],
                "source": "SOURCE: GEARSOFWAR.COM · POST OF 30.11.2026",
            },
            "ar": {
                "rubrique": "ألعاب",
                "titre": "GEARS E-DAY",
                "accroche": "الموسم الثاني «Legacy» ينطلق في 1 ديسمبر، "
                            "بمناسبة عشرين سنة على السلسلة.",
                "points": [
                    "كول وبيرد والملكة ميرّة والجنرال رام يلتحقون باللعب "
                    "الجماعي؛ الإعلان الرسمي في 30 نوفمبر والانطلاق في "
                    "1 ديسمبر.",
                    "يستقبل Horde Siege صنف Bulwark ودرعه Ballistic Ward، "
                    "وهدف Terminate، وخريطة Octus District.",
                    "تعود Raven Down و War Machine بثوب جديد في Kalona، "
                    "ويصبح Wingman دائمًا. على Xbox Series X|S والحاسوب "
                    "عبر Steam.",
                ],
                "source": "GEARSOFWAR.COM · تدوينة 30.11.2026 · المصدر",
            },
        },
    },
    {
        "slug": "cinema",
        "index": 2,
        "asset": "cinema-trinity-netflix.jpg",
        "focus": 0.30,
        "langues": {
            "fr": {
                "rubrique": "CINÉMA",
                "titre": "TRINITY",
                "accroche": "Les sept épisodes du thriller nucléaire de Jed "
                            "Mercurio arrivent sur Netflix.",
                "points": [
                    "Tous les épisodes le 1er décembre 2026 : une commandante "
                    "de sous-marin, Katherine Decker, et le secrétaire à la "
                    "Défense Webb Preston.",
                    "Richard Madden et Gugu Mbatha-Raw en tête d’affiche ; "
                    "Jed Mercurio, créateur de Bodyguard, écrit et supervise "
                    "la série.",
                    "La fiche officielle annonce sept épisodes et un "
                    "classement TV-MA : le nombre d’épisodes prime sur les "
                    "rumeurs de huit.",
                ],
                "source": "SOURCE : NETFLIX.COM · FICHE DU 01.12.2026",
            },
            "en": {
                "rubrique": "FILM",
                "titre": "TRINITY",
                "accroche": "Jed Mercurio’s nuclear thriller lands on Netflix, "
                            "seven episodes at once.",
                "points": [
                    "Every episode on 1 December 2026: submarine commander "
                    "Katherine Decker and Secretary of Defense Webb Preston.",
                    "Richard Madden and Gugu Mbatha-Raw lead the cast; Jed "
                    "Mercurio, creator of Bodyguard, writes and showruns.",
                    "The official page lists seven episodes and a TV-MA "
                    "rating: that count wins over rumours of eight.",
                ],
                "source": "SOURCE: NETFLIX.COM · PAGE OF 01.12.2026",
            },
            "ar": {
                "rubrique": "سينما",
                "titre": "TRINITY",
                "accroche": "الحلقات السبع من إثارة Jed Mercurio النووية "
                            "تصل إلى نتفليكس.",
                "points": [
                    "كل الحلقات في 1 ديسمبر 2026: قائدة الغوّاصة "
                    "Katherine Decker ووزير الدفاع Webb Preston.",
                    "Richard Madden و Gugu Mbatha-Raw في المقدّمة؛ و Jed "
                    "Mercurio، صاحب Bodyguard، يكتب ويشرف على المسلسل.",
                    "الصفحة الرسمية تعلن سبع حلقات وتصنيف TV-MA: العدد "
                    "المعلن أولى من الشائعات عن ثماني حلقات.",
                ],
                "source": "NETFLIX.COM · صفحة 01.12.2026 · المصدر",
            },
        },
    },
    {
        "slug": "tech",
        "index": 3,
        "asset": "tech-nvidia-nemotron-4.jpg",
        "focus": 0.35,
        "langues": {
            "fr": {
                "rubrique": "TECH",
                "titre": "NEMOTRON 4",
                "accroche": "NVIDIA présente sa famille de modèles ouverts. "
                            "Le premier n’arrive pas tout de suite.",
                "points": [
                    "Nemotron 4 Super ouvre la famille : architecture "
                    "nouvelle, débit jusqu’à cinq fois supérieur selon "
                    "NVIDIA, disponibilité annoncée début 2027.",
                    "Aucun poids ni nombre de paramètres publiés : le modèle "
                    "présenté ce 1er décembre ne se télécharge pas encore.",
                    "Nemotron 3.5 Decision, 8 milliards de paramètres, est "
                    "prévu pour la mi-décembre ; CodonFM 5B est disponible "
                    "maintenant.",
                ],
                "source": "SOURCE : NVIDIA.COM · COMMUNIQUÉ DU 01.12.2026",
            },
            "en": {
                "rubrique": "TECH",
                "titre": "NEMOTRON 4",
                "accroche": "NVIDIA unveils its family of open models. The "
                            "first one is not out yet.",
                "points": [
                    "Nemotron 4 Super opens the family: new architecture, up "
                    "to five times the throughput according to NVIDIA, "
                    "availability announced for early 2027.",
                    "No weights or parameter count published: the model shown "
                    "on 1 December cannot be downloaded yet.",
                    "Nemotron 3.5 Decision, 8 billion parameters, is planned "
                    "for mid-December; CodonFM 5B is available now.",
                ],
                "source": "SOURCE: NVIDIA.COM · RELEASE OF 01.12.2026",
            },
            "ar": {
                "rubrique": "تقنية",
                "titre": "NEMOTRON 4",
                "accroche": "NVIDIA تعرض عائلتها من النماذج المفتوحة. "
                            "أوّلها لم يصدر بعد.",
                "points": [
                    "Nemotron 4 Super يفتح العائلة: معمارية جديدة وإنتاجية "
                    "تصل إلى خمسة أضعاف بحسب NVIDIA، وتوفّر معلن مطلع 2027.",
                    "لم تُنشر أوزان ولا عدد معاملات: النموذج المعروض في "
                    "1 ديسمبر لا يمكن تنزيله بعد.",
                    "Nemotron 3.5 Decision بثمانية مليارات معامل مخطّط له "
                    "منتصف ديسمبر؛ و CodonFM 5B متاح الآن.",
                ],
                "source": "NVIDIA.COM · بيان 01.12.2026 · المصدر",
            },
        },
    },
]


LANG_NAMES = {"fr": "fr", "en": "en", "ar": "ar"}


# --------------------------------------------------------------------------
# Outils de dessin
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

    # 3. Accroche.
    y = bas_bande + 44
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
            nom = f"2026-12-01-slide-{slide['index']}-{slide['slug']}-{lang}.png"
            target = out_dir / nom
            img.save(target, optimize=True)
            print(f"Slide écrit : {target} ({W} × {H})")


if __name__ == "__main__":
    main()
