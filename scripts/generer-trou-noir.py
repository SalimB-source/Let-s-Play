#!/usr/bin/env python3
"""Calcule `src/games/assets/trou-noir.webp`, l'animation d'exil du Sablier.

Les rayons de lumière sont intégrés autour d'un trou noir de Schwarzschild
(rayon de l'horizon = 1) : l'ombre, l'anneau de photons et l'arc du disque
replié au-dessus et au-dessous viennent de ce calcul, pas d'un dessin. La
planche contient 12 images qui bouclent.  python3 scripts/generer-trou-noir.py
"""
from pathlib import Path
import numpy as np
from PIL import Image

L, H, SUR = 480, 320, 2          # une image, et son suréchantillonnage
COLONNES, IMAGES = 4, 12
DEMI_LARGEUR = 9.6               # demi-champ, en rayons de l'horizon
INCLINAISON = np.radians(77)     # 90 degrés = disque vu par la tranche
INTERIEUR, EXTERIEUR = 2.15, 8.6
BRAS = 3                         # symétrie du disque : la boucle fait 1/3 de tour


def lancer_rayons():
    """Pour chaque pixel : est-il avalé, et où croise-t-il le disque ?"""
    x = (np.arange(L * SUR) + .5) / (L * SUR) * 2 - 1
    y = 1 - (np.arange(H * SUR) + .5) / (H * SUR) * 2
    x, y = np.meshgrid(x * DEMI_LARGEUR, y * DEMI_LARGEUR * H / L)
    x, y = x.ravel(), y.ravel()
    vers_oeil = np.array([0, -np.sin(INCLINAISON), np.cos(INCLINAISON)])
    haut = np.array([0, np.cos(INCLINAISON), np.sin(INCLINAISON)])
    p = (x[:, None] * np.array([1., 0, 0]) + y[:, None] * haut + 30 * vers_oeil)
    v = np.repeat(-vers_oeil[None], len(x), 0)
    h2 = (np.cross(p, v) ** 2).sum(1)
    avale = np.zeros(len(x), bool)
    croisements = [np.full((len(x), 3), np.nan) for _ in range(3)]
    nombre = np.zeros(len(x), int)
    actif = np.arange(len(x))
    acc = lambda q, h: -1.5 * h[:, None] * q / ((q * q).sum(1) ** 2.5)[:, None]
    for _ in range(900):
        q, w, h = p[actif], v[actif], h2[actif]
        r = np.sqrt((q * q).sum(1))
        dt = np.clip(.09 * r, .02, 1.2)[:, None]
        k1 = acc(q, h); k2 = acc(q + dt / 2 * w, h)
        k3 = acc(q + dt / 2 * w + dt * dt / 4 * k1, h); k4 = acc(q + dt * w + dt * dt / 2 * k2, h)
        q2 = q + dt * w + dt * dt / 6 * (k1 + k2 + k3)
        w2 = w + dt / 6 * (k1 + 2 * k2 + 2 * k3 + k4)
        passe = q[:, 2] * q2[:, 2] < 0
        t = np.where(passe, q[:, 2] / (q[:, 2] - q2[:, 2] + 1e-12), 0)[:, None]
        c = q + t * (q2 - q)
        rc = np.hypot(c[:, 0], c[:, 1])
        for rang in range(3):
            ici = passe & (rc > INTERIEUR) & (rc < EXTERIEUR) & (nombre[actif] == rang)
            d = w2[ici] / np.linalg.norm(w2[ici], axis=1, keepdims=True)
            croisements[rang][actif[ici]] = np.stack([rc[ici], np.arctan2(c[ici, 1], c[ici, 0]),
                (d[:, 0] * c[ici, 1] - d[:, 1] * c[ici, 0]) / rc[ici]], 1)
        touche = passe & (rc > INTERIEUR) & (rc < EXTERIEUR)
        nombre[actif[touche]] += 1
        p[actif], v[actif] = q2, w2
        r2 = np.sqrt((q2 * q2).sum(1))
        avale[actif[r2 < 1.02]] = True
        actif = actif[(r2 >= 1.02) & ~((r2 > 32) & ((q2 * w2).sum(1) > 0))]
        if not len(actif):
            break
    avale[actif] = True
    return avale, croisements


def filaments(r, phi):
    """Gaz cisaillé en longs filaments ; périodique en 2π/BRAS."""
    alea = np.random.default_rng(7)
    somme = np.zeros_like(r)
    for _ in range(46):
        m = BRAS * alea.integers(0, 5)
        k = alea.uniform(2, 19)
        somme += np.sin(m * phi + k * r + 5.5 * np.log(r) * m / BRAS + alea.uniform(0, 6.28)) / (1 + .05 * k)
    return np.clip(.5 + somme / 11, 0, 1)


def image(avale, croisements, phase):
    couleur = np.zeros((len(avale), 3)); alpha = np.zeros(len(avale))
    for c in croisements:
        r, phi, cote = c.T
        ok = ~np.isnan(r)
        r = np.where(ok, r, 5); phi = np.where(ok, phi, 0); cote = np.where(ok, cote, 0)
        vitesse = np.sqrt(.5 / (r - 1))
        doppler = np.sqrt(np.clip(1 - 1.5 / r, .02, 1)) / (1 - .62 * vitesse * cote)
        gaz = filaments(r, phi - phase)
        bord = np.clip((r - INTERIEUR) / .35, 0, 1) * np.clip((EXTERIEUR - r) / 4.2, 0, 1) ** 1.2
        chaleur = (INTERIEUR / r) ** .8 * doppler
        eclat = 6.2 * chaleur ** 2.5 * (.3 + 1.15 * gaz ** 1.6)
        # Du rouge sombre au blanc chaud.
        teinte = np.stack([eclat * 1.5, eclat * .72 * chaleur ** .55, eclat * .34 * chaleur ** 1.6], 1)
        a = np.where(ok, bord * np.clip(.35 + gaz, 0, 1) * .97, 0)
        couleur += ((1 - alpha) * a)[:, None] * (1 - np.exp(-teinte * 1.35))
        alpha += (1 - alpha) * a
    alpha = np.where(avale, 1, alpha)
    brut = np.concatenate([couleur, alpha[:, None]], 1).reshape(H, SUR, L, SUR, 4).mean((1, 3))
    return brut


def flou(canal, rayon):
    x = np.arange(-3 * rayon, 3 * rayon + 1); n = np.exp(-x * x / (2 * rayon * rayon)); n /= n.sum()
    for axe in (0, 1):
        canal = np.apply_along_axis(lambda l: np.convolve(l, n, 'same'), axe, canal)
    return canal


def main():
    avale, croisements = lancer_rayons()
    planche = Image.new('RGBA', (L * COLONNES, H * (IMAGES // COLONNES)))
    for i in range(IMAGES):
        brut = image(avale, croisements, 2 * np.pi / BRAS * i / IMAGES)
        rgb, alpha = brut[..., :3], brut[..., 3]
        # Le halo de l'objectif autour des zones les plus vives.
        lueur = np.stack([flou(np.clip(rgb[..., c] - .35, 0, 1), 7) for c in range(3)], -1) * .55
        rgb = 1 - (1 - np.clip(rgb, 0, 1)) * (1 - np.clip(lueur, 0, 1))
        alpha = np.maximum(alpha, rgb.max(-1))
        yy, xx = np.mgrid[0:H, 0:L]
        marge = np.clip(np.minimum.reduce([xx, L - 1 - xx, yy, H - 1 - yy]) / 26, 0, 1)
        rgb, alpha = rgb * marge[..., None], alpha * marge
        droit = np.where(alpha[..., None] > 1e-3, rgb / np.maximum(alpha[..., None], 1e-3), 0)
        octets = (np.clip(np.concatenate([droit, alpha[..., None]], -1), 0, 1) * 255 + .5).astype(np.uint8)
        planche.paste(Image.fromarray(octets, 'RGBA'), (L * (i % COLONNES), H * (i // COLONNES)))
    sortie = Path(__file__).resolve().parent.parent / 'src/games/assets/trou-noir.webp'
    sortie.parent.mkdir(parents=True, exist_ok=True)
    planche.save(sortie, quality=55, method=6)
    print(sortie, sortie.stat().st_size // 1024, 'Ko')


if __name__ == '__main__':
    main()
