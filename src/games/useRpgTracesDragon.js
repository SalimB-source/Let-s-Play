import { useLayoutEffect, useRef } from 'react';
import { cardById } from './rpgCards.js';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import { elementTraceDragon, playTracesDragon } from './rpgTracesDragon.js';
import './rpg-traces-dragon.css';

/** Les identités de présence, jamais un survol, un équipement ou un rerendu.
 * Session stable en PvP : une nouvelle vue serveur n'est pas un nouveau duel.
 * Le premier instantané ne rejoue pas les invocations d'une sauvegarde. */
export default function useRpgTracesDragon(duel, actif, rootRef, session = duel) {
  const precedent = useRef(null);
  const effets = useRef(new Map());
  useLayoutEffect(() => {
    precedent.current = null;
    return () => {
      effets.current.forEach(cancel => cancel());
      effets.current.clear();
      precedent.current = null;
    };
  }, [session, actif]);
  useLayoutEffect(() => {
    if (!actif || !duel || !rootRef.current) return;
    const vivants = [...duel.joueur.creatures, ...duel.sorcier.creatures].filter(e => e.pv > 0);
    const ids = new Set(vivants.map(e => e.id));
    const avant = precedent.current;
    precedent.current = ids;
    for (const [id, cancel] of effets.current) {
      if (!ids.has(id)) { cancel(); effets.current.delete(id); }
    }
    if (!avant || rootRef.current.ownerDocument.hidden || rpgAnimationsReduites()) return;
    const table = rootRef.current;
    const positions = [...table.querySelectorAll('[data-entity-id], [data-moba-entity]')];
    for (const e of vivants) {
      const carte = cardById(e.carteId);
      if (avant.has(e.id) || !elementTraceDragon(carte)) continue;
      const card = positions.find(node => (node.dataset.entityId ?? node.dataset.mobaEntity) === String(e.id));
      if (card) effets.current.set(e.id, playTracesDragon(table, card, carte));
    }
  });
}
