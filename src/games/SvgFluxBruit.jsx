/**
 * Un bruit qui **coule** sans jamais revenir en arrière, pour les filtres SVG
 * des décors (flammes qui montent, eau qui descend).
 *
 * Faire varier `baseFrequency` fait respirer le motif : il grossit puis
 * rétrécit, et l'œil voit l'instant où l'animation s'inverse. Ici le motif ne
 * change pas : il glisse. Deux copies du même bruit défilent avec une
 * demi-période d'écart, et leurs poids se croisent de sorte que chacune est
 * invisible à l'instant où elle se recale (poids nul au saut). Le résultat
 * s'écoule en continu, sans saut ni retour.
 *
 * À placer dans un `<filter>` dont la région est `regionFlux(zone, dx, dy)` :
 * le navigateur rogne chaque résultat intermédiaire à la région du filtre, et
 * un bruit rogné à la zone laisserait entrer du vide en défilant — une ligne
 * nette qui traverse la flamme. Produit le résultat `result`, à brancher sur
 * `in2` d'un `feDisplacementMap`.
 */
export function regionFlux(zone, dx = 0, dy = 0) {
  const marge = Math.max(Math.abs(dx), Math.abs(dy));
  return { x: zone.x - marge, y: zone.y - marge, width: zone.width + 2 * marge, height: zone.height + 2 * marge };
}

export default function SvgFluxBruit({
  result, baseFrequency, seed = 1, numOctaves = 2,
  zone, dx = 0, dy = 0, dur = 4,
}) {
  // Le bruit couvre la zone augmentée du chemin parcouru, dans les deux sens.
  const marge = Math.max(Math.abs(dx), Math.abs(dy));
  const demi = `${-dur / 2}s`;
  return <>
    <feTurbulence type="fractalNoise" baseFrequency={baseFrequency} numOctaves={numOctaves} seed={seed}
      x={zone.x - marge} y={zone.y - marge} width={zone.width + 2 * marge} height={zone.height + 2 * marge}
      result={`${result}-source`} />
    <feOffset in={`${result}-source`} result={`${result}-a`}>
      <animate attributeName="dx" from="0" to={dx} dur={`${dur}s`} repeatCount="indefinite" />
      <animate attributeName="dy" from="0" to={dy} dur={`${dur}s`} repeatCount="indefinite" />
    </feOffset>
    <feOffset in={`${result}-source`} result={`${result}-b`}>
      <animate attributeName="dx" from="0" to={dx} dur={`${dur}s`} begin={demi} repeatCount="indefinite" />
      <animate attributeName="dy" from="0" to={dy} dur={`${dur}s`} begin={demi} repeatCount="indefinite" />
    </feOffset>
    {/* A se recale à 0 (poids nul), B à la demi-période (poids nul aussi). */}
    <feComposite in={`${result}-a`} in2={`${result}-b`} operator="arithmetic" k1="0" k4="0" result={result}
      x={zone.x} y={zone.y} width={zone.width} height={zone.height}>
      <animate attributeName="k2" values="0;1;0" dur={`${dur}s`} repeatCount="indefinite" />
      <animate attributeName="k3" values="1;0;1" dur={`${dur}s`} repeatCount="indefinite" />
    </feComposite>
  </>;
}
