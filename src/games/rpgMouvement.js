/** Les déplacements sur le champ sont retirés du jeu. Ces points d'entrée
 * restent inertes pour les anciens appelants : aucune sauvegarde, position,
 * ressource ou capacité n'est modifiée, même avec des marqueurs historiques.
 */
import { rangeeDeCase } from './rpgChamp.js';

export const RPG_MOUVEMENT_CASES = 0;
export const rpgPeutBouger = () => false;
export const rpgCheminLibre = () => false;
export const deplacementsLegaux = () => [];
export const creaturesMouvantes = () => [];
export const rpgDeplacerCreature = () => ({ ok: false, raison: 'deplacements-retires' });

// Libellé historique de géométrie, sans action sur le plateau.
export function libelleCase(destination) {
  if (!destination) return 'une case inconnue';
  const ligne = rangeeDeCase(destination.camp, destination.index) % 2 === 1 ? 'front' : 'fond';
  const camp = destination.camp === 'joueur' ? 'votre camp' : 'le camp du sorcier';
  return `${ligne} de ${camp}, colonne ${destination.colonne + 1}`;
}
