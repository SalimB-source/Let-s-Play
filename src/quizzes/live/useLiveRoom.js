import { useCallback, useEffect, useRef, useState } from 'react';
import { betterOffset, liveAction, pollDelay } from './liveApi';

/** Codes après lesquels il ne sert à rien d'insister. */
const FATAL = ['not_found', 'kicked', 'full', 'auth', 'offline'];

/**
 * Suit un salon : le rejoint au montage, relit son état en continu, et expose
 * `act(action, args)`. `now()` donne l'heure du serveur.
 */
export function useLiveRoom(code, enabled = true) {
  const [state, setState] = useState(null);
  const [fatal, setFatal] = useState(null);
  const [connected, setConnected] = useState(true);
  const clock = useRef(null);
  const sequence = useRef(0);
  const applied = useRef(0);
  const alive = useRef(false);

  const now = useCallback(() => Date.now() + (clock.current?.offset || 0), []);

  const send = useCallback(async (action, args = {}) => {
    sequence.current += 1;
    const order = sequence.current;
    const sentAt = Date.now();
    const next = await liveAction(action, { code, ...args });
    clock.current = betterOffset(clock.current, next?.server_now, sentAt, Date.now());
    // Deux requêtes peuvent se doubler : un état plus ancien n'écrase jamais
    // le plus récent (sinon la question « reviendrait en arrière »).
    if (alive.current && next?.phase && order > applied.current) {
      applied.current = order;
      setState(next);
      setConnected(true);
    }
    return next;
  }, [code]);

  useEffect(() => {
    if (!enabled || !code) return undefined;
    let timer = null;
    let action = 'join';
    alive.current = true;
    applied.current = 0;
    sequence.current = 0;
    setState(null);
    setFatal(null);
    let stopped = false;

    const loop = async () => {
      let delay = 1500;
      try {
        const next = await send(action);
        action = 'get';
        const end = next.phase_ends_at ? Date.parse(next.phase_ends_at) - now() : NaN;
        delay = pollDelay(next.phase, end);
      } catch (error) {
        if (stopped) return;
        if (FATAL.includes(error.code)) { setFatal(error.code); return; }
        // Place libérée après une longue absence : on se rassied.
        if (error.code === 'not_member') { action = 'join'; delay = 100; } else { setConnected(false); delay = 2000; }
      }
      if (!stopped) timer = window.setTimeout(loop, delay);
    };
    const refresh = () => {
      if (stopped || document.visibilityState === 'hidden') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(loop, 0);
    };
    document.addEventListener('visibilitychange', refresh);
    loop();
    return () => {
      stopped = true;
      alive.current = false;
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [code, enabled, now, send]);

  return { state, fatal, connected, now, act: send };
}

/** Millisecondes restantes avant la fin de la phase, rafraîchies en continu. */
export function useTimeLeft(endsAt, now, everyMs = 100) {
  // Lu au rendu, pas gardé en état : au changement de phase, la première image
  // montrerait sinon le temps de la phase précédente (et vendrait la mèche).
  const [, tick] = useState(0);
  useEffect(() => {
    if (!endsAt) return undefined;
    const id = window.setInterval(() => tick((n) => n + 1), everyMs);
    return () => window.clearInterval(id);
  }, [endsAt, everyMs]);
  return endsAt ? Math.max(0, Date.parse(endsAt) - now()) : 0;
}
