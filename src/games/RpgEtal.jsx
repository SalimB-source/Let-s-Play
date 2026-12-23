import { useId } from 'react';
import { rpgCoutCarteAffiche } from './RpgOr.jsx';
import { RPG_ETAL_PRIX_RENOUVELLEMENT } from './rpgEtal.js';

/** L'étal de marchand qui habille la main (règles dans `rpgEtal.js`). */
const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const FESTONS = 11;

const Piece = () => <img src={piece} alt="" aria-hidden="true" draggable="false" />;

const REFUS = {
  'moment-invalide': 'Attendez votre phase principale pour renouveler l’étal.',
  'etal-renouvele': 'Étal déjà renouvelé ce tour.',
  'main-vide': 'L’étal est vide : il se remplit au début de votre tour.',
  'paquet-vide': 'Votre paquet est vide.',
  or: 'Il vous manque 1 pièce d’or.',
};
export const rpgTexteRefusEtal = (raison) => REFUS[raison] ?? 'Renouvellement impossible pour le moment.';

/** Le meuble et son auvent : décor seul, derrière et au-dessus des cartes. */
export function RpgEtalDecor() {
  const ombre = `rpg-etal-ombre-${useId().replaceAll(':', '')}`;
  const pas = 100 / FESTONS;
  return <>
    <span className="rpg-etal__meuble" aria-hidden="true" />
    <svg className="rpg-etal__auvent" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={ombre} x2="0" y2="1"><stop stopOpacity=".4" /><stop offset=".4" stopOpacity="0" /><stop offset="1" stopOpacity=".3" /></linearGradient></defs>
      {Array.from({ length: FESTONS }, (_, i) => {
        const trace = `M${i * pas} 0H${(i + 1) * pas}V66a${pas / 2} 34 0 0 1-${pas} 0Z`;
        return <g key={i}><path d={trace} fill={i % 2 ? '#d8bd86' : '#6f1d1b'} /><path d={trace} fill={`url(#${ombre})`} /></g>;
      })}
      <rect width="100" height="14" fill="#8a6230" />
    </svg>
  </>;
}

/** L'étiquette posée sous une carte. Le libellé de la carte dit déjà son prix. */
export function RpgEtalPrix({ carte, or = 0, offerte = false }) {
  if (!carte || carte.cost == null || carte.kind === 'terrain') return null;
  const prix = offerte ? 0 : rpgCoutCarteAffiche(carte);
  const manque = Math.max(0, prix - or);
  return <span className={`rpg-etal__prix${manque ? ' is-trop-cher' : ''}`} aria-hidden="true">
    <Piece />{prix}{manque > 0 && <small>manque {manque}</small>}
  </span>;
}

/** Renouveler : un premier geste ouvre le choix de la carte réservée,
 * un second l'annule. */
export function RpgEtalRenouveler({ refus = null, ouvert = false, onClick }) {
  return <button type="button" className="rpg-etal__renouveler" aria-expanded={ouvert}
    aria-disabled={refus ? true : undefined} aria-label={ouvert ? 'Annuler le renouvellement' : `Renouveler l’étal pour ${RPG_ETAL_PRIX_RENOUVELLEMENT} pièce d’or`}
    aria-description={refus ? rpgTexteRefusEtal(refus) : undefined}
    title={ouvert ? undefined : refus ? rpgTexteRefusEtal(refus) : 'Remplacer les cartes de l’étal, une fois par tour'} onClick={onClick}>
    <span>{ouvert ? 'Annuler' : refus === 'etal-renouvele' ? 'Renouvelé' : 'Renouveler'}</span>
    {!ouvert && refus !== 'etal-renouvele' && <b><Piece />{RPG_ETAL_PRIX_RENOUVELLEMENT}</b>}
  </button>;
}

export function RpgEtalReserve({ carte = null, onValider }) {
  return <div className="rpg-etal__reserve" role="group" aria-label="Renouveler l’étal">
    <p aria-live="polite">{carte ? <>Vous gardez <strong>{carte.name}</strong>.</> : 'Touchez une carte pour la garder, ou renouvelez tout.'}</p>
    <button type="button" className="rpg-etal__valider" onClick={onValider}>Renouveler <Piece />{RPG_ETAL_PRIX_RENOUVELLEMENT}</button>
  </div>;
}
