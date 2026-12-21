/** Les douze listes bicolores du Sablier, communes aux modes classiques et MOBA.
 * Ce module ne dépend pas du catalogue pour éviter un cycle avec rpgCards. */

/** 20 cartes, exactement deux couleurs, deux sites et deux structures économiques adaptés à leur stratégie.
 * Exactement deux armes distinctes par liste, avec une majorité de créatures. Chaque liste contient un dragon de sa couleur principale.
 * Les quotas de rareté restent respectés. Chaque liste garde assez de petites
 * créatures, des effets activés et peu de finisseurs, ainsi que ses matériaux
 * d’Ascension. Les capacités remplacent les anciens sorts. */
export const RPG_DECKS_THEMATIQUES = Object.freeze([
  Object.freeze({
    id: 'sable', name: 'Éclaireurs des pistes', elements: Object.freeze(['sable', 'neige']),
    description: 'Les sept Chevaliers de sel — Tortue, Reptile, Girafe, Chat, Serpent, Dragon et Chien — tiennent le rempart de sable et de glace, soutenus par le Scarabée et les guetteurs des pistes.',
    cardIds: Object.freeze([
      'chevalier-chien-des-salines', 'viking-des-neiges', 'vieille-tortue-des-salines',
      'scarabee-cuirasse-de-sel', 'chevalier-reptile-du-sel', 'guetteur-du-beffroi',
      'mine-des-deniers-givres', 'girafe-cuirasse-de-sel', 'javelot-du-beffroi',
      'lion-des-salines', 'chevalier-chat-cuirasse-de-sel', 'chevalier-serpent-des-salines',
      'chevalier-dragon-des-salines', 'jitte-d-amayas', 'chien-du-guet',
      'caravansarail-des-dinars', 'clairiere-des-neuf-givres', 'echoppe-des-dinars',
      'guetteur-du-beffroi', 'drakkar-a-tete-de-dragon',
    ]),
  }),
  Object.freeze({
    id: 'sources', name: 'Gardiennes des citernes', elements: Object.freeze(['neige', 'eau']),
    description: 'Citernes et soins tiennent les voies ; le Loup brise les armes et l’Ours du tonnerre porte le Marteau.',
    cardIds: Object.freeze([
      'viking-des-neiges', 'viking-des-neiges', 'loup-des-neiges',
      'loup-des-neiges', 'veilleuse-des-citernes', 'veilleur-des-citernes',
      'mine-des-deniers-givres', 'tour-des-flots', 'dragon-du-givre',
      'marteau-du-tonnerre', 'baton-des-citernes', 'observatoire-des-marees',
      'mine-du-roi-sous-la-glace', 'comptoir-des-marees', 'veilleur-des-citernes',
      'scalde-des-runes', 'ours-du-tonnerre', 'loup-briseur-de-banquise',
      'guerrier-au-bouclier-rond', 'volva-soigneuse',
    ]),
  }),
  Object.freeze({
    id: 'sahir', name: 'Meute des braises', elements: Object.freeze(['sable', 'braise']),
    description: 'Les Djinns rapides mènent la charge ; le Scarabée protège le front tandis que les matériaux du Colosse du Verre Ardent attendent dans la réserve.',
    cardIds: Object.freeze([
      'ashigaru-des-braises', 'ashigaru-des-braises', 'ghul-des-cendres',
      'djinn-de-la-premiere-etincelle', 'djinn-de-foudre', 'echoppe-des-dinars',
      'atelier-des-deniers-ardents', 'djinn-de-la-flamme-mourante', 'dragon-des-sables',
      'javelot-du-beffroi', 'scarabee-cuirasse-de-sel', 'lame-des-ergs',
      'orc-des-cendres', 'chasseuse-de-braise', 'gardienne-des-portes-de-sable',
      'forge-des-monnaies-ardentes', 'tombeau-des-soleils', 'djinn-des-ailes-de-cendre',
      'sahir-des-braises', 'susanoo',
    ]),
  }),
  Object.freeze({
    id: 'lionne', name: 'Forge des samouraïs', elements: Object.freeze(['neige', 'braise']),
    description: 'Samouraïs, Harakiri et équipement : Rōnin et Onna-musha permettent aussi l’Ascension du Dragon Rouge depuis la réserve.',
    cardIds: Object.freeze([
      'ashigaru-des-braises', 'ashigaru-des-braises', 'viking-des-neiges',
      'hatamoto-des-cendres', 'hatamoto-des-cendres', 'guerrier-au-bouclier-rond',
      'ronin-du-soleil-rouge', 'kenshi-de-la-forge', 'samourai-du-torii',
      'mine-des-deniers-givres', 'dragon-du-givre', 'hache-de-la-banquise',
      'armure-de-cendres', 'atelier-des-deniers-ardents', 'chasseuse-de-braise',
      'sanctuaire-du-phoenix', 'citadelle-du-dernier-hiver', 'onna-musha-des-cendres',
      'drakkar-a-tete-de-dragon', 'oni-de-la-fournaise',
    ]),
  }),
  Object.freeze({
    id: 'papyrus', name: 'Pesée des tombes', elements: Object.freeze(['neige', 'tenebres']),
    description: 'Morts utiles, Tribut et pioche : convertir les petites pertes en Shabtis, protéger les survivants et peser les voies.',
    cardIds: Object.freeze([
      'viking-des-neiges', 'viking-des-neiges', 'scarabee-du-natron',
      'scarabee-du-natron', 'mine-des-deniers-givres', 'momie-de-lin',
      'veuve-des-urnes', 'corbeau-de-givre', 'guetteur-corbeau',
      'dragon-du-givre', 'maitre-des-hieroglyphes', 'khopesh-d-or',
      'lance-de-la-lune-givree', 'necropole-des-noms-perdus', 'clairiere-des-neuf-givres',
      'tribut-des-cryptes', 'chacal-du-seuil', 'pretre-de-la-bouche',
      'lecteur-du-dernier-nom', 'ouvrier-du-natron',
    ]),
  }),
  Object.freeze({
    id: 'vikings', name: 'Drakkars des fjords', elements: Object.freeze(['neige', 'eau']),
    description: 'Compagnie viking et Furie : Guerrier et Gardien ouvrent l’Ascension de la Valkyrie ; Berserk et Jarl préparent celle du Dernier Rempart.',
    cardIds: Object.freeze([
      'viking-des-neiges', 'viking-des-neiges', 'eirik-du-premier-serment',
      'gardien-viking-du-fjord', 'berserk-des-trois-hivers', 'guerrier-au-bouclier-rond',
      'valkyrie-au-corbeau', 'mine-des-deniers-givres', 'pilote-de-la-carreira',
      'pilote-de-la-carreira', 'jarl-au-marteau-de-guerre', 'drakkar-a-tete-de-dragon',
      'hache-de-la-banquise', 'baton-des-citernes', 'comptoir-des-marees',
      'dragon-du-givre', 'abysses-des-sirens', 'epave-des-tributs-engloutis',
      'harponneur-des-digues', 'vigie-des-glaces',
    ]),
  }),
  Object.freeze({
    id: 'vampires', name: 'Cour du croissant noir', elements: Object.freeze(['sable', 'tenebres']),
    description: 'Résonance vampire et Vol de vie : protéger le Général, infiltrer les voies et renforcer les Vampires avec l’Archonte.',
    cardIds: Object.freeze([
      'garde-du-voile', 'porteur-de-la-plume', 'porteur-de-la-plume',
      'danseuse-des-ombres-de-dune', 'eclipse-silencieuse', 'sentinelle-des-sables',
      'general-du-croissant-noir', 'gardienne-du-croissant', 'tribut-des-cryptes',
      'archonte-du-sablier-noir', 'dragon-des-sables', 'sabre-du-croissant-noir',
      'echoppe-des-dinars', 'puits-de-la-lune-noire', 'temple-des-dunes-sans-fin',
      'khopesh-d-or', 'chacal-du-seuil', 'pretre-de-la-bouche',
      'guetteur-du-beffroi', 'garde-du-voile',
    ]),
  }),
  Object.freeze({
    id: 'corsaires', name: 'Flotte de l’abordage', elements: Object.freeze(['sable', 'eau']),
    description: 'Abordage et Butin : Raïs et le Hollandais volant invoquent l’Amiral des abysses depuis la réserve ; le Cotre permet aussi l’Ascension du Serpent.',
    cardIds: Object.freeze([
      'mousse-des-galiotes', 'mousse-des-galiotes', 'pilote-de-la-carreira',
      'pilote-de-la-carreira', 'negociant-des-ranscons', 'rais-de-la-galiote',
      'cotre-de-course', 'guetteuse-des-marees', 'guetteuse-des-marees',
      'la-vengeance-de-la-reine-anne', 'la-barbe-rousse', 'comptoir-des-marees',
      'grappin-d-abordage', 'arbalete-de-precision', 'echoppe-des-dinars',
      'dragon-des-sables', 'source-de-bimini', 'le-tresor-de-lima',
      'le-chasseur-d-ocracoke', 'bakunawa',
    ]),
  }),
  Object.freeze({
    id: 'ascension-eclipse', name: 'Rite de l’Éclipse', elements: Object.freeze(['sable', 'tenebres']),
    boxArt: 'scorpion-de-l-eclipse',
    description: 'Ascension du Scorpion : Scorpion du seuil, Uræus du seuil et Momie de lin. Le Chacal garde les voies tandis que le Hibou archer harcèle le front adverse et que le Convoi prépare les matériaux.',
    cardIds: Object.freeze([
      'scorpion-du-seuil', 'scorpion-du-seuil', 'ureus-du-seuil',
      'ureus-du-seuil', 'momie-de-lin', 'momie-de-lin',
      'convoi-des-dunes', 'hibou-archer-des-ramures', 'chacal-de-la-garde-d-amayas',
      'guetteur-corbeau', 'dragon-des-sables', 'celle-qui-pese',
      'echoppe-des-dinars', 'tribut-des-cryptes', 'tombeau-des-soleils',
      'necropole-des-noms-perdus', 'jitte-d-amayas', 'arbalete-de-precision',
      'faussoyeur-des-dunes', 'pretre-de-la-bouche',
    ]),
  }),
  Object.freeze({
    id: 'ascension-verre', name: 'Forge du Verre Ardent', elements: Object.freeze(['braise', 'sable']),
    boxArt: 'colosse-du-verre-ardent',
    description: 'Ascension du Colosse : Djinn de la première étincelle, Djinn de la flamme mourante et Dune marchante. Le Minotaure garde le front tandis que le Faucon cuirassé de sel surveille les airs.',
    cardIds: Object.freeze([
      'djinn-de-la-premiere-etincelle', 'djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante',
      'djinn-de-la-flamme-mourante', 'dune-marchante', 'dune-marchante',
      'gardien-de-la-porte-ardente', 'minotaure-du-tonnerre', 'sahir-des-braises',
      'tarek', 'dragon-du-brasier', 'faucon-cuirasse-de-sel',
      'atelier-des-deniers-ardents', 'echoppe-des-dinars', 'forge-des-rois-cendres',
      'temple-des-dunes-sans-fin', 'sabre-maudit', 'braise-et-sable',
      'cavalier-amazigh-du-desert', 'djinn-des-ailes-de-cendre',
    ]),
  }),
  Object.freeze({
    id: 'ascension-dragon', name: 'Éveil du Dragon Rouge', elements: Object.freeze(['braise', 'sable']),
    boxArt: 'samourai-du-dragon-rouge',
    description: 'Ascension du Dragon : Rōnin du Soleil rouge et Onna-musha des cendres. Le Convoi prépare les matériaux tandis que la Lionne des pistes royales renforce le front.',
    cardIds: Object.freeze([
      'ronin-du-soleil-rouge', 'ronin-du-soleil-rouge', 'onna-musha-des-cendres',
      'onna-musha-des-cendres', 'convoi-des-dunes', 'convoi-des-dunes',
      'lionne-des-pistes-royales', 'tiziri-du-djurdjura', 'daimyo-du-soleil-rouge',
      'dragon-du-brasier', 'ashigaru-des-braises', 'hatamoto-des-cendres',
      'atelier-des-deniers-ardents', 'echoppe-des-dinars', 'sanctuaire-du-phoenix',
      'tombeau-des-soleils', 'sabre-maudit', 'armure-de-cendres',
      'faussoyeur-des-dunes', 'guetteur-du-beffroi',
    ]),
  }),
  Object.freeze({
    id: 'ascension-rempart', name: 'Serment du Dernier Rempart', elements: Object.freeze(['neige', 'tenebres']),
    boxArt: 'jarl-du-dernier-rempart',
    description: 'Ascensions du Jarl et de la Valkyrie : leurs quatre matériaux nommés sont présents. Le Gardien du croissant givré veille sur la ligne tandis que la Valkyrie au corbeau aide à les réunir.',
    cardIds: Object.freeze([
      'berserk-des-trois-hivers', 'berserk-des-trois-hivers', 'jarl-au-marteau-de-guerre',
      'jarl-au-marteau-de-guerre', 'guerrier-au-bouclier-rond', 'guerrier-au-bouclier-rond',
      'gardien-viking-du-fjord', 'gardien-viking-du-fjord', 'valkyrie-au-corbeau',
      'valkyrie-au-corbeau', 'dragon-du-givre', 'gardien-du-croissant-givre',
      'mine-des-deniers-givres', 'citadelle-du-dernier-hiver', 'puits-de-la-lune-noire',
      'tribut-des-cryptes', 'khopesh-d-or', 'lance-de-la-lune-givree',
      'berserk-du-crepuscule', 'scalde-des-runes',
    ]),
  }),
]);
