/** Repères d'or partagés entre le Duel et la Conquête. */
const piece = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-piece-or.svg`;
const coffre = `${import.meta.env?.BASE_URL ?? '/'}images/sablier-coffre-or.svg`;

export function ManaCost({ carte, compact = false }) {
  if (!carte || carte.cost == null || carte.kind === 'terrain') return null;
  return <span className={`rpg-mana-cost rpg-mana-cost--or${compact ? ' is-compact' : ''}`} aria-label={`Coût : ${carte.cost} pièce${carte.cost > 1 ? 's' : ''} d’or`}>
    <img className="rpg-mana-cost__piece" src={piece} alt="" aria-hidden="true" draggable="false" />
    <b>{carte.cost}</b>
  </span>;
}

export function RpgGoldCounter({ montant = 0, label = 'Votre or', compact = false, prochainRevenu, afficherRevenu = true, cote }) {
  return <span data-or-cote={cote} className={`rpg-gold-counter${compact ? ' rpg-gold-counter--compact' : ''}`} aria-label={`${label} : ${montant} pièce${montant > 1 ? 's' : ''} d’or${prochainRevenu != null ? ` ; prochain tour : +${prochainRevenu} or de base, hors sites et effets` : ''}`}>
    <img className="rpg-gold-counter__piece" src={coffre} alt="" aria-hidden="true" draggable="false" />
    <strong className="rpg-gold-counter__montant" data-chiffres={Math.min(4, String(montant).length)}>{montant}</strong>
    {prochainRevenu != null && afficherRevenu && <span className="rpg-gold-counter__revenu" aria-hidden="true"><span className="rpg-gold-counter__revenu-long">Tour suivant : +{prochainRevenu} or <small>de base</small></span><span className="rpg-gold-counter__revenu-court">Prochain<br />+{prochainRevenu} or<br />de base</span><span className="rpg-gold-counter__revenu-portrait">Proch. +{prochainRevenu}</span></span>}
  </span>;
}
