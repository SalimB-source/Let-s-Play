import { useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { instantaneDefenseVisuelle, nouvellesDefensesVisuelles } from './rpgDefenseVisuelle.js';
import './rpg-defense-visuelle.css';

/** Les signaux du moteur traversent aussi les états clonés du PvP. */
export function useRpgDefenseVisuelle(duel, session, actif = true, jouerSfx) {
  const precedent = useRef(null);
  const sequence = useRef(0);
  const timers = useRef(new Set());
  const [effets, setEffets] = useState({});
  useLayoutEffect(() => () => { timers.current.forEach(clearTimeout); timers.current.clear(); }, []);
  useLayoutEffect(() => {
    const instantane = instantaneDefenseVisuelle(duel);
    const ancien = precedent.current;
    precedent.current = { session, instantane, actif };
    if (!ancien || ancien.session !== session || !actif || !ancien.actif) {
      timers.current.forEach(clearTimeout); timers.current.clear();
      setEffets((courants) => Object.keys(courants).length ? {} : courants);
      return;
    }
    const disparus = Object.keys(effets).filter((cle) => !instantane.presents.has(cle));
    if (disparus.length) setEffets((courants) => {
      const suivants = { ...courants };
      for (const cle of disparus) delete suivants[cle];
      return suivants;
    });
    const evenements = nouvellesDefensesVisuelles(duel, ancien.instantane, instantane);
    // Plusieurs créatures qui se défendent ensemble ne font qu'un son.
    if (evenements.some((event) => event.type === 'blocage')) jouerSfx?.('block_impact');
    // En mouvement réduit, garder le MISS statique d'une esquive.
    // La défense conserve son comportement sonore sans clignotement.
    const reduites = rpgAnimationsReduites();
    const nouveaux = evenements.filter((event) => !reduites || event.type === 'esquive').map((event) => ({
      cle: `${event.cible.cote}:${event.cible.entiteId}`, type: event.type, token: ++sequence.current,
    }));
    if (!nouveaux.length) return;
    setEffets((courants) => {
      const suivants = { ...courants };
      for (const { cle, type, token } of nouveaux) suivants[cle] = { ...suivants[cle], [type]: token };
      return suivants;
    });
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setEffets((courants) => {
        const suivants = { ...courants };
        for (const { cle, type, token } of nouveaux) {
          if (suivants[cle]?.[type] !== token) continue;
          const reste = { ...suivants[cle] };
          delete reste[type];
          if (Object.keys(reste).length) suivants[cle] = reste;
          else delete suivants[cle];
        }
        return suivants;
      });
    }, dureeAnimation(nouveaux.some(({ type }) => type === 'esquive') ? 1400 : 900));
    timers.current.add(timer);
  });
  return effets;
}
