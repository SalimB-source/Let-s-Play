import { useId } from 'react';
import { rpgCoutCarteAffiche } from './RpgOr.jsx';
import { RPG_ETAL_NIVEAU_MAX, RPG_ETAL_NIVEAUX, RPG_ETAL_PRIX_AMELIORATION, RPG_ETAL_PRIX_RENOUVELLEMENT } from './rpgEtal.js';

/** L'étal de marchand qui habille la main (règles dans `rpgEtal.js`). */
const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const FESTONS = 11;

const Piece = () => <img src={piece} alt="" aria-hidden="true" draggable="false" />;

const REFUS = {
  'moment-invalide': 'Attendez votre phase principale pour renouveler l’étal.',
  'etal-renouvele': 'Étal déjà renouvelé ce tour.',
  'paquet-vide': 'Votre paquet est vide.',
  'etal-epuise': 'Votre paquet n’a plus de carte à ces coûts : améliorez l’étal.',
  or: 'Il vous manque 1 pièce d’or.',
};
/** Refus que le bouton annonce à la place de son prix. */
const SANS_PRIX = { 'etal-renouvele': 'Renouvelé', 'etal-epuise': 'Épuisé' };
export const rpgTexteRefusEtal = (raison) => REFUS[raison] ?? 'Renouvellement impossible pour le moment.';

/** Les lanternes de l'enseigne : une par niveau, allumées jusqu'au niveau atteint. */
function RpgEtalNiveau({ niveau }) {
  return <span className="rpg-etal__niveau" role="img" aria-label={`Étal de niveau ${niveau} sur ${RPG_ETAL_NIVEAU_MAX}`} data-etal-lanternes={niveau}>
    {RPG_ETAL_NIVEAUX.map((_, i) => <i key={i} className={i < niveau ? 'is-allumee' : undefined} />)}
  </span>;
}

/** Le meuble et son auvent, derrière et au-dessus des cartes. Avec `niveau`,
 * l'auvent porte les lanternes qui disent où en est l'étal. */
export function RpgEtalDecor({ niveau = null }) {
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
    {niveau != null && <RpgEtalNiveau niveau={niveau} />}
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

/** Renouveler : un seul geste, toutes les cartes changent. */
export function RpgEtalRenouveler({ niveau = 1, refus = null, onClick }) {
  const { coutMax } = RPG_ETAL_NIVEAUX[niveau - 1];
  return <button type="button" className="rpg-etal__bouton rpg-etal__renouveler"
    aria-disabled={refus ? true : undefined} aria-label={`Renouveler l’étal pour ${RPG_ETAL_PRIX_RENOUVELLEMENT} pièce d’or : coûts 1 à ${coutMax}`}
    aria-description={refus ? rpgTexteRefusEtal(refus) : undefined}
    title={refus ? rpgTexteRefusEtal(refus) : 'Remplacer toutes les cartes de l’étal, une fois par tour'} onClick={onClick}>
    <span><span className="rpg-etal__nom">{SANS_PRIX[refus] ?? 'Renouveler'}</span><small><i>Coûts </i>1 à {coutMax}</small></span>
    {!SANS_PRIX[refus] && <b><Piece />{RPG_ETAL_PRIX_RENOUVELLEMENT}</b>}
  </button>;
}

const REFUS_AMELIORER = {
  'moment-invalide': 'Attendez votre phase principale pour améliorer l’étal.',
  or: `Améliorer l’étal coûte ${RPG_ETAL_PRIX_AMELIORATION} pièces d’or.`,
};

/** Améliorer : un niveau de plus, et des cartes plus chères aussitôt. */
export function RpgEtalAmeliorer({ niveau = 1, refus = null, onClick }) {
  const max = niveau >= RPG_ETAL_NIVEAU_MAX;
  const { coutMax, favori } = RPG_ETAL_NIVEAUX[Math.min(niveau, RPG_ETAL_NIVEAU_MAX - 1)];
  const aide = max ? `Étal au niveau maximal : cartes de coût 1 à ${coutMax}.`
    : refus ? REFUS_AMELIORER[refus] ?? 'Amélioration impossible pour le moment.'
      : `Change aussitôt les cartes : coûts 1 à ${coutMax}, avec plus de coûts ${favori} et plus`;
  return <button type="button" className="rpg-etal__bouton rpg-etal__ameliorer" data-etal-niveau={niveau}
    aria-disabled={refus || max ? true : undefined}
    aria-label={max ? 'Étal au niveau maximal' : `Améliorer l’étal pour ${RPG_ETAL_PRIX_AMELIORATION} pièces d’or : coûts 1 à ${coutMax}`}
    aria-description={aide} title={aide} onClick={onClick}>
    <span><span className="rpg-etal__nom">{max ? 'Niveau max' : 'Améliorer'}</span><small><i>Coûts </i>1 à {coutMax}</small></span>
    {!max && <b><Piece />{RPG_ETAL_PRIX_AMELIORATION}</b>}
  </button>;
}
