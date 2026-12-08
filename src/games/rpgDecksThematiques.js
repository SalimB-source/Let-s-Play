/** Les douze listes bicolores du Sablier, communes aux modes classiques et MOBA.
 * Ce module ne dépend pas du catalogue pour éviter un cycle avec rpgCards. */
const deux = (id) => [id, id];

/** 30 cartes, exactement deux couleurs, deux sites et deux structures économiques adaptés à leur stratégie.
 * Une ou deux armes maximum, sans doublon : les places libérées renforcent
 * le début de partie avec des créatures. Chaque liste contient un dragon de sa couleur principale.
 * Les quotas de rareté restent respectés. Chaque liste garde assez de petites
 * créatures, quatre sorcelleries et peu de finisseurs, ainsi que ses matériaux
 * d’Ascension. Les sorcelleries se jouent uniquement pendant son propre tour. */
export const RPG_DECKS_THEMATIQUES = Object.freeze([
  Object.freeze({
    id: 'sable', name: 'Éclaireurs des pistes', elements: Object.freeze(['sable', 'neige']),
    description: 'Le Chevalier de sel protège les éclaireurs ; le Chacal traque les tireurs et la Lionne porte les lames des pistes.',
    cardIds: Object.freeze([
      ...deux('tislit-des-aures'), ...deux('viking-des-neiges'),
      ...deux('gardienne-des-portes-de-sable'), 'chacal-de-la-garde-d-amayas', 'chevalier-reptile-du-sel', ...deux('guerrier-au-bouclier-rond'),
      'guetteur-du-beffroi', 'scalde-des-runes', 'mine-des-deniers-givres',
      'salem', 'lionne-des-pistes-royales', 'dragon-des-sables',
      'javelot-du-beffroi', 'guetteur-du-beffroi', 'jitte-d-amayas', 'chien-du-guet',
      'temple-des-dunes-sans-fin', 'clairiere-des-neuf-givres', 'chien-du-guet', 'echoppe-des-dinars', ...deux('archere-viking-du-givre'),
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'rapport-du-greffier', 'tempete-de-sable', 'embuscade', 'mur-de-boucliers',
    ]),
  }),
  Object.freeze({
    id: 'sources', name: 'Gardiennes des citernes', elements: Object.freeze(['neige', 'eau']),
    description: 'Citernes et soins tiennent les voies ; le Loup brise les armes et l’Ours du tonnerre porte le Marteau.',
    cardIds: Object.freeze([
      ...deux('viking-des-neiges'), ...deux('guerrier-au-bouclier-rond'), 'porteuse-de-cruches',
      ...deux('guetteuse-des-marees'), ...deux('loup-des-neiges'), 'volva-soigneuse',
      'veilleuse-des-citernes', 'veilleur-des-citernes', 'mine-des-deniers-givres',
      'ours-du-tonnerre', 'tour-des-flots', 'dragon-du-givre',
      'marteau-du-tonnerre', 'veilleur-des-citernes',
      'observatoire-des-marees', 'citadelle-du-dernier-hiver', 'loup-briseur-de-banquise', 'gardien-viking-du-fjord', 'comptoir-des-marees',
      ...deux('archere-viking-du-givre'), 'tour-de-neige',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'eau-de-la-source', 'courant-de-retour', 'festin-des-vaillants', 'verglas',
    ]),
  }),
  Object.freeze({
    id: 'sahir', name: 'Meute des braises', elements: Object.freeze(['sable', 'braise']),
    description: 'Djinns rapides et chien de Tarek : Les Djinns et Dune marchante réunissent les matériaux du Colosse du Verre Ardent dans la réserve.',
    cardIds: Object.freeze([
      ...deux('ashigaru-des-braises'), 'ghul-des-cendres', ...deux('djinn-de-la-premiere-etincelle'),
      ...deux('djinn-de-foudre'), ...deux('djinn-des-braises-voilees'), 'echoppe-des-dinars',
      'sahir-des-braises', 'atelier-des-deniers-ardents', ...deux('djinn-de-la-flamme-mourante'), 'tarek', 'dragon-des-sables',
      'ghul-des-cendres', ...deux('dune-marchante'), 'lame-des-ergs',
      'orc-des-cendres', 'minotaure-du-tonnerre', 'chasseuse-de-braise', 'gardienne-des-portes-de-sable',
      'forge-des-rois-cendres', 'tombeau-des-soleils',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'veille-des-braises', 'nuage-de-cendres', 'vent-rouge', 'confluence-des-etincelles',
    ]),
  }),
  Object.freeze({
    id: 'lionne', name: 'Forge des samouraïs', elements: Object.freeze(['neige', 'braise']),
    description: 'Samouraïs, Harakiri et équipement : Rōnin et Onna-musha permettent aussi l’Ascension du Dragon Rouge depuis la réserve.',
    cardIds: Object.freeze([
      ...deux('ashigaru-des-braises'), 'viking-des-neiges', ...deux('hatamoto-des-cendres'),
      'guerrier-au-bouclier-rond', ...deux('ronin-du-soleil-rouge'), ...deux('kenshi-de-la-forge'),
      ...deux('samourai-du-torii'), 'mine-des-deniers-givres', 'daimyo-du-soleil-rouge',
      'dragon-du-givre', 'cavalier-des-deux-sabres', 'tojiro-le-pourfendeur',
      'viking-des-neiges', 'armure-de-cendres', 'atelier-des-deniers-ardents',
       'chasseuse-de-braise', 'sanctuaire-du-phoenix', 'citadelle-du-dernier-hiver', 'scalde-des-runes', ...deux('onna-musha-des-cendres'),
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'feux-de-kitsune', 'tempete-de-foudre-et-de-givre', 'mur-de-boucliers', 'defi-du-jarl',
    ]),
  }),
  Object.freeze({
    id: 'papyrus', name: 'Pesée des tombes', elements: Object.freeze(['neige', 'tenebres']),
    description: 'Morts utiles, Tribut et pioche : convertir les petites pertes en Shabtis, protéger les survivants et peser les voies.',
    cardIds: Object.freeze([
      ...deux('garde-du-voile'), ...deux('ouvrier-du-natron'), ...deux('viking-des-neiges'),
      ...deux('scarabee-du-natron'), 'mine-des-deniers-givres', ...deux('momie-de-lin'),
      ...deux('veuve-des-urnes'), 'corbeau-de-givre', 'guetteur-corbeau', 'garde-du-trone-givre',
      'dragon-du-givre', 'maitre-des-hieroglyphes', 'celui-qui-juge',
      'chacal-du-seuil', 'lance-de-la-lune-givree',
      'necropole-des-noms-perdus', 'clairiere-des-neuf-givres', 'tribut-des-cryptes', 'archere-viking-du-givre', 'chacal-du-seuil',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'offrande-de-lin', 'nom-efface', 'neige-noire', 'retour-des-ensevelis',
    ]),
  }),
  Object.freeze({
    id: 'vikings', name: 'Drakkars des fjords', elements: Object.freeze(['neige', 'eau']),
    description: 'Compagnie viking et Furie : Guerrier et Gardien ouvrent l’Ascension de la Valkyrie ; Berserk et Jarl préparent celle du Dernier Rempart.',
    cardIds: Object.freeze([
      ...deux('viking-des-neiges'), 'eirik-du-premier-serment', ...deux('gardien-viking-du-fjord'),
      ...deux('berserk-des-trois-hivers'), ...deux('scalde-des-runes'), ...deux('guerrier-au-bouclier-rond'),
      'valkyrie-au-corbeau', 'mine-des-deniers-givres', ...deux('archere-viking-du-givre'),
      ...deux('pilote-de-la-carreira'), 'jarl-au-marteau-de-guerre', 'drakkar-a-tete-de-dragon',
      'le-cavalier-du-ressac-gele',
      'hache-de-la-banquise', 'loup-des-neiges', 'comptoir-des-marees',
      'dragon-du-givre', 'abysses-des-sirens', 'clairiere-des-neuf-givres',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'ralliement-des-neiges', 'defi-du-jarl', 'grand-hiver', 'brume-du-fjord',
    ]),
  }),
  Object.freeze({
    id: 'vampires', name: 'Cour du croissant noir', elements: Object.freeze(['sable', 'tenebres']),
    description: 'Résonance vampire et Vol de vie : protéger le Général, infiltrer les voies et renforcer les Vampires avec l’Archonte.',
    cardIds: Object.freeze([
      ...deux('garde-du-voile'), ...deux('porteur-de-la-plume'), ...deux('rodeuse-des-tombes'),
      ...deux('danseuse-des-ombres-de-dune'), ...deux('eclipse-silencieuse'),
      ...deux('sentinelle-des-sables'), ...deux('general-du-croissant-noir'),
      'veilleur-du-dernier-crepuscule', 'porte-etendard-de-leclipse',
      'gardienne-du-croissant', 'tribut-des-cryptes', 'archonte-du-sablier-noir', 'dragon-des-sables',
      'sabre-du-croissant-noir', 'echoppe-des-dinars',
      'puits-de-la-lune-noire', 'temple-des-dunes-sans-fin', 'pretre-de-la-bouche', 'chacal-du-seuil',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'offrande-de-lin', 'rapport-du-greffier', 'effacement-des-faibles', 'reanimation',
    ]),
  }),
  Object.freeze({
    id: 'corsaires', name: 'Flotte de l’abordage', elements: Object.freeze(['sable', 'eau']),
    description: 'Abordage et Butin : Raïs et le Hollandais volant invoquent l’Amiral des abysses depuis la réserve ; le Cotre permet aussi l’Ascension du Serpent.',
    cardIds: Object.freeze([
      ...deux('mousse-des-galiotes'), ...deux('pilote-de-la-carreira'), ...deux('negociant-des-ranscons'),
      ...deux('rais-de-la-galiote'), ...deux('cotre-de-course'), ...deux('le-renegat'),
      ...deux('guetteuse-des-marees'), ...deux('galion-de-la-flotte'),
      ...deux('la-vengeance-de-la-reine-anne'), 'la-barbe-rousse', 'comptoir-des-marees',
      'grappin-d-abordage', 'porteuse-de-cruches', 'echoppe-des-dinars',
      'dragon-des-sables', 'source-de-bimini', 'le-tresor-de-lima',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'lettre-de-marque', 'le-routier', 'le-grand-debarquement', 'appel-des-marees',
    ]),
  }),
  Object.freeze({
    id: 'ascension-eclipse', name: 'Rite de l’Éclipse', elements: Object.freeze(['sable', 'tenebres']),
    boxArt: 'scorpion-de-l-eclipse',
    description: 'Ascension du Scorpion : Scorpion du seuil, Uræus du seuil et Momie de lin. Le Convoi prépare les matériaux.',
    cardIds: Object.freeze([
      ...deux('scorpion-du-seuil'), ...deux('convoi-des-dunes'),
      'echoppe-des-dinars', 'tribut-des-cryptes',
      ...deux('ureus-du-seuil'), ...deux('momie-de-lin'), ...deux('veuve-des-urnes'),
      ...deux('gardienne-des-portes-de-sable'), 'gardienne-des-sables-ensevelis',
      ...deux('sentinelle-des-sables'), 'chacal-du-seuil', 'gardien-des-sept-sceaux', 'guetteur-corbeau',
      'dragon-des-sables', 'celle-qui-pese',
      'chevalier-reptile-du-sel', 'arbalete-de-precision', 'tombeau-des-soleils', 'necropole-des-noms-perdus',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'reanimation', 'offrande-de-lin', 'nom-efface', 'les-feuillets',
    ]),
  }),
  Object.freeze({
    id: 'ascension-verre', name: 'Forge du Verre Ardent', elements: Object.freeze(['braise', 'sable']),
    boxArt: 'colosse-du-verre-ardent',
    description: 'Ascension du Colosse : Djinn de la première étincelle, Djinn de la flamme mourante et Dune marchante. Leur invocation prépare le rituel.',
    cardIds: Object.freeze([
      ...deux('djinn-de-la-premiere-etincelle'), 'ghul-des-cendres',
      ...deux('djinn-de-la-flamme-mourante'), ...deux('djinn-de-la-fleche-ardente'),
      ...deux('dune-marchante'), 'sabre-maudit', 'ghul-des-cendres', ...deux('gardien-de-la-porte-ardente'),
      'fennec-des-decombres', ...deux('djinn-de-foudre'),
      'sahir-des-braises', 'djinn-des-cendres-vengeresses', 'tarek', 'dragon-du-brasier',
      'atelier-des-deniers-ardents', 'echoppe-des-dinars', 'orc-des-cendres', 'forge-des-rois-cendres', 'temple-des-dunes-sans-fin', 'fennec-des-decombres',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'eveil-des-dunes', 'confluence-des-etincelles', 'serment-de-la-forge', 'vent-rouge',
    ]),
  }),
  Object.freeze({
    id: 'ascension-dragon', name: 'Éveil du Dragon Rouge', elements: Object.freeze(['braise', 'sable']),
    boxArt: 'samourai-du-dragon-rouge',
    description: 'Ascension du Dragon : Rōnin du Soleil rouge et Onna-musha des cendres. Le Convoi et la Gardienne préparent les matériaux.',
    cardIds: Object.freeze([
      ...deux('ashigaru-des-braises'), ...deux('hatamoto-des-cendres'),
      ...deux('ronin-du-soleil-rouge'), ...deux('kenshi-de-la-forge'),
      ...deux('onna-musha-des-cendres'), ...deux('samourai-du-torii'),
      ...deux('convoi-des-dunes'), 'atelier-des-deniers-ardents', 'gardienne-des-sables-ensevelis', ...deux('tiziri-du-djurdjura'),
      'daimyo-du-soleil-rouge', 'dragon-du-brasier',
      'ghul-des-cendres', 'echoppe-des-dinars', 'sanctuaire-du-phoenix', 'tombeau-des-soleils',
      'orc-des-cendres', 'armure-de-cendres',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'reanimation', 'rapport-du-greffier', 'feux-de-kitsune', 'memoire-de-l-armurerie',
    ]),
  }),
  Object.freeze({
    id: 'ascension-rempart', name: 'Serment du Dernier Rempart', elements: Object.freeze(['neige', 'tenebres']),
    boxArt: 'jarl-du-dernier-rempart',
    description: 'Ascensions du Jarl et de la Valkyrie : leurs quatre matériaux nommés sont présents. La Valkyrie au corbeau aide à les réunir.',
    cardIds: Object.freeze([
      ...deux('viking-des-neiges'), ...deux('guerrier-au-bouclier-rond'),
      ...deux('gardien-viking-du-fjord'), ...deux('garde-du-trone-givre'), ...deux('veilleuse-de-la-lune-givree'),
      ...deux('berserk-des-trois-hivers'), 'volva-soigneuse', ...deux('valkyrie-au-corbeau'),
      ...deux('jarl-au-marteau-de-guerre'), 'valkyrie-des-neuf-nuits', 'gardien-du-croissant-givre',
      'mine-des-deniers-givres', 'citadelle-du-dernier-hiver', 'puits-de-la-lune-noire',
      'guetteur-corbeau', 'lance-de-la-lune-givree', 'tribut-des-cryptes', 'dragon-du-givre',
      // Sorcelleries de soutien, uniquement pendant votre tour.
      'ralliement-des-neiges', 'festin-des-vaillants', 'neige-noire', 'retour-des-ensevelis',
    ]),
  }),
]);
