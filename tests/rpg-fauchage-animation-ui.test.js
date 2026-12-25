import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { createServer } from 'vite';
import { positionsCasesFauchage, fauchagesCombat } from '../src/games/rpgFauchageAnimation.js';
import { coupsVisuels } from '../src/games/rpgCoups.js';

const css = readFileSync(new URL('../src/games/rpg-coups.css', import.meta.url), 'utf8');
test('la lame balaye trois colonnes sur mobile et PC, ne bloque aucun clic et respecte les mouvements réduits', async () => {
  const server = await createServer({ configFile: false, server: { port: 0, hmr: false }, optimizeDeps: { noDiscovery: true }, appType: 'custom', logLevel: 'error' });
  let browser;
  try {
    await server.listen();
    const origine = `http://localhost:${server.httpServer.address().port}`;
    browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
    const page = await browser.newPage();
    await page.goto(`${origine}/src/games/rpg-coups.css?direct`);
    for (const width of [390, 1024]) {
      await page.setViewport({ width, height: 720 });
      await page.evaluate((html) => { document.body.innerHTML = html; }, `<style>${css}
        body{margin:0}
        #table{position:relative;margin:40px 20px;width:calc(100% - 40px);max-width:900px;height:520px}
        .rpg-creature-slots--ennemi{position:absolute;inset:50px 12px auto;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
        button{height:140px}
        #source{position:absolute;left:30%;top:310px;width:20%;height:140px}
      </style><div id="table"><div class="rpg-creature-slots--ennemi">${[1, 2, 3, 4].map((i) => `<button data-creature-slot="${i}">${i}</button>`).join('')}</div><div id="source"></div><canvas class="rpg-coups"></canvas></div>`);
      const table = await page.$('#table');
      const cases = await page.evaluate(positionsCasesFauchage, table);
      const avant = await page.evaluate(() => {
        const t = document.querySelector('#table').getBoundingClientRect();
        return [['a', '#source'], ['b', '[data-creature-slot="2"]']].map(([entityId, selector]) => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return { entityId, left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height };
        });
      });
      avant.casesFauchage = cases;
      const fauchages = fauchagesCombat([{ type: 'fauchage', id: width, source: { entiteId: 'a' },
        cible: { entiteId: 'b', cote: 'sorcier', emplacement: 1 } }], avant);
      const effet = coupsVisuels([], { rectDe: () => null, fauchages });
      const colonnes = await page.evaluate(async (effet, cases) => {
        const { preparerCoups, dessinerCoups, DUREE_COUPS } = await import('/src/games/rpgCoups.js');
        const toile = document.querySelector('canvas');
        const w = toile.width = toile.clientWidth, h = toile.height = toile.clientHeight;
        const ctx = toile.getContext('2d', { willReadFrequently: true });
        const etat = preparerCoups(effet, { w, h, densite: 1 });
        const eclat = cases.map(() => 0);
        for (let ms = 0; ms < 420; ms += 16) {
          dessinerCoups(ctx, etat, ms);
          cases.forEach((c, i) => {
            const d = ctx.getImageData(c.left + c.width * .3, c.top, c.width * .4, c.height).data;
            let clairs = 0;
            for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 200 && Math.min(d[k], d[k + 1], d[k + 2]) > 180) clairs += 1;
            eclat[i] = Math.max(eclat[i], clairs / (d.length / 4));
          });
        }
        dessinerCoups(ctx, etat, DUREE_COUPS);
        const reste = ctx.getImageData(0, 0, w, h).data.reduce((m, v, k) => (k % 4 === 3 ? Math.max(m, v) : m), 0);
        return { eclat, reste };
      }, effet, cases);
      assert.ok(colonnes.eclat.slice(0, 3).every((v) => v > .1), `lame claire sur les trois colonnes (${colonnes.eclat})`);
      assert.ok(colonnes.eclat[3] < .08, `rien que des étincelles sur la quatrième colonne (${colonnes.eclat})`);
      assert.ok(colonnes.reste < 8, `la table est rendue intacte à la fin (${colonnes.reste})`);
      const clique = await page.evaluate(() => {
        const target = document.querySelector('[data-creature-slot="2"]');
        const r = target.getBoundingClientRect();
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === target;
      });
      assert.equal(clique, true, 'la toile laisse passer le ciblage tactile et souris');
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      assert.equal(await page.$eval('.rpg-coups', (e) => getComputedStyle(e).display), 'none');
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
      await table.dispose();
    }
  } finally { await browser?.close(); await server.close(); }
});
