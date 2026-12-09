/** Vite lancé : node scripts/rpg-worlds-check.mjs.
 * RPG_URL / CHROMIUM_EXECUTABLE_PATH / CHROMIUM_ARGS comme les autres checks. */
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { RPG_WORLD_THEMES } from '../src/games/rpgWorldModels.js';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: process.env.CHROMIUM_ARGS?.split(/ +/) || ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'] });
const base = process.env.RPG_URL || 'http://localhost:5173/Let-s-Play/scripts/rpg-worlds-smoke.html';
const ids = process.env.RPG_WORLD_IDS?.split(',') || Object.keys(RPG_WORLD_THEMES);
for (const id of ids) assert.ok(RPG_WORLD_THEMES[id], `Plateau inconnu : ${id}`);
const errors = [];
mkdirSync('visuels/plateaux-3d', { recursive: true });
try {
  for (const width of [1440, 390]) {
    const context = await browser.newContext({ viewport: { width, height: width > 700 ? 960 : 844 }, hasTouch: width < 700 });
    await context.addInitScript(() => {
      window.worldDraws = 0;
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type, ...args) {
        const gl = original.call(this, type, ...args);
        if (gl && type.includes('webgl') && !gl.__worldWatched) {
          gl.__worldWatched = true;
          for (const name of ['drawArrays', 'drawElements', 'drawElementsInstanced']) {
            const draw = gl[name];
            if (draw) gl[name] = function(...params) { window.worldDraws++; return draw.apply(this, params); };
          }
        }
        return gl;
      };
    });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', message => { if (message.type() === 'error' && /THREE|shader|WebGL/i.test(message.text())) errors.push(message.text()); });
    for (const id of ids) {
      await page.goto(`${base}?modele=${id}`);
      const canvas = page.locator(`canvas[data-world="${id}"][data-photographic="false"]`);
      await canvas.waitFor({ timeout: 20000 });
      assert.equal(await page.locator('[data-renderer="3d"]').count(), 1);
      const before = await page.evaluate(() => window.worldDraws);
      await page.waitForFunction(n => window.worldDraws > n, before);
      await page.waitForTimeout(100);
      await page.screenshot({ path: `visuels/plateaux-3d/${id}-${width}.png` });
      console.log(`✓ ${width}px : ${id}, volumes et animation GPU`);
    }
    // Changement de préférence pendant le rendu, puis restauration du contexte.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('canvas[data-motion="still"]').waitFor();
    await page.waitForTimeout(100);
    const fixed = await page.evaluate(() => window.worldDraws);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => window.worldDraws), fixed);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.locator('canvas[data-motion="animated"]').waitFor();
    await page.locator('canvas').evaluate(c => { window.loseWorld = c.getContext('webgl2').getExtension('WEBGL_lose_context'); window.loseWorld.loseContext(); });
    await page.locator('[data-renderer="fallback"]').waitFor();
    await page.evaluate(() => window.loseWorld.restoreContext());
    await page.locator('[data-renderer="3d"]').waitFor();
    await context.close();
  }
  // Vrai duel : deux terrains différents, deux scènes sous les cartes, pause et OFF.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await context.addInitScript(() => {
    localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({ plateau: 'village-viking' }));
    localStorage.setItem('letsplay_sablier_decor3d_v1', 'on');
    localStorage.setItem('letsplay_sablier_sound_v1', 'off');
  });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(base);
  await page.getByRole('button', { name: 'Deck', exact: true }).click();
  await page.locator('.rpg-deck-choice__button').first().click();
  await page.locator('.rpg-deck-detail__play').click();
  await page.locator('.rpg-mulligan__valider').click();
  if (await page.locator('.rpg-mulligan__commencer').count()) await page.locator('.rpg-mulligan__commencer').click();
  await page.waitForFunction(() => document.querySelectorAll('[data-renderer="3d"]').length === 2);
  assert.equal(await page.locator('.rpg-table-3d--joueur canvas[data-world="village-viking"]').count(), 1);
  for (const host of await page.locator('.rpg-table-3d').all()) {
    assert.equal(await host.evaluate(el => getComputedStyle(el).pointerEvents), 'none');
    assert.notEqual(await host.evaluate(el => getComputedStyle(el).clipPath), 'none');
  }
  await page.screenshot({ path: 'visuels/plateaux-3d/duel-deux-mondes-390.png' });
  await page.locator('.rpg-duel-nav__settings-tab').click();
  await page.waitForFunction(() => [...document.querySelectorAll('.rpg-table-3d canvas')].every(c => c.dataset.motion === 'paused'));
  await page.locator('.rpg-duel-nav__decor3d').click();
  assert.equal(await page.locator('.rpg-table-3d').count(), 0);
  await context.close();
  // Les JPEG restent utilisables quand WebGL n’est pas disponible.
  const fallback = await browser.newContext();
  await fallback.addInitScript(() => { delete window.WebGL2RenderingContext; });
  const f = await fallback.newPage();
  await f.goto(`${base}?modele=erg-du-sahara`);
  await f.locator('[data-renderer="fallback"]').waitFor();
  assert.match(await f.locator('#root > div').evaluate(el => el.style.backgroundImage), /plateau-erg-du-sahara/);
  await fallback.close();
  assert.deepEqual(errors, []);
  console.log(`✓ ${ids.length} décors PC/mobile, mouvement réduit, perte/restauration WebGL, duel partagé, pause et repli 2D`);
} finally { await browser.close(); }
