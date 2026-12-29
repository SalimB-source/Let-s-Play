# Retrait des sorts et capacités de créature

Les 42 derniers sorts jouables sont désormais archivés. La table
`src/games/rpgAssociationsSorts.js` porte leurs associations approuvées.
`rpgCards.js` ajoute leur activation aux créatures existantes sans modifier
leurs capacités préexistantes lors du transfert initial. Les activations
existantes restent prioritaires. Les rééquilibrages suivants sont appliqués :
Guetteur sans Heures et avec une pioche activée, Sentinelle N1 3/3, Oni sans
effet d’arrivée, Grand Hiver de Kagutsuchi à trois dégâts et suppression
générale des Liens. Uræus empoisonne désormais tout le camp adverse (1 PV
pendant deux débuts de tour, toutes voies comprises). Celle qui pèse et La
Dévoreuse n’ont plus d’arrivée. Le Passeur réanime à l’activation, sans prix
en PV ; le Maître réanime les alliés de coût 2 ou moins morts ce tour.

Les fiches archivées et toutes leurs illustrations gardent leurs identifiants
et chemins d’origine. Le catalogue jouable, les boosters, le Souk et les choix
de cartes n’offrent plus de sorts. Les decks système et les leçons ont été
adaptés ; les decks personnels ne sont ni remplacés ni réinitialisés. Leur
validation demande explicitement de remplacer les cartes archivées. Les
acquisitions sauvegardées et l’ancienne dotation restent possédées ; aucun
numéro de sauvegarde n’est changé.

## Résolution

- Les textes de cartes ne répètent pas la cadence de recharge ; elle reste
  consultable dans l’aide.
- Activation à partir du prochain tour de la présence, à la place de son
  attaque ; recharge commune de deux tours du contrôleur.
- Valeurs, durées, restrictions de cible et prix en PV proviennent des fiches
  archivées, sauf les rééquilibrages ultérieurs (Guetteur : une pioche ;
  Kagutsuchi : trois dégâts). Les bonus de Lien « avec une carte en jeu »
  sont supprimés de toutes les cartes, armes et archives comprises.
- Les choix de renfort conservent un instantané sérialisable de l’effet résolu.
- Le registre des morts du tour distingue les exemplaires de cimetière : une
  défausse, une meule, un ancien mort ou une copie déjà réanimée ne devient
  pas admissible au Maître. Le registre est remis à zéro à chaque changement
  de tour ; les retours multiples suivent les places libres et les arrivées
  normales, sans réanimer les jetons, Structures ou Sites.
- En Conquête, un prix en PV est payé sur une voie de combat de la source,
  jamais sur les PV du duel classique. Le paiement exige plus de PV que le prix.
- Les zones utilisent les cinq cases physiques de Conquête : colonne dans les
  deux camps, rangée d’un camp, trois cases consécutives ou quatre cases
  consécutives d’un camp pour le carré classique. Elles ne deviennent pas des
  effets sur toute la table. La Dernière Pesée, sans zone imprimée, reste globale.

## Validation ciblée

```sh
node --test tests/rpg-seuil-reanimations.test.js tests/rpg-cartes-sans-liens.test.js tests/rpg-sorts-restants-transferes.test.js \
  tests/rpg-transferts-effets.test.js tests/rpg-story-decks-renforces.test.js \
  tests/rpg-activation-recharge.test.js tests/rpg-infiltration-cibles-activation.test.js \
  tests/rpg-rodeuse-activation.test.js tests/rpg-moba-activation.test.js
npm run build
```

Les anciens tests qui exigent encore des sorts jouables, les bonus de Lien,
une migration silencieuse des decks ou l’absence des activations rétablies ne décrivent plus
ce contrat. La suite historique complète n’est pas entièrement verte.
