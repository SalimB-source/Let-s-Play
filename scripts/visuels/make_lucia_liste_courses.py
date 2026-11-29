#!/usr/bin/env python3
"""« La discussion de Lucia » — le fil de messagerie, plein cadre.

Visuel d'humour, hors des actus : la conversation seule, comme une capture
d'écran de messagerie. Lucia demande à **Jason** de passer au marché et lui
donne la liste des courses ; Jason répond qu'ils sont à Vice City, à 7 000 km
de Bab El Oued ; elle lui dit de prendre l'avion.

    python3 scripts/visuels/make_lucia_liste_courses.py            # FR, EN, DZ
    python3 scripts/visuels/make_lucia_liste_courses.py --lang ar  # derja seule

Sorties (1080 × 1350, `-dz` = derja algérienne en lettres latines) :

    visuels/social/lucia-discussion-v11-messenger-fr.png
    visuels/social/lucia-discussion-v11-messenger-en.png
    visuels/social/lucia-discussion-v11-messenger-dz.png

Refonte v11 : fond blanc à halo tiède, en-tête avec pastille de présence,
**bulles en dégradé** (rose → magenta pour Lucia, bleu → indigo pour Jason)
avec ombre portée et coins pilule, listes à cocher dessinées (cercle + trait),
accroches d'horodatage discrètes, crédit en pied sur filet fin. La mise en
page est **mesurée avant d'être dessinée** : le corps de police monte jusqu'à
ce que les bulles remplissent la hauteur, l'espace libre est réparti.
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from bulles import couper as _couper, poser_bulle

from arabic_text import ArabicText

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
FONTS = HERE / "fonts"
ASSETS = HERE / "assets"

W, H = 1080, 1350
MARGIN = 40
ENTETE_H = 168

FOND = (255, 255, 255)
ENCRE = (15, 18, 24)
MUTED = (122, 126, 136)
FILET = (232, 234, 240)

ROSE_HAUT, ROSE_BAS = (255, 96, 158), (226, 32, 112)
BLEU_HAUT, BLEU_BAS = (74, 138, 255), (28, 84, 224)
TEXTE = (255, 255, 255)
ACCENT = (226, 32, 112)

PHOTO = ASSETS / "gaming-gta-6-lucia-ingame.jpg"

LANGUES = {
    "fr": {
        "nom": "Lucia",
        "sous_titre": "à Jason · en ligne",
        "entrant_1": "Habibi, passe au marché. Il me faut :",
        "courses": [
            "2 kg de semoule fine, la bonne",
            "1 kg de tomates + hmiss",
            "Coriandre et menthe (chorba de vendredi)",
            "Huile d’olive de Kabylie, pas l’autre",
            "Café moulu, sucre, dattes Deglet Nour",
            "Sardines fraîches, pas congelées",
        ],
        "sortant_1": "Bébé, on est à Vice City. Bab El Oued, c’est à "
                     "7\u00a0000 km d’ici.",
        "entrant_2": "Prends l’avion alors. Et ramène le msemen.",
        "horodatage_1": "aujourd’hui 14:32",
        "horodatage_2": "14:35",
        "credit": "Lucia, capture in-game de GTA VI — © Rockstar Games. "
                  "Montage d’humour.",
    },
    "en": {
        "nom": "Lucia",
        "sous_titre": "to Jason · online",
        "entrant_1": "Habibi, go to the market. I need:",
        "courses": [
            "2 kg of fine semolina, the good one",
            "1 kg of tomatoes + hmiss",
            "Coriander and mint (Friday’s chorba)",
            "Olive oil from Kabylie, not the other one",
            "Ground coffee, sugar, Deglet Nour dates",
            "Fresh sardines, not frozen",
        ],
        "sortant_1": "Babe, we’re in Vice City. Bab El Oued is 7,000 km "
                     "from here.",
        "entrant_2": "Take the plane then. And bring msemen.",
        "horodatage_1": "today 2:32 pm",
        "horodatage_2": "2:35 pm",
        "credit": "Lucia, GTA VI in-game capture — © Rockstar Games. "
                  "Humour edit.",
    },
    # Derja algérienne en lettres latines (3 = ع, 7 = ح, 9 = ق) : lecture LTR.
    "ar": {
        "nom": "Lucia",
        "sous_titre": "l Jason · en ligne",
        "entrant_1": "Djouz lel marché, n7taj :",
        "courses": [
            "2 kilo smid r9i9, li mli7",
            "1 kilo tomatich + hmiss",
            "Ksbour w na3na3 (chorba n jem3a)",
            "Zit zitoun n Lqbayel, machi l okhra",
            "Qahwa mre7ya, sukkar, tmar Deglet Nour",
            "Sardin tazi, machi mjammed",
        ],
        "sortant_1": "Rani fi Vice City. Bab El Oued 3la 7000 km mn hna.",
        "entrant_2": "Khoud tayara idhan. W jib m3ak l msemen.",
        "horodatage_1": "l youm 14:32",
        "horodatage_2": "14:35",
        "credit": "Lucia, capture in-game de GTA VI — © Rockstar Games. "
                  "Montage d’humour (derja en lettres latines).",
    },
}

FICHIERS = {
    "fr": "lucia-discussion-v11-messenger-fr.png",
    "en": "lucia-discussion-v11-messenger-en.png",
    "ar": "lucia-discussion-v11-messenger-dz.png",
}


# --------------------------------------------------------------------------
# Outils texte
# --------------------------------------------------------------------------
def latin(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def mesurer(font, texte: str) -> float:
    return font.width(texte) if isinstance(font, ArabicText) else font.getlength(texte)


def dessiner(img, xy, texte, font, fill, anchor="la"):
    if isinstance(font, ArabicText):
        font.draw(img, xy, texte, fill, anchor=anchor)
    else:
        ImageDraw.Draw(img).text(xy, texte, font=font, fill=fill, anchor=anchor)


def couper(texte: str, font, largeur: float) -> list[str]:
    return _couper(texte, font, largeur, mesurer)


def avatar(taille: int) -> Image.Image | None:
    """Portrait de Lucia recadré en carré, pour l'en-tête de la conversation."""
    if not PHOTO.exists():
        return None
    src = Image.open(PHOTO).convert("RGB")
    box = (int(src.width * 0.55), int(src.height * 0.02),
           src.width, int(src.height * 0.86))
    tile = src.crop(box)
    cote = min(tile.size)
    gauche = (tile.width - cote) // 2
    haut = (tile.height - cote) // 3
    tile = tile.crop((gauche, haut, gauche + cote, haut + cote))
    return tile.resize((taille, taille), Image.LANCZOS)


def fond() -> Image.Image:
    """Blanc légèrement tiède, avec un halo rose très pâle en haut."""
    img = Image.new("RGB", (W, H), FOND)
    halo = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(halo)
    d.ellipse([-W * 0.4, -H * 0.45, W * 1.4, H * 0.42], fill=52)
    halo = halo.filter(ImageFilter.GaussianBlur(180))
    teinte = Image.new("RGB", (W, H), (255, 240, 247))
    return Image.composite(teinte, img, halo).convert("RGBA")


def coche(draw, x, y, cote, couleur=TEXTE, epaisseur=3):
    """Case à cocher ronde, comme une to-do de messagerie."""
    draw.ellipse([x, y, x + cote, y + cote], outline=couleur, width=epaisseur)


def en_tete(img: Image.Image, data: dict) -> None:
    draw = ImageDraw.Draw(img)
    av = 112
    tile = avatar(av)
    ax, ay = MARGIN, 28
    # Ombre douce sous l'avatar, puis le portrait rond.
    ombre = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(ombre).ellipse([ax - 2, ay + 4, ax + av + 2, ay + av + 8],
                                  fill=(20, 24, 32, 90))
    ombre = ombre.filter(ImageFilter.GaussianBlur(12))
    img.alpha_composite(ombre)
    if tile is not None:
        masque = Image.new("L", tile.size, 0)
        ImageDraw.Draw(masque).ellipse([0, 0, tile.width, tile.height], fill=255)
        img.paste(tile, (ax, ay), masque)

    # Pastille de présence, en bas à droite de l'avatar.
    px, py, pr = ax + av - 10, ay + av - 10, 15
    draw.ellipse([px - pr - 4, py - pr - 4, px + pr + 4, py + pr + 4],
                 fill=FOND)
    draw.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(52, 199, 123))

    f_nom = latin("Inter-700.ttf", 40)
    f_sous = latin("Inter-400.ttf", 22)
    dessiner(img, (ax + av + 30, 46), data["nom"], f_nom, ENCRE)
    dessiner(img, (ax + av + 30, 100), data["sous_titre"], f_sous, MUTED)

    # Trois points d'action, à droite.
    for i in range(3):
        cx = W - MARGIN - 6 - i * 16
        draw.ellipse([cx - 4, 80, cx + 4, 88], fill=(200, 204, 212))

    draw.rectangle([0, ENTETE_H, W, ENTETE_H + 1], fill=FILET)


def rendu(lang: str) -> Image.Image:
    data = LANGUES[lang]
    img = fond()
    draw = ImageDraw.Draw(img)
    en_tete(img, data)

    marge = MARGIN
    largeur_max = W - 2 * marge - 132
    largeur_liste = W - 2 * marge - 70
    pad = 34
    bas = H - 96

    # ---- On mesure, puis on choisit le corps de police -------------------
    for corps in range(42, 23, -1):
        f_chat = latin("Inter-400.ttf", corps)
        f_course = latin("Inter-400.ttf", corps - 2)
        inter = int(corps * 1.34)
        items = [couper(c, f_course, largeur_liste - 2 * pad - 46)
                 for c in data["courses"]]
        h_liste = pad + sum(len(i) for i in items) * (corps + 12) + \
            len(items) * 14 + pad - 6
        bulles = [
            couper(data["entrant_1"], f_chat, largeur_max - 2 * pad),
            None,
            couper(data["sortant_1"], f_chat, largeur_max - 2 * pad),
            couper(data["entrant_2"], f_chat, largeur_max - 2 * pad),
        ]
        hauteurs = [h_liste if b is None else len(b) * inter + 2 * pad
                    for b in bulles]
        total = sum(hauteurs) + 26 * 4 + 40 * 2 + 30
        if ENTETE_H + 40 + total <= bas:
            break

    ecart = 26
    libre = bas - (ENTETE_H + 40) - total
    ecart += max(0, min(72, libre // 4))
    corps_c = corps

    f_horo = latin("Inter-400.ttf", 19)

    def horo(texte: str, y: int) -> int:
        largeur = mesurer(f_horo, texte)
        dessiner(img, ((W - largeur) / 2, y), texte, f_horo, (168, 172, 182))
        return y + 34

    def bulle(lignes, sens, largeur, y):
        h = len(lignes) * inter + 2 * pad
        x0 = W - marge - largeur if sens == "droite" else marge
        haut, bas_ = (BLEU_HAUT, BLEU_BAS) if sens == "droite" \
            else (ROSE_HAUT, ROSE_BAS)
        poser_bulle(img, (x0, y, x0 + largeur, y + h), cote=sens,
                    haut=haut, bas=bas_, rayon_max=52, bec=16)
        yy = y + pad
        for ligne in lignes:
            if sens == "droite":
                # Texte centré dans la bulle, marge symétrique.
                dessiner(img, (x0 + pad, yy), ligne, f_chat, TEXTE)
            else:
                dessiner(img, (x0 + pad, yy), ligne, f_chat, TEXTE)
            yy += inter
        return y + h

    def poser_liste(y):
        x0 = marge
        haut, bas_ = ROSE_HAUT, ROSE_BAS
        poser_bulle(img, (x0, y, x0 + largeur_liste, y + h_liste),
                    cote="gauche", haut=haut, bas=bas_, rayon_max=52, bec=16)
        yy = y + pad
        for lignes in items:
            coche(draw, x0 + pad, yy + 7, corps_c - 8)
            for ligne in lignes:
                dessiner(img, (x0 + pad + 46, yy), ligne, f_course, TEXTE)
                yy += corps_c + 12
            yy += 14
        return y + h_liste

    y = ENTETE_H + 40
    y = horo(data["horodatage_1"], y)
    y = bulle(bulles[0], "gauche", largeur_max, y) + ecart
    y = poser_liste(y) + ecart
    y = bulle(bulles[2], "droite", largeur_max, y) + ecart
    y = bulle(bulles[3], "gauche", largeur_max, y) + 30
    y = horo(data["horodatage_2"], y)

    # ---- Pied : filet fin et crédit ------------------------------------
    draw.rectangle([MARGIN, H - 64, W - MARGIN, H - 63], fill=FILET)
    f_cred = latin("Inter-400.ttf", 17)
    dessiner(img, (MARGIN, H - 44), data["credit"], f_cred, (150, 154, 164))
    return img.convert("RGB")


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
        cible = out_dir / FICHIERS[lang]
        rendu(lang).save(cible, optimize=True)
        print(f"Visuel écrit : {cible} ({W} × {H})")


if __name__ == "__main__":
    main()
