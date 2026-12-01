import { useEffect, useRef, useState } from 'react';
import './rpg-attraction-defenseur.css';

// Le repère reste sur la carte pour les outils d'inspection ; il ne la déplace plus.
export function RpgAttractionDefenseur({ attraction }) {
  if (!attraction) return null;
  return <span data-attraction-defenseur={attraction.defenseurId} hidden aria-hidden="true" />;
}

export function descriptionAttractionDefenseur(attraction) {
  if (!attraction) return undefined;
  const noms = attraction.defenseurs?.map((defenseur) => defenseur.nom) ?? [attraction.nom];
  return `Défenseur${noms.length > 1 ? 's prioritaires' : ' prioritaire'} : ${noms.join(', ')} si cette créature attaque.`;
}

// Les segments vont d'un bord à l'autre, sans recouvrir les illustrations.
export function segmentEntreCartes(source, cible, origine) {
  const centre = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const a = centre(source), b = centre(cible);
  const dx = b.x - a.x, dy = b.y - a.y;
  if (!source.width || !source.height || !cible.width || !cible.height || (!dx && !dy)) return null;
  const bord = (r) => Math.min(dx ? r.width / 2 / Math.abs(dx) : Infinity, dy ? r.height / 2 / Math.abs(dy) : Infinity);
  const debut = bord(source), fin = bord(cible);
  if (debut + fin >= 1) return null;
  const coord = (n) => Math.round(n * 10) / 10;
  return {
    x1: coord(a.x + dx * debut - origine.left), y1: coord(a.y + dy * debut - origine.top),
    x2: coord(b.x - dx * fin - origine.left), y2: coord(b.y - dy * fin - origine.top),
  };
}

/** Une couche commune au plateau évite le rognage par les cartes. Elle suit
 * les vraies positions à l'écran, y compris les cartes larges et les voies. */
export function RpgLiensDefenseur({ surfaceRef, attractions }) {
  const svgRef = useRef(null);
  const [layout, setLayout] = useState({ width: 1, height: 1, liens: [] });
  const signature = JSON.stringify([...attractions.entries()].map(([cle, attraction]) => [
    cle.slice(cle.indexOf(':') + 1),
    (attraction.defenseurs ?? [{ id: attraction.defenseurId }]).map((cible) => cible.id),
  ]));

  useEffect(() => {
    const surface = surfaceRef.current, svg = svgRef.current;
    if (!surface || !svg || signature === '[]') return undefined;
    const liens = JSON.parse(signature);
    const trouver = (id) => {
      const moba = [...surface.querySelectorAll('[data-moba-entity]')].find((el) => el.dataset.mobaEntity === id);
      if (moba) return moba.querySelector('button.moba__slot');
      return [...surface.querySelectorAll('[data-entity-id]')].find((el) => el.dataset.entityId === id);
    };
    const update = () => {
      const zone = svg.getBoundingClientRect();
      if (!zone.width || !zone.height) return;
      const lignes = [];
      for (const [sourceId, cibles] of liens) {
        const source = trouver(sourceId);
        if (!source) continue;
        for (const cibleId of cibles) {
          const cible = trouver(cibleId);
          if (!cible) continue;
          const segment = segmentEntreCartes(source.getBoundingClientRect(), cible.getBoundingClientRect(), zone);
          if (segment) lignes.push({ key: `${sourceId}:${cibleId}`, sourceId, cibleId, ...segment });
        }
      }
      const nouveau = { width: zone.width, height: zone.height, liens: lignes };
      setLayout((ancien) => JSON.stringify(ancien) === JSON.stringify(nouveau) ? ancien : nouveau);
    };
    let frame;
    const requestFrame = window.requestAnimationFrame?.bind(window) ?? ((callback) => window.setTimeout(callback, 0));
    const cancelFrame = window.cancelAnimationFrame?.bind(window) ?? window.clearTimeout.bind(window);
    const planifier = () => {
      if (frame != null) return;
      frame = requestFrame(() => { frame = null; update(); });
    };
    update();
    const observer = window.ResizeObserver ? new window.ResizeObserver(planifier) : null;
    observer?.observe(surface);
    surface.querySelectorAll('[data-entity-id], [data-moba-entity]').forEach((el) => observer?.observe(el));
    const mutations = window.MutationObserver ? new window.MutationObserver(planifier) : null;
    mutations?.observe(surface, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', planifier);
    window.addEventListener('scroll', planifier, true);
    surface.addEventListener('animationend', planifier, true);
    surface.addEventListener('transitionend', planifier, true);
    planifier();
    return () => {
      observer?.disconnect(); mutations?.disconnect();
      window.removeEventListener('resize', planifier);
      window.removeEventListener('scroll', planifier, true);
      surface.removeEventListener('animationend', planifier, true);
      surface.removeEventListener('transitionend', planifier, true);
      if (frame != null) cancelFrame(frame);
    };
  }, [surfaceRef, signature]);

  if (signature === '[]') return null;
  return <svg ref={svgRef} className="rpg-liens-defenseur" viewBox={`0 0 ${layout.width} ${layout.height}`}
    preserveAspectRatio="none" aria-hidden="true" data-liens-defenseur="">
    {layout.liens.map((lien) => <line key={lien.key} className="rpg-liens-defenseur__trait"
      data-source={lien.sourceId} data-defenseur={lien.cibleId}
      x1={lien.x1} y1={lien.y1} x2={lien.x2} y2={lien.y2} />)}
  </svg>;
}
