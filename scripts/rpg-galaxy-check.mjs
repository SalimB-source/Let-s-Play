/** Vrai duel + galaxie WebGL. npm run dev, puis npm run check:rpg-galaxie-ui.
 * CHROMIUM_EXECUTABLE_PATH / CHROMIUM_ARGS / RPG_URL comme les autres checks. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: process.env.CHROMIUM_ARGS?.split(/ +/) || ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
});
const url = process.env.RPG_URL || 'http://localhost:5173/Let-s-Play/scripts/rpg-galaxy-smoke.html';
const errors = [];
const watch = () => {
  window.galaxyDraws = 0;
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(type, ...args) {
    const gl = original.call(this, type, ...args);
    if (gl && String(type).includes('webgl') && !gl.__galaxyWatch) {
      gl.__galaxyWatch = true;
      for (const name of ['drawArrays', 'drawElements']) {
        const draw = gl[name];
        gl[name] = function(...params) { window.galaxyDraws++; return draw.apply(this, params); };
      }
    }
    return gl;
  };
};
const start = async page => {
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(url);
  await page.getByRole('button', { name: 'Deck', exact: true }).click();
  await page.locator('.rpg-deck-choice__button').first().click();
  await page.locator('.rpg-deck-detail__play').click();
  await page.locator('.rpg-mulligan__valider').click();
  if (await page.locator('.rpg-mulligan__commencer').count()) await page.locator('.rpg-mulligan__commencer').click();
};
try {
  for (const width of [1440, 390, 320]) {
    const context = await browser.newContext({ viewport: { width, height: width > 700 ? 960 : 844 } });
    await context.addInitScript(watch);
    await context.addInitScript(() => {
      Math.random = () => .425;
      localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({ version: 1, plateau: 'galaxie-des-heures' }));
      localStorage.setItem('letsplay_sablier_decor3d_v1', 'on');
    });
    const page = await context.newPage();
    await start(page);
    const host = page.locator('[data-table-3d="galaxie-des-heures"]');
    await host.locator('canvas[data-motion="animated"]').waitFor({ timeout: 20000 });
    assert.equal(await host.getAttribute('data-renderer'), '3d');
    const layers = await host.evaluate(el => ({ pointer: getComputedStyle(el).pointerEvents, clip: getComputedStyle(el).clipPath, side: el.className, table: el.parentElement.dataset.plateauJoueur }));
    assert.equal(layers.pointer, 'none');
    assert.equal(layers.table, 'galaxie-des-heures');
    assert.ok(layers.side.includes('--entier'));
    assert.equal(layers.clip, 'none');
    assert.equal(await page.locator('.card-table--decoupee').count(), 0);
    assert.equal(await page.locator('.rpg-plateau-moitie').count(), 0, 'aucune moitié bois derrière la galaxie');
    assert.equal(await page.locator('[data-table-3d]').count(), 1, 'un seul canvas pour les deux camps');
    assert.match(await page.locator('.card-table').evaluate(el => el.style.backgroundImage), /plateau-galaxie-des-heures/);
    const before = await page.evaluate(() => window.galaxyDraws);
    await page.waitForFunction(n => window.galaxyDraws > n, before);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await host.locator('canvas[data-motion="still"]').waitFor();
    await page.waitForTimeout(250);
    const fixed = await page.evaluate(() => window.galaxyDraws);
    await page.waitForTimeout(350);
    assert.equal(await page.evaluate(() => window.galaxyDraws), fixed);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await host.locator('canvas[data-motion="animated"]').waitFor();
    mkdirSync('visuels/plateaux', { recursive: true });
    await page.screenshot({ path: `visuels/plateaux/galaxie-duel-${width}.png` });
    await page.locator('.rpg-duel-nav__settings-tab').click();
    const toggle = page.locator('.rpg-duel-nav__decor3d');
    await page.waitForTimeout(250);
    const pausedDraws = await page.evaluate(() => window.galaxyDraws);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => window.galaxyDraws), pausedDraws, 'le volet Paramètres suspend le GPU');
    await toggle.click();
    assert.equal(await host.count(), 0);
    assert.equal(await page.evaluate(() => localStorage.getItem('letsplay_sablier_decor3d_v1')), 'off');
    await toggle.click();
    await host.locator('canvas').waitFor();
    assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
    if (width === 1440) {
      await host.locator('canvas').evaluate(canvas => {
        window.galaxyContext = canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
        window.galaxyContext.loseContext();
      });
      await page.waitForFunction(() => document.querySelector('[data-table-3d]').dataset.renderer === 'fallback');
      // Contexte perdu : la peinture fixe prend le relais, comme sur les autres tables.
    }
    console.log(`✓ ${width}px : vrai duel, galaxie plein cadre, rotation, mouvement réduit et interrupteur`);
    await context.close();
  }
  {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      delete window.WebGL2RenderingContext;
      localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({ plateau: 'galaxie-des-heures' }));
    });
    const page = await context.newPage();
    await start(page);
    const host = page.locator('[data-table-3d="galaxie-des-heures"]');
    assert.equal(await host.getAttribute('data-renderer'), 'fallback');
    assert.match(await page.locator('.card-table').evaluate(el => el.style.backgroundImage), /plateau-galaxie-des-heures/);
    console.log('✓ Sans WebGL2 : fond galaxie fixe, duel utilisable');
    await context.close();
  }
  // Le profil ne choisit pas la galaxie : chaque étage de la nouvelle tour doit
  // néanmoins poser sa table sur les deux camps — la galaxie, ou la Cour du
  // Fléau chez le Souverain de l'Éclipse totale.
  const souverains = RPG_STORY_TOURS.find(tour => tour.id === 'tour-des-souverains');
  const precedents = RPG_STORY_TOURS.slice(0, RPG_STORY_TOURS.indexOf(souverains))
    .flatMap(tour => tour.etages.map(etage => etage.id));
  for (const [index, etage] of souverains.etages.entries()) {
    const table = etage.id === 'souverains-3' ? 'cour-du-fleau' : 'galaxie-des-heures';
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(({ vaincus, plateau }) => {
      Math.random = () => .425;
      localStorage.setItem('letsplay_sablier_sound_v1', 'off');
      localStorage.setItem('letsplay_sablier_decor3d_v1', 'on');
      localStorage.setItem('letsplay_sablier_profil_v1', JSON.stringify({ version: 1, plateau }));
      localStorage.setItem('letsplay_sablier_histoire_v1', JSON.stringify({ version: 2, etagesVaincus: vaincus }));
    }, { vaincus: [...precedents, ...souverains.etages.slice(0, index).map(e => e.id)], plateau: index % 2 ? 'table-des-heures' : null });
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(url);
    await page.locator('[aria-label="Jouer en Conquête"]').click();
    await page.locator('[data-conquete-selection="tour-des-souverains"]').click();
    await page.locator('.rpg-atlas-fiche__jouer').click();
    // Un premier appui choisit l'étage ; le suivant déjà ouvert se lance aussitôt.
    await page.locator(`[data-etage="${etage.id}"]`).click();
    if (!await page.locator('.rpg-mulligan__valider').count()) await page.locator('.rpg-etage-fiche__jouer').click();
    await page.locator('.rpg-mulligan__valider').click();
    if (await page.locator('.rpg-mulligan__commencer').count()) await page.locator('.rpg-mulligan__commencer').click();
    const host = page.locator(`[data-table-3d="${table}"]`);
    await host.locator('canvas[data-motion="animated"]').waitFor({ timeout: 20000 });
    assert.equal(await page.locator('[data-table-3d]').count(), 1);
    assert.equal(await page.locator('.card-table--decoupee, .rpg-plateau-moitie').count(), 0);
    assert.equal(await host.evaluate(el => getComputedStyle(el).clipPath), 'none');
    assert.match(await page.locator('.card-table').evaluate(el => el.style.backgroundImage), new RegExp(`plateau-${table}`));
    await page.screenshot({ path: `visuels/plateaux/galaxie-${etage.id}.png` });
    console.log(`✓ ${etage.id} : ${table} automatique sur toute la table, sans choix de galaxie dans le profil`);
    await context.close();
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
