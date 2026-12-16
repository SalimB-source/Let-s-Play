/** Sites élémentaires : les effets se résolvent automatiquement à la dernière
 * Heure. En Conquête, les effets de créatures et de vie concernent leur voie. */
const definitions = [
  ['forge-des-rois-cendres', 'La Forge des rois-cendres', 'braise', 3, 2, 8,
    'Inflige 2 dégâts à toutes les créatures adverses à son éveil ; vos créatures Braise gagnent +0/+1 tant que ce site reste en jeu.', [{ type: 'degats', cible: 'toutes-creatures', amount: 2, exclutSites: true }, { type: 'buff', element: 'braise', def: 1 }]],
  ['sanctuaire-du-phoenix', 'Le Sanctuaire du phénix', 'braise', 4, 3, 9,
    'Renvoyez en jeu une créature de coût 3 ou moins depuis votre cimetière ; son effet d’arrivée se déclenche. Vos créatures Braise gagnent +1 ATQ tant que ce site reste en jeu.', [{ type: 'reanimation', coutMax: 3 }, { type: 'buff', element: 'braise', atk: 1 }]],
  ['observatoire-des-marees', 'L’Observatoire des marées', 'eau', 3, 2, 7,
    'Soignez vos créatures de 3 PV et piochez une carte. Vos créatures Eau gagnent +0/+1 tant que ce site reste en jeu.', [{ type: 'soin-creatures', amount: 3, exclutSites: true }, { type: 'pioche', amount: 1 }, { type: 'buff', element: 'eau', def: 1 }]],
  ['abysses-des-sirens', 'Les Abysses des sirènes', 'eau', 4, 3, 10,
    'Les créatures adverses perdent 2 ATQ jusqu’à la fin de leur prochain tour. Vos créatures Eau gagnent +1 ATQ tant que ce site reste en jeu.', [{ type: 'debuff', cible: 'toutes-creatures', atk: -2, tours: 1, jusquaFinTourAdverse: true }, { type: 'buff', element: 'eau', atk: 1 }]],
  ['temple-des-dunes-sans-fin', 'Le Temple des dunes sans fin', 'sable', 3, 2, 12,
    'Vos créatures gagnent +2 ATQ jusqu’à la fin du tour. Vos créatures Sable gagnent +0/+1 tant que ce site reste en jeu.', [{ type: 'buff', cible: 'creatures-amies', atk: 2, tours: 1 }, { type: 'buff', element: 'sable', def: 1 }]],
  ['tombeau-des-soleils', 'Le Tombeau des soleils', 'sable', 4, 3, 9,
    'Choisissez une créature de votre cimetière et renvoyez-la en jeu ; son effet d’arrivée se déclenche. Vos créatures Sable gagnent +1 ATQ tant que ce site reste en jeu.', [{ type: 'reanimation' }, { type: 'buff', element: 'sable', atk: 1 }]],
  ['citadelle-du-dernier-hiver', 'La Citadelle du dernier hiver', 'neige', 4, 3, 12,
    'Gèle toutes les créatures adverses jusqu’à la fin de leur prochain tour. Vos créatures Neige gagnent +0/+1 tant que ce site reste en jeu.', [{ type: 'gel', cible: 'toutes-creatures', exclutSites: true }, { type: 'buff', element: 'neige', def: 1 }]],
  ['clairiere-des-neuf-givres', 'La Clairière des neuf givres', 'neige', 3, 2, 8,
    'Soignez vos créatures de 3 PV. Vos créatures Neige gagnent 8 % de chances supplémentaires de geler leur cible au combat tant que ce site reste en jeu.', [{ type: 'soin-creatures', amount: 3, exclutSites: true }, { type: 'buff', element: 'neige', gelCombatChance: 0.08 }]],
  ['necropole-des-noms-perdus', 'La Nécropole des noms perdus', 'tenebres', 4, 3, 11,
    'Les créatures adverses subissent -2/-2 jusqu’à la fin de leur prochain tour. Vos créatures Ténèbres gagnent +0/+1 tant que ce site reste en jeu.', [{ type: 'debuff', cible: 'toutes-creatures', atk: -2, def: -2, minimum: 1, tours: 1, jusquaFinTourAdverse: true }, { type: 'buff', element: 'tenebres', def: 1 }]],
  ['puits-de-la-lune-noire', 'Le Puits de la lune noire', 'tenebres', 3, 2, 7,
    'Inflige 4 dégâts au sorcier adverse et soigne le vôtre de 4 PV. Vos créatures Ténèbres gagnent +1 ATQ tant que ce site reste en jeu.', [{ type: 'soin', amount: 4 }, { type: 'degats', cible: 'sorcier', amount: 4 }, { type: 'buff', element: 'tenebres', atk: 1 }]],
];

// Chaque peinture d'étape est indexée par les Heures restantes, comme Bimini
// et Lima : la dernière Heure résout le site avant qu'une étape 0 soit visible.
const ARTS_PAR_ETAPE = {
  'forge-des-rois-cendres': { 1: 'forge-des-rois-cendres-1' },
  'sanctuaire-du-phoenix': { 2: 'sanctuaire-du-phoenix-2', 1: 'sanctuaire-du-phoenix-1' },
  'observatoire-des-marees': { 1: 'observatoire-des-marees-1' },
  'abysses-des-sirens': { 2: 'abysses-des-sirens-2', 1: 'abysses-des-sirens-1' },
  'temple-des-dunes-sans-fin': { 1: 'temple-des-dunes-sans-fin-1' },
  'tombeau-des-soleils': { 2: 'tombeau-des-soleils-2', 1: 'tombeau-des-soleils-1' },
  'citadelle-du-dernier-hiver': { 2: 'citadelle-du-dernier-hiver-2', 1: 'citadelle-du-dernier-hiver-1' },
  'clairiere-des-neuf-givres': { 1: 'clairiere-des-neuf-givres-1' },
  'necropole-des-noms-perdus': { 2: 'necropole-des-noms-perdus-2', 1: 'necropole-des-noms-perdus-1' },
  'puits-de-la-lune-noire': { 1: 'puits-de-la-lune-noire-1' },
};

/** Progression de l'éveil visuel, sans modifier les Heures du moteur. */
export function rpgEtapeVisuelleSite(carte, entite) {
  if (carte?.kind !== 'site' || !carte.site) return 0;
  if (entite?.siteEveille) return 2;
  if (!Number.isFinite(entite?.heures?.restants)) return 0;
  return Math.max(0, Math.min(2, carte.site.compteurs - entite.heures.restants));
}

const SITES_ELEMENTAIRES = definitions.map(([id, name, element, cost, compteurs, pv, effetTexte, effets]) => ({
  id, name, element, cost, atk: 0, def: 0, kind: 'site', rarity: 'mythique',
  typeLine: 'Site légendaire', art: id,
  site: { compteurs, pv, recompense: 'effets', effets, arts: { [compteurs]: id, ...ARTS_PAR_ETAPE[id] } },
  text: `Au dernier : ${effetTexte} Site — Posez-le sur une case libre avec ${compteurs} compteurs d’Heures ; retirez-en un au début de chacun de vos tours. Il ne peut ni attaquer ni riposter et reste protégé jusqu’à son éveil, avec ${pv} PV, où il devient ciblable et destructible. Son petit bonus élémentaire reste actif après l’éveil. Vous pouvez le sacrifier pendant votre tour. En Conquête, les effets sur les créatures et la vie agissent dans la voie du site.`,
}));

// Chaque trésor commence à produire après son éveil, jamais pendant la fouille.
const sitesOr = [
  ['forge-des-monnaies-ardentes', 'La Forge des monnaies ardentes', 'braise', 4, 3, 9, 1, 1],
  ['epave-des-tributs-engloutis', 'L’Épave des tributs engloutis', 'eau', 3, 2, 7, 1, 1],
  ['caravansarail-des-dinars', 'Le Caravansérail des dinars', 'sable', 4, 2, 8, 1, 1],
  ['mine-du-roi-sous-la-glace', 'La Mine du roi sous la glace', 'neige', 5, 3, 11, 1, 1],
];
export const RPG_SITES_LEGENDAIRES = [...SITES_ELEMENTAIRES, ...sitesOr.map(([id, name, element, cost, compteurs, pv, orParTour, intervalleOr]) => ({
  id, name, element, cost, atk: 0, def: 0, kind: 'site', rarity: 'rare', typeLine: 'Site légendaire', art: id,
  site: { compteurs, pv, recompense: 'effets', effets: [], orParTour, intervalleOr, arts: { [compteurs]: id, 1: id, 0: id } },
  text: `Au dernier : ce site s’éveille avec ${pv} PV ; gagnez ensuite ${orParTour} pièce d’or au début de chacun de vos tours suivants, tant qu’il reste en jeu. Site — Posez-le sur une case libre avec ${compteurs} compteurs d’Heures ; retirez-en un au début de chacun de vos tours. Protégé jusqu’à son éveil puis ciblable et destructible, il ne peut ni attaquer ni riposter et peut être sacrifié pendant votre tour. En Conquête, son or appartient à votre réserve commune.`,
}))];
