# Archonte, Défenseur et armes uniques

## Règles

- Chaque arme imprimée (y compris une magie dont l’effet est une arme) est limitée à **un exemplaire par deck**. Deux armes différentes restent autorisées ; les préconstruits conservent exactement deux armes distinctes.
- Aucun reset des decks personnels, aucune hausse de version de sauvegarde. Les listes personnelles existantes ne sont pas réécrites ; l’atelier et la validation appliquent le nouveau quota commun.
- **Défenseur ne peut pas déclarer d’attaque**, même avec À distance, Envol, Infiltration ou Attaque ciblée. Blocage, riposte et capacités restent distincts. La suspension temporaire de Défenseur du Chevalier reptile du sel continue de permettre ses attaques.
- L’Archonte du sablier noir conserve son coût et ses statistiques. Son renfort d’arrivée disparaît. **Orbe du chaos**, une réponse utilisable une fois par présence, inflige **3 dégâts** à une créature adverse ciblée en jeu lorsqu’une attaque adverse est déclarée.
- La cible n’est pas nécessairement l’attaquant : ni portée, ni rangée, ni voie ne la limitent. Infiltration, immunités, protections contre les effets, boucliers et esquives conservent leur fonctionnement normal.

## Interface et résolution

Le même panneau présente « La créature X déclare une attaque », les cibles de l’Orbe et le bouton explicite pour ne pas l’utiliser et résoudre l’attaque. Les doublons de créatures sont distingués par leur position. Ce composant est partagé entre Duel/PvP et Conquête.

La réponse passe par `rpgActiverEffetReponse`, avec validation centrale de la source, de la fenêtre et de la cible. Elle n’est pas accessible par l’activation ordinaire. Le protocole PvP transmet la cible à l’arbitre ; l’adaptateur Conquête synchronise les sorties et les événements de dégâts/soins. L’IA peut utiliser l’Orbe.

Les résolutions automatiques prennent désormais en compte les réponses du plateau : une main vide ne fait plus sauter l’offre de l’Archonte. Si l’attaquant meurt, le résolveur annule son attaque sans la transformer en frappe directe. Toucher une autre créature conserve la déclaration initiale.

Portrait et deux formats paysage actualisés, avec révisions de cache ciblées. Aucun changement aux anciens plateaux.

## Validation

182 tests ciblés :

```sh
node --test tests/rpg-archonte-reponse-attaque.test.js \
  tests/rpg-porteurs-capacites.test.js \
  tests/rpg-decks-equilibre-armes.test.js \
  tests/rpg-effets-reponse-manuels.test.js \
  tests/rpg-defenseurs-distance-ui.test.js \
  tests/rpg-defenseurs-distance.test.js
npm run build
git diff --check
```

Les tests de réponse couvrent les deux camps et les trois modes, la cible hors voie/portée, l’attaquant détruit, le refus des cibles falsifiées, les protections/boucliers, le passage volontaire, l’IA et le panneau rendu côté serveur.

Contrôle séparé des suites historiques `rpg-classique-combat-individuel`, `rpg-moba-combat-individuel-integration`, `rpg-moba-reponse-attaque` et `rpg-art-paysage` : **67 échecs sur 90 déjà reproduits sur HEAD 6ee94c2**, avant cette modification. Les fixtures et attentes historiques de ces suites ne sont pas une validation verte globale. Les anciens tests qui autorisaient les Défenseurs à attaquer décrivent par ailleurs une règle désormais remplacée ; la suite ciblée de Défenseurs À distance a été actualisée.
