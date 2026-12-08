# Refonte des équipements portés — terminée

> Une nouvelle passe de silhouettes d’ombre est en cours : voir
> `equipements-ombres.md`. La première refonte ci-dessous est l’historique ;
> les révisions effectives et les deux états sont dans `equipements-portes.json`.

## Direction validée

Les 31 équipements actifs doivent être portés ou utilisés par une créature.
L’objet reste le sujet principal : cadrage serré, détails et lumière sur
l’équipement, porteur secondaire. Dark fantasy sombre et détaillée, sans texte
ni cadre. Le Javelot du beffroi conserve un fond abstrait, sans village ni tour.
Aucune modification des effets, des decks personnels ou des alternatives achetées.

## Avancement

**31 illustrations intégrées sur 31.**
Le fichier `equipements-portes.json` constitue l’inventaire exhaustif :
`refait` signifie que le nouveau JPEG est effectivement livré, `a-faire`
signifie que l’illustration précédente reste en place. Trois lots de dix images
sont intégrés. Le deuxième couvre la Cape de soin, le Marteau du tonnerre,
la Takouba des pistes, le Bâton des citernes, l’Armure de cendres, la Lance
de givre, la Hache de la banquise, les Sandales de Tislit, la Cuirasse de sel
et le Javelot du beffroi. Le troisième couvre la Jitte d’Amayas, la Lame des ergs, la Takouba de Tin
Hinan, la Sphère de rotation, l’Arc long des dunes, le Carquois de braise,
l’Arbalète de précision, l’Arc de givre, la Lunette du guetteur et le Sabre
du croissant noir. La Lance de la lune givrée complète ensuite le catalogue.

Chaque image intégrée est un JPEG progressif de 768 × 960, de moins de 260 Ko.
Les trente et une cartes refaites reçoivent une nouvelle révision de cache
(`equipements-portes-v1`, sauf correction individuelle indiquée dans le JSON).
Les équipements retirés et les alternatives achetées ne sont pas modifiés.

## Vérifications du premier lot

- Contrôle visuel des dix compositions : équipement porté/tenu et mis en avant.
- `node --test tests/rpg-equipements-portes-art.test.js tests/rpg-armes-flottantes-art.test.js` : **13/13**.
- `npm run build` : réussi (avertissements de taille de chunks existants).
- `git diff --check` : réussi.
- Les suites `rpg-art-allegee`, `rpg-art-paysage` et `rpg-soleil-rouge`
  présentent les **mêmes 49 échecs** sur le commit de base et sur le travail
  courant, sans nouvel échec. Notamment : ancienne Cape de soin en 928 × 1152,
  deux autres JPEG au-dessus du plafond et attentes de règles devenues obsolètes.
  Ces écarts hors lot n’ont pas été corrigés dans cette refonte graphique.

## Vérifications du deuxième lot

- Contrôle visuel des dix nouveaux JPEG : équipement porté/tenu dominant,
  Javelot sur fond abstrait sans tour ni village.
- `node --test tests/rpg-equipements-portes-art.test.js tests/rpg-armes-flottantes-art.test.js tests/rpg-armes-arrivee-ui.test.js` : **24/24**, contrôle UI du Javelot compris.
- `npm run build` et `git diff --check` : réussis.
- La Cape de soin est maintenant au bon format. Le contrôle global
  `rpg-art-allegee` signale encore les deux échecs préexistants hors lot :
  géométrie de la Chevalière du bâton sacré, poids de cette carte et du
  Tercio de cuivre. Aucun assouplissement de ces contrôles.

## Finalisation et correction de la Jitte

- Jitte d’Amayas remplacée : tige de fer courte et émoussée avec un seul
  crochet latéral, tenue par un porteur chacal. Ce n’est plus une lame.
  Révision individuelle `jitte-portee-crochet-v2`.
- Lance de la lune givrée intégrée : pointe givrée et collerette en croissant,
  arme tenue au premier plan par son porteur.
- Lance de givre conservée strictement à l’identique lors de cette correction,
  conformément au dernier retour utilisateur (empreinte SHA-256 vérifiée).
- Tests ciblés : **35/35** ; build et `git diff --check` réussis.

## Correction de l’Armure de cendres

Illustration remplacée après retour utilisateur : porteur orc vivant avec tête
et cou visibles, plaques couvertes de cendres, sans fissures de lave ni flammes.
L’armure reste dominante dans le cadrage. Révision individuelle
`armure-cendres-portee-v2` pour remplacer aussi le premier lot déjà en cache.

## Vérifications du troisième lot

- Contrôle visuel des dix nouveaux JPEG : équipement porté ou tenu, sujet
  principal de l’image, sans texte ni cadre. La Lame des ergs est tenue dans
  la gueule d’un chien de sable ; les accessoires sont bien utilisés.
- La correction de l’Armure de cendres et sa révision individuelle sont conservées.
- `node --test tests/rpg-equipements-portes-art.test.js tests/rpg-armes-flottantes-art.test.js tests/rpg-armes-arrivee-ui.test.js` : **34/34**.
- `npm run build` et `git diff --check` : réussis.
- Aucun effet de carte, deck ou choix d’illustration alternative modifié.
