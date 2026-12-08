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

## Accès mobile aux tours

Un sélecteur natif « Choisir une tour » apparaît avant l’introduction et le bilan sur les écrans jusqu’à 700 px. Il présente toutes les tours avec leur état (disponible, conquise, verrouillée) et partage la sélection du carrousel et de la navigation existante. « Voir » amène directement à l’aperçu. Le sélecteur reste ancré sous l’en-tête pendant le défilement ; une marge de défilement évite qu’il recouvre le début de l’aperçu. Le choix reste consultatif : aucun déverrouillage, lancement de duel ou enregistrement de progression. Le détail des tours et le parcours de bureau sont conservés.

L’entrée dans l’écran Conquête remet également le défilement du menu en haut : la position de la carte d’accueil ne doit pas masquer ce raccourci.

Validation de ce correctif :
- 13 tests réussis : `rpg-conquete-acces-rapide-ui`, `rpg-conquete-scroll-mobile`, `rpg-conquete-accueil`, `rpg-conquete-carrousel`, `rpg-conquete-profil-moderne`.
- Test UI intégré : raccourci avant le bilan, toutes les tours présentes, synchronisation avec la navigation, tour verrouillée toujours verrouillée, aperçu ciblé et aucune écriture de progression.
- Test Chromium de cascade : contrôle visible dès l’entrée puis après glissement tactile à 320×568 et 390×844 ; défilement des galeries et étages jusqu’en bas toujours vérifié, y compris à 844×390 (sans raccourci à cette largeur).
- Vérification navigateur supplémentaire sur le vrai composant de page monté localement : entrée à scrollTop 0, sélecteur entièrement visible dès l’arrivée à 320×568 et 390×844, choix d’une tour verrouillée et bouton Voir fonctionnels, aperçu non recouvert, absence de débordement horizontal et d’erreur JavaScript. À 1440×1000, raccourci masqué et parcours bureau inchangé. Pas de parcours connecté ni de partie complète dans ce contrôle.
- Build réussi ; avertissement de taille de certains bundles. `git diff --check` réussi.
