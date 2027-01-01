import { rpgNiveauMaxStructure, rpgFaveurStructure, rpgPrixNiveauStructure, rpgNiveauStructure, rpgOrDuNiveau, rpgOrParTour } from './rpgStructuresNiveaux.js';
import { ElementEmblem } from './rpgEmblemes.jsx';
import { RPG_STRUCTURES } from './rpgStructures.js';
import { rpgCoffreDePieces } from './RpgOr.jsx';
import { cadreStructure } from './rpgCadreStructure.js';
import './rpg-structures-niveaux.css';

const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const Piece = () => <img src={piece} alt="" aria-hidden="true" draggable="false" />;

const production = (niveau, carteOuEntite) => `${rpgOrParTour(niveau, carteOuEntite)} or par tour`;

const REFUS = {
  or: 'Pas assez d’or.',
  'structure-amelioree': 'Une seule amélioration par tour.',
  'moment-invalide': 'Attendez votre phase principale.',
};

/** Les mêmes refus sur le bouton du téléphone, où aucune infobulle ne s'ouvre. */
const REFUS_COURTS = { or: 'Or manquant', 'structure-amelioree': 'Au prochain tour' };

/** Le cadre d'une Structure en jeu, plus riche à chaque niveau. */
export function RpgCadreStructure({ carte, entite }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  const { cadre, zone } = cadreStructure(carte, niveau);
  return <span key={niveau} className="rpg-structure-cadre" data-niveau={niveau} style={{ '--cadre-structure': cadre, '--cadre-zone': zone ?? undefined }}>
    {zone && <span className="rpg-face-moderne__reflet" />}
  </span>;
}

/** Le niveau d'une Structure en jeu, dans le coin de sa carte. */
export function RpgNiveauStructure({ entite, ameliorable = false }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  return <span key={niveau} className={`rpg-structure-niveau${ameliorable ? ' is-ameliorable' : ''}`} data-niveau={niveau}
    title={`NIV.${niveau} : ${production(niveau, entite)}`} aria-hidden="true">
    NIV.{niveau}{ameliorable && <i />}
  </span>;
}

/** Le coffre posé sur la carte : fermé au niveau 1, puis ouvert et de plus en
 * plus plein, avec l'or reçu à chaque tour, revenu fixe compris. */
export function RpgCoffreStructure({ entite }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  const bonus = rpgOrDuNiveau(niveau, entite) > 0;
  const etat = !bonus ? 'ferme' : niveau <= 3 ? 'peu' : niveau < rpgNiveauMaxStructure(entite) ? 'plein' : 'comble';
  return <span key={niveau} className="rpg-structure-coffre" data-coffre={etat} aria-hidden="true">
    {bonus && <b>+{rpgOrParTour(niveau, entite)}</b>}
    <img src={rpgCoffreDePieces(etat)} alt="" draggable="false" />
  </span>;
}

/** La commande du menu d'une Structure. `amelioration` : { niveau, prix, refus, onAmeliorer }. */
export function RpgBoutonAmeliorer({ amelioration }) {
  const { niveau, prix, refus, onAmeliorer, carte } = amelioration;
  const suivant = niveau + 1;
  return <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--ameliorer" disabled={Boolean(refus)}
    aria-label={`Améliorer au niveau ${suivant} pour ${prix} pièces d’or${refus ? `. ${REFUS[refus] ?? 'Impossible pour le moment.'}` : ''}`}
    title={refus ? REFUS[refus] ?? 'Impossible pour le moment.' : `NIV.${suivant} : ${production(suivant, carte)}`}
    onClick={(event) => { event.stopPropagation(); onAmeliorer(); }}>
    <span>NIV.{suivant}</span><small>{refus ? REFUS_COURTS[refus] ?? 'Pas maintenant' : `${rpgOrParTour(suivant, carte)} or / tour`}</small><b><Piece />{prix}</b>
  </button>;
}

const EVOLUTION_REFUS = {
  or: 'Pas assez d’or.',
  'moment-invalide': 'Attendez votre phase principale.',
  silence: 'Réduite au Silence : elle ne peut pas évoluer.',
  'niveau-max': 'Déjà au niveau maximal.',
};

/** La commande d'évolution d'une créature : 1 or pour le niveau 2, 2 or pour
 * le niveau 3. `evolution` : { niveau, prix, refus, onEvoluer }. */
export function RpgBoutonEvoluer({ evolution }) {
  const { niveau, prix, refus, onEvoluer } = evolution;
  return <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--evoluer" disabled={Boolean(refus)}
    aria-label={`Évoluer au niveau ${niveau} pour ${prix} pièce${prix > 1 ? 's' : ''} d’or${refus ? `. ${EVOLUTION_REFUS[refus] ?? 'Impossible pour le moment.'}` : ''}`}
    title={refus ? EVOLUTION_REFUS[refus] ?? 'Impossible pour le moment.' : `NIV.${niveau} pour ${prix} or`}
    onClick={(event) => { event.stopPropagation(); onEvoluer(); }}>
    <span>NIV.{niveau}</span><small>{refus ? (EVOLUTION_REFUS[refus] ?? 'Pas maintenant') : 'Évoluer'}</small><b><Piece />{prix}</b>
  </button>;
}

/** Sur la carte agrandie : ce que donne chaque niveau, et son prix. */
export function RpgNiveauxStructure({ entite = null, carte }) {
  if (!carte?.structure) return null;
  const actuel = entite ? rpgNiveauStructure(entite) : 1;
  const maximum = rpgNiveauMaxStructure(carte);
  const bonus = rpgFaveurStructure(carte);
  const niveaux = Array.from({ length: maximum }, (_, index) => index + 1);
  return <dl className="rpg-mots-cles__liste rpg-structure-niveaux" aria-label="Niveaux de la Structure">
    <div className="rpg-mots-cles__encadre">
      <dt>Niveaux</dt>
      <dd>
        <ul>{niveaux.map((niveau) => <li key={niveau} aria-current={niveau === actuel ? 'true' : undefined}>
          <b>NIV.{niveau}</b><span>{rpgOrParTour(niveau, carte)} or</span>{niveau > actuel && <em><Piece />{rpgPrixNiveauStructure(carte, niveau)}</em>}
        </li>)}</ul>
        L’or arrive au début de chaque tour. Une amélioration par tour.
        {bonus && <p className="rpg-structure-niveaux__bonus" data-structure-bonus-niveau={maximum}>
          <b>NIV.{maximum} — Bonus continu{actuel === maximum ? ' actif' : ''}</b>{' '}
          {bonus.texte} Toutes couleurs, toutes voies en Conquête. Ne se cumule pas à chaque tour. Le Silence suspend ce bonus sur la créature.
        </p>}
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

/** Dans l’éditeur : revenu identique, faveur du niveau 6 propre à chaque Structure. */
export function RpgChoixStructure({ choisie, onChoisir, onOpenCard = null, artUrl }) {
  const carte = RPG_STRUCTURES.find((s) => s.id === choisie);
  return <fieldset className="rpg-choix-structure">
    <legend>Structure</legend>
    <div className="rpg-choix-structure__options" role="radiogroup" aria-label="Structure du deck">
      {RPG_STRUCTURES.map((s) => <button type="button" key={s.id} role="radio" aria-checked={s.id === choisie} data-structure={s.id}
        aria-label={`${s.name}. NIV.6 — ${s.bonusNiveau6.texte}`} title={`${s.name} — NIV.6 : ${s.bonusNiveau6.texte}`} onClick={() => onChoisir(s.id)}>
        <img src={artUrl?.(s.id)} alt="" /><span aria-hidden="true"><ElementEmblem element={s.element} /></span>
      </button>)}
    </div>
    <p aria-live="polite"><button type="button" className="rpg-choix-structure__nom" onClick={() => onOpenCard?.(carte)}>{carte.name}</button> Les cinq rapportent autant d’or. <span className="rpg-choix-structure__bonus">NIV.6 — {carte.bonusNiveau6.texte}</span></p>
  </fieldset>;
}
