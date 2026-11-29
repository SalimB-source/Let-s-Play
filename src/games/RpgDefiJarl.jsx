import { cardById } from './rpgCards.js';
import { cardArt, cardArtFurie } from './rpgCardArt.js';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import './rpg-defi-jarl.css';

/** Portraits pris avant le combat : ils restent visibles même après une mort. */
export function RpgDefiJarl({ evenement }) {
  const combattants = evenement?.combattants;
  if (!Array.isArray(combattants) || combattants.length !== 2 || combattants.some(c => !cardById(c.carteId))) return null;
  const noms = combattants.map(c => c.nom || cardById(c.carteId).name);
  return <div className={`rpg-defi-jarl${rpgAnimationsReduites() ? ' is-reduced' : ''}`} role="status" aria-live="polite" aria-label={`Défi du Jarl : ${noms[0]} affronte ${noms[1]}.`} data-defi-jarl>
    <div className="rpg-defi-jarl__arene" aria-hidden="true">
      <span className="rpg-defi-jarl__titre">Défi du Jarl</span>
      <span className="rpg-defi-jarl__halo" />
      <span className="rpg-defi-jarl__sol" />
      <span className="rpg-defi-jarl__corde rpg-defi-jarl__corde--haut" />
      <span className="rpg-defi-jarl__corde rpg-defi-jarl__corde--bas" />
      {combattants.map((combattant, i) => <div key={i} className={`rpg-defi-jarl__combattant rpg-defi-jarl__combattant--${i === 0 ? 'gauche' : 'droite'}`}>
        <div className="rpg-defi-jarl__portrait"><img src={combattant.furie ? cardArtFurie(combattant.carteId) : cardArt(combattant.carteId)} alt="" /></div>
        <span className="rpg-defi-jarl__nom">{noms[i]}</span>
      </div>)}
      <span className="rpg-defi-jarl__choc">✦</span>
      <span className="rpg-defi-jarl__versus">VS</span>
    </div>
  </div>;
}
