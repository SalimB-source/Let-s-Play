import { ORBE_CHAOS_IMPACT_MS } from './rpgOrbeChaosTiming.js';
import './rpg-orbe-chaos.css';

/** L'orbe part de l'Archonte ; l'impact garde la position de la cible même
 * détruite. Le projectile est purement décoratif et ne retarde pas le moteur. */
export default function RpgOrbeChaos({ tir, moba = false }) {
  return <span className="rpg-orbe-chaos" data-orbe-chaos="" data-orbe-projectile-id={tir.id} data-moba-projectile={moba ? 'orbe-chaos' : undefined} aria-hidden="true"
    style={{ '--orbe-impact-delai': `${ORBE_CHAOS_IMPACT_MS}ms`, left: tir.x, top: tir.y, '--orbe-dx': `${tir.dx}px`, '--orbe-dy': `${tir.dy}px`, '--orbe-angle': `${tir.angle}deg` }}>
    <span className="rpg-orbe-chaos__vol">
      <i className="rpg-orbe-chaos__trainee" />
      <i className="rpg-orbe-chaos__boule"><b /><b /></i>
    </span>
    <span className="rpg-orbe-chaos__impact">
      <i />{[0, 1, 2, 3, 4, 5].map(n => <b key={n} style={{ '--orbe-eclat-angle': `${n * 60}deg` }} />)}
    </span>
  </span>;
}
