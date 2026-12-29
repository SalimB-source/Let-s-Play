import { DUREE_TONNERRE, dessinerTonnerre, preparerTonnerre } from './rpgTonnerre.js';
import useToileTable from './useToileTable.js';
import './rpg-tonnerre.css';

const REGLAGES = { duree: DUREE_TONNERRE, pixels: 3e6, dessiner: dessinerTonnerre,
  ouvrir(effet, marge, vue) {
    const decaler = (r) => ({ ...r, left: r.left + marge.x, top: r.top + marge.y });
    const scene = { ...effet, frappes: effet.frappes.map(decaler), cibles: effet.cibles.map(decaler), cartes: effet.cartes.map(decaler) };
    return { etat: preparerTonnerre(scene, vue), suivies: [...scene.frappes, ...scene.cibles] };
  } };

/** Le calque du tonnerre, sur toute la table. */
export default function RpgTonnerre({ effet }) {
  const toileRef = useToileTable(effet, REGLAGES);
  return <canvas ref={toileRef} className="rpg-tonnerre" data-rpg-tonnerre={[...effet.frappes, ...effet.cibles].map((carte) => carte.entityId).join(' ')} aria-hidden="true" />;
}
