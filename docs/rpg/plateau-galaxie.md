# Plateau — La Galaxie des Heures

## Utilisation

La **Tour des Souverains** impose automatiquement ce plateau sur les deux camps, sans choix dans le profil, sauf à son troisième étage : le Souverain de l’Éclipse totale reçoit à la Cour du Fléau.

Pour les autres duels, dans le profil, ouvrir le choix du plateau et sélectionner **La Galaxie des Heures**. En duel classique, activer **Paramètres → Option 3D**. Le choix reste une préférence cosmétique : il ne modifie ni les decks, ni les cartes, ni les sauvegardes de campagne.

Quand la galaxie est choisie, elle remplace **toute la table, des deux côtés**, même si le deck adverse utilise normalement le plateau en bois. Un seul canvas anime la galaxie sans découpe ; le fond fixe de repli couvre lui aussi les deux camps. Cette exception reste purement visuelle et locale, y compris en duel en ligne et en Conquête. Les autres plateaux conservent leur répartition habituelle.

## Rendu

- Peinture 4K vue de dessus (`plateau-galaxie-des-heures-4k-v3.jpg`) : un anneau d’heures incrusté d’or ouvre sur une galaxie, au milieu d’un observatoire en ruine (statue couronnée, sphère armillaire, couronne, cristaux).
- Relief modelé dans la scène 3D commune (`rpgTableScene.js`). `plateau-galaxie-des-heures-relief.png` porte trois cartes : rouge = hauteur, vert = ciel, bleu = cristaux.
- `rpgCosmosVivant.js` anime la peinture : la galaxie fait un tour en trois minutes au fond du puits, un rayon d’heure parcourt l’or de l’anneau en 24 secondes, les nébuleuses dérivent, les étoiles scintillent, les cristaux respirent. Le ciel ne reçoit ni ombre ni reflet.
- `RpgCosmosAnime.jsx` ajoute étoiles filantes et lueurs ; il reste actif quand la 3D est coupée, sur la peinture fixe.
- Pause, onglet masqué, mouvement réduit, perte du contexte WebGL et budget mobile : règles communes des tables 3D.
- Musique : « Celestial Horizon » (DoubleShark), `public/audio/celestial-horizon.mp3`.

## Vérifications

- `npm run check:rpg-galaxie` : disposition déterministe, rotation, budgets, ressources, catalogue et intégration décorative.
- `npm run check:rpg-galaxie-ui` avec Vite lancé : vrai duel sur un banc isolé sans authentification, 1 440 / 390 / 320 px, galaxie plein cadre sans moitié bois, appels GPU effectifs, arrêt sous mouvement réduit et Paramètres, bascule 3D, perte/restauration du contexte, repli sans WebGL2 ; lancement réel des six étages des Souverains avec un profil sans plateau ou resté sur le bois. Variables `RPG_URL`, `CHROMIUM_EXECUTABLE_PATH`, `CHROMIUM_ARGS` disponibles.
- Captures locales ignorées par Git dans `visuels/plateaux/galaxie-duel-*.png`.

Le banc `scripts/rpg-galaxy-smoke.html` ne modifie pas les protections de connexion de l’application : il monte directement le composant de jeu, comme les autres bancs visuels du dépôt.
