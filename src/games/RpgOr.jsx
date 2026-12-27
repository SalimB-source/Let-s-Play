import { rpgNiveauEvolution } from './rpgEvolution.js';

/** Repères d'or partagés entre le Duel et la Conquête. */
const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
/** Le coffre peint par `tools/coffret/rendre-coffre-de-pieces.py` :
 * `ferme`, `peu`, `plein` ou `comble`. */
export const rpgCoffreDePieces = (etat) => `${import.meta.env?.BASE_URL ?? '/'}coffres/coffre-pieces-${etat}.webp`;

/** Même valeur sur la pièce, dans le texte et dans le libellé d'un aperçu.
 * Une fiche évoluée peut porter son niveau même sans entité de plateau. */
export function rpgCoutCarteAffiche(carte, entite = null) {
  const bonusNiveau = carte?.evolution ? Math.max(0, rpgNiveauEvolution(carte, entite) - 1) : 0;
  const bonusArme = Math.max(0, Number(entite?.coutBonusArme) || 0);
  return Math.max(0, Number(carte?.cost) || 0) + bonusArme + bonusNiveau;
}

export function ManaCost({ carte, compact = false, entite = null }) {
  if (!carte || carte.cost == null || carte.kind === 'terrain' || carte.structure) return null;
  const cout = rpgCoutCarteAffiche(carte, entite);
  const niveau = carte.evolution ? rpgNiveauEvolution(carte, entite) : 0;
  return <span className={`rpg-mana-cost rpg-mana-cost--or${compact ? ' is-compact' : ''}`} aria-label={`Coût : ${cout} pièce${cout > 1 ? 's' : ''} d’or${carte.evolution ? ` ; niveau ${niveau} sur ${carte.evolution.niveaux.length}` : ''}`}>
    <img className="rpg-mana-cost__piece" src={piece} alt="" aria-hidden="true" draggable="false" />
    <b>{cout}</b>
    {/* Le niveau 1 est l'état de départ : seul un niveau gagné s'affiche. */}
    {niveau > 1 && <span className="rpg-card__niveau-evolution rpg-evolution-niveau" aria-label={`Niveau ${niveau} sur ${carte.evolution.niveaux.length}`}>Niv. {niveau}</span>}
  </span>;
}

export function RpgGoldCounter({ montant = 0, label = 'Votre or', compact = false, prochainRevenu, afficherRevenu = true, cote }) {
  return <span data-or-cote={cote} className={`rpg-gold-counter${compact ? ' rpg-gold-counter--compact' : ''}`} aria-label={`${label} : ${montant} pièce${montant > 1 ? 's' : ''} d’or${prochainRevenu != null ? ` ; prochain tour : +${prochainRevenu} or, sources actives incluses` : ''}`}>
    <img className="rpg-gold-counter__piece" src={rpgCoffreDePieces('plein')} alt="" aria-hidden="true" draggable="false" />
    <strong className="rpg-gold-counter__montant" data-chiffres={Math.min(4, String(montant).length)}>{montant}</strong>
    {prochainRevenu != null && afficherRevenu && <span className="rpg-gold-counter__revenu" aria-hidden="true"><span className="rpg-gold-counter__revenu-long">Tour suivant : +{prochainRevenu} or</span><span className="rpg-gold-counter__revenu-court">Prochain<br />+{prochainRevenu} or</span><span className="rpg-gold-counter__revenu-portrait">Proch. +{prochainRevenu}</span></span>}
  </span>;
}
