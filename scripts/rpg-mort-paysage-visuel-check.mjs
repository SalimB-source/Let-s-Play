// Vérifie les proportions réelles du fantôme pendant les animations de mort.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const source = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const feuilles = [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m => m[1]);
const css = [await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
  ...await Promise.all(feuilles.map(nom => readFile(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')))].join('\n');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, height, touch] of [[1280, 720, false], [390, 844, true], [844, 390, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'no-preference' });
    await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
      <div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-mode-mana="essai"><div class="card-table">
      <div class="rpg-card-destruction-fx" style="left:20px;top:20px;width:240px;height:120px"><img class="rpg-card-destruction-fx__fond"><img class="rpg-card-destruction-fx__art is-paysage is-prolonge"></div>
      <div class="rpg-card-destruction-fx is-burning" style="left:20px;top:160px;width:280px;height:120px"><img class="rpg-card-destruction-fx__fond"><img class="rpg-card-destruction-fx__art is-paysage"></div>
      </div></div>`);
    for (const [i, attendu] of [[0, 'cover'], [1, 'contain']]) {
      const mesures = await page.locator('.rpg-card-destruction-fx').nth(i).evaluate(el => {
        const animation = el.getAnimations().find(a => ['rpg-card-destroy', 'rpg-card-burn'].includes(a.animationName));
        if (!animation) return null;
        animation.pause();
        const art = el.querySelector('.rpg-card-destruction-fx__art');
        const fond = el.querySelector('.rpg-card-destruction-fx__fond');
        return [0, 200, 500, 700].map(time => {
          animation.currentTime = time;
          const r = el.getBoundingClientRect();
          return { ratio: r.width / r.height, original: el.offsetWidth / el.offsetHeight,
            fit: getComputedStyle(art).objectFit, fond: getComputedStyle(fond).objectFit };
        });
      });
      assert.ok(mesures);
      for (const m of mesures) {
        assert.ok(Math.abs(m.ratio - m.original) < .01, `${width}×${height} : proportions conservées`);
        assert.equal(m.fit, attendu);
        assert.equal(m.fond, 'cover');
      }
    }
    await page.close();
  }
  console.log('Mort paysage : proportions conservées pendant l’animation sur ordinateur et mobile.');
} finally { await browser.close(); }
