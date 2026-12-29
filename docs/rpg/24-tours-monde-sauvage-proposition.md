# Intégration — les trois tours du Monde sauvage

> **Statut : intégré après la Tour des Souverains.** Les 48 créatures et neuf decks IA-only restent hors du catalogue joueur. La progression compte 15 tours/64 étages au total; les 12 tours/55 étages historiques de Bab El et leur Atlas restent distincts. L’expédition dispose de sa carte dédiée sur le fond 4K approuvé, de six scènes narratives, de trois modèles/couvertures 3D et des portraits locaux des 48 créatures. Les miniatures d’étage et scènes de l’expédition reprennent les couvertures des tours.

## Décisions confirmées

- Il y a **trois tours**, dont **une seule tour Nature**.
- Cette tour utilise un sixième élément **Nature**, réservé aux decks IA pour le moment, sur le modèle des cartes de la Tour Oubliée.
- Les deux autres tours sont consacrées à des dinosaures féroces de forêt : **Braise + Ténèbres** pour les prédateurs, **Sable + Eau** pour les colosses.
- Chaque tour contient un pool de **16 créatures uniques**; ses trois étages disposent chacun d’un deck IA de **20 créatures** composé à partir de ce pool. Cela représente **48 fiches uniques et 9 decks IA**. Aucun sort ni magie n’appartient à ces pools.
- Répartition par tour : **7 communes, 4 inhabituelles, 3 rares, 2 mythiques**.
- Aucune de ces fiches n’entre dans le catalogue joueur, la collection, le Souk ou les decks PvP.

Le registre IA-only est résolu par les lookups du moteur, mais reste absent de `RPG_DUEL_CARDS`; les validations de decks joueurs refusent les fiches `aiOnly`. Nature est reconnue uniquement sur ces fiches et n’est pas ajoutée à `RPG_ELEMENTS`/`RPG_COULEURS`. Les neuf listes IA de 20 créatures sont reliées aux neuf étages après la Tour des Souverains et résolues séparément de `RPG_STORY_DECKS`.

## Règles d’intégration

- `RPG_STORY_TOURS` conserve les douze tours historiques de Bab El; `RPG_CONQUETE_TOURS` leur ajoute la Sylve, les Prédateurs puis les Colosses. La Sylve exige la conquête des Souverains; les deux tours suivantes attendent la précédente.
- L’Atlas de Bab El conserve ses lieux et son fond. Après la conquête des Souverains, son bouton ouvre un Atlas distinct dont le trajet est débarquement → Sylve → Canopée → eaux intérieures, sur `carte-monde-sauvage-4k.png`.
- Le récit garde les 24 scènes/illustrations historiques de Veyra et ajoute six scènes de l’expédition. Les adversaires narratifs restent sans portrait/avatar dédié; les couvertures 3D servent de repli. Les portraits des 48 fiches créature sont intégrés séparément.
- La puissance et les compositions du deck Souverains restent intactes.
- Les listes IA réutilisent les fiches de leur tour, avec au plus deux exemplaires d’une carte non mythique et un exemplaire d’une mythique.
- Les créatures réutilisent les règles déjà présentes dans le moteur : Rapidité, Envol, À distance, Défenseur, Bouclier, soin, dégâts et auras. **Nature sauvage** réutilise la croissance permanente après un combat survécu (`croissanceSurvieCombat`) : +1/+1 par combat contre une créature auquel elle survit. Pas de nouveau sort ni de nouvelle règle de combat.
- Les intitulés de tours, personnages et cartes sont des **noms de travail**.
- Les images temporaires de `.cache` ne sont pas des ressources du jeu. Les portraits et panoramas utilisés sont les fichiers locaux listés dans les références visuelles intégrées.

## Tour 1 — La Sylve des Anciens (nom de travail)

**Identité :** Nature. Créatures de la forêt, soins et renforts progressifs. Trois étages intégrés : Éclaireuse de la lisière, Cercle des gardiennes, Ancien des frondaisons.

| Rareté | Créature | Fiche intégrée et règle |
|---|---|---|
| Commune | Éclaireur des racines | Créature, coût 1, 1/1. Nature sauvage. |
| Commune | Faon des mousses | Créature, coût 2, 2/2. À l’arrivée : soin 1. |
| Commune | Garde des fougères | Créature, coût 2, 1/3. Défenseur. |
| Commune | Herboriste des marais | Créature, coût 2, 1/3. À l’arrivée : soin 2. |
| Commune | Chouette de la canopée | Créature, coût 3, 2/2. Envol. |
| Commune | Lynx des ronces | Créature, coût 3, 3/1. Rapidité. |
| Commune | Cueilletteuse de lichens | Créature, coût 3, 2/2. Nature sauvage. |
| Inhabituelle | Archère des cimes | Créature, coût 3, 2/3. À distance. |
| Inhabituelle | Sentinelle du chêne | Créature, coût 4, 2/4. Défenseur, Nature sauvage. |
| Inhabituelle | Cerf des lianes | Créature, coût 4, 3/3. À l’arrivée : soin 2. Nature sauvage. |
| Inhabituelle | Druidesse des clairières | Créature, coût 4, 2/4. À l’arrivée : soin 3. |
| Rare | Veilleur des lianes | Créature, coût 4, 2/4. Ses autres créatures gagnent +1/+0. |
| Rare | Gardienne des marais | Créature, coût 5, 3/5. Bouclier initial. |
| Rare | Ancien du ruisseau | Créature, coût 5, 4/5. À l’arrivée : soin 4. |
| Mythique | Ancien des frondaisons | Créature légendaire, coût 6, 4/6. Ses autres créatures gagnent +1/+1. |
| Mythique | Veyra, clé des terres | Héroïne, coût 5, 3/5. À l’arrivée : soin 3. Personnage proposé à partir du canon déjà établi. |

**Decks IA intégrés :** éclaireurs et soins; défense, soins et lianes; boss de renforts avec l’Ancien et Veyra. Les listes ne contiennent que des créatures.

## Tour 2 — Les Prédateurs de la Canopée (nom de travail)

**Identité :** Braise + Ténèbres. Dinosaures carnivores de forêt, pression rapide et dégâts ciblés. Trois étages intégrés : Meute des fougères, Chasseuse des épines, Tyran de la canopée.

| Rareté | Créature | Fiche intégrée et règle |
|---|---|---|
| Commune | Raptor des épines | Créature Braise, coût 1, 1/1. Rapidité, Nature sauvage. |
| Commune | Troodon des fougères | Créature Ténèbres, coût 2, 2/1. Nature sauvage. |
| Commune | Compsognathe de la canopée | Créature Braise, coût 1, 1/2. Rapidité. |
| Commune | Droméosaure cendreux | Créature Braise, coût 2, 2/2. Sans capacité. |
| Commune | Allosaure des racines | Créature Braise + Ténèbres, coût 3, 2/2. Nature sauvage. |
| Commune | Dilophosaure noir | Créature Ténèbres, coût 3, 2/3. Sans capacité. |
| Commune | Charognard des lianes | Créature Ténèbres, coût 2, 2/2. Sans capacité. |
| Inhabituelle | Raptor à crête rouge | Créature Braise, coût 3, 3/2. Rapidité. |
| Inhabituelle | Carnotaure de la canopée | Créature Braise + Ténèbres, coût 4, 4/2. Rapidité. |
| Inhabituelle | Cératosaure au venin noir | Créature Ténèbres, coût 4, 3/4. À l’arrivée : inflige 1 dégât à une créature ciblée. |
| Inhabituelle | Harceleur des sous-bois | Créature Ténèbres, coût 3, 2/3. À distance. |
| Rare | Carnotaure des racines | Créature Braise + Ténèbres, coût 5, 3/3. Rapidité, Nature sauvage. |
| Rare | Ombre des marais | Créature Ténèbres, coût 5, 4/4. À l’arrivée : inflige 2 dégâts à une créature ciblée. |
| Rare | Carnivore des cendres | Créature Braise, coût 5, 5/3. Rapidité. |
| Mythique | Tyrannosaure des ronces | Créature légendaire Braise + Ténèbres, coût 7, 6/6. Rapidité et Overkill. |
| Mythique | Matriarche des Crocs | Créature légendaire Ténèbres, coût 6, 4/6. Ses autres créatures gagnent +1/+0. |

**Decks IA intégrés :** meute de créatures rapides; chasse à distance et Rapidité; boss autour du Tyrannosaure et de la Matriarche. Les listes ne contiennent que des créatures.

## Tour 3 — Les Colosses du Sous-Bois (nom de travail)

**Identité :** Sable + Eau. Dinosaures massifs, plaques, défense et contre-poussée. Trois étages intégrés : Troupeau des roseaux, Rempart des fougères, Roi des colosses.

| Rareté | Créature | Fiche intégrée et règle |
|---|---|---|
| Commune | Ankylosaure des roseaux | Créature Sable, coût 2, 1/4. Défenseur. |
| Commune | Jeune tricératops des dunes | Créature Sable, coût 2, 2/2. Nature sauvage. |
| Commune | Stégosaure des marais | Créature Eau, coût 3, 2/4. Défenseur. |
| Commune | Sauropode des fougères | Créature Eau, coût 3, 2/3. Nature sauvage. |
| Commune | Pachycéphalosaure des lianes | Créature Sable, coût 3, 3/2. Sans capacité. |
| Commune | Parasaurolophe des marais | Créature Eau, coût 3, 2/3. À l’arrivée : soin 2. |
| Commune | Camptosaure du couvert | Créature Sable + Eau, coût 2, 1/3. Sans capacité. |
| Inhabituelle | Tricératops du sous-bois | Créature Sable, coût 4, 3/5. Défenseur. |
| Inhabituelle | Ankylosaure aux plaques d’ambre | Créature Sable + Eau, coût 4, 3/5. Bouclier initial. |
| Inhabituelle | Diplodocus des fougères | Créature Eau, coût 5, 4/4. Nature sauvage. |
| Inhabituelle | Brachiosaure des mares | Créature Eau, coût 5, 4/6. À l’arrivée : soin 3. |
| Rare | Stégosaure cuirassé | Créature Sable, coût 5, 4/6. Défenseur et Bouclier initial. |
| Rare | Sauropode des arbres | Créature Eau, coût 6, 5/7. Défenseur. |
| Rare | Tricératops du dernier rempart | Créature Sable + Eau, coût 5, 4/5. Contre-attaque, Nature sauvage. |
| Mythique | Titanosaure de la canopée | Créature légendaire Sable + Eau, coût 8, 7/8. Overkill. |
| Mythique | Roi des colosses forestiers | Créature légendaire Sable + Eau, coût 7, 5/8. Ses autres créatures gagnent +1/+1. |

**Decks IA intégrés :** jeunes dinosaures de troupeau; forteresse de Défenseurs; boss autour du Titanosaure et du Roi. Les listes ne contiennent que des créatures.

## Références visuelles intégrées

- Les 48 créatures possèdent chacune leur portrait local sous `public/cards/{id}.jpg`; les trois panoramas de tour sont dans `public/sablier-conquete/tours/`.
- Le fond dédié est `public/sablier-conquete/carte-monde-sauvage-4k.png`; les coordonnées de l’expédition sont séparées de `RPG_CONQUETE_LIEUX` afin de ne déplacer aucun lieu de Bab El.
