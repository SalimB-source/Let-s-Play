import { DUREE_MORTS, cadreMorts, decalerMorts, dessinerMorts, penombreMorts, preparerMorts } from './rpgMorts.js';
import useToileTable from './useToileTable.js';
import './rpg-morts.css';

const REGLAGES = { duree: DUREE_MORTS, pixels: 2.2e6, cadrer: cadreMorts, penombre: penombreMorts, dessiner: dessinerMorts,
  ouvrir(effet, marge, vue) {
    const etat = preparerMorts(decalerMorts(effet, marge.x - vue.x, marge.y - vue.y), vue);
    return { etat, suivies: etat.suivies };
  } };

/** Les créatures tuées par un effet, emportées par leur élément. */
export default function RpgMorts({ effet }) {
  const toileRef = useToileTable(effet, REGLAGES);
  return <>
    <span className="rpg-morts-penombre" aria-hidden="true" />
    <canvas ref={toileRef} className="rpg-morts" data-rpg-morts={effet.morts.map((mort) => mort.element).join(' ')} aria-hidden="true" />
  </>;
}
