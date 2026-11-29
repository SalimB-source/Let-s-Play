import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { createSessionSablier } from './rpgSessionSablier.js';
import { nativeFullscreenElement } from './gameFullscreen.js';
import { estPaysageTactile } from './rpgOrientationPortrait.js';
import './rpg-orientation-portrait.css';

/** La session couvre l'accueil, les parties et les salons du Sablier.
 * Le navigateur ne permet pas toujours de verrouiller physiquement l'écran :
 * dans ce cas une invite bloque le jeu jusqu'au retour en portrait. */
export default function SessionSablier({ children, session = createSessionSablier }) {
  const [paysage, setPaysage] = useState(() => typeof window !== 'undefined' && estPaysageTactile(window));
  const [pleinEcran, setPleinEcran] = useState(() => typeof document === 'undefined' ? null : nativeFullscreenElement());
  const inviteRef = useRef(null);
  const focusAvantRef = useRef(null);

  useEffect(() => {
    const s = session();
    Promise.resolve(s.enter({ fullscreen: false })).catch(() => {});
    return () => s.leave();
  }, [session]);

  useEffect(() => {
    const medias = [window.matchMedia?.('(pointer: coarse)'), window.matchMedia?.('(orientation: landscape)')].filter(Boolean);
    const orientation = window.screen?.orientation;
    const actualiser = () => setPaysage(estPaysageTactile(window));
    actualiser();
    medias.forEach((media) => {
      if (media.addEventListener) media.addEventListener('change', actualiser);
      else media.addListener?.(actualiser);
    });
    orientation?.addEventListener?.('change', actualiser);
    window.addEventListener('orientationchange', actualiser);
    window.addEventListener('resize', actualiser);
    return () => {
      medias.forEach((media) => {
        if (media.removeEventListener) media.removeEventListener('change', actualiser);
        else media.removeListener?.(actualiser);
      });
      orientation?.removeEventListener?.('change', actualiser);
      window.removeEventListener('orientationchange', actualiser);
      window.removeEventListener('resize', actualiser);
    };
  }, []);

  useEffect(() => {
    const actualiser = () => setPleinEcran(nativeFullscreenElement());
    document.addEventListener('fullscreenchange', actualiser);
    document.addEventListener('webkitfullscreenchange', actualiser);
    return () => {
      document.removeEventListener('fullscreenchange', actualiser);
      document.removeEventListener('webkitfullscreenchange', actualiser);
    };
  }, []);

  useEffect(() => {
    if (!paysage) return undefined;
    focusAvantRef.current = document.activeElement;
    const bloquerClavier = (event) => {
      // Laisser les raccourcis du navigateur et la sortie du plein écran.
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      event.stopImmediatePropagation();
      if (event.key !== 'Escape') event.preventDefault();
    };
    const garderFocus = (event) => {
      if (inviteRef.current && !inviteRef.current.contains(event.target)) {
        inviteRef.current.focus({ preventScroll: true });
      }
    };
    inviteRef.current?.focus({ preventScroll: true });
    const bloquerPointeur = (event) => {
      event.stopImmediatePropagation();
      event.preventDefault();
    };
    const evenementsPointeur = ['pointerdown', 'pointermove', 'pointerup', 'click', 'touchstart', 'touchmove', 'touchend', 'wheel'];
    window.addEventListener('keydown', bloquerClavier, true);
    evenementsPointeur.forEach((type) => window.addEventListener(type, bloquerPointeur, { capture: true, passive: false }));
    document.addEventListener('focusin', garderFocus, true);
    return () => {
      window.removeEventListener('keydown', bloquerClavier, true);
      evenementsPointeur.forEach((type) => window.removeEventListener(type, bloquerPointeur, true));
      document.removeEventListener('focusin', garderFocus, true);
      const ancien = focusAvantRef.current;
      if (ancien?.isConnected && typeof ancien.focus === 'function') ancien.focus({ preventScroll: true });
      focusAvantRef.current = null;
    };
  }, [paysage]);

  useEffect(() => {
    if (paysage) inviteRef.current?.focus({ preventScroll: true });
  }, [paysage, pleinEcran]);

  // Le navigateur masque les éléments extérieurs au sous-arbre plein écran :
  // y placer également l'invite quand le jeu ouvre le plein écran natif.
  const hote = typeof document === 'undefined' ? null : pleinEcran ?? document.body;
  return (
    <>
      {children}
      {paysage && hote && createPortal(
        <div ref={inviteRef} className="rpg-orientation-portrait" role="dialog" aria-modal="true"
          aria-labelledby="rpg-orientation-titre" aria-describedby="rpg-orientation-description" tabIndex={-1}>
          <div className="rpg-orientation-portrait__contenu">
            <svg className="rpg-orientation-portrait__icone" viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="16" y="5" width="20" height="34" rx="3" stroke="currentColor" strokeWidth="2" />
              <path d="M22 34h8M7 27a17 17 0 0 1 8-17M7 27l-3-4m3 4 4-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 id="rpg-orientation-titre">Tournez votre appareil</h2>
            <p id="rpg-orientation-description">Le Sablier se joue en mode portrait. Remettez votre appareil à la verticale pour continuer.</p>
          </div>
        </div>, hote,
      )}
    </>
  );
}
