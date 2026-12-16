import { useEffect } from 'react';

import { createSessionSablier } from './rpgSessionSablier.js';

/** Verrouille le Sablier en paysage pendant toute la présence dans sa section. */
export default function SessionSablier({ children, session = createSessionSablier }) {
  useEffect(() => {
    const s = session();
    Promise.resolve(s.enter({ fullscreen: false })).catch(() => {});
    return () => s.leave();
  }, [session]);

  return children;
}
