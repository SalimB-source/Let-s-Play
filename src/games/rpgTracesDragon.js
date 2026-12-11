import { cardHasPrintedType } from './rpgCards.js';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';

export const RPG_TRACES_DRAGON_DUREE = 2600;

/** Le type imprimé fait foi : un drakkar à tête de dragon n'est pas un Dragon.
 * Le Drake des marées appartient aussi à la famille draconique élémentaire. */
export function elementTraceDragon(carte) {
  if (!carte || (!cardHasPrintedType(carte, 'Dragon') && !cardHasPrintedType(carte, 'Drake'))) return null;
  return ['braise', 'neige', 'eau', 'sable', 'tenebres'].includes(carte.element) ? carte.element : null;
}

/** Traits au sol dans le repère du plateau, et non rognés sur la carte.
 * Le ratio DOM/écran préserve leur ancrage en Conquête zoomée et en portrait.
 * L'annulation est idempotente (départ de créature, écran, nouveau duel). */
export function playTracesDragon(table, card, carte, reduced = rpgAnimationsReduites()) {
  const element = elementTraceDragon(carte);
  if (!element || !table || !card || reduced) return () => {};
  const rect = card.getBoundingClientRect(), bounds = table.getBoundingClientRect();
  const sx = (table.offsetWidth || bounds.width || 1) / (bounds.width || 1);
  const sy = (table.offsetHeight || bounds.height || 1) / (bounds.height || 1);
  const doc = table.ownerDocument;
  const root = doc.createElement('div');
  root.className = `rpg-traces-dragon rpg-traces-dragon--${element}`;
  root.dataset.tracesDragon = carte.id;
  root.setAttribute('aria-hidden', 'true');
  root.style.left = `${(rect.left + rect.width / 2 - bounds.left) * sx}px`;
  root.style.top = `${(rect.top + rect.height * .74 - bounds.top) * sy}px`;
  root.style.setProperty('--dragon-largeur', `${Math.max(100, rect.width * sx * 2.7)}px`);
  const ns = 'http://www.w3.org/2000/svg';
  const svg = doc.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '-120 -80 240 160');
  svg.setAttribute('class', 'rpg-traces-dragon__traits');
  // Huit failles ramifiées dessinées du centre vers l'extérieur.
  for (let i = 0; i < 8; i++) {
    const g = doc.createElementNS(ns, 'g');
    g.setAttribute('transform', `rotate(${i * 45})`);
    const path = doc.createElementNS(ns, 'path');
    path.setAttribute('d', 'M0 0 18 -6 32 3 49 -9 67 -3 83 -15 110 -9 M32 3 40 20 61 28 M67 -3 74 -26 93 -34');
    path.setAttribute('pathLength', '100');
    path.style.setProperty('--dragon-delai', `${i * 24}ms`);
    g.append(path); svg.append(g);
  }
  root.append(svg);
  for (let i = 0; i < 8; i++) {
    const grain = doc.createElement('i');
    grain.className = 'rpg-traces-dragon__grain';
    grain.style.setProperty('--dragon-angle', `${i * 45}deg`);
    grain.style.setProperty('--dragon-delai', `${i * 40}ms`);
    root.append(grain);
  }
  const onde = doc.createElement('i');
  onde.className = 'rpg-traces-dragon__onde';
  root.append(onde);
  table.append(root);
  let timer;
  const cancel = () => { clearTimeout(timer); root.remove(); };
  timer = setTimeout(cancel, dureeAnimation(RPG_TRACES_DRAGON_DUREE));
  return cancel;
}
