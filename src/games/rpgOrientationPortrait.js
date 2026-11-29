/** L'orientation de l'appareil prime sur celle du viewport : le clavier peut
 * rendre une fenêtre plus large que haute alors que le téléphone est debout. */
export function estPaysageTactile(win) {
  if (!win?.matchMedia?.('(pointer: coarse)').matches) return false;
  const type = win.screen?.orientation?.type;
  if (typeof type === 'string' && /^(portrait|landscape)/.test(type)) return type.startsWith('landscape');
  if (typeof win.orientation === 'number') return Math.abs(win.orientation) === 90;
  return Boolean(win.matchMedia('(orientation: landscape)').matches);
}
