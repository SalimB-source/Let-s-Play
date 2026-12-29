# Les tests des règles du Sablier

`npm run check:regles` lance toute la suite : 507 fichiers, 7 068 tests, moins
d'une minute. GitHub la lance aussi à chaque pull request et à chaque arrivée
sur `main` (`.github/workflows/regles-sablier.yml`).

Un nouveau fichier `tests/rpg-*.test.js` ou `tests/sablier-*.test.js` entre dans
la suite sans rien déclarer. `npm run check:regles -- --liste` affiche les
fichiers retenus.

## Écrire un test

- `tests/helpers/rpg-duel-or.js` crée un duel : `rpgNouveauDuelRiche` donne
  100 pièces d'or à chaque camp, `rpgNouveauDuelAvance` commence en plus au
  tour 10 (les Sites et les attaques sont permis).
- `tests/helpers/rpg-scene.js` pose une carte sans rejouer l'économie :
  `rpgJouerCreatureEnScene` offre le coût et prête le tour,
  `rpgJouerCreaturePrete` permet en plus d'attaquer tout de suite.
- Un test de l'or, du tour ou du délai d'attaque appelle le moteur directement.

## La remise en état de décembre 2026

Sur 10 581 tests, 4 524 échouaient. Environ 980 ont été réparés : seule leur
mise en place était périmée (mana au lieu de l'or, pose hors de son tour,
critique à 25 % au lieu de 8 %, paquets de 30 cartes…). Les autres décrivaient
un jeu qui n'existe plus et ont été retirés :

| Raison | Tests retirés |
| --- | ---: |
| Plateau à trois voies (ancienne Conquête), que le jeu n'ouvre plus | 1 864 |
| Sorts retirés du jeu, devenus des capacités de créature | 435 |
| Mana et terrains, remplacés par l'or | 40 |
| Anciennes fiches de cartes et mécaniques retirées (Liens, durabilité, portée, Attaque ciblée, combat collectif, mulligan…) | 813 |
| Variantes d'une boucle dont les autres cas restent testés | environ 400 |

Seuls des tests entièrement en échec ont été supprimés, et 31 fichiers devenus
vides avec eux. Les tests du plateau à trois voies qui passent encore sont
gardés. La couverture du moteur de duel n'a pas bougé (91 % des lignes), mais
plusieurs scénarios de l'IA ont disparu avec les sorts qu'ils jouaient : c'est
l'endroit où de nouveaux tests seraient les plus utiles.

## Ce que la suite ne couvre pas encore

- **Les tests d'écran** (262 fichiers) montent la page avec Vite ou jsdom. Ils
  prennent plus de dix minutes, et environ quatre fichiers sur dix échouent
  encore. Le script les écarte.
- **`rpg-art-allegee`** échoue pour de bon : le catalogue d'illustrations pèse
  67 Mo pour 49 prévus. `npm run art:aleger` allège les peintures concernées.
- **`tests/fixtures/rpg-lisibilite-dette.json`** liste 35 règles CSS sous 10 px.
  Le test refuse d'en ajouter ; la liste ne peut que raccourcir.

## Défauts trouvés en chemin

Corrigés :

- La boutique d'illustrations comptait des cartes retirées du jeu : son compteur
  ne pouvait jamais être complet.
- Sur téléphone en portrait, la carte jouée partait d'un point sous l'écran au
  lieu de sa place dans la main.
- Trois effets (Clairvoyance, Fauchage, destruction d'un Site légendaire)
  n'avaient pas de famille d'icône.

À décider :

- **Les premiers étages des tours sont plus durs que prévu.** `rampeEtage`
  prévoit 0 carte mythique à l'étage 1 et une de plus par étage. Les paquets
  réellement joués en comptent de 2 à 10, parce que les places laissées par les
  sorts retirés sont comblées sans tenir compte du plafond.
- La récompense du niveau 52 est la peinture de `serment-de-la-forge`, une carte
  retirée.
- La Tour des Souverains n'a pas de décor 3D.
- `armure-d-epines` et `casque-d-epines` portent l'élément « terre », qui
  n'existe pas : elles prennent le cadre Sable.
