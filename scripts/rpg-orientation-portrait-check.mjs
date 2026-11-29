/** CHROMIUM_EXECUTABLE_PATH=… node scripts/rpg-orientation-portrait-check.mjs */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const fixture = `
import React from 'react';
import { createRoot } from 'react-dom/client';
import SessionSablier from '/src/games/SessionSablier.jsx';
const session = () => ({ enter: async () => {}, leave: () => {} });
window.touches = 0;
window.clavier = 0;
window.addEventListener('keydown', () => window.clavier++);
function Jeu() {
  return React.createElement('div', { id:'jeu', style:{position:'fixed', inset:0, zIndex:1500, background:'#321'} },
    React.createElement('button', { id:'jouer', onClick:() => window.touches++ }, 'Jouer'),
    React.createElement('button', { id:'plein-ecran', onClick:() => document.querySelector('#jeu').requestFullscreen() }, 'Plein écran'));
}
createRoot(document.getElementById('root')).render(React.createElement(SessionSablier, {session}, React.createElement(Jeu)));
`;
const serveur = await createServer({ server: { host: '127.0.0.1', port: 0 }, logLevel: 'error', plugins: [{
  name: 'sablier-orientation-test',
  resolveId(id) { return id === 'virtual:orientation-portrait' ? '\0' + id : null; },
  load(id) { return id === '\0virtual:orientation-portrait' ? fixture : null; },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (!req.url?.split('?')[0].endsWith('/__orientation-portrait')) return next();
      try {
        const html = '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><div id="root"></div><script type="module" src="/@id/virtual:orientation-portrait"></script></body></html>';
        res.setHeader('Content-Type', 'text/html');
        res.end(await vite.transformIndexHtml(`${vite.config.base}__orientation-portrait`, html));
      } catch (erreur) { next(erreur); }
    });
  },
}] });

let browser;
try {
  await serveur.listen();
  const url = `http://127.0.0.1:${serveur.httpServer.address().port}${serveur.config.base}__orientation-portrait`;
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await mobile.newPage();
  await page.goto(url);
  await page.locator('#jouer').click();
  assert.equal(await page.evaluate(() => window.touches), 1);
  await page.setViewportSize({ width: 844, height: 390 });
  const invite = page.getByRole('dialog', { name: 'Tournez votre appareil' });
  await invite.waitFor({ state: 'visible' });
  assert.equal(await invite.getAttribute('aria-modal'), 'true');
  assert.equal(await page.evaluate(() => document.activeElement?.className), 'rpg-orientation-portrait');
  const auDessus = await page.evaluate(() => {
    const bouton = document.querySelector('#jouer').getBoundingClientRect();
    return document.elementFromPoint(bouton.x + bouton.width / 2, bouton.y + bouton.height / 2)?.closest('.rpg-orientation-portrait') != null;
  });
  assert.ok(auDessus, 'le voile recouvre le jeu');
  await page.mouse.click(10, 10);
  await page.keyboard.press('1');
  await page.keyboard.press('Tab');
  assert.deepEqual(await page.evaluate(() => [window.touches, window.clavier, document.activeElement?.className]), [1, 0, 'rpg-orientation-portrait']);
  await page.setViewportSize({ width: 390, height: 844 });
  await invite.waitFor({ state: 'detached' });
  await page.locator('#jouer').click();
  assert.equal(await page.evaluate(() => window.touches), 2, 'le jeu reprend sans être remonté');

  // Le clavier peut réduire le viewport sans rotation physique.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844, screenOrientation: {type: 'portraitPrimary', angle: 0} });
  assert.equal(await page.locator('.rpg-orientation-portrait').count(), 0, 'le portrait reste jouable lorsque le viewport se réduit');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844, screenOrientation: {type: 'portraitPrimary', angle: 0} });
  await page.locator('#plein-ecran').click();
  await page.waitForFunction(() => document.fullscreenElement?.id === 'jeu');
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 844, height: 390, deviceScaleFactor: 1, mobile: true, screenWidth: 844, screenHeight: 390, screenOrientation: {type: 'landscapePrimary', angle: 90} });
  await invite.waitFor({ state: 'visible' });
  await page.waitForFunction(() => document.fullscreenElement?.contains(document.querySelector('.rpg-orientation-portrait')));
  assert.equal(await invite.evaluate(node => document.fullscreenElement.contains(node)), true, 'le voile reste visible dans le plein écran natif');
  await page.waitForFunction(() => document.activeElement?.classList.contains('rpg-orientation-portrait'));
  await page.mouse.click(10, 10);
  assert.equal(await page.evaluate(() => window.touches), 2);
  await page.keyboard.press('1');
  assert.equal(await page.evaluate(() => window.clavier), 0);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844, screenOrientation: {type: 'portraitPrimary', angle: 0} });
  await invite.waitFor({ state: 'detached' });
  await mobile.close();
  console.log('✓ Rotation mobile, blocage des interactions, reprise et plein écran natif');

  const desktop = await browser.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: false });
  const pageDesktop = await desktop.newPage();
  await pageDesktop.goto(url);
  await pageDesktop.locator('#jouer').click();
  assert.equal(await pageDesktop.locator('.rpg-orientation-portrait').count(), 0);
  assert.equal(await pageDesktop.evaluate(() => window.touches), 1);
  await desktop.close();
  console.log('✓ Le paysage reste utilisable sur ordinateur');
} finally {
  await browser?.close();
  await serveur.close();
}
