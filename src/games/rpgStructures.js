/** Structures économiques : même famille technique que les Sites pour les
 * règles de placement et de non-combat, mais sans fouille ni protection.
 * Elles sont destructibles dès la pose et produisent au prochain début de tour.
 * Les préconstruits publics les intègrent, sans migrer les decks personnels. */
const definitions = [
  ['atelier-des-deniers-ardents', 'Atelier des deniers ardents', 'braise'],
  ['comptoir-des-marees', 'Comptoir des marées', 'eau'],
  ['echoppe-des-dinars', 'Échoppe des dinars', 'sable'],
  ['mine-des-deniers-givres', 'Mine des deniers givrés', 'neige'],
  ['tribut-des-cryptes', 'Tribut des cryptes', 'tenebres'],
];

export const RPG_STRUCTURES = definitions.map(([id, name, element]) => ({
  id, name, element, cost: 2, atk: 0, def: 3,
  kind: 'site', structure: true, rarity: 'inhabituelle',
  typeLine: 'Structure', art: id,
  site: { compteurs: 0, pv: 3, recompense: 'effets', effets: [], orParTour: 1, intervalleOr: 1, arts: { 0: id } },
  text: 'Au début de votre tour : gagnez 1 or. Ne combat pas.',
  detailsRegles: 'Au début de chacun de vos tours, gagnez 1 or. Structure — Occupe une case et possède 3 PV. Ciblable et destructible dès son arrivée, sans compteurs d’Heures. Ne peut ni attaquer, ni bloquer, ni riposter. Le premier revenu est gagné au début de votre prochain tour. En Conquête, cet or rejoint votre réserve commune.',
}));
