import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// La vraie page et ses styles : le choix ne dépend ni d’une flèche ni d’un survol.
test('choix de carte Conquête : destinations, images et navigation PC/mobile', { timeout: 180000 }, async () => {
  const serveur = await createServer({
    server: { host: '0.0.0.0', port: 0 }, logLevel: 'silent',
    plugins: [{ name: 'choix-carte-test', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url?.endsWith('/__choix-carte-test__')) return next();
        try {
          const page = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#101820}</style></head><body><div id="root"></div><script type="module">
            import React from 'react'; import { createRoot } from 'react-dom/client';
            import Page from '/src/games/RpgDuelPage.jsx';
            import { progressionHistoireVide, marquerEtageVaincu, sauverProgressionHistoire } from '/src/games/rpgStory.js';
            import { RPG_STORY_TOURS } from '/src/games/rpgStoryTours.js';
            localStorage.clear();
            sauverProgressionHistoire(RPG_STORY_TOURS.flatMap(t => t.etages).reduce((p, e) => marquerEtageVaincu(p, e.id), progressionHistoireVide()));
            createRoot(document.getElementById('root')).render(React.createElement(Page));
          </script></body></html>`;
          res.setHeader('content-type', 'text/html'); res.end(await vite.transformIndexHtml(req.url, page));
        } catch (error) { next(error); }
      });
    } }],
  });
  let browser;
  try {
    await serveur.listen();
    browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: [...chromium.args, '--disable-webgl'], headless: true });
    for (const [width, height] of [[1440, 1000], [390, 844], [320, 568], [844, 390]]) {
      const page = await browser.newPage();
      try {
        const erreurs = []; page.on('pageerror', error => erreurs.push(error.message));
        await page.setViewport({ width, height, isMobile: width < 900, hasTouch: width < 900 });
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
        await page.goto(`http://localhost:${serveur.httpServer.address().port}/Let-s-Play/__choix-carte-test__`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('[aria-label="Jouer en Conquête"]');
        await page.$eval('[aria-label="Jouer en Conquête"]', b => b.click());
        await page.waitForSelector('[data-conquete-choix-carte]');
        assert.equal(await page.$('.rpg-atlas'), null);
        assert.equal(await page.$eval('[data-conquete-choix-carte]', el => el.clientWidth < el.scrollWidth), false, `${width} : pas de débordement horizontal`);
        await page.waitForFunction(() => [...document.querySelectorAll('[data-choisir-carte] img')].every(img => img.complete && img.naturalWidth > 0));
        assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Choisissez votre carte');
        const miniatures = await page.$$eval('[data-choisir-carte] img', images => images.map(img => ({
          src: new URL(img.src).pathname, dimensions: [img.naturalWidth, img.naturalHeight],
          ajustement: getComputedStyle(img).objectFit, transition: getComputedStyle(img).transitionDuration,
        })));
        assert.deepEqual(miniatures.map(img => img.dimensions), [[960, 600], [960, 600]]);
        assert.ok(miniatures.every(img => img.src.includes('/sablier-conquete/destinations/')));
        assert.ok(miniatures.every(img => img.ajustement === 'contain'), 'les dioramas restent entiers, même sur mobile');
        assert.ok(miniatures.every(img => img.transition === '0s'), 'aucun mouvement en mode réduit');
        assert.equal(await page.$$eval('[data-choisir-carte="bab-el"] .is-conquis', elements => elements.length), 12);
        assert.equal(await page.$$eval('[data-choisir-carte="monde-sauvage"] .is-conquis', elements => elements.length), 0);
        for (const id of ['bab-el', 'monde-sauvage']) {
          const selector = `[data-choisir-carte="${id}"]`;
          await page.$eval(`${selector} .rpg-conquete-choix__action`, el => el.scrollIntoView({ block: 'center' }));
          const visible = await page.$eval(`${selector} .rpg-conquete-choix__action`, el => {
            const r = el.getBoundingClientRect();
            return r.top >= 0 && r.bottom <= innerHeight && Boolean(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-choisir-carte]'));
          });
          assert.ok(visible, `${width} : la destination ${id} et son action restent atteignables`);
        }
        await page.click('[data-choisir-carte="monde-sauvage"]');
        await page.waitForSelector('[data-map-monde-sauvage]');
        for (const id of ['monde-sauvage', 'bab-el']) {
          const accessible = await page.$eval('.rpg-atlas__changer-carte', b => {
            const r = b.getBoundingClientRect();
            return r.width >= 44 && r.height >= 44 && r.right <= innerWidth && r.bottom <= innerHeight
              && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('button') === b;
          });
          assert.ok(accessible, `${width} : bouton Choisir la carte accessible depuis ${id}`);
          await page.click('.rpg-atlas__changer-carte');
          await page.waitForSelector('[data-conquete-choix-carte]');
          if (id === 'monde-sauvage') {
            await page.click('[data-choisir-carte="bab-el"]');
            await page.waitForSelector('[aria-label="Carte interactive des tours de Bab El"]');
          }
        }
        assert.deepEqual(erreurs, []);
      } finally { await page.close(); }
    }
  } finally { await browser?.close(); await serveur.close(); }
});
