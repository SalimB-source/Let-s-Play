import RpgCardPileStack from './RpgCardPileStack.jsx';

/** Zones publiques du duel tactile : aucune carte de la pioche n’est révélée. */
export default function RpgZonesMobile({ cimetiere = [], deckCount = 0, adverse = false, onOpenGraveyard }) {
  const proprietaire = adverse ? 'adverse' : 'personnel';
  const nombre = cimetiere.length;
  return (
    <div className="rpg-zones-mobile" role="group" aria-label={`Cimetière et deck ${proprietaire}`}>
      <button
        type="button"
        className="rpg-zones-mobile__zone rpg-zones-mobile__cimetiere rpg-card-pile rpg-card-pile--graveyard"
        aria-label={`Ouvrir le cimetière ${proprietaire} : ${nombre} carte${nombre === 1 ? '' : 's'}`}
        title={`Cimetière : ${nombre} carte${nombre === 1 ? '' : 's'}`}
        onClick={(event) => { event.stopPropagation(); onOpenGraveyard?.(); }}
      >
        <RpgCardPileStack topCard={cimetiere.at(-1)} />
        <b>{nombre}</b><small>Cim.</small>
      </button>
      <span className="rpg-zones-mobile__zone rpg-zones-mobile__deck rpg-card-pile rpg-card-pile--deck" aria-label={`Deck ${proprietaire} : ${deckCount} carte${deckCount === 1 ? '' : 's'}`}>
        <RpgCardPileStack />
        <b>{deckCount}</b><small>Deck</small>
      </span>
    </div>
  );
}
