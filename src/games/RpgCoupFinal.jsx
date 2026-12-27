import { useLayoutEffect, useMemo } from 'react';
import { dureeAnimation } from './rpgAnimations.js';
import { ATTENTE_COUP_FINAL, DUREE_COUP_FINAL, PAS_RALENTI, PAS_ZOOM, dessinerCoupFinal, pasDeCharge, preparerCoupFinal } from './rpgCoupFinal.js';
import useToileTable from './useToileTable.js';
import './rpg-coup-final.css';

/** Le médaillon du vaincu, dans le repère de la table. */
function avatarVaincu(surface, camp) {
  const element = surface?.querySelector(`.rpg-wizard-plate--${camp} .rpg-wizard-plate__avatar`);
  const r = element?.getBoundingClientRect(), cadre = surface?.getBoundingClientRect();
  if (!r?.width || !cadre?.width) return null;
  const k = cadre.width / (surface.clientWidth || cadre.width) || 1;
  return { x: (r.left + r.width / 2 - cadre.left) / k, y: (r.top + r.height / 2 - cadre.top) / k, rayon: r.width / k / 2 };
}

const REGLAGES = { duree: DUREE_COUP_FINAL, pixels: 1.2e6, dessiner: dessinerCoupFinal,
  ouvrir({ coup, surfaceRef }, _marge, vue) {
    const a = avatarVaincu(surfaceRef.current, coup.camp) ?? { x: vue.w / 2, y: vue.h / 2, rayon: 30 };
    return { etat: preparerCoupFinal({ id: coup.token, centre: { x: a.x, y: a.y }, rayon: a.rayon }, vue), suivies: [] };
  } };

/**
 * Met en scène l'attaque qui termine le duel : tous les gestes en cours sur la
 * table ralentissent jusqu'au contact, l'attaquant fond sur l'avatar et la vue
 * s'en rapproche. La
 * règle est déjà jouée : ici, seul le temps des animations change. N'est pas
 * monté en mouvement réduit.
 */
export default function RpgCoupFinal({ coup, surfaceRef }) {
  const effet = useMemo(() => ({ coup, surfaceRef }), [coup, surfaceRef]);
  const toileRef = useToileTable(effet, REGLAGES);
  useLayoutEffect(() => {
    const surface = surfaceRef.current, toile = toileRef.current;
    if (!surface?.getAnimations) return undefined;
    // Un geste déjà fini garderait sa pose : changer sa vitesse le relancerait.
    const gestes = surface.getAnimations({ subtree: true }).filter((a) => a.playState === 'running' && a.effect?.target !== toile);
    const regler = (vitesse) => gestes.forEach((a) => { if (a.playState === 'finished') return; try { a.updatePlaybackRate(vitesse); } catch { /* geste déjà parti */ } });
    const minuteries = PAS_RALENTI.slice(1).map(([debut, vitesse]) => window.setTimeout(() => regler(vitesse), dureeAnimation(debut)));
    regler(PAS_RALENTI[0][1]);
    const avatar = avatarVaincu(surface, coup.camp), origine = surface.style.transformOrigin;
    const attaquant = coup.sourceId ? surface.querySelector(`.rpg-card[data-entity-id="${coup.sourceId}"]`) : null;
    let vue = null, charge = null, reposer = () => {};
    if (avatar && attaquant?.animate) {
      const r = attaquant.getBoundingClientRect(), cadre = surface.getBoundingClientRect(), k = cadre.width / (surface.clientWidth || cadre.width) || 1;
      const pas = pasDeCharge(avatar.x - (r.left + r.width / 2 - cadre.left) / k, avatar.y - (r.top + r.height / 2 - cadre.top) / k, avatar.rayon);
      // Sa rangée passe devant les plaques le temps de la charge.
      const leves = [attaquant];
      while (leves.at(-1).parentElement && leves.at(-1).parentElement !== surface) leves.push(leves.at(-1).parentElement);
      const plans = leves.map((element) => element.style.zIndex);
      leves.forEach((element) => { element.style.zIndex = '55'; });
      reposer = () => { leves.forEach((element, i) => { element.style.zIndex = plans[i]; }); reposer = () => {}; };
      charge = attaquant.animate(pas, { duration: dureeAnimation(ATTENTE_COUP_FINAL), composite: 'add' });
      charge.onfinish = () => reposer();
    }
    if (avatar) {
      surface.style.transformOrigin = `${avatar.x}px ${avatar.y}px`;
      vue = surface.animate(PAS_ZOOM, { duration: dureeAnimation(DUREE_COUP_FINAL) });
      vue.onfinish = () => { surface.style.transformOrigin = origine; };
    }
    return () => {
      minuteries.forEach((id) => window.clearTimeout(id));
      regler(1);
      charge?.cancel();
      reposer();
      vue?.cancel();
      surface.style.transformOrigin = origine;
    };
  }, [coup, surfaceRef, toileRef]);
  return <canvas ref={toileRef} className="rpg-coup-final" data-camp={coup.camp} aria-hidden="true" />;
}
