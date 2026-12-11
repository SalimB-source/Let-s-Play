import RpgEffetCreature from './RpgEffetCreature.jsx';
import { RPG_SIGNATURES_CREATURE_NOUVELLES } from './rpgEffetsCreatureVisuels.js';
import RpgOrbeChaos from './RpgOrbeChaos.jsx';
import RpgSignatureActivation from './RpgSignatureActivation.jsx';
import './rpg-salve-givre.css';

/** Calque décoratif partagé : aucune interaction ni règle de gel ici. */
export default function RpgProjectileCombat({ tir, moba = false }) {
  const signature = tir.effetVisuel ?? tir.variante;
  if (RPG_SIGNATURES_CREATURE_NOUVELLES.includes(signature)) return <RpgEffetCreature tir={{ ...tir, effetVisuel: signature }} moba={moba} />;
  if (signature === 'orbe-chaos') return <RpgOrbeChaos tir={tir} moba={moba} />;
  if (['soin', 'renvoi', 'reanimation', 'bonus-stats', 'malus-stats', 'contre', 'portail-jeton'].includes(signature)) return <RpgSignatureActivation tir={{ ...tir, variante: signature }} moba={moba} />;
  if (tir.variante === 'fleches-glace') return (
    <span className="rpg-salve-givre" data-salve-givre="" data-moba-projectile={moba ? tir.variante : undefined}
      aria-hidden="true" style={{ left: tir.x + tir.dx, top: tir.y + tir.dy, '--givre-hauteur': `${tir.dy}px` }}>
      {[-18, 0, 18].map((decalage, i) => <svg key={i} className="rpg-salve-givre__fleche" viewBox="0 0 20 94"
        style={{ '--givre-decalage': `${decalage}px`, '--givre-delai': `${i * 55}ms` }}>
        <path className="rpg-salve-givre__trainee" d="M10 0v54" />
        <path className="rpg-salve-givre__empennage" d="m10 24-7-9v14l7 7 7-7V15z" />
        <path className="rpg-salve-givre__hampe" d="M10 24v48" />
        <path className="rpg-salve-givre__pointe" d="m10 94-8-24 8 4 8-4z" />
        <path className="rpg-salve-givre__facette" d="M10 76v17l8-23z" />
      </svg>)}
      <span className="rpg-salve-givre__impact" />
      {Array.from({ length: 6 }, (_, i) => <i key={i} className="rpg-salve-givre__eclat" style={{ '--givre-angle': `${i * 60}deg` }} />)}
    </span>
  );
  return <span className={`rpg-projectile-combat rpg-projectile-combat--${tir.variante}`}
    data-moba-projectile={moba ? tir.variante : undefined} aria-hidden="true"
    style={{ left: tir.x, top: tir.y, '--tir-dx': `${tir.dx}px`, '--tir-dy': `${tir.dy}px`, '--tir-angle': `${tir.angle}deg` }}>
    <span className="rpg-projectile-combat__tete" />
  </span>;
}
