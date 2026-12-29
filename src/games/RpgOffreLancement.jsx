import React from 'react';
import { OFFRE_LANCEMENT } from './rpgOffreLancement.js';
import './rpg-offre-lancement.css';

/** Bannière de lancement du Souk : le bouton réclame le cadeau, jamais un achat indisponible. */
export default function RpgOffreLancement({ illustration, onReclamer, indisponible = false }) {
  return (
    <div className="rpg-offre-lancement rpg-offre-lancement--souk" data-offre-lancement data-offre-boosters={OFFRE_LANCEMENT.boosters}>
      {illustration && <img className="rpg-offre-lancement__art" src={illustration} alt="" aria-hidden="true" />}
      <div className="rpg-offre-lancement__contenu">
        <span className="rpg-offre-lancement__eyebrow">Cadeau de lancement <b>OFFERT</b></span>
        <strong className="rpg-offre-lancement__titre">{OFFRE_LANCEMENT.boosters} boosters gratuits</strong>
        <span className="rpg-offre-lancement__date">Pour tous les joueurs · une seule fois par joueur · sans achat</span>
        <button className="rpg-offre-lancement__bouton" type="button" onClick={onReclamer} disabled={indisponible || !onReclamer}>
          Recevoir mes 3 boosters
        </button>
        <span className="rpg-offre-lancement__statut" role="status">{indisponible ? 'Terminez l’ouverture en cours ou attendez la synchronisation du compte.' : '15 cartes à découvrir, une rare garantie par booster.'}</span>
      </div>
    </div>
  );
}
