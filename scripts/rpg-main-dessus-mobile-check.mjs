/** Vérifie en navigateur l’ordre et les cibles tactiles du duel en portrait.
 * CHROMIUM_EXECUTABLE_PATH=… node scripts/rpg-main-dessus-mobile-check.mjs */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const fixture = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import '/src/styles.css';
import RpgDuelPage from '/src/games/RpgDuelPage.jsx';
import { rpgNouveauDuel } from '/src/games/rpgDuel.js';
const deuxLignes = new URLSearchParams(location.search).has('lignes');
const vue = rpgNouveauDuel({ pvp: true, rng: () => .999, lignes: deuxLignes, modeMana: deuxLignes ? 'essai' : null, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'] });
vue.mulliganFait = { joueur: true, sorcier: true };
vue.joueur.main = ['feriel', 'chien-du-guet', 'serment-de-la-forge'];
createRoot(document.getElementById('root')).render(React.createElement(RpgDuelPage, {pvp: {vue, seq: 1, statut: 'en_cours', code:'TEST', onIntention: async () => ({ok:true})}}));
`;
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error', plugins: [{
  name: 'duel-portrait-fixture',
  resolveId(id) { return id === 'virtual:duel-portrait' ? '\0' + id : null; },
  load(id) { return id === '\0virtual:duel-portrait' ? fixture : null; },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (!req.url?.split('?')[0].endsWith('/__duel-portrait')) return next();
      try {
        const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/@id/virtual:duel-portrait"></script></body></html>';
        res.setHeader('Content-Type', 'text/html');
        res.end(await vite.transformIndexHtml(`${vite.config.base}__duel-portrait`, html));
      } catch (erreur) { next(erreur); }
    });
  },
}] });
let browser;
try {
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}${server.config.base}__duel-portrait`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [width, height, tactile, deuxLignes] of [[320,568,true,false],[390,844,true,false],[768,1024,true,false],[320,568,true,true],[390,844,true,true]]) {
    const context = await browser.newContext({viewport:{width,height}, isMobile:tactile, hasTouch:tactile});
    await context.addInitScript(() => {
      localStorage.setItem('letsplay_sablier_sound_v1', 'off');
      localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({version:1, xp:120, boostersOfferts:2, pseudo:'Duelliste'}));
    });
    const page = await context.newPage();
    await page.goto(url + (deuxLignes ? '?lignes' : ''));
    const main = page.locator('.rpg-hand-dock');
    const avatar = page.locator('.rpg-wizard-plate--joueur');
    const rail = page.locator('.rpg-turn-rail');
    await main.waitFor({timeout:30000});
    const [m, a, r] = await Promise.all([main.boundingBox(), avatar.boundingBox(), rail.boundingBox()]);
    assert.ok(m && a && r, 'main, plaque et rail visibles');
    assert.ok(m.y + m.height <= a.y + 1, 'la main est au-dessus de l’avatar');
    assert.ok(a.y + a.height <= r.y + 1, 'les commandes sont sous l’avatar');
    assert.ok(r.y + r.height <= height, 'les commandes restent dans l’écran');
    const bouton = rail.getByRole('button', {name: /Fin du tour/});
    assert.ok(await bouton.isVisible(), 'Fin du tour est visible');
    const box = await bouton.boundingBox();
    assert.ok(box && box.height >= 30, 'Fin du tour reste visible');
    assert.ok(await bouton.evaluate(node => {
      const rect = node.getBoundingClientRect();
      const cible = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
      return cible === node || node.contains(cible);
    }), 'Fin du tour est accessible sans recouvrement');
    console.log(`✓ Main au-dessus du HUD en portrait : ${width}×${height}${deuxLignes ? " (deux lignes)" : ""}`);
    await context.close();
  }
} finally { await browser?.close(); await server.close(); }
