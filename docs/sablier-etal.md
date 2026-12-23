# L’étal : la main devient une boutique personnelle

## Règles

- Chaque camp voit **quatre cartes de son propre deck**, cachées à l’adversaire. Acheter une carte, c’est la payer et la jouer aussitôt, autant de fois que l’or le permet.
- Au début de son tour, les **places vides** se remplissent. Les invendues restent. Un étal plein ne pioche pas et ne fatigue pas ; un paquet vide fatigue une seule fois, quel que soit le nombre de places vides.
- **Une fois par tour, 1 or** renouvelle l’étal : les cartes passent sous le deck, autant de nouvelles arrivent. Une carte peut être réservée et reste en place. Un étal vide ne se renouvelle pas.
- Un effet de **pioche ajoute** des cartes au-delà de quatre, avec la limite habituelle de six en fin de tour. L’étal ne se remplit plus tant qu’il compte quatre cartes ou davantage. Les textes des cartes restent donc valables.
- Le pacte d’un gardien de Tour qui donnait des cartes de départ agrandit son étal (six au plus).
- L’IA renouvelle quand rien n’est abordable, et réserve sa carte la plus chère payable au tour suivant.

## Implémentation

`rpgEtal.js` porte les tailles et le prix ; `rpgDuel.js` la distribution, le remplissage, `rpgRenouvelerEtal` et la décision de l’IA. Le drapeau `duel.etal` est posé par la page et par l’arbitre en ligne : une partie déjà commencée garde la pioche d’une carte par tour. En ligne, l’intention `renouveler-etal` est résolue par l’arbitre, seul à connaître le paquet. Renouveler efface « Annuler la dernière action », car les nouvelles cartes ont été vues.

`RpgEtal.jsx` et `rpg-etal.css` dessinent l’auvent, les étiquettes et le bouton. Le bouton est absent des leçons, dont les cartes sont placées d’avance. Le plateau à trois voies, qui n’est plus proposé dans le jeu, garde l’ancienne main.
