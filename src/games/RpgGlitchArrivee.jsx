import { DUREE_GLITCH_ARRIVEE, dessinerGlitchArrivee, preparerGlitchArrivee } from './rpgGlitchArrivee.js';
import useToileTable from './useToileTable.js';
import './rpg-glitch-arrivee.css';

const REGLAGES = { duree: DUREE_GLITCH_ARRIVEE, pixels: 1.2e6, dessiner: dessinerGlitchArrivee,
  ouvrir(effet, marge, vue) {
    const scene = { ...effet, cibles: effet.cibles.map(cible => ({ ...cible, left: cible.left + marge.x, top: cible.top + marge.y })) };
    return { etat: preparerGlitchArrivee(scene, vue), suivies: scene.cibles };
  } };

/** Même toile plein plateau et suivi des cartes que le tonnerre. */
export default function RpgGlitchArrivee({ effet }) {
  const toileRef = useToileTable(effet, REGLAGES);
  return <canvas ref={toileRef} className="rpg-glitch-arrivee" data-rpg-glitch-arrivee={effet.cibles.map(cible => cible.entityId).join(' ')} aria-hidden="true" />;
}
