import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cardById, cardFrameClass, cardMotifClass } from './rpgCards.js';
import { visuelFlashCarte } from './rpgFlashCarteVisuel.js';
import RpgCadreCarte from './RpgCadreCarte.jsx';
import { RpgDefiJarl } from './RpgDefiJarl.jsx';
import { rpgAnimationsReduites } from './rpgAnimations.js';
import { nouveauxFlashsCartes, rpgFlashCarteAffichable, rpgFlashSonarSite, RPG_FLASH_CARTE_DUREE } from './rpgFlashCartes.js';
import './rpg-flash-carte.css';

export { RPG_FLASH_CARTE_DUREE };

/** Ignore l'historique au chargement et conserve toutes les étapes simultanées.
 * La session PvP reste stable lorsque les vues réseau sont clonées. */
export function useFlashCartes(duel, session, actif = true) {
  const precedent = useRef(null);
  const [file, setFile] = useState([]);
  useLayoutEffect(() => {
    const seq = Number(duel?.flashCarteSeq) || 0;
    const ancien = precedent.current;
    precedent.current = { session, seq, actif };
    if (!actif || !ancien || !ancien.actif || ancien.session !== session || seq < ancien.seq) {
      setFile((courante) => courante.length ? [] : courante);
      return;
    }
    const nouvelles = nouveauxFlashsCartes(duel, ancien.seq).filter(rpgFlashCarteAffichable);
    if (nouvelles.length) setFile((courante) => [...courante, ...nouvelles]);
  });
  useEffect(() => {
    if (!file.length) return undefined;
    const id = setTimeout(() => setFile((courante) => courante.slice(1)), RPG_FLASH_CARTE_DUREE);
    return () => clearTimeout(id);
  }, [file[0]]);
  return actif && precedent.current?.session === session ? file[0] ?? null : null;
}

/** Sort des contextes d'empilement et des zones rognées du plateau.
 * En plein écran, le portail doit rester dans l'élément plein écran natif. */
function FlashCartePremierPlan({ children }) {
  const hote = () => typeof document === 'undefined' ? null
    : document.fullscreenElement ?? document.webkitFullscreenElement ?? document.body;
  const [cible, setCible] = useState(hote);
  useLayoutEffect(() => {
    const actualiser = () => setCible(hote());
    actualiser();
    document.addEventListener('fullscreenchange', actualiser);
    document.addEventListener('webkitfullscreenchange', actualiser);
    return () => {
      document.removeEventListener('fullscreenchange', actualiser);
      document.removeEventListener('webkitfullscreenchange', actualiser);
    };
  }, []);
  const calque = <div className="rpg-flash-premier-plan">{children}</div>;
  return cible ? createPortal(calque, cible) : calque;
}

export function RpgFlashCarte({ evenement }) {
  if (evenement?.type === 'defi-jarl') return <FlashCartePremierPlan><RpgDefiJarl key={evenement.id} evenement={evenement} /></FlashCartePremierPlan>;
  const carte = cardById(evenement?.carteId);
  if (!carte || !rpgFlashCarteAffichable(evenement)) return null;
  const { titre, art, description } = visuelFlashCarte(carte, evenement);
  // Effet activé ou effet-réponse : l'illustration nue, sans cadre, icône ni
  // texte. Le nom reste dans l'étiquette lue par les lecteurs d'écran.
  const illustrationSeule = evenement.type !== 'site';
  return <FlashCartePremierPlan><div key={evenement.id} className={`rpg-flash-site${rpgAnimationsReduites() ? ' is-reduced' : ''}`} data-flash-carte={evenement.carteId} data-flash-type={evenement.type} data-site-heures={evenement.type === 'site' ? evenement.restants : undefined} role="status" aria-live="polite" aria-label={`${carte.name} : ${titre}${description}.`}>
    <div className="rpg-flash-site__aura" aria-hidden="true" />
    {rpgFlashSonarSite(evenement) && <div className="rpg-flash-site__sonar" aria-hidden="true"><i /><i /><i /></div>}
    <div className={`rpg-flash-site__carte${illustrationSeule ? '' : ` ${cardFrameClass(carte)} ${cardMotifClass(carte)}`}`} aria-hidden="true">
      <img src={art} alt="" />
      {!illustrationSeule && <>
        <RpgCadreCarte carte={carte} />
        <div className="rpg-flash-site__titre"><small>{titre}</small><strong>{carte.name}</strong></div>
      </>}
      <span className="rpg-flash-site__eclat" />
    </div>
  </div></FlashCartePremierPlan>;
}

/** Empêche aussi les raccourcis globaux et les gestes commencés avant le flash. */
export function useBloquerInteractionsFlash(actif) {
  useLayoutEffect(() => {
    if (!actif) return undefined;
    const bloquer = (event) => { event.preventDefault(); event.stopImmediatePropagation(); };
    const types = ['keydown', 'keyup', 'pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu', 'touchstart', 'touchend'];
    types.forEach((type) => window.addEventListener(type, bloquer, { capture: true, passive: false }));
    return () => types.forEach((type) => window.removeEventListener(type, bloquer, true));
  }, [actif]);
}
