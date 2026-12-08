# Interface moderne — accueil et navigation

## Périmètre

Première passe centrée sur les menus du Sablier. Aucun changement de règles,
de plateau de combat, de cartes, de collection ou de sauvegardes. Les neuf
destinations, les trois modes et les récompenses existantes sont conservés.

- En-tête simplifié, fond ardoise sombre et accents laiton, surfaces et
  typographie plus lisibles, espacements cohérents.
- Résumé d’accueil alimenté par le niveau et les crédits réels ; boutons vers
  le profil et le Souk. Aucun montant ou succès fictif.
- Raccourcis fonctionnels vers les decks et les leçons.
- Navigation latérale à partir de 1200 px. En dessous, navigation fixe en bas.
  Jusqu’à 600 px, les onglets défilent horizontalement : les neuf destinations
  restent nommées et chaque cible garde au moins 44 × 44 px.
- « Jouer » est premier dans le DOM comme dans l’ordre visuel et au clavier.
- Mise en page adaptée aux téléphones en portrait et paysage, avec réservation
  de la place de la navigation et respect des zones sûres existantes.
- Focus visible, contraste renforcé, titre des quêtes visible, bouton de pause
  du diaporama ; animations réduites selon le système et le réglage du jeu.

## Architecture

`RpgAccueilOverview.jsx` présente le résumé et les raccourcis sans logique de
progression. Les destinations et les sons passent par les callbacks existants.
`rpg-interface-moderne.css` est limité à `.rpg-interface--modern`, marqueur
ajouté seulement au menu : il ne modifie pas les règles CSS du combat.

## Vérifications

`npm run check:rpg-interface` couvre les raccourcis réels, les valeurs du
résumé, la pause/reprise, les modes, les neuf onglets et le Retour Android.
Le test navigateur de navigation vérifie dix tailles de 320 à 1440 px,
les cibles tactiles, le défilement interne et l’accès à chaque onglet.

Contrôle visuel additionnel de la page montée : 1440 × 1000, 390 × 844 et
844 × 390 ; absence de débordement horizontal de la page et navigation vers
les decks et les tutoriels dans les trois formats.

L’environnement local ne dispose pas de la configuration d’authentification.
Les contrôles visuels utilisent donc un atelier local ignoré par Git montant
le composant, comme les tests UI, sans modifier la connexion de production ni
ajouter de route de contournement à l’application livrée.
