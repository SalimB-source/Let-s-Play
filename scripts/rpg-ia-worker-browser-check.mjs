import assert from 'node:assert/strict';
import path from 'node:path';
import { readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import serverlessChromium, { inflate } from '@sparticuz/chromium';

// Un vrai module Worker dans Chromium tactile, sans dépendre de la connexion
// au profil, d'assets externes ou d'une partie sauvegardée personnelle.
const server = await createServer({ logLevel: 'error', server: { host: '0.0.0.0', port: 0, allowedHosts: true }, plugins: [{
  name: 'ia-worker-test-page',
  resolveId(id) { if (id === 'virtual:ia-react-harness') return '\0virtual:ia-react-harness'; },
  load(id) { if (id === '\0virtual:ia-react-harness') return `import React from 'react'; import { createRoot } from 'react-dom/client'; export { React, createRoot };`; },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (!req.url?.includes('__ia-worker-test')) return next();
      res.setHeader('Content-Type', 'text/html'); res.end(await vite.transformIndexHtml(req.url, '<!doctype html><title>Test IA hors interface</title><body><div id="root"></div></body>'));
    });
  },
}] });
const productionWorker = process.argv.includes('--production-worker')
  ? (await readdir(new URL('../dist/assets/', import.meta.url))).find(n => /^rpgIA\.worker-.*\.js$/.test(n)) : null;
if (process.argv.includes('--production-worker')) assert.ok(productionWorker, 'exécuter npm run build avant le contrôle de production');
let browser;
try {
  await server.listen();
  const env = { ...process.env };
  let executablePath = process.env.RPG_TEST_CHROMIUM;
  if (!executablePath && process.platform === 'linux') {
    executablePath = await serverlessChromium.executablePath();
    const require = createRequire(import.meta.url);
    const archive = path.resolve(path.dirname(require.resolve('@sparticuz/chromium')), '../bin/al2023.tar.br');
    const lib = path.join(await inflate(archive), 'lib');
    env.LD_LIBRARY_PATH = [lib, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  }
  browser = await chromium.launch({ executablePath, env, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const erreurs = []; page.on('pageerror', err => erreurs.push(err.message));
  let workers = 0; page.on('worker', () => { workers++; });
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const base = server.config.base;
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}${base}__ia-worker-test`);
  const resultats = await page.evaluate(async ({ base, productionWorker }) => {
    const { creerClientIAWorker, rpgInstantaneIA } = await import(`${base}src/games/rpgIAWorkerClient.js`);
    const { calculerDecisionIA } = await import(`${base}src/games/rpgIAWorkerTasks.js`);
    const { rpgNouveauDuel, rpgJouerCreature } = await import(`${base}src/games/rpgDuel.js`);
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await import(`${base}src/games/rpgMobaLocal.js`);
    const partie = moba => {
      const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: !moba, pvp: true,
        joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
      Object.assign(d, { tour: 'sorcier', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
      d.sorcier.ia = { niveau: 'veilleur', style: 'equilibre' };
      for (const [side, carteId] of [['sorcier', 'vampire-des-braises'], ['joueur', 'chien-du-guet']]) {
        d.tour = side; d[side].main.push(carteId);
        const res = moba ? rpgMobaJouerCreature(d, side, carteId, 'left', 0) : rpgJouerCreature(d, side, carteId, null, { emplacement: 0 });
        if (!res.ok) throw Error(JSON.stringify(res));
        Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 });
      }
      d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet', 'scribe-des-feuillets'];
      return d;
    };
    let secours = 0;
    const client = creerClientIAWorker({ ...(productionWorker ? { creerWorker: () => new Worker(`${base}dist/assets/${productionWorker}`, { type: 'module' }) } : {}), secours() { secours++; throw Error('Un vrai worker doit répondre'); } });
    const controles = [];
    try {
      for (const type of ['classique-annonce', 'classique-activation', 'moba-tour', 'moba-reponse']) {
        const d = partie(type.startsWith('moba'));
        const instantane = rpgInstantaneIA(d);
        let frames = 0; let termine = false;
        const animer = () => { if (!termine) { frames++; requestAnimationFrame(animer); } };
        requestAnimationFrame(animer);
        let valeur;
        try { valeur = await client.calculer(type, instantane, { graine: 42 }); } finally { termine = true; }
        const synchrone = calculerDecisionIA({ type, instantane, graine: 42 });
        controles.push({ type, identique: JSON.stringify(valeur) === JSON.stringify(synchrone), intact: rpgInstantaneIA(d) === instantane, frames });
      }
      const d = partie(false); const controle = new AbortController();
      const interrompu = client.calculer('classique-annonce', rpgInstantaneIA(d), { signal: controle.signal }); controle.abort();
      let annule = false; try { await interrompu; } catch (e) { annule = e.name === 'AbortError'; }
      const reprise = await client.calculer('classique-annonce', rpgInstantaneIA(d), { graine: 42 });
      const sansWorker = creerClientIAWorker({ creerWorker() { throw Error('Worker non disponible'); } });
      let repli;
      try { repli = await sansWorker.calculer('classique-annonce', rpgInstantaneIA(d), { graine: 42 }); } finally { sansWorker.detruire(); }
      return { controles, secours, annule, reprise: Boolean(reprise.annonce), repliIdentique: JSON.stringify(repli) === JSON.stringify(reprise) };
    } finally { client.detruire(); }
  }, { base, productionWorker });
  for (const ligne of resultats.controles) { assert.ok(ligne.identique, ligne.type); assert.ok(ligne.intact, ligne.type); }
  assert.ok(resultats.controles.some(ligne => ligne.frames > 0), 'le fil de rendu continue pendant les décisions');
  assert.equal(resultats.secours, 0); assert.ok(resultats.annule && resultats.reprise && resultats.repliIdentique);
  assert.ok(workers >= 2, 'worker réel, puis nouveau worker après annulation');
  // Vérification du branchement React réel : le sorcier annonce une créature
  // après le mulligan, au lieu de rester bloqué sur « L'IA réfléchit ».
  await page.evaluate(async base => {
    const { React, createRoot } = await import(`${base}@id/__x00__virtual:ia-react-harness`);
    const { default: Board } = await import(`${base}src/games/RpgMobaBoard.jsx`);
    const { rpgMobaNouveauDuel } = await import(`${base}src/games/rpgMobaLocal.js`);
    const d = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: true,
      joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
    Object.assign(d, { tour: 'sorcier', phase: 'principale', numeroTour: 1, premierTour: true, manaEssaiDemarre: false,
      mulliganFait: { joueur: false, sorcier: false }, mainDepart: { joueur: 1, sorcier: 1 } });
    for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
    d.sorcier.ia = { niveau: 'normale', style: 'equilibre' }; d.sorcier.main = ['chien-du-guet']; d.joueur.main = ['chien-du-guet'];
    window.__IA_BOARD_DUEL__ = d;
    window.__IA_BOARD_ROOT__ = createRoot(document.getElementById('root'));
    window.__IA_BOARD_ROOT__.render(React.createElement(Board, { initialiser: () => d, onQuitter() {} }));
  }, base);
  await page.locator('.moba__mulligan .moba__primary').click();
  try {
    await page.waitForFunction(() => Boolean(window.__IA_BOARD_DUEL__.mobaCreatureEnAttente || window.__IA_BOARD_DUEL__.sorcier.creatures.length), null, { timeout: 15000 });
  } catch (err) { console.log(await page.evaluate(() => ({ texte: document.body.innerText.slice(-1500), phase: window.__IA_BOARD_DUEL__?.phase, mulligan: window.__IA_BOARD_DUEL__?.mulliganFait }))); console.log(erreurs); throw err; }
  await page.evaluate(() => { window.__IA_BOARD_ROOT__.unmount(); delete window.__IA_BOARD_ROOT__; delete window.__IA_BOARD_DUEL__; });
  assert.deepEqual(erreurs, []);
  console.log(`Chromium mobile, CPU ralenti ×4 (${productionWorker ? 'worker compilé' : 'worker source'}) :`, JSON.stringify(resultats));
} finally { await browser?.close(); await server.close(); }
