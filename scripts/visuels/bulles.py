#!/usr/bin/env python3
"""Bulles de discussion : coins **très arrondis** et bec discret.

Utilisé par les deux visuels de « la discussion de Lucia » (plein cadre et
incrustation dans le téléphone), pour que les deux versions aient exactement
la même géométrie.

    from bulles import poser_bulle
    poser_bulle(draw, (x0, y0, x1, y1), couleur, cote="gauche", rayon=… )

Le rayon vaut par défaut la moitié de la hauteur : une bulle d'une ligne est
une **pilule**, une bulle de plusieurs lignes reste arrondie sur toute sa
hauteur (rayon plafonné à `rayon_max` pour ne pas devenir un ovale).
"""
from __future__ import annotations


def poser_bulle(draw, box, couleur, cote: str = "gauche", rayon: int | None = None,
                rayon_max: int | None = None, bec: int = 10) -> None:
    """Dessine une bulle arrondie avec son bec du côté de l'émetteur.

    `cote` : « gauche » ou « droite » — le côté où sort le bec.
    """
    x0, y0, x1, y1 = box
    hauteur = y1 - y0
    demi = hauteur // 2
    if rayon is None:
        rayon = demi
    rayon = max(6, min(rayon, demi))
    if rayon_max is not None:
        rayon = min(rayon, rayon_max)

    draw.rounded_rectangle(box, radius=rayon, fill=couleur)

    # Le bec : un petit triangle posé à mi-hauteur, du côté de l'émetteur.
    cy = y0 + min(rayon + bec * 0.35, hauteur * 0.45)
    if cote == "droite":
        base, pointe = x1 - 1, x1 + bec
    else:
        base, pointe = x0 + 1, x0 - bec
    draw.polygon([(base, cy - bec * 0.62), (pointe, cy + bec * 0.18),
                  (base, cy + bec * 0.8)], fill=couleur)
    # Pointe adoucie : un disque minuscule au bout du bec.
    r = max(2, bec * 0.22)
    draw.ellipse([pointe - r, cy + bec * 0.18 - r,
                  pointe + r, cy + bec * 0.18 + r], fill=couleur)
