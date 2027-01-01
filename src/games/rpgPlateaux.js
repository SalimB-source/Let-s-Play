/**
 * Le Sablier — les plateaux de duel.
 *
 * Le duel se joue sur une **table** : un fond plein cadre, sous les cartes.
 * Le jeu en propose plusieurs, et le plateau d'une partie est imposé par **le
 * deck de l'un des deux duellistes** — sauf sur la moitié du joueur, qui peut
 * maintenant **recevoir chez lui** (voir « Le plateau choisi », plus bas).
 *
 * La règle tient en deux temps :
 *
 * 1. **Chaque deck a son terrain.** Un deck du catalogue (ou un deck du mode
 *    Histoire) porte une correspondance explicite — les Veilleurs du Désert se
 *    battent dans l'Erg, le Serment du Soleil rouge dans la Cour de l'Empereur,
 *    la Cour des Djinns sur la Table des Heures… Un deck
 *    sans identité connue (paquet brut passé en prop, deck maison) retombe sur
 *    la **couleur dominante de ses cartes** : Sable → l'Erg, Braise → la Table
 *    des Heures, Eau → les Ruines de Tipaza, Neige → le Village Viking,
 *    Ténèbres → la Nécropole des dalles, deux couleurs à égalité → la
 *    Caravane de Gourara, le carrefour des pistes. Sans rien de lisible, c'est
 *    la Table des Heures, la table d'origine de Bab El.
 * 2. **Chaque camp joue sur son terrain.** La table est découpée en deux
 *    moitiés (`resoudrePlateauxDuDuel`) : la moitié haute porte le plateau du
 *    deck adverse, la moitié basse celui du deck du joueur — chacun se bat
 *    chez lui, dans tous les modes. Quand les deux decks imposent le même
 *    terrain, la table reste pleine, sans couture. Le plateau du joueur reste
 *    le **principal** : c'est lui qui pilote la musique dédiée et le décor 3D
 *    (ce dernier seulement quand la table n'est pas découpée). L'ancien tirage
 *    d'un seul camp (`tirerPlateauDuDuel`, `campImpose`) reste exporté pour
 *    les scénarios qui veulent une table d'un seul tenant désignée par le
 *    sable. Les tirages passent par le `rng` du duel — injectable — donc une
 *    partie se rejoue à l'identique, comme le reste du moteur, et une valeur
 *    hors bornes ne plante rien.
 *
 * ## Le plateau choisi — la moitié du joueur, et seulement elle
 *
 * Il n'y a toujours **ni pastille « Aléatoire » ni verrou de plateau en début
 * de partie** : rien à reprendre avant chaque duel. Le choix vit ailleurs, dans
 * la carte de profil (dossier 20 §6), comme une préférence de maison :
 *
 * - `profil.plateau` vaut l'identifiant d'un plateau du catalogue, ou `null`
 *   pour « selon mon deck » — l'état d'un joueur neuf, et celui de tout le
 *   monde jusqu'à ce qu'il choisisse ;
 * - `resoudrePlateauxDuDuel({ plateauChoisi })` peint alors la **moitié basse**
 *   de la table avec ce terrain, `motif: 'choix-du-joueur'`. La moitié haute
 *   reste celle du deck adverse, sauf pour la Galaxie des Heures choisie,
 *   qui couvre les deux camps d’un seul tenant ;
 * - le plateau du joueur restant le **principal**, le choix pilote la musique
 *   dédiée et le décor 3D ;
 * - un terrain choisi n'est **jamais** échangé contre son double merveilleux :
 *   `variantesFantaisistes` ne tire que ce qui n'a pas été demandé. Le tirage du
 *   joueur n'est donc pas consommé, et celui de l'adversaire prend la première
 *   valeur du `rng` — sans choix, la résolution reste bit à bit celle d'avant ;
 * - un identifiant inconnu (plateau retiré d'une version à l'autre, sauvegarde
 *   retouchée) retombe sur le terrain du deck : `plateauParId` rend `null`, et
 *   la résolution suit son cours normal.
 *
 * En duel en ligne, le choix est une préférence **locale** : chaque client
 * peint sa propre moitié, l'arbitre ne lit ni l'un ni l'autre.
 *
 * Cinq terrains ont leur **double merveilleux** : quand la partie l'autorise
 * (`variantesFantaisistes`), un tirage par camp peut échanger le terrain imposé
 * contre sa version fantaisiste — l'Erg contre le Désert de Verre, les Ruines
 * contre les Abysses Phosphorescentes, le Village Viking contre les Îles
 * Célestes, la Cour de l'Empereur contre les Plaines de Yōtei et le Cimetière
 * contre la Fosse de l'Oubliée. Les autres terrains,
 * notamment la piste caravanière, la Place du Souk et la Table des Heures,
 * restent uniques. Le
 * motif et le camp ne bougent pas : ils disent toujours quel deck a imposé le
 * terrain.
 *
 * Un plateau = un identifiant, un nom lisible, un lieu, un fichier de
 * `public/` et un résumé pour l'annonce d'ouverture. Le fichier est un fond
 * plein cadre **sans texte ni interface dessinée** : l'interface du jeu se
 * superpose elle-même (voir `RPG-CARD-ART.md` pour l'esprit de la direction
 * artistique). Tous les fonds sont désormais exportés en **4K** : 3840×2560 (3:2),
 * ou 3840×2160 (16:9) pour le Japon et le Nil. La table les affiche en
 * `background-size: cover` : le recadrage se fait au centre.
 */

import { cardById, cardColors } from './rpgCards.js';

/** Le catalogue des plateaux, dans l'ordre de la galerie d'origine. */
export const RPG_PLATEAUX = [
  {
    id: 'galaxie-des-heures',
    nom: 'La Galaxie des Heures',
    lieu: 'Au-delà du Sablier, la spirale des étoiles',
    fichier: 'plateau-galaxie-des-heures-4k-v3.jpg',
    resume: 'L’observatoire en ruine des souverains, suspendu dans le vide. Au centre, un anneau d’heures incrusté d’or s’ouvre sur une galaxie violette et bleue qui tourne lentement ; autour, une statue couronnée tombée, une sphère armillaire, une couronne oubliée et des cristaux qui luisent. Activez le décor 3D pour voir la rotation.',
  },
  {
    id: 'table-des-heures',
    nom: 'La Table des Heures',
    lieu: 'Bab El, salle haute de la Chambre',
    fichier: 'plateau-table-des-heures-4k-v3.jpg',
    resume: 'Le bois sombre des Veilleurs et son grand astrolabe : étoiles, lunes et planètes tournent autour du sablier gravé, parmi les bougies, les livres et les instruments.',
  },
  {
    id: 'erg-du-sahara',
    nom: 'L’Erg du Sahara',
    lieu: 'Le grand désert, hors les murs',
    fichier: 'plateau-erg-du-sahara-4k-v3.jpg',
    resume: 'Une halte de caravane dans les grandes dunes, vue de dessus : un soleil gravé cerclé de turquoises au milieu des dalles à demi mangées par le sable. De chaque côté, une tente de laine sombre, des palmiers, un feu de camp, le thé servi sur son plateau de laiton et des colonnes brisées. Le centre reste nu pour les cartes.',
  },
  {
    id: 'caravane-de-gourara',
    nom: 'La Caravane de Gourara',
    lieu: 'Le Gourara, pays des foggaras',
    fichier: 'plateau-caravane-de-gourara-4k-v3.jpg',
    resume: 'Une halte de caravane dans la terre rouge, vue de dessus : une grande boussole de laiton cerclée d’ambres, dont l’aiguille ne tient pas en place. De chaque côté, maisons de terre, bagages, tapis roulés, dattes et palmiers ; au bord, l’eau des foggaras court d’un peigne de pierre à l’autre. Le centre reste nu pour les cartes.',
  },
  // La Tour du Souk : une place de marché vue de dessus, dont le centre reste
  // libre pour les cartes. Les quatre étages y reçoivent leurs adversaires.
  {
    id: 'place-du-souk',
    nom: 'La Place du Souk',
    lieu: 'Bab El, la place des étals de la Tour du Souk',
    fichier: 'plateau-place-du-souk-4k-v3.jpg',
    resume: 'Le souk endormi, vu de dessus : un médaillon de laiton et de zelliges bleus repose à plat au centre, et le dallage reste dégagé pour les cartes. De chaque côté, les étals sous leurs toiles rayées rassemblent épices, tapis, jarres et caisses, à la lueur des lanternes, entre deux rigoles d’eau sombre.',
  },
  {
    id: 'village-viking',
    nom: 'Le Village Viking',
    lieu: 'Le village du Nord, au bord du fjord enneigé',
    fichier: 'plateau-village-viking-4k-v4.jpg',
    resume: 'Un village viking sous la neige, vu strictement d’en haut à 90°, en plan orthographique à vol d’oiseau : au centre, une vaste place ronde de dalles givrées, nue pour accueillir les cartes, autour d’un drakkar gravé dans la pierre que cernent des entrelacs et huit boucliers. De chaque côté, les toits de chaume enneigés de deux maisons longues, leurs tonneaux, leurs bûches, leurs enclumes et quatre braseros rougeoyants ; tout au bord, deux bras de fjord charrient leurs glaçons.',
  },
  // Un second terrain nordique : la table de la Valkyrie, au 3e étage de la Tour
  // du Fjord. Les autres decks de Neige gardent le Village Viking.
  {
    id: 'champ-de-bataille-viking',
    nom: 'Le Champ de bataille viking',
    lieu: 'Au nord du fjord, la lice des clans sous le ciel de cendre',
    fichier: 'plateau-champ-de-bataille-viking-4k-v3.jpg',
    resume: 'Une lice viking au matin, vue de dessus à 90°, une fois la bataille finie : au milieu, un Valknut — trois triangles entrelacés — d’argent terni, serti dans un disque de granit cerclé d’entrelacs et de huit ombons de fer. De chaque côté, boucliers fendus, haches croisées, lance, épée, casque, corne, tambour et bannières déchirées, entre deux bandes de hautes herbes couchées par le vent. Des plumes claires et noires flottent doucement, avec quelques particules de feu le long des bords, loin du cœur du champ de bataille. Aucun brasero ni flamme.',
  },
  {
    id: 'ruines-de-tipaza',
    nom: 'Les Ruines de Tipaza',
    lieu: 'Tipasa, la ville romaine au bord de la mer',
    fichier: 'plateau-ruines-de-tipaza-4k-v4.jpg',
    resume: 'Les ruines romaines vues de dessus à 90°, au crépuscule, sur un promontoire battu par la Méditerranée à gauche comme à droite. Au centre, une grande place de dalles calcaires, dégagée pour les cartes, qu’encadre une frise de mosaïque bleue et ocre autour d’un médaillon étoilé. Le long des deux rivages, des colonnes brisées, des chapiteaux, des amphores, des oliviers et quatre braseros allumés.',
  },
  {
    id: 'cour-de-l-empereur',
    nom: 'La Cour de l’Empereur',
    lieu: 'Kyō, une ancienne cour de duel à ciel ouvert',
    fichier: 'plateau-cour-de-l-empereur-4k-v4.jpg',
    resume: 'Une cour japonaise abandonnée, la nuit, vue de dessus : un chrysanthème d’or repose à plat au centre des grandes dalles moussues, riches en fissures. De chaque côté, le gravier ratissé ondule entre les lanternes de pierre, puis viennent les cerisiers en fleur, les pins et un ruisseau à nénuphars ; quelques pétales jonchent le sol. Le centre reste plat et dégagé pour poser les cartes.',
  },
  // Le double de la Cour : les grandes plaines du Nord. Il tient la Tour
  // du Soleil rouge, sort au second tirage des decks de l'Est, ou se choisit
  // dans le profil.
  {
    id: 'plaines-de-yotei',
    nom: 'Les Plaines de Yōtei',
    lieu: 'Ezo, au pied du volcan Yōtei, un soir d’automne',
    fichier: 'plateau-plaines-de-yotei-4k-v1.jpg',
    resume: 'Une clairière de dalles usées, vue de dessus, au milieu des hautes herbes dorées que le vent couche par vagues. Au centre, un sceau gravé à plat montre le volcan, le vent et les herbes ; le reste du sol est dégagé pour les cartes. Sur les bords, un ginkgo d’or, un érable rouge, deux lanternes de pierre allumées, un shamisen, un sabre au fourreau et un chapeau de paille oubliés sur les rochers.',
  },
  // Les deux terrains des Ténèbres : le plateau du désert égyptien, dehors, et
  // la salle du trône du palais, dedans. Le set `balance-des-heures` (doc 16)
  // tient le premier ; le second reçoit le tribunal de la Nécropole, qui juge
  // devant le trône du Pharaon.
  {
    id: 'necropole-des-dalles',
    nom: 'La Nécropole des dalles',
    lieu: 'Le plateau du désert égyptien, au bord du Nil, en fin de jour',
    fichier: 'plateau-necropole-des-dalles-v3.jpg',
    resume: 'Un décor entièrement extérieur, vu de dessus en plein jour, sous un soleil bas et doré : un dallage de calcaire fendu et à demi ensablé et, au centre, le grand cercle de pierre, vide, cerclé de hiéroglyphes, d’ailes déployées et de faucons. Deux pyramides se dressent sur le plateau, vues d’en haut, dans les angles de gauche, près de deux rangées de vases canopes, d’un obélisque couché et de blocs tombés. Le Nil turquoise longe tout le bord droit du cadre, derrière une rive de roseaux, de papyrus et de palmiers ; quelques stèles brisées marquent la berge.',
  },
  {
    id: 'palais-du-pharaon',
    nom: 'Le Palais du Pharaon',
    lieu: 'Memphis, la cour en ruine du palais',
    fichier: 'plateau-palais-du-pharaon-dark-fantasy-v1.jpg',
    resume: 'Une cour égyptienne en ruine, vue de dessus dans une lumière sombre : un vaste dallage de pierre usée, quatre sphinx monumentaux, des colonnes érodées et des escaliers encadrent le centre dégagé. Deux canaux latéraux et deux braseros animent seuls ce palais abandonné ; les statues, les palmes et l’architecture restent immobiles.',
  },
  {
    id: 'navire-pirate',
    nom: 'Le Navire Pirate',
    lieu: 'En pleine mer, sur le pont supérieur du galion corsaire',
    fichier: 'plateau-navire-pirate-4k-v3.jpg',
    resume: 'Un galion corsaire vu de dessus à 90°, proue vers le haut, qui fend une mer turquoise sombre au crépuscule : l’eau et l’écume filent de chaque côté de la coque. Le grand pont de chêne patiné, aux planches verticales, reste nu et dégagé pour les cartes, avec sa rose des vents de bronze incrustée à plat au centre. Le long des deux bastingages, six canons pointés vers le large et six fanaux de laiton allumés ; dans les angles, un coffre au trésor débordant de pièces d’or, une carte marine avec longue-vue, boussole et sabre d’abordage, des tonneaux et des cordages lovés.',
  },
  // Le terrain de la Tour du Corbeau : la clairière des neuf nuits, dehors,
  // sous la neige noire. Le cercle de pierres reste vide au centre — c'est
  // là que les cartes se posent —, et les corbeaux attendent aux branches.
  {
    id: 'cercle-des-corbeaux',
    nom: 'Le Cercle des corbeaux',
    lieu: 'La clairière des neuf nuits, au-dessus du village du fjord',
    fichier: 'plateau-cercle-des-corbeaux-4k-v3.jpg',
    resume: 'Une clairière enneigée sous la lune, vue de dessus à 90° : au centre, un grand disque d’ardoise où une tête de corbeau veille dans une couronne de plumes, entre des entrelacs nordiques et huit pierres de lune qui s’éveillent tour à tour. De chaque côté : pierres levées, bouleaux nus, souches, lanterne brisée, corde lovée, brasero éteint et plumes noires, entre deux ruisseaux à demi gelés. Parfois, l’ombre d’un corbeau traverse la neige.',
  },
  // Le terrain de la Tour du Sablier renversé : l'intérieur du grand sablier
  // retourné, vu de dessus. Ses sept étages s'y battent tous — la tour est
  // elle-même le plateau, comme la clairière l'est pour la Tour du Corbeau.
  // Le dallage d'ardoise reste nu au centre, et deux rivières de sable d'or
  // remontent le long des bords.
  {
    id: 'sablier-renverse',
    nom: 'Le Sablier renversé',
    lieu: 'Les Tours de Bab El, la chambre de verre de la tour terminale',
    fichier: 'plateau-sablier-renverse-4k-v3.jpg',
    resume: 'L’intérieur du grand sablier retourné, vu de dessus à 90° : un dallage d’ardoise fendue et, au centre, un sablier de laiton gravé dans une bague où sont sertis six cabochons — crème, ambre, rouge, turquoise, glace et violet. Sur les côtés, des engrenages, des colonnes brisées, des éclats de verre et des lampes à huile ; tout au bord, deux rivières de sable d’or remontent leur lit. Le milieu du plateau reste vide : c’est là que les cartes se posent.',
  },
  // Le second visage de la Tour Oubliée : la Fosse, le fond du puits sous la
  // tour, vu de dessus. Le cimetière (`cimetiere-des-noms-effaces`) est la
  // table attitrée du set ; la Fosse s'ouvre au second tirage, quand la partie
  // autorise les variantes — on descend sous les tombes. Le dallage circulaire
  // reste nu au centre, cerclé de ses anneaux de fer ; la chaîne rouillée, la
  // cloche fêlée et la tache d'encre sont peintes aux bords. La brume violette
  // monte des deux coins bas.
  {
    id: 'fosse-de-l-oubliee',
    nom: 'La Fosse de l’Oubliée',
    lieu: 'Sous la Tour Oubliée, le fond du puits comblé de dalles',
    fichier: 'plateau-fosse-de-l-oubliee-4k-v3.jpg',
    resume: 'Le fond d’un puits de pierre noire, vu de dessus : au milieu des dalles humides, un sceau de fer et de basalte, sa chaîne et ses huit cristaux violets, et un œil de pierre qui dort — parfois il s’entrouvre. Aux bords : colonnes brisées, cloche fêlée, cage rouillée, parchemins vierges, encre renversée, trois bougies à flamme violette, et deux canaux d’eau noire où rampe la brume. Le centre reste nu pour les cartes.',
  },
  // Le terrain de la Tour Oubliée : le cimetière où la tour a été effacée du
  // registre. Ses six étages s'y battent — le cercle de terre battue au milieu
  // des tombes, sous la lune, comme le Cercle des corbeaux pour la Tour du
  // Corbeau et la chambre de verre pour le Sablier.
  {
    id: 'cimetiere-des-noms-effaces',
    nom: 'Le Cimetière des noms effacés',
    lieu: 'Autour de la Tour Oubliée, le cimetière des morts sans registre',
    fichier: 'plateau-cimetiere-des-noms-effaces-4k-v3.jpg',
    resume: 'Un cimetière de nuit, vu de dessus à 90° : au milieu de la terre battue, un sceau de calcaire où un croissant de lune enserre une pierre nue, qui s’éclaire et s’éteint. De chaque côté : tombes blanchies à coupole, stèles sans inscription, murets de pierres sèches, cyprès noirs, grille de fer rouillée, palmes sèches et lampes à huile. La brume violette coule dans deux fossés et des feux follets errent entre les tombes. Le centre reste vide pour les cartes.',
  },
  {
    id: 'cour-du-fleau',
    nom: 'La Cour du Fléau',
    lieu: 'La cité de la lune noire, dans la forteresse du Fléau',
    fichier: 'plateau-cour-du-fleau-4k-v3.jpg',
    resume: 'Une cour de basalte noir vue du dessus, dallage dégagé au centre pour les cartes : une éclipse cerclée de rouge y bat dans une couronne d’épines de fer sertie de grenats. De chaque côté, colonnes brisées, bannières rouge sombre, marches du trône, braseros, épées rompues, chaînes et ronces noires, entre deux tranchées de lave.',
  },
  // Les doubles merveilleux : atteints par le second tirage
  // (`RPG_PLATEAUX_VARIANTES_FANTAISISTES`), jamais par un deck directement.
  {
    id: 'desert-de-verre',
    nom: 'Le Désert de Verre',
    lieu: 'Au-delà de l’Erg, là où la foudre a fondu le sable',
    fichier: 'plateau-desert-de-verre-4k-v3.jpg',
    resume: 'Une dalle de verre sombre née de la foudre ; la rose aux éclairs gravée au centre, puis les cristaux, les colonnes tombées et les fulgurites, entre deux coulées de verre en fusion.',
  },
  {
    id: 'abysses-phosphorescentes',
    nom: 'Les Abysses Phosphorescentes',
    lieu: 'Sous la mer de Tipasa, la faille luminescente',
    fichier: 'plateau-abysses-phosphorescentes-4k-v3.jpg',
    resume: 'Le parvis d’un temple englouti ; le sceau du Léviathan au centre, puis les colonnes tombées, une tête de statue, les coraux et les anémones qui luisent au bord de deux fosses.',
  },
  {
    id: 'iles-celestes',
    nom: 'Les Îles Célestes',
    lieu: 'Au-dessus du fjord, les glaces flottantes du ciel',
    fichier: 'plateau-iles-celestes-4k-v3.jpg',
    resume: 'Un lac gelé au sommet d’une île flottante ; l’arbre-monde taillé dans la glace sous l’aurore, puis les sapins, les pierres levées et les proues échouées au bord du vide.',
  },
  // Un plateau par Tour du Monde sauvage, commun à ses trois étages.
  {
    id: 'sylve-des-anciens',
    nom: 'La Sylve des Anciens',
    lieu: 'Au cœur du Monde sauvage, dans la clairière des racines anciennes',
    fichier: 'plateau-sylve-des-anciens-4k-v2.jpg',
    resume: 'Une clairière de dalles sombres, vue de dessus, au cœur de la forêt première. Au centre, un arbre de bronze déploie ses branches et ses racines dans un cercle tressé de huit jades : la sève y monte et réveille les champignons et les pierres levées. De chaque côté, chênes, fougères et rochers moussus bordent deux ruisseaux, où errent les lucioles. Le centre reste nu pour les cartes.',
  },
  {
    id: 'predateurs-de-la-canopee',
    nom: 'Les Prédateurs de la Canopée',
    lieu: 'Au-delà de la Sylve, sous les frondaisons de la piste rouge',
    fichier: 'plateau-predateurs-de-la-canopee-4k-v2.jpg',
    resume: 'Le terrain de chasse des carnivores, vu de dessus, entre deux coulées de lave. Au centre, un tyran de basalte dans un cercle de huit crocs : quand son œil s’ouvre, il rugit et le sol ondule. De chaque côté, un squelette géant, un nid, des feuilles pourpres et des regards qui guettent dans les fourrés. Le centre reste nu pour les cartes.',
  },
  {
    id: 'colosses-du-sous-bois',
    nom: 'Les Colosses du Sous-Bois',
    lieu: 'Aux eaux intérieures, sur le gué des grands troupeaux',
    fichier: 'plateau-colosses-du-sous-bois-4k-v2.jpg',
    resume: 'Le gué des grands troupeaux, vu de dessus, entre deux bras de fleuve. Au centre, un fossile en spirale dans un cercle de huit ambres. De chaque côté, des empreintes remplies d’eau, des ossements et des roseaux : l’ombre d’un colosse traverse la table, et chacun de ses pas ride l’eau. Le centre reste nu pour les cartes.',
  },
];

/** Le terrain rendu quand aucun deck ne parle : la table d'origine de Bab El. */
export const RPG_PLATEAU_DE_REPLI = 'table-des-heures';

/**
 * Le terrain qu'un deck impose. Clés : les identifiants des decks du catalogue
 * (`rpgCards.js`) et les clés des decks de campagne (`rpgStoryTours.js`).
 */
export const RPG_PLATEAUX_PAR_DECK = {
  // La Tour des Souverains se joue dans la galaxie, sans choix de profil, sauf
  // son troisième étage : le Souverain de l'Éclipse totale reçoit à la Cour du
  // Fléau, autour de son éclipse cerclée de rouge.
  'souverains-braises': 'galaxie-des-heures',
  'souverains-tempetes': 'galaxie-des-heures',
  'souverains-eclipses': 'cour-du-fleau',
  'souverains-conquetes': 'galaxie-des-heures',
  'souverains-jugements': 'galaxie-des-heures',
  'souverains-couronne': 'galaxie-des-heures',
  // Catalogue — chaque deck se bat chez lui.
  'veilleurs-du-desert': 'erg-du-sahara',
  // La Cour des Djinns garde la table d'origine.
  'cour-des-djinns': 'table-des-heures',
  'sentiers-de-cendre': 'necropole-des-dalles', // identifiant historique, deck Vampire
  'maree-des-abysses': 'ruines-de-tipaza',
  // Le Nord : le Serment des Neuf Hivers se bat sur la place du village viking.
  'serment-des-neuf-hivers': 'village-viking',
  // L'Est : le Serment du Soleil rouge reçoit dans la cour de l'Empereur,
  // une ancienne cour japonaise à ciel ouvert, au sol de pierre et de gravier.
  'serment-du-soleil-rouge': 'cour-de-l-empereur',
  // Les Ténèbres ont désormais leurs deux terrains : le dehors du set
  // `balance-des-heures` (la Nécropole des dalles, le plateau du désert) et le
  // dedans du palais (Le Palais du Pharaon), où siège le tribunal de la
  // Nécropole — le jugement se rend devant le trône.
  'balance-des-heures': 'necropole-des-dalles',
  // Les Lettres de Marque embarquent sur leur propre navire pirate : le pont
  // du galion corsaire vu de dessus, en duel libre comme en mode sans terrains.
  'lettres-de-marque': 'navire-pirate',
  'essai-mana-lettres-de-marque': 'navire-pirate',
  // Essai mana : les huit archétypes bicolores ont chacun un décor cohérent.
  'essai-mana-sable': 'erg-du-sahara',
  'essai-mana-sources': 'ruines-de-tipaza',
  'essai-mana-sable-braise': 'table-des-heures',
  'essai-mana-trois-couleurs': 'cour-de-l-empereur', // alias sauvegardé, Samouraïs neige/braise
  'essai-mana-tenebres': 'necropole-des-dalles',
  'essai-mana-vikings': 'village-viking',
  'essai-mana-vampires': 'necropole-des-dalles',
  // Campagne (clés de `RPG_STORY_DECKS`) : la Souffleuse tient la piste de
  // caravane du deck hybride dont elle vient ; le Grand Horloger, lui, reçoit
  // dans la salle haute de la Chambre, sur la table d'origine. La Tour du
  // Fjord se bat au village viking, sauf la Valkyrie (étage 3), sur la lice.
  'souffleuse-de-verre': 'caravane-de-gourara',
  'grand-horloger': 'table-des-heures',
  // Les Tours, étage par étage (rpgDeckRecipes.js `rampeEtage`) : chaque
  // paquet d'étage se bat sur le terrain de sa Tour.
  'guetteur-de-palier': 'erg-du-sahara',
  'scribe-de-la-liste': 'erg-du-sahara',
  'puisatier-des-cendres': 'caravane-de-gourara',
  // Les quatre adversaires du Souk partagent la place des étals.
  'marchand-de-sable': 'place-du-souk',
  'gardienne-des-ksour': 'place-du-souk',
  'djinn-du-tournant': 'place-du-souk',
  'reine-des-etals': 'place-du-souk',
  'veille-des-ergs': 'erg-du-sahara',
  'ifrit-des-sables': 'caravane-de-gourara',
  'horloger-du-zenith': 'table-des-heures',
  'pecheur-de-perles': 'ruines-de-tipaza',
  'nageuse-des-puits': 'ruines-de-tipaza',
  'sonneur-d-ecume': 'ruines-de-tipaza',
  'devoreur-de-l-abime': 'ruines-de-tipaza',
  'equipage-des-galiotes': 'navire-pirate',
  'marche-des-ranscons': 'navire-pirate',
  'flotte-du-rais': 'navire-pirate',
  'amiral-des-deux-mers': 'navire-pirate',
  'valkyrie-du-fjord': 'champ-de-bataille-viking',
  'peseuse-des-ames': 'necropole-des-dalles',
  'gardes-du-fjord': 'village-viking',
  'meute-des-neiges': 'village-viking',
  'maitre-des-neuf-hivers': 'village-viking',
  // La Tour du Soleil rouge : trois étages dans les Plaines de Yōtei, puis le
  // Daimyō reçoit au sommet dans la Cour de l'Empereur, table du deck
  // « Serment du Soleil rouge » en duel libre.
  'gardes-du-soleil': 'plaines-de-yotei',
  'lames-du-soleil': 'plaines-de-yotei',
  'kenshi-du-torii': 'plaines-de-yotei',
  'maitre-du-soleil-rouge': 'cour-de-l-empereur',
  // Un plateau dédié par Tour du Monde sauvage, partagé par ses trois étages.
  'sylve-eclaireuse': 'sylve-des-anciens',
  'sylve-gardiennes': 'sylve-des-anciens',
  'sylve-ancien': 'sylve-des-anciens',
  'canopee-meute': 'predateurs-de-la-canopee',
  'canopee-chasse': 'predateurs-de-la-canopee',
  'canopee-tyran': 'predateurs-de-la-canopee',
  'sous-bois-troupeau': 'colosses-du-sous-bois',
  'sous-bois-rempart': 'colosses-du-sous-bois',
  'sous-bois-roi': 'colosses-du-sous-bois',
  'marees-recifs': 'abysses-phosphorescentes',
  'marees-sanctuaire': 'abysses-phosphorescentes',
  'marees-leviathan': 'abysses-phosphorescentes',
  // La Tour de la Nécropole : les trois premières cryptes s'ouvrent sur les
  // dalles du Nil, en plein jour ; le tribunal du sommet siège dans la salle du
  // trône du Pharaon, le seuil où se rend la sentence.
  'momies-de-la-necropole': 'necropole-des-dalles',
  'chacals-du-seuil': 'necropole-des-dalles',
  'juges-de-la-necropole': 'palais-du-pharaon',
  // La Tour du Corbeau : ses quatre étages se battent au Cercle des
  // corbeaux, la clairière de la neige noire. Le Maître des corbeaux y reçoit
  // comme chez lui — c'est son cercle.
  'corbeaux-du-givre': 'cercle-des-corbeaux',
  'serment-des-neuf-nuits': 'cercle-des-corbeaux',
  'veille-du-corbeau': 'cercle-des-corbeaux',
  'maitre-des-corbeaux': 'cercle-des-corbeaux',
  // La Tour du Sablier renversé : la tour terminale est **elle-même** le
  // plateau. Ses sept étages se battent tous dans le grand sablier retourné,
  // la chambre de verre où les maîtres reviennent à leur sommet — les sept
  // identités de la montée restent, mais la table ne change plus de camp :
  // on est chez le Sablier du premier au dernier palier.
  'veilleurs-absolus': 'sablier-renverse',
  'flamme-absolue': 'sablier-renverse',
  'maree-absolue': 'sablier-renverse',
  'hiver-absolu': 'sablier-renverse',
  'jugement-absolu': 'sablier-renverse',
  'course-absolue': 'sablier-renverse',
  'le-sablier': 'sablier-renverse',
  // La Tour Oubliée : ses six paquets se battent tous au Cimetière des noms
  // effacés, la nécropole de plein air dressée autour de la tour. Comme pour le
  // Sablier renversé, la table ne change plus de camp : on est chez l'Oubliée du
  // premier au dernier palier. La Fosse de l'Oubliée — le fond du puits — reste
  // le second visage de la tour, ouvert par le tirage fantaisiste.
  'horde-des-fosses': 'cimetiere-des-noms-effaces',
  'cour-de-sang': 'cimetiere-des-noms-effaces',
  'cauchemars-du-gourara': 'cimetiere-des-noms-effaces',
  'cauchemars-du-registre': 'cimetiere-des-noms-effaces',
  'bestiaire-oublie': 'cimetiere-des-noms-effaces',
  'le-roi-sans-nom': 'cimetiere-des-noms-effaces',
};

/** Le terrain d'une couleur de deck sans identité connue. */
export const RPG_PLATEAUX_PAR_COULEUR = {
  sable: 'erg-du-sahara',
  braise: 'table-des-heures',
  eau: 'ruines-de-tipaza',
  neige: 'village-viking',
  // Les Ténèbres ont leur terrain : la Nécropole des dalles, le set égyptien
  // du catalogue. Le Palais du Pharaon restent au deck qui les revendique
  // (le tribunal de la Nécropole), pas à la couleur.
  tenebres: 'necropole-des-dalles',
  hybride: 'caravane-de-gourara',
};

/**
 * Le double merveilleux d'un terrain classique, par identifiant de plateau.
 * L'Erg s'effile en Désert de Verre, les Ruines sombrent en Abysses
 * Phosphorescentes, le Village Viking s'allège en Îles Célestes, la Cour de
 * l'Empereur s'ouvre sur les Plaines de Yōtei. La piste caravanière
 * et la Table des Heures — la table d'origine, depuis le retrait des Cavernes
 * de Cristal — restent uniques.
 */
export const RPG_PLATEAUX_VARIANTES_FANTAISISTES = {
  'erg-du-sahara': 'desert-de-verre',
  'ruines-de-tipaza': 'abysses-phosphorescentes',
  'village-viking': 'iles-celestes',
  // La Cour de l'Empereur s'ouvre sur les grandes plaines du Nord.
  'cour-de-l-empereur': 'plaines-de-yotei',
  // La Tour Oubliée a deux visages : le cimetière où son nom a été effacé — sa
  // table attitrée —, et le fond du puits sous la tour. Le second tirage peut
  // faire descendre les duellistes dans la Fosse.
  'cimetiere-des-noms-effaces': 'fosse-de-l-oubliee',
};

/** Les paquets dont le terrain est fixe : jamais de tirage vers le double merveilleux. */
const RPG_DECKS_SANS_VARIANTE = new Set([
  // Le sommet de la Tour du Soleil rouge : toujours la Cour, jamais Yōtei.
  'maitre-du-soleil-rouge',
]);

function varianteTirableDe(deck, plateau) {
  const identifiant = typeof deck === 'string' ? deck : deck?.id;
  return RPG_DECKS_SANS_VARIANTE.has(identifiant) ? null : varianteFantaisisteDe(plateau);
}

/** Le motif d'une moitié de table imposée par la carte de profil. */
export const RPG_PLATEAU_MOTIF_CHOIX = 'choix-du-joueur';

/** Le plateau par son identifiant, ou null. */
export function plateauParId(id) {
  if (typeof id !== 'string') return null;
  return RPG_PLATEAUX.find((plateau) => plateau.id === id) ?? null;
}

/**
 * Une seule révision de cache pour les vignettes du choix de plateau.
 *
 * Les fonds de table font de 740 Ko à 4 Mo en 3840×2560 : douze d'un coup dans
 * le bandeau de la carte de profil, c'est plus lourd que la partie qu'ils
 * annoncent. Chacun a donc sa **vignette** — 320×200 découpés au centre du fond,
 * là où la table pose les cartes — générée par `tools/make-profil-vignettes.mjs`
 * et servie depuis `public/profil/plateaux/`. Le fond pleine taille, lui, reste
 * celui de la table : la vignette ne remplace rien.
 */
export const PLATEAU_VIGNETTE_REVISION = 'profil-plateaux-25';

/** Le côté long de la vignette d'un plateau, en pixels — 3:2 comme les fonds,
 * pour une tuile de 104 px CSS nette à 2×. */
export const PLATEAU_VIGNETTE_LARGEUR = 336;

/** Le chemin relatif (dans `public/`) de la vignette d'un plateau. */
export function vignettePlateauRelative(plateauOuId) {
  const plateau = typeof plateauOuId === 'string' ? plateauParId(plateauOuId) : plateauOuId;
  return plateau?.id ? `profil/plateaux/${plateau.id}.webp` : null;
}

/**
 * L'URL servie de la vignette d'un plateau, `baseUrl` étant celui du build
 * (`import.meta.env.BASE_URL`).
 */
export function vignettePlateau(plateauOuId, baseUrl = '/') {
  const relative = vignettePlateauRelative(plateauOuId);
  const id = typeof plateauOuId === 'string' ? plateauOuId : plateauOuId?.id;
  const revision = id === 'palais-du-pharaon' ? 'pharaon-dark-fantasy-v1'
    : id === 'necropole-des-dalles' ? 'nil-cote-v3'
    : id === 'galaxie-des-heures' ? 'galaxie-puits-v3' : PLATEAU_VIGNETTE_REVISION;
  return relative ? `${baseUrl}${relative}?v=${revision}` : null;
}

/** Le plateau rendu quand aucun deck ne parle — toujours un plateau du catalogue. */
export function plateauDeRepli() {
  return plateauParId(RPG_PLATEAU_DE_REPLI) ?? RPG_PLATEAUX[0];
}

/**
 * Le double merveilleux d'un plateau — son identifiant ou le plateau lui-même
 * —, ou `null` quand il n'en a pas (piste caravanière, Table des Heures,
 * variantes elles-mêmes, inconnu).
 */
export function varianteFantaisisteDe(plateau) {
  const identifiant = typeof plateau === 'string' ? plateau : plateau?.id;
  return plateauParId(RPG_PLATEAUX_VARIANTES_FANTAISISTES[identifiant] ?? null);
}

function cartesDeDeck(deck) {
  if (Array.isArray(deck)) return deck;
  return Array.isArray(deck?.cardIds) ? deck.cardIds : null;
}

/**
 * La couleur dominante d'un paquet : la couleur la plus présente parmi ses
 * cartes, `hybride` quand deux couleurs sont à égalité en tête, `null` quand
 * le paquet ne dit rien (vide, cartes inconnues, incolores).
 */
export function couleurDominanteDeck(deck) {
  const comptes = new Map();
  for (const carteId of cartesDeDeck(deck) ?? []) {
    for (const couleur of cardColors(carteId)) {
      comptes.set(couleur, (comptes.get(couleur) ?? 0) + 1);
    }
  }
  // Un deck déclaré sans liste (identifiant seul, `element`/`elements`) : on
  // lit sa couleur d'état civil plutôt que de rendre les mains vides.
  if (!comptes.size && !Array.isArray(deck) && deck && typeof deck === 'object') {
    for (const couleur of cardColors({ element: deck.element, colors: deck.elements })) {
      comptes.set(couleur, 1);
    }
  }
  if (!comptes.size) return null;
  const maximum = Math.max(...comptes.values());
  const enTete = [...comptes].filter(([, compte]) => compte === maximum).map(([couleur]) => couleur);
  return enTete.length > 1 ? 'hybride' : enTete[0];
}

/**
 * Le terrain qu'un deck impose, et pourquoi.
 *
 * `deck` accepte l'identifiant d'un deck connu, un deck du catalogue
 * (`{ id, cardIds }`) ou un paquet brut (tableau d'identifiants de cartes).
 * `motif` dit d'où vient la réponse : `deck` (correspondance explicite),
 * `couleur` (couleur dominante du paquet) ou `repli` (rien de lisible).
 */
function estPaquetCorsaire(deck) {
  const cartes = cartesDeDeck(deck);
  if (!cartes?.length) return false;
  let connues = 0;
  let corsaires = 0;
  for (const carteId of cartes) {
    const carte = cardById(carteId);
    if (!carte || carte.kind === 'terrain') continue;
    connues += 1;
    if (carte.set === 'lettres-de-marque') corsaires += 1;
  }
  return connues > 0 && corsaires >= Math.max(3, Math.ceil(connues / 2));
}

export function plateauDeDeck(deck) {
  const identifiant = typeof deck === 'string' ? deck : deck?.id;
  const attitre = plateauParId(RPG_PLATEAUX_PAR_DECK[identifiant] ?? null);
  if (attitre) return { plateau: attitre, motif: 'deck' };
  if (estPaquetCorsaire(deck)) {
    const navire = plateauParId('navire-pirate');
    if (navire) return { plateau: navire, motif: 'deck' };
  }
  const parCouleur = plateauParId(RPG_PLATEAUX_PAR_COULEUR[couleurDominanteDeck(deck)] ?? null);
  if (parCouleur) return { plateau: parCouleur, motif: 'couleur' };
  return { plateau: plateauDeRepli(), motif: 'repli' };
}

function borneDeTirage(rng) {
  const tirage = typeof rng === 'function' ? Number(rng()) : Math.random();
  return Number.isFinite(tirage) ? Math.min(Math.max(tirage, 0), 0.999999) : 0;
}

/**
 * Le plateau d'une nouvelle partie : **le deck de l'un des deux duellistes**
 * impose son terrain, et le sable désigne lequel.
 *
 * `deckJoueur` et `deckAdverse` acceptent ce que `plateauDeDeck` accepte —
 * identifiant de deck, deck du catalogue ou paquet brut. `campImpose` peut
 * fixer le camp qui impose le terrain (`'joueur'` ou `'adversaire'`) ; s'il est
 * défini, aucun autre camp ne remplace son plateau de repli. Sans cette option,
 * le tirage choisit un camp au hasard et l'autre peut prendre le relais si son
 * deck n'a aucun terrain lisible.
 *
 * Quand `variantesFantaisistes` est vrai, un second tirage peut échanger le
 * terrain imposé contre son double merveilleux (`variante` vaut alors `true`,
 * sinon `false`) ; il n'est consommé que si le terrain en a un, et une valeur
 * hors bornes garde le classique, sans planter.
 *
 * Rend `{ plateau, camp, motif, variante }` — `camp` : `'joueur'` ou
 * `'adversaire'`, le duelliste dont le deck a imposé le terrain (de quoi
 * l'annoncer en début de partie).
 */
export function tirerPlateauDuDuel({ deckJoueur = null, deckAdverse = null, rng = Math.random, variantesFantaisistes = false, campImpose = null } = {}) {
  const camps = [
    { camp: 'joueur', deck: deckJoueur },
    { camp: 'adversaire', deck: deckAdverse },
  ];
  const campForce = camps.find(({ camp }) => camp === campImpose) ?? null;
  const [premier, second] = campForce
    ? [campForce, camps.find(({ camp }) => camp !== campForce.camp)]
    : borneDeTirage(rng) < 0.5 ? camps : [camps[1], camps[0]];
  let tirage = { ...plateauDeDeck(premier.deck), camp: premier.camp };
  if (tirage.motif === 'repli' && !campForce) {
    const autre = plateauDeDeck(second.deck);
    if (autre.motif !== 'repli') tirage = { ...autre, camp: second.camp };
  }
  if (variantesFantaisistes) {
    const merveilleux = varianteTirableDe(tirage.camp === 'joueur' ? deckJoueur : deckAdverse, tirage.plateau);
    if (merveilleux && borneDeTirage(rng) >= 0.5) {
      return { ...tirage, plateau: merveilleux, variante: true };
    }
  }
  return { ...tirage, variante: false };
}

/**
 * Les plateaux d'une nouvelle partie, **un par camp** : la table découpée en
 * deux moitiés, chacune couverte du terrain du deck qui s'y bat.
 *
 * `deckJoueur` et `deckAdverse` acceptent ce que `plateauDeDeck` accepte —
 * identifiant de deck, deck du catalogue ou paquet brut. Chaque camp parle
 * pour lui-même : un deck illisible retombe sur la Table des Heures **dans sa
 * moitié**, sans rien emprunter à l'autre.
 *
 * Quand `variantesFantaisistes` est vrai, chaque camp tire **son** double
 * merveilleux indépendamment — le joueur d'abord, l'adversaire ensuite, pour
 * que la suite du `rng` du duel reste déterministe. Le tirage d'un camp n'est
 * consommé que si son terrain a un double ; sans l'option, la résolution ne
 * consomme **aucune** valeur du `rng`. Une valeur hors bornes garde le
 * classique, sans planter.
 *
 * Rend `{ joueur, adversaire, principal, decouper }` — `joueur` et
 * `adversaire` sont des résolutions de `plateauDeDeck` augmentées de
 * `variante` ; `principal` est la résolution du joueur, celle qui pilote la
 * musique dédiée et le décor 3D ; `decouper` dit si les deux terrains
 * diffèrent (sinon, la table reste d'un seul tenant).
 */
export function resoudrePlateauxDuDuel({ deckJoueur = null, deckAdverse = null, rng = Math.random, variantesFantaisistes = false, plateauChoisi = null } = {}) {
  const resoudre = (deck) => {
    const resolu = plateauDeDeck(deck);
    if (variantesFantaisistes) {
      const merveilleux = varianteTirableDe(deck, resolu.plateau);
      if (merveilleux && borneDeTirage(rng) >= 0.5) {
        return { ...resolu, plateau: merveilleux, variante: true };
      }
    }
    return { ...resolu, variante: false };
  };
  // Le joueur qui a choisi un terrain reçoit chez lui : sa moitié ne tire rien,
  // pas même son double merveilleux. Un identifiant inconnu rend la main au deck.
  const choisi = plateauParId(plateauChoisi);
  const joueur = choisi
    ? { plateau: choisi, motif: RPG_PLATEAU_MOTIF_CHOIX, variante: false }
    : resoudre(deckJoueur);
  // La galaxie choisie est un décor panoramique : elle remplace aussi le
  // terrain adverse sur ce client, y compris son ancien fond en bois.
  // Résoudre d’abord l’adversaire conserve la consommation du hasard du duel.
  const terrainAdverse = resoudre(deckAdverse);
  const adversaire = choisi?.id === 'galaxie-des-heures' ? { ...joueur } : terrainAdverse;
  return {
    joueur,
    adversaire,
    principal: joueur,
    decouper: joueur.plateau.id !== adversaire.plateau.id,
  };
}
