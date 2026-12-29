import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('flash au premier plan, hors du plateau et en plein écran ; plus de rectangle pour les sorts joués', { timeout: 90000 }, async () => {
  const vite = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{ name: 'flash-overlay-test', configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.endsWith('/__flash-overlay-test__')) return next();
      try {
        const html = await server.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
        <body style="margin:0"><div id="plein-ecran"><button id="fullscreen">Plein écran</button><div id="concurrent" style="position:fixed;inset:0;z-index:99999;pointer-events:none;background:#222"></div>
        <div id="scene" style="transform:translate(30px,20px);isolation:isolate;overflow:hidden;width:240px;height:180px"><div id="root"></div></div></div>
        <script type="module">
          import React from 'react'; import {createRoot} from 'react-dom/client';
          import {RpgFlashCarte} from '/src/games/RpgFlashCarte.jsx';
          import {RPG_RENDU_MOBA} from '/src/games/RpgDuelPage.jsx';
          const root=createRoot(document.getElementById('root'));
          window.afficher=(mode='rpg-battle',flash=true)=>root.render(React.createElement('main',{className:mode},
            flash&&React.createElement(RpgFlashCarte,{evenement:{id:1,carteId:'ounes-le-berger-des-ames',type:'activation',niveauEvolution:3,atk:9,pv:1}}),
            React.createElement(RPG_RENDU_MOBA.SpellAnnouncement,{camp:'sorcier',annonce:{carteId:'courant-de-retour',token:1,cible:{nom:'Chien du guet'}}}),
            React.createElement(RPG_RENDU_MOBA.SpellAnnouncement,{camp:'joueur',annonce:{carteId:'courant-de-retour',token:2,cible:{nom:'Créature adverse'}}})
          ));
          document.getElementById('fullscreen').onclick=()=>document.getElementById('plein-ecran').requestFullscreen();
          window.afficher();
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
    page.on('pageerror', error => errors.push(error.message));
    for (const [width, height] of [[390, 900], [1200, 900], [844, 390]]) {
      await page.setViewport({ width, height });
      await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__flash-overlay-test__`, { waitUntil: 'networkidle0' });
      for (const mode of ['rpg-battle', 'moba']) {
        await page.evaluate(mode => window.afficher(mode), mode);
        await page.waitForSelector('[data-flash-type="activation"]');
        const etat = await page.evaluate(() => {
          const layer = document.querySelector('.rpg-flash-premier-plan');
          const box = layer.getBoundingClientRect();
          const flash = document.querySelector('[data-flash-type="activation"]');
          const rect = flash.getBoundingClientRect();
          return { body: layer.parentElement === document.body, width: box.width, height: box.height, x: box.x, y: box.y,
            flashWidth: rect.width, flashHeight: rect.height, viewport: [innerWidth, innerHeight],
            z: +getComputedStyle(layer).zIndex, concurrent: +getComputedStyle(document.getElementById('concurrent')).zIndex,
            pointer: getComputedStyle(layer).pointerEvents,
            face: ['.rpg-face-moderne__nom', '.rpg-face-moderne__texte', '.rpg-mana-cost b', '.rpg-card__stat--atk', '.rpg-card__pt']
              .map(repere => flash.querySelector(`.rpg-flash-site__carte ${repere}`)?.textContent),
            carte: (({ top, bottom, width, height }) => ({ top, bottom, ratio: width / height }))(flash.querySelector('.rpg-flash-site__carte').getBoundingClientRect()),
            nom: flash.getAttribute('aria-label'),
            enemyRectangle: Boolean(document.querySelector('.rpg-spell-played--sorcier')),
            ownRectangle: Boolean(document.querySelector('.rpg-spell-played')),
            accessible: [...document.querySelectorAll('.sr-only[role="status"]')].some(el => /Magie du sorcier.*Chien du guet/.test(el.textContent)),
          };
        });
        assert.ok(etat.body, 'le flash sort du contexte transformé et rogné');
        assert.deepEqual([etat.x, etat.y, etat.width, etat.height], [0, 0, ...etat.viewport]);
        assert.deepEqual([etat.flashWidth, etat.flashHeight], etat.viewport);
        assert.ok(etat.z > etat.concurrent);
        assert.equal(etat.pointer, 'none');
        assert.ok(etat.face.every(Boolean), `carte complète : nom, texte, coût et statistiques (${etat.face})`);
        assert.deepEqual(etat.face.slice(3), ['9', '1'], 'les statistiques figées au déclenchement');
        assert.ok(Math.abs(etat.carte.ratio - 3 / 4) < .01); assert.ok(etat.carte.top >= 0 && etat.carte.bottom <= etat.viewport[1]);
        assert.match(etat.nom, /Effet activé/);
        assert.equal(etat.enemyRectangle, false); assert.equal(etat.ownRectangle, false); assert.ok(etat.accessible);
      }
      await page.click('#fullscreen');
      await page.waitForFunction(() => document.fullscreenElement && document.querySelector('.rpg-flash-premier-plan')?.parentElement === document.fullscreenElement);
      await page.evaluate(() => document.exitFullscreen());
      await page.waitForFunction(() => !document.fullscreenElement && document.querySelector('.rpg-flash-premier-plan')?.parentElement === document.body);
      await page.evaluate(() => window.afficher('rpg-battle', false));
      await page.waitForFunction(() => !document.querySelector('.rpg-flash-premier-plan'));
    }
    assert.deepEqual(errors, []);
    await page.close();
  } finally { await browser?.close(); await vite.close(); }
});
