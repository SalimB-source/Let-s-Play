/** Sites élémentaires : les effets se résolvent automatiquement à la dernière
 * Heure. En Conquête, les effets de créatures et de vie concernent leur voie. */
const definitions = [
  ['forge-des-rois-cendres', 'La Forge des rois-cendres', 'braise', 3, 2, 8,
    'Inflige 2 dégâts à chaque créature adverse ; vos créatures gagnent +1/+0 tant que ce site est en jeu.', [{ type: 'degats', cible: 'toutes-creatures', amount: 2, exclutSites: true }, { type: 'buff', atk: 1 }]],
  ['sanctuaire-du-phoenix', 'Le Sanctuaire du phénix', 'braise', 4, 3, 9,
    'Vos créatures gagnent +2/+1 tant que ce site est en jeu.', [{ type: 'buff', atk: 2, def: 1 }]],
  ['observatoire-des-marees', 'L’Observatoire des marées', 'eau', 3, 2, 7,
    'Piochez une carte et soignez vos créatures de 2 PV ; vos créatures gagnent +0/+1 tant que ce site est en jeu.', [{ type: 'pioche', amount: 1 }, { type: 'soin-creatures', amount: 2, exclutSites: true }, { type: 'buff', def: 1 }]],
  ['abysses-des-sirens', 'Les Abysses des sirènes', 'eau', 4, 3, 10,
    'Les créatures adverses gagnent -2/+0 tant que ce site est en jeu, sans descendre sous 1.', [{ type: 'buff', cible: 'creatures-adverses', atk: -2, minimum: 1 }]],
  ['temple-des-dunes-sans-fin', 'Le Temple des dunes sans fin', 'sable', 3, 2, 12,
    'Vos créatures gagnent +1/+2 tant que ce site est en jeu.', [{ type: 'buff', atk: 1, def: 2 }]],
  ['tombeau-des-soleils', 'Le Tombeau des soleils', 'sable', 4, 3, 9,
    'Piochez deux cartes et soignez vos créatures de 1 PV ; vos créatures gagnent +1/+0 tant que ce site est en jeu.', [{ type: 'pioche', amount: 2 }, { type: 'soin-creatures', amount: 1, exclutSites: true }, { type: 'buff', atk: 1 }]],
  ['citadelle-du-dernier-hiver', 'La Citadelle du dernier hiver', 'neige', 4, 3, 12,
    'Les créatures adverses subissent 1 dégât et sont gelées jusqu’à la fin de leur prochain tour ; elles gagnent -1/+0 tant que ce site est en jeu, sans descendre sous 1.', [{ type: 'gel', cible: 'toutes-creatures', degats: 1, exclutSites: true }, { type: 'buff', cible: 'creatures-adverses', atk: -1, minimum: 1 }]],
  ['clairiere-des-neuf-givres', 'La Clairière des neuf givres', 'neige', 3, 2, 8,
    'Soignez vos créatures de 3 PV ; elles gagnent +0/+1 tant que ce site est en jeu.', [{ type: 'soin-creatures', amount: 3, exclutSites: true }, { type: 'buff', atk: 0, def: 1 }]],
  ['necropole-des-noms-perdus', 'La Nécropole des noms perdus', 'tenebres', 4, 3, 11,
    'Les créatures adverses gagnent -1/-1 tant que ce site est en jeu, sans descendre sous 1 ; piochez une carte.', [{ type: 'buff', cible: 'creatures-adverses', atk: -1, def: -1, minimum: 1 }, { type: 'pioche', amount: 1 }]],
  ['puits-de-la-lune-noire', 'Le Puits de la lune noire', 'tenebres', 3, 2, 7,
    'Inflige 2 dégâts au sorcier adverse et vous rend 2 PV ; vos créatures gagnent +1/+0 tant que ce site est en jeu.', [{ type: 'soin', amount: 2 }, { type: 'degats', cible: 'sorcier', amount: 2 }, { type: 'buff', atk: 1 }]],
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
  text: `Au dernier : ${effetTexte} Site — Posez-le sur une case libre avec ${compteurs} compteurs d’Heures ; retirez-en un au début de chacun de vos tours. Il ne peut ni attaquer ni riposter et reste protégé jusqu’à son éveil, avec ${pv} PV, où il devient ciblable et destructible. Ses effets continus sont actifs après l’éveil. Vous pouvez le sacrifier pendant votre tour. En Conquête, les effets sur les créatures et la vie agissent dans la voie du site.`,
}));

// Chaque trésor commence à produire après son éveil, jamais pendant la fouille.
const sitesOr = [
  ['forge-des-monnaies-ardentes', 'La Forge des monnaies ardentes', 'braise', 4, 3, 9, 1, 1],
  ['epave-des-tributs-engloutis', 'L’Épave des tributs engloutis', 'eau', 3, 2, 7, 1, 2],
  ['caravansarail-des-dinars', 'Le Caravansérail des dinars', 'sable', 4, 2, 8, 1, 2],
  ['mine-du-roi-sous-la-glace', 'La Mine du roi sous la glace', 'neige', 5, 3, 11, 1, 1],
];
export const RPG_SITES_LEGENDAIRES = [...SITES_ELEMENTAIRES, ...sitesOr.map(([id, name, element, cost, compteurs, pv, orParTour, intervalleOr]) => ({
  id, name, element, cost, atk: 0, def: 0, kind: 'site', rarity: 'rare', typeLine: 'Site légendaire', art: id,
  site: { compteurs, pv, recompense: 'effets', effets: [], orParTour, intervalleOr, arts: { [compteurs]: id, 1: id, 0: id } },
  text: `Au dernier : ce site s’éveille avec ${pv} PV ; gagnez ensuite ${orParTour} pièce d’or ${intervalleOr === 1 ? 'au début de chacun de vos tours suivants' : 'un tour sur deux, à partir de votre deuxième tour suivant'}, tant qu’il reste en jeu. Site — Posez-le sur une case libre avec ${compteurs} compteurs d’Heures ; retirez-en un au début de chacun de vos tours. Protégé jusqu’à son éveil puis ciblable et destructible, il ne peut ni attaquer ni riposter et peut être sacrifié pendant votre tour. En Conquête, son or appartient à votre réserve commune.`,
}))];
