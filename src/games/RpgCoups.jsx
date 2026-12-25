import { DUREE_COUPS, decalerCoups, dessinerCoups, preparerCoups } from './rpgCoups.js';
import useToileTable from './useToileTable.js';
import './rpg-coups.css';

const REGLAGES = { duree: DUREE_COUPS, pixels: 2.2e6, dessiner: dessinerCoups,
  ouvrir(effet, marge, vue) {
    const etat = preparerCoups(decalerCoups(effet, marge.x, marge.y), vue);
    return { etat, suivies: etat.suivies };
  } };

/** Fauchage, Overkill et gel d'une même action, sur un seul calque. */
export default function RpgCoups({ effet }) {
  const toileRef = useToileTable(effet, REGLAGES);
  return <canvas ref={toileRef} className="rpg-coups" data-rpg-coups={effet.coups.map((coup) => coup.genre).join(' ')} aria-hidden="true" />;
}
