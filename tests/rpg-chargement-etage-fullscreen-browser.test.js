import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('chargement des étages : fond illustré plein écran et commandes lisibles en portrait/paysage', { timeout: 90000 }, async () => {
  const vite = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{ name: 'etage-fullscreen-test', configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.endsWith('/__etage-fullscreen-test__')) return next();
      try {
        const html = await server.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
        <body style="margin:0"><div id="root"></div><script type="module">
          import React from 'react'; import {createRoot} from 'react-dom/client';
          import Chargement from '/src/games/RpgChargementEtage.jsx';
          import {RPG_STORY_TOURS} from '/src/games/rpgStoryTours.js';
          const root=createRoot(document.getElementById('root'));
          const tour=RPG_STORY_TOURS[0];
          window.afficher=()=>root.render(React.createElement(Chargement,{
            demande:{tour,etage:tour.etages[0],index:0},onPret:()=>{},
            onAnnuler:()=>root.render(null)
          })); window.afficher();
        </script></body></html>`);
        res.setHeader('content-type', 'text/html'); res.end(html);
      } catch (error) { next(error); }
    });
  } }] });
  let browser;
  try {
    await vite.listen();
    browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
    const page = await browser.newPage(); const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    for (const [width, height] of [[390,844], [844,390], [1440,900], [320,568]]) {
      await page.setViewport({ width, height });
      await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__etage-fullscreen-test__`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('dialog[open]');
      await page.waitForFunction(() => { const img = document.querySelector('dialog img'); return img?.complete && img.naturalWidth > 0; });
      const etat = await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        const rect = el => { const r = el.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; };
        const image = dialog.querySelector('img');
        const button = dialog.querySelector('button');
        const conseil = dialog.querySelector('.rpg-chargement-etage__conseil');
        return { dialog: rect(dialog), image: rect(image), button: rect(button), conseil: rect(conseil),
          cover: getComputedStyle(image).objectFit,
          overflow: dialog.scrollWidth > dialog.clientWidth || dialog.scrollHeight > dialog.clientHeight,
          buttonVisible: document.elementFromPoint(button.getBoundingClientRect().x + 10, button.getBoundingClientRect().y + 10) === button,
          caption: rect(dialog.querySelector('figcaption')),
        };
      });
      assert.deepEqual(etat.dialog, [0,0,width,height]);
      assert.deepEqual(etat.image, [0,0,width,height], 'l’illustration remplit tout l’écran, sans colonne réservée au texte');
      assert.equal(etat.cover, 'cover'); assert.equal(etat.overflow, false);
      assert.ok(etat.buttonVisible, 'le bouton reste accessible au-dessus de l’image');
      assert.ok(etat.conseil[1] >= etat.caption[1] + etat.caption[3], 'le conseil ne chevauche pas le nom de la tour');
      assert.ok(etat.button[1] + etat.button[3] <= height);
      await page.click('dialog button'); await page.waitForSelector('dialog', { hidden: true });
      assert.equal(await page.evaluate(() => document.body.style.overflow), '');
    }
    assert.deepEqual(errors, []);
  } finally { await browser?.close(); await vite.close(); }
});
