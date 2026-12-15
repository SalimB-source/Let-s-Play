/** Créatures inspirées des porteurs peints sur les équipements.
 * L'équipement illustré reste une carte séparée : aucun bonus gratuit à la pose.
 * Mots-clés et activations utilisent les moteurs Duel et Conquête existants.
 */
export const RPG_PORTEURS_EQUIPEMENTS = [
  {
    id: 'orc-des-cendres', name: 'Orc des cendres', element: 'braise',
    cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', typeLine: 'Créature — Orc · Guerrier',
    defenseur: true, contreAttaque: true, text: 'Défenseur. Contre-attaque.',
    flavor: 'Sous la cendre, son serment tient encore.',
    equipementInspiration: 'armure-de-cendres',
  },
  {
    id: 'chacal-de-la-garde-d-amayas', name: 'Chacal de la garde d’Amayas', element: 'sable',
    cost: 3, atk: 3, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Chacal · Guerrier',
    infiltration: true, bouclierInitial: true, text: 'Infiltration. Bouclier.',
    activation: { nom: 'Crochet du guetteur', cible: 'creature-adverse', uneFoisParMatch: true,
      effet: { type: 'degats', selonAttaque: true, cible: 'creature', adversaireSeulement: true, distanceSeulement: true, atteintFond: true } },
    flavor: 'Un crochet suffit à détourner une lame ; le regard suffit à détourner un lâche.',
    equipementInspiration: 'jitte-d-amayas',
  },
  {
    id: 'minotaure-du-tonnerre', name: 'Minotaure du tonnerre', element: 'braise',
    cost: 5, atk: 5, def: 4, rarity: 'rare', typeLine: 'Créature — Minotaure · Guerrier',
    overkill: true, text: 'Overkill.',
    flavor: 'Le tonnerre arrive après lui.',
    equipementInspiration: 'marteau-du-tonnerre',
  },
  {
    id: 'gardien-du-croissant-givre', name: 'Gardien du croissant givré', element: 'neige',
    cost: 5, atk: 3, def: 5, rarity: 'rare', typeLine: 'Créature — Esprit · Guerrier',
    coupRapide: true, clairvoyance: true, text: 'Attaque ciblée. Clairvoyance.',
    flavor: 'Il veille entre deux éclats de lune.',
    equipementInspiration: 'lance-de-la-lune-givree',
  },
  {
    id: 'loup-briseur-de-banquise', name: 'Loup briseur de banquise', element: 'neige',
    cost: 4, atk: 3, def: 3, rarity: 'inhabituelle', typeLine: 'Créature — Loup · Guerrier',
    rapidite: true, text: 'Rapidité.',
    activation: { nom: 'Brise-banquise', cible: 'creature', uneFoisParMatch: true,
      effet: { type: 'destruction-arme', cible: 'creature', zoneAttaque: true, degatsPorteur: 4 } },
    flavor: 'La glace cède avant que sa meute ne l’entende.',
    equipementInspiration: 'hache-de-la-banquise',
  },
  {
    id: 'ours-du-tonnerre', name: 'Ours du tonnerre', element: 'neige',
    cost: 6, atk: 5, def: 5, rarity: 'rare', typeLine: 'Créature — Ours · Guerrier',
    fauchage: true, text: 'Fauchage. Effet activé — Frappe sismique, une fois par présence : inflige 2 dégâts à chaque créature adverse dans sa zone d’attaque ; en Conquête, dans la même colonne physique.',
    activation: { nom: 'Frappe sismique', cible: 'aucune', uneFoisParMatch: true,
      effet: { type: 'degats', amount: 2, cible: 'creatures-adverses', zoneAttaqueSource: true, exclutSites: true } },
    flavor: 'Quand son marteau se lève, la montagne retient son souffle.',
    equipementInspiration: 'marteau-du-tonnerre',
  },
  {
    id: 'chevalier-reptile-du-sel', name: 'Chevalier reptile du sel', element: 'sable',
    cost: 4, atk: 4, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Reptile · Chevalier',
    defenseur: true, text: 'Défenseur.',
    activation: { nom: 'Cristallisation réparatrice', cible: 'aucune', uneFoisParMatch: true,
      effet: { type: 'soin-creatures', cible: 'creature-amie', cibleSoi: true, amount: 2, perdDefenseurProchainTour: true } },
    flavor: 'Le sel referme ce que la bataille a ouvert.',
    equipementInspiration: 'cuirasse-de-sel',
  },
  {
    id: 'veilleur-des-citernes', name: 'Veilleur des citernes', element: 'eau',
    cost: 3, atk: 2, def: 4, rarity: 'commune', typeLine: 'Créature — Reptile · Gardien',
    clairvoyance: true, text: 'Clairvoyance.',
    flavor: 'Dans chaque goutte, il lit le passage des intrus.',
    equipementInspiration: 'baton-des-citernes',
  },
  {
    id: 'lionne-des-pistes-royales', name: 'Lionne des pistes royales', element: 'sable',
    cost: 5, atk: 4, def: 4, rarity: 'rare', typeLine: 'Créature — Lion · Guerrier',
    butin: true, rapidite: true, text: 'Butin. Rapidité.',
    flavor: 'Les pistes de Tin Hinan n’appartiennent qu’à ceux qui les défendent.',
    equipementInspiration: 'takouba-de-tin-hinan',
  },
  {
    id: 'guetteur-corbeau', name: 'Guetteur corbeau', element: 'tenebres',
    cost: 4, atk: 3, def: 2, rarity: 'inhabituelle', typeLine: 'Créature — Corbeau · Éclaireur',
    distance: true, infiltration: true, envol: true, text: 'À distance. Infiltration. Envol.',
    flavor: 'Quand ses plumes frémissent, le carreau est déjà parti.',
    equipementInspiration: 'arbalete-de-precision',
  },
].map(carte => ({ ...carte, kind: 'creature', art: carte.id, set: 'porteurs-des-reliques' }));
