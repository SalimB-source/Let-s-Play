// Géométrie calculée avec les vraies feuilles de style, sur bureau et mobile.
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
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
      <div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-mode-mana="essai" data-scene="duel"><div class="card-table">
      <div class="rpg-wizard-plate rpg-wizard-plate--joueur"><span class="rpg-gold-counter">🪙 12</span></div>
      <div class="card-row card-row--equipe" data-lignes="true">
        <span id="col1" style="grid-column:1;grid-row:1;width:100%;height:1px"></span><span id="col2" style="grid-column:2;grid-row:1;width:100%;height:1px"></span>
        <span class="rpg-empreinte-large" id="empreinte" data-ligne="front" style="--case-col:1;--largeur-cases:2"></span>
        <button class="rpg-card rpg-card--img" id="large" data-largeur-cases="2" data-ligne="front" style="--case-col:1;--largeur-cases:2"></button>
        <span id="col3" style="grid-column:3;grid-row:2;width:100%;height:1px"></span>
        <span class="rpg-empreinte-large" id="empreinte3" data-ligne="fond" style="--case-col:2;--largeur-cases:3"></span>
        <span class="rpg-card-prison" id="large3" data-largeur-cases="3" data-ligne="fond" style="--case-col:2;--largeur-cases:3"><button class="rpg-card rpg-card--img" data-largeur-cases="3"></button><button class="rpg-card__arme-derriere"></button></span>
        <button class="rpg-card rpg-card--img rpg-card--site" data-ligne="fond" style="--case-col:1"><span class="rpg-site-cube"><span class="rpg-site-cube__face"><img></span></span></button>
      </div></div></div>`);
    const result = await page.evaluate(() => {
      const row = document.querySelector('.card-row');
      const card = document.querySelector('#large');
      const cube = document.querySelector('.rpg-site-cube');
      const grid = getComputedStyle(row);
      const widthCol = parseFloat(grid.gridTemplateColumns.split(' ')[0]);
      const gap = parseFloat(grid.columnGap);
      const r = card.getBoundingClientRect(), rr = row.getBoundingClientRect(), site = cube.getBoundingClientRect();
      const align = getComputedStyle(row).justifyContent;
      const gold = document.querySelector('.rpg-gold-counter').getBoundingClientRect();
      const plate = document.querySelector('.rpg-wizard-plate').getBoundingClientRect();
      const siteCard = cube.closest('.rpg-card');
      const rect3 = document.querySelector('#large3').getBoundingClientRect();
      const footprint3 = document.querySelector('#empreinte3').getBoundingClientRect();
      return { widthCol, rect3: { width: rect3.width, center: rect3.left + rect3.width/2 }, footprint3: { width: footprint3.width, center: footprint3.left + footprint3.width/2 }, footprint: document.querySelector('#empreinte').getBoundingClientRect().width, largeur: parseFloat(getComputedStyle(card).width), centre: card.offsetLeft + card.offsetWidth / 2, span: widthCol * 2 + gap,
        gold: {width: gold.width, height: gold.height, left: gold.left, right: gold.right, top: gold.top, bottom: gold.bottom}, plate: {left:plate.left, right:plate.right, top:plate.top, bottom:plate.bottom}, ratioSite: cube.offsetWidth / cube.offsetHeight, rotation: getComputedStyle(cube).transform, cardTransform: getComputedStyle(siteCard).transform, align, debut: document.querySelector('#col1').offsetLeft, fin: document.querySelector('#col2').offsetLeft + document.querySelector('#col2').offsetWidth };
    });
    assert.ok(Math.abs(result.largeur / result.widthCol - 1) < .03 && Math.abs(result.footprint - result.span) < 2, JSON.stringify(result));
    assert.ok(Math.abs(result.rect3.width - result.widthCol) < 2 && Math.abs(result.rect3.center - result.footprint3.center) < 2 && Math.abs(result.footprint3.width - (result.span + result.widthCol + parseFloat(await page.evaluate(() => getComputedStyle(document.querySelector('.card-row')).columnGap)))) < 2, JSON.stringify(result));
    assert.ok(Math.abs(result.centre - (result.debut + result.fin) / 2) < 2, JSON.stringify(result));
    assert.ok(Math.abs(result.ratioSite - 1) < .03, JSON.stringify(result));
    assert.ok(result.gold.width > 0 && result.gold.height > 0, JSON.stringify(result));
    assert.ok(result.gold.left >= result.plate.left && result.gold.right <= result.plate.right && result.gold.top >= result.plate.top && result.gold.bottom <= result.plate.bottom, JSON.stringify(result));
    await page.close();
  }
  console.log('Site carré, carte deux cases centrée et compteur d’or : géométrie vérifiée sur ordinateur et mobile.');
} finally { await browser.close(); }
