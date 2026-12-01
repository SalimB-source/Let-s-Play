import { useEffect, useState } from 'react';
import { cardById } from './rpgCards.js';
import RpgSpiraleReponse from './RpgSpiraleReponse.jsx';
import './rpg-reponses-sur-plateau.css';

/** Repère la face visible, y compris lorsqu'un exemplaire est dans une pile repliée. */
export function grouperReponsesSurPlateau(surface, entites) {
  if (!surface) return [];
  const piles = [...surface.querySelectorAll('[data-entites-pile]')];
  const cartes = [...surface.querySelectorAll('[data-entity-id], [data-moba-entity]')];
  const groupes = new Map();
  for (const entite of entites) {
    const id = String(entite.id);
    const pile = piles.find((element) => (element.dataset.entitesPile ?? '').split(' ').includes(id));
    const face = pile?.querySelector('[data-entity-id]')
      ?? cartes.find((element) => element.dataset.entityId === id || element.dataset.mobaEntity === id);
    if (!face) continue;
    const cle = pile ?? face;
    const groupe = groupes.get(cle) ?? { face, pile, entites: [] };
    groupe.entites.push(entite);
    groupes.set(cle, groupe);
  }
  return [...groupes.values()];
}

/** Boutons indépendants des cartes (qui sont déjà des boutons), sans gêner leurs gestes. */
export default function RpgReponsesSurPlateau({ surfaceRef, entites, onActiver }) {
  const [positions, setPositions] = useState([]);
  // Mesure après chaque rendu : les piles peuvent se déplier et les cartes
  // peuvent changer de place sans que la liste des réponses change.
  useEffect(() => {
    const surface = surfaceRef.current;
    if (!surface) return undefined;
    const mesurer = () => {
      const cadre = surface.getBoundingClientRect();
      const sx = cadre.width / (surface.offsetWidth || cadre.width || 1);
      const sy = cadre.height / (surface.offsetHeight || cadre.height || 1);
      const groupes = grouperReponsesSurPlateau(surface, entites).flatMap(({ face, pile, entites: membres }) => {
        const rect = face.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.right <= cadre.left || rect.left >= cadre.right || rect.bottom <= cadre.top || rect.top >= cadre.bottom) return [];
        const zone = face.closest('.card-row, .moba__field-scroll');
        if (zone) {
          const limites = zone.getBoundingClientRect();
          if (limites.width && (rect.right <= limites.left || rect.left >= limites.right)) return [];
        }
        // Réserver la demi-taille maximale du bouton tactile (58 px) et le
        // même espace de 10 px que le menu Attaquer / Effet activé. Si le bord
        // supérieur ne laisse pas de place, placer la commande sous la carte.
        const demiBouton = 29;
        const largeur = cadre.width / sx;
        const hauteur = cadre.height / sy;
        const haut = (rect.top - cadre.top) / sy;
        const bas = (rect.bottom - cadre.top) / sy;
        const y = haut >= demiBouton * 2 + 10 ? haut - demiBouton - 10 : bas + demiBouton + 10;
        return [{ id: membres.map((e) => String(e.id)).join('|'), membres, pile,
          x: Math.max(Math.min(demiBouton, largeur / 2), Math.min(largeur - demiBouton, (rect.left + rect.width / 2 - cadre.left) / sx)),
          y: Math.max(Math.min(demiBouton, hauteur / 2), Math.min(hauteur - demiBouton, y)) }];
      });
      setPositions((anciennes) => {
        if (anciennes.length === groupes.length && anciennes.every((a, i) => a.id === groupes[i].id && a.x === groupes[i].x && a.y === groupes[i].y && a.pile === groupes[i].pile)) return anciennes;
        return groupes;
      });
    };
    mesurer();
    // Une grande créature peut osciller sans changer de taille. ResizeObserver
    // ne voit pas sa translation : suivre sa face tant qu'une réponse existe.
    let frame;
    const suivre = () => {
      frame = undefined;
      mesurer();
      demarrerSuivi();
    };
    const demarrerSuivi = () => {
      if (frame === undefined && entites.length && surface.querySelector('.rpg-carte-large-mobile')) frame = window.requestAnimationFrame(suivre);
    };
    demarrerSuivi();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(mesurer) : null;
    observer?.observe(surface);
    // Une pile peut se déplier ou une grande face apparaître sans changer la liste des réponses.
    const mutations = typeof MutationObserver !== 'undefined' ? new MutationObserver(() => { mesurer(); demarrerSuivi(); }) : null;
    mutations?.observe(surface, { childList: true, subtree: true });
    surface.querySelectorAll('[data-entity-id], [data-moba-entity]').forEach((element) => observer?.observe(element));
    window.addEventListener('resize', mesurer);
    surface.addEventListener('scroll', mesurer, true);
    return () => { observer?.disconnect(); mutations?.disconnect(); window.removeEventListener('resize', mesurer); surface.removeEventListener('scroll', mesurer, true); if (frame !== undefined) window.cancelAnimationFrame(frame); };
  }, [surfaceRef, entites]);
  if (!positions.length) return null;
  return <div className="rpg-reponses-plateau" aria-label="Effets-réponse disponibles">
    {positions.map(({ id, membres, pile, x, y }) => {
      const entite = membres[0];
      const activation = cardById(entite.carteId)?.activation?.nom ?? 'effet-réponse';
      const choisirPile = membres.length > 1 && pile;
      const label = choisirPile ? `Déplier la pile pour choisir une réponse parmi ${membres.length} créatures` : `Activer ${activation} avec ${entite.name}`;
      return <button key={id} type="button" className="rpg-card__effet-btn rpg-reponses-plateau__bouton"
        data-reponse-entite={choisirPile ? undefined : entite.id}
        style={{ left: x, top: y }} aria-label={label} title={label}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => { event.stopPropagation(); if (choisirPile) pile.querySelector('.rpg-card-stack__count')?.click(); else onActiver(entite.id); }}>
        <RpgSpiraleReponse />
        {choisirPile && <small aria-hidden="true">×{membres.length}</small>}
      </button>;
    })}
  </div>;
}
