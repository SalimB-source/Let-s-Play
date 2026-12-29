import { useEffect, useRef } from 'react';
import { cardById, cardFrameColor } from './rpgCards.js';
import { cardArt } from './rpgCardArt.js';
import { dureeAnimation } from './rpgAnimations.js';
import { densiteFluide } from './rpgFluidite.js';
import { RpgEffetNefaste } from './RpgEffetNefaste.jsx';
import planche from './assets/trou-noir.webp';
import './rpg-trou-noir-exil.css';

export const DUREE_TROU_NOIR = 1700;

// La planche calculée par `scripts/generer-trou-noir.py`.
const VUE = Object.freeze({ largeur: 480, hauteur: 320, colonnes: 4, images: 12 });
const TOUR_DE_PLANCHE = 900;
const INCLINAISON = -0.24;
const ANNEAUX = 44;

let imageTrouNoir = null;
function chargerTrouNoir() {
  if (!imageTrouNoir && typeof window !== 'undefined' && typeof Image === 'function') {
    imageTrouNoir = new Image();
    imageTrouNoir.src = planche;
  }
  return imageTrouNoir;
}
// Prête avant le premier exil : l'animation est trop courte pour l'attendre.
chargerTrouNoir();

const borne = (x) => Math.min(1, Math.max(0, x));
const doux = (x) => { const t = borne(x); return t * t * (3 - 2 * t); };
const chargee = (image) => Boolean(image?.complete && image.naturalWidth);

/** L'illustration réduite une fois pour toutes à la taille de la carte : la
 * chute la redessine des dizaines de fois par image. */
function vignetteCarte(cardId, largeur, hauteur, densite) {
  const vignette = document.createElement('canvas');
  vignette.width = Math.max(1, Math.round(largeur * densite)); vignette.height = Math.max(1, Math.round(hauteur * densite));
  if (!cardId) return vignette;
  const image = new Image();
  const peindre = () => {
    const echelle = Math.max(vignette.width / image.naturalWidth, vignette.height / image.naturalHeight);
    const l = image.naturalWidth * echelle; const h = image.naturalHeight * echelle;
    vignette.getContext('2d').drawImage(image, (vignette.width - l) / 2, (vignette.height - h) / 2, l, h);
  };
  image.onload = peindre;
  image.src = cardArt(cardId);
  if (chargee(image)) peindre();
  return vignette;
}

/** Taille du trou au fil de l'exil : il s'ouvre, grossit de ce qu'il avale,
 * puis s'effondre sur lui-même. */
export function tailleTrouNoir(t) {
  return (0.42 * doux(t / 0.22) + 0.48 * doux((t - 0.4) / 0.32)) * (1 - doux((t - 0.84) / 0.12));
}

/** La carte tombe anneau par anneau, le centre d'abord : la chute étire
 * l'image vers le trou et la rotation, plus rapide près de lui, l'enroule. */
function dessinerCarte(ctx, image, { largeur, hauteur, couleur, t }) {
  const bord = Math.hypot(largeur, hauteur) / 2;
  const total = bord ** 1.5;
  const chute = total * 1.02 * borne((t - 0.08) / 0.62) ** 1.6;
  const rayonMax = Math.max(0, total - chute) ** (2 / 3);
  if (rayonMax < 1) return;
  const aplati = 1 - 0.5 * doux((t - 0.2) / 0.45);
  const cadre = 1 - doux((t - 0.1) / 0.25);
  ctx.save();
  ctx.rotate(INCLINAISON); ctx.scale(1, aplati); ctx.rotate(-INCLINAISON);
  for (let i = ANNEAUX; i > 0; i -= 1) {
    const rayon = rayonMax * i / ANNEAUX;
    const origine = (rayon ** 1.5 + chute) ** (2 / 3);
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, rayon + 0.5, 0, Math.PI * 2); ctx.clip();
    ctx.rotate(1.5 * chute / (rayon ** 1.5 + total * 0.13));
    ctx.scale(rayon / origine, rayon / origine);
    ctx.drawImage(image, -largeur / 2, -hauteur / 2, largeur, hauteur);
    ctx.strokeStyle = couleur; ctx.lineWidth = 4; ctx.globalAlpha = cadre;
    ctx.strokeRect(-largeur / 2 + 2, -hauteur / 2 + 2, largeur - 4, hauteur - 4);
    ctx.restore();
  }
  ctx.restore();
  // La matière chauffe en approchant de l'horizon.
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  ctx.globalAlpha = doux((t - 0.12) / 0.35);
  const braise = ctx.createRadialGradient(0, 0, 0, 0, 0, bord);
  braise.addColorStop(0, '#ffb04ae6'); braise.addColorStop(0.45, '#d9541699'); braise.addColorStop(1, '#2a0b0400');
  ctx.fillStyle = braise; ctx.fillRect(-bord * 2, -bord * 2, bord * 4, bord * 4);
  ctx.restore();
}

function dessiner(ctx, calque, { t, temps, zone, image, largeur, hauteur, couleur, densite }) {
  const taille = tailleTrouNoir(t);
  const envergure = largeur * 3 * taille;
  ctx.setTransform(densite, 0, 0, densite, zone.largeur * densite / 2, zone.hauteur * densite / 2);
  ctx.clearRect(-zone.largeur, -zone.hauteur, zone.largeur * 2, zone.hauteur * 2);

  // L'espace autour du trou : la table s'y enfonce dans le noir.
  if (taille > 0.01) {
    ctx.save(); ctx.rotate(INCLINAISON); ctx.scale(1, 0.68);
    const nuit = ctx.createRadialGradient(0, 0, 0, 0, 0, envergure / 2);
    nuit.addColorStop(0, '#000'); nuit.addColorStop(0.42, '#050304f2'); nuit.addColorStop(0.72, '#08040499'); nuit.addColorStop(1, '#08040400');
    ctx.fillStyle = nuit; ctx.fillRect(-envergure / 2, -envergure / 2, envergure, envergure);
    ctx.restore();
  }

  const cote = calque.getContext('2d');
  cote.setTransform(densite, 0, 0, densite, zone.largeur * densite / 2, zone.hauteur * densite / 2);
  cote.clearRect(-zone.largeur, -zone.hauteur, zone.largeur * 2, zone.hauteur * 2);
  dessinerCarte(cote, image, { largeur, hauteur, couleur, t });
  ctx.drawImage(calque, -zone.largeur / 2, -zone.hauteur / 2, zone.largeur, zone.hauteur);

  if (taille > 0.01) {
    ctx.save(); ctx.rotate(INCLINAISON);
    const trou = chargerTrouNoir();
    if (chargee(trou)) {
      const n = Math.floor((temps / TOUR_DE_PLANCHE) * VUE.images) % VUE.images;
      ctx.drawImage(trou, (n % VUE.colonnes) * VUE.largeur, Math.floor(n / VUE.colonnes) * VUE.hauteur, VUE.largeur, VUE.hauteur,
        -envergure / 2, -envergure / 3, envergure, envergure * 2 / 3);
    } else {
      ctx.beginPath(); ctx.arc(0, 0, envergure * 0.137, 0, Math.PI * 2);
      ctx.fillStyle = '#000'; ctx.fill(); ctx.strokeStyle = '#ffb35c'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
  }

  // L'effondrement : un dernier éclat, étiré dans le plan du disque.
  const eclat = borne((t - 0.9) / 0.1);
  if (eclat > 0 && eclat < 1) {
    ctx.save(); ctx.rotate(INCLINAISON); ctx.globalAlpha = Math.sin(eclat * Math.PI) ** 0.7;
    for (const [rayon, aplat] of [[largeur * (0.2 + 0.25 * eclat), 1], [largeur * (0.5 + 0.8 * eclat), 0.07]]) {
      ctx.save(); ctx.scale(1, aplat);
      const feu = ctx.createRadialGradient(0, 0, 0, 0, 0, rayon);
      feu.addColorStop(0, '#fff'); feu.addColorStop(0.22, '#ffe9c0'); feu.addColorStop(0.5, '#ff9a3c88'); feu.addColorStop(1, '#ff6a1400');
      ctx.fillStyle = feu; ctx.beginPath(); ctx.arc(0, 0, rayon, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

/** L'exil : un trou noir s'ouvre au cœur de la créature, l'étire, l'enroule,
 * l'avale, puis s'effondre. Même place et même contrat que le tourbillon
 * d'eau d'un renvoi en main. */
export function TrouNoirExil({ effet, onTermine = null, effetNefaste = null }) {
  const hoteRef = useRef(null);
  const toileRef = useRef(null);
  const termineRef = useRef(onTermine);
  termineRef.current = onTermine;
  const { effectId, cardId } = effet;

  useEffect(() => {
    const duree = dureeAnimation(DUREE_TROU_NOIR);
    const fin = window.setTimeout(() => termineRef.current?.(effectId), duree);
    const hote = hoteRef.current;
    const toile = toileRef.current;
    const ctx = window.CanvasRenderingContext2D ? toile.getContext('2d') : null;
    let trame = 0;
    if (ctx) {
      const largeur = hote.offsetWidth || 100;
      const hauteur = hote.offsetHeight || largeur * 1.25;
      const zone = { largeur: largeur * 3.1, hauteur: Math.max(largeur * 2.3, hauteur * 1.5) };
      const densite = densiteFluide(Math.min(2, window.devicePixelRatio || 1));
      const calque = document.createElement('canvas');
      for (const c of [toile, calque]) { c.width = Math.round(zone.largeur * densite); c.height = Math.round(zone.hauteur * densite); }
      Object.assign(toile.style, { width: `${zone.largeur}px`, height: `${zone.hauteur}px` });
      const image = vignetteCarte(cardId, largeur, hauteur, densite);
      const couleur = cardFrameColor(cardById(cardId)) ?? '#c9a45c';
      const debut = performance.now();
      const avancer = () => {
        const temps = performance.now() - debut;
        dessiner(ctx, calque, { t: borne(temps / duree), temps, zone, image, largeur, hauteur, couleur, densite });
        if (temps < duree) trame = window.requestAnimationFrame(avancer);
      };
      avancer();
    }
    return () => { window.clearTimeout(fin); window.cancelAnimationFrame?.(trame); };
  }, [effectId, cardId]);

  const place = effet.relatifAuSlot
    ? { left: '0', top: '0', width: '100%', height: '100%' }
    : { left: `${effet.left}px`, top: `${effet.top}px`, width: `${effet.width}px`, height: `${effet.height}px` };
  return <div ref={hoteRef} className="rpg-trou-noir" data-rpg-bounce-id={effet.entityId} data-rpg-bounce-fx="exil" aria-hidden="true"
    style={{ ...place, '--rpg-fx-rotation': `${effet.angle ?? 0}rad` }}>
    <canvas ref={toileRef} className="rpg-trou-noir__toile" />
    {effetNefaste != null && <span className="rpg-trou-noir__marque"><RpgEffetNefaste token={effetNefaste} /></span>}
  </div>;
}
