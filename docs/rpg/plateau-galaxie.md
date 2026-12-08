# Plateau — La Galaxie des Heures

## Utilisation

Les **six étages de la Tour des Souverains** imposent automatiquement ce plateau sur les deux camps, sans choix dans le profil.

Pour les autres duels, dans le profil, ouvrir le choix du plateau et sélectionner **La Galaxie des Heures**. En duel classique, activer **Paramètres → Option 3D**. Le choix reste une préférence cosmétique : il ne modifie ni les decks, ni les cartes, ni les sauvegardes de campagne.

Quand la galaxie est choisie, elle remplace **toute la table, des deux côtés**, même si le deck adverse utilise normalement le plateau en bois. Un seul canvas anime la galaxie sans découpe ; le fond fixe de repli couvre lui aussi les deux camps. Cette exception reste purement visuelle et locale, y compris en duel en ligne et en Conquête. Les autres plateaux conservent leur répartition habituelle.

## Rendu

- Galaxie procédurale Three.js, quatre bras en volume, nébuleuse bleu clair et cœur bleu givré, ciel d’étoiles sur fond bleu nuit indigo moins sombre, teinté de violet. Aucune ressource réseau ni post-traitement.
- Rotation uniforme : un tour en trois minutes. Scintillement lent, sans flash. Cartes et commandes immobiles, canvas non interactif et masqué aux lecteurs d’écran.
- 7 600 étoiles galactiques sur ordinateur, 3 800 sur pointeur tactile ; ciel de 650/300 points. Trois appels de dessin, limite de 30 images/s, résolution adaptée au budget existant du plateau.
- Pause lors des aperçus, glissers, mulligan et volets ; arrêt de la boucle quand l’onglet est masqué. Le réglage local de réduction d’animations ou `prefers-reduced-motion` fige le décor.
- Fond JPEG 3 840 × 2 560 local (`plateau-galaxie-des-heures-4k-v2.jpg`, palette bleu clair / indigo) si la 3D est désactivée ou WebGL indisponible. La perte du contexte réaffiche le fond ; la restauration reconstruit le rendu. Désactivation et démontage libèrent les ressources et le contexte.

## Vérifications

- `npm run check:rpg-galaxie` : disposition déterministe, rotation, budgets, ressources, catalogue et intégration décorative.
- `npm run check:rpg-galaxie-ui` avec Vite lancé : vrai duel sur un banc isolé sans authentification, 1 440 / 390 / 320 px, galaxie plein cadre sans moitié bois, appels GPU effectifs, arrêt sous mouvement réduit et Paramètres, bascule 3D, perte/restauration du contexte, repli sans WebGL2 ; lancement réel des six étages des Souverains avec un profil sans plateau ou resté sur le bois. Variables `RPG_URL`, `CHROMIUM_EXECUTABLE_PATH`, `CHROMIUM_ARGS` disponibles.
- Captures locales ignorées par Git dans `visuels/plateaux/galaxie-duel-*.png`.

Le banc `scripts/rpg-galaxy-smoke.html` ne modifie pas les protections de connexion de l’application : il monte directement le composant de jeu, comme les autres bancs visuels du dépôt.

## Régénération du fond fixe

Avec Vite lancé, `node scripts/rpg-galaxy-export.mjs` exporte le modèle procédural actuel en JPEG 4K et en vignette WebP. Les mêmes variables de navigateur que le check UI sont acceptées. La palette `RPG_GALAXY_PALETTE` est partagée par le modèle animé et cet export ; les URL du fond et la révision de vignette ont changé pour éviter les anciennes couleurs en cache.
