import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { RAYONS } from '../src/games/rpgBoosters.js';

// Cascade du menu réel, pour tester aussi les surcharges desktop/tactiles.
const sourcePage = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const importsCss = [...sourcePage.matchAll(/import '\.\/(.*\.css)'/g)].map(([, fichier]) => `import '/src/games/${fichier}';`).join('\n');

test('Souk PC/tablette/mobile : un seul booster, deux flèches, boucle et achats du rayon sélectionné', { timeout: 180000 }, async () => {
  const serveur = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{
    name: 'souk-carrousel-fixture', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url?.endsWith('/__souk-carrousel__')) return next();
        try {
          const html = await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#101820}</style></head><body><div class="rpg-battle"><section class="rpg-interface--modern"><div id="root"></div></section></div><script type="module">
            import React from 'react'; import {createRoot} from 'react-dom/client';
            import Souk from '/src/games/RpgSouk.jsx';
            import {RPG_STORY_TOURS} from '/src/games/rpgStoryTours.js';
            import '/src/styles.css'; import '/src/typography.css'; import '/src/theme.css';
            ${importsCss}
            window.achats=[]; window.coffrets=[];
            createRoot(document.getElementById('root')).render(React.createElement(Souk, {
              credits:100000, offreLancementActive:false, collection:[],
              progression:{etagesVaincus:RPG_STORY_TOURS.flatMap(t=>t.etages.map(e=>e.id))},
              onOuvrirBooster:id=>window.achats.push(id), onOuvrirCoffret:id=>window.coffrets.push(id)
            }));
          </script></body></html>`);
          res.setHeader('content-type', 'text/html'); res.end(html);
        } catch (error) { next(error); }
      });
    },
  }] });
  let browser;
  try {
    await serveur.listen();
    browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
    for (const [width, height] of [[1440, 1000], [820, 1100], [390, 844], [320, 568], [844, 390]]) {
      const page = await browser.newPage();
      try {
        const erreurs = []; page.on('pageerror', e => erreurs.push(e.message));
        await page.setViewport({ width, height, isMobile: width < 900, hasTouch: width < 900 });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        await page.goto(`http://localhost:${serveur.httpServer.address().port}/Let-s-Play/__souk-carrousel__`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('.rpg-souk__rayons-carrousel');
        const visible = () => page.$$eval('.rpg-souk__rayon', els => els.filter(el => el.getBoundingClientRect().width > 0).map(el => el.dataset.soukRayon));
        const verifier = async id => {
          assert.deepEqual(await visible(), [id], `${width} : exactement un booster visible`);
          assert.equal(await page.$$eval('.rpg-souk__rayon[hidden]', els => els.every(el => getComputedStyle(el).display === 'none')), true);
        };
        await verifier(RAYONS[0].id);
        for (const sens of ['précédent', 'suivant']) {
          const btn = await page.$(`[aria-label="Booster ${sens}"]`);
          const rect = await btn.boundingBox();
          assert.ok(rect.width >= 44 && rect.height >= 44, `${width} : flèche ${sens} visible et tactile`);
          assert.ok(rect.x >= 0 && rect.x + rect.width <= width, `${width} : flèche dans l'écran`);
        }
        await page.click('[aria-label="Booster précédent"]');
        await verifier(RAYONS.at(-1).id);
        await page.click('[aria-label="Booster suivant"]');
        await verifier(RAYONS[0].id);
        for (let i = 1; i < RAYONS.length; i++) {
          await page.click('[aria-label="Booster suivant"]');
          await verifier(RAYONS[i].id);
          assert.deepEqual(await page.evaluate(() => window.achats), [], 'parcourir les boosters ne débite rien');
        }
        await page.click('[aria-label="Booster suivant"]');
        await verifier(RAYONS[0].id);
        // Entrée sur la flèche : navigation clavier native sans clic sur un paquet.
        await page.focus('[aria-label="Booster suivant"]'); await page.keyboard.press('Enter');
        await verifier(RAYONS[1].id);
        assert.equal(await page.$eval('.rpg-souk__rayon:not([hidden]) .rpg-souk__paquet', el => el.disabled), false);
        await page.click('.rpg-souk__rayon:not([hidden]) .rpg-souk__paquet-prix');
        assert.deepEqual(await page.evaluate(() => window.achats), [RAYONS[1].id]);
        const coffret = await page.$('.rpg-souk__rayon:not([hidden]) [data-souk-coffret]');
        assert.ok(coffret); await coffret.click();
        assert.deepEqual(await page.evaluate(() => window.coffrets), [RAYONS[1].id]);
        assert.equal(await page.$eval('.rpg-souk__rayons-carrousel', el => el.scrollWidth > el.clientWidth + 1), false, 'aucun débordement du carrousel');
        assert.deepEqual(erreurs, []);
      } finally { await page.close(); }
    }
  } finally { await browser?.close(); await serveur.close(); }
});
