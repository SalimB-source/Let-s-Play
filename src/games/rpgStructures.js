/** Structures économiques : une par deck, choisie dans l'éditeur, hors des trente
 * cartes. Elle commence en jeu dans sa réserve (`camp.structure`), loin des
 * créatures : rien ne peut l'attaquer, la cibler ni la détruire.
 * Les cinq rapportent autant d’or ; au niveau 6, chacune soutient les créatures
 * alliées avec un bonus continu propre à son élément. */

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

/** Bonus de camp entier : jamais une arrivée ni un gain répété par tour. */
const bonusNiveau6 = {
  braise: { atk: 2, texte: 'Vos créatures gagnent +2/+0.' },
  eau: { def: 2, texte: 'Vos créatures gagnent +0/+2.' },
  sable: { atk: 1, def: 1, texte: 'Vos créatures gagnent +1/+1.' },
  neige: { def: 1, gelCombatChance: 0.2, texte: 'Vos créatures gagnent +0/+1 et 20 % de chance de geler leur adversaire avant les blessures de combat.' },
  tenebres: { atk: 1, coupCritiqueChance: 0.15, texte: 'Vos créatures gagnent +1/+0 et +15 points de chance de Coup critique (dégâts ×2).' },
};

export const RPG_STRUCTURES = definitions.map(([id, name, element]) => ({
  id, name, element, cost: 2, atk: 0, def: 5,
  kind: 'site', structure: true, rarity: 'inhabituelle',
  typeLine: 'Structure', art: id,
  bonusNiveau6: { ...bonusNiveau6[element], type: 'buff', cible: 'creatures-alliees' },
  site: { compteurs: 0, pv: 5, recompense: 'effets', effets: [], orParTour: 1, intervalleOr: 1, arts: { 0: id } },
  text: `Améliorez-la pour gagner plus d’or à chaque tour. NIV.6 — ${bonusNiveau6[element].texte}`,
  detailsRegles: 'Une seule par deck, choisie dans l’éditeur de deck, en plus des 30 cartes. Les cinq rapportent autant. Elle est en jeu dès le début et ne peut être ni attaquée, ni ciblée, ni détruite. '
    + `Au NIV.1, vous recevez ${RPG_REVENU_FIXE_OR} or par tour, sans bonus. Une fois par tour, améliorez-la : les NIV.2 à 6 coûtent ${enumerer(Object.values(RPG_STRUCTURE_PRIX))} or. Vous recevez alors ${enumerer(NIVEAUX_PAYANTS.map(rpgOrParTour))} or au début de chacun de vos tours. Au NIV.6 : ${bonusNiveau6[element].texte} Ce bonus continu s’applique immédiatement aux créatures alliées présentes et futures, de toutes couleurs et dans toutes les voies en Conquête, tant que votre Structure est en jeu au NIV.6. Il ne se cumule pas à chaque tour et n’affecte ni les ennemis ni les Sites. Le Silence d’une créature suspend ce bonus sur elle.`,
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

/** Réserve exclusive des gardiens du Monde sauvage, hors catalogue joueur. */
export const RPG_STRUCTURE_NATURE = Object.freeze({
  id: 'coeur-du-monde-sauvage', name: 'Cœur du Monde sauvage', element: 'nature', aiOnly: true,
  kind: 'site', structure: true, rarity: 'mythique', typeLine: 'Structure — Nature',
  art: 'coeur-du-monde-sauvage', cost: 2, atk: 0, def: 5,
  niveauMaxStructure: 10,
  prixStructure: Object.freeze({ ...RPG_STRUCTURE_PRIX, 7: 10, 8: 10, 9: 10, 10: 10 }),
  orStructure: Object.freeze({ ...RPG_STRUCTURE_OR, 7: 9, 8: 9, 9: 9, 10: 9 }),
  bonusNiveauMax: Object.freeze({ type: 'buff', cible: 'creatures-alliees', atk: 2, def: 2,
    texte: 'Vos créatures gagnent +2/+2.' }),
  site: { compteurs: 0, pv: 5, recompense: 'effets', effets: [], orParTour: 1, intervalleOr: 1,
    arts: { 0: 'coeur-du-monde-sauvage' } },
  text: 'Structure Nature réservée à l’IA du Monde sauvage. NIV.10 — Vos créatures gagnent +2/+2.',
  detailsRegles: 'Structure réservée aux gardiens du Monde sauvage, absente de la collection, des achats et des decks du joueur. Commence au niveau 1, hors du champ : ne peut être ni attaquée, ni ciblée, ni détruite. Une amélioration par tour. Les niveaux 2 à 6 ont les mêmes prix et revenus que les autres Structures. Les niveaux 7 à 10 coûtent chacun 10 or et le revenu reste à 10 or par tour. Au niveau 10, vos créatures présentes et futures gagnent +2/+2 tant que la Structure reste en jeu à ce niveau, toutes couleurs et toutes voies confondues. Ce bonus ne se cumule pas à chaque tour, préserve les blessures et ne répare pas l’armure. Le Silence suspend ce bonus sur la créature. Aucun bonus de combat aux niveaux 1 à 9.',
});
