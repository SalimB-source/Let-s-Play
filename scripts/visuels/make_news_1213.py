#!/usr/bin/env python3
"""Visuels d'article — édition du 13.12.2026.

Cinq cartes éditoriales 1600 × 900 (16:9), dans la charte du site (fond nuit
violet, barre jaune `#f7d900`, titres vert acide `#e7fd52`), plus leur SVG de
repli. Aucun visuel d'éditeur n'est utilisé pour cette édition : les cinq
articles sont illustrés par des cartes maison, et leur crédit le dit.

    python3 scripts/visuels/make_news_1213.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONTS = Path(__file__).resolve().parent / "fonts"
OUT = ROOT / "public" / "news" / "2026-12-13"

W, H = 1600, 900
INK = (19, 16, 24)
CARD = (30, 24, 42)
BAR = (247, 217, 0)
TITLE = (231, 253, 82)
WHITE = (255, 255, 255)
MUTED = (159, 176, 192)
RULE = (58, 46, 84)

EDITION = "13.12.2026"

# slug : (kicker, titre, sous-titre, [3 puces], pied)
CARTES = {
    "pgc-2026-finale-istanbul": (
        "PUBG ESPORTS",
        "PGC 2026",
        "LA FINALE D’ISTANBUL",
        [
            "Seize équipes, quinze matchs en trois jours",
            "Dotation de base : 1,5 million de dollars",
            "Dernière journée le 13 décembre, dès 9 h UTC",
        ],
        "GAMING · ESPORT",
    ),
    "the-game-awards-2026-palmares": (
        "THE GAME AWARDS",
        "GTA VI SACRÉ",
        "HUIT TROPHÉES SUR NEUF",
        [
            "Jeu de l’année, réalisation, narration, bande-son",
            "Manni L. Perez sacrée pour son interprétation",
            "Seule la direction artistique échappe à Rockstar",
        ],
        "GAMING · PALMARÈS",
    ),
    "silver-palace-lancement": (
        "ELEMENTA",
        "SILVER PALACE",
        "LANCEMENT LE 14 DÉCEMBRE",
        [
            "35 millions de pré-inscriptions revendiquées",
            "PC, PS5, iOS et Android, à 3 h UTC",
            "Douze langues, dont le français",
        ],
        "GAMING · MONDE OUVERT",
    ),
    "tantara-netflix": (
        "NETFLIX",
        "TANTARA",
        "VINGT-DEUX ÉPISODES",
        [
            "Song Hye-kyo et Gong Yoo, première collaboration",
            "Trois parties : 11, 18 et 25 décembre",
            "Classement 19+ pour les 22 épisodes en Corée",
        ],
        "CINÉMA & SÉRIES · NETFLIX",
    ),
    "gpt-6-3-astra": (
        "OPENAI",
        "GPT-6.3 ASTRA",
        "L’IA VOIT LE MOUVEMENT",
        [
            "Audio et vidéo perçus nativement",
            "Mode persistant : plus de 24 h sur une tâche",
            "Tarifs inchangés, seuil critique en cybersécurité",
        ],
        "TECH · INTELLIGENCE ARTIFICIELLE",
    ),
}


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(str(FONTS / name), size)


def rendre(slug: str) -> Image.Image:
    kicker, titre, sous, puces, pied = CARTES[slug]
    img = Image.new("RGB", (W, H), INK)

    # Halos discrets : deux ellipses floues, pour éviter le fond plat.
    halo = Image.new("RGB", (W, H), INK)
    hd = ImageDraw.Draw(halo)
    hd.ellipse([W - 620, -260, W + 180, 420], fill=(44, 30, 78))
    hd.ellipse([-220, H - 300, 460, H + 220], fill=(28, 40, 46))
    halo = halo.filter(ImageFilter.GaussianBlur(120))
    img.paste(halo, (0, 0))

    draw = ImageDraw.Draw(img)
    draw.rectangle([0, 0, 14, H], fill=BAR)

    # Bloc titre.
    draw.text((96, 120), kicker, font=font("Inter-700.ttf", 30), fill=TITLE)
    draw.text((96, 186), titre, font=font("Anton.ttf", 106), fill=WHITE)
    draw.text((96, 312), sous, font=font("Anton.ttf", 54), fill=TITLE)
    draw.rectangle([96, 404, 96 + 120, 408], fill=BAR)

    # Puces.
    y = 470
    for puce in puces:
        draw.ellipse([98, y + 12, 116, y + 30], fill=BAR)
        draw.text((150, y), puce, font=font("Inter-400.ttf", 34), fill=(226, 232, 240))
        y += 74

    # Pied.
    draw.rectangle([96, 790, W - 96, 791], fill=RULE)
    draw.text((96, 818), f"LET’S PLAY · {EDITION} · {pied}",
              font=font("Inter-600.ttf", 26), fill=MUTED)
    return img


def svg(slug: str) -> str:
    """Repli vectoriel : mêmes textes, sans dépendance à une police."""
    kicker, titre, sous, puces, pied = CARTES[slug]
    esc = lambda s: s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    lignes = "".join(
        f'<circle cx="107" cy="{479 + i * 74}" r="9" fill="#f7d900"/>'
        f'<text x="150" y="{490 + i * 74}" fill="#e2e8f0" font-family="sans-serif" '
        f'font-size="32">{esc(p)}</text>'
        for i, p in enumerate(puces)
    )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" '
        f'viewBox="0 0 1600 900"><rect width="1600" height="900" fill="#131018"/>'
        f'<rect x="0" y="0" width="14" height="900" fill="#f7d900"/>'
        f'<text x="96" y="150" fill="#e7fd52" font-family="sans-serif" font-size="30">{esc(kicker)}</text>'
        f'<text x="96" y="280" fill="white" font-family="sans-serif" font-weight="bold" font-size="100">{esc(titre)}</text>'
        f'<text x="96" y="360" fill="#e7fd52" font-family="sans-serif" font-size="48">{esc(sous)}</text>'
        f'<rect x="96" y="404" width="120" height="4" fill="#f7d900"/>{lignes}'
        f'<rect x="96" y="790" width="1408" height="1" fill="#3a2e54"/>'
        f'<text x="96" y="840" fill="#9fb0c0" font-family="sans-serif" font-size="26">'
        f'{esc("LET’S PLAY · " + EDITION + " · " + pied)}</text></svg>'
    )


# slug : nom du SVG de repli (celui que déclare fallbackImage dans l'édition).
REPLIS = {
    "pgc-2026-finale-istanbul": "gaming-pgc-2026.svg",
    "the-game-awards-2026-palmares": "gaming-the-game-awards-2026.svg",
    "silver-palace-lancement": "gaming-silver-palace.svg",
    "tantara-netflix": "cinema-tantara.svg",
    "gpt-6-3-astra": "tech-gpt-6-3-astra.svg",
}


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, repli in REPLIS.items():
        card = rendre(slug)
        target = OUT / f"{slug}.jpg"
        card.save(target, quality=92, optimize=True)
        (OUT / repli).write_text(svg(slug), encoding="utf-8")
        print(f"{target.relative_to(ROOT)} — {target.stat().st_size} o · {repli}")


if __name__ == "__main__":
    main()
