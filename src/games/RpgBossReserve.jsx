import { bossEnReserve, orPourBoss } from './rpgBossIA.js';
import { cardArt } from './rpgCardArt.js';
import './rpg-boss-reserve.css';

/** Le boss d'un dernier étage, tant qu'il n'est pas en jeu : sa carte à la
 * dernière place de l'étal adverse et l'or déjà réuni pour lui (trésor compris). Un appui ouvre sa fiche. */
export default function RpgBossReserve({ duel, onOpen }) {
  const boss = bossEnReserve(duel, 'sorcier');
  if (!boss) return null;
  const or = Math.min(orPourBoss(duel), boss.cost);
  const pret = or >= boss.cost;
  return <button type="button" className={`rpg-boss-reserve${pret ? ' is-pret' : ''}`} data-boss-reserve={boss.id} data-card-id={boss.id}
    aria-label={`Boss : ${boss.name}, attaque ${boss.atk}, défense ${boss.def}. ${or} pièces d’or sur ${boss.cost}. Voir sa fiche`}
    onClick={(event) => { event.stopPropagation(); onOpen(boss); }}>
    <img src={cardArt(boss)} alt="" onError={(event) => { event.currentTarget.style.visibility = 'hidden'; }} />
    <span className="rpg-boss-reserve__or" aria-hidden="true">{or}/{boss.cost}</span>
  </button>;
}
