import { RPG_STRUCTURE_NIVEAU_MAX, RPG_STRUCTURE_PRIX, rpgNiveauStructure } from './rpgStructuresNiveaux.js';
import './rpg-structures-niveaux.css';

const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const Piece = () => <img src={piece} alt="" aria-hidden="true" draggable="false" />;
const niveaux = Array.from({ length: RPG_STRUCTURE_NIVEAU_MAX }, (_, index) => index + 1);

const REFUS = {
  or: 'Pas assez d’or.',
  'structure-amelioree': 'Une seule amélioration par tour.',
  'moment-invalide': 'Attendez votre phase principale.',
};

/** Le niveau d'une Structure posée, dans le coin libre en face de ses PV. */
export function RpgNiveauStructure({ entite, ameliorable = false }) {
  const niveau = rpgNiveauStructure(entite);
  if (!niveau) return null;
  return <span key={niveau} className={`rpg-structure-niveau${ameliorable ? ' is-ameliorable' : ''}`} data-niveau={niveau}
    title={`Niveau ${niveau} : ${niveau} or par tour`} aria-hidden="true">
    {niveau}{ameliorable && <i />}
  </span>;
}

/** La commande du menu d'une Structure. `amelioration` : { niveau, prix, refus, onAmeliorer }. */
export function RpgBoutonAmeliorer({ amelioration }) {
  const { niveau, prix, refus, onAmeliorer } = amelioration;
  const suivant = niveau + 1;
  return <button type="button" className="rpg-card__effet-btn rpg-card__effet-btn--ameliorer" disabled={Boolean(refus)}
    aria-label={`Améliorer au niveau ${suivant} pour ${prix} pièces d’or${refus ? `. ${REFUS[refus] ?? 'Impossible pour le moment.'}` : ''}`}
    title={refus ? REFUS[refus] ?? 'Impossible pour le moment.' : `Niveau ${suivant} : ${suivant} or par tour`}
    onClick={(event) => { event.stopPropagation(); onAmeliorer(); }}>
    <span>Niv. {suivant}</span><b><Piece />{prix}</b>
  </button>;
}

/** Sur la carte agrandie : ce que rapporte chaque niveau, et son prix. */
export function RpgNiveauxStructure({ entite = null, carte }) {
  if (!carte?.structure) return null;
  const actuel = entite ? rpgNiveauStructure(entite) : 1;
  return <dl className="rpg-mots-cles__liste rpg-structure-niveaux" aria-label="Niveaux de la Structure">
    <div className="rpg-mots-cles__encadre">
      <dt>Niveaux</dt>
      <dd>
        <ul>{niveaux.map((niveau) => <li key={niveau} aria-current={niveau === actuel ? 'true' : undefined}>
          <b>Niv. {niveau}</b><span>{niveau} or par tour</span>{niveau > actuel && <em><Piece />{RPG_STRUCTURE_PRIX[niveau]}</em>}
        </li>)}</ul>
        Une amélioration par tour. Détruite, elle perd ses niveaux.
      </dd>
    </div>
  </dl>;
}
