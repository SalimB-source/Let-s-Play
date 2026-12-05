/** Zones publiques du duel tactile : aucune carte de la pioche n’est révélée. */
export default function RpgZonesMobile({ cimetiere = [], deckCount = 0, adverse = false, onOpenGraveyard }) {
  const proprietaire = adverse ? 'adverse' : 'personnel';
  const nombre = cimetiere.length;
  return (
    <div className="rpg-zones-mobile" role="group" aria-label={`Cimetière et deck ${proprietaire}`}>
      <button
        type="button"
        className="rpg-zones-mobile__zone rpg-zones-mobile__cimetiere"
        aria-label={`Ouvrir le cimetière ${proprietaire} : ${nombre} carte${nombre === 1 ? '' : 's'}`}
        title={`Cimetière : ${nombre} carte${nombre === 1 ? '' : 's'}`}
        onClick={(event) => { event.stopPropagation(); onOpenGraveyard?.(); }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 21V9a6 6 0 0 1 12 0v12M3 21h18M12 7v9M9 10h6" /></svg>
        <b>{nombre}</b><small>Cim.</small>
      </button>
      <span className="rpg-zones-mobile__zone rpg-zones-mobile__deck" aria-label={`Deck ${proprietaire} : ${deckCount} carte${deckCount === 1 ? '' : 's'}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="6" width="13" height="15" rx="2" /><path d="M4 17H3V3h13v1M10 10h7M10 14h7M10 18h4" /></svg>
        <b>{deckCount}</b><small>Deck</small>
      </span>
    </div>
  );
}
