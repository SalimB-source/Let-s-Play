import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// Vérifie l’atlas dans un vrai navigateur : la maquette reste une vignette,
// la fiche est toujours visible et le bouton lance explicitement la tour.
test('atlas du Monde sauvage : fiche, contrôles et accès au jeu PC/mobile', { timeout: 180000 }, async (context) => {
  const serveur = await createServer({
    server: { host: '0.0.0.0', port: 0 },
    logLevel: 'silent',
    plugins: [{ name: 'monde-sauvage-test-page', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url?.endsWith('/__monde-sauvage-test__')) return next();
        try {
          const page = `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#101820}</style></head><body><div id="root"></div><script type="module">
            import React from 'react';
            import { createRoot } from 'react-dom/client';
            import { useState } from 'react';
            import Carte from '/src/games/RpgConqueteCarteMondeSauvage.jsx';
            import { progressionHistoireVide, marquerEtageVaincu } from '/src/games/rpgStory.js';
            import { RPG_CONQUETE_TOURS, RPG_STORY_TOURS } from '/src/games/rpgStoryTours.js';
            import { resumeConquete } from '/src/games/rpgConqueteAccueil.js';
            const progression = RPG_STORY_TOURS.at(-1).etages.reduce((p, e) => marquerEtageVaincu(p, e.id), progressionHistoireVide());
            const bilan = resumeConquete(progression, {}, RPG_CONQUETE_TOURS);
            function Fixture() {
              const [selection, setSelection] = useState('tour-de-la-sylve');
              const [ouverte, setOuverte] = useState('');
              return React.createElement(React.Fragment, null,
                React.createElement(Carte, {
                  bilan, selection, pleinEcran: true, onToggleFullscreen() {}, onExit() {}, onBackToBabEl() {},
                  onSelect: setSelection, onOpen: setOuverte,
                }),
                React.createElement('output', { id: 'tour-ouverte', 'data-tour-ouverte': ouverte }, ouverte));
            }
            createRoot(document.getElementById('root')).render(React.createElement(Fixture));
          </script></body></html>`;
          res.setHeader('content-type', 'text/html');
          res.end(await vite.transformIndexHtml(req.url, page));
        } catch (error) { next(error); }
      });
    } }],
  });
  let browser;
  try {
    await serveur.listen();
    const port = serveur.httpServer.address().port;
    try {
      browser = await puppeteer.launch({
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(),
        args: [...chromium.args, '--disable-webgl'],
        headless: true,
      });
    } catch (error) {
      if (error.message.includes('libnspr4.so')) {
        context.skip('Chromium ne peut pas démarrer ici : la bibliothèque système libnspr4.so manque.');
        return;
      }
      throw error;
    }
    for (const [width, height] of [[1568, 709], [844, 390], [390, 844]]) {
      const page = await browser.newPage();
      try {
        const erreurs = [];
        page.on('pageerror', (error) => erreurs.push(error.message));
        await page.setViewport({ width, height, isMobile: width < 900, hasTouch: width < 900 });
        await page.goto(`http://localhost:${port}/__monde-sauvage-test__`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('.rpg-atlas--monde-sauvage [data-tour-jouer="tour-de-la-sylve"]');
        await page.waitForFunction(() => {
          const img = document.querySelector('.rpg-atlas-fiche__visuel img');
          return img?.complete && img.naturalWidth > 0;
        });

        const geometrie = await page.evaluate(() => {
          const rect = (selector) => {
            const { x, y, width, height, right, bottom } = document.querySelector(selector).getBoundingClientRect();
            return { x, y, width, height, right, bottom };
          };
          const style = (selector) => getComputedStyle(document.querySelector(selector));
          const bouton = document.querySelector('[data-tour-jouer="tour-de-la-sylve"]');
          return {
            carte: rect('.rpg-atlas--monde-sauvage'), viewport: rect('.rpg-monde-sauvage__viewport'),
            fiche: rect('.rpg-monde-sauvage__fiche'), image: rect('.rpg-monde-sauvage__fiche .rpg-atlas-fiche__visuel'),
            bouton: { ...rect('[data-tour-jouer="tour-de-la-sylve"]'), disabled: bouton.disabled, text: bouton.textContent.trim() },
            zoom: style('.rpg-atlas__zoom').position,
            progression: style('.rpg-atlas-lieu__nom small').display,
            legende: style('.rpg-atlas__legende').display,
          };
        });
        assert.ok(geometrie.fiche.width > 0 && geometrie.fiche.height > 0, `${width} : la fiche est visible`);
        assert.equal(geometrie.bouton.disabled, false, `${width} : la Sylve est jouable après les Souverains`);
        assert.match(geometrie.bouton.text, /Jouer la tour/);
        assert.ok(geometrie.image.height <= 190, `${width} : l’image de tour reste une vignette, pas un plein écran`);
        assert.ok(geometrie.bouton.bottom <= height + 1, `${width} : le bouton de jeu reste à l’écran`);
        assert.equal(geometrie.progression, 'block', `${width} : le compteur ne colle pas au nom de la tour`);
        assert.equal(geometrie.zoom, 'absolute', `${width} : le zoom est placé et stylé sur la carte`);
        if (width > height) {
          assert.ok(geometrie.fiche.x >= geometrie.viewport.right - 1, `${width} : la fiche est dans sa colonne, à droite de la carte`);
          assert.equal(geometrie.legende, 'flex', `${width} : la légende est visible`);
        } else {
          assert.ok(geometrie.fiche.y >= geometrie.viewport.bottom - 1, `${width} : la fiche passe sous la carte en portrait`);
          assert.equal(geometrie.legende, 'none', `${width} : la légende ne recouvre pas le bouton en portrait`);
        }

        await page.click('[data-conquete-selection="tour-des-predateurs"]');
        await page.waitForFunction(() => document.querySelector('[data-tour-fiche]')?.dataset.tourFiche === 'tour-des-predateurs');
        assert.equal(await page.$eval('#tour-ouverte', (element) => element.dataset.tourOuverte), '',
          `${width} : sélectionner une tour ne l’ouvre pas en plein écran`);
        assert.equal(await page.$eval('[data-tour-jouer="tour-des-predateurs"]', (button) => button.disabled), true,
          `${width} : une tour verrouillée explique qu’elle ne peut pas encore être lancée`);
        await page.click('[data-conquete-selection="tour-de-la-sylve"]');
        await page.click('[data-tour-jouer="tour-de-la-sylve"]');
        await page.waitForFunction(() => document.querySelector('#tour-ouverte')?.dataset.tourOuverte === 'tour-de-la-sylve');
        assert.deepEqual(erreurs, [], `${width} : aucune erreur JavaScript`);
      } finally { await page.close(); }
    }
  } finally {
    await browser?.close();
    await serveur.close();
  }
});
