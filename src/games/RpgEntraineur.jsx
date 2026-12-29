import { useId, useLayoutEffect, useRef, useState } from 'react';
import { placerEntraineur, selecteursEntraineur } from './rpgEntraineur.js';
import './rpg-tutorial.css';
import './rpg-entraineur.css';

const DEBORD = 8;
const PERIODE = 100;
// Une cible peut arriver après une animation : on l'attend avant de parler sans elle.
const PATIENCE = 10;

function elementsVisibles(conseil) {
  for (const selecteur of selecteursEntraineur(conseil)) {
    const trouves = [...document.querySelectorAll(selecteur)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth;
    });
    // Deux exemplaires de la carte conseillée : un seul suffit.
    if (trouves.length) return conseil.carte ? trouves.slice(0, 1) : trouves;
  }
  return [];
}

/** « NIV.2 » : ni les guillemets ni la ponctuation ne passent seuls à la ligne. */
const souder = (texte) => texte.replace(/« /g, '«\u00a0').replace(/ ([»:!?])/g, '\u00a0$1');

/** Un aperçu de carte ou une fenêtre ouverte par-dessus la cible a la priorité. */
function estCouvert(el) {
  const r = el.getBoundingClientRect();
  const dessus = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    .find((e) => !e.closest('.rpg-entraineur'));
  return Boolean(dessus && !el.contains(dessus) && !dessus.contains(el));
}

function zoneDe(el, avecPrix) {
  const r = el.getBoundingClientRect();
  // Le prix d'une carte de l'étal est écrit juste en dessous.
  const bas = r.bottom + (avecPrix ? r.height * 0.26 : 0);
  const left = Math.max(0, r.left - DEBORD);
  const top = Math.max(0, r.top - DEBORD);
  return {
    left: Math.round(left), top: Math.round(top),
    width: Math.round(Math.min(window.innerWidth, r.right + DEBORD) - left),
    height: Math.round(Math.min(window.innerHeight, bas + DEBORD) - top),
  };
}

/** Les cases d'une rangée se montrent d'un seul cadre. */
function reunir(cadres) {
  const left = Math.min(...cadres.map((z) => z.left)); const top = Math.min(...cadres.map((z) => z.top));
  return { left, top, width: Math.max(...cadres.map((z) => z.left + z.width)) - left, height: Math.max(...cadres.map((z) => z.top + z.height)) - top };
}

/**
 * L'entraîneur du premier duel, avec l'habillage du tutoriel : la table
 * s'assombrit, l'élément à toucher reste éclairé et encadré, le texte se tient au
 * milieu. Le voile laisse passer les gestes : le joueur reste libre de jouer autrement.
 */
export default function RpgEntraineur({ conseil }) {
  const panneauRef = useRef(null);
  const masque = useId();
  const [reduit, setReduit] = useState(false);
  const [vue, setVue] = useState(null);
  const cible = conseil?.cible;
  const cle = conseil ? JSON.stringify(conseil) : null;

  useLayoutEffect(() => {
    if (!cle || reduit) { setVue(null); return undefined; }
    let absences = 0;
    const suivi = JSON.parse(cle);
    const mesurer = () => {
      const elements = elementsVisibles(suivi);
      absences = elements.length ? 0 : absences + 1;
      const montrer = elements.length ? !estCouvert(elements[0]) : absences > PATIENCE;
      const panneau = panneauRef.current;
      const ecran = { width: window.innerWidth, height: window.innerHeight };
      const cadres = montrer ? elements.map((el) => zoneDe(el, Boolean(suivi.carte))) : [];
      const zones = suivi.zone && cadres.length ? [reunir(cadres)] : cadres;
      const suite = montrer && panneau
        ? { ecran, zones, place: placerEntraineur(ecran, { width: panneau.offsetWidth, height: panneau.offsetHeight }, zones) }
        : null;
      setVue((avant) => (JSON.stringify(avant) === JSON.stringify(suite) ? avant : suite));
    };
    mesurer();
    const minuteur = setInterval(mesurer, PERIODE);
    window.addEventListener('resize', mesurer);
    return () => { clearInterval(minuteur); window.removeEventListener('resize', mesurer); };
  }, [cle, reduit]);

  if (!conseil) return null;
  if (reduit) return <button type="button" className="rpg-entraineur__rouvrir" onClick={() => setReduit(false)}>Afficher les conseils</button>;
  return (
    <div className={`rpg-tutorial rpg-entraineur${vue ? ' is-visible' : ''}`} data-entraineur={conseil.id} data-cible={cible ?? undefined}>
      {vue?.zones.length > 0 && <>
        <svg className="rpg-entraineur__voile" width={vue.ecran.width} height={vue.ecran.height} aria-hidden="true">
          <mask id={masque}>
            <rect width="100%" height="100%" fill="#fff" />
            {vue.zones.map((z, i) => <rect key={i} x={z.left} y={z.top} width={z.width} height={z.height} rx="12" fill="#000" />)}
          </mask>
          <rect width="100%" height="100%" mask={`url(#${masque})`} />
        </svg>
        {vue.zones.map((z, i) => <div key={i} className="rpg-tutorial__spotlight rpg-entraineur__cadre" aria-hidden="true" style={z} />)}
      </>}
      <section ref={panneauRef} className={`rpg-tutorial__panel rpg-entraineur__panneau${conseil.traits?.length ? ' is-detaille' : ''}`} style={vue?.place} aria-label="Conseil">
        <button type="button" className="rpg-tutorial__close rpg-entraineur__reduire" aria-label="Masquer les conseils" title="Masquer les conseils" onClick={() => setReduit(true)}>×</button>
        <div role="status" aria-live="polite" aria-atomic="true">
          <h2>{souder(conseil.titre)}</h2>
          <p className="rpg-tutorial__copy">{souder(conseil.texte)}</p>
          {conseil.traits?.length > 0 && <ul className="rpg-entraineur__traits">
            {conseil.traits.map(({ nom, texte }) => <li key={nom + texte}><strong>{souder(nom)}</strong> : {souder(texte)}</li>)}
          </ul>}
        </div>
      </section>
    </div>
  );
}
