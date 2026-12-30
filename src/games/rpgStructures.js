/** Structures économiques : une par deck, choisie dans l'éditeur, hors des trente
 * cartes. Elle commence en jeu dans sa réserve (`camp.structure`), loin des
 * créatures : rien ne peut l'attaquer, la cibler ni la détruire.
 * Elle ne sert qu'à l'or : les cinq se valent, seuls le nom et l'image changent. */

/** Or versé à chaque tour, Structure ou non. */
export const RPG_REVENU_FIXE_OR = 1;
/** Prix du passage au niveau indiqué. */
export const RPG_STRUCTURE_PRIX = Object.freeze({ 2: 1, 3: 2, 4: 3, 5: 5, 6: 8 });
/** Or que la Structure ajoute au revenu fixe : 1, 2, 3, 5, 8 puis 10 or par tour
 * au total. Chaque revenu paie exactement le niveau suivant : en épargnant tout,
 * les niveaux 2 à 6 arrivent aux tours 1 à 5. */
export const RPG_STRUCTURE_OR = Object.freeze({ 1: 0, 2: 1, 3: 2, 4: 4, 5: 7, 6: 9 });
/** Revenu total d'un camp à ce niveau : c'est ce nombre que le joueur lit. */
export const rpgOrParTour = (niveau) => RPG_REVENU_FIXE_OR + (RPG_STRUCTURE_OR[niveau] ?? 0);

const enumerer = (valeurs) => valeurs.join(', ').replace(/, ([^,]+)$/, ' puis $1');
const NIVEAUX_PAYANTS = Object.keys(RPG_STRUCTURE_PRIX);

const definitions = [
  ['atelier-des-deniers-ardents', 'Atelier des deniers ardents', 'braise'],
  ['comptoir-des-marees', 'Comptoir des marées', 'eau'],
  ['echoppe-des-dinars', 'Échoppe des dinars', 'sable'],
  ['mine-des-deniers-givres', 'Mine des deniers givrés', 'neige'],
  ['tribut-des-cryptes', 'Tribut des cryptes', 'tenebres'],
];

export const RPG_STRUCTURES = definitions.map(([id, name, element]) => ({
  id, name, element, cost: 2, atk: 0, def: 5,
  kind: 'site', structure: true, rarity: 'inhabituelle',
  typeLine: 'Structure', art: id,
  site: { compteurs: 0, pv: 5, recompense: 'effets', effets: [], orParTour: 1, intervalleOr: 1, arts: { 0: id } },
  text: 'Améliorez-la pour gagner plus d’or à chaque tour.',
  detailsRegles: 'Une seule par deck, choisie dans l’éditeur de deck, en plus des 30 cartes. Les cinq rapportent autant. Elle est en jeu dès le début et ne peut être ni attaquée, ni ciblée, ni détruite. '
    + `Au NIV.1, vous recevez ${RPG_REVENU_FIXE_OR} or par tour, sans bonus. Une fois par tour, améliorez-la : les NIV.2 à 6 coûtent ${enumerer(Object.values(RPG_STRUCTURE_PRIX))} or. Vous recevez alors ${enumerer(NIVEAUX_PAYANTS.map(rpgOrParTour))} or au début de chacun de vos tours.`,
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
