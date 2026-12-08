# Repères d’action des créatures — plateau classique

## Périmètre

Un libellé compact sur les créatures alliées du plateau classique, visible jusqu’à 700 px : Prête, Gelée, Étourdie, Engagée, Défense, Arrivée, 1er tour, Sans ATQ ou Bloquée. Un seul état est affiché ; étourdissement et gel ont priorité. Les libellés sont différenciés par le texte, pas seulement par la couleur. Ils restent décoratifs et n’interceptent aucun geste. Les descriptions accessibles des cartes incluent l’explication de l’état, sur toutes les tailles d’écran.

« Prête » exige le résultat de `rpgPeutAttaquer`, une cible légale fournie par le plateau, le tour du joueur et une phase d’attaque non consommée. L’aide ne confond pas gel (attaque/blocage indisponibles) et étourdissement (aucune action). Rapidité et Rapidité accordée sont lues par le helper existant du mal d’invocation. Les situations non reconnues ne reçoivent pas de faux libellé de disponibilité.

Toucher une créature alliée ne pouvant pas attaquer affiche une explication courte dans le bandeau existant, sans remplacer les actions du clic. L’explication est temporaire, recalculée après mise à jour de l’état et masquée pendant les choix de cible, de capacité ou de sacrifice. Une créature gelée reste notamment une cible d’équipement. Les cartes adverses, réserves d’Ascension et rendus MOBA ne reçoivent pas ce nouveau badge. Pas de refonte du menu d’actions.

Aucune modification du moteur, des actions autorisées, des dégâts, des sauvegardes ou des récompenses. Le MOBA conserve ses indicateurs actuels : ses règles de disponibilité ne sont pas recalculées avec celles du classique.

## Validation

- `npm run check:rpg-etat-creatures` : 8 tests réussis (priorité des états, immutabilité, disponibilité, Rapidité/premier tour, absence de badges hors périmètre, conservation des clics, refus expliqué sans intention réseau, disparition au dégel, équipement légal sur créature gelée, visuels Nil/étourdissement existants).
- `npm run check:rpg-aide-main` : 17 tests réussis, couvrant également le ciblage et l’annulation classique/MOBA.
- `npm run build` : réussi, avertissement de taille de certains bundles ; `git diff --check` réussi.
- Chromium : page de duel classique montée localement avec quatre états simulés à 320×568, 390×844 et 1440×1000. Libellés contenus dans les cartes sur téléphone, badges masqués sur PC, explication du gel au clic, aucune erreur JavaScript. Les entités du harnais sont simulées pour les captures ; pas de partie complète, de synchronisation distante ni de validation paysage.

## Échecs préexistants laissés inchangés

Une vérification élargie des anciennes suites a aussi été effectuée :
- `rpg-engagement-visuel.test.js` : une assertion statique exige l’ancienne expression exacte `entite.attaquee ? 'is-attacked' : ''`, alors que la classe inclut déjà les effets activés et la défense préparée sur la base. Même échec reproduit dans une archive propre de HEAD.
- `rpg-momie-etourdissement.test.js` et `rpg-sacrifice-engagement.test.js` : 25/33 tests réussis sur la base propre, mêmes 8 échecs qu’avec ce lot (attente d’un Blocage inné, anciennes préparations de mana/emplacement/sacrifice). Les règles, recettes et fixtures de ces suites n’ont pas été modifiées pour les faire passer.
