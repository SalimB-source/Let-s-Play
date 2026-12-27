import { RPG_STRUCTURE_NIVEAU_MAX, RPG_STRUCTURE_PRIX, rpgNiveauStructure, rpgOrDuNiveau, rpgOrParTour } from './rpgStructuresNiveaux.js';
import { duelCardById } from './rpgCards.js';
import { ElementEmblem } from './rpgEmblemes.jsx';
import { RPG_STRUCTURES } from './rpgStructures.js';
import { rpgCoffreDePieces } from './RpgOr.jsx';
import './rpg-structures-niveaux.css';

const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const Piece = () => <img src={piece} alt="" aria-hidden="true" draggable="false" />;
const niveaux = Array.from({ length: RPG_STRUCTURE_NIVEAU_MAX }, (_, index) => index + 1);

const production = (niveau) => `${rpgOrParTour(niveau)} or par tour`;

/** Le bonus des créatures puis l'or du niveau. La carte nomme déjà le bonus :
 * un pourcentage s'écrit donc seul. */
const gains = (carte, niveau) => {
  const bonus = carte?.site?.bonusParNiveau?.[niveau - 1];
  return [bonus?.match(/^\+\d+ %/)?.[0] ?? bonus, production(niveau)].filter(Boolean).join(' · ');
};

const REFUS = {
  or: 'Pas assez d’or.',
  'structure-amelioree': 'Une seule amélioration par tour.',
  'moment-invalide': 'Attendez votre phase principale.',
};

/** Les mêmes refus sur le bouton du téléphone, où aucune infobulle ne s'ouvre. */
const REFUS_COURTS = { or: 'Or manquant', 'structure-amelioree': 'Au prochain tour' };

/** Le niveau d'une Structure en jeu, dans le coin de sa carte. */
export function RpgNiveauStructure({ entite, ameliorable = false }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  return <span key={niveau} className={`rpg-structure-niveau${ameliorable ? ' is-ameliorable' : ''}`} data-niveau={niveau}
    title={`NIV.${niveau} : ${gains(duelCardById(entite.carteId), niveau)}`} aria-hidden="true">
    NIV.{niveau}{ameliorable && <i />}
  </span>;
}

/** Le coffre posé sur la carte : fermé au niveau 1, puis ouvert et de plus en
 * plus plein, avec l'or reçu à chaque tour, revenu fixe compris. */
export function RpgCoffreStructure({ entite }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  const bonus = rpgOrDuNiveau(niveau) > 0;
  const etat = !bonus ? 'ferme' : niveau <= 3 ? 'peu' : niveau < RPG_STRUCTURE_NIVEAU_MAX ? 'plein' : 'comble';
  return <span key={niveau} className="rpg-structure-coffre" data-coffre={etat} aria-hidden="true">
    {bonus && <b>+{rpgOrParTour(niveau)}</b>}
    <img src={rpgCoffreDePieces(etat)} alt="" draggable="false" />
  </span>;
}

/** La commande du menu d'une Structure. `amelioration` : { carte, niveau, prix, refus, onAmeliorer }. */
export function RpgBoutonAmeliorer({ amelioration }) {
  const { carte, niveau, prix, refus, onAmeliorer } = amelioration;
  const suivant = niveau + 1;
  return <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--ameliorer" disabled={Boolean(refus)}
    aria-label={`Améliorer au niveau ${suivant} pour ${prix} pièces d’or${refus ? `. ${REFUS[refus] ?? 'Impossible pour le moment.'}` : ''}`}
    title={refus ? REFUS[refus] ?? 'Impossible pour le moment.' : `NIV.${suivant} : ${gains(carte, suivant)}`}
    onClick={(event) => { event.stopPropagation(); onAmeliorer(); }}>
    <span>NIV.{suivant}</span><small>{refus ? REFUS_COURTS[refus] ?? 'Pas maintenant' : `${rpgOrParTour(suivant)} or / tour`}</small><b><Piece />{prix}</b>
  </button>;
}

/** Sur la carte agrandie : ce que donne chaque niveau, et son prix. */
export function RpgNiveauxStructure({ entite = null, carte }) {
  if (!carte?.structure) return null;
  const actuel = entite ? rpgNiveauStructure(entite) : 1;
  return <dl className="rpg-mots-cles__liste rpg-structure-niveaux" aria-label="Niveaux de la Structure">
    <div className="rpg-mots-cles__encadre">
      <dt>Niveaux</dt>
      <dd>
        <ul>{niveaux.map((niveau) => <li key={niveau} aria-current={niveau === actuel ? 'true' : undefined}>
          <b>NIV.{niveau}</b><span>{gains(carte, niveau).replace(' par tour', '')}</span>{niveau > actuel && <em><Piece />{RPG_STRUCTURE_PRIX[niveau]}</em>}
        </li>)}</ul>
        L’or arrive au début de chaque tour. Une amélioration par tour.
      </dd>
    </div>
  </dl>;
}

/** Sur la fiche d'un deck : la Structure avec laquelle il commence. */
export function RpgStructureLigne({ carte, artUrl, onOpenCard = null }) {
  if (!carte) return null;
  const contenu = <><img src={artUrl(carte.id)} alt="" /><span><small>Structure</small><strong>{carte.name}</strong><em>{carte.text}</em></span></>;
  return onOpenCard
    ? <button type="button" className="rpg-structure-ligne" aria-label={`Voir ${carte.name}`} onClick={() => onOpenCard(carte)}>{contenu}</button>
    : <div className="rpg-structure-ligne">{contenu}</div>;
}

/** Dans l'éditeur : une Structure par deck, parmi les cinq. `conseillee` est
 * celle de l'élément principal, jouée tant qu'aucune autre n'est choisie. */
export function RpgChoixStructure({ choisie, conseillee, onChoisir, onOpenCard = null, artUrl }) {
  const carte = RPG_STRUCTURES.find((s) => s.id === choisie);
  return <fieldset className="rpg-choix-structure">
    <legend>Structure</legend>
    <div className="rpg-choix-structure__options" role="radiogroup" aria-label="Structure du deck">
      {RPG_STRUCTURES.map((s) => <button type="button" key={s.id} role="radio" aria-checked={s.id === choisie} data-structure={s.id}
        aria-label={`${s.name}. ${s.text}${s.id === conseillee ? ' Conseillée pour ce deck.' : ''}`} title={s.name} onClick={() => onChoisir(s.id)}>
        <img src={artUrl?.(s.id)} alt="" /><span aria-hidden="true"><ElementEmblem element={s.element} /></span>{s.id === conseillee && <i aria-hidden="true">★</i>}
      </button>)}
    </div>
    <p aria-live="polite"><button type="button" className="rpg-choix-structure__nom" onClick={() => onOpenCard?.(carte)}>{carte.name}</button> {carte.text}</p>
  </fieldset>;
}
