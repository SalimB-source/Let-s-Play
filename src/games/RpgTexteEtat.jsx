import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation } from './rpgAnimations.js';
import { cardById } from './rpgCards.js';
import { rpgTextesDisparus } from './rpgTexteEtat.js';
import './rpg-miss.css';

const MOTS = { contreAttaque: 'CONTRE-\nATTAQUE', poison: 'POISON', gel: 'GEL' };
const DUREE = 1400;

function Mot({ type }) {
  return <b className={`rpg-texte-etat__mot is-${type}`}>{MOTS[type]}</b>;
}

/** « POISON », « GEL » et « CONTRE-ATTAQUE » au-dessus de la carte, dans le
 * style d'« ESQUIVE » : quand l'état frappe la créature ou se prolonge, à chaque
 * dose de poison et à chaque riposte. Une carte qui apparaît ne rejoue rien. */
export default function RpgTexteEtat({ entite, signaux = null }) {
  const id = entite?.id;
  const toursPoison = entite?.poison?.toursRestants ?? 0;
  const gel = entite?.gelToursRestants ?? 0;
  const dose = signaux?.poison ?? 0;
  const contreAttaque = signaux?.contreAttaque ?? 0;
  const precedent = useRef({ id, toursPoison, gel, dose, contreAttaque });
  const sequence = useRef(0);
  const timers = useRef({});
  const [visibles, setVisibles] = useState({});

  useEffect(() => () => Object.values(timers.current).forEach((timer) => window.clearTimeout(timer)), []);
  useEffect(() => {
    const avant = precedent.current;
    precedent.current = { id, toursPoison, gel, dose, contreAttaque };
    if (avant.id !== id) {
      Object.values(timers.current).forEach((timer) => window.clearTimeout(timer));
      setVisibles({});
      return;
    }
    const nouveaux = [
      contreAttaque > avant.contreAttaque && 'contreAttaque',
      (toursPoison > avant.toursPoison || dose > avant.dose) && 'poison',
      gel > avant.gel && 'gel',
    ].filter(Boolean);
    for (const type of nouveaux) {
      const token = ++sequence.current;
      setVisibles((courants) => ({ ...courants, [type]: token }));
      window.clearTimeout(timers.current[type]);
      timers.current[type] = window.setTimeout(() => setVisibles((courants) => ({ ...courants, [type]: null })), dureeAnimation(DUREE));
    }
  }, [id, toursPoison, gel, dose, contreAttaque]);

  const types = Object.keys(MOTS).filter((type) => visibles[type]);
  if (!types.length) return null;
  return <span className="rpg-texte-etat" aria-hidden="true">
    {types.map((type) => <Mot key={`${type}-${visibles[type]}`} type={type} />)}
  </span>;
}

/** Le mot d'une créature détruite dans la même action, à sa dernière place :
 * seules les cartes capables d'en produire un sont mesurées. */
export function RpgTextesEtatDisparus({ duel, surfaceRef }) {
  const places = useRef(new Map());
  const dernierId = useRef(null);
  const timers = useRef(new Set());
  const [textes, setTextes] = useState([]);
  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return;
    const maximum = (duel.combatAnimations ?? []).reduce((max, event) => Math.max(max, event.id), 0);
    const depuis = dernierId.current;
    dernierId.current = maximum;
    if (depuis !== null && maximum > depuis) {
      const nouveaux = rpgTextesDisparus(duel, depuis).map((signal) => ({ ...signal, place: places.current.get(signal.cle) })).filter((signal) => signal.place);
      if (nouveaux.length) {
        setTextes((courants) => [...courants, ...nouveaux]);
        const timer = window.setTimeout(() => {
          timers.current.delete(timer);
          setTextes((courants) => courants.filter((texte) => !nouveaux.includes(texte)));
        }, dureeAnimation(DUREE));
        timers.current.add(timer);
      }
    }
    places.current = new Map();
    const table = surface.getBoundingClientRect();
    const echelle = table.width ? (surface.clientWidth || table.width) / table.width : 1;
    for (const cote of ['joueur', 'sorcier']) for (const entite of duel[cote]?.creatures ?? []) {
      if (!entite.contreAttaque && !cardById(entite.carteId)?.riposteAttaque && !entite.poison) continue;
      const hote = surface.querySelector(`[data-entity-id="${entite.id}"], [data-moba-entity="${entite.id}"]`);
      const rect = (hote?.querySelector('.rpg-card, button') ?? hote)?.getBoundingClientRect();
      if (!rect?.width) continue;
      places.current.set(`${cote}:${entite.id}`, { left: (rect.left - table.left) * echelle, top: (rect.top - table.top) * echelle,
        width: rect.width * echelle, height: rect.height * echelle });
    }
  });
  return textes.map((texte) => <span key={texte.id} className="rpg-texte-etat-disparu" style={texte.place} aria-hidden="true"><Mot type={texte.mot} /></span>);
}
