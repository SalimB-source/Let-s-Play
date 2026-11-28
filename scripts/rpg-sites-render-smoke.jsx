import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HoverCardPreview, TableCard } from '../src/games/RpgDuelPage.jsx';
import { cardById } from '../src/games/rpgCards.js';

export function siteTable(id, heures) {
  const carte = cardById(id);
  const entite = { id: 'site-test', carteId: id, name: carte.name, atk: 0, pv: 0, pvMax: 0, heures: { restants: heures }, armes: [] };
  return renderToStaticMarkup(<TableCard entite={entite} cote="joueur" />);
}
export function siteApercu(id) {
  return renderToStaticMarkup(<HoverCardPreview carte={cardById(id)} />);
}
