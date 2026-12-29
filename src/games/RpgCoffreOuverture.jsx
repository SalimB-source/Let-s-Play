/**
 * L'ouverture d'un coffre de quête — src/games/RpgCoffreOuverture.jsx
 * ===================================================================
 * Un petit jeu, pas un écran de compte : le coffre atterrit au milieu de la
 * nuit et **le joueur le frappe**. Chaque coup le fait tressauter, sa lumière
 * filtre un peu plus et des pièces sautent ; au troisième, il tremble puis
 * éclate comme le Coffret du Souk, et les pièces rejoignent le gain qui défile.
 *
 * Les règles de la maison :
 *
 *   - **les crédits sont déjà en bourse** quand l'ouverture s'affiche (le
 *     portefeuille les a versés au clic) : la quitter ne coûte rien ;
 *   - les coffres qui offrent des cartes (cycle, semaine) ont **déjà** ouvert
 *     leurs paquets : « Voir les cartes » découvre la cérémonie de
 *     retournement (`RpgBoosterOuverture`) qui attendait dessous ;
 *   - l'intérieur du coffre ne se voit jamais : il vole en éclats ;
 *   - « Ouvrir d'un coup » passe les trois frappes, Échap referme.
 *
 * Le mouvement réduit montre directement le coffre éveillé et son gain.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { creditsLisible } from './rpgCredits.js';
import { coffrePeint } from './rpgCoffreMetal.js';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import RpgBoosterEclats from './RpgBoosterEclats.jsx';
import RpgCreditIcon from './RpgCreditIcon.jsx';
import './rpg-coffre-ouverture.css';

const BASE = import.meta.env?.BASE_URL ?? '/';
/** Frapper trois fois : assez pour la tension, pas assez pour lasser. */
export const COUPS = 3;
/** L'explosion tombe à 0,97 s de `coffret-ouvre.wav`, après les secousses. */
const ECLAT = 970;
const DEFILE = 900;
const INVITES = ['Frappez le coffre !', 'Encore !', 'Il va céder !'];

/** Le gain défile de zéro au montant, en ralentissant. */
function Compteur({ montant, immediat }) {
  const [valeur, setValeur] = useState(immediat ? montant : 0);
  useEffect(() => {
    if (immediat) { setValeur(montant); return undefined; }
    const depart = performance.now();
    let trame = 0;
    const avancer = () => {
      const t = Math.min(1, (performance.now() - depart) / DEFILE);
      setValeur(Math.round(montant * (1 - (1 - t) ** 3)));
      if (t < 1) trame = window.requestAnimationFrame(avancer);
    };
    trame = window.requestAnimationFrame(avancer);
    return () => window.cancelAnimationFrame(trame);
  }, [montant, immediat]);
  return creditsLisible(valeur);
}

export default function RpgCoffreOuverture({ coffre, paquetsObtenus = 0, onFermer, onPlaySfx }) {
  const [reduit] = useState(() => rpgAnimationsReduites());
  const [coups, setCoups] = useState(0);
  // `scelle` (on frappe) → `cede` (il tremble) → `ouvert` (le gain).
  const [phase, setPhase] = useState(reduit ? 'ouvert' : 'scelle');
  const phaseRef = useRef(phase);
  const coupsRef = useRef(0);
  const eclatsRef = useRef(null);
  const coffreRef = useRef(null);
  const eveilRef = useRef(null);
  const gainRef = useRef(null);
  const suiteRef = useRef(null);
  const minuteurs = useRef([]);
  const image = coffrePeint(coffre?.genre);
  const teintes = image.eclats;

  useEffect(() => () => { minuteurs.current.forEach(clearTimeout); }, []);
  const plusTard = (fn, ms) => { minuteurs.current.push(setTimeout(fn, ms)); };
  const passer = (suivante) => { phaseRef.current = suivante; setPhase(suivante); };

  const ceder = () => {
    if (phaseRef.current !== 'scelle') return;
    passer('cede');
    onPlaySfx?.('coffret_ouvre');
    eclatsRef.current?.emettre('charge', coffreRef.current, { teintes });
    plusTard(() => {
      eclatsRef.current?.emettre('coffret', coffreRef.current, { image: eveilRef.current, teintes, feu: teintes[0], table: false });
      passer('ouvert');
      plusTard(() => eclatsRef.current?.emettre('butin', gainRef.current), 120);
    }, ECLAT);
  };

  const frapper = () => {
    if (phaseRef.current !== 'scelle') return;
    coupsRef.current += 1;
    setCoups(coupsRef.current);
    if (coupsRef.current >= COUPS) { ceder(); return; }
    onPlaySfx?.('coffre_coup');
    eclatsRef.current?.emettre('coup', coffreRef.current, { force: coupsRef.current, teintes });
  };

  // Le clavier suit le geste : d'abord le coffre, puis le bouton de sortie.
  useEffect(() => {
    if (phase === 'scelle') coffreRef.current?.focus({ preventScroll: true });
    if (phase === 'ouvert') suiteRef.current?.focus({ preventScroll: true });
  }, [phase]);

  const fermer = useCallback(() => onFermer?.(), [onFermer]);
  useEffect(() => {
    const surTouche = (event) => { if (event.key === 'Escape') { event.preventDefault(); fermer(); } };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [fermer]);

  if (!coffre) return null;

  const ouvert = phase === 'ouvert';
  const avecCartes = paquetsObtenus > 0;
  const note = avecCartes
    ? `Et ${paquetsObtenus} paquet${paquetsObtenus > 1 ? 's' : ''} de cartes à retourner !`
    : coffre.paquets > 0
      ? 'Le comptoir n’est pas encore ouvert : ce coffre ne verse que ses crédits.'
      : 'Crédits encaissés dans votre bourse.';

  return (
    <div
      className={`rpg-coffre-ouverture is-${phase}${reduit ? ' is-reduit' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="coffre-ouverture-titre"
      data-coffre-ouverture={coffre.genre}
      data-coffre-ouverture-phase={phase}
      data-coffre-ouverture-paquets={paquetsObtenus}
      style={{ '--coffre-feu': teintes[0], '--coffre-coeur': teintes[1], '--coups': coups }}
    >
      <h2 id="coffre-ouverture-titre" className="rpg-coffre-ouverture__titre">{coffre.nom}</h2>

      <div className="rpg-coffre-ouverture__scene">
        <span className="rpg-coffre-ouverture__lumiere" aria-hidden="true" />
        {(!ouvert || reduit) && (
          <button
            ref={coffreRef}
            type="button"
            className="rpg-coffre-ouverture__coffre"
            data-coffre-frapper={coups}
            aria-label={`Frapper le coffre, coup ${Math.min(COUPS, coups + 1)} sur ${COUPS}`}
            disabled={ouvert}
            onClick={frapper}
          >
            <span className="rpg-coffre-ouverture__ombre" aria-hidden="true" />
            {/* La clé rejoue la secousse à chaque coup. */}
            <span key={coups} className={`rpg-coffre-ouverture__corps${coups > 0 ? ' is-frappe' : ''}`}>
              <img src={`${BASE}${image.ferme}`} alt="" draggable="false" />
              <img ref={eveilRef} className="rpg-coffre-ouverture__eveil" src={`${BASE}${image.eveille}`} alt="" draggable="false" />
            </span>
          </button>
        )}
        {ouvert && (
          <div className="rpg-coffre-ouverture__butin">
            <p ref={gainRef} className="rpg-coffre-ouverture__gain" data-coffre-gain={coffre.credits}>
              <RpgCreditIcon anime />
              <b aria-hidden="true">+<Compteur montant={coffre.credits} immediat={reduit} /></b>
              <span className="sr-only">+{creditsLisible(coffre.credits)} crédits</span>
            </p>
            <p className="rpg-coffre-ouverture__note">{note}</p>
          </div>
        )}
      </div>

      <div className="rpg-coffre-ouverture__pied">
        {ouvert ? (
          <button ref={suiteRef} type="button" className="rpg-coffre-ouverture__suite" data-coffre-suite onClick={fermer}>
            {avecCartes ? 'Voir les cartes' : 'Encaisser'}
          </button>
        ) : (
          <>
            <p className="rpg-coffre-ouverture__invite" aria-live="polite">{INVITES[coups] ?? ' '}</p>
            <span className="rpg-coffre-ouverture__coups" aria-hidden="true">
              {INVITES.map((texte, i) => <i key={texte} className={i < coups ? 'is-porte' : ''} />)}
            </span>
            <button type="button" className="rpg-coffre-ouverture__passer" data-coffre-passer disabled={phase !== 'scelle'} onClick={ceder}>Ouvrir d’un coup</button>
          </>
        )}
      </div>
      <RpgBoosterEclats ref={eclatsRef} />
    </div>
  );
}
