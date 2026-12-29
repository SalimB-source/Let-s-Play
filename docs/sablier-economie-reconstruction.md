# Économie d’or — Duel, PvP et Conquête

## Règles

- Le revenu versé au début de chaque tour est **fixe : 1 or**. Les Structures l’augmentent.
- Chaque camp **commence avec la Structure de son deck, au niveau 1** : grisée, elle ne produit pas encore d’or. Elle se choisit dans l’éditeur (`deck.structureId`), parmi les cinq, offertes à tous. Sans choix, c’est celle de l’élément le plus présent dans le deck.
- Aux niveaux 1 à 6, un camp reçoit **1, 2, 3, 5, 8 puis 10 or par tour**, revenu fixe compris (`rpgOrParTour`) : la Structure en ajoute 0, 1, 2, 4, 7 puis 9 (`RPG_STRUCTURE_OR`). Les améliorations coûtent **1, 2, 3, 5 puis 8 or**. L’interface affiche toujours le total. **Une amélioration par tour**, en phase principale.
- La Structure **ne peut être ni attaquée, ni ciblée, ni détruite**, ni envoyée au cimetière. Elle n’est plus une carte : ni dans les 20 cartes, ni à l’étal, ni au Souk. Dans les anciens decks, deux communes par Structure prennent sa place et rejoignent la collection (`RPG_STRUCTURE_REMPLACANTES`).
- Les leçons (sauf « Le shop et la Structure », qui enseigne ces règles) et les parties commencées avant cette règle gardent l’ancien revenu par paliers (`RPG_PALIERS_REVENU_OR`), sans Structure de départ.
- Le revenu est **le même que le plateau soit vide ou non** : l’or de reconstruction (1 or sans créature combattante) a été retiré.
- La destruction d’une créature ennemie **ne rapporte plus d’or à son auteur**, quel que soit son coût, la source ou le mode de jeu.
- L’or non dépensé reste en réserve. Les prix imprimés, les revenus des Sites et Structures, Butin, les gains d’effets et les remboursements de contre restent inchangés. La compensation du propriétaire d’une victime d’attaque à distance reste également inchangée.

Le premier joueur commence donc avec **1 or**. L’autre camp attend son premier tour pour recevoir son revenu. Les mulligans ne répètent pas le versement.

Une créature **ne se sacrifie plus contre de l’or** ; seul un Site ou une Structure peut être envoyé volontairement au cimetière, pour 2 or (`RPG_OR_SACRIFICE_SITE`).

## Implémentation

`rpgStructuresNiveaux.js` porte les niveaux et les prix. Le drapeau `duel.structuresEvolutives` est posé par la page et par l’arbitre en ligne ; l’état tient dans `camp.structure` (hors de `camp.creatures`, donc hors d’atteinte de tous les effets), `structure.niveauStructure` et `camp.structureAmelioree`. En ligne, la Structure voyage à côté du deck (`structure`) et l’arbitre la range à la fin de la liste enregistrée. En ligne, l’amélioration est l’intention `ameliorer-structure`. L’IA améliore avant d’acheter, sauf si elle est menacée. Les Sites ne comptent pas comme des créatures (`nombreCorps`, `rpgLignes.js`).

`rpgRevenuOr.js` partage le calcul entre le moteur et la prévision du coffre, sans mutation. `rpgDuel.js` crédite le premier tour et les tours suivants avec ce même calcul, dans un événement unique au coffre. Les sources de cartes conservent leurs événements propres. Les trois modes utilisent le moteur commun, y compris les vues inversées PvP et les parties rechargées. Aucune migration de collection/deck ni modification de version de sauvegarde.

Les règles du tutoriel et de la Conquête sont actualisées. Leur mention du sacrifice d’un Site est corrigée à 2 or pour refléter le moteur existant, sans changer ce dernier.

## Vérifications historiques de la reconstruction (règle retirée depuis)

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
