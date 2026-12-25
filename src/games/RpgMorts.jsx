import { DUREE_MORTS, decalerMorts, dessinerMorts, preparerMorts } from './rpgMorts.js';
import useToileTable from './useToileTable.js';
import './rpg-morts.css';

const REGLAGES = { duree: DUREE_MORTS, pixels: 2.2e6, dessiner: dessinerMorts,
  ouvrir(effet, marge, vue) {
    const etat = preparerMorts(decalerMorts(effet, marge.x, marge.y), vue);
    return { etat, suivies: etat.suivies };
  } };

/** Les créatures tuées par un effet, emportées par leur élément. */
export default function RpgMorts({ effet }) {
  const toileRef = useToileTable(effet, REGLAGES);
  return <canvas ref={toileRef} className="rpg-morts" data-rpg-morts={effet.morts.map((mort) => mort.element).join(' ')} aria-hidden="true" />;
}
