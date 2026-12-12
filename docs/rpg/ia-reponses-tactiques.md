# IA — réponses tactiques du duel

## Comportement

En duel individuel, l’IA compare désormais le résultat de l’attaque annoncée dans plusieurs cas : laisser passer, répondre avec une créature, ou jouer une magie rapide encore autorisée. Le moteur reste seul juge des cibles, coûts, protections et limites d’utilisation.

- Choisit parmi toutes les réponses de plateau disponibles, pas seulement la première.
- Évalue l’état **après** la réponse et la résolution du combat : une cible à 3 PV avec une parade n’est pas considérée comme une élimination automatique.
- Peut conserver une capacité par présence si l’attaquant est déjà condamné sans perte utile à éviter.
- Utilise le Veilleur pour sauver un allié, mais évite de sacrifier l’intercepteur sans bénéfice.
- Ne compte pas les PV temporaires au-delà du plafond permanent comme un soin durable.
- Préserve les contres universels lorsque des contres spécialisés conviennent ; à souplesse égale, évite de révéler une source infiltrée ou de dépenser son attaque disponible.
- L’évaluation générale des PV est strictement croissante, y compris autour du seuil de danger de 7 PV.

## Garanties et limites

La recherche utilise des copies isolées et trois scénarios de hasard fixes, pondérés vers l’issue ordinaire. Il s’agit d’une estimation tactique, pas d’une prédiction du prochain jet ni d’une espérance probabiliste exhaustive. Les identités de la main adverse et des pioches futures sont masquées. Aucun jet réel, identifiant d’entité ou état du duel n’est consommé par la réflexion.

Les candidats de magie rapide sont limités par la largeur du profil. Les capacités de plateau sont limitées par les sources et cibles légales du champ. Pas de recherche récursive des tours suivants dans une fenêtre de réponse.

Le profil Récit conserve sa politique accessible. Le planificateur de combat n’est pas appliqué au brouillard, au combat collectif historique ou à Conquête, dont les règles et l’IA restent séparées. Un effet dont la résolution suspend un choix obligatoire garde le comportement de repli existant.

## Tests

`tests/rpg-ia-reponses-tactiques.test.js` couvre les réactions utiles/inutiles, interceptions, parades, choix entre sources, consommation réelle d’un contre spécialisé, légalité, monotonie des PV, indépendance des informations cachées, absence de mutation et borne de réflexion sur un grand plateau.

La fixture du test historique de l’Archonte rend l’attaquant réellement dangereux : si sa mort est déjà assurée sans perte importante, tirer sur une autre menace peut désormais être préférable.

```sh
node --test tests/rpg-ia-reponses-tactiques.test.js \
  tests/rpg-archonte-reponse-attaque.test.js \
  tests/rpg-veilleur-redirection.test.js \
  tests/rpg-effets-reponse-manuels.test.js \
  tests/rpg-ia-economie.test.js \
  tests/rpg-ia-djinn-suite-tour.test.js
npm run build
```

## Préparation du tour : activer ou garder l’attaque

`rpgPlanActivationIA.js` complète le choix des capacités en phase principale du duel individuel :

- Compare plusieurs sources, au lieu d'activer systématiquement la première capacité intéressante.
- Pour les dégâts, malus, soins et exils ciblés simples, examine les autres cibles légales, y compris un tir préparant le coup d'un allié.
- Compare chaque activation suivie d'attaques avec les attaques sans activation. L'IA peut ainsi garder un coup gagnant plutôt que produire une pièce, ou dépenser un tir pour retirer l'écran d'un finisseur.
- Valorise davantage les premières pièces que l'accumulation d'or et ne compte pas une attaque comme disponible en principale2.
- Retire de l'évaluation finale les bonus temporaires d'ATQ/DEF non exploités ; les simulations de combat utilisent bien leurs véritables statistiques renforcées.

La recherche explore jusqu'à deux attaques en Normale, trois dans les profils à prescience, avec une largeur de trois et un budget par candidat de 12 ou 24 essais. Chaque candidat reçoit le même budget ; au-delà de 24 candidats, la politique historique prend le relais. Les effets non couverts (notamment pioche, renforts, échos et montants aléatoires), les choix suspendus ou les changements d'effectif de main/paquet provoquent également ce repli conservateur.

C'est une estimation au jet médian, supposant les réponses adverses passées, **pas une garantie de victoire**. Elle ne déroule pas de prochain tour et ne teste pas des cartes piochées. Les cartes cachées restent masquées, les identifiants et le hasard réel sont isolés. Le niveau Récit, le brouillard et Conquête gardent leur politique existante.

Les tests de ciblage de l'Archère, d'Ounès et des porteurs sont recentrés sur une situation où activer est préférable à attaquer : ils ne doivent plus exiger le gaspillage d'une capacité quand une attaque gratuite fait mieux.

```sh
node --test tests/rpg-ia-plan-activation.test.js \
  tests/rpg-givre-sonneur-or.test.js \
  tests/rpg-ounes-evolution.test.js \
  tests/rpg-rempart-evolution.test.js \
  tests/rpg-porteurs-capacites.test.js
```

## Placement des cartes

`rpgPlacementIA.js` remplace le regroupement systématique au centre par une lecture publique des cases légales en duel à lignes :

- couvre les colonnes permettant une attaque directe et les soutiens arrière que le nouveau corps peut réellement protéger ;
- pondère les occasions d'attaque, l'exposition de la nouvelle créature et les cibles légales de sa capacité ;
- privilégie une case donnant accès à la cible d'arrivée déjà choisie ; cette case est conservée entre décision, annonce et résolution, ou recalculée si elle a été occupée pendant la réponse ;
- traite les Sites comme non-combattants et privilégie leur placement au fond ;
- respecte la ligne imposée, les occupations physiques des anciennes sauvegardes et les cases libérées par les matériaux exclus.

Les requêtes de combat et de ciblage du moteur sont utilisées sans exécuter de coup ni créer d'entité réelle. Le brouillard désactive l'analyse tactique du champ adverse. Aucun déplacement, revenu ou effet de carte n'est ajouté aux règles.

En Conquête, l'IA compare toutes les cases libres de chaque voie admissible, au lieu de seulement la première. La valeur d'une capacité ciblée future dans cette colonne est estimée avec les choix légaux de l'adaptateur, en projetant la disponibilité sur une copie de la source.

`tests/rpg-ia-placement-tactique.test.js` couvre les protections, l'exposition, la portée du Cyclope, les Sites, le suivi d'une arrivée ciblée, l'occupation d'une case pendant une réponse, les anciennes positions, la symétrie des camps, le brouillard, l'absence de mutation et le choix de la seconde case en Conquête pour les deux camps.
