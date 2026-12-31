/**
 * Cartes et decks IA-only de l'extension Monde sauvage.
 *
 * Les quatre pools (Sylve, prédateurs, colosses et créatures des marées)
 * contiennent uniquement 16 créatures chacun et restent hors de RPG_DUEL_CARDS.
 * Les 12 listes IA ont chacune 30 créatures et utilisent le pool de leur tour.
 *
 * Les cartes et quotas des trois tours historiques restent inchangés.
 * Les fiches gardent le résolveur plein art par identifiant (sans propriété
 * `art` ad hoc) ; portraits des gardiens et miniatures de tour sont déclarés
 * dans leurs registres visuels dédiés.
 */

export const RPG_MONDE_SAUVAGE_SET_IDS = Object.freeze({
  nature: 'sylve-des-anciens',
  predatory: 'predateurs-de-la-canopee',
  colosses: 'colosses-du-sous-bois',
  marees: 'sanctuaire-des-marees',
});

const creerFiche = (set, elementDefaut, definition) => {
  const element = definition.element ?? elementDefaut;
  const dinosaure = /\bDinosaure\b/iu.test(definition.typeLine ?? '');
  // Le Raptor des épines est déjà au plafond des communes : le renforcer ferait
  // dépasser l'enveloppe de puissance commune sans ajouter de variété tactique.
  const defRenforcee = dinosaure && definition.id !== 'raptor-des-epines';
  return {
    ...definition,
    ...(defRenforcee && Number.isFinite(definition.def) ? { def: definition.def + 1 } : {}),
    ...(dinosaure && definition.poison === undefined ? { poison: { degats: 1, tours: 2 } } : {}),
    kind: definition.kind ?? 'creature',
    element,
    set,
    aiOnly: true,
  };
};
const nature = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.nature, 'nature', definition);
const predatrice = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.predatory, 'braise', definition);
const colosse = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.colosses, 'sable', definition);

/** Nature sauvage : une créature tuée par le porteur (y compris par son
 *  poison différé) lui laisse une adaptation permanente de +1/+1. */
const croissanceSauvage = (definition) => ({
  ...definition,
  natureSauvage: true,
  text: [definition.text, 'Nature sauvage — Chaque créature qu’elle tue lui donne définitivement +1/+1.']
    .filter(Boolean).join(' '),
});

const RPG_NATURE_FICHES = Object.freeze([
  nature(croissanceSauvage({ id: 'eclaireur-des-racines', name: 'Éclaireur des racines', cost: 1, atk: 1, def: 2, rarity: 'commune', typeLine: 'Créature — Faune · Éclaireur', text: '' })),
  nature({ id: 'faon-des-mousses', name: 'Faon des mousses', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Animal · Cervidé', arrivee: { type: 'soin', amount: 1 }, text: 'Quand le Faon arrive : vous gagnez 1 point de vie.' }),
  nature({ id: 'garde-des-fougeres', name: 'Garde des fougères', cost: 2, atk: 1, def: 3, rarity: 'commune', defenseur: true, contreAttaque: true, activation: { nom: 'Réserve des clairières', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } }, typeLine: 'Créature — Elfe · Gardien', text: 'Défenseur. Contre-attaque — Ses épines ripostent aux attaques et aux effets de créature adverses. Activation — Elle vous rapporte 1 pièce d’or.' }),
  nature({ id: 'herboriste-des-marais', degradation: { tours: 2 }, name: 'Herboriste des marais', cost: 2, atk: 1, def: 3, rarity: 'commune', typeLine: 'Créature — Humaine · Herboriste', arrivee: { type: 'debuff', cible: 'creature', atk: -1, def: -1, tours: 1, jusquaFinTourAdverse: true }, text: 'Quand l’Herboriste arrive : son venin affaiblit une créature adverse ciblée de -1/-1 jusqu’à la fin de son prochain tour.' }),
  nature({ id: 'chouette-de-la-canopee', name: 'Chouette de la canopée', cost: 3, atk: 2, def: 2, rarity: 'commune', envol: true, typeLine: 'Créature — Oiseau · Chouette', text: 'Envol — Ne peut être bloquée que par une créature avec Envol.' }),
  nature({ id: 'lynx-des-ronces', name: 'Lynx des ronces', cost: 3, atk: 3, def: 1, rarity: 'commune', rapidite: true, typeLine: 'Créature — Félin · Lynx', text: 'Rapidité.' }),
  nature(croissanceSauvage({ id: 'cueilletteuse-de-lichens', degradation: { tours: 2 }, name: 'Cueilletteuse de lichens', cost: 3, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Humaine · Cueilleuse', text: '' })),
  nature({ id: 'archere-des-cimes', name: 'Archère des cimes', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle', distance: true, typeLine: 'Créature — Elfe · Archer', text: 'À distance.' }),
  nature(croissanceSauvage({ id: 'sentinelle-du-chene', name: 'Sentinelle du chêne', cost: 4, atk: 2, def: 4, rarity: 'inhabituelle', defenseur: true, activation: { nom: 'Réserve des clairières', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } }, typeLine: 'Créature — Elfe · Sentinelle', text: 'Défenseur. Activation — Elle vous rapporte 1 pièce d’or.' })),
  nature(croissanceSauvage({ id: 'cerf-des-lianes', name: 'Cerf des lianes', cost: 4, atk: 3, def: 3, rarity: 'inhabituelle', activation: { nom: 'Charge en relais', cible: 'creature', effet: { type: 'combat', cible: 'creature', adversaireSeulement: true, sourceCible: 'creature-amie' } }, typeLine: 'Créature — Animal · Cervidé', arrivee: { type: 'combat', cible: 'creature' }, text: 'Quand le Cerf arrive : il charge une créature adverse ciblée et les deux se battent. Activation — Une créature alliée choisie peut affronter une créature adverse.' })),
  nature({ id: 'druidesse-des-clairieres', name: 'Druidesse des clairières', cost: 4, atk: 2, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Humaine · Druidesse', arrivee: { type: 'degats', amount: 2, cible: 'creature' }, text: 'Quand la Druidesse arrive : ses racines déchirent une créature adverse ciblée et lui infligent 2 dégâts.' }),
  nature({ id: 'veilleur-des-lianes', name: 'Veilleur des lianes', cost: 4, atk: 2, def: 4, rarity: 'rare', typeLine: 'Créature — Esprit végétal · Veilleur', aura: { type: 'buff-autres', atk: 1, def: 0, saufSoi: true, camps: 'camp' }, text: 'Tant que le Veilleur est en jeu, vos autres créatures gagnent +1/+0.' }),
  nature({ id: 'gardienne-des-marais', degradation: { tours: 2 }, name: 'Gardienne des marais', cost: 5, atk: 3, def: 5, rarity: 'rare', bouclierInitial: true, typeLine: 'Créature — Elfe · Gardienne', text: 'Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  nature({ id: 'ancien-du-ruisseau', name: 'Ancien du ruisseau', cost: 5, atk: 4, def: 5, rarity: 'rare', typeLine: 'Créature légendaire — Esprit végétal · Ancien', arrivee: { type: 'degats', amount: 2, cible: 'toutes-creatures', exclutSites: true }, text: 'Quand l’Ancien arrive : une vague de racines écrase toutes les créatures adverses et leur inflige 2 dégâts.' }),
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
  predatrice(croissanceSauvage({ id: 'raptor-des-epines', name: 'Raptor des épines', cost: 1, atk: 1, def: 2, rarity: 'commune', rapidite: true, typeLine: 'Créature — Dinosaure · Raptor', text: 'Rapidité.' })),
  predatrice(croissanceSauvage({ id: 'troodon-des-fougeres', name: 'Troodon des fougères', element: 'tenebres', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Troodon', text: '' })),
  predatrice({ id: 'compsognathe-de-la-canopee', name: 'Compsognathe de la canopée', cost: 1, atk: 1, def: 2, rarity: 'commune', rapidite: true, typeLine: 'Créature — Dinosaure · Compsognathe', text: 'Rapidité.' }),
  predatrice({ id: 'dromeosaure-cendreux', name: 'Droméosaure cendreux', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Droméosaure', text: '' }),
  predatrice(croissanceSauvage({ id: 'allosaure-des-racines', name: 'Allosaure des racines', colors: ['braise', 'tenebres'], cost: 3, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Allosaure', text: '' })),
  predatrice({ id: 'dilophosaure-noir', name: 'Dilophosaure noir', element: 'tenebres', cost: 3, atk: 2, def: 3, rarity: 'commune', defenseur: true, typeLine: 'Créature — Dinosaure · Dilophosaure', text: 'Défenseur.' }),
  predatrice({ id: 'charognard-des-lianes', name: 'Charognard des lianes', element: 'tenebres', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Charognard', text: '' }),
  predatrice({ id: 'raptor-a-crete-rouge', name: 'Raptor à crête rouge', cost: 3, atk: 3, def: 2, rarity: 'inhabituelle', rapidite: true, typeLine: 'Créature — Dinosaure · Raptor', text: 'Rapidité.' }),
  predatrice({ id: 'carnotaure-de-la-canopee', name: 'Carnotaure de la canopée', colors: ['braise', 'tenebres'], cost: 4, atk: 4, def: 2, rarity: 'inhabituelle', rapidite: true, typeLine: 'Créature — Dinosaure · Carnotaure', text: 'Rapidité.' }),
  predatrice({ id: 'ceratosaure-au-venin-noir', name: 'Cératosaure au venin noir', element: 'tenebres', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Dinosaure · Cératosaure', arrivee: { type: 'degats', amount: 1, cible: 'creature' }, text: 'Quand le Cératosaure arrive : il inflige 1 dégât à une créature ciblée.' }),
  predatrice({ id: 'harceleur-des-sous-bois', name: 'Harceleur des sous-bois', element: 'tenebres', cost: 3, atk: 2, def: 3, rarity: 'inhabituelle', distance: true, typeLine: 'Créature — Dinosaure · Harceleur', text: 'À distance.' }),
  predatrice(croissanceSauvage({ id: 'carnotaure-des-racines', name: 'Carnotaure des racines', colors: ['braise', 'tenebres'], cost: 5, atk: 3, def: 3, rarity: 'rare', rapidite: true, typeLine: 'Créature — Dinosaure · Carnotaure', text: 'Rapidité.' })),
  predatrice({ id: 'ombre-des-marais', name: 'Ombre des marais', element: 'tenebres', cost: 5, atk: 4, def: 4, rarity: 'rare', activation: { nom: 'Souffle de tourbière', cible: 'aucune', effet: { type: 'poison', cible: 'creatures-adverses', degats: 1, tours: 2, porteeGlobale: true } }, typeLine: 'Créature — Dinosaure · Chasseur nocturne', arrivee: { type: 'degats', amount: 2, cible: 'creature' }, text: 'Quand l’Ombre arrive : elle inflige 2 dégâts à une créature ciblée. Activation — Son souffle empoisonne toutes les créatures adverses.' }),
  predatrice({ id: 'carnivore-des-cendres', name: 'Carnivore des cendres', cost: 5, atk: 5, def: 3, rarity: 'rare', rapidite: true, typeLine: 'Créature — Dinosaure · Carnivore', text: 'Rapidité.' }),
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
  colosse(croissanceSauvage({ id: 'jeune-triceratops-des-dunes', name: 'Jeune tricératops des dunes', cost: 2, atk: 2, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Tricératops', text: '' })),
  colosse({ id: 'stegosaure-des-marais', name: 'Stégosaure des marais', element: 'eau', cost: 3, atk: 2, def: 4, rarity: 'commune', defenseur: true, typeLine: 'Créature — Dinosaure · Stégosaure', text: 'Défenseur.' }),
  colosse(croissanceSauvage({ id: 'sauropode-des-fougeres', name: 'Sauropode des fougères', element: 'eau', cost: 3, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Sauropode', text: '' })),
  colosse({ id: 'pachycephalosaure-des-lianes', name: 'Pachycéphalosaure des lianes', cost: 3, atk: 3, def: 2, rarity: 'commune', typeLine: 'Créature — Dinosaure · Pachycéphalosaure', text: '' }),
  colosse({ id: 'parasaurolophe-des-marais', name: 'Parasaurolophe des marais', element: 'eau', cost: 3, atk: 2, def: 3, rarity: 'commune', typeLine: 'Créature — Dinosaure · Parasaurolophe', arrivee: { type: 'soin', amount: 2 }, text: 'Quand le Parasaurolophe arrive : vous gagnez 2 points de vie.' }),
  colosse({ id: 'camptosaure-du-couvert', name: 'Camptosaure du couvert', colors: ['sable', 'eau'], cost: 2, atk: 1, def: 3, rarity: 'commune', defenseur: true, typeLine: 'Créature — Dinosaure · Camptosaure', text: 'Défenseur.' }),
  colosse({ id: 'triceratops-du-sous-bois', name: 'Tricératops du sous-bois', cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', defenseur: true, typeLine: 'Créature — Dinosaure · Tricératops', text: 'Défenseur.' }),
  colosse({ id: 'ankylosaure-aux-plaques-d-ambre', name: 'Ankylosaure aux plaques d’ambre', colors: ['sable', 'eau'], cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', bouclierInitial: true, typeLine: 'Créature — Dinosaure · Ankylosaure', text: 'Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  colosse(croissanceSauvage({ id: 'diplodocus-des-fougeres', name: 'Diplodocus des fougères', element: 'eau', cost: 5, atk: 4, def: 4, rarity: 'inhabituelle', typeLine: 'Créature — Dinosaure · Diplodocus', text: '' })),
  colosse({ id: 'brachiosaure-des-mares', name: 'Brachiosaure des mares', element: 'eau', cost: 5, atk: 4, def: 6, rarity: 'inhabituelle', defenseur: true, typeLine: 'Créature — Dinosaure · Brachiosaure', arrivee: { type: 'soin', amount: 3 }, text: 'Défenseur. Quand le Brachiosaure arrive : vous gagnez 3 points de vie.' }),
  colosse({ id: 'stegosaure-cuirasse', name: 'Stégosaure cuirassé', cost: 5, atk: 4, def: 6, rarity: 'rare', defenseur: true, bouclierInitial: true, typeLine: 'Créature — Dinosaure · Stégosaure', text: 'Défenseur. Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe.' }),
  colosse({ id: 'sauropode-des-arbres', name: 'Sauropode des arbres', element: 'eau', cost: 6, atk: 5, def: 7, rarity: 'rare', defenseur: true, typeLine: 'Créature — Dinosaure · Sauropode', text: 'Défenseur.' }),
  colosse(croissanceSauvage({ id: 'triceratops-du-dernier-rempart', name: 'Tricératops du dernier rempart', colors: ['sable', 'eau'], cost: 5, atk: 4, def: 5, rarity: 'rare', contreAttaque: true, typeLine: 'Créature — Dinosaure · Tricératops', text: 'Contre-attaque — Il riposte aux attaques et aux effets de créature adverses sur leur source.' })),
  colosse({ id: 'titanosaure-de-la-canopee', name: 'Titanosaure de la canopée', colors: ['sable', 'eau'], cost: 8, atk: 7, def: 8, rarity: 'mythique', overkill: true, activation: { nom: 'Fange du colosse', cible: 'aucune', effet: { type: 'degats', amount: 1, cible: 'toutes-creatures', inclutAllies: true, exclutSites: true, porteeGlobale: true, poison: { degats: 1, tours: 2 } } }, typeLine: 'Créature légendaire — Dinosaure · Titanosaure', text: 'Overkill — L’excédent de sa force au-delà des bloqueurs perce jusqu’au sorcier adverse. Activation — Il inflige 1 dégât à toutes les créatures des deux camps, puis empoisonne les survivantes.' }),
  colosse({ id: 'roi-des-colosses-forestiers', name: 'Roi des colosses forestiers', colors: ['sable', 'eau'], cost: 7, atk: 5, def: 8, rarity: 'mythique', typeLine: 'Créature légendaire — Dinosaure · Souverain', aura: { type: 'buff-autres', atk: 1, def: 1, saufSoi: true, camps: 'camp' }, text: 'Tant que le Roi est en jeu, vos autres créatures gagnent +1/+1.' }),
]);

export const RPG_COLOSSES_CREATURES = Object.freeze(
  RPG_COLOSSES_FICHES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_COLOSSES_MAGIES = Object.freeze(
  RPG_COLOSSES_FICHES.filter(({ kind }) => kind === 'magie'),
);
export const RPG_COLOSSES_CARTES = RPG_COLOSSES_FICHES;

/** Reptiles marins et faune du large : pas des dinosaures, donc aucun
 * renforcement ni Poison implicite. Tous les effets utilisent les règles communes. */
const marine = (definition) => creerFiche(RPG_MONDE_SAUVAGE_SET_IDS.marees, 'eau', {
  ...definition,
  regeneration: 1,
  text: [definition.text, 'Régénération — Au début de votre tour, cette créature récupère 1 PV, sans dépasser ses PV maximums.']
    .filter(Boolean).join(' '),
});
export const RPG_MAREES_CARTES = Object.freeze([
  marine({ id: 'ammonite-des-recifs', name: 'Ammonite des récifs', cost: 1, atk: 1, def: 3, rarity: 'commune', defenseur: true, typeLine: 'Créature — Mollusque · Ammonite', text: 'Défenseur.' }),
  marine({ id: 'nautile-des-hauts-fonds', name: 'Nautile des hauts-fonds', cost: 2, atk: 1, def: 3, rarity: 'commune', bouclierInitial: true, typeLine: 'Créature — Mollusque · Nautile', text: 'Bouclier — Bloque le premier effet de créature adverse qui le touche.' }),
  marine({ id: 'hippocampe-des-herbiers', name: 'Hippocampe des herbiers', cost: 2, atk: 2, def: 2, rarity: 'commune', arrivee: { type: 'soin', amount: 1 }, typeLine: 'Créature — Poisson · Hippocampe', text: 'À son arrivée, vous gagnez 1 PV.' }),
  marine({ id: 'meduse-des-eaux-noires', name: 'Méduse des eaux noires', cost: 2, atk: 1, def: 3, rarity: 'commune', poison: { degats: 1, tours: 2 }, typeLine: 'Créature — Méduse', text: 'Poison — Les créatures blessées subissent 1 dégât au début de leurs 2 prochains tours.' }),
  marine({ id: 'murene-des-failles', infiltration: true, name: 'Murène des failles', cost: 3, atk: 3, def: 2, rarity: 'commune', rapidite: true, typeLine: 'Créature — Poisson · Murène', text: 'Rapidité. Infiltration.' }),
  marine({ id: 'ichtyosaure-des-vagues', furie: 1, furieGains: { poison: { degats: 1, tours: 2 }, degradation: { tours: 2 } }, name: 'Ichtyosaure des vagues', cost: 3, atk: 3, def: 3, rarity: 'commune', typeLine: 'Créature — Reptile marin · Ichtyosaure', text: 'Furie — Tant qu’il est blessé, il gagne +1/+0, Poison et Dégradation. Poison — Les créatures blessées subissent 1 dégât au début de leurs 2 prochains tours. Dégradation — Les créatures blessées subissent -1/-1 au début de leurs 2 prochains tours, sans descendre sous 1 PV ni 1 de défense.' }),
  marine({ id: 'crabe-des-epaves', name: 'Crabe des épaves', cost: 3, atk: 2, def: 4, rarity: 'commune', defenseur: true, contreAttaque: true, typeLine: 'Créature — Crustacé · Crabe', text: 'Défenseur. Contre-attaque — Riposte aux attaques et aux effets de créature adverses.' }),
  marine({ id: 'raie-des-profondeurs', name: 'Raie des profondeurs', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle', poison: { degats: 1, tours: 2 }, typeLine: 'Créature — Poisson · Raie', text: 'Poison — Les créatures blessées subissent 1 dégât au début de leurs 2 prochains tours.' }),
  marine({ id: 'plesiosaure-du-detroit', name: 'Plésiosaure du détroit', cost: 4, atk: 3, def: 5, rarity: 'inhabituelle', defenseur: true, typeLine: 'Créature — Reptile marin · Plésiosaure', text: 'Défenseur.' }),
  marine({ id: 'tortue-des-sanctuaires', name: 'Tortue des sanctuaires', cost: 4, atk: 2, def: 5, rarity: 'inhabituelle', defenseur: true, bouclierInitial: true, typeLine: 'Créature — Reptile marin · Tortue', text: 'Défenseur. Bouclier — Bloque le premier effet de créature adverse qui la touche.' }),
  marine({ id: 'sirene-des-brumes', name: 'Sirène des brumes', cost: 4, atk: 3, def: 4, rarity: 'inhabituelle', arrivee: { type: 'soin', amount: 2 }, typeLine: 'Créature — Sirène · Veilleuse', text: 'À son arrivée, vous gagnez 2 PV.' }),
  marine({ id: 'serpent-des-tempetes', furie: 2, furieGains: { poison: { degats: 1, tours: 2 }, degradation: { tours: 2 } }, name: 'Serpent des tempêtes', cost: 6, atk: 5, def: 6, rarity: 'rare', overkill: true, typeLine: 'Créature — Serpent marin', text: 'Overkill — L’excédent de sa force traverse les bloqueurs et touche le sorcier adverse. Furie — Tant qu’il est blessé, il gagne +2/+0, Poison et Dégradation. Poison — Les créatures blessées subissent 1 dégât au début de leurs 2 prochains tours. Dégradation — Les créatures blessées subissent -1/-1 au début de leurs 2 prochains tours, sans descendre sous 1 PV ni 1 de défense.' }),
  marine({ id: 'pieuvre-des-ruines', name: 'Pieuvre des ruines', cost: 5, atk: 4, def: 5, rarity: 'rare', contreAttaque: true, typeLine: 'Créature — Mollusque · Pieuvre', text: 'Contre-attaque — Riposte aux attaques et aux effets de créature adverses.' }),
  marine({ id: 'gardienne-du-corail', clairvoyance: true, name: 'Gardienne du corail', cost: 5, atk: 3, def: 6, rarity: 'rare', aura: { type: 'buff-autres', atk: 0, def: 1, saufSoi: true, camps: 'camp' }, typeLine: 'Créature — Sirène · Gardienne', text: 'Clairvoyance. Vos créatures adjacentes gagnent +0/+1.' }),
  marine({ id: 'kraken-des-eaux-anciennes', name: 'Kraken des eaux anciennes', cost: 7, atk: 6, def: 7, rarity: 'mythique', overkill: true, contreAttaque: true, typeLine: 'Créature légendaire — Mollusque · Kraken', text: 'Overkill. Contre-attaque — Riposte aux attaques et aux effets de créature adverses.' }),
  marine({ id: 'leviathan-des-marees', name: 'Léviathan des marées', cost: 7, atk: 5, def: 8, rarity: 'mythique', aura: { type: 'buff-autres', atk: 1, def: 1, saufSoi: true, camps: 'camp' }, typeLine: 'Créature légendaire — Serpent marin · Souverain', text: 'Vos créatures adjacentes gagnent +1/+1.' }),
]);
export const RPG_MAREES_CREATURES = RPG_MAREES_CARTES;

export const RPG_TOUR_SAUVAGE_CARTES = Object.freeze([
  ...RPG_NATURE_CARTES,
  ...RPG_PREDATEURS_CARTES,
  ...RPG_COLOSSES_CARTES,
  ...RPG_MAREES_CARTES,
]);
export const RPG_TOUR_SAUVAGE_CREATURES = Object.freeze(
  RPG_TOUR_SAUVAGE_CARTES.filter(({ kind }) => kind !== 'magie'),
);
export const RPG_TOUR_SAUVAGE_MAGIES = Object.freeze(
  RPG_TOUR_SAUVAGE_CARTES.filter(({ kind }) => kind === 'magie'),
);
export const RPG_TOUR_SAUVAGE_JETONS = Object.freeze([]);

const tripler = (ids) => ids.flatMap((id) => [id, id, id]);
// Les derniers paliers reçoivent aussi une seconde copie de leur première figure mythique.
const deck = (ids, mythiques = []) => Object.freeze([...tripler(ids), ...mythiques, ...mythiques.slice(0, 1)]);

/** Trois decks IA de 30 cartes par tour, avec la densité de menaces qui monte au sommet. */
export const RPG_TOUR_SAUVAGE_DECKS = Object.freeze({
  'sylve-eclaireuse': deck([
    'eclaireur-des-racines', 'faon-des-mousses', 'garde-des-fougeres',
    'herboriste-des-marais', 'chouette-de-la-canopee', 'lynx-des-ronces',
    'cueilletteuse-de-lichens', 'druidesse-des-clairieres', 'archere-des-cimes',
    'cerf-des-lianes',
  ]),
  'sylve-gardiennes': deck([
    'faon-des-mousses', 'garde-des-fougeres', 'herboriste-des-marais',
    'sentinelle-du-chene', 'cerf-des-lianes', 'druidesse-des-clairieres',
    'veilleur-des-lianes', 'gardienne-des-marais', 'ancien-du-ruisseau',
    'archere-des-cimes',
  ]),
  'sylve-ancien': deck([
    'garde-des-fougeres', 'herboriste-des-marais', 'archere-des-cimes',
    'sentinelle-du-chene', 'cerf-des-lianes', 'druidesse-des-clairieres',
    'veilleur-des-lianes', 'gardienne-des-marais', 'ancien-du-ruisseau',
  ], ['ancien-des-frondaisons', 'veyra-cle-des-terres']),
  'canopee-meute': deck([
    'raptor-des-epines', 'troodon-des-fougeres', 'compsognathe-de-la-canopee',
    'dromeosaure-cendreux', 'allosaure-des-racines', 'dilophosaure-noir',
    'charognard-des-lianes', 'ceratosaure-au-venin-noir', 'raptor-a-crete-rouge',
    'harceleur-des-sous-bois',
  ]),
  'canopee-chasse': deck([
    'troodon-des-fougeres', 'dromeosaure-cendreux', 'allosaure-des-racines',
    'dilophosaure-noir', 'raptor-a-crete-rouge', 'carnotaure-de-la-canopee',
    'ceratosaure-au-venin-noir', 'harceleur-des-sous-bois', 'carnivore-des-cendres',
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
    'camptosaure-du-couvert', 'ankylosaure-aux-plaques-d-ambre', 'triceratops-du-sous-bois',
    'brachiosaure-des-mares',
  ]),
  'sous-bois-rempart': deck([
    'ankylosaure-des-roseaux', 'stegosaure-des-marais', 'sauropode-des-fougeres',
    'camptosaure-du-couvert', 'triceratops-du-sous-bois', 'ankylosaure-aux-plaques-d-ambre',
    'diplodocus-des-fougeres', 'brachiosaure-des-mares', 'pachycephalosaure-des-lianes',
    'parasaurolophe-des-marais',
  ]),
  'sous-bois-roi': deck([
    'ankylosaure-des-roseaux', 'stegosaure-des-marais', 'sauropode-des-fougeres',
    'triceratops-du-sous-bois', 'ankylosaure-aux-plaques-d-ambre', 'diplodocus-des-fougeres',
    'brachiosaure-des-mares', 'stegosaure-cuirasse', 'sauropode-des-arbres',
  ], ['titanosaure-de-la-canopee', 'roi-des-colosses-forestiers']),
  'marees-recifs': deck([
    'ammonite-des-recifs', 'nautile-des-hauts-fonds', 'hippocampe-des-herbiers',
    'meduse-des-eaux-noires', 'murene-des-failles', 'ichtyosaure-des-vagues',
    'crabe-des-epaves', 'raie-des-profondeurs', 'plesiosaure-du-detroit', 'tortue-des-sanctuaires',
  ]),
  'marees-sanctuaire': deck([
    'nautile-des-hauts-fonds', 'hippocampe-des-herbiers', 'meduse-des-eaux-noires',
    'crabe-des-epaves', 'raie-des-profondeurs', 'plesiosaure-du-detroit',
    'tortue-des-sanctuaires', 'sirene-des-brumes', 'pieuvre-des-ruines', 'gardienne-du-corail',
  ]),
  'marees-leviathan': deck([
    'meduse-des-eaux-noires', 'murene-des-failles', 'raie-des-profondeurs',
    'plesiosaure-du-detroit', 'tortue-des-sanctuaires', 'sirene-des-brumes',
    'serpent-des-tempetes', 'pieuvre-des-ruines', 'gardienne-du-corail',
  ], ['kraken-des-eaux-anciennes', 'leviathan-des-marees']),
});

/** Les quatre tours de l’expédition, après la Tour des Souverains. */
export const RPG_MONDE_SAUVAGE_TOUR_IDS = Object.freeze([
  'tour-de-la-sylve',
  'tour-des-predateurs',
  'tour-des-colosses',
  'tour-des-marees',
]);

export const RPG_TOUR_SAUVAGE_ETAGE_IDS = Object.freeze([
  'sylve-1', 'sylve-2', 'sylve-3',
  'predateurs-1', 'predateurs-2', 'predateurs-3',
  'colosses-1', 'colosses-2', 'colosses-3',
  'marees-1', 'marees-2', 'marees-3',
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
      etageSauvage('sylve-1', 'Éclaireuse de la lisière', 'Vigie du rivage boisé', 'sylve-eclaireuse', 24, 'prudent', 'Épines, venin et charges défendent la piste : le Faon garde l’unique répit.'),
      etageSauvage('sylve-2', 'Cercle des gardiennes', 'Défenseuses des clairières', 'sylve-gardiennes', 25, 'controle', 'Les défenseurs ripostent, le venin affaiblit et les racines frappent les intrus.'),
      etageSauvage('sylve-3', 'Ancien des frondaisons', 'Gardien de la grande Sylve', 'sylve-ancien', 26, 'equilibre', 'L’Ancien du ruisseau balaie les créatures adverses tandis que Veyra garde l’ultime soin.'),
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
      etageSauvage('predateurs-2', 'Chasseuse des épines', 'Traqueuse de la piste rouge', 'canopee-chasse', 28, 'controle', 'À distance et Rapidité ouvrent la piste aux carnivores de la canopée.'),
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
  tourSauvage(
    'tour-des-marees',
    'Le Sanctuaire des Marées',
    'sablier-conquete/tours/tour-des-marees-portrait.webp',
    'Au large de la côte orientale, une tour émerge des récifs. Traversez les bancs venimeux, franchissez le sanctuaire de corail et affrontez le Léviathan.',
    'tour-des-colosses',
    [
      etageSauvage('marees-1', 'Vigie des récifs', 'Gardienne du passage marin', 'marees-recifs', 33, 'prudent', 'Carapaces, contre-attaques et méduses empoisonnées défendent les hauts-fonds.'),
      etageSauvage('marees-2', 'Gardienne du corail', 'Veilleuse du sanctuaire englouti', 'marees-sanctuaire', 34, 'controle', 'Les soins et les carapaces prolongent la défense du sanctuaire.'),
      etageSauvage('marees-3', 'Léviathan des marées', 'Souverain du large', 'marees-leviathan', 35, 'equilibre', 'Le Kraken perce les défenses et le Léviathan renforce les créatures du large.'),
    ],
  ),
]);
