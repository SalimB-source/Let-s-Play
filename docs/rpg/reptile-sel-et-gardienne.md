# Chevalier reptile du sel et Gardienne des sables ensevelis

## Gardienne des sables ensevelis

- Coût : **6 or** ; caractéristiques : **2 ATK / 2 DEF**.
- Son arrivée reste inchangée : choisir dans son cimetière une créature Sable de coût imprimé 6 ou moins et l’invoquer spécialement avec un bouclier avant son effet d’arrivée.
- Aucun changement des listes de decks ni des sauvegardes de collection.

## Chevalier reptile du sel

- Reste **4 or, 4/4, Défenseur**.
- Cristallisation réparatrice, une fois par présence : récupère **2 PV**, sans dépasser ses PV maximum, puis perd **Défenseur pendant son prochain tour de contrôleur** et le récupère à la fin de ce tour.
- Le soin est immédiat à la résolution ; la suspension n’est pas immédiate. Le chevalier reste Défenseur pendant le tour adverse intermédiaire.
- Le retrait futur de Défenseur s’applique aussi à pleine vie ou si Brûlure empêche le soin. Une capacité contrée ne produit aucun des deux effets.
- L’état différé est sérialisable et partagé entre Duel, PvP et Conquête. Le moteur de ciblage, l’IA et les pastilles lisent la suspension via `estDefenseur` ; les aperçus de table transportent aussi ce marqueur.
- Illustration modifiée : épée et bouclier en cristaux de sel, portrait 768 × 960, révision de cache `reptile-epee-bouclier-sel-v2`.

## Vérification

`node --test tests/rpg-porteurs-capacites.test.js tests/rpg-porteurs-equipements.test.js tests/rpg-porteurs-preconstruits.test.js tests/rpg-equipements-portes-art.test.js tests/rpg-textes-ascension.test.js`

La suite historique `rpg-nouveaux-defenseurs.test.js` présente 19 échecs également reproduits sur le moteur d’origine (scénarios encore financés en mana coloré et ancien taux de coup critique). Les contrôles globaux `rpg-art-allegee.test.js` signalent des dimensions/poids préexistants sur d’autres images ; le portrait du reptile respecte les limites actuelles.
