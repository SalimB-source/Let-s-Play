/** Épée au premier plan, étoile à dix branches au second plan. */
export default function RpgEffetArmeIcon() {
  const points = Array.from({ length: 20 }, (_, i) => {
    const angle = i * Math.PI / 10 - Math.PI / 2;
    const rayon = i % 2 ? 7 : 11;
    return `${12 + rayon * Math.cos(angle)},${12 + rayon * Math.sin(angle)}`;
  }).join(' ');
  return <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true" focusable="false" data-effet-arme-etoile="10">
    <polygon points={points} fill="#b77922" stroke="#fde68a" strokeWidth=".7" />
    <path d="m16 3 4 1-1 4-8 8-3-3z" fill="#fff8df" stroke="#302541" strokeWidth="1.1" />
    <path d="m5 12 7 7m-4-4-5 5m-1-2 4 4" fill="none" stroke="#fff8df" strokeWidth="2" strokeLinecap="round" />
  </svg>;
}
