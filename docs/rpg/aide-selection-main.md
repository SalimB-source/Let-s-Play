# Sélection, ciblage et motifs d’indisponibilité

## Périmètre

Le duel classique et le MOBA gardent leurs règles et sauvegardes existantes.
Le verdict de jouabilité reste celui de chaque interface et de son moteur.
`rpgAideMain.js` traduit un refus en texte ; il ne permet jamais une action.

- Une consigne visible accompagne les choix réversibles depuis la main :
  porteur d’une arme, cible d’un sort, case d’invocation, zone et retour au deck.
- Le nom de la carte et « Touchez le vide pour annuler » accompagnent le choix.
  Sur les téléphones les plus étroits, le nom est masqué pour garder l’aide
  compacte et laisser la première rangée du champ visible.
- Les cibles légales conservent les contrôles et halos existants ; un contour
  en pointillés les différencie du contour plein de la carte sélectionnée.
- Un appui sur une carte indisponible donne un motif, sans paiement ni action :
  réserve d’or actuelle / coût, aucun porteur compatible, aucune cible,
  absence de place, phase incompatible ou choix préalable à terminer.
- Les restrictions moins courantes utilisent un message générique plutôt
  qu’une explication inventée. Les faveurs gratuites ne sont pas présentées
  comme un manque d’or.
- Les cartes indisponibles MOBA utilisent `aria-disabled`, pas `disabled`,
  pour rester focalisables et consultables ; chaque gestionnaire intercepte
  explicitement le clic avant le code de jeu. Le glisser reste désactivé.
- Les motifs sont aussi accessibles par `aria-description`. Une zone de
  statut polie annonce les retours ; aucun déplacement de focus imposé.
- L’aide ne capte aucun geste. Les motifs disparaissent au bout de cinq
  secondes, lors d’un nouveau choix, ou dès que le refus n’est plus valable.
  Aucun conseil d’annulation n’est ajouté aux arrivées/choix obligatoires.

## Vérifications

`npm run check:rpg-aide-main` vérifie les motifs, les mises à jour réseau,
l’absence de dépense ou d’intention PvP lors d’une consultation, les cibles
légales, l’annulation dans le vide, les armes sur les Sites/Structures et
les rendus MOBA simple et complet.

Contrôle navigateur du duel monté dans un atelier local ignoré par Git :
320×568, 390×844 et 1440×1000, sélection d’une arme, visibilité de l’aide,
annulation et explication de manque d’or ; aucune erreur JavaScript.
Le mode paysage tactile conserve l’invite d’orientation du produit : elle
n’est pas contournée par cette modification.

Le test historique `rpg-moba-main-tour-adverse.test.js` échoue dès son
assertion initiale de cinq cartes (`0 !== 5`) ; même résultat reproduit sur
la référence HEAD avant modification. Il n’a pas été réécrit ici.
