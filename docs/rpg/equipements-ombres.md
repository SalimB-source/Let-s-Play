# Équipements : porteurs en ombres — terminé (31/31)

## Direction validée

Les porteurs des 31 équipements sont des silhouettes surnaturelles noires,
sans visage ni peau détaillés. Leurs contours, espèces et postures restent
reconnaissables. L’équipement reste matériel, détaillé et éclairé au premier
plan, tenu ou porté, jamais flottant. Pour une armure, une cape ou un casque,
seules les parties du personnage deviennent de l’ombre.

Le suivi exhaustif est dans `equipements-portes.json` : `statut` concerne la
première refonte portée, `ombreStatut` cette passe en ombres et `revision`
indique le cache réellement livré pour chaque carte.

## Dernière livraison

- **Lance de la lune givrée** : dessin de la lance conservé, métal gravé et
  givre visibles ; porteur cornu transformé en silhouette d’ombre. Révision
  `equipements-ombres-v1`. La passe atteint **31/31**.
- **Arbalète de précision** : l’essai précédent a été rejeté. Nouvelle image
  générée **depuis zéro, sans image de référence** : corbeau humanoïde de
  profil, bec reconnaissable, deux mains tenant une arbalète matérielle de
  bois et de métal. Révision `equipements-ombres-corbeau-v3` pour remplacer
  aussi l’essai `v2` dans les caches.
- Les deux images finales ont été contrôlées visuellement, converties en JPEG
  progressifs 768 × 960 et dépouillées de leurs métadonnées : environ 50 Ko
  pour l’Arbalète et 59 Ko pour la Lance.
- Aucun portrait de créature ni effet de carte n’est modifié par cette
  dernière passe d’illustration. Les listes préconstruites sont adaptées
  séparément : voir `porteurs-preconstruits.md`.

## Corrections conservées

- Jitte courte, émoussée, à crochet unique, pas une épée.
- Javelot sur fond abstrait, sans village ni tour.
- Armure de cendres couverte de cendres, sans fissures de lave.
- Lance de givre : dessin de l’arme conservé ; seul le porteur a été ombré.
- Armures, capes et accessoires restent matériels ; les porteurs sont ombrés.

## Contrôles automatisés

La suite `rpg-equipements-portes-art.test.js` exige désormais les 31 statuts
`ombreStatut: refait`, des portraits distincts et optimisés, les dimensions
attendues et les révisions correctes dans le catalogue et sur la table.
Elle contrôle explicitement les nouvelles révisions de la Lance et de
l’Arbalète. Elle fait partie de `npm run check:rpg-porteurs`.
