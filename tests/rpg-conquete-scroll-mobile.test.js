import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// Toute la cascade du produit : les anciennes règles ne se déclenchent
// qu'avec les media queries tactiles (pas avec un simple scrollTop jsdom).
const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const globalCss = ['styles.css', 'typography.css', 'theme.css'].map(file =>
  readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8')).join('\n');
const css = globalCss + '\n' + [...source.matchAll(/import '\.\/(.*\.css)'/g)].map(([, file]) =>
  readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8')).join('\n');

test('Conquête : un glissement tactile fait défiler la galerie et les étages, jusqu’en bas', async () => {
  const browser = await puppeteer.launch({
    executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(),
    args: chromium.args, headless: true,
  });
  try {
    const page = await browser.newPage();
    const cdp = await page.createCDPSession();
    for (const [width, height] of [[320, 568], [390, 844], [844, 390]]) {
      await page.setViewport({ width, height, isMobile: true, hasTouch: true });
      for (const mode of ['conquete-galerie', 'tours']) {
        // Coque immersive et structure des deux écrans, sans réseau ni WebGL.
        const contenu = mode === 'conquete-galerie'
          ? `<div class="rpg-free-tours">
              <div class="rpg-conquete-acces" role="group" aria-label="Accès rapide aux tours">
                <label for="tour-rapide">Choisir une tour</label>
                <div class="rpg-conquete-acces__controles"><select id="tour-rapide"><option>La Tour des Listes</option></select><button>Voir ↓</button></div>
              </div><h2>Conquête</h2>
              <div class="rpg-conquete-explorer"><div class="rpg-conquete-navigation">
                <div class="rpg-conquete-reprise" style="min-height:450px">Continuer</div>
                <ol class="rpg-conquete-navigation__liste">${Array.from({ length: 11 }, (_, i) => `<li><button>Tour ${i + 1}</button></li>`).join('')}</ol>
              </div><div class="rpg-conquete-explorer__apercu" style="min-height:600px">Aperçu</div></div></div>`
          : `<div class="rpg-story__detail"><button class="rpg-story__back">Retour aux tours</button>
              <div class="rpg-story-tour"><header class="rpg-story-tour__header">Tour</header>
              <div class="rpg-story-tour__floors">${Array.from({ length: 10 }, (_, i) => `<button class="rpg-story-floor">Étage ${i + 1}</button>`).join('')}</div></div></div>`;
        await page.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1">
          <style>${css}</style><body class="game-immersive-lock">
          <div class="rpg-battle is-immersive rpg-battle--touch"><section class="rpg-interface--modern rpg-mode-menu rpg-mode-menu--${mode}">
          <div class="rpg-mode-menu__content"><header class="rpg-mode-menu__header">Le Sablier
          <nav class="rpg-mode-menu__switch"><button>Jouer</button></nav></header>
          <main class="rpg-story rpg-story--solo rpg-mode-menu__play rpg-mode-menu__play--full">${contenu}<button id="fin">Fin du parcours</button></main>
          <footer class="rpg-mode-menu__footer">Fin</footer></div></section></div></body>`);
        const state = () => page.evaluate(() => {
          const menu = document.querySelector('.rpg-mode-menu');
          return { top: menu.scrollTop, max: menu.scrollHeight - menu.clientHeight,
            overflow: getComputedStyle(menu).overflowY,
            horizontal: menu.scrollWidth - menu.clientWidth };
        });
        if (mode === 'conquete-galerie') {
          const acces = await page.$eval('.rpg-conquete-acces', el => ({
            display: getComputedStyle(el).display, top: el.getBoundingClientRect().top,
            bottom: el.getBoundingClientRect().bottom,
            selectHeight: el.querySelector('select').getBoundingClientRect().height,
          }));
          if (width <= 700) {
            assert.equal(acces.display, 'grid');
            assert.ok(acces.top >= 0 && acces.bottom <= height - 64, `${width} : tours accessibles dès l’entrée`);
            assert.ok(acces.selectHeight >= 44, 'cible tactile suffisante');
          } else assert.equal(acces.display, 'none');
        }
        const before = await state();
        assert.equal(before.overflow, 'auto', `${width} ${mode} : coque déverrouillée`);
        assert.ok(before.max > 100, `${width} ${mode} : contenu dépassant la fenêtre`);
        assert.ok(before.horizontal <= 1, `${width} ${mode} : pas de débordement horizontal`);
        const swipe = async () => {
          const y = Math.round(height * .65);
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 25, y }] });
          for (let step = 1; step <= 10; step++) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 25, y: y - step * height * .045 }] });
            await new Promise(resolve => setTimeout(resolve, 20));
          }
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        };
        await swipe();
        await page.waitForFunction(() => document.querySelector('.rpg-mode-menu').scrollTop > 20);
        assert.ok((await state()).top > before.top + 20, `${width} ${mode} : vrai glissement tactile`);
        for (let i = 0; i < 25; i++) {
          const current = await state();
          if (current.top >= current.max - 2) break;
          await swipe();
        }
        if (mode === 'conquete-galerie' && width <= 700) {
          const acces = await page.$eval('.rpg-conquete-acces', el => el.getBoundingClientRect().toJSON());
          assert.ok(acces.top >= 0 && acces.bottom <= height - 64, `${width} : choix encore accessible après défilement`);
        }
        const after = await state();
        assert.ok(after.top >= after.max - 2, `${width} ${mode} : bas accessible`);
        const end = await page.$eval('#fin', el => el.getBoundingClientRect().bottom);
        assert.ok(end <= height - 64, `${width} ${mode} : fin non masquée par la navigation`);
      }
    }
  } finally { await browser.close(); }
});
