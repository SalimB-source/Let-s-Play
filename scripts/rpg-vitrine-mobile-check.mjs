/** Vérifie la vraie fiche et sa boutique dans les deux orientations mobiles. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';

const entree = '/__vitrine-check.js';
const server = await createServer({
  configFile: false, base: '/', logLevel: 'error',
  server: { host: '0.0.0.0', port: 0, allowedHosts: true },
  plugins: [react(), {
    name: 'vitrine-mobile-check',
    transform(code, id) {
      if (id.endsWith('/src/games/RpgDuelPage.jsx')) return `${code}\nexport { ApercuCarteCatalogue };`;
    },
    resolveId(id) { if (id === entree) return '\0vitrine-check'; },
    load(id) {
      if (id !== '\0vitrine-check') return;
      return `import '/src/styles.css';
        import React, { useState } from 'react';
        import { createRoot } from 'react-dom/client';
        import { ApercuCarteCatalogue } from '/src/games/RpgDuelPage.jsx';
        import { cardById } from '/src/games/rpgCards.js';
        import { ALTERNATIVES_DE_BOUTIQUE, ALTERNATIVES_DE_L_ECHELLE } from '/src/games/rpgCardArtAlternatives.js';
        function Fixture() {
          const etat = new URLSearchParams(location.search).get('etat');
          const alternative = (etat === 'echelle' ? ALTERNATIVES_DE_L_ECHELLE : ALTERNATIVES_DE_BOUTIQUE)[0];
          const carte = cardById(alternative.carteId);
          const [achetee, setAchetee] = useState(etat === 'acquise');
          const [affichee, setAffichee] = useState(false);
          return React.createElement('div', { className: 'rpg-battle' }, React.createElement(ApercuCarteCatalogue, {
            carte, credits: etat === 'insuffisant' ? 0 : 10000, niveau: 1,
            possede: etat !== 'manquante',
            portefeuille: { illustrations: { achetees: achetee ? [carte.id] : [], affichees: affichee ? [carte.id] : [] } },
            onFermer: () => {},
            onAcheterIllustration: () => { setAchetee(true); return { ok: true }; },
            onBasculerIllustration: () => { setAffichee(!affichee); return { ok: true, affichee: !affichee }; },
          }));
        }
        createRoot(document.getElementById('root')).render(React.createElement(Fixture));`;
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/__vitrine-check?')) return next();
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
  await mkdir('.cache/vitrine-mobile', { recursive: true });
  for (const [width, height] of [[320, 740], [390, 844], [560, 800], [844, 390], [1280, 800]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = []; page.on('pageerror', error => errors.push(error.message));
    for (const etat of ['achat', 'insuffisant', 'acquise', 'manquante', 'echelle']) {
      await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__vitrine-check?etat=${etat}`);
      const vitrine = page.locator('.rpg-vitrine'); await vitrine.waitFor();
      await page.waitForTimeout(300); // fin de l'animation d'entrée
      const dims = await vitrine.evaluate(el => {
        const r = el.getBoundingClientRect(); const art = el.querySelector('.rpg-vitrine__art').getBoundingClientRect();
        return { width: r.width, height: r.height, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, art: art.width,
          buttons: [...el.querySelectorAll('button')].map(b => { const v = b.getBoundingClientRect(); return { width: v.width, height: v.height }; }) };
      });
      const mobile = width <= 720 || (width > height && height <= 760);
      assert.ok(dims.scrollWidth <= dims.clientWidth + 1, `${width}/${etat} : aucun débord horizontal`);
      if (mobile) {
        assert.ok(dims.height <= 160, `${width}/${etat} : bandeau compact (${dims.height}px)`);
        assert.ok(dims.width <= 380 && dims.width <= width, `${width}/${etat} : largeur limitée`);
        assert.ok(dims.art <= 58, `${width}/${etat} : petite miniature`);
        for (const b of dims.buttons) assert.ok(b.height >= 44 && b.width >= 44, 'cible tactile conservée');
      } else assert.ok(dims.art > 100, 'présentation desktop conservée');
      if (etat === 'insuffisant') assert.ok(await vitrine.locator('[data-vitrine-acheter]').isDisabled());
      if (etat === 'manquante') assert.equal(await vitrine.locator('button').count(), 0);
      if (etat === 'achat') {
        await vitrine.locator('[data-vitrine-acheter]').click();
        await vitrine.locator('[data-vitrine-basculer="afficher"]').click();
        await vitrine.locator('[data-vitrine-basculer="retirer"]').waitFor();
        await page.screenshot({ path: `.cache/vitrine-mobile/${width}x${height}.png` });
      }
      const close = await page.getByRole('button', { name: 'Fermer la fiche', exact: true }).boundingBox();
      assert.ok(close && close.y >= 0 && close.y + close.height <= height + 1, 'Fermer reste visible');
      assert.deepEqual(errors, []);
      console.log(`${width}×${height} ${etat} : vitrine ${Math.round(dims.width)}×${Math.round(dims.height)} px`);
    }
    await page.close();
  }
} finally { await browser?.close(); await server.close(); }
