/**
 * Cartes et decks IA-only de l'extension Monde sauvage.
 *
 * Les trois pools (Sylve Nature, prédateurs Braise/Ténèbres, colosses Sable/Eau)
 * sont connus du moteur mais restent hors de RPG_DUEL_CARDS. Les 9 listes IA
 * ont chacune 20 cartes et utilisent uniquement le pool de leur tour.
 *
 * Les noms, règles et quotas restent la base approuvée par l'utilisateur.
 * Les fiches gardent le résolveur plein art par identifiant (sans propriété
 * `art` ad hoc) ; portraits des gardiens et miniatures de tour sont déclarés
 * dans leurs registres visuels dédiés.
 */

export const RPG_MONDE_SAUVAGE_SET_IDS = Object.freeze({
  nature: 'sylve-des-anciens',
  predatory: 'predateurs-de-la-canopee',
  colosses: 'colosses-du-sous-bois',
});

const creerFiche = (set, elementDefaut, definition) => {
  const element = definition.element ?? elementDefaut;
  return {
    ...definition,
    kind: definition.kind ?? 'creature',
    element,
    set,
    aiOnly: true,
  };
};
const nature = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.nature, 'nature', definition);
const predatrice = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.predatory, 'braise', definition);
const colosse = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.colosses, 'sable', definition);

const RPG_NATURE_FICHES = Object.freeze([
  nature({ id: 'eclaireur-des-racines', name: 'Éclaireur des racines', cost: 1, atk: 1, def: 2, rarity: 'commune', typeLine: 'Créature — Faune · Éclaireur', text: '' }),
  nature({ id: 'faon-des-mousses', name: 'Faon des mousses', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Animal · Cervidé', arrivee: { type: 'soin', amount: 1 }, text: 'Quand le Faon arrive : vous gagnez 1 point de vie.' }),
  nature({ id: 'garde-des-fougeres', name: 'Garde des fougères', cost: 2, atk: 1, def: 3, rarity: 'commune', defenseur: true, typeLine: 'Créature — Elfe · Gardien', text: 'Défenseur.' }),
  nature({ id: 'herboriste-des-marais', name: 'Herboriste des marais', cost: 2, atk: 1, def: 3, rarity: 'commune', typeLine: 'Créature — Humaine · Herboriste', arrivee: { type: 'soin', amount: 2 }, text: 'Quand l’Herboriste arrive : vous gagnez 2 points de vie.' }),
  nature({ id: 'chouette-de-la-canopee', name: 'Chouette de la canopée', cost: 3, atk: 2, def: 2, rarity: 'commune', envol: true, typeLine: 'Créature — Oiseau · Chouette', text: 'Envol — Ne peut être bloquée que par une créature avec Envol.' }),
  nature({ id: 'lynx-des-ronces', name: 'Lynx des ronces', cost: 3, atk: 3, def: 1, rarity: 'commune', rapidite: true, typeLine: 'Créature — Félin · Lynx', text: 'Rapidité.' }),
  nature({ id: 'cueilletteuse-de-lichens', name: 'Cueilletteuse de lichens', cost: 3, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Humaine · Cueilleuse', text: '' }),
  nature({ id: 'semences-du-renouveau', name: 'Semences du renouveau', kind: 'magie', cost: 2, rarity: 'commune', typeLine: 'Sorcellerie — Nature', effet: { type: 'soin', amount: 3 }, text: 'Vous gagnez 3 points de vie.' }),
  nature({ id: 'archere-des-cimes', name: 'Archère des cimes', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle', distance: true, typeLine: 'Créature — Elfe · Archer', text: 'À distance.' }),
  nature({ id: 'sentinelle-du-chene', name: 'Sentinelle du chêne', cost: 4, atk: 2, def: 5, rarity: 'inhabituelle', defenseur: true, typeLine: 'Créature — Elfe · Sentinelle', text: 'Défenseur.' }),
  nature({ id: 'cerf-des-lianes', name: 'Cerf des lianes', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Animal · Cervidé', arrivee: { type: 'soin', amount: 2 }, text: 'Quand le Cerf arrive : vous gagnez 2 points de vie.' }),
  nature({ id: 'druidesse-des-clairieres', name: 'Druidesse des clairières', cost: 4, atk: 2, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Humaine · Druidesse', arrivee: { type: 'soin', amount: 3 }, text: 'Quand la Druidesse arrive : vous gagnez 3 points de vie.' }),
  nature({ id: 'racines-entravantes', name: 'Racines entravantes', kind: 'magie', cost: 2, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Nature', cibles: ['creature'], effet: { type: 'gel', cible: 'creature' }, text: 'Gelez une créature adverse ciblée : elle ne peut ni attaquer ni bloquer jusqu’à la fin de son prochain tour.' }),
  nature({ id: 'floraison-rapide', name: 'Floraison rapide', kind: 'magie', cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Nature', effet: { type: 'pioche', amount: 1 }, text: 'Piochez une carte.' }),
  nature({ id: 'veilleur-des-lianes', name: 'Veilleur des lianes', cost: 4, atk: 2, def: 4, rarity: 'rare', typeLine: 'Créature — Esprit végétal · Veilleur', aura: { type: 'buff-autres', atk: 1, def: 0, saufSoi: true, camps: 'camp' }, text: 'Tant que le Veilleur est en jeu, vos autres créatures gagnent +1/+0.' }),
  nature({ id: 'gardienne-des-marais', name: 'Gardienne des marais', cost: 5, atk: 3, def: 5, rarity: 'rare', bouclierInitial: true, typeLine: 'Créature — Elfe · Gardienne', text: 'Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  nature({ id: 'chant-des-frondaisons', name: 'Chant des frondaisons', kind: 'magie', cost: 3, rarity: 'rare', typeLine: 'Sorcellerie — Nature', effet: { type: 'soin', amount: 4 }, text: 'Vous gagnez 4 points de vie.' }),
  nature({ id: 'ancien-du-ruisseau', name: 'Ancien du ruisseau', cost: 5, atk: 4, def: 5, rarity: 'rare', typeLine: 'Créature légendaire — Esprit végétal · Ancien', arrivee: { type: 'soin', amount: 4 }, text: 'Quand l’Ancien arrive : vous gagnez 4 points de vie.' }),
  nature({ id: 'ancien-des-frondaisons', name: 'Ancien des frondaisons', cost: 6, atk: 4, def: 6, rarity: 'mythique', typeLine: 'Créature légendaire — Esprit végétal · Ancien', aura: { type: 'buff-autres', atk: 1, def: 1, saufSoi: true, camps: 'camp' }, text: 'Tant que l’Ancien est en jeu, vos autres créatures gagnent +1/+1.' }),
  nature({ id: 'veyra-cle-des-terres', name: 'Veyra, clé des terres', kind: 'hero', cost: 5, atk: 3, def: 5, rarity: 'mythique', typeLine: 'Créature légendaire — Héroïne · Gardienne des routes', arrivee: { type: 'soin', amount: 3 }, text: 'Quand Veyra arrive : vous gagnez 3 points de vie.' }),
]);

export const RPG_NATURE_CARTES = RPG_NATURE_FICHES;
export const RPG_NATURE_CREATURES = Object.freeze(
  RPG_NATURE_CARTES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_NATURE_MAGIES = Object.freeze(
  RPG_NATURE_CARTES.filter(({ kind }) => kind === 'magie'),
);

const RPG_PREDATEURS_FICHES = Object.freeze([
  predatrice({ id: 'raptor-des-epines', name: 'Raptor des épines', cost: 1, atk: 1, def: 1, rarity: 'commune', rapidite: true, typeLine: 'Créature — Dinosaure · Raptor', text: 'Rapidité.' }),
  predatrice({ id: 'troodon-des-fougeres', name: 'Troodon des fougères', element: 'tenebres', cost: 2, atk: 2, def: 1, rarity: 'commune', typeLine: 'Créature — Dinosaure · Troodon', text: '' }),
  predatrice({ id: 'compsognathe-de-la-canopee', name: 'Compsognathe de la canopée', cost: 1, atk: 1, def: 2, rarity: 'commune', rapidite: true, typeLine: 'Créature — Dinosaure · Compsognathe', text: 'Rapidité.' }),
  predatrice({ id: 'dromeosaure-cendreux', name: 'Droméosaure cendreux', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Droméosaure', text: '' }),
  predatrice({ id: 'allosaure-des-racines', name: 'Allosaure des racines', colors: ['braise', 'tenebres'], cost: 3, atk: 3, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Allosaure', text: '' }),
  predatrice({ id: 'dilophosaure-noir', name: 'Dilophosaure noir', element: 'tenebres', cost: 3, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Dilophosaure', text: '' }),
  predatrice({ id: 'charognard-des-lianes', name: 'Charognard des lianes', element: 'tenebres', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Charognard', text: '' }),
  predatrice({ id: 'morsure-fulgurante', name: 'Morsure fulgurante', kind: 'magie', colors: ['braise', 'tenebres'], cost: 2, rarity: 'commune', typeLine: 'Sorcellerie — Braise et Ténèbres', cibles: ['creature'], effet: { type: 'degats', amount: 2, cible: 'creature' }, text: 'Infligez 2 dégâts à une créature ciblée.' }),
  predatrice({ id: 'raptor-a-crete-rouge', name: 'Raptor à crête rouge', cost: 3, atk: 3, def: 2, rarity: 'inhabituelle', rapidite: true, typeLine: 'Créature — Dinosaure · Raptor', text: 'Rapidité.' }),
  predatrice({ id: 'carnotaure-de-la-canopee', name: 'Carnotaure de la canopée', colors: ['braise', 'tenebres'], cost: 4, atk: 4, def: 2, rarity: 'inhabituelle', rapidite: true, typeLine: 'Créature — Dinosaure · Carnotaure', text: 'Rapidité.' }),
  predatrice({ id: 'ceratosaure-au-venin-noir', name: 'Cératosaure au venin noir', element: 'tenebres', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Dinosaure · Cératosaure', arrivee: { type: 'degats', amount: 1, cible: 'creature' }, text: 'Quand le Cératosaure arrive : il inflige 1 dégât à une créature ciblée.' }),
  predatrice({ id: 'harceleur-des-sous-bois', name: 'Harceleur des sous-bois', element: 'tenebres', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle', distance: true, typeLine: 'Créature — Dinosaure · Harceleur', text: 'À distance.' }),
  predatrice({ id: 'rugissement-de-la-meute', name: 'Rugissement de la meute', kind: 'magie', colors: ['braise', 'tenebres'], cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Braise et Ténèbres', cibles: ['creature'], effet: { type: 'degats', amount: 3, cible: 'creature' }, text: 'Infligez 3 dégâts à une créature ciblée.' }),
  predatrice({ id: 'piste-rouge', name: 'Piste rouge', kind: 'magie', colors: ['braise', 'tenebres'], cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Braise et Ténèbres', effet: { type: 'pioche', amount: 1 }, text: 'Piochez une carte.' }),
  predatrice({ id: 'carnotaure-des-racines', name: 'Carnotaure des racines', colors: ['braise', 'tenebres'], cost: 5, atk: 4, def: 3, rarity: 'rare', rapidite: true, typeLine: 'Créature — Dinosaure · Carnotaure', text: 'Rapidité.' }),
  predatrice({ id: 'ombre-des-marais', name: 'Ombre des marais', element: 'tenebres', cost: 5, atk: 4, def: 4, rarity: 'rare', typeLine: 'Créature — Dinosaure · Chasseur nocturne', arrivee: { type: 'degats', amount: 2, cible: 'creature' }, text: 'Quand l’Ombre arrive : elle inflige 2 dégâts à une créature ciblée.' }),
  predatrice({ id: 'carnivore-des-cendres', name: 'Carnivore des cendres', cost: 5, atk: 5, def: 3, rarity: 'rare', rapidite: true, typeLine: 'Créature — Dinosaure · Carnivore', text: 'Rapidité.' }),
  predatrice({ id: 'embuscade-sous-la-canopee', name: 'Embuscade sous la canopée', kind: 'magie', colors: ['braise', 'tenebres'], cost: 4, rarity: 'rare', typeLine: 'Sorcellerie — Braise et Ténèbres', cibles: ['creature'], effet: { type: 'gel', cible: 'creature' }, text: 'Gelez une créature adverse ciblée jusqu’à la fin de son prochain tour.' }),
  predatrice({ id: 'tyrannosaure-des-ronces', name: 'Tyrannosaure des ronces', colors: ['braise', 'tenebres'], cost: 7, atk: 6, def: 6, rarity: 'mythique', overkill: true, rapidite: true, typeLine: 'Créature légendaire — Dinosaure · Tyrannosaure', text: 'Rapidité. Overkill — L’excédent de sa force au-delà des bloqueurs perce jusqu’au sorcier adverse.' }),
  predatrice({ id: 'matriarche-des-crocs', name: 'Matriarche des Crocs', element: 'tenebres', cost: 6, atk: 4, def: 6, rarity: 'mythique', typeLine: 'Créature légendaire — Dinosaure · Matriarche', aura: { type: 'buff-autres', atk: 1, def: 0, saufSoi: true, camps: 'camp' }, text: 'Tant que la Matriarche est en jeu, vos autres créatures gagnent +1/+0.' }),
]);

export const RPG_PREDATEURS_CREATURES = Object.freeze(
  RPG_PREDATEURS_FICHES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_PREDATEURS_MAGIES = Object.freeze(
  RPG_PREDATEURS_FICHES.filter(({ kind }) => kind === 'magie'),
);
export const RPG_PREDATEURS_CARTES = RPG_PREDATEURS_FICHES;

const RPG_COLOSSES_FICHES = Object.freeze([
  colosse({ id: 'ankylosaure-des-roseaux', name: 'Ankylosaure des roseaux', cost: 2, atk: 1, def: 4, rarity: 'commune', defenseur: true, typeLine: 'Créature — Dinosaure · Ankylosaure', text: 'Défenseur.' }),
  colosse({ id: 'jeune-triceratops-des-dunes', name: 'Jeune tricératops des dunes', cost: 2, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Tricératops', text: '' }),
  colosse({ id: 'stegosaure-des-marais', name: 'Stégosaure des marais', element: 'eau', cost: 3, atk: 2, def: 4, rarity: 'commune', defenseur: true, typeLine: 'Créature — Dinosaure · Stégosaure', text: 'Défenseur.' }),
  colosse({ id: 'sauropode-des-fougeres', name: 'Sauropode des fougères', element: 'eau', cost: 3, atk: 2, def: 4, rarity: 'commune', typeLine: 'Créature — Dinosaure · Sauropode', text: '' }),
  colosse({ id: 'pachycephalosaure-des-lianes', name: 'Pachycéphalosaure des lianes', cost: 3, atk: 3, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Pachycéphalosaure', text: '' }),
  colosse({ id: 'parasaurolophe-des-marais', name: 'Parasaurolophe des marais', element: 'eau', cost: 3, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Parasaurolophe', arrivee: { type: 'soin', amount: 2 }, text: 'Quand le Parasaurolophe arrive : vous gagnez 2 points de vie.' }),
  colosse({ id: 'camptosaure-du-couvert', name: 'Camptosaure du couvert', colors: ['sable', 'eau'], cost: 2, atk: 1, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Camptosaure', text: '' }),
  colosse({ id: 'rempart-de-boue', name: 'Rempart de boue', kind: 'magie', colors: ['sable', 'eau'], cost: 2, rarity: 'commune', typeLine: 'Sorcellerie — Sable et Eau', cibles: ['creature'], effet: { type: 'gel', cible: 'creature' }, text: 'Gelez une créature adverse ciblée jusqu’à la fin de son prochain tour.' }),
  colosse({ id: 'triceratops-du-sous-bois', name: 'Tricératops du sous-bois', cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', defenseur: true, typeLine: 'Créature — Dinosaure · Tricératops', text: 'Défenseur.' }),
  colosse({ id: 'ankylosaure-aux-plaques-d-ambre', name: 'Ankylosaure aux plaques d’ambre', colors: ['sable', 'eau'], cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', bouclierInitial: true, typeLine: 'Créature — Dinosaure · Ankylosaure', text: 'Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  colosse({ id: 'diplodocus-des-fougeres', name: 'Diplodocus des fougères', element: 'eau', cost: 5, atk: 4, def: 5, rarity: 'inhabituelle', typeLine: 'Créature — Dinosaure · Diplodocus', text: '' }),
  colosse({ id: 'brachiosaure-des-mares', name: 'Brachiosaure des mares', element: 'eau', cost: 5, atk: 4, def: 6, rarity: 'inhabituelle', typeLine: 'Créature — Dinosaure · Brachiosaure', arrivee: { type: 'soin', amount: 3 }, text: 'Quand le Brachiosaure arrive : vous gagnez 3 points de vie.' }),
  colosse({ id: 'piste-du-troupeau', name: 'Piste du troupeau', kind: 'magie', colors: ['sable', 'eau'], cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Sable et Eau', effet: { type: 'pioche', amount: 1 }, text: 'Piochez une carte.' }),
  colosse({ id: 'charge-dans-la-vase', name: 'Charge dans la vase', kind: 'magie', colors: ['sable', 'eau'], cost: 3, rarity: 'inhabituelle', typeLine: 'Sorcellerie — Sable et Eau', cibles: ['creature'], effet: { type: 'degats', amount: 2, cible: 'creature' }, text: 'Infligez 2 dégâts à une créature ciblée.' }),
  colosse({ id: 'stegosaure-cuirasse', name: 'Stégosaure cuirassé', cost: 5, atk: 4, def: 6, rarity: 'rare', defenseur: true, bouclierInitial: true, typeLine: 'Créature — Dinosaure · Stégosaure', text: 'Défenseur. Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  colosse({ id: 'sauropode-des-arbres', name: 'Sauropode des arbres', element: 'eau', cost: 6, atk: 5, def: 7, rarity: 'rare', defenseur: true, typeLine: 'Créature — Dinosaure · Sauropode', text: 'Défenseur.' }),
  colosse({ id: 'triceratops-du-dernier-rempart', name: 'Tricératops du dernier rempart', colors: ['sable', 'eau'], cost: 5, atk: 4, def: 6, rarity: 'rare', contreAttaque: true, typeLine: 'Créature — Dinosaure · Tricératops', text: 'Contre-attaque — Il riposte aux attaques et aux effets de créature adverses sur leur source.' }),
  colosse({ id: 'eboulement-de-racines', name: 'Éboulement de racines', kind: 'magie', colors: ['sable', 'eau'], cost: 4, rarity: 'rare', typeLine: 'Sorcellerie — Sable et Eau', cibles: ['creature'], effet: { type: 'degats', amount: 3, cible: 'creature' }, text: 'Infligez 3 dégâts à une créature ciblée.' }),
  colosse({ id: 'titanosaure-de-la-canopee', name: 'Titanosaure de la canopée', colors: ['sable', 'eau'], cost: 8, atk: 7, def: 8, rarity: 'mythique', overkill: true, typeLine: 'Créature légendaire — Dinosaure · Titanosaure', text: 'Overkill — L’excédent de sa force au-delà des bloqueurs perce jusqu’au sorcier adverse.' }),
  colosse({ id: 'roi-des-colosses-forestiers', name: 'Roi des colosses forestiers', colors: ['sable', 'eau'], cost: 7, atk: 5, def: 8, rarity: 'mythique', typeLine: 'Créature légendaire — Dinosaure · Souverain', aura: { type: 'buff-autres', atk: 1, def: 1, saufSoi: true, camps: 'camp' }, text: 'Tant que le Roi est en jeu, vos autres créatures gagnent +1/+1.' }),
]);

export const RPG_COLOSSES_CREATURES = Object.freeze(
  RPG_COLOSSES_FICHES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_COLOSSES_MAGIES = Object.freeze(
  RPG_COLOSSES_FICHES.filter(({ kind }) => kind === 'magie'),
);
export const RPG_COLOSSES_CARTES = RPG_COLOSSES_FICHES;

export const RPG_TOUR_SAUVAGE_CARTES = Object.freeze([
  ...RPG_NATURE_CARTES,
  ...RPG_PREDATEURS_CARTES,
  ...RPG_COLOSSES_CARTES,
]);
export const RPG_TOUR_SAUVAGE_CREATURES = Object.freeze(
  RPG_TOUR_SAUVAGE_CARTES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_TOUR_SAUVAGE_MAGIES = Object.freeze(
  RPG_TOUR_SAUVAGE_CARTES.filter(({ kind }) => kind === 'magie'),
);
export const RPG_TOUR_SAUVAGE_JETONS = Object.freeze([]);

const doubler = (ids) => ids.flatMap((id) => [id, id]);
const deck = (ids, mythiques = []) => Object.freeze([...doubler(ids), ...mythiques]);

/** Trois decks IA de 20 cartes par tour. */
export const RPG_TOUR_SAUVAGE_DECKS = Object.freeze({
  'sylve-eclaireuse': deck([
    'eclaireur-des-racines', 'faon-des-mousses', 'garde-des-fougeres',
    'herboriste-des-marais', 'chouette-de-la-canopee', 'lynx-des-ronces',
    'cueilletteuse-de-lichens', 'semences-du-renouveau', 'archere-des-cimes',
    'racines-entravantes',
  ]),
  'sylve-gardiennes': deck([
    'faon-des-mousses', 'garde-des-fougeres', 'herboriste-des-marais',
    'sentinelle-du-chene', 'cerf-des-lianes', 'druidesse-des-clairieres',
    'veilleur-des-lianes', 'gardienne-des-marais', 'chant-des-frondaisons',
    'floraison-rapide',
  ]),
  'sylve-ancien': deck([
    'garde-des-fougeres', 'herboriste-des-marais', 'archere-des-cimes',
    'sentinelle-du-chene', 'cerf-des-lianes', 'druidesse-des-clairieres',
    'veilleur-des-lianes', 'gardienne-des-marais', 'chant-des-frondaisons',
  ], ['ancien-des-frondaisons', 'veyra-cle-des-terres']),
  'canopee-meute': deck([
    'raptor-des-epines', 'troodon-des-fougeres', 'compsognathe-de-la-canopee',
    'dromeosaure-cendreux', 'allosaure-des-racines', 'dilophosaure-noir',
    'charognard-des-lianes', 'morsure-fulgurante', 'raptor-a-crete-rouge',
    'harceleur-des-sous-bois',
  ]),
  'canopee-chasse': deck([
    'troodon-des-fougeres', 'dromeosaure-cendreux', 'allosaure-des-racines',
    'dilophosaure-noir', 'raptor-a-crete-rouge', 'carnotaure-de-la-canopee',
    'ceratosaure-au-venin-noir', 'rugissement-de-la-meute', 'piste-rouge',
    'ombre-des-marais',
  ]),
  'canopee-tyran': deck([
    'troodon-des-fougeres', 'allosaure-des-racines', 'dilophosaure-noir',
    'raptor-a-crete-rouge', 'carnotaure-de-la-canopee', 'ceratosaure-au-venin-noir',
    'harceleur-des-sous-bois', 'carnotaure-des-racines', 'ombre-des-marais',
  ], ['tyrannosaure-des-ronces', 'matriarche-des-crocs']),
  'sous-bois-troupeau': deck([
    'ankylosaure-des-roseaux', 'jeune-triceratops-des-dunes', 'stegosaure-des-marais',
    'sauropode-des-fougeres', 'pachycephalosaure-des-lianes', 'parasaurolophe-des-marais',
    'camptosaure-du-couvert', 'rempart-de-boue', 'triceratops-du-sous-bois',
    'piste-du-troupeau',
  ]),
  'sous-bois-rempart': deck([
    'ankylosaure-des-roseaux', 'stegosaure-des-marais', 'sauropode-des-fougeres',
    'camptosaure-du-couvert', 'triceratops-du-sous-bois', 'ankylosaure-aux-plaques-d-ambre',
    'diplodocus-des-fougeres', 'brachiosaure-des-mares', 'piste-du-troupeau',
    'charge-dans-la-vase',
  ]),
  'sous-bois-roi': deck([
    'ankylosaure-des-roseaux', 'stegosaure-des-marais', 'sauropode-des-fougeres',
    'triceratops-du-sous-bois', 'ankylosaure-aux-plaques-d-ambre', 'diplodocus-des-fougeres',
    'brachiosaure-des-mares', 'stegosaure-cuirasse', 'sauropode-des-arbres',
  ], ['titanosaure-de-la-canopee', 'roi-des-colosses-forestiers']),
});

/** Les trois tours de l’expédition, après la Tour des Souverains. */
export const RPG_MONDE_SAUVAGE_TOUR_IDS = Object.freeze([
  'tour-de-la-sylve',
  'tour-des-predateurs',
  'tour-des-colosses',
]);

export const RPG_TOUR_SAUVAGE_ETAGE_IDS = Object.freeze([
  'sylve-1', 'sylve-2', 'sylve-3',
  'predateurs-1', 'predateurs-2', 'predateurs-3',
  'colosses-1', 'colosses-2', 'colosses-3',
]);

const etageSauvage = (id, nom, fonction, deckId, puissance, style, note) => Object.freeze({
  id,
  nom,
  fonction,
  deck: deckId,
  avatar: null,
  puissance,
  ia: Object.freeze({ niveau: 'oubliee', style }),
  note,
});

const tourSauvage = (id, nom, miniature, resume, deblocage, etages) => Object.freeze({
  id,
  nom,
  miniature,
  resume,
  deblocage: Object.freeze({ tour: deblocage }),
  etages: Object.freeze(etages),
});

export const RPG_TOUR_SAUVAGE_TOURS = Object.freeze([
  tourSauvage(
    'tour-de-la-sylve',
    'La Sylve des Anciens',
    'sablier-conquete/tours/tour-de-la-sylve-portrait.webp',
    'Première halte après le débarquement : suivez les racines vers les gardiennes de la forêt, puis demandez à l’Ancien de laisser le passage ouvert.',
    'tour-des-souverains',
    [
      etageSauvage('sylve-1', 'Éclaireuse de la lisière', 'Vigie du rivage boisé', 'sylve-eclaireuse', 24, 'prudent', 'Des créatures rapides et des soins protègent la première piste entre la côte et les racines.'),
      etageSauvage('sylve-2', 'Cercle des gardiennes', 'Défenseuses des clairières', 'sylve-gardiennes', 25, 'controle', 'Défenseurs, gel et renforts ferment la voie aux intrus.'),
      etageSauvage('sylve-3', 'Ancien des frondaisons', 'Gardien de la grande Sylve', 'sylve-ancien', 26, 'equilibre', 'L’Ancien et Veyra réunissent leurs forces au sommet de la canopée.'),
    ],
  ),
  tourSauvage(
    'tour-des-predateurs',
    'Les Prédateurs de la Canopée',
    'sablier-conquete/tours/tour-des-predateurs-portrait.webp',
    'Au-delà de la Sylve, des traces fraîches traversent les fougères. Repoussez les meutes, suivez la piste rouge et atteignez le territoire du Tyran.',
    'tour-de-la-sylve',
    [
      etageSauvage('predateurs-1', 'Meute des fougères', 'Chasseurs de la lisière', 'canopee-meute', 27, 'agressif', 'La meute frappe tôt et se regroupe dès qu’une créature rapide ouvre la chasse.'),
      etageSauvage('predateurs-2', 'Chasseuse des épines', 'Traqueuse de la piste rouge', 'canopee-chasse', 28, 'controle', 'Les retraits ciblés dégagent le chemin pour les carnivores de la canopée.'),
      etageSauvage('predateurs-3', 'Tyran de la canopée', 'Souverain des prédateurs', 'canopee-tyran', 29, 'agressif', 'Le Tyrannosaure des ronces et la Matriarche des Crocs commandent la dernière charge.'),
    ],
  ),
  tourSauvage(
    'tour-des-colosses',
    'Les Colosses du Sous-Bois',
    'sablier-conquete/tours/tour-des-colosses-portrait.webp',
    'La piste rejoint les eaux intérieures. Les grands troupeaux ne cèdent pas le gué : traversez leur rempart, puis gagnez le cœur du territoire.',
    'tour-des-predateurs',
    [
      etageSauvage('colosses-1', 'Troupeau des roseaux', 'Gardiens du gué', 'sous-bois-troupeau', 30, 'equilibre', 'Les jeunes colosses tiennent les roseaux pendant que les soigneurs prolongent la défense.'),
      etageSauvage('colosses-2', 'Rempart des fougères', 'Veilleurs de la rive intérieure', 'sous-bois-rempart', 31, 'prudent', 'Les plaques et les Défenseurs absorbent les attaques jusqu’au contre-assaut.'),
      etageSauvage('colosses-3', 'Roi des colosses forestiers', 'Souverain des eaux intérieures', 'sous-bois-roi', 32, 'equilibre', 'Le Titanosaure et le Roi renforcent le troupeau au terme du trajet intérieur.'),
    ],
  ),
]);
