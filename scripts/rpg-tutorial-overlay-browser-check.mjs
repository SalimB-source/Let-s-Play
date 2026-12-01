import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const server = await createServer({ base: '/', server: { host: '127.0.0.1', port: 0 }, appType: 'custom', logLevel: 'error' });
server.middlewares.use('/tutorial-test', async (_req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end(await server.transformIndexHtml('/tutorial-test', '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div><script type="module" src="/scripts/rpg-tutorial-overlay-fixture.jsx"></script></body></html>'));
});
await server.listen();
const browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, height] of [[1280, 800], [390, 844], [568, 320], [320, 568]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: width < 600, hasTouch: width < 600 });
    page.on('pageerror', (error) => console.error('PAGE ERROR', error));
    page.on('console', (msg) => { if (msg.type() === 'error') console.error('CONSOLE', msg.text()); });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/tutorial-test`);
    const card = page.locator('.card-row--equipe .rpg-card');
    await card.waitFor();
    await card.click({ timeout: 10000 });
    const activation = page.getByRole('button', { name: 'Activer l’effet' });
    await activation.waitFor();
    await page.locator('.rpg-tutorial__panel.is-reduced').waitFor();
    await page.keyboard.press('Escape');
    await activation.waitFor({ state: 'detached' });
    await card.click();
    await page.locator('.rpg-tutorial__panel.is-reduced').waitFor();
    await page.getByRole('button', { name: 'Afficher les instructions du tutoriel' }).click();
    assert.equal(await page.getByText('Choisissez la capacité de la créature.').count(), 1);
    await page.getByRole('button', { name: 'Réduire les instructions du tutoriel' }).click();
    // Un clic hors cible reste intercepté par le voile.
    assert.match(await page.evaluate(() => document.elementFromPoint(4, 4)?.className || ''), /rpg-tutorial__shade/);
    await page.mouse.click(4, 4);
    assert.equal(await page.locator('#other').textContent(), 'Hors cible 0');
    await activation.click({ timeout: 5000 });
    assert.equal(await page.locator('#result').textContent(), 'activé', `${width}x${height}: effet activé`);
    // Les étapes d'information gardent leur garde sur la cible.
    await page.locator('#info').evaluate((button) => button.click());
    await page.locator('.rpg-tutorial__target-guard').waitFor();
    const rect = await card.boundingBox();
    const hit = await page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.className || '', { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
    assert.match(hit, /rpg-tutorial__target-guard/);
    await page.close();
  }
  console.log('✓ Menu de créature cliquable à travers le tutoriel sur ordinateur et téléphone');
} finally { await browser.close(); await server.close(); }
