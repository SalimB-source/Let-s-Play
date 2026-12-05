/** Régression navigateur : tuer par un effet activé ne crée pas de piste de grille.
 * Exemple : LD_LIBRARY_PATH=/chemin/vers/lib node scripts/rpg-activation-layout-check.mjs
 */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';

const entree = '/__activation-layout-check.js', virtuel = '\0activation-layout-check';
const server = await createServer({ configFile: false, base: '/', logLevel: 'error', server: { host: '0.0.0.0', port: 0, allowedHosts: true }, plugins: [react(), {
  name: 'activation-layout-check',
  resolveId(id) { if (id === entree) return virtuel; },
  load(id) {
    if (id !== virtuel) return;
    return `import '/src/styles.css';
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import Page from '/src/games/RpgDuelPage.jsx';
      import { rpgJouerCreature, rpgNouveauDuel } from '/src/games/rpgDuel.js';
      const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
      Object.assign(d, { numeroTour: 8, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 1234, main: [], manaChoixEnAttente: null, deck: Array(23).fill('chien-du-guet'), cimetiere: side === 'joueur' ? ['chien-du-guet', 'viking-des-neiges'] : [] });
      function poser(side, id) {
        d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false;
        const r = rpgJouerCreature(d, side, id, null, { emplacement: 0 });
        if (!r.ok) throw Error(JSON.stringify(r));
        r.entite.malInvocation = false; r.entite.ready = true; return r.entite;
      }
      poser('joueur', 'vampire-des-braises'); poser('sorcier', 'chien-du-guet');
      d.tour = 'joueur'; d.joueur.main = ['chien-du-guet', 'viking-des-neiges']; d.sorcier.main = [];
      window.intentions = [];
      createRoot(document.getElementById('root')).render(React.createElement(Page, { pvp: { vue: d, seq: 1, onIntention: async i => { window.intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } }));`;
  },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (req.url !== '/__activation-layout-check') return next();
      try {
        res.setHeader('Content-Type', 'text/html');
        res.end(await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="${entree}"></script></body></html>`));
      } catch (error) { next(error); }
    });
  },
}] });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(), args: serverlessChromium.args.filter(arg => arg !== '--single-process'), headless: true });
  for (const [width, height, mobile] of [[320,740,true], [390,844,true], [768,1024,true], [844,390,true], [667,375,true], [1280,800,false]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage(); page.setDefaultTimeout(15000);
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__activation-layout-check`);
    await page.locator('.rpg-wizard-plate--joueur').waitFor();
    // Laisser passer les animations de pose et les mesures ResizeObserver.
    await page.waitForTimeout(1000);
    await page.evaluate(() => {
      window.samples = []; window.record = true;
      const mesurer = () => {
        const table = document.querySelector('.card-table');
        window.samples.push({
          rows: getComputedStyle(table).gridTemplateRows,
          rects: ['.rpg-hand-dock', '.rpg-wizard-plate--joueur', '.rpg-wizard-plate--ennemi'].map(s => {
            const r = document.querySelector(s).getBoundingClientRect(); return { x:r.x, y:r.y, w:r.width, h:r.height };
          }),
          effects: [...table.querySelectorAll(':scope > .rpg-roue-feu, :scope > .rpg-tempete-sable-zone')].map(el => ({ name: el.className, position: getComputedStyle(el).position })),
        });
      };
      window.layoutObserver = new MutationObserver(mesurer);
      window.layoutObserver.observe(document.querySelector('.card-table'), { childList: true });
      const sample = () => { mesurer(); if (window.record) requestAnimationFrame(sample); };
      window.sampleLayout = mesurer; sample();
    });
    // Les cartes flottent : cliquer leur centre réel plutôt qu'attendre qu'elles s'immobilisent.
    const cliquerCentre = async locator => {
      await locator.waitFor({ state: 'visible' });
      const r = await locator.boundingBox(); assert.ok(r);
      await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2);
    };
    await cliquerCentre(page.locator('.card-row--equipe [data-card-id="vampire-des-braises"]'));
    await cliquerCentre(page.getByRole('button', { name: 'Activer l’effet', exact: true }));
    await cliquerCentre(page.locator('.card-row--ennemi [data-card-id="chien-du-guet"]'));
    await page.waitForTimeout(1800);
    assert.equal(await page.locator('.card-row--ennemi [data-entity-id]').count(), 0, 'la capacité a bien tué la cible');
    const intentions = await page.evaluate(() => window.intentions);
    assert.equal(intentions.filter(i => i.type === 'activer' && i.capacite).length, 1);
    // Même contrat pour l'habillage de sable, dans les deux moitiés du plateau.
    for (const camp of ['joueur', 'sorcier']) {
      await page.evaluate(camp => {
        const el = document.createElement('div');
        el.className = `rpg-tempete-sable-zone rpg-tempete-sable-zone--${camp}`;
        document.querySelector('.card-table').append(el); window.storm = el; window.sampleLayout();
      }, camp);
      await page.waitForTimeout(100);
      await page.evaluate(() => window.storm.remove());
    }
    const samples = await page.evaluate(() => { window.record = false; window.layoutObserver.disconnect(); return window.samples; });
    assert.ok(samples.some(s => s.effects.some(e => e.name === 'rpg-roue-feu')), 'animation de feu réellement observée');
    assert.ok(samples.some(s => s.effects.some(e => e.name.includes('rpg-tempete-sable-zone'))));
    for (const sample of samples) {
      assert.equal(sample.rows, samples[0].rows, `${width}×${height} : pas de rangée implicite pendant les effets`);
      for (const effect of sample.effects) assert.equal(effect.position, 'absolute', `${effect.name} hors du flux`);
      sample.rects.forEach((r, i) => {
        for (const key of ['x', 'y', 'w', 'h']) assert.ok(Math.abs(r[key] - samples[0].rects[i][key]) < 1, `${width}×${height} : main et identités stables (${i}/${key})`);
      });
    }
    assert.deepEqual(errors, []);
    console.log(`${width}×${height} : élimination par activation, feu et sable hors flux, main et plaques stables (${samples.length} images).`);
    await context.close();
  }
} finally { await browser?.close(); await server.close(); }
