# Conquête et Profil — modernisation des menus

## Conquête

- Bilan lisible : étages déblayés, tours conquises et crédits réellement gagnés.
- Action d’ascension vers la tour sélectionnée si elle est disponible et non
  terminée, sinon vers la première tour disponible non terminée. Aucun faux
  prochain défi une fois les onze tours conquises.
- Parcours nommé de toutes les tours, avec filtres Toutes / Disponibles /
  Conquises, états verrouillé/disponible/conquise, sélection et état vide.
- La liste permet de **consulter** une tour verrouillée, pas d’y entrer : les
  contrôles existants restent en place. Sur mobile, la consultation amène
  l’aperçu dans la zone visible.
- Aperçu 3D, carrousel et mémorisation existants conservés. Parcours prioritaire
  sur mobile ; disposition à deux colonnes sur PC.
- Détail des étages réorganisé : retour visible, progression accessible,
  récompenses, prochain défi et étapes sans hauteur imposée ni textes superposés.
- L’effacement conserve sa confirmation et son comportement antérieurs.

## Profil

- Carte d’identité séparée de l’atelier d’apparence : portrait, titre, cadre,
  niveau, XP et prochaine alternative restent alimentés par les données réelles.
- Trois onglets accessibles : Visage, Emblème, Table. Flèches gauche/droite,
  Début et Fin pris en charge ; un seul panneau visible à la fois.
- Portraits nommés, emblèmes vectoriels indépendants des polices et terrains
  avec libellés ; les sélections sont visibles dans l’aperçu et les boutons.
- Les choix utilisent les callbacks de sauvegarde existants. Le retour au
  terrain du deck reste possible. Le pseudo est validé séparément avec un
  libellé explicite et une confirmation de succès ou d’échec.
- Les cadres et titres restent choisis sur la piste de progression.

## Garanties et validation

Aucun changement des règles de combat, du déblocage, des barèmes, du stockage,
des migrations ou de la synchronisation. Pas de réinitialisation de données.
La refonte porte sur les menus Conquête/Profil, pas sur le plateau de combat.

- `npm run check:rpg-interface` : **17/17** tests réussis, dont six contrôles
  ajoutés pour les interactions Conquête/Profil.
- Suites Conquête accueil/carrousel et gains de profil : **12/12** réussis.
- Suite historique `rpg-profil.test.js` : **34/35**, exactement comme la
  référence de départ. Le test du rayon offert attend un seul booster tandis
  que le catalogue en propose sept ; assertion non modifiée ici.
- Build et `git diff --check` réussis.
- Contrôles navigateur de la page montée en 1440×1050, 390×844, 844×390 et
  320×568 : filtres, consultation verrouillée, accès au détail, pseudo,
  apparences et persistance après rechargement ; aucun débordement horizontal.
- Aperçus contrôlés à l’œil. Comme pour la première refonte, l’atelier local
  de contrôle est ignoré par Git : aucune route contournant la connexion n’est
  ajoutée au produit livré.

## Tours en haut sur mobile

Correction du précédent raccourci : ce sont les tours illustrées elles-mêmes qui doivent apparaître en premier, pas un sélecteur supplémentaire. Le sélecteur et son composant sont supprimés.

Jusqu’à 700 px, l’explorateur passe avant l’introduction et le bilan ; dans l’explorateur, le carrousel passe avant la reprise et la navigation détaillée. Les flèches, la pagination, les verrouillages et les actions existantes restent inchangés. La disposition de bureau est conservée. Le retour en haut à l’entrée de Conquête est conservé.

Validation : 11 tests réussis (UI intégrée, carrousel, profil/Conquête, défilement tactile jusqu’en bas). Le test de cascade vérifie explicitement que l’aperçu des tours est avant l’introduction, le bilan et la navigation à 320×568 et 390×844. Le défilement reste aussi testé à 844×390, où l’ordre grand écran est conservé.

Contrôle Chromium de la page réelle montée localement à 320×568, 390×844 et 1440×1000 : tour affichée dès 96 px du haut sur téléphone, ordre bureau conservé, pas de débordement horizontal ni d’erreur JavaScript. Build réussi (avertissement de taille de certains bundles), `git diff --check` réussi. Pas de partie complète ni de parcours connecté dans ce contrôle.
