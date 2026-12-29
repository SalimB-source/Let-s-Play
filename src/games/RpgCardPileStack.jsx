import { cardById, cardFrameClass, cardFrameColor, cardMotifClass } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import RpgCadreCarte from './RpgCadreCarte.jsx';
import RpgElementCarte from './RpgElementCarte.jsx';

/** Même pile illustrée sur PC et mobile ; la pioche reste toujours face cachée. */
export default function RpgCardPileStack({ topCard = null, drawToken = null, onHoverCard, onLeaveHoverCard }) {
  const carteDuDessus = topCard ? cardById(topCard) : null;
  return (
    <span className="rpg-card-pile__stack" aria-hidden="true">
      <span className="rpg-card-pile__card rpg-card-pile__card--back" />
      <span className="rpg-card-pile__card rpg-card-pile__card--back" />
      {topCard
        ? <span
            className={`rpg-card-pile__card rpg-card-pile__card--top ${cardFrameClass(carteDuDessus)} ${cardMotifClass(carteDuDessus)}`}
            style={{ '--rpg-frame-color': cardFrameColor(carteDuDessus) }}
            data-card-id={carteDuDessus?.id}
            onMouseEnter={(event) => onHoverCard?.(carteDuDessus, event)}
            onMouseLeave={onLeaveHoverCard}
          >
            <img src={cardArt(topCard)} alt="" />
            <RpgCadreCarte carte={carteDuDessus} afficherActivation={false} table /><RpgElementCarte carte={carteDuDessus} />
          </span>
        : <span key={drawToken ?? 'deck-top'} className="rpg-card-pile__card rpg-card-pile__card--top rpg-card-pile__card--back" />}
    </span>
  );
}
