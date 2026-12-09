import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSonGainOr } from './useSonGainOr.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import './rpg-gains-or.css';

const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const pointHaut = element => {
  const r = element?.getBoundingClientRect?.();
  return r && r.width > 0 && r.height > 0 ? { x: r.left + r.width / 2, y: r.top - 4 } : null;
};

export function mesurerSourcesOr(root) {
  const positions = new Map();
  for (const el of root?.querySelectorAll('[data-entity-id], [data-moba-entity], [data-entites-pile]') ?? []) {
    const point = pointHaut(el);
    if (!point) continue;
    for (const id of [el.dataset.entityId, el.dataset.mobaEntity, ...(el.dataset.entitesPile?.split(' ') ?? [])].filter(Boolean)) {
      positions.set(id, point);
    }
  }
  return positions;
}

export function positionGainOr(root, evenement, anciennes = new Map()) {
  if (!root) return null;
  const source = evenement.origine ?? { type: 'coffre', cote: evenement.cote };
  if (source.type === 'creature') {
    const vivantes = mesurerSourcesOr(root);
    const point = vivantes.get(source.entiteId) ?? anciennes.get(source.entiteId);
    if (point) return point;
    // Une arrivée peut mourir pendant la même résolution, avant son premier
    // rendu. Sa case publique garde alors le point de départ exact.
    if (source.mobaLane && Number.isInteger(source.mobaSlot)) {
      const caseMoba = root.querySelector(`[data-moba-lane="${source.mobaLane}"][data-moba-side="${source.cote}"][data-moba-slot="${source.mobaSlot}"]`);
      const position = pointHaut(caseMoba);
      if (position) return position;
    }
    if (Number.isInteger(source.emplacement)) {
      const classe = source.cote === 'joueur' ? 'joueur' : 'ennemi';
      const position = pointHaut(root.querySelector(`.rpg-creature-slots--${classe} [data-creature-slot="${source.emplacement + 1}"]`));
      if (position) return position;
    }
  }
  const coffre = root.querySelector(`[data-or-cote="${evenement.cote}"]`);
  return pointHaut(coffre?.querySelector('.rpg-gold-counter__piece')) ?? pointHaut(coffre);
}

/** Centre du compteur du bénéficiaire, en coordonnées du portail plein écran.
 * Une cible non mesurable conserve l’ancien saut local plutôt qu’un vol arbitraire. */
export function destinationGainOr(root, evenement) {
  if (evenement.origine?.type !== 'creature') return null;
  const compteur = root?.querySelector(`[data-or-cote="${evenement.cote}"]`);
  const cible = compteur?.querySelector('.rpg-gold-counter__piece') ?? compteur;
  const rect = cible?.getBoundingClientRect?.();
  return rect?.width > 0 && rect?.height > 0
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 + 15 } : null;
}

/** Cache indépendant du duel mutable : le rectangle d'une victime reste
 * disponible après sa suppression du DOM. Le journal survit aux clones PvP. */
export function useRpgGainsOr({ duel, session, actif = true, rootRef, jouerSfx }) {
  const [pieces, setPieces] = useState([]);
  const positions = useRef(new Map());
  const precedent = useRef(null);
  const sequence = useRef(0);
  const timers = useRef(new Set());
  const vider = () => { timers.current.forEach(clearTimeout); timers.current.clear(); };
  useEffect(() => () => vider(), []);
  useLayoutEffect(() => {
    if (precedent.current !== session || !actif) {
      precedent.current = session;
      positions.current = new Map();
      vider();
      setPieces(courantes => courantes.length ? [] : courantes);
    }
  });
  useSonGainOr(duel, session, actif, jouerSfx, evenements => {
    const reduit = rpgAnimationsReduites();
    const duree = reduit ? 700 : dureeAnimation(1050);
    const ajouts = evenements.flatMap(event => {
      const point = positionGainOr(rootRef.current, event, positions.current);
      if (!point) return [];
      const destination = reduit ? null : destinationGainOr(rootRef.current, event);
      const token = ++sequence.current;
      const x = Math.max(20, Math.min(window.innerWidth - 20, point.x));
      const y = Math.max(36, Math.min(window.innerHeight - 12, point.y));
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        setPieces(courantes => courantes.filter(p => p.token !== token));
      }, duree + 50);
      timers.current.add(timer);
      return [{ ...event, token, x, y, duree, reduit, destination, saut: Math.min(68, Math.max(8, y - 36)) }];
    });
    if (ajouts.length) setPieces(courantes => [...courantes, ...ajouts].slice(-32));
  });
  useLayoutEffect(() => {
    if (actif) positions.current = mesurerSourcesOr(rootRef.current);
  });
  useEffect(() => {
    if (!actif) return;
    const mesurer = () => { positions.current = mesurerSourcesOr(rootRef.current); };
    window.addEventListener('resize', mesurer);
    window.addEventListener('scroll', mesurer, true);
    return () => { window.removeEventListener('resize', mesurer); window.removeEventListener('scroll', mesurer, true); };
  }, [actif, rootRef]);
  return pieces;
}

export function GainsOr({ pieces }) {
  if (!pieces.length || typeof document === 'undefined') return null;
  return createPortal(<div className="rpg-gains-or" aria-hidden="true">
    {pieces.map(p => <span key={p.token} className={`rpg-gain-or${p.reduit ? ' is-reduced' : ''}${p.destination ? ' is-collecting' : ''}`}
      data-gain-or={p.cause} data-or-trajet={p.destination ? 'compteur' : undefined} data-or-source={p.origine?.entiteId ?? p.cote}
      style={{ left: p.x, top: p.y, '--or-duree': `${p.duree}ms`, '--or-saut': `${p.saut}px`, '--or-dx': `${p.destination ? p.destination.x - p.x : 0}px`, '--or-dy': `${p.destination ? p.destination.y - p.y : 0}px` }}>
      <span className="rpg-gain-or__bond"><img className="rpg-gain-or__piece" src={piece} alt="" draggable="false" /></span>
      {p.montant > 0 && <b className="rpg-gain-or__montant">+{p.montant}</b>}
    </span>)}
  </div>, document.fullscreenElement ?? document.webkitFullscreenElement ?? document.body);
}
