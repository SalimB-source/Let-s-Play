/** Dragons élémentaires et bénédictions draconiques. Une seule case par carte. */
export const RPG_DRAGONS_CREATURES = [
  {
    id: 'dragon-des-sables', name: 'Dragon des sables', element: 'sable',
    cost: 5, atk: 5, def: 3, rarity: 'rare', typeLine: 'Créature — Dragon',
    envol: true, butin: true, infiltration: true,
    activation: { nom: 'Éveil des tombeaux', cible: 'aucune', uneFoisParMatch: true,
      effet: { type: 'reanimation', coutMax: 4 } },
    text: 'Envol. Butin. Infiltration.',
    flavor: 'Sous les dunes, il veille sur ce qui lui appartient encore.',
  },
  {
    id: 'dragon-du-brasier', name: 'Dragon du brasier', element: 'braise',
    cost: 8, atk: 8, def: 5, rarity: 'mythique', typeLine: 'Créature — Dragon',
    fauchage: true, envol: true,
    activation: { nom: 'Colonne de braises', cible: 'aucune', uneFoisParMatch: true, zoneCarteId: 'dragon-du-brasier',
      effet: { type: 'degats', amount: 3, cible: 'toutes-creatures', inclutAllies: true, exclutSoi: true } },
    text: 'Fauchage. Envol.',
    flavor: 'Sa colère ne distingue pas les étendards.',
  },
  {
    id: 'drake-des-marees', name: 'Drake des marées', element: 'eau',
    cost: 5, atk: 4, def: 4, rarity: 'rare', typeLine: 'Créature — Drake',
    rapidite: true, clairvoyance: true, envol: true,
    activation: { nom: 'Déni des marées', cible: 'aucune', uneFoisParMatch: true, effet: { type: 'contresort', cible: 'carte' } },
    text: 'Rapidité. Clairvoyance. Envol.',
    flavor: 'Il voit le sort avant que la vague ne se lève.',
  },
  {
    id: 'dragon-des-profondeurs', name: 'Dragon des profondeurs', element: 'eau',
    cost: 6, atk: 5, def: 5, rarity: 'rare', typeLine: 'Créature — Dragon',
    envol: true,
    activation: { nom: 'Déni abyssal', cible: 'aucune', uneFoisParMatch: true,
      effet: { type: 'contresort', cible: 'sort-ou-effet-creature', cibleSoiSeulement: true } },
    text: 'Envol.',
    flavor: 'Sous les flots, les maléfices se noient avant de toucher ses écailles.',
  },
  {
    id: 'dragon-de-la-malediction', name: 'Dragon de la malédiction', element: 'tenebres',
    cost: 7, atk: 6, def: 6, rarity: 'mythique', typeLine: 'Créature — Dragon',
    envol: true, malediction: { atk: 2, def: 0 },
    activation: { nom: 'Souffle dévorant', cible: 'aucune', uneFoisParMatch: true, effet: { type: 'souffle-drain', amount: 3 } },
    text: 'Envol. Malédiction 2.',
    flavor: 'Sous ses ailes, même les vivants retiennent leur souffle.',
  },
  {
    id: 'dragon-du-givre', name: 'Dragon du givre', element: 'neige',
    cost: 5, atk: 4, def: 6, rarity: 'rare', typeLine: 'Créature — Dragon',
    envol: true, overkill: true, furie: 2,
    activation: { nom: 'Éclat du cœur gelé', cible: 'creature', uneFoisParMatch: true, blessureSoi: 1,
      effet: { type: 'degats', amount: 2, cible: 'creature', gel: true } },
    text: 'Envol. Overkill. Furie 2.',
    flavor: 'Une fêlure dans son cœur suffit à réveiller l’hiver.',
  },
];

export const RPG_DRAGONS_MAGIES = [
  {
    id: 'essor-des-dragons', name: 'Essor des dragons', element: 'sable', kind: 'magie',
    cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Sable', cibles: ['creature', 'creature-amie'],
    effet: { type: 'buff', cible: 'creature', atk: 2, def: 2, envol: true, tours: 1 },
    text: 'Une créature ciblée gagne +2/+2 et Envol jusqu’à la fin du tour.',
    flavor: 'Le désert prête ses ailes à qui ose regarder plus haut.',
  },
  {
    id: 'soif-du-dragon', name: 'Soif du dragon', element: 'tenebres', kind: 'magie',
    cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Ténèbres', cibles: ['creature', 'creature-amie'],
    effet: { type: 'buff', cible: 'creature', atk: 3, def: 0, volDeVie: true, tours: 1 },
    text: 'Une créature ciblée gagne +3/+0 et Vol de vie jusqu’à la fin du tour.',
    flavor: 'Son ombre mord avant ses crocs.',
  },
];
