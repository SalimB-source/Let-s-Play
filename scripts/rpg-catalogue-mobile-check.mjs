/** Rendu réel du catalogue : quatre colonnes mobiles, coût et prix sur l’art. */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';

const entree = '/__catalogue-mobile-check.js';
const virtuel = '\0catalogue-mobile-check';
const server = await createServer({
  configFile: false, base: '/', logLevel: 'error',
  server: { host: '0.0.0.0', port: 0, allowedHosts: true },
  plugins: [react(), {
    name: 'catalogue-mobile-check',
    resolveId(id) { if (id === entree) return virtuel; },
    load(id) {
      if (id !== virtuel) return;
      return `import '/src/styles.css';
        import React from 'react';
        import { createRoot } from 'react-dom/client';
        import Page from '/src/games/RpgDuelPage.jsx';
        createRoot(document.getElementById('root')).render(React.createElement(Page));`;
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (req.url !== '/__catalogue-mobile-check') return next();
        try {
          const html = await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="${entree}"></script></body></html>`);
          res.setHeader('Content-Type', 'text/html'); res.end(html);
        } catch (error) { next(error); }
      });
    },
  }],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(), args: serverlessChromium.args.filter(arg => arg !== '--single-process'), headless: true });
  for (const [width, height, mobile] of [[320, 740, true], [390, 844, true], [560, 800, true], [768, 1024, true], [844, 390, true], [1280, 800, false]]) {
    const context = await browser.newContext({ viewport: { width, height }, screen: mobile ? { width: Math.min(width, 390), height: Math.max(height, 844) } : { width, height }, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__catalogue-mobile-check`);
    await page.getByRole('button', { name: 'Catalogue', exact: true }).click();
    const grid = page.locator('.rpg-card-catalogue__grid'); await grid.waitFor();
    // Ces trois peintures verticales ont déjà étiré leur face au-delà du
    // format. Les charger même hors écran couvre aussi l'arrivée différée des images.
    const avant = await grid.locator('.rpg-card-catalogue__art').evaluateAll(faces => faces.map(face => ({ width: face.getBoundingClientRect().width, height: face.getBoundingClientRect().height })));
    for (const id of ['profanatrice-des-sanctuaires', 'demolisseur-des-reliques', 'ninja-samourai-des-toits']) {
      const image = page.locator(`[data-card-id="${id}"] .rpg-card-catalogue__art > img`);
      await image.evaluate(async img => { img.loading = 'eager'; await img.decode(); });
    }
    const result = await grid.evaluate(el => {
      const rect = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
      return {
        columns: getComputedStyle(el).gridTemplateColumns.split(' ').length,
        firstRow: [...el.children].slice(0, 5).map(rect),
        faces: [...el.querySelectorAll('.rpg-card-catalogue__art')].map(face => ({
          id: face.parentElement.dataset.cardId,
          image: rect(face.querySelector('img')), fit: getComputedStyle(face.querySelector('img')).objectFit,
          face: rect(face), cost: face.querySelector('.rpg-mana-cost') ? rect(face.querySelector('.rpg-mana-cost')) : null,
          position: face.querySelector('.rpg-mana-cost') ? getComputedStyle(face.querySelector('.rpg-mana-cost')).position : null,
          price: face.querySelector('.rpg-card-catalogue__prix') ? rect(face.querySelector('.rpg-card-catalogue__prix')) : null,
        })),
        detachedPrices: el.querySelectorAll('.rpg-card-catalogue__card > .rpg-card-catalogue__prix').length,
        width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth,
      };
    });
    assert.equal(result.columns, mobile ? 4 : 5, `${width} : nombre de colonnes`);
    if (mobile) {
      assert.ok(result.firstRow.slice(0, 4).every(r => Math.abs(r.y - result.firstRow[0].y) < 1), `${width} : quatre cartes alignées`);
      assert.ok(result.firstRow[4].y > result.firstRow[0].y, `${width} : retour à la ligne après la quatrième`);
    }
    assert.ok(result.scrollWidth <= result.width + 1, `${width} : aucun défilement horizontal (${result.scrollWidth}/${result.width})`);
    assert.equal(result.detachedPrices, 0);
    let costs = 0, prices = 0;
    const reference = result.faces[0].face;
    assert.equal(avant.length, result.faces.length);
    for (const [index, { id, face, image, fit, cost, position, price }] of result.faces.entries()) {
      assert.ok(Math.abs(face.width - reference.width) <= 1 && Math.abs(face.height - reference.height) <= 1,
        `${width} : même format pour ${id} (${face.width}×${face.height}, référence ${reference.width}×${reference.height})`);
      assert.ok(Math.abs(face.height - face.width * 4 / 3) <= 1, `${width} : ratio 3:4 pour ${id}`);
      assert.ok(Math.abs(face.width - avant[index].width) <= 1 && Math.abs(face.height - avant[index].height) <= 1,
        `${width} : le chargement de l'image n'étire pas ${id}`);
      assert.ok(image.x >= face.x - 1 && image.right <= face.right + 1 && image.y >= face.y - 1 && image.bottom <= face.bottom + 1,
        `${width} : illustration dans sa face pour ${id}`);
      assert.equal(fit, 'cover', 'aucune déformation de la peinture');
      for (const badge of [cost, price].filter(Boolean)) {
        assert.ok(badge.width > 0 && badge.height > 0);
        assert.ok(badge.x >= face.x - 1 && badge.right <= face.right + 1 && badge.y >= face.y - 1 && badge.bottom <= face.bottom + 1, `${width} : coût/prix à l’intérieur de la carte (${JSON.stringify({ face, badge })})`);
      }
      if (cost) { costs++; assert.equal(position, 'absolute'); }
      if (price) prices++;
    }
    assert.ok(costs > 50); assert.ok(prices > 0, 'cartes manquantes avec prix d’achat');
    assert.equal(await page.locator('select[aria-label="Filtrer par capacité"] option[value="frappeSansRiposte"]').count(), 0);
    await page.locator('[data-catalogue-open="ninja-samourai-des-ombres"]').click();
    const preview = page.locator('[data-catalogue-preview="ninja-samourai-des-ombres"]');
    await preview.waitFor();
    assert.doesNotMatch(await preview.innerText(), /Frappe de l’ombre/);
    assert.match(await preview.innerText(), /Infiltration/);
    console.log(`${width}×${height} : ${result.columns} colonnes, ${costs} coûts et ${prices} prix sur les cartes, ouverture de fiche OK`);
    await context.close();
  }
} finally { await browser?.close(); await server.close(); }
