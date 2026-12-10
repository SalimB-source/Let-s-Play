import { normaliserPortefeuille } from './rpgCredits.js';
import { ouvrirBoosterOffert } from './rpgBoosters.js';

/** Cadeau unique, sans paiement ni date limite, pour les anciens et nouveaux joueurs. */
export const OFFRE_LANCEMENT = Object.freeze({ boosters: 3, rayonId: 'souk', prix: 0 });

export function offreLancementActive(portefeuille = null) {
  return portefeuille?.lancementReclame !== true;
}

/** Prépare les trois paquets et leur reçu ensemble : aucun versement partiel.
 * Les cartes sont acquises avant la cérémonie ; la fermer ne perd aucun gain. */
export function reclamerOffreLancement({ portefeuille, collection = [], progression = null, rng = Math.random } = {}) {
  const base = normaliserPortefeuille(portefeuille);
  if (!offreLancementActive(base)) return { ok: false, raison: 'deja-reclame', portefeuille: base, paquets: [] };
  let suivant = base;
  const paquets = [];
  for (let i = 0; i < OFFRE_LANCEMENT.boosters; i += 1) {
    const resultat = ouvrirBoosterOffert({ portefeuille: suivant, collection: [...new Set([...collection, ...suivant.cartes])],
      progression, rayonId: OFFRE_LANCEMENT.rayonId, rng });
    if (!resultat.ok) return { ok: false, raison: resultat.raison, portefeuille: base, paquets: [] };
    suivant = resultat.portefeuille;
    paquets.push(resultat.tirage);
  }
  return { ok: true, raison: null, portefeuille: { ...suivant, lancementReclame: true }, paquets };
}
