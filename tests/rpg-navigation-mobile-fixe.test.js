import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const css = [...source.matchAll(/import '\.\/(.*\.css)'/g)].map(([, file]) =>
  readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8')).join('\n');
const onglets = [
  ['jouer', 'Jouer'], ['', 'Deck'], ['souk', 'Souk'], ['', 'Catalogue'], ['progression', 'Progression'],
  ['apprendre', 'Apprendre à jouer'], ['profil', 'Profil'], ['', 'Paramètres'],
  ['messagerie', 'Messagerie'],
];

test('navigation moderne : neuf onglets accessibles, cibles tactiles et ancrage indépendant de la page', async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
  try {
    const page = await browser.newPage();
    for (const [width, height] of [[320, 568], [360, 800], [390, 844], [568, 320], [600, 900], [601, 400], [667, 375], [844, 390], [1000, 700], [1440, 900]]) {
      await page.setViewport({ width, height, isMobile: width <= 1000, hasTouch: width <= 1000 });
      await page.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style>
        <div class="rpg-battle"><section class="rpg-mode-menu rpg-interface--modern rpg-mode-menu--jouer"><div class="rpg-mode-menu__content">
        <header class="rpg-mode-menu__header"><nav class="rpg-mode-menu__switch">${onglets.map(([classe, label]) => `<button class="${classe ? `rpg-mode-menu__${classe}` : ''}" aria-label="${label}">${classe !== 'jouer' ? '<span class="rpg-mode-menu__icone-3d" aria-hidden="true">◈</span>' : ''}<span class="${classe === 'apprendre' ? 'rpg-mode-menu__apprendre-texte' : 'rpg-mode-menu__onglet-libelle'}">${label}</span></button>`).join('')}</nav></header>
        <main style="min-height:2200px">Contenu défilant</main><footer class="rpg-mode-menu__footer">Fin</footer></div></section></div>`);
      const inspecter = () => page.evaluate(() => {
        const nav = document.querySelector('nav');
        const rect = nav.getBoundingClientRect();
        return { top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right,
          scrollWidth: nav.scrollWidth, width: nav.clientWidth, scrollLeft: nav.scrollLeft,
          boutons: [...nav.querySelectorAll('button')].map(b => {
            const r = b.getBoundingClientRect();
            const label = b.querySelector('span:last-child');
            return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height,
              label: label.textContent, labelHeight: [label.clientHeight, label.scrollHeight], labelWidth: [label.clientWidth, label.scrollWidth], labelVisible: label.scrollWidth <= label.clientWidth + 1 && label.scrollHeight <= label.clientHeight + 1 };
          }) };
      });
      const avant = await inspecter();
      assert.equal(avant.boutons.length, 9);
      if (width > 600) assert.ok(avant.scrollWidth <= avant.width, `${width} : aucun débordement horizontal`);
      else assert.ok(avant.scrollWidth > avant.width, `${width} : les onglets gardent leurs libellés et défilent dans la barre`);
      for (const b of avant.boutons) {
        assert.ok(b.top >= avant.top - 1 && b.bottom <= avant.bottom + 1, `${width} : onglet dans la barre`);
        if (width > 600) assert.ok(b.left >= avant.left - 1 && b.right <= avant.right + 1, `${width} : onglet entièrement visible`);
        assert.ok(b.width >= 44 && b.height >= 44, `${width} : cible tactile`);
        if (width <= 1000) assert.ok(b.labelVisible, `${width} : libellé non rogné ${JSON.stringify(b)}`);
      }
      await page.evaluate(() => {
        document.querySelector('.rpg-mode-menu').scrollTop = 500;
        document.querySelector('nav').scrollLeft = 300;
      });
      const apres = await inspecter();
      assert.equal(apres.top, avant.top, `${width} : barre fixe verticalement`);
      assert.equal(apres.bottom, height, `${width} : ancrage au bas de l’écran`);
      if (width > 600) assert.equal(apres.scrollLeft, 0, `${width} : barre non défilante`);
      else assert.ok(apres.scrollLeft > 0, `${width} : les derniers onglets sont accessibles par défilement`);
      await page.evaluate(() => {
        window.ongletsCliques = [];
        document.querySelectorAll('nav button').forEach((b, i) => b.addEventListener('click', () => window.ongletsCliques.push(i)));
      });
      for (let i = 0; i < onglets.length; i++) await page.click(`nav button:nth-child(${i + 1})`);
      assert.deepEqual(await page.evaluate(() => window.ongletsCliques), onglets.map((_, i) => i), `${width} : tous les onglets cliquables`);
    }
  } finally { await browser.close(); }
});
