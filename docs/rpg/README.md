# RPG tour par tour — dossier de conception

Dossier de conception pour le premier RPG de la maison :
**« Le Sablier »**, un jeu de rôle **tour par tour** dans la lignée
de *Final Fantasy* et *Dragon Quest* — et explicitement **sans** le système
réactif de *Clair Obscur*.

| Fichier | Contenu |
| --- | --- |
| [`01-concepts.md`](01-concepts.md) | Les trois propositions d'univers, le comparatif, **la décision prise** |
| [`02-histoire.md`](02-histoire.md) | L'histoire de Bab El : la ville, l'équipe, les sept chapitres, les trois fins |
| [`03-combat.md`](03-combat.md) | Le système de combat **sans réflexes**, chiffre par chiffre (formules incluses) |
| [`04-progression-da.md`](04-progression-da.md) | Progression, économie du sable, direction artistique, son |
| [`05-production.md`](05-production.md) | Roadmap, vertical slice, équipe, budget, risques |
| [`06-mode-histoire.md`](06-mode-histoire.md) | État actuel de la **Conquête** : 12 tours, 55 étages, chronique intégrée et migration des anciennes sauvegardes |
| [`10-scenario-la-derniere-liste.md`](10-scenario-la-derniere-liste.md) | **Archive de conception** de « La Dernière Liste » — campagne non jouable, données v1/v2 conservées pour migration |
| [`12-decor-3d-table.md`](12-decor-3d-table.md) | Le **décor 3D de la table** : relief, lumière et particules Three.js sous les cartes, repli CSS |
| [`13-souk-credits-quetes-boosters.md`](13-souk-credits-quetes-boosters.md) | Le **Souk** : crédits ◈, quêtes du jour, boosters — et les étages qui ne donnent plus de cartes mais les **révèlent** |
| [`15-essai-mana-sans-terrains.md`](15-essai-mana-sans-terrains.md) | Banc d’essai de duel **sans cartes Terrain** : quatre decks de 30 cartes, mana permanent jusqu’à dix, sans récompense ni migration |
| [`16-deck-la-balance-des-heures.md`](16-deck-la-balance-des-heures.md) | Fiche de design du deck **Ténèbres** « La Balance des Heures » — l’Égypte pharaonique, le mot-clé **Tribut**, le banc d’essai et le boîtier de l’étagère |
| [`17-pvp-multijoueur.md`](17-pvp-multijoueur.md) | Le **PvP** : arbitre serveur, vue filtrée par joueur, invitation cliquable dans la messagerie, file d’attente — et le plan par étapes |
| [`18-deck-les-lettres-de-marque.md`](18-deck-les-lettres-de-marque.md) | Fiche de design du set **Piraterie** « Les Lettres de Marque » — hybride **Sable + Eau**, l’âge de la course, les mots-clés **Abordage / Cale / Prise** et **Cargaison** |
| [`11-bible-visuelle.md`](11-bible-visuelle.md) | Portraits canoniques, continuité des personnages, état de réalisation, sauvegarde et vérifications |
| [`19-animations.md`](19-animations.md) | **Catalogue des animations à créer** : 80 idées classées par scène (table, tour, cartes, éléments, combat, mots-clés, Souk, PvP), avec durées, priorité, coût et conventions d'intégration |
| [`20-profil-joueur-xp.md`](20-profil-joueur-xp.md) | Le **profil du joueur** : la barre d’XP (courbe `26 × niveau^1,62`, 60 niveaux), les dix gestes qui la font monter, les rangs de Bab El, et le **booster offert à chaque palier** — tiré au hasard, sans un crédit dépensé |
| [`21-tour-du-sablier-renverse.md`](21-tour-du-sablier-renverse.md) | La **Tour du Sablier renversé** : la tour d’épreuves terminale de la Conquête — sept étages de types différents (les cinq couleurs, la Course, le tricolore), l’IA au niveau **Sablier** avec les **meilleures cartes** de chaque identité, sans plafond de mythiques |
| [`22-tour-du-corbeau.md`](22-tour-du-corbeau.md) | La **Tour du Corbeau** : le set hybride **Neige + Ténèbres** — le Père des corbeaux retourné en Maître des corbeaux, six cartes signature, quatre étages et leur plateau |
| [`24-coffrets-de-bienvenue.md`](24-coffrets-de-bienvenue.md) | Les **coffrets de bienvenue** : trois coffrets de couleurs différentes au tout premier lancement, une mythique et trois rares dans chacun, trente cartes jouables — et la cérémonie qui les ouvre **vague par vague** (le socle, les rares, la mythique) |
| [`25-cartes-liees.md`](25-cartes-liees.md) | Les **cartes liées** : une carte n'est jamais morte, elle est seulement meilleure quand sa créature mythique est en jeu — sans jamais baisser son coût |
| [`26-le-cavalier-sans-nom.md`](26-le-cavalier-sans-nom.md) | **Le cavalier sans nom** : créature mythique hybride **Eau + Ténèbres** — Envol, Tribut 2 et un Rebond borné à coût 4 qui pioche une carte, le noyé du registre effacé |
| [`27-les-cavaliers.md`](27-les-cavaliers.md) | **Les cinq Cavaliers** : cycle hybride des cinq couleurs, effets, révélations et intégration |
| [`28-pierres-d-effets.md`](28-pierres-d-effets.md) | Les **pierres d'effets** : chaque mot-clé sur un emblème taillé — une forme par famille d'action, une pierre par registre, le pictogramme en blanc |
| [`31-ascension.md`](31-ascension.md) | **Ascension** : réserve hors-pioche, invocation spéciale par sacrifices exacts, Samouraï du Dragon Rouge et intégration Duel/MOBA |
| [`32-decks-ascension.md`](32-decks-ascension.md) | Les quatre decks de 30 cartes dédiés aux Ascensions, matériaux, préparation et mulligan |
| [`33-pression-des-tours.md`](33-pression-des-tours.md) | La **pression des Tours** : la puissance d’un étage devient un pacte (PV, cartes en main, bouclier) et un plancher d’IA — des gardiens durs à battre alors même que leurs paquets sont les listes communes |
| [`38-la-main-autour-du-medaillon.md`](38-la-main-autour-du-medaillon.md) | La **main autour du médaillon** : la cale qui réserve le portrait tombe au milieu du *contenu* — une main impaire la décalait d'une demi-carte, et une carte venait sur le visage du joueur. Une **carte fantôme** invisible équilibre les deux moitiés sans rétrécir les cartes |

## La décision de conception

Deux choix structurent tout le dossier :

1. **L'univers** : *Le Sablier* — une ville verticale de neuf étages
   au-dessus d'un désert qui monte, une horloge céleste qui égrène les cycles,
   et une administration qui décide qui est évacuable.
2. **Le combat** : **aucun réflexe**. Pas de parade, pas d'esquive, pas de
   barre qui se referme. Chaque ennemi annonce son coup un round à l'avance et
   le joueur répond en choisissant. Le jeu doit être jouable en une main, dans
   un bus, et il attend le joueur indéfiniment.

## Le prototype jouable

Le système de combat décrit dans `03-combat.md` est **codé et jouable** dans ce
dépôt, pour trancher sur du concret plutôt que sur du texte :

- `src/games/rpgCombat.js` — le moteur (règles pures, sans rendu)
- `src/games/rpgContent.js` — les données de la démo (équipe, ennemis, vagues)
- `src/games/RpgBattlePage.jsx` — la page jouable, route `/jeu/sablier-de-bab-el`
- `tests/rpg-combat.test.js` — les règles vérifiées (`npm run check:rpg`)
- `docs/rpg/34-frappe-directe-et-attaque-avec-tous.md` — la frappe directe
  (Envol, Infiltration, champ vide) et « Attaquer avec tous », dans les trois
  formats
- `docs/rpg/30-portees.md` — les portées branchées : mêlée une case (huit
  directions), tir deux cases, le sorcier atteint par la distance seule
- `docs/rpg/36-avancee.md` — **l'avancée** : une case par tour, la trouée, le
  franchissement de la ligne, l'IA qui marche puis frappe
- `docs/rpg/37-le-sablier-debout.md` — **le portrait** : sept rangées, l'échelle
  prise sur la largeur, le verrou d'orientation supprimé
- `scripts/rpg-battle-ui-check.mjs` — la page montée dans jsdom (`npm run check:rpg-ui`)

Le moteur est volontairement **agnostique** : il ne connaît ni les noms ni
l'univers. Changer de concept ne demande qu'un nouveau fichier de contenu.

## Ce que l'on cherche à faire ressentir

Deux références, deux leçons :

- **Dragon Quest** → la **lisibilité**. Une action = un effet compréhensible.
  Aucun système ne doit exiger un tableur.
- **Final Fantasy** → la **fantasie et l'échelle**. Des boss immenses, une
  musique qui porte, des moments où l'on se sent puissant.

De *Clair Obscur*, on ne garde qu'une seule idée, débarrassée du temps réel :
**l'ennemi annonce ce qu'il va faire.** Ce qu'on en fait est de la décision.

La règle qui départage toutes les décisions de design de ce dossier :

> **Le joueur doit pouvoir expliquer pourquoi il a gagné. Un tour doit se jouer
> en moins de 12 secondes, et aucune défaite ne doit être une surprise.**
