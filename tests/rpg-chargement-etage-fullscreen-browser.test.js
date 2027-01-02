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
          import {RPG_TOUR_SAUVAGE_TOURS} from '/src/games/rpgToursMondeSauvage.js';
          const root=createRoot(document.getElementById('root'));
          const tours=[...RPG_STORY_TOURS,...RPG_TOUR_SAUVAGE_TOURS];
          window.afficher=(etageId='souk-4')=>{
            const tour=tours.find(t=>t.etages.some(e=>e.id===etageId));
            const index=tour.etages.findIndex(e=>e.id===etageId);
            root.render(React.createElement(Chargement,{
              demande:{tour,etage:tour.etages[index],index},onPret:()=>{},
              onAnnuler:()=>root.render(null)
            }));
          }; window.afficher();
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
    const vues = [[390,844], [844,390], [1440,900], [320,568]];
    for (const [index, [width, height]] of vues.entries()) {
      const etageId = index % 2 ? 'sylve-1' : 'souk-4';
      const fichierAttendu = index % 2 ? 'sylve-1.jpg' : 'tin-hinan-des-pistes.jpg';
      await page.setViewport({ width, height });
      await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__etage-fullscreen-test__`, { waitUntil: 'networkidle0' });
      await page.waitForSelector('dialog[open]');
      if (etageId !== 'souk-4') await page.evaluate(id => window.afficher(id), etageId);
      await page.waitForFunction(nom => {
        const img = document.querySelector('dialog img');
        return img?.complete && img.naturalWidth > 0 && new URL(img.src).pathname.endsWith(nom);
      }, {}, fichierAttendu);
      const etat = await page.evaluate(() => {
        const dialog = document.querySelector('dialog');
        const rect = el => { const r = el.getBoundingClientRect(); return [r.x,r.y,r.width,r.height]; };
        const image = dialog.querySelector('img');
        const button = dialog.querySelector('button');
        const conseil = dialog.querySelector('.rpg-chargement-etage__conseil');
        return { dialog: rect(dialog), image: rect(image), miseEnPage: [image.offsetLeft, image.offsetTop, image.offsetWidth, image.offsetHeight], button: rect(button), conseil: rect(conseil),
          etage: dialog.dataset.chargementEtage, naturalWidth: image.naturalWidth, naturalHeight: image.naturalHeight,
          cover: getComputedStyle(image).objectFit,
          overflow: dialog.scrollWidth > dialog.clientWidth || dialog.scrollHeight > dialog.clientHeight,
          buttonVisible: document.elementFromPoint(button.getBoundingClientRect().x + 10, button.getBoundingClientRect().y + 10) === button,
          caption: rect(dialog.querySelector('figcaption')),
        };
      });
      assert.equal(etat.etage, etageId);
      assert.equal(etat.naturalWidth, 1600); assert.equal(etat.naturalHeight, 900,
        `${etageId} livre une image raster réellement au format 16:9`);
      assert.deepEqual(etat.dialog, [0,0,width,height]);
      assert.deepEqual(etat.miseEnPage, [0,0,width,height], 'l’illustration remplit tout l’écran, sans colonne réservée au texte');
      // Le face à face la fait glisser et grossir : aucun bord ne doit se découvrir.
      const [x, y, w, h] = etat.image;
      assert.ok(x <= .5 && y <= .5 && x + w >= width - .5 && y + h >= height - .5, 'l’illustration couvre encore tout l’écran une fois cadrée');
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
