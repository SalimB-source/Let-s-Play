/** Attaquer en tirant une créature vers sa cible, au doigt comme à la souris.
 * Un simple appui ne déclenche rien : le clic garde son rôle. Le geste ne
 * connaît pas les règles, la page lui donne les cibles et reçoit le résultat.
 */
import { densiteFluide, mesurerPendantEffet } from './rpgFluidite.js';
import { rpgAnimationsReduites } from './rpgAnimations.js';

const SEUIL = 10;
const AIMANT = 16;

/** La cible sous le point, ou la plus proche dans la marge de l'aimant. */
export function cibleSousPoint(cibles, x, y, marge = AIMANT) {
  let choisie = null;
  let meilleure = Infinity;
  for (const cible of cibles) {
    const r = cible.element.getBoundingClientRect();
    if (!r.width || x < r.left - marge || x > r.right + marge || y < r.top - marge || y > r.bottom + marge) continue;
    const distance = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2);
    if (distance < meilleure) { meilleure = distance; choisie = cible; }
  }
  return choisie;
}

const centre = (element) => {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** Le trait finit au bas de la cible : l'issue annoncée reste lisible. */
const pied = (element) => {
  const r = element.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * 0.72 };
};

/** Un halo de braise peint une seule fois, puis recopié le long du trait. */
function lueur(doc, taille, couleurs) {
  const toile = doc.createElement('canvas');
  toile.width = toile.height = taille;
  const ctx = toile.getContext('2d');
  const d = ctx.createRadialGradient(taille / 2, taille / 2, 0, taille / 2, taille / 2, taille / 2);
  couleurs.forEach(([arret, couleur]) => d.addColorStop(arret, couleur));
  ctx.fillStyle = d;
  ctx.fillRect(0, 0, taille, taille);
  return toile;
}

/** Le trait de braise, de la créature au doigt. Rend `{ viser, fermer }`. */
function ouvrirTrait(source, depart) {
  const doc = source.ownerDocument;
  const win = doc.defaultView;
  const toile = doc.createElement('canvas');
  const ctx = win.CanvasRenderingContext2D ? toile.getContext('2d') : null;
  if (!ctx) return { viser() {}, fermer() {} };
  toile.className = 'rpg-trait-attaque';
  toile.setAttribute('aria-hidden', 'true');
  const densite = densiteFluide(Math.min(1.5, win.devicePixelRatio || 1));
  toile.width = Math.round(win.innerWidth * densite);
  toile.height = Math.round(win.innerHeight * densite);
  (doc.fullscreenElement ?? doc.body).append(toile);
  mesurerPendantEffet();
  const halo = lueur(doc, 64, [[0, 'rgba(255,120,30,.34)'], [0.45, 'rgba(220,60,10,.13)'], [1, 'rgba(120,20,0,0)']]);
  const coeur = lueur(doc, 32, [[0, 'rgba(255,250,232,1)'], [0.3, 'rgba(255,205,120,.85)'], [0.65, 'rgba(255,110,25,.3)'], [1, 'rgba(200,40,0,0)']]);
  const reduit = rpgAnimationsReduites();
  let bout = depart;
  let cible = null;
  let trame = 0;
  let avant = win.performance.now();
  let braises = [];
  const peindre = (maintenant) => {
    const dt = Math.min(50, maintenant - avant);
    avant = maintenant;
    const a = source.isConnected ? centre(source) : depart;
    const b = cible?.isConnected ? pied(cible) : bout;
    const longueur = Math.hypot(b.x - a.x, b.y - a.y);
    ctx.setTransform(densite, 0, 0, densite, 0, 0);
    ctx.clearRect(0, 0, win.innerWidth, win.innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    // La courbe se cambre un peu sur le côté, comme une lame qu'on lance.
    const c = { x: (a.x + b.x) / 2 - (b.y - a.y) * 0.12, y: (a.y + b.y) / 2 + (b.x - a.x) * 0.12 };
    const point = (t) => ({ x: (1 - t) ** 2 * a.x + 2 * t * (1 - t) * c.x + t * t * b.x,
      y: (1 - t) ** 2 * a.y + 2 * t * (1 - t) * c.y + t * t * b.y });
    const temps = reduit ? 0 : maintenant / 1000;
    const pas = Math.max(2, Math.ceil(longueur / 5));
    for (let i = 0; i <= pas; i += 1) {
      const t = i / pas;
      const p = point(t);
      // Matière irrégulière : la braise respire et ne suit jamais un trait net.
      const grain = Math.sin(i * 1.7 + temps * 9) * 0.5 + Math.sin(i * 0.61 - temps * 13) * 0.5;
      const ecart = grain * 1.6 * Math.sin(Math.PI * t);
      const force = 0.25 + 0.75 * t;
      if (i % 3 === 0) {
        const h = 26 + 26 * force + grain * 5;
        ctx.globalAlpha = force * 0.8;
        ctx.drawImage(halo, p.x - h / 2, p.y - h / 2, h, h);
      }
      const k = (4 + 7 * force) * (1 + grain * 0.22);
      ctx.globalAlpha = force * (0.72 + grain * 0.2);
      ctx.drawImage(coeur, p.x + ecart - k / 2, p.y + ecart - k / 2, k, k);
    }
    const tete = cible ? 46 : 30;
    ctx.globalAlpha = 1;
    ctx.drawImage(halo, b.x - tete, b.y - tete, tete * 2, tete * 2);
    ctx.drawImage(coeur, b.x - tete / 3, b.y - tete / 3, tete / 1.5, tete / 1.5);
    if (!reduit) {
      if (longueur > 20 && braises.length < 46) {
        for (let i = 0; i < 2; i += 1) {
          const p = point(0.15 + Math.random() * 0.85);
          braises.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 34, vy: -14 - Math.random() * 36, vie: 1, duree: 380 + Math.random() * 520, taille: 2 + Math.random() * 4 });
        }
      }
      braises = braises.filter((e) => e.vie > 0);
      for (const e of braises) {
        e.vie -= dt / e.duree;
        e.x += e.vx * dt / 1000;
        e.y += e.vy * dt / 1000;
        ctx.globalAlpha = Math.max(0, e.vie);
        ctx.drawImage(coeur, e.x - e.taille / 2, e.y - e.taille / 2, e.taille, e.taille);
      }
      trame = win.requestAnimationFrame(peindre);
    }
  };
  peindre(avant);
  return {
    viser(point, element) { bout = point; cible = element; if (reduit) peindre(win.performance.now()); },
    fermer() { win.cancelAnimationFrame(trame); toile.remove(); },
  };
}

/**
 * @param {PointerEvent} event le `pointerdown` reçu
 * @param {object} options
 * @param {Element} options.source la créature tirée
 * @param {() => {id: string, element: Element}[]} options.cibles relues à chaque mouvement
 * @param {() => boolean} options.onDebut `false` renonce au geste
 * @param {(id: string) => void} options.onFrappe la cible où la créature est lâchée
 * @param {(id: string | null) => void} [options.onViser] la cible sous le geste, ou `null` quand il la quitte
 * @param {(point: {x: number, y: number}) => void} options.onAbandon geste lâché dans le vide ou interrompu
 * @returns {null | (() => void)} annule le geste
 */
export function demarrerGlisserAttaque(event, { source, cibles, onDebut, onViser, onFrappe, onAbandon }) {
  if (event.isPrimary === false || event.button > 0) return null;
  const doc = source.ownerDocument;
  const win = doc.defaultView;
  const { pointerId, clientX: x, clientY: y } = event;
  let actif = false;
  let fini = false;
  let trait = null;
  let visee = null;
  const avaler = (e) => { e.preventDefault(); e.stopPropagation(); doc.removeEventListener('click', avaler, true); };
  const viser = (cible) => {
    if (visee?.element === cible?.element) return;
    visee?.element.removeAttribute('data-visee-attaque');
    visee = cible;
    visee?.element.setAttribute('data-visee-attaque', '');
    onViser?.(visee?.id ?? null);
  };
  const nettoyer = () => {
    if (fini) return false;
    fini = true;
    win.removeEventListener('pointermove', bouger);
    win.removeEventListener('pointerup', lever);
    win.removeEventListener('pointercancel', interrompre);
    win.removeEventListener('blur', interrompre);
    win.removeEventListener('keydown', echapper, true);
    doc.removeEventListener('visibilitychange', cacher);
    trait?.fermer();
    viser(null);
    if (actif) {
      // Le clic né de la levée ne doit pas rejouer la carte.
      doc.addEventListener('click', avaler, true);
      win.setTimeout(() => doc.removeEventListener('click', avaler, true), 350);
    }
    return actif;
  };
  const bouger = (e) => {
    if (e.pointerId !== pointerId) return;
    if (!actif) {
      if (Math.hypot(e.clientX - x, e.clientY - y) < SEUIL) return;
      if (!onDebut()) { nettoyer(); return; }
      actif = true;
      // Les cartes traversées ne doivent pas ouvrir leur aperçu de survol.
      try { source.setPointerCapture?.(pointerId); } catch { /* pointeur déjà relâché */ }
      trait = ouvrirTrait(source, { x, y });
    }
    if (e.cancelable) e.preventDefault();
    viser(cibleSousPoint(cibles(), e.clientX, e.clientY));
    trait.viser({ x: e.clientX, y: e.clientY }, visee?.element ?? null);
  };
  const lever = (e) => {
    if (e.pointerId !== pointerId) return;
    const cible = actif ? cibleSousPoint(cibles(), e.clientX, e.clientY) : null;
    if (!nettoyer()) return;
    if (cible) onFrappe(cible.id);
    else onAbandon({ x: e.clientX, y: e.clientY });
  };
  const interrompre = (e) => {
    if (e?.pointerId != null && e.pointerId !== pointerId) return;
    if (nettoyer()) onAbandon(null);
  };
  const echapper = (e) => { if (e.key === 'Escape' && actif) { e.stopPropagation(); interrompre(); } };
  const cacher = () => { if (doc.hidden) interrompre(); };
  win.addEventListener('pointermove', bouger, { passive: false });
  win.addEventListener('pointerup', lever);
  win.addEventListener('pointercancel', interrompre);
  win.addEventListener('blur', interrompre);
  win.addEventListener('keydown', echapper, true);
  doc.addEventListener('visibilitychange', cacher);
  return () => interrompre();
}
