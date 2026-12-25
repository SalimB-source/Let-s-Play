/** Segment entre bords de deux rectangles, dans le repère local de la table. */
export function rpgSegmentCible(table, source, cible) {
  if (![table, source, cible].every((r) => r && r.width > 0 && r.height > 0)) return null;
  const a = { x: source.left + source.width / 2, y: source.top + source.height / 2 };
  const b = { x: cible.left + cible.width / 2, y: cible.top + cible.height / 2 };
  const dx = b.x - a.x, dy = b.y - a.y;
  if (Math.hypot(dx, dy) < 1) return null;
  const bord = (r) => 1 / Math.max(Math.abs(dx) / (r.width / 2), Math.abs(dy) / (r.height / 2));
  const debut = bord(source), fin = bord(cible);
  if (debut + fin >= 1) return null;
  return { x1: a.x + dx * debut - table.left, y1: a.y + dy * debut - table.top,
    x2: b.x - dx * fin - table.left, y2: b.y - dy * fin - table.top };
}
