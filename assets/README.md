# Ressources de création

Ce dossier regroupe les fichiers de travail et les visuels conservés avec le
projet. Il n'est **pas publié automatiquement par Vite** : déplacer une image
ici ne la rend pas accessible sur le site.

```text
assets/
├── sablier/
│   ├── illustrations/    # illustrations de travail du jeu
│   ├── mythiques-4k/     # versions haute définition des cartes mythiques
│   └── audio/            # échantillons sources conservés
└── social/
    └── instagram/
        ├── assets/              # images et logos sources disponibles
        ├── fiches-personnages/  # fiches exportées conservées
        └── gta-trevor-jason/    # couvertures et affiches exportées conservées
```

## Où ranger un fichier ?

| Usage | Emplacement |
| --- | --- |
| Illustration source ou version haute définition du Sablier | `assets/sablier/` |
| Sources et exports Instagram conservés dans Git | `assets/social/instagram/` |
| Ressource utilisée directement par le site, avec une URL publique stable | `public/` |
| Ressource importée par le code et empaquetée par Vite | `src/…/assets/` |
| Captures qui illustrent une note technique | `docs/assets/<sujet>/` |
| Scripts de fabrication et leurs dépendances éditoriales | `scripts/visuels/` |
| Rendus locaux, essais, visuels quotidiens à télécharger | `visuels/` (ignoré par Git) |

Les fichiers déjà conservés dans le dépôt restent conservés : ce rangement ne
supprime ni export ni source et ne modifie pas les illustrations. Les rendus
quotidiens continuent d'aller dans `visuels/social/`, conformément à `AGENTS.md`.
Les archives historiques déjà suivies sous `visuels/` ne sont pas déplacées par
cette réorganisation.

Les scripts Instagram lisent désormais leurs sources et proposent leurs
sorties historiques sous `assets/social/instagram/`. Pour produire un nouvel
essai sans modifier ces exports conservés, utiliser leur option `--out`, par
exemple :

```bash
python3 scripts/visuels/upscale_cover.py \
  assets/social/instagram/assets/gta6-cover-map-3d.jpg \
  --out visuels/social/instagram/cover-map-4k
```

Le dossier source Instagram ne contient que les fichiers disponibles dans le
dépôt. Certains scripts historiques demandent d'autres artworks non fournis ;
ils doivent être ajoutés localement avant leur exécution. Voir les besoins de
chaque script dans [l'atelier des visuels](../scripts/visuels/README.md).

## Anciens emplacements

| Avant | Maintenant |
| --- | --- |
| `illustrations/` | `assets/sablier/illustrations/` |
| `mythiques-4k/` | `assets/sablier/mythiques-4k/` |
| `instagram/` | `assets/social/instagram/` |
| `shots/` | `docs/assets/vice-city-rush/` |
| `Dock Sound_320k.mp3` à la racine | `assets/sablier/audio/Dock Sound_320k.mp3` |

La copie audio utilisée en jeu reste dans `src/games/assets/dock-sound.mp3`.
Les ressources de `public/` et `src/` n'ont pas changé de chemin.
