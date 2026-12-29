/**
 * Le coffre de quête de l'accueil, peint comme le Coffret du Souk.
 *
 * L'image (`tools/coffret/rendre-coffres.py`) existe en deux versions
 * superposées : le coffre fermé, et le même coffre **éveillé**, dont la lumière
 * filtre par la jointure et la pierre de serrure. L'opacité de la seconde dit
 * l'état :
 *
 *   - `encours` : la lumière monte avec la quête (`progres`, de 0 à 100) — on
 *     voit le coffre se remplir avant de lire la jauge ;
 *   - `pret`    : il rayonne, sautille et crache des étincelles : il n'attend
 *     qu'un clic, et l'ouverture (`RpgCoffreOuverture`) passe en plein écran ;
 *   - `ouvert`  : éteint et gris, le gain coché. Son intérieur ne se voit jamais.
 *
 * Le métal suit le gain (`rpgCoffreMetal.js`) : bois, argent, or — et violet
 * pour le Coffre de la semaine, qui se demande explicitement.
 *
 * Le curseur incline le coffre dans la perspective de sa scène ; un coffre
 * verrouillé répond au doigt par une secousse. Le mouvement réduit coupe
 * l'inclinaison et les animations, jamais les états.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import { coffrePeint, metalPourGain } from './rpgCoffreMetal.js';
import './rpg-coffre-dore.css';

const BASE = import.meta.env?.BASE_URL ?? '/';
const ETINCELLES = [0, 1, 2, 3, 4, 5];

/** L'inclinaison maximale offerte au curseur, en degrés. */
const PENCHE_X = 14;
const PENCHE_Y = 26;

export default function RpgCoffreDore({
  etat = 'encours', montant = null, metal: metalForce = null, gain = 'dessous', progres = 0,
  sousTitre = null, onClick = null, title = null, style = null, ...reste
}) {
  const metal = metalForce ?? metalPourGain(montant);
  const image = coffrePeint(metal);
  const ouvert = etat === 'ouvert';
  const pret = etat === 'pret';
  const Balise = onClick ? 'button' : 'div';

  const [penche, setPenche] = useState({ x: 0, y: 0 });
  const [secousse, setSecousse] = useState(false);
  const minuteur = useRef(null);
  useEffect(() => () => clearTimeout(minuteur.current), []);

  const survol = useCallback((evt) => {
    if (rpgAnimationsReduites()) return;
    const boite = evt.currentTarget.getBoundingClientRect();
    if (!boite.width || !boite.height) return;
    const dx = (evt.clientX - boite.left) / boite.width - 0.5;
    const dy = (evt.clientY - boite.top) / boite.height - 0.5;
    setPenche({ x: dy * PENCHE_X, y: dx * PENCHE_Y });
  }, []);
  const repos = useCallback(() => setPenche({ x: 0, y: 0 }), []);

  // Verrouillé : on le fait tressauter plutôt que de rester muet.
  const tressauter = () => {
    if (etat !== 'encours' || rpgAnimationsReduites()) return;
    setSecousse(true);
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setSecousse(false), 420);
  };

  const aDroite = gain === 'droite';
  const classes = [
    'rpg-coffre-dore',
    `is-${etat}`,
    onClick ? 'is-cliquable' : 'is-verrouille',
    aDroite ? 'is-gain-droite' : '',
    secousse ? 'is-secousse' : '',
  ].filter(Boolean).join(' ');
  // Un coffre en cours ne luit jamais autant qu'un coffre prêt.
  const eveil = pret ? 1 : ouvert ? 0 : Math.max(0, Math.min(100, Number(progres) || 0)) * .007;

  return (
    <Balise
      {...(onClick ? { type: 'button', onClick } : { onPointerDown: tressauter })}
      className={classes}
      data-coffre-dore={etat}
      data-coffre-metal={metal}
      data-coffre-dore-montant={montant ?? undefined}
      data-coffre-gain={gain}
      title={title ?? undefined}
      onPointerMove={survol}
      onPointerLeave={repos}
      style={{
        '--coffre-feu': image.eclats[0],
        '--coffre-coeur': image.eclats[1],
        '--coffre-eveil': Number(eveil.toFixed(2)),
        '--penche-x': `${penche.x.toFixed(2)}deg`,
        '--penche-y': `${penche.y.toFixed(2)}deg`,
        ...style,
      }}
      {...reste}
    >
      <span className="rpg-coffre-dore__scene" aria-hidden="true">
        <span className="rpg-coffre-dore__aura" />
        <span className="rpg-coffre-dore__ombre" />
        <span className="rpg-coffre-dore__objet">
          <img className="rpg-coffre-dore__image" src={`${BASE}${image.ferme}`} alt="" draggable="false" />
          {!ouvert && <img className="rpg-coffre-dore__image rpg-coffre-dore__eveil" src={`${BASE}${image.eveille}`} alt="" draggable="false" />}
        </span>
        {pret && ETINCELLES.map((i) => <i key={i} className="rpg-coffre-dore__etincelle" style={{ '--i': i }} />)}
      </span>

      {montant != null && (
        <span className="rpg-coffre-dore__montant">
          {ouvert ? (
            /* Une coche gravée, pas le glyphe : il manque dans certaines
               polices et laisserait la place vide. */
            <svg className="rpg-coffre-dore__coche" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M5 12.5 10 17.5 19 7" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : <RpgCreditIcon />}
          <strong>{aDroite && !ouvert ? `+${montant}` : montant}</strong>
        </span>
      )}
      {sousTitre && <span className="rpg-coffre-dore__sous">{sousTitre}</span>}
    </Balise>
  );
}
