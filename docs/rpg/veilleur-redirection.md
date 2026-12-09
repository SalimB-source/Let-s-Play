# Veilleur du dernier crépuscule — interception

L’ancien contre-effet du Veilleur est remplacé par **Veille du crépuscule** :

- Réponse à la déclaration d’une attaque d’une créature adverse **À distance** contre **une autre créature alliée**.
- Le Veilleur devient la cible de cette même attaque. Ce n’est ni une annulation, ni une nouvelle attaque, ni un déplacement.
- Il gagne **+0/+2 avant les blessures**, jusqu’à la fin du tour, selon la durée habituelle des bonus de combat.
- Une fois par présence, comme sa réponse précédente. Disponible dès sa pose, mais pas s’il est étourdi.
- Ne fonctionne pas contre une attaque de mêlée, un tir direct sur le sorcier ou un tir qui vise déjà ce Veilleur. Ne contre plus les effets de créature.
- Son coût 4 or, ses statistiques 3/3, Défenseur et Contre-attaque sont conservés. Sa Contre-attaque fonctionne après l’interception.

La redirection explicite remplace la portée normale de la cible, sans déplacer le Veilleur ni changer la voie d’attaque annoncée. L’absence de l’attaquant ou du Veilleur à la résolution annule la frappe sans retour à la cible initiale. Les immunités continuent de s’appliquer.

## Intégration

Le sélecteur partagé de réponse à l’attaque propose un bouton **Rediriger l’attaque sur le Veilleur (+0/+2)**, avec l’annonce de l’attaquant et le choix de passer dans le même panneau. Les deux gardes de résolution automatique intègrent déjà les réponses du plateau.

La validation centrale, l’arbitre PvP, l’adaptateur Conquête et l’IA utilisent le mécanisme de réponse existant. Le marqueur de redirection est sérialisé dans la déclaration, afin de ne pas réappliquer la portée ordinaire lors de la résolution. Les bonus utilisent le registre temporaire existant.

## Vérifications

```sh
node --test tests/rpg-veilleur-redirection.test.js \
  tests/rpg-archonte-reponse-attaque.test.js \
  tests/rpg-porteurs-capacites.test.js \
  tests/rpg-effets-reponse-manuels.test.js \
  tests/rpg-defenseurs-distance.test.js \
  tests/rpg-decks-equilibre-armes.test.js
npm run build
git diff --check
```

211 tests ciblés, dont 30 dédiés au Veilleur : deux camps, Duel/PvP/Conquête, interception hors portée, renfort avant blessures, Contre-attaque, mauvaise cible, étourdissement, fenêtre interdite, disparition du Veilleur, expiration du bonus, passage volontaire, IA, sérialisation et rendu SSR du panneau.
