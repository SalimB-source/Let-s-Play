# Intégration — les trois tours du Monde sauvage

> **Statut : intégré après la Tour des Souverains.** Les 60 fiches et neuf decks IA-only restent hors du catalogue joueur. La progression compte 15 tours/64 étages au total; les 12 tours/55 étages historiques de Bab El et leur Atlas restent distincts. L’expédition dispose de sa carte dédiée sur le fond 4K approuvé, de six scènes narratives et de trois modèles/couvertures 3D. Aucun portrait ni nouvelle référence de personnage n’a été inventé : les miniatures d’étage et scènes de l’expédition reprennent les couvertures des tours.

## Décisions confirmées

- Il y a **trois tours**, dont **une seule tour Nature**.
- Cette tour utilise un sixième élément **Nature**, réservé aux decks IA pour le moment, sur le modèle des cartes de la Tour Oubliée.
- Les deux autres tours sont consacrées à des dinosaures féroces de forêt : **Braise + Ténèbres** pour les prédateurs, **Sable + Eau** pour les colosses.
- Chaque tour contient un pool de **20 cartes uniques**; ses trois étages disposent chacun d’un deck IA de **20 cartes** composé à partir de ce pool. Cela représente **60 fiches uniques et 9 decks IA**.
- Répartition proposée et acceptée par tour : **8 communes, 6 inhabituelles, 4 rares, 2 mythiques**.
- Aucune de ces fiches n’entre dans le catalogue joueur, la collection, le Souk ou les decks PvP.

Le registre IA-only est résolu par les lookups du moteur, mais reste absent de `RPG_DUEL_CARDS`; les validations de decks joueurs refusent les fiches `aiOnly`. Nature est reconnue uniquement sur ces fiches et n’est pas ajoutée à `RPG_ELEMENTS`/`RPG_COULEURS`. Les neuf listes IA de 20 cartes sont reliées aux neuf étages après la Tour des Souverains et résolues séparément de `RPG_STORY_DECKS`.

## Règles d’intégration

- `RPG_STORY_TOURS` conserve les douze tours historiques de Bab El; `RPG_CONQUETE_TOURS` leur ajoute la Sylve, les Prédateurs puis les Colosses. La Sylve exige la conquête des Souverains; les deux tours suivantes attendent la précédente.
- L’Atlas de Bab El conserve ses lieux et son fond. Après la conquête des Souverains, son bouton ouvre un Atlas distinct dont le trajet est débarquement → Sylve → Canopée → eaux intérieures, sur `carte-monde-sauvage-4k.png`.
- Le récit garde les 24 scènes/illustrations historiques de Veyra et ajoute six scènes de l’expédition. Les personnages restent sans portrait/avatar jusqu’aux références validées; les couvertures 3D servent de repli.
- La puissance et les compositions du deck Souverains restent intactes.
- Les listes IA réutilisent les fiches de leur tour, avec au plus deux exemplaires d’une carte non mythique et un exemplaire d’une mythique.
- Les capacités proposées réutilisent des règles déjà présentes dans le moteur : Rapidité, Envol, À distance, Défenseur, Bouclier, soin, dégâts, gel, pioche et auras de renfort. Pas de nouvelle règle de combat dans cette proposition.
- Les intitulés de tours, personnages et cartes sont des **noms de travail**.
- Les références d’illustration sont laissées vides : les concepts d’images dans `.cache` ne sont pas des ressources validées ni persistantes.

## Tour 1 — La Sylve des Anciens (nom de travail)

**Identité :** Nature. Créatures de la forêt, soins et renforts progressifs. Trois étages proposés : Éclaireuse de la lisière, Cercle des gardiennes, Ancien des frondaisons.

| Rareté | Carte proposée | Proposition de fiche et règle |
|---|---|---|
| Commune | Éclaireur des racines | Créature, coût 1, 1/2. Sans capacité. |
| Commune | Faon des mousses | Créature, coût 2, 2/2. À l’arrivée : soin 1. |
| Commune | Garde des fougères | Créature, coût 2, 1/3. Défenseur. |
| Commune | Herboriste des marais | Créature, coût 2, 1/3. À l’arrivée : soin 2. |
| Commune | Chouette de la canopée | Créature, coût 3, 2/2. Envol. |
| Commune | Lynx des ronces | Créature, coût 3, 3/1. Rapidité. |
| Commune | Cueilletteuse de lichens | Créature, coût 3, 2/3. Sans capacité. |
| Commune | Semences du renouveau | Magie, coût 2. Le sorcier gagne 3 PV. |
| Inhabituelle | Archère des cimes | Créature, coût 3, 2/3. À distance. |
| Inhabituelle | Sentinelle du chêne | Créature, coût 4, 2/5. Défenseur. |
| Inhabituelle | Cerf des lianes | Créature, coût 4, 3/4. À l’arrivée : soin 2. |
| Inhabituelle | Druidesse des clairières | Créature, coût 4, 2/4. À l’arrivée : soin 3. |
| Inhabituelle | Racines entravantes | Magie, coût 2. Gèle une créature adverse ciblée jusqu’à la fin de son prochain tour. |
| Inhabituelle | Floraison rapide | Magie, coût 3. Pioche 1 carte. |
| Rare | Veilleur des lianes | Créature, coût 4, 2/4. Ses autres créatures gagnent +1/+0. |
| Rare | Gardienne des marais | Créature, coût 5, 3/5. Bouclier initial. |
| Rare | Chant des frondaisons | Magie, coût 3. Le sorcier gagne 4 PV. |
| Rare | Ancien du ruisseau | Créature, coût 5, 4/5. À l’arrivée : soin 4. |
| Mythique | Ancien des frondaisons | Créature légendaire, coût 6, 4/6. Ses autres créatures gagnent +1/+1. |
| Mythique | Veyra, clé des terres | Héroïne, coût 5, 3/5. À l’arrivée : soin 3. Personnage proposé à partir du canon déjà établi. |

**Decks IA proposés :** éclaireurs et soins; défense et lianes; boss de renforts avec l’Ancien et Veyra.

## Tour 2 — Les Prédateurs de la Canopée (nom de travail)

**Identité :** Braise + Ténèbres. Dinosaures carnivores de forêt, pression rapide et dégâts ciblés. Trois étages proposés : Meute des fougères, Chasseuse des épines, Tyran de la canopée.

| Rareté | Carte proposée | Proposition de fiche et règle |
|---|---|---|
| Commune | Raptor des épines | Créature Braise, coût 1, 1/1. Rapidité. |
| Commune | Troodon des fougères | Créature Ténèbres, coût 2, 2/1. Sans capacité. |
| Commune | Compsognathe de la canopée | Créature Braise, coût 1, 1/2. Rapidité. |
| Commune | Droméosaure cendreux | Créature Braise, coût 2, 2/2. Sans capacité. |
| Commune | Allosaure des racines | Créature Braise + Ténèbres, coût 3, 3/2. Sans capacité. |
| Commune | Dilophosaure noir | Créature Ténèbres, coût 3, 2/3. Sans capacité. |
| Commune | Charognard des lianes | Créature Ténèbres, coût 2, 2/2. Sans capacité. |
| Commune | Morsure fulgurante | Magie, coût 2. Inflige 2 dégâts à une créature ciblée. |
| Inhabituelle | Raptor à crête rouge | Créature Braise, coût 3, 3/2. Rapidité. |
| Inhabituelle | Carnotaure de la canopée | Créature Braise + Ténèbres, coût 4, 4/2. Rapidité. |
| Inhabituelle | Cératosaure au venin noir | Créature Ténèbres, coût 4, 3/4. À l’arrivée : inflige 1 dégât à une créature ciblée. |
| Inhabituelle | Harceleur des sous-bois | Créature Ténèbres, coût 3, 2/3. À distance. |
| Inhabituelle | Rugissement de la meute | Magie, coût 3. Inflige 3 dégâts à une créature ciblée. |
| Inhabituelle | Piste rouge | Magie, coût 3. Pioche 1 carte. |
| Rare | Carnotaure des racines | Créature Braise + Ténèbres, coût 5, 4/3. Rapidité. |
| Rare | Ombre des marais | Créature Ténèbres, coût 5, 4/4. À l’arrivée : inflige 2 dégâts à une créature ciblée. |
| Rare | Carnivore des cendres | Créature Braise, coût 5, 5/3. Rapidité. |
| Rare | Embuscade sous la canopée | Magie, coût 4. Gèle une créature adverse ciblée jusqu’à la fin de son prochain tour. |
| Mythique | Tyrannosaure des ronces | Créature légendaire Braise + Ténèbres, coût 7, 6/6. Rapidité et Overkill. |
| Mythique | Matriarche des Crocs | Créature légendaire Ténèbres, coût 6, 4/6. Ses autres créatures gagnent +1/+0. |

**Decks IA proposés :** meute de créatures rapides; chasse ciblée; boss autour du Tyrannosaure et de la Matriarche.

## Tour 3 — Les Colosses du Sous-Bois (nom de travail)

**Identité :** Sable + Eau. Dinosaures massifs, plaques, défense et contre-poussée. Trois étages proposés : Troupeau des roseaux, Rempart des fougères, Roi des colosses.

| Rareté | Carte proposée | Proposition de fiche et règle |
|---|---|---|
| Commune | Ankylosaure des roseaux | Créature Sable, coût 2, 1/4. Défenseur. |
| Commune | Jeune tricératops des dunes | Créature Sable, coût 2, 2/3. Sans capacité. |
| Commune | Stégosaure des marais | Créature Eau, coût 3, 2/4. Défenseur. |
| Commune | Sauropode des fougères | Créature Eau, coût 3, 2/4. Sans capacité. |
| Commune | Pachycéphalosaure des lianes | Créature Sable, coût 3, 3/2. Sans capacité. |
| Commune | Parasaurolophe des marais | Créature Eau, coût 3, 2/3. À l’arrivée : soin 2. |
| Commune | Camptosaure du couvert | Créature Sable + Eau, coût 2, 1/3. Sans capacité. |
| Commune | Rempart de boue | Magie, coût 2. Gèle une créature adverse ciblée jusqu’à la fin de son prochain tour. |
| Inhabituelle | Tricératops du sous-bois | Créature Sable, coût 4, 3/5. Défenseur. |
| Inhabituelle | Ankylosaure aux plaques d’ambre | Créature Sable + Eau, coût 4, 3/5. Bouclier initial. |
| Inhabituelle | Diplodocus des fougères | Créature Eau, coût 5, 4/5. Sans capacité. |
| Inhabituelle | Brachiosaure des mares | Créature Eau, coût 5, 4/6. À l’arrivée : soin 3. |
| Inhabituelle | Piste du troupeau | Magie, coût 3. Pioche 1 carte. |
| Inhabituelle | Charge dans la vase | Magie, coût 3. Inflige 2 dégâts à une créature ciblée. |
| Rare | Stégosaure cuirassé | Créature Sable, coût 5, 4/6. Défenseur et Bouclier initial. |
| Rare | Sauropode des arbres | Créature Eau, coût 6, 5/7. Défenseur. |
| Rare | Tricératops du dernier rempart | Créature Sable + Eau, coût 5, 4/6. Contre-attaque. |
| Rare | Éboulement de racines | Magie, coût 4. Inflige 3 dégâts à une créature ciblée. |
| Mythique | Titanosaure de la canopée | Créature légendaire Sable + Eau, coût 8, 7/8. Overkill. |
| Mythique | Roi des colosses forestiers | Créature légendaire Sable + Eau, coût 7, 5/8. Ses autres créatures gagnent +1/+1. |

**Decks IA proposés :** jeunes dinosaures de troupeau; forteresse de Défenseurs; boss autour du Titanosaure et du Roi.

## Références visuelles en attente

- Les cartes restent sans illustration d’entité et sans nouveau portrait/adversaire : aucune référence visuelle n’est attribuée avant validation.
- Les miniatures d’étage et visuels narratifs utilisent les trois couvertures 3D procédurales des tours (`public/sablier-conquete/tours/`). Elles ne remplacent pas de futurs portraits validés.
- Le fond dédié est `public/sablier-conquete/carte-monde-sauvage-4k.png`; les coordonnées de l’expédition sont séparées de `RPG_CONQUETE_LIEUX` afin de ne déplacer aucun lieu de Bab El.
