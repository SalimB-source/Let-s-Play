import { useLayoutEffect, useRef, useState } from 'react';
import './rpg-contour-defenseur.css';

/** Un seul trait lumineux parcourt le bord sans intercepter les interactions. */
export default function RpgContourDefenseur() {
  const svg = useRef(null);
  const [taille, setTaille] = useState({ largeur: 100, hauteur: 125 });
  useLayoutEffect(() => {
    const carte = svg.current?.parentElement;
    if (!carte) return undefined;
    const mesurer = () => {
      const largeur = carte.clientWidth, hauteur = carte.clientHeight;
      if (largeur > 4 && hauteur > 4) setTaille((avant) => (
        avant.largeur === largeur && avant.hauteur === hauteur ? avant : { largeur, hauteur }
      ));
    };
    mesurer();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mesurer) : null;
    observer?.observe(carte);
    window.addEventListener('resize', mesurer);
    return () => { observer?.disconnect(); window.removeEventListener('resize', mesurer); };
  }, []);
  // La viewBox reprend les dimensions réelles : un seul tiret de 18 % suit
  // alors le périmètre entier, sans se répéter sur les grandes cartes.
  return <svg ref={svg} className="rpg-contour-defenseur" viewBox={`0 0 ${taille.largeur} ${taille.hauteur}`} preserveAspectRatio="none" aria-hidden="true" focusable="false" data-contour-defenseur="true">
    <rect className="rpg-contour-defenseur__courant" x="1.8" y="1.8" width={taille.largeur - 3.6} height={taille.hauteur - 3.6} rx="4" pathLength="100" />
  </svg>;
}
