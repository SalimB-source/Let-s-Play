import { useLayoutEffect, useRef, useState } from 'react';

/** Retour sensoriel du prix, distinct des animations/décomptes de dégâts.
 * Ne rejoue ni l'historique reçu à la connexion ni les paiements adverses. */
export function useRpgPrixPv(duel, session, actif, jouerSfx) {
  const precedent = useRef(null);
  const sequence = useRef(0);
  const timer = useRef(null);
  const [flash, setFlash] = useState(null);
  useLayoutEffect(() => () => clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const payes = duel?.joueur?.prixPvPayes ?? 0;
    const avant = precedent.current;
    precedent.current = { session, actif, payes };
    if (!actif || !avant?.actif || avant.session !== session) {
      clearTimeout(timer.current);
      setFlash(courant => courant === null ? courant : null);
      return;
    }
    if (payes <= avant.payes) return;
    const token = ++sequence.current;
    setFlash(token);
    jouerSfx?.('degats');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFlash(courant => courant === token ? null : courant), 900);
  });
  return flash;
}
