import React from 'react';
import './rpg-miss.css';

/** Le mot et l'éclat sur la créature qui porte le coup ; le X qui le montre
 * est sur sa victime (`CoupCritiqueX`). N'intercepte jamais les actions. */
export default function RpgCritiqueVisuel() {
  return <span className="rpg-critique-fx" aria-hidden="true">
    <i className="rpg-critique-fx__flash" />
    <i className="rpg-critique-fx__anneau" />
    <i className="rpg-critique-fx__rayons" />
    <span className="rpg-card__critique">CRITIQUE</span>
  </span>;
}
