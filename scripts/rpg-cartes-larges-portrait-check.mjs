// Géométrie réelle du Duel, avec les feuilles chargées dans l'ordre de la page.
// RPG_TEST_CHROMIUM peut désigner un navigateur compatible Playwright.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const pageSource = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const feuilles = [...pageSource.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m => m[1]);
const cssGlobal = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const css = [cssGlobal, ...await Promise.all(feuilles.map(nom => readFile(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')))].join('\n');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [largeur, hauteur, touch] of [[360, 800, true], [390, 844, true], [844, 390, true], [1280, 720, false]]) {
    const context = await browser.newContext({ viewport: { width: largeur, height: hauteur }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
    const page = await context.newPage();
    for (const cases of [2, 3]) for (const prison of [false, true]) {
      await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
      <div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-scene="duel" data-mode-mana="essai"><div class="card-table">
        <div class="card-row card-row--equipe" data-lignes="true">
          <div class="rpg-creature-slots">${Array.from({length: 4}, (_, i) => `<div class="rpg-creature-slot" style="--case-col:${i+1}" data-ligne="front"></div>`).join('')}</div>
          ${prison ? `<div class="rpg-card-prison rpg-card-avec-arme" data-largeur-cases="${cases}" data-ligne="front" style="--case-col:1;--largeur-cases:${cases}"><button class="rpg-card__arme-derriere" style="--rpg-arme-index:0" onclick="window.clicArme=(window.clicArme||0)+1"></button><button class="rpg-card__arme-derriere" style="--rpg-arme-index:1" onclick="window.clicArme=(window.clicArme||0)+1"></button><div class="rpg-card rpg-card--img" data-largeur-cases="${cases}"></div></div>` : `<div class="rpg-card rpg-card--img" data-largeur-cases="${cases}" data-ligne="front" style="--case-col:1;--largeur-cases:${cases}"></div>`}
          <div class="rpg-card rpg-card--img voisin" data-ligne="front" style="--case-col:${cases + 1}"></div>
        </div>
      </div></div>`);
      const m = await page.evaluate(() => {
        window.clicArme = 0;
        const slot = [...document.querySelectorAll('.rpg-creature-slot')].map(el => el.getBoundingClientRect());
        const block = document.querySelector('.card-row > [data-largeur-cases]');
        const rect = block.getBoundingClientRect(); const voisin = document.querySelector('.voisin').getBoundingClientRect();
        const style = getComputedStyle(block);
        const face = block.querySelector(':scope > .rpg-card');
        const armes = [...block.querySelectorAll(':scope > .rpg-card__arme-derriere')].map(el => {
          const r = el.getBoundingClientRect();
          let point = null;
          for (let y = Math.max(0, Math.ceil(r.top)); y < Math.min(innerHeight, r.bottom) && !point; y += 2) {
            for (let x = Math.max(0, Math.ceil(r.left)); x < Math.min(innerWidth, r.right); x += 2) {
              if (document.elementFromPoint(x, y) === el) { point = {x, y}; break; }
            }
          }
          return { width: el.offsetWidth, height: el.offsetHeight, point };
        });
        return { slot: slot.map(r => ({ left: r.left, right: r.right, width: r.width })), rect: {left: rect.left, right: rect.right, width: rect.width}, voisin: {left: voisin.left}, grid: style.gridColumn, cssWidth: block.offsetWidth, childWidth: face?.offsetWidth, height: block.offsetHeight, armes };
      });
      const expected = m.slot[cases - 1].right - m.slot[0].left;
      const label = `${largeur}×${hauteur}, ${cases} cases${prison ? ', prison' : ''}`;
      assert.ok(Math.abs(m.cssWidth - expected) < 1.5, `${label} : largeur ${m.cssWidth}, attendue ${expected}`);
      if (prison) {
        assert.ok(Math.abs(m.childWidth - m.cssWidth) < 1, `${label} : face et prison même largeur`);
        assert.equal(m.armes.length, 2);
        for (const arme of m.armes) {
          assert.ok(Math.abs(arme.width - m.cssWidth * .92) < 2, `${label} : largeur de l'arme`);
          assert.ok(Math.abs(arme.height - m.height * .92) < 2, `${label} : hauteur de l'arme`);
          assert.ok(arme.point, `${label} : arme accessible au clic`);
          await page.mouse.click(arme.point.x, arme.point.y);
        }
        assert.equal(await page.evaluate(() => window.clicArme), 2, `${label} : chaque arme est consultable`);
      }
      assert.ok(m.rect.right <= m.voisin.left + 1, `${label} : aucun chevauchement du voisin`);
    }
    await context.close();
  }
  console.log('Cartes larges : géométrie portrait, paysage et desktop vérifiée.');
} finally { await browser.close(); }
