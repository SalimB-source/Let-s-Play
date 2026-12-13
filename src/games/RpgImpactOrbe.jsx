import { useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { ORBE_CHAOS_IMPACT_MS, orbesChaosNouveaux } from './rpgOrbeChaosTiming.js';
import './rpg-impact-orbe.css';

/** L'arbitre reste synchrone ; seuls les PV, le choc et l'adieu attendent le
 * contact. Les callbacks sont annulés au changement de partie / démontage. */
export function useImpactOrbe(session) {
  const [attentes, setAttentes] = useState([]);
  const enVol = useRef(new Map());
  const sessionRef = useRef(session);
  sessionRef.current = session;
  useLayoutEffect(() => {
    setAttentes([]);
    return () => {
      for (const attente of enVol.current.values()) attente.annuler();
      enVol.current.clear();
    };
  }, [session]);
  const differer = (animations, cartes, depart, impact) => {
    const orbes = orbesChaosNouveaux(animations);
    if (!orbes.length || rpgAnimationsReduites()) return false;
    const cle = orbes.map(e => e.id).join(':');
    if (enVol.current.has(cle)) return true;
    const ids = new Set(orbes.map(e => e.cible?.entiteId).filter(Boolean));
    const faces = cartes.filter(c => ids.has(c.entityId) && c.faceAvantImpact)
      .map(c => ({ ...c.faceAvantImpact, entityId: c.entityId }));
    // Pas de délai sans projectile réellement dessiné (cible hors plateau).
    if (!faces.length || !depart(orbes)) return false;
    const partie = sessionRef.current;
    const attente = { cle, faces, suites: [] };
    enVol.current.set(cle, attente);
    setAttentes(courant => [...courant, attente]);
    const terminer = () => {
      if (!enVol.current.has(cle)) return;
      attente.annuler();
      enVol.current.delete(cle);
      if (sessionRef.current !== partie) return;
      try { impact(); } finally { setAttentes(courant => courant.filter(a => a.cle !== cle)); }
      for (const suite of attente.suites) suite();
    };
    const contact = event => {
      if (event.animationName !== 'rpg-orbe-vol') return;
      const id = event.target.closest('[data-orbe-projectile-id]')?.dataset.orbeProjectileId?.replace(/^animation-/, '');
      if (orbes.some(e => String(e.id) === id)) terminer();
    };
    window.addEventListener('animationend', contact, true);
    // Filet de nettoyage si l'onglet dort ou si le mouvement est coupé en vol.
    const verifier = () => {
      const volEnCours = [...document.querySelectorAll('[data-orbe-projectile-id]')].some(element => {
        const id = element.dataset.orbeProjectileId.replace(/^animation-/, '');
        return orbes.some(e => String(e.id) === id) && element.getAnimations({ subtree: true })
          .some(animation => animation.animationName === 'rpg-orbe-vol' && animation.playState !== 'finished');
      });
      // Le démarrage CSS peut être retardé par un rendu lourd. Ne jamais
      // révéler les dégâts simplement parce qu'un délai nominal est écoulé.
      if (volEnCours && !rpgAnimationsReduites()) timer = window.setTimeout(verifier, 250);
      else terminer();
    };
    let timer = window.setTimeout(verifier, dureeAnimation(ORBE_CHAOS_IMPACT_MS + 500));
    attente.annuler = () => {
      window.clearTimeout(timer);
      window.removeEventListener('animationend', contact, true);
    };
    return true;
  };
  const apresImpact = suite => {
    const derniere = [...enVol.current.values()].at(-1);
    if (!derniere) return false;
    derniere.suites.push(suite);
    return true;
  };
  return { attentes, actif: attentes.length > 0, differer, apresImpact };
}

export function RpgCiblesAvantImpactOrbe({ attentes }) {
  const faces = attentes.flatMap(a => a.faces);
  if (!faces.length) return null;
  const selecteurs = faces.flatMap(f => {
    const id = JSON.stringify(f.entityId);
    return [`[data-entity-id=${id}]`, `[data-moba-entity=${id}] > .rpg-card`, `[data-moba-entity=${id}] > button`];
  });
  return <>
    <style>{selecteurs.join(',') + '{visibility:hidden!important}'}</style>
    {faces.map(face => <div key={face.entityId} className="rpg-orbe-cible-attente" data-orbe-cible-attente={face.entityId} aria-hidden="true" inert
      style={{ left: face.left, top: face.top, width: face.width, height: face.height }} dangerouslySetInnerHTML={{ __html: face.html }} />)}
  </>;
}
