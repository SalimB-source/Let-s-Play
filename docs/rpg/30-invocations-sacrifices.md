# Sacrifices d’invocation

Il n’y a pas de quota de créatures par tour : chaque camp peut en invoquer
plusieurs tant qu’il peut payer leurs coûts et respecter les places et règles
de pose, aussi bien en Duel qu’en Conquête.

Le sacrifice de remplacement d’une petite créature lorsque le champ est plein
est supprimé. Pour jouer une créature ou un héros **depuis la main**, le prix
est désormais déterminé par son coût imprimé :

| Coût | Sacrifices requis |
| --- | --- |
| 0 à 4 | Aucun |
| 5 ou 6 | Une créature alliée |
| 7 ou plus | Deux créatures alliées distinctes |

Le mana reste dû **en plus** de ces sacrifices. La règle s’applique même quand
le champ n’est pas plein. Les sites ne demandent pas de sacrifices et ne
peuvent pas servir de victimes ; les jetons-créatures peuvent être sacrifiés.
Les invocations depuis la main du duel classique suivent aussi ces seuils.
Le MOBA conserve ses règles propres. Les réanimations et créations de jetons
par effet ne paient pas ce prix.

## Choix et validation

Le joueur confirme le prix puis sélectionne ses victimes sur la table. Pour
deux victimes, la première reste en jeu et sélectionnée ; recliquer dessus la
désélectionne. Échap ou Renoncer annule sans payer ni sacrifier. La seconde
sélection complète le prix et déclenche la pose.

Le moteur revalide avant paiement : nombre exact de victimes, identifiants
distincts, présence dans le camp, absence de sites, case choisie, cible et mana.
Une pose refusée ne détruit aucune victime. Comme auparavant, un contresort IA
résolu avant l’entrée en jeu ne déclenche pas les sacrifices de la pose.
Un sacrifice ne constitue pas une mort : aucun effet de mort, Harakiri,
Tenacité ni effet de mort d’une arme ne se déclenche. Les équipements
rejoignent le cimetière et une cale s’ouvre normalement.

Sur le plateau à deux lignes, **chaque créature occupe une seule case**,
quel que soit son coût imprimé (5, 6, 7 et plus compris). Les héros suivent
la même règle : aucune case contiguë supplémentaire n’est requise pour
l’invocation, l’Ascension ou un renfort. Les anciennes sauvegardes gardent
la case d’ancrage de chaque créature, mais leurs largeurs de deux ou trois
cases sont ignorées, aussi bien pour l’occupation que pour le rendu.

En mode sans terrains, la limite reste cinq cartes sur le champ. Une petite
créature ne peut pas remplacer une carte occupant une case. Une invocation
coûteuse libère les cases de ses sacrifices, puis occupe la case choisie ou
celle de sa première victime.

L’IA ne propose une invocation que si elle possède assez de victimes ; elle
choisit les plus faibles à la résolution. En JcJ, `sacrificeIds` accompagne
l’intention `jouer-carte` et est revalidé par le moteur côté arbitre. Aucun
choix automatique n’est fait à la place d’un adversaire humain. L’alias
historique `sacrificeId` reste lisible pour une seule victime.

## Espacement

La gouttière commune aux cartes et aux emplacements passe de 16–26 à 20–30 px
sur PC. Au doigt, elle passe de `max(8px, .16 carte)` à
`max(10px, .19 carte)`. La grille de cases hérite toujours de la même gouttière
que les cartes, sans changer leur taille.

## Animation d’invocation

Toutes les victimes choisies portent simultanément un sceau SVG doré, avec cercles concentriques, triangles entrelacés
formant une étoile à six branches, hexagone, losange central et 24 repères
géométriques. Les deux orbites tournent en sens contraires. Le cercle s’allume d’abord ; la déchirure
commence après 400 ms et dure 820 ms. Le sceau
s’éteint à 1 400 ms. La nouvelle créature ne se pose qu’après la fin de
**tous** les cercles et une pause de 180 ms ; sa voix commence alors, pas
pendant le sacrifice. Ces durées suivent le réglage de vitesse du jeu.

La vraie carte est masquée pendant sa copie animée, en conservant sa case.
Un minuteur de secours, plus long que la séquence complète, évite un blocage
si `animationend` n’est pas émis. Un identifiant de séquence empêche un ancien
minuteur de terminer une nouvelle invocation. En mouvement réduit, la rotation
est désactivée et l’attente est ramenée à 80 ms. Aucun suivi du curseur ni boucle
de mesures géométriques n’est ajouté.

Les victimes déjà animées utilisent une liste d’exclusion dédiée, distincte
**des renvois en main** : aucun tourbillon de renvoi/exil ni deuxième fantôme
ne se superpose à leur sacrifice. Les vrais renvois, exils et effets de mort
sur les autres cartes restent animés. Le filtrage conserve les métadonnées
de l’instantané (projectiles déjà joués et rectangles des avatars).

## Choix de case lors d’un retour ou d’une création de jeton

En jeu sans terrains, le propriétaire choisit une **case libre légale** pour
chaque créature réanimée depuis le cimetière, chaque retour d’exil temporaire,
chaque retour programmé (dont Tenacité) et chaque jeton créé. Une réanimation
proposant plusieurs cartes demande d’abord la carte, puis la case. Si une
réanimation de Conquête a déjà fait choisir explicitement sa case au lancement,
ce choix est conservé sans redemander la même décision.

Le panneau montre les cases occupées et les cases non autorisées. Le placement
respecte la ligne imposée par la carte, son empreinte, les réservations et les
voies encore jouables. En Conquête, les retours liés à une voie et les créations
de jetons dans une voie gardent ces restrictions : ce n’est pas un déplacement
libre vers une autre voie. Les créatures déjà présentes ne bougent pas.

La nouvelle présence reste en attente, hors du champ de bataille, jusqu’au
choix. Ses effets d’arrivée et ses animations de retour ne partent qu’après son
placement effectif. Plusieurs jetons ou retours se placent **un par un**, avec
revalidation des cases après chacun. Un plateau plein ne permet aucun
écrasement ; les retours programmés ou d’exil continuent d’attendre une place
selon leurs règles habituelles.

L’attente utilise la file sérialisable des renforts (`placementRetour`) et
l’intention PvP existante `choisir-renfort`. Seul le propriétaire peut décider,
y compris pendant le tour adverse. Le changement de tour reste suspendu quand
un retour exige ce choix ; la reprise ne répète ni pioche ni revenu ni effet
d’arrivée. Les sauvegardes conservent les créatures encore à placer et leurs
identifiants. L’IA solo garde son placement automatique ; l’IA de Conquête
résout ces choix avec les mêmes listes légales que l’interface.
