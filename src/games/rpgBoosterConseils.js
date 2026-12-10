import { cardById, cardColors, cardCopyLimit } from './rpgCards.js';

/** Pistes de construction, pas un classement de puissance ni un ajout automatique.
 * Couleurs déjà jouées et place sous le quota ; les doublons remboursés sont exclus. */
export function conseilsBooster(details = [], decks = []) {
  const gagnees = [...new Map(details.filter(d => d && !d.remboursement).map(d => [d.id, d])).values()];
  return decks.flatMap(deck => {
    const ids = Array.isArray(deck.cardIds) ? deck.cardIds : [];
    const couleurs = new Set(ids.flatMap(id => cardColors(cardById(id))));
    const cartes = gagnees.filter(detail => {
      const carte = cardById(detail.id);
      if (!carte || !couleurs.size) return false;
      const couleursCarte = cardColors(carte);
      const presentes = ids.filter(id => id === detail.id).length;
      return couleursCarte.length > 0 && couleursCarte.every(c => couleurs.has(c))
        && presentes < Math.min(cardCopyLimit(carte), detail.exemplaires ?? 1);
    });
    return cartes.length ? [{ id: deck.id, nom: deck.nom ?? deck.name ?? 'Mon deck', cartes: cartes.slice(0, 3).map(d => cardById(d.id)) }] : [];
  }).slice(0, 3);
}

/** Un seul son par geste, jamais une fanfare par carte lors de « Tout révéler ». */
export function sonRevelationBooster(details) {
  const raretes = details.map(d => (d.carte ?? cardById(d.id))?.rarity);
  return raretes.includes('mythique') ? 'victoire' : raretes.includes('rare') ? 'piece_or' : 'card_draw';
}
