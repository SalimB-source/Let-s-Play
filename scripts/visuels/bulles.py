#!/usr/bin/env python3
"""Bulles de discussion : coins **très arrondis**, dégradé et ombre douce.

Les deux visuels de « la discussion de Lucia » (plein cadre et incrustation
dans le téléphone) partagent cette géométrie, pour que les deux versions
soient cohérentes.

    from bulles import poser_bulle
    poser_bulle(img, box, cote="gauche", haut=(r, g, b), bas=(r, g, b))

`img` doit être en RGBA. Le rayon vaut par défaut la moitié de la hauteur :
une bulle d'une ligne est une **pilule**, une bulle de plusieurs lignes garde
de gros coins arrondis (`rayon_max` évite l'ovale). Le bec, court et adouci,
sort du côté de l'émetteur.
"""
from __future__ import annotations

from PIL import Image, ImageDraw, ImageFilter


def _forme(taille, box, cote: str, rayon: int, bec: int) -> Image.Image:
    """Masque L de la bulle : rectangle arrondi + bec."""
    x0, y0, x1, y1 = box
    hauteur = y1 - y0
    m = Image.new("L", taille, 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle(box, radius=rayon, fill=255)

    cy = y0 + min(rayon * 0.75 + bec * 0.3, hauteur * 0.42)
    demi = max(2, bec * 0.5)
    if cote == "droite":
        base, pointe = x1 - 2, x1 + bec
    else:
        base, pointe = x0 + 2, x0 - bec
    d.polygon([(base, cy - demi), (pointe, cy + demi * 0.25),
               (base, cy + demi * 1.15)], fill=255)
    r = max(2, bec * 0.3)
    d.ellipse([pointe - r, cy + demi * 0.25 - r,
               pointe + r, cy + demi * 0.25 + r], fill=255)
    return m


def _degrade(taille, box, haut, bas) -> Image.Image:
    """Dégradé vertical, limité à la hauteur de la bulle."""
    x0, y0, x1, y1 = box
    colonne = Image.new("RGB", (1, max(2, y1 - y0)))
    pixels = colonne.load()
    for i in range(colonne.height):
        t = i / (colonne.height - 1)
        pixels[0, i] = tuple(round(h + (b - h) * t) for h, b in zip(haut, bas))
    return colonne.resize(taille, Image.BILINEAR)


def poser_bulle(img: Image.Image, box, cote: str = "gauche",
                haut=(37, 99, 235), bas=None, rayon: int | None = None,
                rayon_max: int | None = None, bec: int = 12,
                ombre: float = 0.18, decalage: int = 6) -> None:
    """Pose une bulle dégradée (et son ombre) sur une image RGBA."""
    if bas is None:
        bas = haut
    x0, y0, x1, y1 = box
    demi = (y1 - y0) // 2
    if rayon is None:
        rayon = demi
    rayon = max(6, min(rayon, demi))
    if rayon_max is not None:
        rayon = min(rayon, rayon_max)

    masque = _forme(img.size, box, cote, rayon, bec)

    if ombre > 0:
        calque = Image.new("RGBA", img.size, (0, 0, 0, 0))
        calque.paste((17, 24, 39, 255), (0, 0), masque)
        calque = calque.filter(ImageFilter.GaussianBlur(11))
        alpha = calque.getchannel("A").point(lambda v: int(v * ombre))
        calque.putalpha(alpha)
        img.alpha_composite(calque, dest=(0, decalage))

    img.paste(_degrade(img.size, box, haut, bas), (0, 0), masque)


def couper(texte: str, font, largeur: float, mesurer) -> list[str]:
    """Césure aux espaces, sans laisser une ponctuation seule sur sa ligne.

    `mesurer(font, texte) -> float`. Si la dernière ligne n'est qu'un « : » ou
    un « . », on la recolle à la précédente même si ça dépasse de quelques
    pixels : c'est plus propre qu'une ligne orpheline.
    """
    if hasattr(font, "wrap"):
        return font.wrap(texte.replace("\n", " "), largeur)

    lignes: list[str] = []
    for paragraphe in texte.split("\n"):
        # On ne coupe qu'aux espaces ordinaires : une espace insécable garde
        # « 7 000 km » ou « Deglet Nour » d'un seul tenant.
        mots, ligne = [m for m in paragraphe.split(" ") if m], ""
        for mot in mots:
            essai = f"{ligne} {mot}".strip()
            if not ligne or mesurer(font, essai) <= largeur:
                ligne = essai
            else:
                lignes.append(ligne)
                ligne = mot
        if ligne:
            lignes.append(ligne)

    if len(lignes) > 1 and len(lignes[-1].strip()) <= 2:
        collee = f"{lignes[-2]} {lignes[-1]}"
        if mesurer(font, collee) <= largeur * 1.08:
            lignes[-2:] = [collee]
    return lignes
