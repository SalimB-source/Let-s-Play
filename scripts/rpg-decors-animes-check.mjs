/** Rendu réel des décors, mouvement de l'eau, centre fixe, territoires,
 * clics traversants et deux modes de mouvement réduit, desktop + mobile. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { creerApercuDecors } from './rpg-decors-animes-preview.mjs';

const server = await creerApercuDecors();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(), args: serverlessChromium.args.filter(a => a !== '--single-process'), headless: true });
  await mkdir('.cache/decors-animes', { recursive: true });
  for (const width of (process.argv.includes('--mobile') ? [390] : [1200, 390])) {
    const page = await browser.newPage({ viewport: { width, height: 1100 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/`, { waitUntil: 'networkidle' });
    const decor = page.locator('[data-decor-anime]');
    async function choisir(id) {
      await page.locator('#plateau').selectOption(id);
      await page.locator(`[data-decor-anime="${id}"]`).waitFor();
      await page.locator('#board').evaluate(async e => { const img = new Image(); img.src = getComputedStyle(e).backgroundImage.slice(5, -2); await img.decode(); });
    }
    async function temps(t) {
      await decor.evaluate((e, t) => {
        e.querySelector('svg').pauseAnimations(); e.querySelector('svg').setCurrentTime(t / 1000);
        e.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; });
      }, t);
      await page.waitForTimeout(180);
    }
    for (const id of Object.keys(RPG_DECORS_ANIMES)) {
      await choisir(id);
      assert.equal(await decor.evaluate(e => getComputedStyle(e).pointerEvents), 'none');
      const box = await page.locator('#board').boundingBox();
      const central = { x: Math.ceil(box.x + box.width * .44), y: Math.ceil(box.y + box.height * .64), width: Math.floor(box.width * .12), height: Math.floor(box.height * .06) };
      // La carte témoin n'est pas dans ce rectangle : c'est la peinture seule.
      await temps(0);
      const centre = await page.screenshot({ clip: central });
      const avant = await page.locator('#board').screenshot();
      await temps(4000);
      if (!RPG_DECORS_ANIMES[id].plaine && !RPG_DECORS_ANIMES[id].cosmos) assert.ok(centre.equals(await page.screenshot({ clip: central })), `${width}/${id} : le sol central reste fixe`);
      assert.ok(!avant.equals(await page.locator('#board').screenshot()), `${width}/${id} : le décor bouge réellement`);
      await page.locator('#board').screenshot({ path: `.cache/decors-animes/${width}-${id}.png` });
    }
    await choisir('ruines-de-tipaza');
    await page.locator('#cote').selectOption('adverse');
    assert.match(await decor.evaluate(e => getComputedStyle(e).clipPath), /inset\(0px 0px 50%\)/);
    await temps(0);
    const box = await page.locator('#board').boundingBox();
    const eau = { x: 0, y: Math.ceil(box.y + box.height * .94), width, height: Math.floor(box.height * .04) };
    const cachee = await page.screenshot({ clip: eau });
    await temps(4000);
    assert.ok(cachee.equals(await page.screenshot({ clip: eau })), 'la mer adverse ne déborde pas de sa moitié');
    await page.locator('#frontiere').fill('100');
    await temps(0); const visible = await page.screenshot({ clip: eau });
    await temps(4000);
    assert.ok(!visible.equals(await page.screenshot({ clip: eau })), 'la mer suit la conquête du territoire');
    await page.locator('#cote').selectOption('entier');
    await page.locator('#carte').click();
    assert.equal(await page.locator('#clics').textContent(), '1', 'le décor ne vole pas les clics');
    await page.locator('#reduit').click();
    assert.equal(await decor.evaluate(e => getComputedStyle(e).display), 'none');
    await page.locator('#reduit').click();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await decor.evaluate(e => getComputedStyle(e).display), 'none');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('#portrait').click();
    await page.locator('#board').screenshot({ path: `.cache/decors-animes/${width}-portrait.png` });
    assert.equal(await decor.locator('svg').getAttribute('preserveAspectRatio'), 'xMidYMid slice');
    // Contrôle visuel du village corrigé, occupé par douze vraies cartes de table.
    await page.locator('#portrait').click();
    await choisir('village-viking');
    await page.locator('#formation').click();
    const cartes = page.locator('[data-formation-viking] .rpg-card');
    assert.equal(await cartes.count(), 12);
    await page.waitForTimeout(500);
    await page.locator('#board').screenshot({ path: `.cache/decors-animes/${width}-village-12-creatures.png` });
    const village = await page.locator('#board').boundingBox();
    for (const carte of await cartes.all()) {
      const b = await carte.boundingBox();
      assert.ok(b.x >= village.width * .17 && b.x + b.width <= village.width * .83, 'créatures dans la place, pas sur les bâtiments');
      assert.ok(b.y >= village.y + village.height * .25 && b.y + b.height <= village.y + village.height * .76, `rangées dans la surface dégagée : ${JSON.stringify({b,village})}`);
    }
    await page.locator('[data-formation-viking]').evaluate(async e => {
      await Promise.all([...e.querySelectorAll('img')].map(img => img.decode().catch(() => {})));
    });
    await page.locator('#board').screenshot({ path: `.cache/decors-animes/${width}-village-12-creatures.png` });
    assert.deepEqual(errors, []);
    await page.close();
    console.log(`${width}px : ${Object.keys(RPG_DECORS_ANIMES).length} décors animés, centre fixe, territoires, clics et mouvement réduit validés.`);
  }
} finally { await browser?.close(); await server.close(); }
