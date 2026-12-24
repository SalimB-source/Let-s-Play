/** Structures économiques : une par deck, choisie dans l'éditeur, hors des vingt
 * cartes. Elle commence en jeu dans sa réserve (`camp.structure`), loin des
 * créatures : rien ne peut l'attaquer, la cibler ni la détruire.
 * Chacune renforce aussi en continu les créatures alliées de son élément. */
const definitions = [
  ['atelier-des-deniers-ardents', 'Atelier des deniers ardents', 'braise', 'Braise', { atk: 1 }, '+1 ATQ'],
  ['comptoir-des-marees', 'Comptoir des marées', 'eau', 'Eau', { def: 1 }, '+0/+1'],
  ['echoppe-des-dinars', 'Échoppe des dinars', 'sable', 'Sable', { esquiveChance: 0.08 }, '+8 % d’Esquive'],
  ['mine-des-deniers-givres', 'Mine des deniers givrés', 'neige', 'Neige', { gelCombatChance: 0.08 }, '+8 % de geler au combat'],
  ['tribut-des-cryptes', 'Tribut des cryptes', 'tenebres', 'Ténèbres', { coupCritiqueChance: 0.08 }, '+8 % de Coup critique'],
];

export const RPG_STRUCTURES = definitions.map(([id, name, element, couleur, bonus, bonusTexte]) => ({
  id, name, element, cost: 2, atk: 0, def: 5,
  kind: 'site', structure: true, rarity: 'inhabituelle',
  typeLine: 'Structure', art: id,
  site: { compteurs: 0, pv: 5, recompense: 'effets', effets: [{ type: 'buff', element, ...bonus }], orParTour: 1, intervalleOr: 1, arts: { 0: id } },
  text: `Vos créatures ${couleur} : ${bonusTexte}.`,
  detailsRegles: 'Une seule par deck, choisie dans l’éditeur de deck, en plus des 20 cartes. Elle est en jeu dès le début et ne peut être ni attaquée, ni ciblée, ni détruite. Au niveau 1, elle ne rapporte pas d’or. Une fois par tour, améliorez-la : 2 or pour le niveau 2, 4 pour le niveau 3, 6 pour le niveau 4. Elle rapporte alors 1, 2 puis 3 or au début de chacun de vos tours.',
}));

/** Deux communes par Structure : elles prennent sa place dans les listes d'avant,
 * et rejoignent la collection de qui possédait la Structure. */
export const RPG_STRUCTURE_REMPLACANTES = Object.freeze({
  'atelier-des-deniers-ardents': Object.freeze(['hatamoto-des-cendres', 'ashigaru-des-braises']),
  'comptoir-des-marees': Object.freeze(['veilleuse-des-citernes', 'porteuse-de-cruches']),
  'echoppe-des-dinars': Object.freeze(['gardienne-des-portes-de-sable', 'chien-du-guet']),
  'mine-des-deniers-givres': Object.freeze(['loup-des-neiges', 'guerrier-au-bouclier-rond']),
  'tribut-des-cryptes': Object.freeze(['scarabee-du-natron', 'porteur-de-la-plume']),
});

/** La liste sans ses Structures : chacune laisse sa place à une commune de son
 * élément, deux exemplaires au plus. Une liste sans Structure ressort égale. */
export function rpgSansStructures(ids) {
  const nombre = (id, liste) => liste.filter((autre) => autre === id).length;
  const resultat = [...ids];
  resultat.forEach((id, index) => {
    const choix = RPG_STRUCTURE_REMPLACANTES[id];
    if (!choix) return;
    resultat[index] = [...choix].sort((a, b) => nombre(a, resultat) - nombre(b, resultat))
      .find((carte) => nombre(carte, resultat) < 2) ?? null;
  });
  return resultat.filter(Boolean);
}
