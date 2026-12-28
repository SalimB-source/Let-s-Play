import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation } from './rpgAnimations.js';
import { cardById } from './rpgCards.js';
import { rpgTextesDisparus } from './rpgTexteEtat.js';
import './rpg-miss.css';

const MOTS = {
  contreAttaque: 'CONTRE-\nATTAQUE', blocage: 'DÉFENSE', tenacite: 'TÉNACITÉ', furie: 'FURIE',
  etourdissement: 'ÉTOURDIE', poison: 'POISON', gel: 'GEL',
};
const DUREE = 1400;

function Mot({ type, rang = 0 }) {
  return <b className={`rpg-texte-etat__mot is-${type}`} style={rang ? { '--mot-rang': rang } : undefined}>{MOTS[type]}</b>;
}

/** Valeurs dont la hausse affiche le mot : états de la créature et numéros des
 * signaux du moteur. Une baisse (compte à rebours, guérison) ne dit rien. */
function mesures(entite, signaux, tenacite) {
  return {
    contreAttaque: [signaux?.contreAttaque ?? 0],
    blocage: [signaux?.blocage ?? 0],
    tenacite: [tenacite?.token ?? 0],
    furie: [entite?.furieDeclenchee ? 1 : 0],
    etourdissement: [entite?.etourdissementToursRestants ?? 0],
    poison: [entite?.poison?.toursRestants ?? 0, signaux?.poison ?? 0],
    gel: [entite?.gelToursRestants ?? 0],
  };
}

/** Les mots de combat au-dessus de la carte, dans le style d'« ESQUIVE ». Une
 * carte qui apparaît ne rejoue rien, sauf son retour en jeu par Ténacité. */
export default function RpgTexteEtat({ entite, signaux = null, tenacite = null }) {
  const id = entite?.id;
  const actuelles = mesures(entite, signaux, tenacite);
  const signature = JSON.stringify(actuelles);
  const precedent = useRef(null);
  if (!precedent.current) precedent.current = { id, valeurs: { ...actuelles, tenacite: [0] } };
  const sequence = useRef(0);
  const timers = useRef({});
  const [visibles, setVisibles] = useState({});

  useEffect(() => () => Object.values(timers.current).forEach((timer) => window.clearTimeout(timer)), []);
  useEffect(() => {
    const valeurs = JSON.parse(signature);
    const avant = precedent.current;
    precedent.current = { id, valeurs };
    if (avant.id !== id) {
      Object.values(timers.current).forEach((timer) => window.clearTimeout(timer));
      setVisibles({});
      return;
    }
    for (const type of Object.keys(MOTS)) {
      if (!valeurs[type].some((valeur, i) => valeur > avant.valeurs[type][i])) continue;
      const token = ++sequence.current;
      setVisibles((courants) => ({ ...courants, [type]: token }));
      window.clearTimeout(timers.current[type]);
      timers.current[type] = window.setTimeout(() => setVisibles((courants) => ({ ...courants, [type]: null })), dureeAnimation(DUREE));
    }
  }, [id, signature]);

  const types = Object.keys(MOTS).filter((type) => visibles[type]);
  if (!types.length) return null;
  // CONTRE-ATTAQUE occupe deux lignes : les mots suivants descendent d'autant.
  const decalage = types[0] === 'contreAttaque' ? .7 : 0;
  return <span className="rpg-texte-etat" aria-hidden="true">
    {types.map((type, i) => <Mot key={`${type}-${visibles[type]}`} type={type} rang={i ? i + decalage : 0} />)}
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
      if (!entite.contreAttaque && !cardById(entite.carteId)?.riposteAttaque && !entite.poison && !entite.defensePreparee) continue;
      const hote = surface.querySelector(`[data-entity-id="${entite.id}"], [data-moba-entity="${entite.id}"]`);
      const rect = (hote?.querySelector('.rpg-card, button') ?? hote)?.getBoundingClientRect();
      if (!rect?.width) continue;
      places.current.set(`${cote}:${entite.id}`, { left: (rect.left - table.left) * echelle, top: (rect.top - table.top) * echelle,
        width: rect.width * echelle, height: rect.height * echelle });
    }
  });
  return textes.map((texte) => <span key={texte.id} className="rpg-texte-etat-disparu" style={texte.place} aria-hidden="true"><Mot type={texte.mot} /></span>);
}
