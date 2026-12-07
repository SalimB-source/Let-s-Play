import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import chromiumBinaire from '@sparticuz/chromium';

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
let browser;
try {
  const { HoverCardPreview, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const ids = ['scalde-des-runes', 'garde-du-voile'];
  const previews = ['', 'catalogue', 'appui-long', 'annonce', 'graveyard'].flatMap(variante => ids.map(id => renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: cardById(id), variante })))).join('');
  const mulligan = ['tojiro-le-pourfendeur', 'feriel'].map((id, index) => renderToStaticMarkup(React.createElement(RPG_RENDU_MOBA.CarteMulligan, { carte: cardById(id), index, onBasculer() {} }))).join('');
  const files = ['effet-icons.css', 'rpg-cadre-carte.css', 'rpg-eclair-activation.css', 'rpg-spirale-reponse.css', 'rpg-activation-description.css', 'rpg-battle.css', 'rpg-mobile.css', 'rpg-mana-essai.css', 'rpg-moba.css', 'rpg-or.css'];
  const css = (await Promise.all(files.map(f => readFile(new URL(`../src/games/${f}`, import.meta.url), 'utf8')))).join('\n');
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await chromiumBinaire.executablePath(), headless: true, args: chromiumBinaire.args.filter(arg => arg !== '--single-process') });
  for (const [width, height] of [[1440, 900], [844, 390], [390, 844]]) for (const moba of [false, true]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 900, reducedMotion: 'reduce' });
    await page.route('**/*', route => route.abort());
    await page.setContent(`<div class="rpg-battle${width < 900 ? ' rpg-battle--touch' : ''}${moba ? ' rpg-battle--moba' : ''}"><div class="${moba ? 'moba' : 'fixture-duel'}"><div class="fixture-mulligan">${mulligan}</div><div class="fixture-previews">${previews}</div></div></div>`);
    await page.addStyleTag({ content: css });
    // Isolate faces from the full-screen game layout without changing their markers.
    await page.addStyleTag({ content: `.rpg-battle { position: static !important; } .fixture-mulligan { display:flex; gap:40px; padding:30px; } .fixture-mulligan .rpg-mulligan__card { width:160px; flex:none; } .fixture-previews { display:flex; flex-wrap:wrap; gap:30px; } .fixture-previews .rpg-hover-card-preview { display:grid !important; position:relative !important; inset:auto !important; width:340px !important; max-height:none !important; } .fixture-previews .rpg-hover-card-preview__face { width:180px !important; } *,*::before,*::after { animation:none !important; transition:none !important; }` });
    for (const face of await page.locator('.rpg-hover-card-preview__face').all()) {
      const badge = face.locator('.rpg-card__effet-badge');
      assert.equal(await badge.count(), 1);
      const metrics = await badge.evaluate(b => {
        const r = b.getBoundingClientRect(), svg = b.querySelector('svg').getBoundingClientRect(), f = b.parentElement.getBoundingClientRect();
        return { width:r.width, height:r.height, svgWidth:svg.width, svgHeight:svg.height, inside:svg.x >= f.x && svg.right <= f.right && svg.y >= f.y && svg.bottom <= f.bottom, pointer:getComputedStyle(b).pointerEvents };
      });
      assert.equal(metrics.width, 48); assert.equal(metrics.height, 48);
      assert.ok(metrics.svgWidth >= 38 && metrics.svgHeight >= 42);
      assert.ok(metrics.inside, `badge dans la face (${width}, MOBA=${moba})`);
      assert.equal(metrics.pointer, 'none');
    }
    for (const card of await page.locator('.rpg-mulligan__card').all()) {
      const metrics = await card.evaluate(c => {
        const cout = c.querySelector('.rpg-mana-cost'), effet = c.querySelector('.rpg-card-icone');
        const cr = cout.getBoundingClientRect(), er = effet.getBoundingClientRect();
        return { coutTop:cr.top, effetTop:er.top, position:getComputedStyle(cout).position };
      });
      assert.equal(metrics.position, 'absolute');
      assert.ok(Math.abs(metrics.coutTop - metrics.effetTop) <= 1, `pièce et première pierre alignées : ${JSON.stringify(metrics)} (${width}, MOBA=${moba})`);
    }
    await page.close();
  }
  console.log('Previews : éclair et réponse agrandis ; mulligan : coût aligné, en Duel et Conquête sur PC et mobile.');
} finally {
  await browser?.close();
  await vite.close();
}
