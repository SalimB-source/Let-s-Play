import { lireProgression, ecrireProgression } from '../lib/progressionScope.js';

// Relevé visuel par joueur, indépendant des victoires et du portefeuille.
export const RPG_CARTE_DEBLOCAGES_CLE = 'letsplay_sablier_carte_deblocages_v1';
export const RPG_CARTE_DEBLOCAGE_DUREE = 2800;
export function etatDeblocagesCarte(tours = []) {
  return Object.fromEntries(tours.map(e => [e.tour.id, Boolean(e.ouverte)]));
}
export function nouveauxDeblocagesCarte(avant, apres) {
  if (!avant || typeof avant !== 'object' || Array.isArray(avant)) return [];
  // Une première visite (ou une nouvelle tour ajoutée au catalogue) ne doit
  // pas rejouer toute la progression d'une sauvegarde existante.
  return Object.keys(apres).filter(id => avant[id] === false && apres[id] === true);
}
export function lireDeblocagesCarte() {
  try { return JSON.parse(lireProgression(RPG_CARTE_DEBLOCAGES_CLE, undefined, { reprise: false })); }
  catch { return null; }
}
export function enregistrerDeblocagesCarte(etat) {
  return ecrireProgression(RPG_CARTE_DEBLOCAGES_CLE, JSON.stringify(etat));
}
