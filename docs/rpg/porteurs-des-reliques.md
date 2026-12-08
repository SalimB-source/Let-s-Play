# Les Porteurs des reliques

Dix créatures jouables inspirées des porteurs des équipements, avec des
portraits dédiés centrés sur les personnages. Les armes et armures restent
des cartes séparées : aucun équipement ni bonus d’équipement gratuit à la pose.

| Créature | Élément | Or | ATQ/DEF | Capacités |
|---|---|---:|---|---|
| Orc des cendres | Braise | 4 | 3/5 | Défenseur, Contre-attaque |
| Chacal de la garde d’Amayas | Sable | 3 | 3/2 | Infiltration, Bouclier |
| Minotaure du tonnerre | Braise | 5 | 5/4 | Overkill |
| Gardien du croissant givré | Neige | 5 | 3/5 | Attaque ciblée, Clairvoyance |
| Loup briseur de banquise | Neige | 4 | 3/3 | Rapidité |
| Ours du tonnerre | Neige | 6 | 5/5 | Fauchage |
| Chevalier reptile du sel | Sable | 4 | 4/4 | Défenseur |
| Veilleur des citernes | Eau | 3 | 2/4 | Clairvoyance |
| Lionne des pistes royales | Sable | 5 | 4/4 | Butin, Rapidité |
| Guetteur corbeau | Ténèbres | 4 | 3/2 | À distance, Infiltration, Envol |

## Effets activés

Règle commune existante : une fois par présence, à partir du prochain tour
du contrôleur, à la place de l’attaque. Étourdissement et Infiltration des
cibles sont respectés. Activer consomme l’Infiltration de la source.

- **Chacal — Crochet du guetteur** : inflige à une créature adverse À distance
  ciblée des dégâts égaux à son attaque actuelle (bonus compris). La portée
  commune des effets est respectée, y compris le fond dans sa colonne.
  Après un flash ou une réponse, relit l’attaque actuelle ; si la source a
  disparu, conserve son attaque connue à l’annonce. Une cible qui perd
  À distance n’est plus admissible. Pas de Contre-attaque sur cette carte.
- **Loup — Brise-banquise** : détruit l’arme de la créature ciblée dans sa zone
  d’attaque puis lui inflige 4 dégâts. Les bonus d’équipement partent d’abord.
  Si l’arme a déjà disparu à la résolution, pas de dégâts. Le Bouclier peut
  bloquer l’ensemble. Aucun gain d’or ni pioche implicite.
- **Reptile — Cristallisation réparatrice** : récupère lui-même 2 PV, dans la
  limite de ses PV maximum. Aucun soin à ses voisins ni au joueur. La brûlure
  empêche le soin comme pour les autres créatures.

## Illustrations

- Portraits propres en JPEG progressif 768 × 960, chacun sous 260 Ko.
- Orc : tête et cou visibles, plaques couvertes de cendres, sans lave.
- Chacal : jitte émoussée à un seul crochet, et non épée.
- Ours du tonnerre : ours au marteau et aux éclairs, pas ours à la hache.
- Lionne : sprint, longue foulée, cape tendue et traînée de sable.
- Chevalier reptile : visage reptilien vivant, armure incrustée de sel.
- Arbalète de précision corrigée : portée par un corbeau reconnaissable au
  bec et aux contours, sombre conformément à la passe des porteurs en ombres.
  Révision individuelle `equipements-ombres-corbeau-v2` ; les autres portraits
  et illustrations d’équipements ne sont pas retouchés dans cette correction.

## Intégration et contrôles

Définitions : `src/games/rpgPorteursEquipements.js`, catalogue commun et audit
Conquête. Disponibles dans le vivier du Souk ; pas d’ajout automatique à la
collection de départ ou aux decks. Aucun changement de version ni écrasement
des decks personnels.

- `rpg-porteurs-equipements.test.js` : **53 tests** de catalogue, portraits,
  vivier, audit et pose dans les deux camps Duel/Conquête, coût, mots-clés,
  Bouclier initial et sérialisation.
- `rpg-porteurs-capacites.test.js` : **61 tests** de profils et d’effets,
  Duel/PvP/Conquête, deux camps, dégâts variables, restrictions, consommation,
  soin personnel, brûlure, retrait d’arme, létalité, protections, flash,
  sérialisation et IA.
- Avec les trois suites ciblées équipements : **150 tests validés**.
- Les suites dragons, ciblage du Cyclope, Infiltration, séquence et résumés
  d’activation ont les mêmes **17 échecs préexistants** sur le commit de base
  et sur le travail courant, sans nouvel échec.
- Build et `git diff --check` réussis.

Le contrôle global `rpg-art-allegee` présente encore les écarts historiques
hors lot ; ses plafonds n’ont pas été assouplis. Chaque portrait ajouté est
contrôlé individuellement.
