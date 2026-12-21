# Retrait des sorts et capacités de créature

Les 42 derniers sorts jouables sont désormais archivés. La table
`src/games/rpgAssociationsSorts.js` porte leurs associations approuvées.
`rpgCards.js` ajoute leur activation aux créatures existantes sans modifier
leurs statistiques, mots-clés, arrivées, morts ou évolutions. Les activations
existantes restent prioritaires, notamment le Grand Hiver de Kagutsuchi.

Les fiches archivées et toutes leurs illustrations gardent leurs identifiants
et chemins d’origine. Le catalogue jouable, les boosters, le Souk et les choix
de cartes n’offrent plus de sorts. Les decks système et les leçons ont été
adaptés ; les decks personnels ne sont ni remplacés ni réinitialisés. Leur
validation demande explicitement de remplacer les cartes archivées. Les
acquisitions sauvegardées et l’ancienne dotation restent possédées ; aucun
numéro de sauvegarde n’est changé.

## Résolution

- Activation à partir du prochain tour de la présence, à la place de son
  attaque ; recharge commune de deux tours du contrôleur.
- Valeurs, durées, restrictions de cible et prix en PV proviennent des fiches
  archivées. Le Lien est vérifié à la résolution, pas à l’annonce.
- Les choix de renfort conservent un instantané sérialisable de l’effet résolu.
- En Conquête, un prix en PV est payé sur une voie de combat de la source,
  jamais sur les PV du duel classique. Le paiement exige plus de PV que le prix.
- Les zones utilisent les cinq cases physiques de Conquête : colonne dans les
  deux camps, rangée d’un camp, trois cases consécutives ou quatre cases
  consécutives d’un camp pour le carré classique. Elles ne deviennent pas des
  effets sur toute la table. La Dernière Pesée, sans zone imprimée, reste globale.

## Validation ciblée

```sh
node --test tests/rpg-sorts-restants-transferes.test.js \
  tests/rpg-transferts-effets.test.js tests/rpg-story-decks-renforces.test.js \
  tests/rpg-activation-recharge.test.js tests/rpg-infiltration-cibles-activation.test.js \
  tests/rpg-rodeuse-activation.test.js tests/rpg-moba-activation.test.js
npm run build
```

Les anciens tests qui exigent encore des sorts jouables, une migration
silencieuse des decks ou l’absence des activations rétablies ne décrivent plus
ce contrat. La suite historique complète n’est pas entièrement verte.
