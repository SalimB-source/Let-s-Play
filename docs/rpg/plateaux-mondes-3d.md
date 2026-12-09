# Les plateaux entièrement reconstruits en 3D

## Portée

Les **19 plateaux du catalogue de duel autres que la galaxie** disposent désormais d’une scène procédurale complète. Il ne s’agit plus d’un JPEG sur un plan avec une carte de relief : le sol, les monuments et les accessoires sont des géométries, éclairées et ombrées. La direction est stylisée, avec une caméra fixe strictement au-dessus de la table pour préserver les zones de cartes. Les textures de grain sont synthétisées localement, sans photographie ni téléchargement de modèle.

La Galaxie des Heures garde sa scène et sa palette bleu clair / indigo. Les cartes, commandes, règles, identités des decks et sauvegardes ne sont pas modifiées. Les terrains spécifiques du mode MOBA à trois voies ne font pas partie de ce catalogue et ne sont pas remplacés par ces scènes.

## Les mondes

| Plateau | Construction et animations |
| --- | --- |
| Table des Heures | Parquet en relief, astrolabe, compas et bougies vacillantes |
| Erg du Sahara | Sol de dunes maillées, palmiers au vent, lanterne et sable |
| Caravane de Gourara | Sable, tentes aux toiles ondulantes, tapis et chargements |
| Place du Souk | Dallage, anneaux de mosaïque et étals à auvents animés |
| Village Viking | Dalles givrées, maisons longues à toits enneigés, sapins au vent et foyers |
| Champ de bataille viking | Sol de pierre, Valknut géométrique, palissades, boucliers et bannières |
| Ruines de Tipaza | Dalles, frise circulaire, colonnes cannelées et mer ondulante |
| Cour de l’Empereur | Dallage, torii, lanternes et cerisiers qui bougent doucement |
| Nécropole des dalles | Pyramides, obélisques, palmiers et eau animée du Nil |
| Palais du Pharaon | Colonnes à chapiteaux, trône et bassin animé |
| Navire Pirate | Pont, bordages, canons, mâts, voiles animées et mer ; le pont reste fixe |
| Cercle des corbeaux | Frise de pierre, arbres nus au vent et oiseaux articulés |
| Sablier renversé | Dallage, orreries mobiles, gemmes et sablier en volumes |
| Fosse de l’Oubliée | Parois de puits, anneaux, chaîne, cloche et brume |
| Cimetière des noms effacés | Tombes, stèles, arbres, grille, lanterne et brume |
| Cour du Fléau | Basalte, colonnes brisées, trône, bannières et flammes |
| Désert de Verre | Terrain vitrifié, cristaux, roses de verre et particules magiques |
| Abysses Phosphorescentes | Sol marin, eau, colonnes, coraux et manta articulée en déplacement |
| Îles Célestes | Lac gelé, îlots et sapins flottants, rubans lumineux ondulants |

Le centre reste peu encombré pour la lisibilité. La table ne tourne pas ; seuls les éléments naturels et mécaniques prévus par chaque décor sont animés.

## Intégration et repli

- `RpgTableScene3D.jsx` charge à la demande `rpgWorldScene.js` ou la scène de galaxie.
- Le réglage **Option 3D** reste respecté. Le choix des terrains ne change pas.
- Une table partagée affiche deux scènes 3D, découpées sur la frontière existante des territoires. Le canvas n’intercepte aucun geste, est masqué aux lecteurs d’écran et reste sous les cartes.
- Les anciens calques décoratifs 2D sont masqués quand un rendu 3D est prêt, pour éviter de superposer des morceaux de photo aux volumes.
- Les peintures existantes restent le repli si la 3D est désactivée, si WebGL manque ou si le contexte est perdu. La restauration du contexte reconstruit le monde.
- Le vieux module `rpgTableScene.js` et ses fonctions de projection restent disponibles pour compatibilité et pour les tests historiques ; ils ne sont plus le moteur des plateaux affichés.

## Mouvement et performances

- Maximum 30 images/s ; pause réelle pendant les volets, le mulligan et les glissers. Arrêt quand l’onglet est masqué.
- `prefers-reduced-motion` et le choix local d’animations réduites donnent un décor fixe en 3D.
- Maillages statiques fusionnés par matériau, dalles instanciées, primitives partagées. Les pièces animées restent articulées.
- Budgets testés : moins de 65 maillages et 50 000 triangles par monde, sur ordinateur et téléphone. Les scènes actuelles sont généralement entre 5 000 et 20 000 triangles.
- Résolution adaptée à la surface et au pointeur tactile ; ombres désactivées sur tactile. Si les images deviennent lentes, réduction supplémentaire de résolution et arrêt des ombres.
- Redimensionnement : reconstruction du terrain selon le ratio d’écran, sans déplacer les cartes. Démontage : libération des géométries, matériaux, textures et contexte.

## Vérifications

- `npm run check:rpg-mondes-3d` : couverture des 19 mondes, géométrie finie, volumes, textures locales, budgets, animations et libération des ressources.
- `npm run check:rpg-table-3d` : mêmes tests avec les vérifications historiques des ressources et projections.
- Avec Vite lancé : `npm run check:rpg-mondes-3d-ui` (également `check:rpg-table-3d-ui`). Vrais rendus WebGL des 19 scènes à 1 440 et 390 px, capture de chaque modèle, mouvement réduit, perte/restauration du contexte, vrai duel à deux terrains, pause et interrupteur 3D, repli sans WebGL.
- `scripts/rpg-worlds-smoke.html?modele=village-viking` : banc du modèle seul ; sans paramètre, vraie page de duel isolée sans authentification ni données de compte. Aucune protection de connexion de l’application n’est modifiée.
- Captures ignorées par Git dans `visuels/plateaux-3d/`.
