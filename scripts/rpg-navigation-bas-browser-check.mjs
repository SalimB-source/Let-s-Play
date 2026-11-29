/** Régression navigateur : CHROMIUM_EXECUTABLE_PATH=… node scripts/rpg-navigation-bas-browser-check.mjs */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const fixture = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import '/src/styles.css';
import RpgDuelPage from '/src/games/RpgDuelPage.jsx';
createRoot(document.getElementById('root')).render(React.createElement(RpgDuelPage));
`;
const server = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error', plugins: [{
  name: 'navigation-bas-fixture',
  resolveId(id) { return id === 'virtual:navigation-bas' ? '\0' + id : null; },
  load(id) { return id === '\0virtual:navigation-bas' ? fixture : null; },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (!req.url?.split('?')[0].endsWith('/__navigation-bas')) return next();
      try {
        const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/@id/virtual:navigation-bas"></script></body></html>';
        res.setHeader('Content-Type', 'text/html');
        res.end(await vite.transformIndexHtml(`${vite.config.base}__navigation-bas`, html));
      } catch (erreur) { next(erreur); }
    });
  },
}] });
let browser;
try {
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}${server.config.base}__navigation-bas`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [width, height, tactile] of [[568,320,true],[844,390,true],[320,568,true],[390,844,true],[1280,800,false]]) {
    const context = await browser.newContext({viewport:{width,height}, isMobile:tactile, hasTouch:tactile});
    await context.addInitScript(() => {
      localStorage.setItem('letsplay_sablier_sound_v1', 'off');
      localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({version:1, xp:120, boostersOfferts:2, pseudo:'Duelliste'}));
    });
    const page = await context.newPage();
    await page.goto(url);
    await page.locator('.rpg-mode-menu__switch').waitFor({timeout:30000});
    const nav = page.locator('.rpg-mode-menu__switch');
    const verifier = async (ecran) => {
      const mesure = await nav.evaluate((node) => {
        const box = node.getBoundingClientRect();
        const style = getComputedStyle(node);
        return { bottom: box.bottom, height: box.height, left: box.left, right: box.right,
          position: style.position, direction: style.flexDirection };
      });
      const contexte = `${width}×${height}, ${ecran}`;
      assert.equal(mesure.position, 'fixed', contexte);
      assert.equal(mesure.direction, 'row', contexte);
      assert.ok(mesure.height > 0 && mesure.height < height / 2, contexte);
      assert.ok(Math.abs(mesure.bottom - height) < 2, `${contexte} : barre hors du bas`);
      assert.ok(Math.abs(mesure.left) < 2 && Math.abs(mesure.right - width) < 2, contexte);
    };
    await verifier('accueil');
    const onglets = [['Deck', 'decks'], ['Catalogue', 'catalogue'], ['Paramètres', 'parametres'], ['Jouer', 'jouer']];
    for (const [label, ecran] of onglets) {
      await nav.getByRole('button', { name: label, exact: true }).click({timeout: 15000});
      await page.locator(`.rpg-mode-menu--${ecran}`).waitFor();
      await verifier(ecran);
      const defilement = await page.locator('.rpg-mode-menu').evaluate(node => {
        node.scrollTop = node.scrollHeight;
        return node.scrollTop;
      });
      if (ecran === 'catalogue') assert.ok(defilement > 0, 'le catalogue a effectivement défilé');
      await verifier(`${ecran} après défilement`);
    }
    console.log(`✓ Navigation accessible et ancrée en bas : ${width}×${height}`);
    await context.close();
  }
} finally { await browser?.close(); await server.close(); }
