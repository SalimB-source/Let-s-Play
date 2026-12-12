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
