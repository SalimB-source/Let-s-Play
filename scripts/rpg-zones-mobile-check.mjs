/** Géométrie et clic réel des zones entre l’or et les PV sur le duel tactile. */
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';

const entree = '/__zones-mobile-check.js', virtuel = '\0zones-mobile-check';
const server = await createServer({ configFile: false, base: '/', logLevel: 'error', server: { host: '0.0.0.0', port: 0, allowedHosts: true }, plugins: [react(), {
  name: 'zones-mobile-check',
  resolveId(id) { if (id === entree) return virtuel; },
  load(id) {
    if (id !== virtuel) return;
    return `import '/src/styles.css';
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import Page from '/src/games/RpgDuelPage.jsx';
      import { rpgNouveauDuel } from '/src/games/rpgDuel.js';
      const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true, rng: () => .99 });
      Object.assign(d, { numeroTour: 8, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 1234, main: [], manaChoixEnAttente: null, deck: Array(23).fill('chien-du-guet'), cimetiere: side === 'joueur' ? ['chien-du-guet', 'viking-des-neiges'] : [] });
      window.intentions = [];
      createRoot(document.getElementById('root')).render(React.createElement(Page, { pvp: { vue: d, seq: 1, onIntention: async i => { window.intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } }));`;
  },
  configureServer(vite) {
    vite.middlewares.use(async (req, res, next) => {
      if (req.url !== '/__zones-mobile-check') return next();
      try {
        res.setHeader('Content-Type', 'text/html');
        res.end(await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="${entree}"></script></body></html>`));
      } catch (error) { next(error); }
    });
  },
}] });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(), args: serverlessChromium.args.filter(arg => arg !== '--single-process'), headless: true });
  for (const [width, height, mobile] of [[320, 740, true], [390, 844, true], [768, 1024, true], [844, 390, true], [667, 375, true], [1280, 800, false]]) {
    if (process.env.RPG_ZONES_LANDSCAPE_ONLY && height > width) continue;
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile });
    const page = await context.newPage(); page.setDefaultTimeout(15000);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__zones-mobile-check`);
    await page.locator('.rpg-wizard-plate--joueur').waitFor();
    const offset = await page.locator('.card-table').evaluate(el => getComputedStyle(el).getPropertyValue('--rpg-ligne-milieu-decalage').trim());
    assert.equal(offset, mobile ? '10px' : '', 'décalage de la ligne centrale uniquement sur mobile');
    if (mobile && height > width) {
      const translation = await page.locator('.card-row--ennemi').evaluate(el => getComputedStyle(el, '::after').translate);
      assert.equal(translation, '0px 10px', 'filet central descendu de dix pixels');
    }
    for (const camp of ['joueur', 'ennemi']) {
      const avatar = page.locator(`.rpg-wizard-plate--${camp} .rpg-wizard-plate__avatar`);
      const img = avatar.locator(':scope > img');
      console.log('Avatar', camp, await img.getAttribute('src'));
      await img.evaluate(el => el.decode()).catch(error => { throw new Error(`Avatar ${camp} non chargé : ${error.message}`); });
      const dessin = await avatar.evaluate(el => {
        const image = el.querySelector(':scope > img');
        const css = getComputedStyle(image), cadre = getComputedStyle(el, '::before');
        const rect = image.getBoundingClientRect();
        return { source: image.getAttribute('src'), fit: css.objectFit, rayon: css.borderRadius,
          position: css.objectPosition, clip: css.clipPath, masque: css.maskImage,
          cadreRond: cadre.content !== 'none' && cadre.borderRadius !== '0px',
          largeur: rect.width, hauteur: rect.height };
      });
      assert.doesNotMatch(dessin.source, /sablier-story\/(avatars|stands)\//, 'illustration originale, pas une tête découpée');
      assert.equal(dessin.fit, 'contain', 'peinture entière sans recadrage');
      assert.equal(dessin.position, '50% 50%');
      assert.equal(dessin.rayon, '0px', 'avatar carré');
      assert.equal(dessin.clip, 'none');
      assert.equal(dessin.masque, 'none');
      assert.equal(dessin.cadreRond, false, 'plus de médaillon circulaire');
      assert.ok(Math.abs(dessin.largeur - dessin.hauteur) <= 1, 'cadre carré sans déformation');
    }
    if (!mobile) {
      assert.equal(await page.locator('.rpg-zones-mobile').first().isVisible(), false, 'pas de doublon sur PC');
      assert.equal(await page.locator('.rpg-card-piles--player .rpg-card-pile__stack').count(), 2, 'piles PC conservées');
      assert.ok(await page.locator('.rpg-card-piles--player .rpg-card-pile--graveyard img').isVisible());
      await context.close(); continue;
    }
    for (const camp of ['joueur', 'ennemi']) {
      const plaque = page.locator(`.rpg-wizard-plate--${camp}`);
      const m = await plaque.evaluate(el => {
        const rect = e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
        return {
          gold: rect(el.querySelector('.rpg-gold-counter')), zones: rect(el.querySelector('.rpg-zones-mobile')),
          hp: rect(el.querySelector('.rpg-jauge-vie__rond')), avatar: rect(el.querySelector('.rpg-wizard-plate__avatar')),
          grave: rect(el.querySelector('.rpg-zones-mobile__cimetiere')), nested: el.querySelectorAll('button button').length,
          counts: [...el.querySelectorAll('.rpg-zones-mobile__zone b')].map(e => e.textContent),
        };
      });
      console.log(`${width}×${height} ${camp}: ${JSON.stringify(m)}`);

      const deck = plaque.locator('.rpg-zones-mobile__deck');
      assert.equal(await deck.locator('img, [data-card-id]').count(), 0, 'aucune carte du deck révélée');
      assert.equal(await deck.locator('.rpg-card-pile__card--back').count(), 3);
      const dos = await deck.locator('.rpg-card-pile__card--top').evaluate(el => ({ background: getComputedStyle(el).backgroundImage, w: el.getBoundingClientRect().width, h: el.getBoundingClientRect().height }));
      assert.match(dos.background, /url\(/, 'même dos illustré que sur PC');
      assert.ok(dos.w >= 16 && dos.h >= 20, 'pile miniature visible');
      const graveImg = plaque.locator('.rpg-zones-mobile__cimetiere img');
      assert.equal(await graveImg.count(), camp === 'joueur' ? 1 : 0);
      if (camp === 'joueur') {
        await graveImg.evaluate(img => img.decode());
        assert.ok(await graveImg.isVisible(), 'dernière carte du cimetière visible');
        assert.match(await graveImg.getAttribute('src'), /viking-des-neiges\.jpg/);
      }
      assert.equal(m.nested, 0); assert.deepEqual(m.counts, [camp === 'joueur' ? '2' : '0', '23']);
      assert.ok(m.grave.width >= 28 && m.grave.height >= 44, 'cible de cimetière tactile');
      if (height > width) {
        assert.ok(m.gold.right <= m.zones.x + 1, 'zones après le coffre');
        assert.ok(m.zones.right <= m.hp.x + 1, 'zones avant les PV');
      } else {
        assert.ok(m.gold.bottom <= m.zones.y + 1, 'zones sous le coffre');
        assert.ok(m.zones.bottom <= m.hp.y + 1, 'zones avant les PV');
      }
      for (const r of [m.gold, m.zones, m.hp]) assert.ok(r.x >= 0 && r.right <= width + 1 && r.y >= 0 && r.bottom <= height + 1, 'repères dans l’écran');
      await plaque.locator('.rpg-zones-mobile__cimetiere').click();
      await page.getByRole('dialog', { name: /Cimetière de/ }).waitFor();
      if (camp === 'joueur') assert.equal(await page.locator('.rpg-graveyard-carousel__item').count(), 2);
      else assert.equal(await page.locator('.rpg-graveyard-carousel__item').count(), 0, 'cimetière vide consultable');
      await page.getByRole('button', { name: 'Fermer le cimetière', exact: true }).click();
      await plaque.locator('.rpg-zones-mobile__cimetiere').focus();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog', { name: /Cimetière de/ }).waitFor();
      await page.getByRole('button', { name: 'Fermer le cimetière', exact: true }).click();
    }
    for (const reserve of await page.locator('.rpg-ascension-zone').all()) {
      const r = await reserve.boundingBox();
      assert.ok(r && r.y >= 0 && r.y + r.height <= height + 1, 'réserve visible dans l’écran');
      await reserve.click();
      await page.getByRole('button', { name: 'Fermer la réserve d’Ascension' }).click();
    }
    assert.deepEqual(await page.evaluate(() => window.intentions), [], 'consulter un cimetière ne cible ni ne joue aucune action');
    if (process.env.RPG_ZONES_CAPTURE && width === 390) await page.screenshot({ path: process.env.RPG_ZONES_CAPTURE });
    await context.close();
  }
  console.log('Zones mobiles : ordre or → cimetière/deck → PV, compteurs, consultation et clavier OK.');
} finally { await browser?.close(); await server.close(); }
