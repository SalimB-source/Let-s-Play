# Lecture des decks et fin de duel

## Périmètre

Fiches de deck du menu classique : répartition réelle des exemplaires en six familles (créatures, armes, magies, Structures, Sites légendaires, terrains), courbe des coûts imprimés de 0 à 5+, associations porteur/équipement réellement présentes dans la liste. Les associations ouvrent l’aperçu existant et ne promettent pas de bonus automatique. Les armes magiques sont comptées comme armes ; les Structures ne sont pas comptées comme créatures. Les cartes inconnues sont signalées et exclues des statistiques.

Écran classique de fin de duel : panneau borné et défilant en victoire comme en défaite, total des crédits déjà calculé par le jeu, actions d’étage hiérarchisées. Défaite : réessayer ; victoire avec étage suivant : avancer ; campagne : continuer l’histoire ; dernier étage de tour : revenir aux tours. Les callbacks de progression et de nouvelle partie restent ceux de l’écran existant.

Aucune modification du moteur, du calcul des récompenses, des decks sauvegardés, du nombre d’armes ou de la version des sauvegardes. Pas de refonte du panneau de résultat MOBA dans ce lot.

## Validation

- `npm run check:rpg-decks-bilan` : 24 tests réussis (17 préconstruits, cas limites de classement, conservation des données, rendu du menu et des associations, actions et callbacks d’étage, panneau PvP classique et bilan existant).
- `npm run check:rpg-aide-main` : 17 tests réussis, non-régression du lot précédent.
- `npm run build` : réussi ; avertissement Vite sur la taille de certains bundles.
- `git diff --check` : réussi.
- Chromium : fiches de deck et panneaux PvP classique victoire/défaite vérifiés à 320×568, 390×844 et 1440×1000, sans erreur JavaScript. Courbe sans débordement ; bilan dépliable et bouton de sortie accessible après défilement. Les actions de campagne/tour sont couvertes par les tests de composant, pas par un parcours navigateur de campagne complet. Le gain total est alimenté directement par `annonceGain.gain` ; pas de gain simulé dans la capture PvP.
- Pas de validation paysage mobile dans ce lot.
