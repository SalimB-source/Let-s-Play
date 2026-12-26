# 06 — Conquête : les Tours de Bab El et leur histoire

> **État actuel — décembre 2026.** Le parcours solo s’intitule **Conquête**.
> Il contient **12 tours et 55 étages**. L’histoire **« Les routes de Veyra »**
> est intégrée à l’écran Conquête : il n’existe plus d’entrée ni d’écran
> autonome pour l’ancienne campagne **« La Dernière Liste »**.
> Le nom de ce fichier est conservé pour ne pas casser les liens historiques.
> Son ancien scénario reste archivé dans
> [`10-scenario-la-derniere-liste.md`](10-scenario-la-derniere-liste.md).

## Le parcours solo

L’accueil Jouer présente deux portes : **Conquête** et **Duel en ligne**. La
Conquête est l’unique parcours solo ; la chronique ne constitue pas un troisième
mode. La carte mène aux tours, puis à leurs étages, et garde la progression
rejouable.

| Ordre | Tour | Étages |
| ---: | --- | ---: |
| 1 | La Tour des Listes | 5 |
| 2 | La Tour du Souk | 4 |
| 3 | La Tour des Sables | 3 |
| 4 | La Tour des Abysses | 4 |
| 5 | La Tour des Corsaires | 4 |
| 6 | La Tour du Fjord | 4 |
| 7 | La Tour du Soleil rouge | 4 |
| 8 | La Tour de la Nécropole | 4 |
| 9 | La Tour du Corbeau | 4 |
| 10 | La Tour du Sablier renversé | 7 |
| 11 | La Tour Oubliée | 6 |
| 12 | La Tour des Souverains | 6 |
| **Total** | **12 tours** | **55 étages** |

L’ordre, les identifiants, les adversaires, decks, puissances, profils d’IA et
conditions de déblocage de référence vivent dans
`src/games/rpgStoryTours.js`. L’ascension reste séquentielle, avec le verrou
spécifique de la Tour Oubliée après le Sablier renversé.

### Le boss du dernier étage

Le dernier étage de chaque tour a son boss : une carte de coût 10, 5 à 7
d’attaque et 10 à 15 de défense, jouée par la seule IA. Les douze cartes vivent dans
`src/games/rpgBossTours.js` ; `ajouterBossTours` pose leur identifiant (`boss`)
sur l’étage. Elles sont absentes de `RPG_DUEL_CARDS` : ni Souk, ni collection,
ni deck de joueur, ni PvP.

- Le boss attend dans `duel.sorcier.reserveBoss`, hors du paquet et de l’étal.
  La table le montre, face visible, à la dernière place de l’étal adverse, avec
  l’or du gardien sur 10.
- Le boss occupe une des quatre places de l’étal : le gardien a donc trois cartes
  en vente tant qu’il attend, quatre ensuite. Aucun gardien n’a plus de cartes que
  le joueur.
- Le gardien paie son boss avec son propre or, gagné selon les règles du joueur
  (`src/games/rpgBossIA.js`). Il joue ses cartes et améliore sa Structure, puis son
  étal à ses tours 4 et 6 : le boss n’est jouable qu’avec un étal amélioré deux fois.
- Boss débloqué et Structure au niveau 4 (ou à son 9ᵉ tour), il met de côté deux cinquièmes
  de son revenu à chaque tour (`epargneBoss`) et joue avec le reste. Son or reste
  visible, et il peut l’entamer si l’attaque adverse le tuerait en deux tours.
- À 10 or, le boss passe avant tout autre achat. Si sa ligne est
  pleine, le gardien sacrifie sa créature la plus faible.
- Tout boss est Défenseur : il n’attaque ni le joueur ni ses créatures. Sa menace
  vient d’un effet activé, rechargé en trois tours. Il pèse sur la partie sans
  raser la table : une créature éliminée, 2 dégâts au plus à toutes les créatures
  adverses, des renforts ou un transfert de PV.
- Son arrivée pèse tout de suite : 2 dégâts ou le gel sur les deux rangées, la
  destruction des petites créatures, des PV, ou une escorte de deux jetons posés à
  côté de lui. Cinq boss (Sphinx, Amiral, Shogun, Pharaon, Babel) ont une aura qui
  renforce leurs créatures adjacentes, donc cette escorte.
- Un boss contré revient dans sa réserve : le gardien peut le repayer.

### Un duel neuf à chaque étage

Chaque lancement appelle `nouvellePartie({ etageId })`, qui construit une
nouvelle partie avec `rpgNouveauDuel`. Le joueur garde son deck sélectionné et
l’étage garde son paquet, son profil et ses éventuels atouts ; **aucun état de
combat n’est reporté** : plateau, mains, PV, mana, effets et décisions repartent
selon les règles de départ du duel. Rejouer ou passer à l’étage suivant ne
reprend jamais la table précédente.

Une victoire enregistre uniquement l’étage déblayé et ses récompenses usuelles.
Elle ne marque pas automatiquement une scène lue. La chronique a sa propre
progression ; une lecture n’accorde ni victoire ni avantage de combat.

## L’histoire intégrée : « Les routes de Veyra »

Le récit se passe à **Veyra**, un monde de douze terres. Les routes changent de
place et isolent les habitants. Le joueur découvre que le Sablier déplace les
routes pour empêcher les terres de se heurter, mais qu’il ferme aussi les chemins
sûrs. L’Oublié a caché la clé de la machine ; à la fin, le joueur choisit avec
les dirigeants entre ouvrir des routes sûres ou garder les frontières tout en
partageant les alertes et l’aide. Le texte complet est défini dans
`src/games/rpgConqueteRecit.js` :

- **24 scènes**, une au début et une au sommet de chacune des douze tours ; la
  dernière scène propose le choix de la fin ;
- une première scène apparaît quand la tour est ouverte ; la scène du sommet
  apparaît après la victoire dans tous ses combats ;
- les deux fins sont **« Ouvrir les routes »** et
  **« Garder les routes fermées »**. Le choix change la fin, pas les tours,
  adversaires, decks, récompenses ou règles ;
- les scènes déjà lues peuvent être relues dans le journal. On peut aussi
  poursuivre la Conquête sans lire l’histoire : elle ne verrouille pas les
  combats au-delà des conditions de tour déjà en place.

`RpgConqueteRecit.jsx` reste intégré à l’écran `tours`. Chaque scène s’ouvre
dans un lecteur plein écran : il montre la créature qui parle, et le gardien de
la scène tant que personne d’autre qu’un héros ou l’Atlas n’a pris la parole. Le
texte se pose en bas, une réplique à la fois, sans cadre opaque. « Suite », un
clic sur l’image, `Entrée`, `Espace` ou la flèche droite finissent la réplique,
puis passent à la suivante. « Passer » mène à la question de la scène, ou à sa
dernière réplique. `RpgVisuelGardien.jsx`, partagé avec les
dialogues d’avant duel, montre l’illustration 16:9 de la créature
(`cards/landscape/`) sur PC et téléphone couché, et sa figure ou sa carte sur un
téléphone debout. L’animation respecte la
préférence de mouvement réduit et ne retarde pas la sauvegarde. `Échap` ou le
bouton de fermeture ramènent à la Conquête. Les anciennes destinations
`histoire`, `recit`, `journal` et `bab-el` sont normalisées vers `tours` afin
qu’un ancien lien ouvre la Conquête.

### Les enquêtes des tours

`src/games/rpgEnquetesTextes.js` donne à chacune des douze tours une énigme
suivie d'étage en étage ; `src/games/rpgEnqueteTours.js` la lit. Une tour
absente du registre garderait ses deux scènes habituelles.

- **Avant le duel**, le gardien parle une fois (`RpgDialogueGardien.jsx`), avec
  un bouton « Passer ». Le dernier gardien annonce le boss de la tour.
- **Après la victoire**, il donne un indice sur l'écran de fin. La fiche des
  étages et la chronique rassemblent les indices.
- **Au sommet**, le joueur fait un choix définitif. Il ajoute une réplique à
  des scènes suivantes et une phrase à l'épilogue final. La Tour des Souverains
  n'a pas de choix propre : sa dernière scène pose celui de toute la Conquête.
- **Les gardiens sans figure détourée** (Corbeau, Sablier renversé, Oubliée,
  Souverains) montrent leur carte, déclarée par `peinture`, sur un téléphone
  debout.

`recitConquete` garde `choixTours` et `gardiensVus`. Une sauvegarde sans ces
champs reste valide. Rien ici ne change un duel, un gain ou un verrou.

## Sauvegardes et migration sans perte

`src/games/rpgStory.js` utilise désormais le format v3
`letsplay_sablier_histoire_v3` :

- la liste des étages déblayés reste intacte ;
- l’ancienne progression de « La Dernière Liste » demeure dans le champ `recit`
  comme archive normalisée ; elle n’avance plus et n’est pas affichée comme un
  parcours jouable ;
- la chronique intégrée possède un champ séparé `recitConquete`. Les victoires
  antérieures ne sont pas converties en fragments lus ;
- le lecteur essaie d’abord v3, puis la clé v2 `letsplay_sablier_histoire_v2`,
  puis v1 `letsplay_sablier_histoire_v1`. Une simple lecture ne supprime pas
  ces copies. Une sauvegarde ultérieure écrit v3 sans effacer les anciennes
  clés ; seul l’effacement explicite de la progression les retire.

La progression continue de respecter les portées invité / compte de
`src/lib/progressionScope.js`. Les données d’actes, de scènes, de choix et les
composants historiques restent dans le dépôt pour la migration et les tests ;
ils ne sont pas importés par le parcours Conquête.

## Fichiers de référence

| Fichier | Responsabilité |
| --- | --- |
| `src/games/rpgStoryTours.js` | Catalogue canonique des 12 tours et 55 étages |
| `src/games/RpgDuelPage.jsx` | Entrée Conquête, écran des tours, lancement d’un duel neuf et fin d’étage |
| `src/games/RpgConqueteCarte.jsx` | Carte interactive et ouverture des tours |
| `src/games/rpgConqueteRecit.js` | Scènes, disponibilité, normalisation et choix de fin |
| `src/games/rpgEnqueteTours.js` | Énigmes, répliques des gardiens, indices, choix et échos |
| `src/games/RpgConqueteRecit.jsx` | Histoire/journal intégré à la Conquête |
| `src/games/rpgStory.js` | Progression, sauvegardes v3 et compatibilité v2/v1 |
| `src/games/useRpgStory.js` | Mutations locales et synchronisation distante |
| `src/games/rpgNavigationBack.js` | Alias des anciens écrans vers `tours` |
| `tests/rpg-conquete-recit.test.js` | 12/55, disponibilité, progression, migrations et fusion |
| `tests/rpg-conquete-recit-ui.test.js` | Lecture intégrée et persistance indépendante des victoires |
| `tests/rpg-story-narrative.test.js` | Compatibilité du récit archivé et migrations historiques |

## Vérifications

```bash
npm run check:rpg-story-ui
node --test tests/rpg-story-narrative.test.js tests/progression-scope.test.js
npm run build
```

Les vérifications doivent confirmer les 24 scènes, les 55 identifiants
d’étage, la séparation entre victoire et lecture, la conservation de l’archive
v2/v1 et l’absence de toute entrée autonome vers « La Dernière Liste ».
