import { cardById, cardFrameClass, cardMotifClass, cardFrameColor } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import { RpgEffetNefaste } from './RpgEffetNefaste.jsx';
import './rpg-trou-noir-exil.css';

export const DUREE_TROU_NOIR = 1200;

/** Les lambeaux de lumière arrachés à la carte, aspirés de tous côtés. */
const LAMBEAUX = Object.freeze(Array.from({ length: 10 }, (_, i) => ({ angle: i * 36 + (i % 2) * 11, delai: (i % 5) * 70 })));

/** L'exil : un trou noir s'ouvre au cœur de la créature, l'étire, l'avale,
 * puis se referme dans un éclair. Même place et même contrat que le
 * tourbillon d'eau d'un renvoi en main. */
export function TrouNoirExil({ effet, onTermine = null, effetNefaste = null }) {
  const place = effet.relatifAuSlot
    ? { left: '0', top: '0', width: '100%', height: '100%' }
    : { left: `${effet.left}px`, top: `${effet.top}px`, width: `${effet.width}px`, height: `${effet.height}px` };
  const carte = cardById(effet.cardId);
  return <div className="rpg-trou-noir" data-rpg-bounce-id={effet.entityId} data-rpg-bounce-fx="exil" aria-hidden="true"
    style={{ ...place, '--rpg-fx-rotation': `${effet.angle ?? 0}rad`, '--trou-noir-duree': `${DUREE_TROU_NOIR}ms` }}
    onAnimationEnd={(event) => {
      if (event.target !== event.currentTarget || event.pseudoElement) return;
      onTermine?.(effet.effectId);
    }}>
    <i className="rpg-trou-noir__ombre" />
    <span className="rpg-trou-noir__inclinaison"><i className="rpg-trou-noir__disque" /></span>
    {effet.cardId && <span className={`rpg-trou-noir__carte ${cardFrameClass(carte)} ${cardMotifClass(carte)}`}
      style={{ '--rpg-frame-color': cardFrameColor(carte) }}>
      <img src={cardArt(effet.cardId)} alt="" />
      <RpgEffetNefaste token={effetNefaste} />
    </span>}
    {LAMBEAUX.map(({ angle, delai }) => <span key={angle} className="rpg-trou-noir__orbite" style={{ rotate: `${angle}deg` }}>
      <i className="rpg-trou-noir__lambeau" style={{ '--d': `${delai}ms` }} />
    </span>)}
    <i className="rpg-trou-noir__coeur" />
    <i className="rpg-trou-noir__eclair" />
  </div>;
}
