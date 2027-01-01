# Refonte 4K et animations des plateaux

## État : les 17 autres plateaux sont renouvelés

Les dix premières peintures et les sept peintures complémentaires sont intégrées. Les refontes récentes du Japon et du Nil restent inchangées. Les identifiants des plateaux, les decks sauvegardés, les règles et les préférences de terrain sont conservés.

Les images générées en **1264 × 848** sont **agrandies en 3840 × 2560** (recadrage centré 3:2, JPEG progressif optimisé). Il s’agit d’exports 4K, pas de générations natives 4K. Chaque fichier reste sous 2,5 Mo. Les anciennes images publiées restent disponibles pour les références historiques.

| Plateau | Fichier et animation |
| --- | --- |
| Table des Heures | `plateau-table-des-heures-4k-v3.jpg` — astrolabe vu de dessus dont les anneaux tournent, relief modelé (`plateau-table-des-heures-relief.png`), bougies vacillantes |
| Erg du Sahara | `plateau-erg-du-sahara-4k-v3.jpg` — dunes, tentes, palmes, feux et soleil gravé animés |
| Caravane de Gourara | `plateau-caravane-de-gourara-4k-v3.jpg` — eau des foggaras, aiguille de la boussole, palmes, lanternes et ambres animés |
| Place du Souk | `plateau-place-du-souk-4k-v3.jpg` — souk de nuit vu de dessus, relief modelé (`plateau-place-du-souk-relief.png`), toiles gonflées par la brise, rigoles d’eau, lanternes, fumée et reflet sur le médaillon |
| Village Viking | `plateau-village-viking-4k-v4.jpg` — eau du fjord, glaçons, braseros, fumée et drakkar gravé animés |
| Champ de bataille viking | `plateau-champ-de-bataille-viking-4k-v3.jpg` — herbes, bannières, sceau, Valknut et tambour animés ; plumes et braises existantes, sans flammes |
| Ruines de Tipaza | `plateau-ruines-de-tipaza-4k-v4.jpg` — promontoire vu de dessus, mer animée à gauche et à droite, relief modelé (`plateau-ruines-de-tipaza-relief.png`), quatre braseros |
| Palais du Pharaon | `plateau-palais-du-pharaon-2d-v1.svg` — illustration vectorielle 2D neuve, sphinx peints, centre dégagé |
| Navire Pirate | `plateau-navire-pirate-4k-v3.jpg` — bateau à la verticale, mer animée à gauche et à droite, relief modelé (`plateau-navire-pirate-relief.png`), six fanaux, éclats d’or et ombre des voiles |
| Cercle des corbeaux | `plateau-cercle-des-corbeaux-4k-v3.jpg` — ruisseaux, pierres de lune, plumes, arbres et ombre de corbeau animés, brasero éteint |
| Sablier renversé | `plateau-sablier-renverse-4k-v3.jpg` — rivières de sable, engrenages, emblème et lampes animés |
| Fosse de l’Oubliée | `plateau-fosse-de-l-oubliee-4k-v3.jpg` — œil du sceau qui s’entrouvre, chaîne, eau noire, brume, cristaux et bougies animés, centre dallé sans ouverture |
| Cimetière des noms effacés | `plateau-cimetiere-des-noms-effaces-4k-v3.jpg` — lune gravée, brume des fossés, feux follets, lampes, herbe et cyprès animés |
| Cour du Fléau | `plateau-cour-du-fleau-4k-v3.jpg` — lave, éclipse, bannières, braises et grenats animés |
| Désert de Verre | `plateau-desert-de-verre-4k-v3.jpg` — dalle de verre vue de dessus, relief modelé (`plateau-desert-de-verre-relief.png`), coulées de verre en fusion, reflets irisés, cristaux et décharge dans la rose gravée |
| Abysses Phosphorescentes | `plateau-abysses-phosphorescentes-4k-v3.jpg` — parvis englouti vu de dessus, relief modelé (`plateau-abysses-phosphorescentes-relief.png`), algues, reflets et lueurs animés |
| Cour de l’Empereur | `plateau-cour-de-l-empereur-4k-v4.jpg` — cour impériale de nuit vue de dessus, relief modelé (`plateau-cour-de-l-empereur-relief.png`), ruisseaux, carpes koï, feuillages, lanternes et lueur sur le chrysanthème |
| Plaines de Yōtei | `plateau-plaines-de-yotei-4k-v1.jpg` — double de la Cour de l’Empereur et terrain des trois premiers étages de la Tour du Soleil rouge (le sommet se joue dans la Cour de l’Empereur), relief modelé (`plateau-plaines-de-yotei-relief.png`), herbes couchées par le vent, feuilles volantes et lanternes |
| Galaxie des Heures | `plateau-galaxie-des-heures-4k-v3.jpg` — puits d’étoiles dans un observatoire en ruine, relief modelé (`plateau-galaxie-des-heures-relief.png`), galaxie qui tourne, rayon d’heure, cristaux et étoiles filantes |
| Îles Célestes | `plateau-iles-celestes-4k-v3.jpg` — lac gelé d’une île flottante vu de dessus, relief modelé (`plateau-iles-celestes-relief.png`), aurore qui ondule sur la glace, nuages, sapins et lanternes animés |
| Sylve des Anciens | `plateau-sylve-des-anciens-4k-v2.jpg` — clairière vue de dessus, relief modelé (`plateau-sylve-des-anciens-relief.png`), ruisseaux, vent et lucioles ; huit jades s’allument, la sève monte dans l’arbre gravé et son onde réveille champignons et pierres levées |
| Prédateurs de la Canopée | `plateau-predateurs-de-la-canopee-4k-v2.jpg` — terrain de chasse vu de dessus, relief modelé (`plateau-predateurs-de-la-canopee-relief.png`), lave, regards dans les fourrés, œufs qui remuent ; huit crocs rougeoient, le tyran rugit et l’onde soulève le sol |
| Colosses du Sous-Bois | `plateau-colosses-du-sous-bois-4k-v2.jpg` — gué vu de dessus, relief modelé (`plateau-colosses-du-sous-bois-relief.png`), fleuve et brume ; l’ombre d’un sauropode traverse la table, un ambre s’allume à chaque pas, puis la lumière déroule le fossile |

Les trois terrains du Monde sauvage partagent `src/games/rpgSauvageVivant.js`. Leur carte de relief porte trois couches : hauteurs (rouge), feuillages (vert), eau ou lave (bleu), produites par `tools/make-plateaux-sauvages-relief.py`.

Les 17 vignettes ont été régénérées ; leur révision de cache est `profil-plateaux-9`. Le Nil garde sa révision dédiée. Les nouveaux noms de fonds renouvellent aussi leur cache.

## Village Viking : correction du cadrage

La première proposition était trop inclinée et trop encombrée. La version **v3** la remplace :

- vue orthographique strictement verticale, à 90°, les toits sont vus de dessus ;
- grande place rectangulaire de pierre givrée, bâtiments et accessoires repoussés aux bords ;
- deux petits braseros sur le bord bas droit, coordonnées SVG et lumières 3D réajustées ;
- pas de zoom supplémentaire en WebGL ;
- contrôle visuel avec **12 vraies cartes de créatures** en deux rangées dans l’aperçu technique. Ce montage vérifie la lisibilité, il ne change ni les emplacements ni les limites de créatures du jeu.

L’image v2 non publiée et refusée n’est plus livrée.

## Intégration

`RpgDecorAnime` fonctionne sans WebGL, en plein terrain et en territoires partagés. Les coordonnées suivent le même cadrage `cover` que la peinture. Seules les bandes d’eau sont redessinées avec déformation ; les dalles, bâtiments et accessoires restent immobiles. Les autres effets sont des calques périphériques.

Les effets ne capturent pas les clics, restent sous les cartes et la vignette, sont découpés par territoire et passent au flou sous un aperçu. Le mode réduit du jeu et `prefers-reduced-motion` laissent seulement le fond statique.

L’Erg, la Caravane, le Désert de Verre, les Abysses et les Îles utilisent désormais leur nouvelle peinture complète aussi en WebGL : les anciennes plaques et les objets 3D qu’elles remplaçaient ne sont plus superposés. Le relief, les lumières et les particules 3D restent actifs. Les constructeurs d’objets et leurs tests géométriques sont conservés.

## Vérifications et aperçu

- `node --test tests/rpg-decors-animes.test.js tests/rpg-plateaux.test.js tests/rpg-table-3d.test.js` : catalogue, 17 exports, vignettes, SVG, identifiants, absence d’anciennes plaques et tests de projection 3D.
- `npm run check:rpg-decors-animes` : tests ciblés puis contrôle Chromium des 17 décors à 1200 et 390 px, centre fixe, territoires, clics, mouvement réduit et montage du Village Viking avec 12 cartes.
- `node scripts/rpg-decors-animes-check.mjs --mobile` : ne rejouer que le rendu mobile.
- `npm run preview:rpg-decors-animes` : galerie technique sur le port 5173, écoute sur `0.0.0.0`, domaine de prévisualisation accepté, Village Viking affiché par défaut. Bouton « Formation de 12 créatures » pour afficher les cartes témoins.
- Captures hors dépôt : `.cache/decors-animes/`.
- Si Chromium demande les bibliothèques Amazon Linux dans ce sandbox, extraire `node_modules/@sparticuz/chromium/bin/al2023.tar.br` via `inflate` de `@sparticuz/chromium/build/lambdafs.js`, puis lancer avec `LD_LIBRARY_PATH=/tmp/al2023/lib`.

Les deux anciens échecs de résolution de la suite `rpg-plateaux.test.js` (Sablier renversé et Cour du Fléau) sont résolus par leurs nouvelles peintures 4K ; leurs attentes n’ont pas été abaissées.
