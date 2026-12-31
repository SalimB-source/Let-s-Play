import './rpg-effet-creature.css';

const GLYPHES = Object.freeze({
  poison: 'M32 5C26 15 17 24 17 37a15 15 0 0 0 30 0C47 24 38 15 32 5ZM24 37a8 8 0 0 0 8 8M49 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8',
  egide: 'M32 6 53 14V31C53 45 40 55 32 60 24 55 11 45 11 31V14ZM32 18V46M20 30H44',
  interception: 'M32 7 50 15V32C50 44 40 53 32 58 24 53 14 44 14 32V15ZM5 22C3 9 23 3 29 11M5 22 2 13M5 22 14 18',
  plume: 'M8 17 31 22 56 17V49L32 54 8 49ZM32 22V54M15 28 25 30M39 29 49 27M15 37 25 39M39 38 49 36',
  defausse: 'M12 8H39L52 21V55H12ZM39 8V21H52M30 21 23 31 37 37 27 48',
  ruine: 'M8 51H56M15 51V26H49V51M11 26 32 10 53 26M32 26 26 35 37 40 28 51',
  bris: 'M15 8 29 24 24 31 12 18ZM35 35 45 44 41 49 29 39M22 35 13 44M17 40 24 47M36 19 48 9M40 13 49 22',
  exil: 'M32 5C60 5 60 59 32 59S4 5 32 5ZM32 15C49 15 49 49 32 49S15 15 32 15ZM21 32H43M32 21V43',
  forge: 'M8 43H56L48 50H20ZM25 10 46 20 40 31 19 21ZM29 27 19 45M44 7V14M52 15H59',
  duel: 'M10 8 38 30 32 36 9 15ZM31 39 44 52M36 47 44 39M54 8 26 30 32 36 55 15ZM33 39 20 52M28 47 20 39',
  entrave: 'M7 19C16 8 49 8 57 19S47 31 32 31 7 29 7 19ZM7 43C16 32 49 32 57 43S47 55 32 55 7 53 7 43M32 6V58',
  drain: 'M8 32C19 5 45 5 56 32 45 59 19 59 8 32ZM21 32 32 20 43 32 32 44ZM4 32H15M49 32H60',
  traque: 'M12 32A20 20 0 1 0 52 32 20 20 0 1 0 12 32M32 3V20M32 44V61M3 32H20M44 32H61',
  or: 'M12 32A20 20 0 1 0 52 32 20 20 0 1 0 12 32M17 32A15 15 0 1 0 47 32 15 15 0 1 0 17 32M32 20V44M24 26H39M25 38H40',
  renfort: 'M20 56V7L49 14 41 25 49 35 20 29M9 56H33',
});

/** Une famille d'effet, un geste lisible : trajet puis sceau à destination.
 * Sans nombre fictif ni changement d'état ; les PV et MISS gardent leur calque.
 * Les coordonnées restent celles de l'instantané, même après une disparition. */
export default function RpgEffetCreature({ tir, moba = false }) {
  const type = tir.effetVisuel ?? tir.variante;
  const surPlace = Math.abs(tir.dx) + Math.abs(tir.dy) < 1;
  const element = type !== 'poison' && ['braise', 'eau', 'neige', 'sable', 'tenebres'].includes(tir.elementVisuel) ? tir.elementVisuel : null;
  return <span className={`rpg-effet-creature rpg-effet-creature--${type}${element ? ` rpg-effet-creature--element-${element}` : ''}${surPlace ? ' is-sur-place' : ''}`}
    data-effet-creature={type} data-moba-projectile={moba ? type : undefined} aria-hidden="true"
    style={{ left: tir.x, top: tir.y, '--effet-dx': `${tir.dx}px`, '--effet-dy': `${tir.dy}px`, '--effet-angle': `${tir.angle ?? 0}deg` }}>
    {!surPlace && <span className="rpg-effet-creature__vol"><i className="rpg-effet-creature__trainee" /><i className="rpg-effet-creature__noyau" /></span>}
    <span className="rpg-effet-creature__destination">
      <i className="rpg-effet-creature__halo" />
      <i className="rpg-effet-creature__onde" />
      {GLYPHES[type] && <svg className="rpg-effet-creature__sceau" viewBox="0 0 64 64" focusable="false"><path d={GLYPHES[type]} /></svg>}
      {type === 'entrave' && <span className="rpg-effet-creature__liens">{[0, 1, 2].map(n => <i key={n} style={{ '--effet-i': n }} />)}</span>}
      {type === 'exil' && <span className="rpg-effet-creature__portail"><i /><i /></span>}
      {type === 'or' && <span className="rpg-effet-creature__pieces">{[0, 1, 2, 3].map(n => <i key={n} style={{ '--effet-i': n }} />)}</span>}
      {Array.from({ length: 6 }, (_, n) => <i key={n} className="rpg-effet-creature__fragment" style={{ '--effet-i': n, '--fragment-angle': `${n * 60}deg` }} />)}
    </span>
  </span>;
}
