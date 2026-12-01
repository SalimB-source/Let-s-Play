// Contrôle les proportions du vrai style de vol avec les feuilles du Duel.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const source = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const feuilles = [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m => m[1]);
const cssGlobal = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
const css = [cssGlobal, ...await Promise.all(feuilles.map(nom => readFile(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')))].join('\n');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, height, touch] of [[1280, 720, false], [390, 844, true], [844, 390, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'no-preference' });
    await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
      <div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-scene="duel" data-mode-mana="essai"><div class="card-table"><div class="rpg-hand">
        <button class="rpg-hand__card rpg-hand__card--img rpg-card-flight is-flying" style="left:40px;top:180px;width:80px;height:100px;--rpg-flight-dx:180px;--rpg-flight-dy:-100px;--rpg-flight-scale:1.4"></button>
      </div></div></div>`);
    const mesures = await page.locator('.rpg-card-flight').evaluate(el => {
      const animation = el.getAnimations().find(a => a.animationName === 'rpg-card-flight-to-table');
      if (!animation) return null;
      animation.pause();
      return [0, 95, 313, 679].map(time => {
        animation.currentTime = time;
        const matrix = new DOMMatrix(getComputedStyle(el).transform);
        const rect = el.getBoundingClientRect();
        return { scaleX: matrix.a, scaleY: matrix.d, ratio: rect.width / rect.height, width: el.offsetWidth, height: el.offsetHeight };
      });
    });
    assert.ok(mesures, `${width}×${height} : animation présente`);
    for (const m of mesures) {
      assert.ok(Math.abs(m.scaleX - m.scaleY) < .001, `${width}×${height} : échelle uniforme`);
      assert.ok(Math.abs(m.ratio - .8) < .01, `${width}×${height} : proportions conservées (${m.ratio})`);
      assert.equal(m.width, 80); assert.equal(m.height, 100);
    }
    await page.close();
  }
  console.log('Vol des cartes : proportions conservées pendant chaque étape sur ordinateur et mobile.');
} finally { await browser.close(); }
