# 06 — Conquête : les Tours de Bab El et leur chronique

> **État actuel — décembre 2026.** Le parcours solo s’intitule **Conquête**.
> Il contient **12 tours et 55 étages**. La chronique **« L’Atlas des douze
> seuils »** est intégrée à l’écran Conquête : il n’existe plus d’entrée ni
> d’écran autonome pour l’ancienne campagne **« La Dernière Liste »**.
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

## La chronique intégrée : « L’Atlas des douze seuils »

Le nouveau récit se déroule dans **Les Marches de Veyra**. L’Atlas suit la
Dérive des routes entre douze terres et la manière dont leurs gardiens choisissent
de se relier sans se confondre. Son contenu est défini dans
`src/games/rpgConqueteRecit.js` :

- **24 fragments**, à l’entrée et au sommet de chacune des douze tours ; le
  dernier fragment contient le choix de dénouement ;
- une entrée se révèle quand la tour est ouverte ; le fragment de sommet attend
  que tous ses étages soient conquis ;
- les deux dénouements sont **« Relier les seuils »** et
  **« Préserver les seuils »**. Le choix change l’épilogue, pas les tours,
  adversaires, decks, récompenses ou règles ;
- les fragments déjà retrouvés se relisent dans le journal de l’Atlas. On peut
  aussi poursuivre la Conquête sans lire un fragment : le récit ne verrouille
  pas les combats au-delà des conditions de tour déjà en place.

`RpgConqueteRecit.jsx` reste intégré à l’écran `tours`, mais l’ouverture d’une
scène lance maintenant un lecteur immersif plein écran : chaque scène privilégie
le portrait du personnage associé à son étage lorsqu’il existe, sinon l’illustration
de sa tour ; certaines scènes disposent d’un visuel dédié. Le texte se révèle à la
machine à écrire. L’écriture peut être immédiatement dévoilée, respecte la
préférence de mouvement réduit, et ne conditionne jamais la sauvegarde au délai
d’animation. `Échap` ou le bouton de fermeture ramènent à l’Atlas ; une relecture
depuis le journal utilise le même lecteur sans modifier la progression. Les
destinations historiques `histoire`, `recit`, `journal` et `bab-el` sont
normalisées vers `tours` afin qu’un ancien lien ou une ancienne pile de
navigation ouvre la Conquête.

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
| `src/games/RpgConqueteRecit.jsx` | Chronique/journal intégré à la Conquête |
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

Les vérifications doivent confirmer les 24 fragments, les 55 identifiants
d’étage, la séparation entre victoire et lecture, la conservation de l’archive
v2/v1 et l’absence de toute entrée autonome vers « La Dernière Liste ».
