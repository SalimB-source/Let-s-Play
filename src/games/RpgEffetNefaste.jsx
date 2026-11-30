import { useLayoutEffect, useRef, useState } from 'react';
import { rpgBlessuresDepuis, rpgNombreBlessures } from './rpgDuel.js';
import { nouveauxFlashsCartes, rpgFlashCarteAffichable } from './rpgFlashCartes.js';
import { dureeAnimation } from './rpgAnimations.js';
import { instantaneEffetsNefastes, ciblesEffetsNefastes } from './rpgEffetNefaste.js';
import './rpg-effet-nefaste.css';

/** Un calque indépendant des autres animations de la carte. */
export function RpgEffetNefaste({ token }) {
  return token ? <span key={token} className="rpg-effet-nefaste" aria-hidden="true" /> : null;
}

/** Suit aussi les vues PvP clonées. Une mutation accompagnée d'un flash est
 * mise en file dès le layout, puis présentée seulement après la fin de celui-ci. */
export function useEffetsNefastes(duel, session, flashCarte, actif = true) {
  const suivi = useRef(null);
  const timers = useRef(new Map());
  const sequence = useRef(0);
  const [effets, setEffets] = useState({});
  useLayoutEffect(() => {
    const nettoyer = () => {
      for (const timer of timers.current.values()) clearTimeout(timer);
      timers.current.clear();
      setEffets((actuels) => Object.keys(actuels).length ? {} : actuels);
    };
    if (!actif || !duel) {
      suivi.current = null;
      nettoyer();
      return;
    }
    const precedent = suivi.current;
    const instantane = instantaneEffetsNefastes(duel);
    const flashSeq = Number(duel.flashCarteSeq) || 0;
    const animationSeq = Number(duel.combatAnimationSeq) || 0;
    const position = rpgNombreBlessures(duel);
    if (!precedent || precedent.session !== session || flashSeq < precedent.flashSeq || animationSeq < precedent.animationSeq) {
      nettoyer();
      suivi.current = { session, duel, instantane, flashSeq, animationSeq, position, attente: new Set() };
      return;
    }
    const blessures = rpgBlessuresDepuis(duel, precedent.duel === duel ? precedent.position : 0);
    const animations = (duel.combatAnimations ?? []).filter((e) => e.id > precedent.animationSeq);
    for (const id of ciblesEffetsNefastes(precedent.instantane, instantane, blessures, animations)) precedent.attente.add(id);
    const flashNouveau = nouveauxFlashsCartes(duel, precedent.flashSeq).some(rpgFlashCarteAffichable);
    suivi.current = { ...precedent, duel, instantane, flashSeq, animationSeq, position };
    // useFlashCartes ajoute le nouveau flash dans un autre layout effect :
    // attendre aussi le premier rendu où son état n'est pas encore visible.
    if (flashCarte || flashNouveau || !precedent.attente.size) return;
    const ids = [...precedent.attente];
    precedent.attente.clear();
    const token = ++sequence.current;
    setEffets((courants) => ({ ...courants, ...Object.fromEntries(ids.map((id) => [id, token])) }));
    for (const id of ids) {
      clearTimeout(timers.current.get(id));
      const timer = setTimeout(() => {
        timers.current.delete(id);
        setEffets((courants) => {
          if (courants[id] !== token) return courants;
          const suivants = { ...courants }; delete suivants[id]; return suivants;
        });
      }, dureeAnimation(650));
      timers.current.set(id, timer);
    }
  });
  useLayoutEffect(() => () => {
    for (const timer of timers.current.values()) clearTimeout(timer);
    timers.current.clear();
  }, []);
  return effets;
}
