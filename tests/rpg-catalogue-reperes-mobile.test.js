import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('catalogue mobile : éclair et réponse compacts, fiche ouverte et PC inchangés', { timeout: 90000 }, async () => {
  const vite = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{ name: 'catalogue-reperes-test', configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.endsWith('/__reperes-test__')) return next();
      try {
        const html = await server.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#111"><div id="root"></div><script type="module">
          import React from 'react';import{createRoot}from'react-dom/client';import{HoverCardPreview}from'/src/games/RpgDuelPage.jsx';import{cardById}from'/src/games/rpgCards.js';
          const face=id=>React.createElement(HoverCardPreview,{carte:cardById(id),faceSeulement:true});
          const vignette=id=>React.createElement('article',{className:'rpg-card-catalogue__card'},React.createElement('div',{className:'rpg-card-catalogue__visuel'},face(id)));
          createRoot(document.getElementById('root')).render(React.createElement('div',{className:'rpg-battle'},React.createElement('div',{className:'rpg-card-catalogue__grid',style:{width:'100%',maxWidth:'500px',padding:'20px',boxSizing:'border-box'}},vignette('dune-marchante'),vignette('ombre-des-hauts-fonds')),React.createElement('aside',{style:{position:'absolute',left:'-10000px'}},face('dune-marchante'))));
        </script></body></html>`);
        res.setHeader('content-type', 'text/html'); res.end(html);
      } catch (err) { next(err); }
    });
  } }] });
  let browser;
  try {
    await vite.listen();
    browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
    const page = await browser.newPage();
    for (const width of [390, 710, 900, 1200]) {
      await page.setViewport({width, height:844});
      await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__reperes-test__`, { waitUntil:'networkidle0' });
      await page.waitForSelector('.rpg-card-catalogue__visuel .rpg-eclair-activation');
      const taille = await page.evaluate(() => {
        const mesure = sel => { const el=document.querySelector(sel); if(!el) return null; const css=getComputedStyle(el);return [parseFloat(css.width),parseFloat(css.height)]; };
        return { eclair:mesure('.rpg-card-catalogue__visuel .rpg-eclair-activation'), reponse:mesure('.rpg-card-catalogue__visuel .rpg-spirale-reponse'), fiche:mesure('aside .rpg-eclair-activation') };
      });
      assert.deepEqual(taille.eclair, width <= 900 ? [20,24] : [38,44]);
      assert.deepEqual(taille.reponse, width <= 900 ? [24,24] : [42,42]);
      assert.deepEqual(taille.fiche, [38,44], 'la fiche agrandie conserve ses grands repères');
    }
    await page.close();
  } finally { await browser?.close(); await vite.close(); }
});
