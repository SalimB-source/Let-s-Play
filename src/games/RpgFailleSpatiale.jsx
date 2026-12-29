import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cardArtEntite } from './rpgCardArt.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import './rpg-faille-spatiale.css';

export const DUREE_FAILLE_SPATIALE = 1200;

/** Mesure les cases, pas seulement les cartes : l'origine est déjà vide et
 * la victime peut avoir quitté la table au moment du rendu. */
export function rectangleCaseFaille(surface, cote, index, moba = false) {
  if (!surface || !Number.isInteger(index)) return null;
  const lane = index < 2 ? 'left' : index === 2 ? 'center' : 'right';
  const slot = index - ({ left: 0, center: 2, right: 3 })[lane];
  const selector = moba
    ? `[data-moba-position][data-moba-side="${cote}"][data-moba-lane="${lane}"][data-moba-slot="${slot}"]`
    : `.rpg-creature-slots--${cote} [data-case-index="${index}"]`;
  const rect = surface.querySelector(selector)?.getBoundingClientRect();
  return rect && rect.width > 0 && rect.height > 0
    ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width, height: rect.height }
    : null;
}

/** Sur la table classique les cases ne sont pas dessinées : la carte de la
 * victime, ou la pile qui la contient, donne sa place. */
function rectanglesCreatures(surface) {
  const places = new Map();
  for (const hote of surface?.querySelectorAll('[data-entity-id], [data-entites-pile]') ?? []) {
    const rect = (hote.querySelector('.rpg-card') ?? hote).getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) continue;
    const place = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, width: rect.width, height: rect.height };
    const { entityId, entitesPile } = hote.dataset;
    if (entityId) places.set(entityId, place);
    for (const id of entitesPile?.split(' ') ?? []) if (id && !places.has(id)) places.set(id, place);
  }
  return places;
}

function Portail({ position, arrivee = false }) {
  return <span className={`rpg-faille__portail${arrivee ? ' rpg-faille__portail--arrivee' : ''}`}
    style={{ left: position.x, top: position.y, '--faille-largeur': `${position.width}px`, '--faille-hauteur': `${position.height}px` }}>
    <svg viewBox="0 0 160 200"><path className="rpg-faille__ouverture" d="M150 4 94 88 88 124 10 196 65 108 72 76Z" />
      <path className="rpg-faille__bord" d="m150 4-67 92-73 100 56-90 6-30Z" />
      <path className="rpg-faille__dechirure" d="m150 4-62 93-78 99" /></svg>
  </span>;
}

/** Journal sérialisable partagé Duel / Conquête / vue PvP. Aucun effet de
 * règles ici ; une sauvegarde chargée ne rejoue pas ses anciens événements. */
export default function RpgFailleSpatiale({ duel, surfaceRef }) {
  const derniere = useRef(duel.combatAnimationSeq ?? 0);
  const partie = useRef(duel);
  const timers = useRef(new Set());
  const places = useRef(new Map());
  const [effets, setEffets] = useState([]);
  useLayoutEffect(() => {
    // Les places d'avant ce rendu situent une victime qui vient de mourir.
    const avant = places.current;
    if (!duel.moba) places.current = rectanglesCreatures(surfaceRef?.current);
    if (partie.current !== duel) {
      // Une vue PvP est remplacée à chaque réception : les numéros restent
      // monotones. Une vraie nouvelle partie repart de zéro.
      if ((duel.combatAnimationSeq ?? 0) < derniere.current) derniere.current = 0;
      partie.current = duel;
    }
    const nouveaux = (duel.combatAnimations ?? []).filter(e => e.id > derniere.current);
    if (!nouveaux.length) return;
    derniere.current = Math.max(derniere.current, ...nouveaux.map(e => e.id));
    const surface = surfaceRef?.current;
    const ajouts = nouveaux.filter(e => ['faille-spatiale', 'slash-creature', 'bouclier-detruit'].includes(e.type)).flatMap(e => {
      if (['slash-creature', 'bouclier-detruit'].includes(e.type)) {
        const impact = rectangleCaseFaille(surface, e.cote, e.emplacement, Boolean(duel.moba))
          ?? (e.critique && !duel.moba ? places.current.get(String(e.entiteId)) ?? avant.get(String(e.entiteId)) : null);
        return impact ? [{ ...e, impact }] : [];
      }
      const origine = rectangleCaseFaille(surface, e.cote, e.origine, Boolean(duel.moba));
      const destination = rectangleCaseFaille(surface, e.cote, e.destination, Boolean(duel.moba));
      const cible = rectangleCaseFaille(surface, e.cote === 'joueur' ? 'sorcier' : 'joueur', e.cibleEmplacement, Boolean(duel.moba));
      return origine && destination ? [{ ...e, origine, destination, cible }] : [];
    });
    if (!ajouts.length) return;
    setEffets(old => [...old, ...ajouts]);
    const ids = new Set(ajouts.map(e => e.id));
    const timer = window.setTimeout(() => {
      timers.current.delete(timer);
      setEffets(old => old.filter(e => !ids.has(e.id)));
    }, DUREE_FAILLE_SPATIALE);
    timers.current.add(timer);
  });
  useLayoutEffect(() => () => { for (const timer of timers.current) window.clearTimeout(timer); timers.current.clear(); }, []);
  if (!effets.length || typeof document === 'undefined') return null;
  // En plein écran, seul le contenu de l'élément agrandi est dessiné.
  return createPortal(<div className="rpg-faille" aria-hidden="true" data-faille-spatiale="">
    {effets.map(e => {
      if (e.type === 'bouclier-detruit') return <BouclierDetruit key={e.id} position={e.impact} />;
      if (e.type === 'slash-creature' && e.critique) return rpgAnimationsReduites() ? null : <CoupCritiqueX key={e.id} position={e.impact} />;
      if (e.type === 'slash-creature') return <SlashCreature key={e.id} position={e.impact} />;
      const cible = e.cible ?? { x: e.destination.x, y: e.destination.y - 100 };
      const dx = cible.x - e.destination.x, dy = cible.y - e.destination.y;
      return <div key={e.id} className="rpg-faille__sequence" data-faille-evenement={e.id}>
        <Portail position={e.origine} />
        <img className="rpg-faille__echo" src={cardArtEntite({ carteId: e.carteId, niveauEvolution: 3 })} alt=""
          style={{ left: e.origine.x, top: e.origine.y, width: e.origine.width, height: e.origine.height }} />
        <Portail position={e.destination} arrivee />
        <span className="rpg-faille__apparition" style={{ left: e.destination.x, top: e.destination.y, width: e.destination.width, height: e.destination.height }} />
        <span className="rpg-faille__lame" style={{ left: e.destination.x, top: e.destination.y,
          width: Math.max(90, Math.hypot(dx, dy)), '--faille-angle': `${Math.atan2(dy, dx) * 180 / Math.PI}deg` }} />
        {e.cible && <span className="rpg-faille__impact" style={{ left: cible.x, top: cible.y }}><i /><i /><i /></span>}
      </div>;
    })}
  </div>, document.fullscreenElement ?? document.webkitFullscreenElement ?? document.body);
}


/** Coup diagonal lisible sur la cible, y compris sa case devenue vide. */
export function SlashCreature({ position }) {
  return <span className="rpg-slash-creature" data-slash-creature="" style={{ left: position.x, top: position.y,
    width: Math.max(65, position.width * 1.25), height: Math.max(90, position.height * 1.2) }}>
    <svg viewBox="0 0 120 160"><path className="rpg-slash-creature__trainee" d="M112 7 69 91 8 153 52 67Z" />
      <path className="rpg-slash-creature__lame" d="M112 7 8 153" />
      <path className="rpg-slash-creature__eclats" d="m62 78-24-19m27 26 24 15m-32-13-22 7m30-13 12-23" /></svg>
  </span>;
}

/** Coup critique reçu : deux entailles l'une après l'autre forment un X, puis
 * le croisement éclate. Remplace le slash simple sur la case de la victime. */
export function CoupCritiqueX({ position }) {
  const duree = Math.min(dureeAnimation(950), DUREE_FAILLE_SPATIALE - 50);
  return <span className="rpg-critique-x" data-critique-x="" style={{ left: position.x, top: position.y, '--critique-x-duree': `${duree}ms`,
    width: Math.max(76, position.width * 1.2), height: Math.max(100, position.height * 1.15) }}>
    <svg viewBox="0 0 120 160">
      {[1, 2].map((temps) => <g key={temps} transform={temps === 2 ? 'translate(120 0) scale(-1 1)' : undefined}>
        <g className={`rpg-critique-x__entaille rpg-critique-x__entaille--${temps}`}>
          <path className="rpg-critique-x__plaie" d="M118 1Q82 62 2 159Q40 104 118 1Z" />
          <path className="rpg-critique-x__lame" d="M118 1Q74 70 2 159Q48 94 118 1Z" />
        </g>
      </g>)}
      <circle className="rpg-critique-x__onde" cx="60" cy="80" r="30" />
      <path className="rpg-critique-x__eclat" d="M60 38 65 73 98 80 65 87 60 122 55 87 22 80 55 73Z" />
      <path className="rpg-critique-x__etincelles" d="M60 62V30M60 98v32M44 80H12M76 80h32M49 66 32 46M71 66 88 46M49 94 32 114M71 94l17 20" />
    </svg>
  </span>;
}

/** Rupture volontaire du grand écu : fissure puis projection des six pans.
 * Ancré à la case, il reste visible si la Contre-attaque retire la créature. */
export function BouclierDetruit({ position }) {
  const pans = [
    ['60,72 16,18 60,5', -24, -36, -22],
    ['60,72 60,5 104,18', 24, -36, 22],
    ['60,72 104,18 101,88 87,119', 48, 2, 32],
    ['60,72 87,119 60,151', 26, 42, 18],
    ['60,72 60,151 33,119', -26, 42, -18],
    ['60,72 33,119 19,88 16,18', -48, 2, -32],
  ];
  return <span className="rpg-bouclier-detruit" data-bouclier-detruit="" aria-hidden="true"
    style={{ left: position.x, top: position.y, width: Math.max(80, position.width * 1.1), height: Math.max(110, position.height * 1.05) }}>
    <i className="rpg-bouclier-detruit__onde" />
    <svg viewBox="0 0 120 160">
      {pans.map(([points, x, y, angle], i) => <polygon key={i} points={points}
        className="rpg-bouclier-detruit__pan" style={{ '--bris-x': `${x}px`, '--bris-y': `${y}px`, '--bris-angle': `${angle}deg` }} />)}
      <path className="rpg-bouclier-detruit__fissure" d="m60 5-8 29 15 18-7 20 12 24-19 27 7 28M16 18l44 54 44-54M19 88l41-16 41 16M33 119l27-47 27 47" />
    </svg>
  </span>;
}
