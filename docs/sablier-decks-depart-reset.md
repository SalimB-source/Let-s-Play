# Cinq decks de départ et remise à zéro des decks personnels

## Catalogue

`src/games/rpgDecksDebutants.js` contient les cinq listes explicites de 20 cartes :

| Deck | Élément principal | Allié |
| --- | --- | --- |
| Premières braises | Braise | Sable |
| Veille des marées | Eau | Neige |
| Gardiens des pistes | Sable | Braise |
| Premier hiver | Neige | Ténèbres |
| Veilleurs du seuil | Ténèbres | Eau |

Les listes respectent les quotas de copies et l’audit Conquête, sans terrains,
sorts transférés ni équipements retirés. Elles sont gratuites et jouables sans
posséder leurs cartes, en classique, PvP et Conquête. Elles ne donnent pas de
cartes à la collection et n’occupent pas de place dans le casier personnel.

Les anciennes listes restent seulement des données historiques pour les
adversaires, les scénarios, les leçons et les anciennes parties. Elles ne sont
plus proposées dans le catalogue de decks du joueur.

Le coffret obligatoire et la restauration automatique d’un ancien deck sont
désactivés : ils ne doivent pas ajouter un sixième deck après le reset. Les
acquisitions des coffrets déjà ouverts restent intactes.

## Format courant : 20 cartes

La taille est centralisée dans `rpgDeckFormat.js` : exactement 20 cartes pour
valider et jouer un deck, avec les mêmes quotas et la même identité de 1 à 2
couleurs. L’atelier refuse la 21e carte. L’assistant, les préconstruits, les
leçons et les paquets adverses utilisent ce format ; la réserve d’Ascension
reste séparée et la main initiale reste à 3 cartes.

Ce changement de format **ne relance pas le reset** décrit ci-dessous : la
version reste à 1. Les listes personnelles de 30 cartes et leurs dates sont
conservées, y compris à la synchronisation et à la réparation du stock. Elles
sont non sélectionnables jusqu’à leur ajustement manuel dans l’atelier.
Les anciens coffrets conservent leurs 30 cartes possédées : seul leur deck
extrait est limité à 20 cartes, sans retrait de cartes de la collection.

## Reset versionné

La version `1` dans `rpgDecksVersion.js` identifie cette remise à zéro :

- le chargement local élimine et réécrit les anciens decks et leurs tombstones ;
- la fusion locale/distante écarte les decks sans version, indépendamment de leur
  date (y compris une date future) ;
- les nouvelles créations reçoivent leur version à l’enregistrement, conservée
  lors des normalisations, réparations et synchronisations ;
- les suppressions ultérieures et la limite normale du casier restent actives ;
- ni collection, ni bourse, ni quêtes, ni histoire, ni profil ne sont réinitialisés.

### Serveur

Appliquer `supabase/rpg-decks-depart-reset.sql` **avant** de déployer le client.
Le script est relançable : les comptes déjà migrés et leurs nouvelles créations
ne sont pas effacés une deuxième fois. La protection figure aussi dans
`supabase/schema.sql` pour les nouvelles installations.

Un trigger filtre les decks sans version. Si un ancien client envoie un état
sans version globale, le serveur conserve les decks et tombstones actuels tout
en laissant les autres champs de progression suivre leur synchronisation normale.
Un ancien client ne peut donc ni ressusciter son casier ni écraser les nouvelles
créations. Les anciens onglets doivent être rechargés pour afficher le catalogue.

### Exécution de cette intervention

Migration Supabase `rpg_cinq_decks_depart_reset` appliquée : **16 decks effacés,
4 comptes migrés, 0 deck personnel restant**. L’empreinte agrégée de tous les
champs JSON hors decks/tombstones/version était identique avant et après.
La fonction a aussi été exercée dans une transaction annulée : insertion ancienne,
création actuelle, écriture d’un ancien client et suppression actuelle.

Le catalogue du site change au déploiement de cette branche ; la migration SQL
ne déploie pas les fichiers JavaScript.

## Vérifications

- `node --test tests/rpg-decks-depart-reset.test.js` : catalogue, gratuité,
  démarrage Conquête, conservation des données, reset local, ancienne sauvegarde
  à date future, création/synchronisation/suppression après reset.
- `tests/rpg-decks-reset-db.test.js` exécute le vrai SQL dans PostgreSQL
  (PGlite) : conservation intégrale des autres champs, relance sans perte,
  nouveaux decks et tombstones, anciens clients en insertion et mise à jour.
- Tests de rendu classique, choix Conquête, salon PvP et hook de migration.
- Suite ciblée complète : **84 tests réussis**, incluant le stockage par compte
  et les droits/RLS du vrai schéma.
- `npm run build`.

Les suites historiques élargies ont été comparées à la base avec un aléatoire
fixé (`Math.random = () => 0.99`) : 35 échecs préexistants dans les deux cas,
aucun nouveau nom de test en échec. Ils concernent notamment les anciennes
attentes d’Ascension, les sites, la dotation et les sorts transférés ; ils ne
sont pas masqués ni présentés comme réussis.
