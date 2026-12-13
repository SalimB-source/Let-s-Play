import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import serverlessChromium, { inflate } from '@sparticuz/chromium';

const controleImpact = process.argv.includes('--impact');

// Monte les vrais plateaux et appelle leurs handlers de déclaration, pas un
// renderer isolé : la cible meurt avant le rendu React de la boule d'énergie.
const entree = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage, { RPG_RENDU_MOBA } from '/src/games/RpgDuelPage.jsx';
import RpgMobaBoard from '/src/games/RpgMobaBoard.jsx';
import { rpgNouveauDuel, rpgJouerCreature } from '/src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '/src/games/rpgMobaLocal.js';
const params = new URLSearchParams(location.search), moba = params.get('mode') === 'moba';
const side = params.get('side') || 'joueur', defense = side === 'joueur' ? 'sorcier' : 'joueur';
localStorage.setItem('letsplay_sablier_anim_reduite_v1', 'off');
const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], modeMana: 'essai', lignes: !moba, rng: () => .99 });
Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
function poser(cote, id) {
  d.tour = cote; d[cote].invocationNormaleJouee = false;
  if (moba) d.moba.creaturesJouees[cote] = false;
  d[cote].main.push(id);
  const r = moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0, {}) : rpgJouerCreature(d, cote, id, null, { emplacement: 0 });
  if (!r.ok) throw Error(JSON.stringify(r));
  return r.entite;
}
const archonte = poser(defense, 'archonte-du-sablier-noir'), attaquant = poser(side, 'chien-du-guet');
d.tour = side; attaquant.ready = true; attaquant.malInvocation = false;
const pv = Number(params.get('pv') || attaquant.pv); attaquant.pv = pv; attaquant.pvMax = pv; attaquant.def = pv;
d.flashCartes = []; d.combatAnimations = [];
window.__ORBE_DUEL__ = d; window.__ORBE_IDS__ = { source: archonte.id, cible: attaquant.id };
createRoot(document.getElementById('root')).render(moba
  ? React.createElement('div', { className: 'rpg-battle rpg-battle--moba is-immersive' }, React.createElement(RpgMobaBoard, { initialiser: () => d, rendu: RPG_RENDU_MOBA, sonActif: false }))
  : React.createElement(RpgDuelPage, { rng: () => .99 }));
`;
const serveur = await createServer({ logLevel: 'error', base: '/', server: { host: '0.0.0.0', port: 0, allowedHosts: true }, plugins: [{
  name: 'archonte-orbe-ui-test', enforce: 'pre',
  resolveId(id) { if (id === '/__orbe-entry.jsx') return '\0orbe-entry.jsx'; },
  load(id) { if (id === '\0orbe-entry.jsx') return entree; },
  transform(code, id) {
    if (id.endsWith('RpgDuelPage.jsx')) return code
      .replace("useState(() => (pvp ? 'partie' : 'jouer'))", "useState(() => 'partie')")
      .replace('const duelRef = useRef(null);', 'const duelRef = useRef(window.__ORBE_DUEL__);')
      .replace('  const lancerAttaque = ', `  window.__ORBE_DECLARER__ = () => lancerAttaque(window.__ORBE_IDS__.source, window.__ORBE_IDS__.cible);
  window.__ORBE_IA_DECLARER__ = () => declarerAttaqueSorcier();
  const lancerAttaque = `)
      .replace("rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', attaquantImpose)", "({ attaquantId: window.__ORBE_IDS__.cible, cibleId: window.__ORBE_IDS__.source })");
    if (id.endsWith('RpgMobaBoard.jsx')) return code
      .replace("useState(initialiser === nouveau ? 'choix' : 'mulligan')", "useState('tour')")
      .replace('  const declarer = ', `  window.__ORBE_DECLARER__ = () => declarer(window.__ORBE_IDS__.cible, window.__ORBE_IDS__.source);
  const declarer = `)
      // Seul le choix stratégique est fixé ; le vrai callback IA déclare
      // l'attaque et doit transmettre lui-même ses événements au rendu.
      .replace("await iaWorkerRef.current.calculer(etape === 'tour' ? 'moba-tour' : 'moba-reponse', instantane, { signal: controle.signal })", "({ attaque: { attaquantId: window.__ORBE_IDS__.cible, cibleId: window.__ORBE_IDS__.source } })");
    return null;
  },
  configureServer(vite) { vite.middlewares.use(async (req, res, next) => {
    if (!req.url?.startsWith('/__orbe-test')) return next();
    res.setHeader('Content-Type', 'text/html');
    res.end(await vite.transformIndexHtml(req.url, '<!doctype html><html><body style="margin:0"><div id="root"></div><script type="module" src="/__orbe-entry.jsx"></script></body></html>'));
  }); },
}] });
let browser;
try {
  await serveur.listen();
  const env = { ...process.env };
  let executablePath = process.env.RPG_TEST_CHROMIUM;
  if (!executablePath && process.platform === 'linux') {
    executablePath = await serverlessChromium.executablePath();
    const require = createRequire(import.meta.url);
    const archive = path.resolve(path.dirname(require.resolve('@sparticuz/chromium')), '../bin/al2023.tar.br');
    env.LD_LIBRARY_PATH = [path.join(await inflate(archive), 'lib'), env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  }
  browser = await chromium.launch({ executablePath, env, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const mode of ['duel', 'moba']) for (const side of ['joueur', 'sorcier']) for (const pv of (controleImpact ? [2, 8] : [2])) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
    const erreurs = []; page.on('pageerror', e => { erreurs.push(e.message); console.error(e); });
    await page.addInitScript(({ controleImpact }) => {
      const timing = window.__ORBE_TIMING__ = { depart: null, contact: null, fin: null, pv: [], mortAvantContact: false };
      window.addEventListener('animationend', e => {
        if (e.animationName === 'rpg-orbe-vol') timing.contact = performance.now();
      }, true);
      new MutationObserver(() => {
        const el = document.querySelector('[data-orbe-chaos]');
        const attente = document.querySelector('[data-orbe-cible-attente]');
        if (attente) {
          timing.depart ??= performance.now();
          timing.pv.push(attente.querySelector('.rpg-card__foot .rpg-card__pt:last-child .rpg-stat-value')?.textContent);
        } else if (timing.depart && !timing.fin) timing.fin = performance.now();
        if (timing.depart && !timing.contact && document.querySelector('.rpg-card-destruction-fx')) timing.mortAvantContact = true;
        if (!el || window.__ORBE_VISIBLE__) return;
        // Figer le vol après son départ : vérifier la visibilité CSS effective,
        // la géométrie et le contenu, sans course avec la durée du flash carte.
        for (const a of (controleImpact ? [] : el.getAnimations({ subtree: true }))) { a.pause(); const t = a.effect.getTiming(); a.currentTime = Number(t.delay) + Number(t.duration) / 2; }
        const boule = el.querySelector('.rpg-orbe-chaos__boule'), vol = boule.parentElement;
        const rect = boule.getBoundingClientRect();
        window.__ORBE_VISIBLE__ = { dx: parseFloat(el.style.getPropertyValue('--orbe-dx')), dy: parseFloat(el.style.getPropertyValue('--orbe-dy')), opacity: getComputedStyle(vol).opacity, display: getComputedStyle(el).display, width: rect.width, height: rect.height, x: rect.x, y: rect.y, count: document.querySelectorAll('[data-orbe-chaos]').length };
      }).observe(document, { subtree: true, childList: true });
    }, { controleImpact });
    await page.goto(`http://127.0.0.1:${serveur.httpServer.address().port}/__orbe-test?mode=${mode}&side=${side}&pv=${pv}`);
    await page.waitForFunction(() => window.__ORBE_DECLARER__ && document.querySelector('.rpg-card')).catch(async e => { console.error(await page.locator('body').innerText()); throw e; });
    if (side === 'joueur') await page.evaluate(() => window.__ORBE_DECLARER__());
    else if (mode === 'duel') await page.evaluate(() => window.__ORBE_IA_DECLARER__());
    await page.waitForFunction(() => window.__ORBE_VISIBLE__, null, { timeout: 15000 });
    const visible = await page.evaluate(() => window.__ORBE_VISIBLE__);
    assert.equal(visible.count, 1, `${mode} : un seul orbe`);
    assert.notEqual(visible.display, 'none'); if (!controleImpact) assert.ok(Number(visible.opacity) > 0, JSON.stringify(visible));
    assert.ok(visible.width > 10 && visible.height > 10); assert.ok(Math.hypot(visible.dx, visible.dy) > 20);
    assert.ok(visible.x >= 0 && visible.x < 1280 && visible.y >= 0 && visible.y < 900, JSON.stringify(visible));
    if (!controleImpact) assert.equal(await page.evaluate(() => [...window.__ORBE_DUEL__.joueur.creatures, ...window.__ORBE_DUEL__.sorcier.creatures].some(e => e.id === window.__ORBE_IDS__.cible)), false, 'attaquant bien éliminé');
    assert.deepEqual(erreurs, []);
    await page.waitForFunction(() => !document.querySelector('[data-orbe-chaos]'), null, { timeout: 15000 });
    if (controleImpact) {
      const timing = await page.evaluate(() => window.__ORBE_TIMING__);
      assert.ok(timing.depart && timing.contact && timing.fin, JSON.stringify(timing));
      assert.ok(timing.fin >= timing.contact, 'la cible attend le contact réel de la boule : ' + JSON.stringify(timing));
      assert.ok(timing.contact - timing.depart >= 1800, JSON.stringify(timing));
      assert.equal(timing.mortAvantContact, false, 'aucun adieu avant le contact');
      assert.ok(timing.pv.length && timing.pv.every(valeur => valeur === String(pv)), JSON.stringify(timing));
    }
    console.log(`${mode} / attaquant ${side} / ${pv} PV : ${controleImpact ? 'PV intacts et aucun adieu avant le contact CSS réel' : 'orbe visible via le vrai handler'}, puis nettoyage.`);
    await page.close();
  }
} finally { await browser?.close(); await serveur.close(); }
