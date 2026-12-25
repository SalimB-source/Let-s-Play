import { useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { instantaneRetoursTenacite, nouveauxRetoursTenacite } from './rpgRetourTenacite.js';
import './rpg-retour-tenacite.css';

/** Ne consomme pas les événements : les autres présentations restent libres de les lire. */
export function useRetoursTenacite(duel, session) {
  const precedent = useRef(null);
  const sequence = useRef(0);
  const timers = useRef(new Set());
  const [effets, setEffets] = useState({});
  useLayoutEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear(); }, []);
  useLayoutEffect(() => {
    const instantane = instantaneRetoursTenacite(duel);
    const ancien = precedent.current;
    precedent.current = { session, instantane };
    if (!ancien || ancien.session !== session) {
      timers.current.forEach(clearTimeout); timers.current.clear();
      setEffets((courants) => Object.keys(courants).length ? {} : courants);
      return;
    }
    const disparus = [...ancien.instantane.presents].filter((cle) => !instantane.presents.has(cle));
    if (disparus.length) setEffets((courants) => {
      if (!disparus.some((cle) => cle in courants)) return courants;
      const suivants = { ...courants };
      for (const cle of disparus) delete suivants[cle];
      return suivants;
    });
    const reduit = rpgAnimationsReduites();
    const retours = nouveauxRetoursTenacite(duel, ancien.instantane, instantane).map((evenement) => [
      `${evenement.cote}:${evenement.entiteId}`, { token: ++sequence.current, reduit },
    ]);
    if (!retours.length) return;
    setEffets((courants) => ({ ...courants, ...Object.fromEntries(retours) }));
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setEffets((courants) => {
        const suivants = { ...courants };
        for (const [cle, effet] of retours) if (suivants[cle]?.token === effet.token) delete suivants[cle];
        return suivants;
      });
    }, dureeAnimation(1700));
    timers.current.add(timer);
  });
  return effets;
}

/** Fissures qui se recousent et poussières ascendantes, sans surface de clic.
 * En mouvement réduit, seul le mot « TÉNACITÉ » signale le retour. */
export function RpgRetourTenacite({ effet }) {
  if (!effet || effet.reduit) return null;
  return <span key={effet.token} className="rpg-retour-tenacite" data-retour-tenacite="" aria-hidden="true">
    <i className="rpg-retour-tenacite__fil rpg-retour-tenacite__fil--gauche" />
    <i className="rpg-retour-tenacite__fil rpg-retour-tenacite__fil--droite" />
    <i className="rpg-retour-tenacite__arc" />
    <i className="rpg-retour-tenacite__etincelle" /><i className="rpg-retour-tenacite__etincelle" /><i className="rpg-retour-tenacite__etincelle" /><i className="rpg-retour-tenacite__etincelle" />
  </span>;
}
