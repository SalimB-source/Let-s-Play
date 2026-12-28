import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import serverlessChromium, { inflate } from '@sparticuz/chromium';

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
let browser;
try {
  const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const css = (await Promise.all(['rpg-battle.css', 'rpg-cadre-carte.css', 'rpg-carte-moderne.css', 'effet-icons.css', 'rpg-apercu-lecture.css'].map(name => readFile(new URL(`../src/games/${name}`, import.meta.url), 'utf8')))).join('\n');
  let executablePath = process.env.RPG_TEST_CHROMIUM;
  const env = { ...process.env };
  if (!executablePath && process.platform === 'linux') {
    executablePath = await serverlessChromium.executablePath();
    const require = createRequire(import.meta.url);
    const archive = path.resolve(path.dirname(require.resolve('@sparticuz/chromium')), '../bin/al2023.tar.br');
    const lib = path.join(await inflate(archive), 'lib');
    env.LD_LIBRARY_PATH = [lib, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  }
  browser = await chromium.launch({ executablePath, env, headless: true, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  await mkdir('.cache/preview-type', { recursive: true });
  for (const [width, height] of [[1440, 900], [390, 844], [844, 390], [600, 300]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    // No requests to the deployed site are needed for a layout check.
    await page.route('**/*', route => route.abort());
    for (const pied of [false, true]) for (const long of [false, true]) {
      const carte = { ...cardById('chasseuse-de-braise'), ...(long ? { typeLine: 'Créature — Humaine · Vampire · Gardienne des anciens sanctuaires' } : {}) };
      const html = renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, variante: 'catalogue', motsClesSeuls: true }));
      await page.setContent(`<style>${css}</style><style>body { margin:0; background:#16121b; } *,*::before,*::after { animation:none !important; }</style><div class="rpg-card-peek rpg-card-peek--catalogue rpg-card-peek--centree"><div class="rpg-card-peek__panel">${html}</div><div class="rpg-card-peek__pied">${pied ? '<button>Actions de la carte</button>' : ''}</div></div>`);
      const layout = await page.evaluate(() => {
        const face = document.querySelector('.rpg-hover-card-preview__face');
        const type = document.querySelector('.rpg-hover-card-preview__creature-type');
        const f = face.getBoundingClientRect(), t = type.getBoundingClientRect();
        const fiche = document.querySelector('.rpg-card-peek');
        return { faceType: face.querySelector('.rpg-face-moderne__type')?.textContent,
          f: { x: f.x, y: f.y, right: f.right, bottom: f.bottom },
          t: { x: t.x, y: t.y, right: t.right, bottom: t.bottom, width: t.width },
          overflow: type.scrollWidth > type.clientWidth + 1,
          display: getComputedStyle(type).display,
          defile: getComputedStyle(fiche).overflowY === 'auto' && fiche.scrollHeight > fiche.clientHeight };
      });
      const contexte = `${width}×${height}, pied=${pied}, long=${long}`;
      assert.equal(layout.faceType, undefined, contexte);
      assert.notEqual(layout.display, 'none', contexte);
      assert.ok(layout.t.y >= layout.f.bottom + 4, `encart sous la face : ${contexte}`);
      assert.ok(layout.t.x >= layout.f.x - 1 && layout.t.right <= layout.f.right + 1, `largeur : ${contexte}`);
      assert.ok(layout.f.y >= -1 && (layout.t.bottom <= height + 1 || layout.defile), `hauteur : ${contexte} ${JSON.stringify(layout)}`);
      assert.ok(!layout.overflow, `type entier sans débordement : ${contexte}`);
    }
    await page.screenshot({ path: `.cache/preview-type/${width}x${height}.png` });
    await page.close();
  }
  console.log('✓ Genre de créature sous la preview : PC, portrait et paysage mobile, noms longs et pied d’actions (16 scénarios).');
} finally {
  await browser?.close();
  await vite.close();
}
