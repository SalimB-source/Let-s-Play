import { useLayoutEffect, useRef, useState } from 'react';
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';
import { DUREE_GLITCH_ARRIVEE, RPG_GLITCH_ARRIVEE_SFX, nouvellesInfiltrations, releverGlitchArrivee } from './rpgGlitchArrivee.js';

/** Observe les présences, sans consommer les journaux de voix ou du moteur.
 * Pas de rejeu au chargement d'une sauvegarde, à l'équipement ou au survol.
 * La session reste stable entre deux instantanés réseau en PvP.
 * Les invocations cachées par un sacrifice attendent leur véritable pose. */
export default function useRpgGlitchArrivee(duel, actif, surfaceRef, jouerSon, session = duel, differes = []) {
  const precedent = useRef(null);
  const sequence = useRef(0);
  const minuteries = useRef(new Map());
  const [effets, setEffets] = useState([]);
  const reduit = rpgAnimationsReduites();
  useLayoutEffect(() => {
    precedent.current = null;
    setEffets(courants => courants.length ? [] : courants);
    return () => {
      minuteries.current.forEach(timer => window.clearTimeout(timer));
      minuteries.current.clear();
      precedent.current = null;
    };
  }, [session, actif]);
  useLayoutEffect(() => {
    if (!reduit) return;
    minuteries.current.forEach(timer => window.clearTimeout(timer));
    minuteries.current.clear();
    setEffets(courants => courants.length ? [] : courants);
  }, [reduit]);
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    if (!actif || !duel || !surface) return;
    const vivants = ['joueur', 'sorcier'].flatMap(cote => duel[cote]?.creatures ?? [])
      .filter(e => e.pv > 0 && !differes.includes(e.id));
    const arrivees = nouvellesInfiltrations(vivants, precedent.current);
    precedent.current = new Set(vivants.map(e => e.id));
    // En arrière-plan, ni son tardif, ni effet rejoué au retour sur l'onglet.
    if (!arrivees.length || surface.ownerDocument.hidden) return;
    jouerSon?.(RPG_GLITCH_ARRIVEE_SFX); // un seul son par lot, sourdine et volume habituels
    if (reduit) return;
    const cibles = releverGlitchArrivee(surface, arrivees);
    if (!cibles.length) return;
    const id = ++sequence.current;
    setEffets(courants => [...courants, { id, cibles }].slice(-4));
    const timer = window.setTimeout(() => {
      minuteries.current.delete(id);
      setEffets(courants => courants.filter(e => e.id !== id));
    }, dureeAnimation(DUREE_GLITCH_ARRIVEE));
    minuteries.current.set(id, timer);
  });
  // Un changement du réglage réduit coupe aussi un effet déjà en cours.
  return actif && !reduit ? effets : [];
}
