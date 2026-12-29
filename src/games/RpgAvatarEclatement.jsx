import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './rpg-avatar-eclatement.css';
import { DUREE_ECLATEMENT_MAX, DUREE_REPLIQUE, MARGE_TOILE, dessinerDestruction } from './rpgAvatarEclats.js';
import { dureeAnimation } from './rpgAnimations.js';
import { densiteFluide } from './rpgFluidite.js';

/** Destruction de l'avatar du camp PERDANT, à la fin du duel.
 *
 * Le composant est purement décoratif (`aria-hidden`, `pointer-events: none`) :
 * il n'intercepte ni le clic sur la plaque ni les flèches de ciblage. Il n'est
 * monté QUE quand `vainqueur` est posé et que les animations ne sont pas
 * réduites ; le gagnant, lui, reste intact.
 *
 * La fin se joue en trois états, jamais superposés :
 *
 *  1. **la réplique** (`DUREE_REPLIQUE`) : l'avatar est encore entier, il dit
 *     sa dernière phrase dans une bulle posée près du médaillon ;
 *  2. **la destruction** (`DUREE_ECLATEMENT_MAX`) : des fissures lumineuses
 *     courent sur le portrait, il se rompt, ses éclats volent en se consumant
 *     et s'effritent en braises dans une fumée sombre (`rpgAvatarEclats.js`,
 *     dessiné sur un canevas qui déborde du cadre du portrait) ;
 *  3. **la place vide** : plus rien ne reste du personnage — ni portrait, ni
 *     marque au sol — jusqu'à la relance, donc jusqu'au démontage.
 *
 * `image` est l'URL du visage carré déjà utilisé par la plaque : aucune image
 * nouvelle. `replique` est le texte dit par le personnage (voir
 * `rpgRepliquesDefaite.js`) ; sans lui, le composant saute l'état 1 — la page
 * pose `--rpg-replique-delai` à 0 dans ce cas.
 *
 * `retard` laisse finir le coup final (`RpgCoupFinal`) avant la réplique : la
 * page l'ajoute à `--rpg-replique-delai`, la bulle garde sa propre durée.
 */
function ToileDestruction({ image }) {
  const toileRef = useRef(null);
  useLayoutEffect(() => {
    const toile = toileRef.current;
    const disque = toile?.parentElement;
    if (!toile || !disque || typeof requestAnimationFrame === 'undefined') return undefined;
    const ctx = toile.getContext?.('2d');
    if (!ctx) return undefined;
    const largeur = Math.max(1, disque.offsetWidth);
    const hauteur = Math.max(1, disque.offsetHeight);
    // Le rayon des coins du portrait, lu sur l'image du plateau.
    const imagePlateau = disque.parentElement?.querySelector(':scope > img');
    const coin = parseFloat(imagePlateau ? getComputedStyle(imagePlateau).borderTopLeftRadius : '') || 6;
    const cote = Math.max(largeur, hauteur) * (1 + 2 * MARGE_TOILE);
    const dpr = densiteFluide(Math.min(2, window.devicePixelRatio || 1));
    toile.width = Math.round(cote * dpr);
    toile.height = Math.round(cote * dpr);
    toile.style.width = `${cote}px`;
    toile.style.height = `${cote}px`;
    const portrait = new Image();
    portrait.decoding = 'async';
    portrait.src = image;
    const debut = performance.now();
    let cadre = 0;
    const dessiner = () => {
      // L'horloge est l'animation CSS du canevas : le dessin suit le réglage
      // de vitesse et la pause du plateau.
      const anim = toile.getAnimations?.().find((a) => a.animationName === 'rpg-avatar-destruction-horloge');
      const duree = Number(anim?.effect?.getComputedTiming?.().duration) || dureeAnimation(DUREE_ECLATEMENT_MAX);
      const t = Number(anim?.currentTime);
      const u = Math.max(0, Math.min(1, (anim && Number.isFinite(t) ? t : performance.now() - debut) / duree));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, toile.width, toile.height);
      ctx.setTransform(dpr, 0, 0, dpr, (cote / 2) * dpr, (cote / 2) * dpr);
      dessinerDestruction(ctx, portrait, largeur / 2, hauteur / 2, u, { coin, dureeS: duree / 1000 });
      if (u < 1) cadre = requestAnimationFrame(dessiner);
    };
    dessiner();
    return () => cancelAnimationFrame(cadre);
  }, [image]);
  return <canvas ref={toileRef} className="rpg-avatar-eclatement__toile" />;
}

export default function RpgAvatarEclatement({ image, camp = 'joueur', replique = null, retard = 0 }) {
  // Sans réplique, la destruction commence au premier rendu.
  const [eclate, setEclate] = useState(() => !replique && !retard);
  const [parle, setParle] = useState(() => !retard);
  const [termine, setTermine] = useState(false);
  const attente = retard + (replique ? DUREE_REPLIQUE : 0);

  useEffect(() => {
    setEclate(false);
    setTermine(false);
    setParle(!retard);
    if (!image) return undefined;
    const timers = [];
    if (retard > 0) timers.push(setTimeout(() => setParle(true), dureeAnimation(retard)));
    // Les deux minuteurs partagent la même horloge (`dureeAnimation`) et la
    // même origine que les délais CSS : les trois états basculent ensemble,
    // quel que soit le réglage de vitesse.
    if (attente > 0) timers.push(setTimeout(() => setEclate(true), dureeAnimation(attente)));
    else setEclate(true);
    timers.push(setTimeout(() => setTermine(true), dureeAnimation(attente + DUREE_ECLATEMENT_MAX)));
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, [image, attente, retard]);

  if (!image) return null;
  return (
    <span
      className={`rpg-avatar-eclatement${eclate ? ' is-eclate' : ''}${termine ? ' is-termine' : ''}`}
      data-camp={camp}
      data-phase={termine ? 'vide' : eclate ? 'eclats' : 'replique'}
      style={retard ? { '--rpg-replique-delai': `${DUREE_REPLIQUE}ms` } : undefined}
      aria-hidden="true"
    >
      {!eclate && parle && replique && (
        <span className="rpg-avatar-eclatement__replique">{replique}</span>
      )}
      {eclate && !termine && <ToileDestruction image={image} />}
    </span>
  );
}
