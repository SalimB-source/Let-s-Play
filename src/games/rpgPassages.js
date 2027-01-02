/**
 * Les passages : d'un onglet à l'autre, de la carte à la tour, de la vignette à
 * la fiche. Tout passe par `Element.animate` : rien ne reste posé sur la page
 * une fois le geste fini, et sans cette API (ou en mouvement réduit) le nouvel
 * écran est simplement là.
 */
import { dureeAnimation, rpgAnimationsReduites } from './rpgAnimations.js';

export const ORDRE_ECRANS = Object.freeze(['decks', 'souk', 'catalogue', 'progression', 'tutoriels', 'profil', 'parametres', 'messagerie', 'jouer']);

/** 1 si l'on avance dans la barre, -1 si l'on recule, 0 hors de la barre. */
export function sensDuPassage(avant, apres) {
  const de = ORDRE_ECRANS.indexOf(avant), vers = ORDRE_ECRANS.indexOf(apres);
  return de < 0 || vers < 0 ? 0 : Math.sign(vers - de);
}

const peutAnimer = (element) => typeof element?.animate === 'function' && !rpgAnimationsReduites();

/** Le nouvel écran glisse depuis le côté de son onglet. `debout` : la barre est
 * une colonne. La Conquête n'est pas un onglet : sa carte plein écran se lève
 * sur place, seule, car animer l'écran qui la porte la ferait passer sous la barre. */
export function entrerEcran(ecran, sens, debout = false) {
  const cible = sens ? ecran : ecran?.querySelector('.rpg-atlas');
  if (!peutAnimer(cible)) return;
  cible.animate(sens
    ? [{ opacity: 0, transform: `translate${debout ? 'Y' : 'X'}(${sens * 34}px)` }, { opacity: 1, transform: 'none' }]
    : [{ opacity: 0 }, { opacity: 1 }],
  { duration: dureeAnimation(sens ? 280 : 340), easing: 'cubic-bezier(.2, .8, .2, 1)' });
}

/** Le mouvement de la carte qui amène l'entrée de la tour (en bas de son image)
 * au milieu de la fenêtre, presque à sa taille. */
export function cadreApproche({ left, top, width, height }, largeur, hauteur) {
  return {
    x: largeur / 2 - (left + width / 2),
    y: hauteur * .54 - (top + height * .78),
    echelle: Math.min(9, Math.max(2.5, hauteur * 1.5 / height)),
  };
}

let approche = null;
/** La carte plonge vers la tour choisie jusqu'à son entrée, puis `suite` ouvre
 * ses étages sous le voile, qui s'efface. Tour hors de vue : le voile seul. */
export function approcherTour(tourId, suite) {
  const image = document.querySelector(`[data-conquete-selection="${tourId}"] img.rpg-atlas-monument`);
  const carte = image?.closest('.rpg-atlas__viewport');
  if (!peutAnimer(carte ?? document.body)) { suite(); return; }
  if (approche) return;
  const voile = document.createElement('div');
  voile.className = 'rpg-approche';
  voile.setAttribute('aria-hidden', 'true');
  (document.fullscreenElement ?? document.body).append(voile);
  approche = voile;
  const r = image?.getBoundingClientRect();
  const visible = r && r.width > 0 && r.left < window.innerWidth && r.right > 0 && r.top < window.innerHeight && r.bottom > 0;
  const duree = dureeAnimation(visible ? 820 : 260), fill = 'forwards';
  voile.animate([{ opacity: 0 }, { opacity: 0, offset: visible ? .5 : 0 }, { opacity: 1 }], { duration: duree, fill });
  let plongee = null;
  if (visible) {
    const cadre = carte.getBoundingClientRect();
    const { x, y, echelle } = cadreApproche(r, window.innerWidth, window.innerHeight);
    carte.style.transformOrigin = `${r.left + r.width / 2 - cadre.left}px ${r.top + r.height * .78 - cadre.top}px`;
    carte.style.zIndex = '60';
    plongee = carte.animate([{ transform: 'none' }, { transform: `translate(${x}px, ${y}px) scale(${echelle})` }], { duration: duree, easing: 'cubic-bezier(.6, 0, .6, .7)', fill });
  }
  // Des minuteurs, pas `onfinish` : un onglet caché ne doit pas retenir la tour.
  window.setTimeout(() => {
    suite();
    plongee?.cancel();
    if (carte) { carte.style.transformOrigin = ''; carte.style.zIndex = ''; }
    voile.style.pointerEvents = 'none'; // la tour est là : elle répond déjà
    voile.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dureeAnimation(380), easing: 'ease-out', fill });
    window.setTimeout(() => { voile.remove(); if (approche === voile) approche = null; }, dureeAnimation(380));
  }, duree);
}

/** La vignette touchée dans le catalogue, si elle est encore à l'écran. */
function vignetteDe(carteId) {
  const vignette = document.querySelector(`.rpg-card-catalogue__card[data-card-id="${carteId}"] .rpg-hover-card-preview__empile`);
  const r = vignette?.getBoundingClientRect();
  return r && r.width > 0 && r.bottom > 0 && r.top < window.innerHeight ? { vignette, r } : null;
}

/** La fiche d'une carte prise en main : elle quitte sa place dans l'album, puis
 * s'incline sous le doigt ou le curseur, et sa lumière suit selon la rareté.
 * Rend la fonction qui repose tout. */
export function prendreEnMain(fiche, carteId, rarete) {
  const carte = fiche?.querySelector('.rpg-hover-card-preview__empile');
  if (!carte || rpgAnimationsReduites()) return undefined;
  const origine = peutAnimer(carte) ? vignetteDe(carteId) : null;
  if (origine) {
    fiche.classList.add('is-envol');
    const but = carte.getBoundingClientRect(), { r, vignette } = origine;
    vignette.style.visibility = 'hidden';
    const dx = r.left + r.width / 2 - but.left - but.width / 2, dy = r.top + r.height / 2 - but.top - but.height / 2;
    carte.animate([
      { transform: `perspective(1100px) translate(${dx}px, ${dy}px) scale(${r.width / but.width})` },
      { transform: `perspective(1100px) translate(${dx * .28}px, ${dy * .28 - 18}px) scale(${.45 + .55 * r.width / but.width}) rotateY(${dx < 0 ? -26 : 26}deg) rotateZ(${dx < 0 ? -3 : 3}deg)`, offset: .55 },
      { transform: 'perspective(1100px) scale(1)' },
    ], { duration: dureeAnimation(460), easing: 'cubic-bezier(.25, .7, .25, 1)' });
  }
  const reflet = document.createElement('span');
  reflet.className = 'rpg-reflet';
  reflet.dataset.rarete = rarete;
  reflet.setAttribute('aria-hidden', 'true');
  (carte.querySelector('.rpg-hover-card-preview__face') ?? carte).append(reflet);
  carte.classList.add('is-en-main');
  let depart = null, glisse = false;
  const incliner = (event) => {
    const r = fiche.querySelector('.rpg-hover-card-preview').getBoundingClientRect();
    const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    const demi = carte.offsetWidth / 2, demiH = carte.offsetHeight / 2;
    const px = Math.max(-1, Math.min(1, (event.clientX - c.x) / demi)), py = Math.max(-1, Math.min(1, (event.clientY - c.y) / demiH));
    carte.style.setProperty('--px', px.toFixed(3));
    carte.style.setProperty('--py', py.toFixed(3));
    carte.classList.add('is-inclinee');
    if (depart && Math.hypot(event.clientX - depart.x, event.clientY - depart.y) > 8) glisse = true;
  };
  const poser = () => {
    depart = null;
    carte.classList.remove('is-inclinee');
    carte.style.removeProperty('--px');
    carte.style.removeProperty('--py');
  };
  const saisir = (event) => { depart = { x: event.clientX, y: event.clientY }; glisse = false; incliner(event); };
  const relacher = (event) => { depart = null; if (event.pointerType !== 'mouse') poser(); };
  // Incliner n'est pas fermer : le clic qui suit un glissement est avalé.
  const avaler = (event) => { if (glisse) { event.stopPropagation(); event.preventDefault(); glisse = false; } };
  const ecoutes = [['pointermove', incliner], ['pointerdown', saisir], ['pointerup', relacher], ['pointerleave', poser], ['pointercancel', poser], ['click', avaler, true]];
  ecoutes.forEach((e) => carte.addEventListener(...e));
  return () => {
    ecoutes.forEach((e) => carte.removeEventListener(...e));
    poser();
    reflet.remove();
    carte.classList.remove('is-en-main');
    fiche.classList.remove('is-envol');
    if (origine) origine.vignette.style.visibility = '';
  };
}
