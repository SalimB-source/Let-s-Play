// Géométrie des pièces avec les feuilles de style du Duel et de la Conquête.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const fichiers = ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx'];
const imports = (await Promise.all(fichiers.map(n => readFile(new URL(`../src/games/${n}`, import.meta.url), 'utf8'))))
  .flatMap(source => [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m => m[1]));
const feuilles = [...new Set(imports)];
const css = [await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
  ...await Promise.all(feuilles.map(n => readFile(new URL(`../src/games/${n}`, import.meta.url), 'utf8')))].join('\n');
const svg = await readFile(new URL('../public/images/sablier-piece-or.svg', import.meta.url), 'utf8');
const piece = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const counter = (n) => `<span class="rpg-gold-counter"><img class="rpg-gold-counter__piece" src="${piece}"><strong class="rpg-gold-counter__montant">${n}</strong></span>`;
const cost = (n) => `<span class="rpg-mana-cost rpg-mana-cost--or is-compact"><img class="rpg-mana-cost__piece" src="${piece}"><b>${n}</b></span>`;
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, height, touch] of [[1280, 720, false], [390, 844, true], [844, 390, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
      <div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-mode-mana="essai" data-scene="duel"><div class="card-table">
        <div class="rpg-wizard-plate rpg-wizard-plate--joueur">${counter(123)}</div>
        <div class="rpg-wizard-plate rpg-wizard-plate--ennemi">${counter(9)}</div>
        <div class="card-row card-row--equipe" data-lignes="true">
          <button class="rpg-card rpg-card--img" data-ligne="front" style="--case-col:1"><header class="rpg-card__title">${cost(12)}</header></button>
          <button class="rpg-card rpg-card--img rpg-card--site" data-ligne="fond" style="--case-col:1"><span class="rpg-site-cube"><span class="rpg-site-cube__face"></span></span><header class="rpg-card__title">${cost(4)}</header></button>
        </div>
        <button class="rpg-hand__card rpg-hand__card--img" style="position:absolute;left:20%;bottom:10%;width:95px;height:120px"><span class="rpg-hand__title">${cost(3)}</span></button>
      </div></div>`);
    const result = await page.evaluate(() => {
      const bounds = el => { const r = el.getBoundingClientRect(); const style = getComputedStyle(el); return { x:r.x, y:r.y, width:r.width, height:r.height, fontSize:parseFloat(style.fontSize), weight:parseInt(style.fontWeight, 10), display:style.display }; };
      return {
        counters: [...document.querySelectorAll('.rpg-gold-counter')].map(el => ({ badge:bounds(el), text:bounds(el.querySelector('strong')), image:bounds(el.querySelector('img')), loaded:el.querySelector('img').naturalWidth > 0 })),
        costs: [...document.querySelectorAll('.rpg-mana-cost')].map(el => ({ badge:bounds(el), text:bounds(el.querySelector('b')), image:bounds(el.querySelector('img')), loaded:el.querySelector('img').naturalWidth > 0, parent:bounds(el.closest('button')) })),
      };
    });
    for (const item of result.counters) {
      assert.ok(item.loaded && item.image.width >= 20 && item.text.fontSize >= 16 && item.text.weight >= 700, JSON.stringify(result));
      assert.ok(item.badge.x >= 0 && item.badge.x + item.badge.width <= width, JSON.stringify(result));
    }
    for (const item of result.costs) {
      assert.ok(item.loaded && item.badge.width >= 20 && item.badge.height >= 20 && item.text.weight >= 700, JSON.stringify(result));
      assert.ok(item.badge.x >= item.parent.x - 1 && item.badge.x + item.badge.width <= item.parent.x + item.parent.width + 1, JSON.stringify(result));
      assert.ok(item.text.x >= item.badge.x && item.text.x + item.text.width <= item.badge.x + item.badge.width, JSON.stringify(result));
    }
    if (process.env.RPG_GOLD_SCREENSHOTS) await page.screenshot({ path: `${process.env.RPG_GOLD_SCREENSHOTS}-${width}x${height}.png` });
    await page.close();
  }
  console.log('Pièces et réserves : lisibles sur les cartes et portraits, ordinateur et mobile.');
} finally { await browser.close(); }
