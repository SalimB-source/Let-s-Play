import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// La chronique doit rester actionnable au-dessus du plein écran natif du jeu :
// un clic/toucher réel ouvre le lecteur, et sa fermeture reste atteignable.
test('chronique Conquête : commande réelle, portail visible en plein écran, retour à la galerie', { timeout: 120000 }, async () => {
  const serveur = await createServer({
    server: { host: '0.0.0.0', port: 0 },
    logLevel: 'silent',
    plugins: [{ name: 'conquete-recit-test-page', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url?.endsWith('/__conquete-recit-test__')) return next();
        try {
          const html = await vite.transformIndexHtml(req.url,
            '<!doctype html><html lang="fr"><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0}</style></head><body><div id="root"></div><script type="module">import React from "react";import {createRoot} from "react-dom/client";import Page from "/src/games/RpgDuelPage.jsx";createRoot(document.getElementById("root")).render(React.createElement(Page));</script></body></html>');
          res.setHeader('content-type', 'text/html');
          res.end(html);
        } catch (error) { next(error); }
      });
    } }],
  });
  let browser;
  try {
    await serveur.listen();
    const port = serveur.httpServer.address().port;
    browser = await puppeteer.launch({
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(),
      args: [...chromium.args, '--disable-webgl'],
      headless: true,
    });

    for (const [width, height, tactile] of [[1440, 960, false], [390, 844, true]]) {
      const page = await browser.newPage();
      try {
        const erreurs = [];
        page.on('pageerror', (error) => erreurs.push(error.message));
        await page.setViewport({ width, height, isMobile: tactile, hasTouch: tactile });
        await page.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch {} });
        await page.goto(`http://localhost:${port}/Let-s-Play/__conquete-recit-test__`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('[aria-label="Jouer en Conquête"]', { timeout: 15000 });

        const cliquer = async (selecteur) => {
          const point = await page.$eval(selecteur, (element) => {
            const rect = element.getBoundingClientRect();
            const cible = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, atteint: cible === element || element.contains(cible) };
          });
          assert.equal(point.atteint, true, `${width}×${height} : cible reçue par ${selecteur}`);
          if (tactile) await page.touchscreen.tap(point.x, point.y);
          else await page.mouse.click(point.x, point.y);
        };

        await cliquer('[aria-label="Jouer en Conquête"]');
        await page.waitForSelector('[data-conquete-chronique]');
        assert.equal(await page.evaluate(() => document.fullscreenElement?.classList.contains('rpg-battle')), true,
          `${width}×${height} : le geste a bien activé le plein écran natif du jeu`);
        await page.waitForSelector('.rpg-conquete-chronique__bouton');
        assert.equal(await page.$('.rpg-atlas--plein-ecran'), null,
          `${width}×${height} : l’Atlas ne recouvre pas la chronique à l’arrivée`);
        await cliquer('.rpg-conquete-chronique__bouton');
        await page.waitForSelector('[data-conquete-lecture]', { visible: true });
        assert.equal(await page.$eval('[data-conquete-lecture]', (el) => el.dataset.fragment), 'atlas-01-entree');
        assert.equal(await page.$eval('[data-conquete-lecture]', (el) => el.getAttribute('aria-modal')), 'true');
        assert.equal(await page.$eval('[data-conquete-lecture] h1', (el) => el.textContent), 'La carte vide');
        await page.waitForFunction(() => {
          const image = document.querySelector('[data-conquete-illustration]');
          return image?.complete && image.naturalWidth > 0;
        }, { timeout: 15000 });
        const debutIllustrations = await page.$eval('[data-conquete-illustration]', (image) => ({
          count: image.dataset.illustrationCount,
          index: image.dataset.illustrationIndex,
          src: image.getAttribute('src'),
          animations: getComputedStyle(image).animationName,
          animationDuration: getComputedStyle(image).animationDuration,
          transitionProperty: getComputedStyle(image).transitionProperty,
          transitionDuration: getComputedStyle(image).transitionDuration,
        }));
        assert.equal(debutIllustrations.count, '2', 'chaque scène affichée possède exactement deux illustrations');
        assert.equal(debutIllustrations.index, '1', 'la scène commence par sa première illustration');
        assert.ok(debutIllustrations.src.includes('atlas-01-entree-01.webp'));
        assert.match(debutIllustrations.animations, /rpg-conquete-image-zoom-lent/);
        assert.equal(debutIllustrations.animationDuration, '40s', 'le zoom reste lent et discret');
        assert.match(debutIllustrations.transitionProperty, /opacity/, 'les images utilisent une transition d’opacité');
        assert.ok(parseFloat(debutIllustrations.transitionDuration) >= 1.8, 'le fondu est assez long pour rester doux');
        const couchesImages = await page.$$eval('[data-conquete-image-layer]', (images) => images.map((image) => ({
          src: image.getAttribute('src'),
          complete: image.complete && image.naturalWidth > 0,
          active: image.classList.contains('rpg-conquete-lecture__image--active'),
        })));
        assert.equal(couchesImages.length, 2, 'les deux illustrations restent montées en couches superposées');
        assert.ok(couchesImages.every((image) => image.complete), 'les deux images sont chargées avant le fondu');
        assert.deepEqual(couchesImages.map((image) => image.active), [true, false]);
        await page.waitForFunction(() => document.querySelector('[data-conquete-illustration]')?.dataset.illustrationIndex === '2', { timeout: 15000 });
        assert.ok((await page.$eval('[data-conquete-illustration]', (image) => image.getAttribute('src'))).includes('atlas-01-entree-02.webp'));
        assert.equal(await page.$$eval('[data-conquete-image-layer]', (images) => images.filter((image) => image.classList.contains('rpg-conquete-lecture__image--active')).length), 1,
          'la transition garde une seule image active à la fois');
        const presentation = await page.$eval('[data-conquete-lecture]', (el) => {
          const contenu = el.querySelector('.rpg-conquete-lecture__contenu');
          const panneau = el.querySelector('.rpg-conquete-lecture__panneau');
          const pied = el.querySelector('.rpg-conquete-lecture__pied');
          const panneauBas = panneau.getBoundingClientRect().bottom;
          const piedHaut = pied.getBoundingClientRect().top;
          const cadreBas = el.querySelector('.rpg-conquete-lecture__cadre').getBoundingClientRect().bottom;
          return {
            voileNoir: Boolean(el.querySelector('.rpg-conquete-lecture__voile')),
            grain: Boolean(el.querySelector('.rpg-conquete-lecture__grain')),
            imageFiltre: getComputedStyle(el.querySelector('.rpg-conquete-lecture__image')).filter,
            texteEnBas: getComputedStyle(contenu).alignItems === 'flex-end'
              && panneauBas > window.innerHeight * 0.7,
            panneauAuDessusDesActions: panneauBas <= piedHaut + 1,
            cadreAncreEnBas: Math.abs(cadreBas - window.innerHeight) < 1,
          };
        });
        assert.equal(presentation.voileNoir, false, 'l’illustration n’est pas assombrie par un voile');
        assert.equal(presentation.grain, false, 'l’illustration reste nette, sans calque de texture');
        assert.equal(presentation.imageFiltre, 'none', 'l’illustration conserve ses couleurs');
        assert.equal(presentation.texteEnBas, true, 'le texte est ancré en bas de l’image');
        assert.equal(presentation.panneauAuDessusDesActions, true, 'le texte reste groupé au-dessus des commandes');
        assert.equal(presentation.cadreAncreEnBas, true, 'le panneau entier reste ancré en bas de la scène');

        const hote = await page.$eval('[data-conquete-lecture]', (el) => ({
          dansCoqueJeu: Boolean(el.closest('.rpg-battle')),
          hitFermeture: (() => {
            const button = el.querySelector('.rpg-conquete-lecture__fermer');
            const rect = button.getBoundingClientRect();
            const cible = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
            return cible === button || button.contains(cible);
          })(),
        }));
        assert.equal(hote.dansCoqueJeu, true, 'le portail appartient à la coque native plein écran');
        assert.equal(hote.hitFermeture, true, 'la fermeture n’est pas recouverte par la barre du jeu');
        await cliquer('.rpg-conquete-lecture__fermer');
        await page.waitForFunction(() => !document.querySelector('[data-conquete-lecture]'));
        assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('rpg-conquete-chronique__bouton')), true,
          'la fermeture rend le focus à la commande d’ouverture');

        await page.$eval('[aria-label="Agrandir la carte"]', (button) => button.click());
        await page.waitForSelector('.rpg-atlas--plein-ecran');
        if (!tactile) {
          await page.$eval('.rpg-atlas-fiche__jouer', (button) => button.click());
          await page.waitForSelector('.rpg-story__detail');
          await page.$eval('.rpg-story__back', (button) => button.click());
          await page.waitForFunction(() => {
            const atlas = document.querySelector('.rpg-atlas');
            return atlas && !atlas.classList.contains('rpg-atlas--plein-ecran');
          });
          assert.ok(await page.$('.rpg-conquete-chronique__bouton'), 'la chronique redevient accessible après le retour aux tours');
        }
        assert.deepEqual(erreurs, [], `${width}×${height} : aucune erreur JavaScript`);
      } finally { await page.close(); }
    }
  } finally { await browser?.close(); await serveur.close(); }
});
