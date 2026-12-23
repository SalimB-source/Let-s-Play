# Économie de reconstruction — Duel, PvP et Conquête

## Règles

- Le revenu versé au début de chaque tour **grandit avec les tours personnels du camp** : **1 or** au 1er, **2** dès le 2e, **3** dès le 4e, **4** à partir du 7e. Les paliers sont dans `RPG_PALIERS_REVENU_OR` (`rpgRevenuOr.js`).
- À cet instant, s’il ne contrôle **aucune créature combattante vivante**, il reçoit **1 or supplémentaire**. Les Sites (éveillés ou non) et les Structures ne bloquent pas ce secours. Un Défenseur, un jeton, une créature gelée, étourdie ou sans attaque reste une présence combattante.
- La destruction d’une créature ennemie **ne rapporte plus d’or à son auteur**, quel que soit son coût, la source ou le mode de jeu.
- L’or non dépensé reste en réserve. Les prix imprimés, les revenus des Sites et Structures, Butin, les gains d’effets et les remboursements de contre restent inchangés. La compensation du propriétaire d’une victime d’attaque à distance reste également inchangée.

Le premier joueur commence donc avec **2 or** (1 + secours, plateau vide). L’autre camp attend son premier tour pour recevoir son revenu. Les mulligans ne répètent pas le versement.

Le secours est évalué **avant les effets de début de tour**. Une créature qui revient ensuite ne retire pas l’or déjà gagné ; une créature qui meurt ensuite par brûlure n’ajoute pas un secours rétroactif. Une créature **ne se sacrifie plus contre de l’or** ; seul un Site ou une Structure peut être envoyé volontairement au cimetière, pour 2 or (`RPG_OR_SACRIFICE_SITE`).

## Implémentation

`rpgRevenuOr.js` partage le calcul entre le moteur et la prévision du coffre, sans mutation. `rpgDuel.js` crédite le premier tour et les tours suivants avec ce même calcul, dans un événement unique au coffre. Les sources de cartes conservent leurs événements propres. Les trois modes utilisent le moteur commun, y compris les vues inversées PvP et les parties rechargées. Aucune migration de collection/deck ni modification de version de sauvegarde.

Les règles du tutoriel et de la Conquête sont actualisées. Leur mention du sacrifice d’un Site est corrigée à 2 or pour refléter le moteur existant, sans changer ce dernier.

## Vérifications historiques de la reconstruction (avant retrait de la prime)

- **260/260** : reconstruction (63 nouveaux tests), prévision de revenu, Structures, compensation à distance et prime fixe (coûts 1 à 8), IA économique, Butin, animations d’or, remboursements de contre.
- **11/11** ciblés : affichage React du revenu, règles économiques du moteur, pose réelle par l’API arbitre et cinq préconstruits PvP avec le nouvel or initial.
- Build production réussi ; `git diff --check` propre.
- Comparaison de 480 tests historiques avec la base `c9fbf24b9b39431b5464106145f29eb9594a6fed` : **aucun nouveau scénario en échec**. La base en a 321, cette version 313 (tests anciens sur mana, règles/catalogues, sacrifices et interface notamment). Ces suites ne sont donc pas présentées comme entièrement vertes ; leurs problèmes préexistants ne sont pas corrigés ici.


## Retrait de la prime d’élimination

Tuer une créature adverse ne crédite plus le tueur, par combat (même avec
morts simultanées), sort, capacité ou dégâts différés. Aucun événement d’or
ni son de pièce n’est créé pour cette mise à mort. La compensation du joueur
qui perd une créature sous un tir reste en place, de même que les gains
explicites des cartes (Butin, solde du Mousse, etc.), les sacrifices, les
revenus de début de tour et les remboursements de contre ou de destruction
ciblée. Les anciens journaux d’animation restent lisibles, sans rejouer ni
modifier leur économie passée.
