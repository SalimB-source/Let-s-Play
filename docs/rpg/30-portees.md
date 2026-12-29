# 30 — Les portées

> **Règle actuelle :** voir [« Qui peut attaquer quoi »](03-combat.md#qui-peut-attaquer-quoi).
> Seuls les Défenseurs protègent une créature ou le sorcier ; les passages
> ci-dessous sur les colonnes, les écrans et la frappe directe sont historiques.

> État : **branché (palier 2).** Le moteur (`src/games/rpgPortees.js`) est
> utilisé par la liste des cibles, la revérification du clic, la frappe directe
> contre le sorcier et le survol. Les créatures **avancent** désormais — c'est ce
> qui rend la portée jouable : voir [`36-avancee.md`](36-avancee.md).

## La règle actuelle : l'arc de la mêlée

En duel classique et en PvP, une **mêlée frappe les trois cases de la rangée
qui lui fait face** : la sienne et les deux diagonales qui l'encadrent. Une
empreinte large élargit l'arc d'autant. Rien derrière elle, rien à deux
rangées (sauf le tireur exposé décrit ci-dessous), rien à côté d'elle sur sa propre rangée — et l'arc suit la rangée
qu'elle occupe réellement (`campPose`), pas sa ligne d'origine.

**À distance et Attaque ciblée gardent la colonne stricte** : un tireur choisit
sa ligne de tir, il ne balaye pas devant lui. Envol et Infiltration n'élargissent
jamais la portée non plus. Un Défenseur pris dans l'arc d'une mêlée impose sa
priorité comme un Défenseur aligné (Infiltration conserve son exception) ; hors
de l'arc, il ne couvre personne.

Le ciblage classique conserve ses règles de colonne, d'écran du front et de
frappe directe : chaque diagonale est filtrée par la ligne de **sa propre**
colonne, le front adverse abrite donc toujours son fond. Une diagonale signifie
des rangées absolues différentes et aucune colonne occupée en commun : une
créature large reste alignée si son empreinte recoupe celle de la cible.

### Tireur exposé au fond en diagonale

Depuis son propre front, une créature de mêlée peut aussi attaquer une créature
**À distance** au fond de la colonne voisine si les **deux cases du front
adverse**, devant l’attaquante et devant la cible, sont libres de créatures.
Une créature présente sur l’une ou l’autre ferme ce passage, même invisible ;
les Sites et Structures ne sont pas des créatures de combat. Une créature dans
une autre colonne ne le ferme pas. La présence d’un Défenseur ne contourne pas
cette condition de passage.

Cette exception est commune au Duel et au PvP, à la liste des cibles et à la
revérification après les réponses. Elle conserve Envol, Infiltration, les
protections et les priorités Défenseur. Elle ne modifie ni les attaques
directes, ni les zones d’effets, ni les règles des voies de Conquête.

Les utilitaires de portée conservent leurs limites : mêlée **1 case**, À
distance et Attaque ciblée **2 cases**, avec le filtre anti-diagonale en plus —
celui des **effets**, pas celui de l'arc. Ce filtre ne change ni la distance de
grille, ni les déplacements, ni la portée des effets. Une case occupée n'est
pas une cible : on frappe une **créature**. En Conquête, les règles d'attaque
restent celles des voies.

### Fauchage et Hache du faucheur

Fauchage inflige aux voisins adverses immédiatement à gauche et à droite de
la cible, **sur la même rangée uniquement**, la moitié des dégâts de la
frappe, arrondie à l'inférieur. Ce sont des **dégâts collatéraux**, pas une
attaque contre ces voisins : les diagonales et les autres rangées sont exclues.
La rangée de référence est celle de la créature frappée, pas celle du porteur
de Fauchage, y compris en riposte. Les alliés ne sont pas touchés. Ce voisinage
reste inactif en Conquête. Overkill peut toujours toucher une créature juste
derrière la cible : c'est un effet distinct.

Fauchage est aussi porté par le **Berserk des trois hivers**, le **Berserk du
crépuscule**, l'**Oni de la fournaise** et le **Kraken**. La nouvelle **Hache du
faucheur** est une arme Neige inhabituelle, coûtant **3 pièces d'or**, qui
accorde **+2/+0 et Fauchage**. Remplacer ou détruire la hache retire son bonus
et son mot-clé prêté, mais conserve un Fauchage imprimé. Les deux sources ne
doublent pas le déclenchement.

Le déclenchement est accompagné d'un **arc horizontal de lame** qui balaie
les trois colonnes centrées sur la cible, limité aux cases existantes aux
bords du plateau. Il dure 720 ms, s'inverse pour le camp opposé et utilise les
positions d'avant résolution, même si la cible ou le porteur meurt. Un seul
arc est joué par frappe (y compris en riposte), pas par voisin touché. Le
signal `fauchage` passe aussi par le journal visuel PvP ; aucun tracé de
ciblage n'est réintroduit. Le mode mouvements réduits masque cet arc.

## L'échange de tirs

Frappée au corps à corps, une créature rend son coup : la mêlée est un duel
simultané. Un **tir** n'a pas de contact — l'Attaque ciblée n'en a jamais eu, et
une créature « À distance » frappe de loin sans qu'une mêlée puisse l'atteindre
en retour.

Une exception, décidée après une partie : **deux tireurs qui se visent se
répondent**. Quand une créature « À distance » en attaque une autre, la cible
riposte de sa propre volée, dans le même échange simultané que la mêlée.

Ce que l'exception **ne** rouvre pas : l'échange de tirs reste **sans contact**.
Ni capacités « au blocage », ni gel du porteur adverse, ni renvoi de Sphère
après les blessures — ces effets-là supposent des corps qui se touchent. Un
tireur n'y gagne donc qu'une chose : le droit de répondre.

Le gel se lit toujours dans la force : un tireur gelé riposte à zéro. Un tireur
face à un **corps à corps** garde son tir sans réponse — l'autre ne l'atteint
pas. L'Attaque ciblée, elle, n'en reçoit jamais, d'où qu'elle vienne.

## La géométrie

Quatre rangées absolues (`src/games/rpgChamp.js`), distance de **Tchebychev** :

```
rangée -1 : le sorcier adverse
rangée  0 : son fond      (cases locales 4-7)
rangée  1 : son front     (0-3)
rangée  2 : notre front   (0-3)
rangée  3 : notre fond    (4-7)
rangée  4 : notre sorcier

distance(A, B) = max(|Δrangée|, |Δcolonne|)
```

- front ↔ front : **1** · front ↔ fond : **2** · fond ↔ fond : **3**
- même rangée, deux colonnes plus loin : **2**

Une créature garde son camp d'origine (`cote`) et sa position réelle
(`emplacement` + `campPose`). `campPoseDe` dit sur quelle grille elle se tient ;
`campDeLaCreature` dit à qui elle appartient — les deux ne se confondent pas.

## Le sorcier comme objectif

`attaqueDirecteSurLesLignes` (dans `rpgLignes.js`) répond à « peut-on viser le
sorcier adverse **d'ici** ? ». La règle est désormais **la portée, et rien
d'autre** :

```js
if (!attaqueDirectePermise(attaquant, adversaires, atteignables)) return false;
if (!lignesActives(duel) || duel?.moba) return true;       // hors lignes : rien ne change
if (!Number.isInteger(attaquant?.emplacement)) return false; // sans case, aucune position : aucune portée
return sorcierAPortee(duel, cote, attaquant);              // distance au sorcier <= portée
```

Conséquences, toutes voulues :

- une **mêlée** doit **percer les deux lignes** (elle est alors sur le fond
  adverse, à une case du sorcier) ;
- une créature **à distance** le frappe depuis le **front adverse** (deux cases) ;
- depuis nos lignes (trois ou quatre cases), **personne** ne le touche — ni un
  tireur du fond, ni un Défenseur garé derrière ;
- l'ancienne exception « plus aucune créature adverse » a disparu : sans
  adversaire, il faut quand même arriver à portée. La victoire conclut
  toujours sur `duel.sorcier.pv <= 0` ;
- une créature **sans case** ne touche rien du tout — ni le sorcier, ni une
  créature adverse, même au contact. Ce n'est pas une tolérance : sans
  position, il n'y a rien à mesurer. La même règle vaut pour les créatures
  (`filtrePortee` rend une liste vide) et pour le sorcier (`sorcierAPortee`).

  Une invocation qui entrerait **sans case** est refusée, elle aussi : la garde
  d'invocation (`rpgJouerCreature`) lit la table réelle de `rpgRecul.js`
  (`rpgCasesPose`), envahisseurs compris, et refuse `champ-plein` **avant
  paiement** quand aucune case de la ligne de la carte ne peut s'ouvrir. `casesLibresPour` ne
  voyait que nos propres créatures : une case tenue par un Site adverse
  passait pour libre, la pose n'avait plus où aller et la créature arrivait
  sans case — donc capable de frapper de n'importe où.

La portée **remplace** la condition de percée : on ne regarde plus la ligne de
l'attaquant, seulement la distance. C'est la décision prise au palier 2.

## La portée des effets de créature

La portée d'attaque dit jusqu'où une créature **frappe au combat**. Elle ne
disait rien de son **effet d'arrivée** : l'Oni de la fournaise, la Tour de
braise ou le Corbeau de givre désignaient leur cible n'importe où sur la table.
C'est fini — une créature porte son effet aussi loin qu'elle, et la valeur est
écrite **sur la fiche**, une portée par carte (`rpgPorteesCartes.js`) :

| Portée | Cartes | Mesure |
|---|---|---|
| `1` — contact | les duels : Bakunawa, Cavalier amazigh du désert, Souverain de la lune noire | une case, diagonales comprises |
| `2` — tir | les tours de défense, la Völva soigneuse, la Guetteuse des marées, les effets d'arrivée des archers | deux cases, même mesure |
| absente | les masses (zones, renvois, destructions) et tout ce qui ne désigne pas une créature en jeu | sans limite |

`porteeDeCarte` lit la table (ou `arrivee.porteeCases` sur la fiche) ; le
moteur confronte la cible désignée à la source **avant** de résoudre l'effet
(`cibleDeLEffetAPortee`, dans `appliquerEffet`). Une cible hors de portée n'est
pas atteinte : rien ne tombe, et le journal le dit en toutes lettres
(« … est hors de portée de … »). `ciblesDeLEffetAPortee` rend la même liste
pour l'écran et l'IA.

Deux tolérances voulues : un duel **sans lignes** n'a pas de géométrie, et une
distance nulle (`null`) ne refuse jamais une cible ; le MOBA, lui, mesure ses
voies, pas des cases — sa portée d'effet n'y est pas opposée.

## Le branchement

| Endroit | Ce qu'il fait |
|---|---|
| `rpgCiblesIndividuellesClassique` | applique les règles de colonne, de front et de priorité, plus l'arc de la mêlée |
| `meleeFrappeEnDiagonale` | l'arc d'un corps à corps : la rangée d'en face, à une colonne près |
| `rpgDeclarerAttaqueIndividuelleClassique` | revérifie la même liste au moment du clic — pas de cible périmée |
| `rpgAttaquerSorcier` | passe `cote` à `attaqueDirecteSurLesLignes` |
| `casesAPortee` | la matière du survol (`rpg-survol-portee`) |
| `appliquerEffet` | `cibleDeLEffetAPortee` : l'effet d'arrivée ne dépasse pas la portée de sa carte |
| `rpgPorteesCartes.js` | la table des portées d'effet, une ligne par carte |

`filtrePortee` **conserve l'ordre reçu** et ne filtre pas hors des lignes
ou au MOBA : les modes historiques gardent leur comportement.

## Le survol

Survoler une des nôtres (souris, ou focus au clavier) allume d'un **anneau doré**
les proies que son attaque atteindrait vraiment. La page n'écrit aucune règle :
elle appelle `rpgCiblesIndividuellesClassique(duel, 'joueur', id)` — la fonction
du clic — et pose `is-a-portee` sur les cartes rendues.

Trois garde-fous : **nos créatures seulement**, **sur deux lignes seulement**,
**pas en PvP**, et **pas pendant la phase d'attaque** (le cyan y parle déjà).

Une créature sans proie atteignable mais qui garde la frappe directe allume la
**plaque du sorcier** (`is-ciblable`) : le survol annonce la décision.

Les couleurs restent trois signaux distincts : l'**or** invite (survol), le
**cyan** ouvre le ciblage (`is-ciblable`), le **rouge** désigne la proie déjà
choisie (`is-spell-target`). Au doigt, l'anneau n'existe pas : le premier appui
ouvre la phase d'attaque et les proies légales s'allument d'elles-mêmes — sauf
si la créature peut encore avancer, auquel cas la phase montre aussi ses cases
(voyez `36-avancee.md`).

## Vérifications

`node --test tests/rpg-tir-riposte.test.js` (6) · `tests/rpg-portees.test.js`
(9) · `tests/rpg-portees-effets.test.js` (8, une portée par carte : contact,
tir, cible hors d'atteinte) · `tests/rpg-lignes-duel.test.js` (13) ·
`tests/rpg-sorcier-objectif.test.js` (9) · `tests/rpg-mouvement.test.js` (12) ·
`tests/rpg-avancee-scenario.test.js` (4) · `npm run check:rpg-avancee` (90) ·
`npm run check:rpg-lignes` (34) · `npm run check:rpg-classique-individuel` (64).


Régressions de l'arc de mêlée, des diagonales d'effet et de la hache :
`node --test tests/rpg-attaque-diagonale-defenseur.test.js tests/rpg-distance-diagonale.test.js tests/rpg-portees.test.js tests/rpg-hache-faucheur.test.js tests/rpg-fauchage-overkill.test.js`
(25 · 10 · 9 · 8 · 7).

### Cape de feu et Armure de défi (mêlée uniquement)

Deux équipements disponibles dans le catalogue
classique / PvP et dans les boosters du Souk :

- **Cape de feu**, 3 pièces d’or : au début du tour de son contrôleur,
  inflige **1 dégât** aux créatures ennemies une rangée devant le porteur,
  dans sa colonne et les deux colonnes voisines. Ni côté, ni arrière, ni
  deuxième rangée ; les bords ne bouclent pas. L’orientation reste celle du
  propriétaire après le franchissement de la médiane. Les alliés, Sites et
  sorciers ne sont pas touchés. Ce sont des dégâts d’équipement, pas une
  attaque consommée ni une brûlure persistante.
- **Armure de défi**, 4 pièces d’or : **+0/+2** ; inflige **1 dégât à l’attaquant** quand le porteur est attaqué, en plus de sa riposte ordinaire. Au début du tour adverse, après les
  capes de ce camp, chaque ennemi **pouvant légalement attaquer le porteur**
  l’attaque automatiquement. L’attaque est consommée, avec les dégâts,
  ripostes et déclencheurs ordinaires. Gel, interdiction d’attaquer,
  Défenseur, portée, Envol, Infiltration et priorités de cibles sont
  respectés. Une créature n’attaque qu’une fois, même face à plusieurs
  armures : le premier porteur encore légal dans l’ordre de pose est choisi.
  Les cibles sont relues après chaque combat ; un porteur mort n’attire plus
  les suivants.

Ces effets se résolvent après le rechargement des créatures, les retours,
les afflictions, les Heures et les échos, avant la phase principale. Une mort
ouvrant un choix suspend la file ; sa reprise, y compris après sauvegarde,
ne rejoue pas les blessures déjà résolues. Les deux cartes restent hors du
catalogue **Conquête / MOBA** : ses voies nécessitent une adaptation distincte.

### Créatures destructrices de Sites légendaires

- **Profanatrice des sanctuaires** : Ténèbres, coût 3, **2/3**, Humaine · Occultiste.
- **Démolisseur des reliques** : Braise, coût 4, **3/4**, Humain · Guerrier.

Leur capacité activée **détruit un Site légendaire adverse ciblé, même avant
son éveil**. Elle est disponible à partir du prochain tour du contrôleur,
une seule fois par présence en jeu, et remplace l’attaque. Sans cible légale,
le bouton reste indisponible. En classique/PvP, le Site peut se trouver
n’importe où sur le plateau ; en Conquête, source et cible doivent partager
une voie active (y compris le centre conquis partagé).

Il s’agit d’une exception explicite à la protection des Sites endormis,
pas d’un affaiblissement des règles des autres capacités. Le type imprimé
**Site légendaire** fait foi : créatures et Sites alliés sont exclus. Bimini
et Lima portent aussi ce type. Le Site détruit rejoint le cimetière, libère
sa case et cesse de produire ses effets continus ou ses Heures. Ce n’est ni
un exil, ni un sacrifice, ni des dégâts.

Le flash précède la destruction et les réponses habituelles restent
possibles : un contre-effet annule la capacité ; une cible disparue ou
devenue illégale la dissipe sans redirection. Le bouclier et les protections
anti-effets restent respectés. Retirer la source après l’annonce ne contre
pas une capacité déjà payée. L’effet reste consommé même s’il est contré.

### Éclipse silencieuse : cible adverse sans limite de portée

Son arrivée donne −2 ATQ à une créature adverse ciblée jusqu’à la fin du
prochain tour, sans restriction de distance, de colonne ni de voie en
Conquête. Cela vaut aussi après une réanimation. Ce n’est pas un effet de
zone : une seule créature est choisie, et les protections habituelles ainsi
que les réponses restent applicables.
