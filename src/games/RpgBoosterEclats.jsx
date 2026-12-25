import { useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { creerEclats } from './rpgBoosterEclats.js';

/** Un halo doux par teinte, peint une fois puis réutilisé par toutes les particules. */
function creerHalos() {
  const cache = new Map();
  return (teinte) => {
    if (!cache.has(teinte)) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64;
      const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, teinte); g.addColorStop(.35, `${teinte}88`); g.addColorStop(.7, `${teinte}22`); g.addColorStop(1, `${teinte}00`);
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); cache.set(teinte, c);
    }
    return cache.get(teinte);
  };
}

/**
 * Le calque des éclats. `ref.current.emettre(nom, element|{x,y,w,h}, options)`
 * lance un effet : un élément du DOM donne sa place réelle à l'écran. Il ne
 * capte aucun geste et reste muet là où le canvas n'existe pas.
 */
export default function RpgBoosterEclats({ ref }) {
  const toileRef = useRef(null);
  const moteurRef = useRef(null);
  useImperativeHandle(ref, () => ({
    emettre(nom, cible, options) {
      const cadre = toileRef.current?.getBoundingClientRect();
      if (!cadre || !cible) return;
      const r = cible.getBoundingClientRect?.();
      const zone = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height } : cible;
      moteurRef.current?.({ nom, zone: { ...zone, ...options, x: zone.x - cadre.left, y: zone.y - cadre.top } });
    },
  }), []);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    const ctx = window.CanvasRenderingContext2D ? toile?.getContext('2d') : null;
    if (!ctx) return undefined;
    const eclats = creerEclats(), halo = creerHalos();
    let trame = 0, dernier = 0;
    const cadrer = () => {
      const w = toile.offsetWidth, h = toile.offsetHeight;
      const densite = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2.4e6 / Math.max(1, w * h)));
      toile.width = Math.round(w * densite); toile.height = Math.round(h * densite);
      ctx.setTransform(densite, 0, 0, densite, 0, 0);
    };
    const peindre = (temps) => {
      const dt = Math.min(.04, Math.max(0, (temps - dernier) / 1000)); dernier = temps;
      const reste = eclats.avancer(dt);
      ctx.clearRect(0, 0, toile.offsetWidth, toile.offsetHeight);
      eclats.dessiner(ctx, halo);
      trame = reste ? window.requestAnimationFrame(peindre) : 0;
    };
    cadrer();
    window.addEventListener('resize', cadrer);
    moteurRef.current = ({ nom, zone }) => {
      eclats.emettre(nom, zone);
      if (!trame) { dernier = performance.now(); trame = window.requestAnimationFrame(peindre); }
    };
    return () => { moteurRef.current = null; window.removeEventListener('resize', cadrer); window.cancelAnimationFrame(trame); };
  }, []);
  return <canvas ref={toileRef} className="rpg-ouverture__eclats" aria-hidden="true" />;
}
