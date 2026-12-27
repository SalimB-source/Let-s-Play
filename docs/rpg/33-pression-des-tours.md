# 33 — La pression des Tours : des gardiens durs à battre

**Statut : codé et jouable.** `src/games/rpgDifficulteTours.js` (règles pures),
appliqué une fois à la construction des tours dans `rpgStoryTours.js`, vérifié
par `tests/rpg-difficulte-tours.test.js`.

## 1. Le constat : le paquet ne fait plus la difficulté

Depuis que les paquets d'étage sont **retaillés dans les listes thématiques
communes** (`rpgDecksThematiques.js`), les nouvelles cartes sont bien dans les
tours — les sets du Corbeau, du Soleil rouge, des Ténèbres, les Ascensions, les
Vampires du croissant noir y entrent avec le reste du catalogue —, mais deux
conséquences sont apparues :

- **le joueur peut aligner exactement le même paquet** : mêmes trente cartes,
  mêmes deux exemplaires par carte, même identité de deux couleurs. Un étage
  n'a plus rien que le joueur n'ait pas ;
- **la rampe des anciennes recettes a disparu** : plus de `mythiquesMax`, plus
  de signature d'étage, plus de quota de rares. Le gardien joue la liste
  commune, comme un adversaire de duel libre.

Résultat : les tours se traversaient comme un duel libre. Le Sablier recréait
ses étages, mais pas leur **pression**.

## 2. La règle : la puissance devient un pacte

La puissance affichée sur la fiche d'étage (0 à 16) ne gonfle toujours pas les
PV par elle-même (`RPG_PV_SORCIER_PAR_PUISSANCE` reste à 0) : elle se traduit
désormais en deux leviers, calculés par `pressionEtage(puissance)`.

### Le pacte

| Puissance | PV de départ |
| --- | --- |
| 0 | — |
| 1 | +2 |
| 3 | +6 |
| 5 | +10 |
| 7 | +14 |
| 8 | +16 |
| 12 | +20 |
| 14 | +20 |
| 16 | +20 |

- **PV** : 2 par point de puissance, plafonnés à `RPG_ATOUTS_MAX.pv` (20).
- **Cartes : aucune de plus.** Tout gardien a quatre cartes dans son étal, comme
  le joueur (`rpgTailleEtal`).
- **Bouclier : aucun.** Les gardiens de tour commencent le duel sans bouclier,
  même si une fiche en déclare un : leurs PV se touchent dès le premier coup.
- **Mana : aucun.** Les règles du Sablier sont **sans mana** (`rpgPeutPayer` ne
  regarde que le prix en PV). Un atout `mana` reste accepté dans les données —
  les fiches anciennes en portent un — mais il ne change rien au duel, donc la
  pression n'en accorde pas : un pacte affiché doit peser.

Le pacte se **cumule** avec celui qu'un étage déclare (le sommet de la Tour
Oubliée garde ses 12 PV écrits et reçoit la pression : 20 PV).
Il n'affaiblit jamais les PV : `fusionnerAtouts` prend le maximum,
levier par levier.

### Le cerveau

La puissance impose aussi un **plancher d'IA** — un étage ne joue jamais plus
tendre que son rang :

| Puissance | Niveau plancher |
| --- | --- |
| 0 | Initiation (`recit`) |
| 1 → 4 | Gardien (`normale`) |
| 5 → 7 | Veilleur (`veilleur`) |
| 8 et plus | Sablier (`sablier`) |

Un étage peut toujours déclarer **plus fort** que son plancher (le Roi sans nom
garde `oubliee`) : `niveauLePlusFort` ne descend personne.

## 3. Ce que ça donne sur les onze tours

- **La Tour des Listes** garde son Initiation au premier palier — c'est l'école
  du jeu — puis passe Gardien, et son sommet Veilleur.
- **Les six tours du milieu** (Souk, Sables, Abysses, Corsaires, Fjord, Soleil
  rouge, Nécropole) montent de +4 à +14 PV, et
  leurs sommets se jouent au moins contre un Veilleur.
- **La Tour du Corbeau** finit sur son Maître au niveau Sablier, +14 PV.
- **La Tour du Sablier renversé** est la plus dure du jeu : +16 à +20 PV et le niveau Sablier du premier
  au dernier palier. Son sommet : **45 PV**.
- **La Tour Oubliée** ajoute sa pression à ses pactes écrits : son dernier
  étage arrive à **45 PV**, contre le seul niveau
  `oubliee` du jeu.

## 4. L'affichage : rien de caché

- La fiche d'étage et le panneau « Prochain défi » affichent le pacte en clair
  (`libellePacte`) : « Pacte : +14 PV ».
- La scène d'avant-duel annonce les **PV réels** du gardien
  (`rpgSorcierPv(puissance) + atouts.pv`), plus « 25 PV » quand la table en
  pose 45.
- Le niveau d'IA reste lisible sur la fiche d'étage (« Veilleur », « Sablier —
  maître absolu »).

## 5. Régler la difficulté

Tout est dans `rpgDifficulteTours.js` :

- `RPG_PRESSION_RAMPE.pvParPuissance` — la pente des PV (2 aujourd'hui) ;
- `RPG_PRESSION_PALIERS_IA` — les planchers d'IA par puissance.

Les bornes (`RPG_PRESSION_CAPS`) doivent rester identiques à `RPG_ATOUTS_MAX`
(`rpgDuel.js`) : un test le vérifie, sinon la fiche promettrait un pacte que le
moteur rognerait en silence.

## 6. Mesurer les tours

`npm run mesure:tours` fait jouer l'IA des deux côtés, avec les cinq decks de
départ (`--tour`, `--parties`, `--joueur`, `--secondes`). Les pourcentages
comparent les étages entre eux ; ils ne prédisent pas ceux d'un vrai joueur, qui
élargit sa collection en montant. Avec 60 à 100 duels, l'écart normal atteint une
dizaine de points.

Mesure du 27 décembre 2026, joueur « Gardien » :

| Sommet | Avant | Sans son boss | Après réglage |
| --- | --- | --- | --- |
| Tour des Sables | 17 % | 46 % | 28 % |
| Tour du Soleil rouge | 8 % | 26 % | 22 % |
| Tour du Corbeau | 24 % | 52 % | 32 % |
| Tour des Souverains | 7 % | 28 % | 29 % |

Le mur venait surtout du boss : retirer des renforts, des PV ou un niveau d'IA
changeait peu le résultat. Quatre boss sont donc adoucis dans `rpgBossTours.js` :

- **Sphinx du Zénith** : aura +0/+1 (au lieu de +1/+1), effet 3 dégâts (5) ;
- **Shogun de cendre** : aura +1/+0 (+2/+0), effet 4 dégâts (8) ;
- **Roi des neuf nuits** : transferts de 3 PV (5) ;
- **Babel** : aura +1/+1 (+2/+2).

Restent à surveiller : `sablier-6` (25 %) est plus dur que le sommet `sablier-7`
(41 %), et `listes-2` fait tomber un joueur « Initiation » de 100 % à 49 %.
