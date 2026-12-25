# L’étal : la main devient une boutique personnelle

## Règles

- Chaque camp voit **quatre cartes de son propre deck**, cachées à l’adversaire. Acheter une carte, c’est la payer et la jouer aussitôt, autant de fois que l’or le permet.
- **Aucune carte n’arrive gratuitement** au début du tour : une carte achetée laisse sa place vide, les invendues restent. Il n’y a donc plus de fatigue.
- **Une fois par tour, 1 or** renouvelle l’étal : les cartes passent sous le deck et l’étal revient à quatre cartes, même s’il était vide. Toutes les cartes changent : aucune ne peut être gardée. Impossible quand le deck est vide.
- **Le shop a trois niveaux.** Il ouvre avec des cartes de coût 1 à 3. **Améliorer** coûte 2 or et prend effet au prochain renouvellement : coûts 1 à 5 avec plus de cartes de coût 4 et 5, puis, pour 2 or encore, coûts 1 à 10 avec plus de cartes de coût 6 et plus. La limite vaut pour toutes les cartes (créatures, armes, Sites). Si le deck n’a plus assez de cartes dans la limite, ses moins chères la complètent.
- **Il n’y a plus de mulligan** : la partie commence dès la première offre.
- Un effet de **pioche ajoute** des cartes au-delà de quatre, avec la limite habituelle de six en fin de tour. Renouveler un étal agrandi garde sa taille. Les textes des cartes restent donc valables.
- Le pacte d’un gardien de Tour qui donnait des cartes de départ agrandit son étal (six au plus).
- L’IA renouvelle quand elle n’a plus rien à jouer, si deux places au moins sont vides ou s’il lui reste 2 or. Si une ou aucune place n’est vide, elle attend plutôt une carte payable au tour suivant.
- L’IA améliore son shop quand une bande supérieure de son deck lui serait utile et payable bientôt, sans retarder son boss, puis renouvelle.

## Implémentation

`rpgEtal.js` porte les tailles, les prix et les niveaux (`RPG_ETAL_NIVEAUX` : coût maximal, coûts favorisés, poids du tirage) ; le niveau de chaque camp est `camp.etalNiveau` (absent = 1) ; `rpgDuel.js` la distribution, `rpgRenouvelerEtal` et la décision de l’IA. Le drapeau `duel.etal` est posé par la page et par l’arbitre en ligne : une partie déjà commencée garde la pioche d’une carte par tour. En ligne, les intentions `renouveler-etal` et `ameliorer-etal` sont résolues par l’arbitre, seul à connaître le paquet. Renouveler efface « Annuler la dernière action », car les nouvelles cartes ont été vues.

`RpgEtal.jsx` et `rpg-etal.css` dessinent l’auvent, les étiquettes et le bouton. L’adversaire a le même étal, plus petit et sans prix, ses cartes toutes de dos : seul leur nombre est public. Le bouton est absent des leçons, dont toutes les cartes sont à l’étal dès le départ, sauf dans « Le shop et la Structure » (`economie: true` dans `rpgTutorial.js`), jouée avec la vraie économie. Le plateau à trois voies, qui n’est plus proposé dans le jeu, garde l’ancienne main.

## Structures et aperçu des cartes

- Chaque Structure rapporte de 0 à 8 or par tour selon son niveau (voir `sablier-economie-reconstruction.md`) et renforce en continu les créatures alliées de son élément : Braise +1 ATQ, Eau +0/+1, Sable +8 % d’Esquive, Neige +8 % de geler au combat, Ténèbres +8 % de Coup critique. En Conquête à trois voies, le bonus reste dans sa voie.
- Les PV des Sites se lisent dans le bouclier bleu des créatures, à l’étal, sur la carte agrandie et sur la table (`RpgPvSite.jsx`). Un Site encore protégé montre ses PV à l’éveil ; ses Heures disent qu’il dort encore.
- En partie, la carte agrandie (appui long ou clic droit) est centrée sur le plateau flouté. Seuls ses mots-clés sont expliqués, répartis à gauche et à droite de la carte (dessous, en deux colonnes, sur un téléphone debout) pour ne pas avoir à défiler.
- En main et dans l’aperçu, la carte est en 2:3 (`data-format="long"`, dessin `longue` de `rpgCadreSablier.js`). Le catalogue suit l’aperçu. Sur la table et dans les petites vignettes, elle reste en 4:5.
