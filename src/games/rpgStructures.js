/** Structures économiques : même famille technique que les Sites pour les
 * règles de placement et de non-combat, mais sans fouille ni protection.
 * Elles sont destructibles dès la pose et produisent au prochain début de tour.
 * Chacune renforce aussi en continu les créatures alliées de son élément.
 * Les préconstruits publics les intègrent, sans migrer les decks personnels. */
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
  text: `Au début de votre tour : gagnez 1 or. Vos créatures ${couleur} : ${bonusTexte}.`,
  detailsRegles: 'Au début de chacun de vos tours, gagnez 1 or par niveau. Une fois par tour, améliorez-la : niveau 2 pour 3 or, niveau 3 pour 5 or. Détruite, elle perd ses niveaux ; remplacée par une autre Structure, elle les transmet. Structure — Occupe une case et possède 5 PV. Ciblable et destructible dès son arrivée, sans compteurs d’Heures. Ne peut ni attaquer, ni bloquer, ni riposter. Le premier revenu est gagné au début de votre prochain tour. Le bonus dure tant que la Structure reste en jeu. En Conquête, cet or rejoint votre réserve commune et le bonus agit dans sa voie.',
}));
