# Decks renforcés des Tours

Les **55 étages des 12 Tours** reçoivent des listes d’adversaire renforcées, au lieu de rejouer exactement les préconstruits communs. Le catalogue de référence est la Conquête de `rpgStoryTours.js`.

## Construction

- `rpgStoryDeckRenforts.js` contient des remplacements explicites, un exemplaire à la fois : le noyau thématique reste reconnaissable, pas de remplissage aléatoire.
- Le nombre de renforts demandé vaut `puissance + 1`, borné par les remplacements disponibles (9 par thème, 11 pour les Vampires). Le premier étage des Listes garde un seul renfort et son IA d’initiation.
- La Tour Oubliée possède six paliers distincts : 6, 7, 8, 9, 10 et 11 remplacements. Elle conserve les couleurs Sable/Ténèbres de son noyau Vampire actuel ; les cartes secrètes historiques ne sont pas réintroduites.
- Les listes sont construites une seule fois depuis les étages dans `rpgStoryTours.js`, copiées puis gelées. Les alias qui ne servent pas d’adversaire d’étage gardent leurs listes communes.

## Plans de jeu

| Famille | Renforts |
| --- | --- |
| Sable | Défense de début de partie, Eirik, Valkyrie, Tarek, Takouba et davantage de retraits de zone aux sommets |
| Sources | Völva, Yamina, contrôles de renvoi, Verglas et Géant des banquises |
| Djinns | Flèche ardente, Cendres vengeresses, Fériel et Salem ; matériaux du Colosse et Confluence préservés |
| Samouraïs | Ninjas des toits, deuxième Tengu, Fériel, Oni et deuxième Feux de Kitsune |
| Tombes / Corbeaux | Garde du trône, Prêtre, Valkyries, récupération des ensevelis, Dévoreuse et Passeur |
| Vikings | Völva, Vipère de verre, Maître du marteau, Dame des neuf mondes et Père des corbeaux ; matériaux d’Ascension conservés |
| Vampires | Veuves et Prêtre, Bouchra, réanimation, Souverain de la lune noire et Passeur ; noyau Général/Archonte/Gardiennes conservé |
| Corsaires | Renforts de capture, Débarquement et Appel des marées, Bakunawa, Yamina, Vipère et Seigneur des mâchoires ; Raïs, Cotre et Hollandais conservés |

## Garde-fous

Chaque palier, y compris ceux entre deux étages, respecte :

- 30 cartes, exactement les deux couleurs du thème, limites légales d’exemplaires ;
- deux sites identiques à ceux du noyau ;
- au moins 18 créatures/héros, dont au moins 10 de coût imprimé ≤ 3 ;
- au plus 8 cartes de coût imprimé ≥ 5 ;
- noyaux tribaux et matériaux d’Ascension préservés ;
- compatibilité de validation classique et MOBA, sans ouvrir les barrières d’audit du moteur.

L’indicateur existant `puissanceCarte` augmente à chaque remplacement et pour chaque étage par rapport à son ancien noyau. C’est un garde-fou de composition, **pas une mesure de taux de victoire**. Aucun taux de victoire ni équilibre final n’est garanti : les confrontations réelles restent à observer.

## Ce qui ne change pas

Les préconstruits publics, les decks personnels, les leçons, la collection, les règles de cartes, la progression sauvegardée, les identifiants d’étage et les pactes/IA déclarés sont inchangés. Aucun supplément de PV, de main, de bouclier ou de ressources n’est ajouté par cette refonte.

## Vérifications

`npm run check:rpg-tours-decks` contrôle les renforts de chaque palier, les 55 étages, la progression des listes, les noyaux conservés, leur chargement dans les moteurs classique/MOBA et la sauvegarde de progression de la Conquête.

Les suites historiques plus larges conservent huit échecs déjà reproduits sur le commit de départ : recettes anciennes, répartition des sites, révélations de collection, comptage de cartes secrètes et attentes de main initiale. Les assertions qui exigeaient que la campagne rejoue exactement les préconstruits ont été adaptées au nouveau contrat ; les autres échecs n’ont pas été masqués.

### Résultats de validation du lot

- 72 tests ciblés réussis (renforts, campagne, progression, narration, lecture, choix de deck et données 3D).
- Build de production réussi ; avertissements habituels de taille de chunks/imports.
- Les cinq suites historiques plus larges donnent 50 réussites et les mêmes 8 échecs que le commit de départ.
- Le contrôle UI historique `rpg-story-ui-check.mjs` s’arrête sur son attente de 11 maquettes simultanées alors que la galerie n’en présente qu’une : même échec reproduit sur le commit de départ.
