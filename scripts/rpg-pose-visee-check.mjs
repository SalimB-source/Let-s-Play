/**
 * La carte jouée atterrit exactement là où elle sera posée.
 * node scripts/rpg-pose-visee-check.mjs [--ecran pc|telephone] [--cote joueur|sorcier] [--nature melee|distance|structure|site] [--film dossier]
 *
 * Vrai duel dans Chromium, sur ordinateur et téléphone couché : mêlée,
 * distance, structure et site, pour les deux camps. On compare la boîte de la
 * dernière image du vol à celle de la carte une fois posée. `--film` ralentit
 * la page et enregistre les images de chaque pose.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const option = (nom) => (process.argv.includes(nom) ? process.argv[process.argv.indexOf(nom) + 1] : null);
const film = option('--film');
const seulEcran = option('--ecran');
const seulCote = option('--cote');
const seuleNature = option('--nature');
const RALENTI = film ? 8 : 1;
const CARTES = { melee: 'gardienne-des-portes-de-sable', distance: 'archere-des-remparts-d-ocre', structure: 'echoppe-des-dinars', site: 'temple-des-dunes-sans-fin' };

const entree = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '/src/games/RpgDuelPage.jsx';
import { rpgNouveauDuel, rpgJouerCreature } from '/src/games/rpgDuel.js';
const params = new URLSearchParams(location.search);
const cote = params.get('cote'), carteId = params.get('carte');
const d = rpgNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, modeMana: 'essai', rng: () => .99 });
Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, essaiDeckId: 'essai-mana-sable', mulliganFait: { joueur: true, sorcier: true } });
for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
for (const camp of ['joueur', 'sorcier']) for (const id of ['chien-du-guet', 'traqueur-des-dunes-muettes', 'ashigaru-des-braises']) {
  d.tour = camp; d[camp].invocationNormaleJouee = false; d[camp].main.push(id);
  const r = rpgJouerCreature(d, camp, id, null, {}); if (!r.ok) throw Error(JSON.stringify(r));
}
for (const camp of ['joueur', 'sorcier']) { d[camp].invocationNormaleJouee = false; d[camp].main = ['chien-du-guet', 'chien-du-guet', carteId, 'chien-du-guet']; }
d.tour = cote;
if (cote === 'sorcier') { d.annonce = { cote, carteId, cibleId: null }; d.fenetreReponse = true; }
window.__DUEL__ = d;
createRoot(document.getElementById('root')).render(React.createElement(RpgDuelPage, { rng: () => .99 }));
`;
const serveur = await createServer({ logLevel: 'error', base: '/', server: { host: '127.0.0.1', port: 0 }, plugins: [{
  name: 'pose-visee', enforce: 'pre',
  resolveId(id) { if (id === '/__pose-entree.jsx') return '\0pose-entree.jsx'; },
  load(id) { if (id === '\0pose-entree.jsx') return entree; },
  transform(code, id) {
    if (!id.endsWith('RpgDuelPage.jsx')) return null;
    return code.replace("useState(() => (pvp ? 'partie' : 'jouer'))", "useState(() => 'partie')")
      .replace('const duelRef = useRef(null);', 'const duelRef = useRef(window.__DUEL__);');
  },
  configureServer(vite) { vite.middlewares.use(async (req, res, next) => {
    if (!req.url?.startsWith('/__pose')) return next();
    if (req.url.startsWith('/__pose-entree')) return next();
    res.setHeader('Content-Type', 'text/html');
    res.end(await vite.transformIndexHtml(req.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="/__pose-entree.jsx"></script></body></html>'));
  }); },
}] });
await serveur.listen();
const port = serveur.httpServer.address().port;
const navigateur = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
const boite = (selecteur) => {
  const el = document.querySelector(selecteur); if (!el) return null;
  const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width, h: r.height };
};
try {
  for (const [ecran, width, height, tactile] of [['pc', 1440, 900, false], ['telephone', 844, 390, true]]) {
    if (seulEcran && seulEcran !== ecran) continue;
    const contexte = await navigateur.newContext({ viewport: { width, height }, isMobile: tactile, hasTouch: tactile, reducedMotion: 'no-preference' });
    for (const cote of ['joueur', 'sorcier']) for (const [nature, carte] of Object.entries(CARTES)) {
      if ((seulCote && seulCote !== cote) || (seuleNature && seuleNature !== nature)) continue;
      const nom = `${ecran}-${cote}-${nature}`;
      const page = await contexte.newPage(); const erreurs = []; page.setDefaultTimeout(20000);
      page.on('pageerror', (e) => erreurs.push(e.message));
      if (film) await page.addInitScript((n) => { const st = window.setTimeout; window.setTimeout = (f, d, ...a) => st(f, window.__LENT__ ? (d || 0) * n : d, ...a); }, RALENTI);
      await page.goto(`http://127.0.0.1:${port}/__pose?cote=${cote}&carte=${carte}`);
      await page.waitForSelector('.card-row--equipe [data-entity-id]', { timeout: 60000 });
      await page.waitForTimeout(film ? 2600 : 1800);
      assert.equal(await page.locator('.rpg-annonce-sort').count(), 0, `${nom} : aucune carte montrée en grand`);
      if (cote === 'sorcier') assert.equal(await page.locator('[data-pose-visee].is-annonce').count(), 1, `${nom} : la case annoncée est visible`);
      let n = 0;
      const image = () => film && page.screenshot({ path: `${film}/${nom}-${String(n++).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 88 });
      if (film) {
        mkdirSync(film, { recursive: true });
        await image();
        const cdp = await contexte.newCDPSession(page); await cdp.send('Animation.enable'); await cdp.send('Animation.setPlaybackRate', { playbackRate: 1 / RALENTI });
        await page.evaluate(() => { window.__LENT__ = true; });
      }
      // Posé avant le geste : une machine lente ne doit pas manquer le vol.
      const mesureDuVol = film ? null : page.evaluate((code) => new Promise((fini) => {
        const mesure = (0, eval)(`(${code})`);
        const guetter = () => {
          const el = document.querySelector('.rpg-card-flight.is-flying');
          const vol = el?.getAnimations().find((x) => x.animationName === 'rpg-card-flight-to-table');
          if (!vol) { requestAnimationFrame(guetter); return; }
          const instant = vol.currentTime; vol.pause(); vol.currentTime = 679.99;
          const resultat = { fin: mesure('.rpg-card-flight'), repere: mesure('[data-pose-visee]') };
          vol.currentTime = instant; vol.play(); fini(resultat);
        };
        guetter();
      }), boite.toString());
      if (cote === 'joueur') await page.evaluate((id) => document.querySelector(`.rpg-hand__card[data-card-id="${id}"]`).click(), carte);
      else await page.evaluate(() => document.querySelector('.rpg-annonce-sort__pass').click());
      if (film) { const fin = Date.now() + 1500 * RALENTI; while (Date.now() < fin) await image(); await page.close(); continue; }
      const vol = await Promise.race([mesureDuVol, page.waitForTimeout(12000).then(() => null)]);
      assert.ok(vol, `${nom} : la carte vole vraiment`);
      await page.waitForSelector('.rpg-card-flight', { state: 'detached' });
      const camp = cote === 'joueur' ? 'equipe' : 'ennemi';
      const selecteur = nature === 'structure' || nature === 'site'
        ? `.rpg-sites-lateraux--${cote === 'joueur' ? 'joueur' : 'ennemi'} [data-card-id="${carte}"]` : `.card-row--${camp} [data-card-id="${carte}"]`;
      // L'arrivée soulève puis repose la carte : mesurer une fois au repos.
      await page.waitForSelector(selecteur);
      await page.waitForTimeout(600);
      await page.waitForFunction(() => !document.querySelector('.rpg-mythic-impact'));
      const pose = await page.evaluate(boite, selecteur);
      assert.ok(pose, `${nom} : carte posée`);
      const ecart = Math.hypot(vol.fin.x - pose.x, vol.fin.y - pose.y);
      console.log(nom.padEnd(28), `écart ${ecart.toFixed(1)} px`, `vol ${vol.fin.w.toFixed(0)}×${vol.fin.h.toFixed(0)}`, `carte ${pose.w.toFixed(0)}×${pose.h.toFixed(0)}`);
      assert.ok(ecart < 3, `${nom} : la carte atterrit sur sa case (${ecart.toFixed(1)} px)`);
      assert.equal(await page.locator('[data-pose-visee].is-vol').count(), 0, `${nom} : le repère s’éteint à la pose`);
      assert.deepEqual(erreurs, []);
      await page.close();
    }
    await contexte.close();
  }
} finally { await navigateur.close(); await serveur.close(); }
