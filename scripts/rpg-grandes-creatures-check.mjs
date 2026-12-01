import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const server = await createServer({ configFile: false, plugins: [(await import('@vitejs/plugin-react')).default()], server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
let browser;
try {
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}/scripts/rpg-grandes-creatures-smoke.html`;
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'no-preference' });
  page.on('pageerror', error => console.error('Erreur de page :', error));
  await page.goto(url); await page.locator('[data-entity-id="large2"]').waitFor();
  const carte = page.locator('[data-entity-id="large2"]');
  const wrapper = carte.locator('..');
  assert.equal(await wrapper.getAttribute('data-largeur-cases'), '2');
  assert.equal(await page.locator('[data-entity-id="large3"]').locator('..').getAttribute('data-largeur-cases'), '3');
  assert.equal(await page.locator('[data-entity-id="large3"]').locator('..').locator('[data-arme-equipee="sabre-maudit"]').count(), 1);
  const marker = page.locator('.rpg-empreinte-large').first();
  const style = await marker.evaluate(el => ({ bg: getComputedStyle(el).backgroundColor, border: getComputedStyle(el).borderStyle, radius: getComputedStyle(el).borderRadius, shadow: getComputedStyle(el).boxShadow, events: getComputedStyle(el).pointerEvents }));
  assert.equal(style.bg, 'rgba(122, 79, 26, 0.18)'); assert.equal(style.border, 'solid'); assert.equal(style.radius, '12px'); assert.notEqual(style.shadow, 'none'); assert.equal(style.events, 'none');
  const bouton = page.locator('[data-reponse-entite="large2"]');
  const positions = await wrapper.evaluate(el => {
    const animation = el.getAnimations().find(a => a.animationName === 'rpg-carte-large-va-et-vient');
    if (!animation) return null;
    animation.pause(); animation.currentTime = 0; const a = el.getBoundingClientRect().left;
    animation.currentTime = 2500; const b = el.getBoundingClientRect().left;
    animation.play(); return [a, b];
  });
  assert.ok(positions && positions[1] - positions[0] > 6 && positions[1] - positions[0] < 10, `va-et-vient léger : ${positions}`);
  await page.waitForFunction(() => {
    const card = document.querySelector('[data-entity-id="large2"]').getBoundingClientRect();
    const button = document.querySelector('[data-reponse-entite="large2"]').getBoundingClientRect();
    return Math.abs(card.left + card.width / 2 - (button.left + button.width / 2)) < 2;
  });
  const box = await carte.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  assert.equal(await wrapper.evaluate(el => getComputedStyle(el).animationPlayState), 'paused');
  const badge = page.locator('[data-entity-id="reponse"] .rpg-card__effet-badge--reponse .rpg-spirale-reponse');
  assert.equal(await badge.count(), 1);
  assert.equal(await badge.evaluate(el => getComputedStyle(el).width), '30px');
  assert.ok(await bouton.evaluate(el => el.classList.contains('rpg-card__effet-btn')));
  const dims = await bouton.evaluate(el => { const s = getComputedStyle(el); return [s.width, s.height, s.borderRadius]; });
  assert.deepEqual(dims, ['52px', '52px', '12px']);
  await bouton.click(); assert.equal(await page.locator('[data-clics]').textContent(), '1');
  if (process.env.RPG_LARGE_SCREENSHOT) await page.screenshot({ path: process.env.RPG_LARGE_SCREENSHOT });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await wrapper.evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.close();
  console.log('Grandes créatures : animation, survol, zone d’origine et bouton de réponse vérifiés.');
} finally { await browser?.close(); await server.close(); }
