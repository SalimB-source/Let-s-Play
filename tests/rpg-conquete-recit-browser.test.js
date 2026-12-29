import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// La carte ouvre Conquête sans cinématique; à l'entrée dans une tour,
// le lecteur sélectionne les sources 16:9 sur PC et les compositions 9:16 sur mobile.
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';

test('Conquête : le lecteur montre la créature en 16:9, ou en portrait sur un téléphone debout', { timeout: 180000 }, async () => {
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

    for (const [width, height, tactile] of [[1920, 1080, false], [1440, 960, false], [390, 844, true], [844, 390, true]]) {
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
        await page.waitForSelector('.rpg-atlas--plein-ecran');
        assert.equal(await page.evaluate(() => document.fullscreenElement?.classList.contains('rpg-battle')), true,
          `${width}×${height} : le geste a bien activé le plein écran natif du jeu`);
        const cartePleinEcran = await page.$eval('.rpg-atlas', (el) => {
          const rect = el.getBoundingClientRect();
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height };
        });
        assert.deepEqual(cartePleinEcran, { x: 0, y: 0, width, height },
          `${width}×${height} : la carte couvre le viewport dès l’entrée dans Conquête`);
        assert.equal(await page.$('[data-conquete-lecture]'), null,
          `${width}×${height} : aucune cinématique ne démarre avec le mode`);
        await cliquer(`[data-conquete-selection="${RPG_STORY_TOURS[0].id}"]`);
        await page.waitForSelector('.rpg-atlas-fiche:not([hidden])');
        await cliquer('.rpg-atlas-fiche__jouer');
        await page.waitForSelector('.rpg-story__detail');
        await page.waitForSelector('[data-conquete-lecture]', { visible: true });
        assert.equal(await page.$eval('[data-conquete-lecture]', (el) => el.dataset.fragment), 'atlas-01-entree');
        assert.equal(await page.$eval('[data-conquete-lecture]', (el) => el.getAttribute('aria-modal')), 'true');
        assert.equal(await page.$eval('[data-conquete-lecture] h1', (el) => el.textContent), 'La carte vide');
        await page.waitForFunction(() => [...document.querySelectorAll('.rpg-visuel img')]
          .filter((image) => getComputedStyle(image).display !== 'none')
          .every((image) => image.complete && image.naturalWidth > 0), { timeout: 15000 });
        const visuel = await page.$eval('.rpg-conquete-lecture__image--active', (couche) => ({
          etage: couche.dataset.conqueteImageLayer,
          images: [...couche.querySelectorAll('img')].filter((image) => getComputedStyle(image).display !== 'none').map((image) => {
            const rect = image.parentElement.getBoundingClientRect();
            return { classe: image.className, src: image.getAttribute('src'), largeur: rect.width, hauteur: rect.height, ajustement: getComputedStyle(image).objectFit };
          }),
          animation: getComputedStyle(couche.querySelector('.rpg-visuel')).animationName,
          transition: getComputedStyle(couche).transitionProperty,
        }));
        assert.equal(visuel.etage, 'listes-1', 'le gardien de la scène ouvre le récit');
        if (width >= 900 || width > height) {
          assert.deepEqual(visuel.images.map((image) => image.classe), ['rpg-visuel__paysage'],
            `${width}×${height} : seule l’illustration 16:9 est montrée`);
          assert.match(visuel.images[0].src, /cards\/landscape\//);
          assert.equal(visuel.images[0].ajustement, 'cover');
        } else {
          assert.deepEqual(visuel.images.map((image) => image.classe), ['rpg-visuel__decor', 'rpg-visuel__figure'],
            `${width}×${height} : la figure se tient devant son décor`);
        }
        assert.ok(visuel.images[0].largeur >= width && visuel.images[0].hauteur >= height, 'la créature remplit l’écran');
        assert.match(visuel.animation, /rpg-conquete-image-zoom-lent/);
        assert.match(visuel.transition, /opacity/, 'les images utilisent une transition d’opacité');
        // Un clic sur l'image fait avancer la scène, comme le bouton « Suite ».
        const avant = await page.$eval('.rpg-conquete-lecture__sr-only', (el) => el.textContent);
        for (let gestes = 0; gestes < 2; gestes += 1) {
          if (tactile) await page.touchscreen.tap(width / 2, height * .4);
          else await page.mouse.click(width / 2, height * .4);
        }
        assert.notEqual(await page.$eval('.rpg-conquete-lecture__sr-only', (el) => el.textContent), avant);
        assert.equal(await page.$$eval('.rpg-conquete-lecture__image--active', (couches) => couches.length), 1,
          'une seule créature est visible à la fois');
        const presentation = await page.$eval('[data-conquete-lecture]', (el) => {
          const bande = el.querySelector('.rpg-conquete-lecture__bande').getBoundingClientRect();
          const replique = el.querySelector('.rpg-conquete-lecture__replique').getBoundingClientRect();
          const actions = el.querySelector('.rpg-conquete-lecture__actions').getBoundingClientRect();
          return {
            voileNoir: Boolean(el.querySelector('.rpg-conquete-lecture__voile')),
            grain: Boolean(el.querySelector('.rpg-conquete-lecture__grain')),
            imageFiltre: getComputedStyle(el.querySelector('.rpg-conquete-lecture__image')).filter,
            repliqueHaut: replique.top,
            fondBande: getComputedStyle(el.querySelector('.rpg-conquete-lecture__bande')).backgroundColor,
            repliqueAuDessusDesActions: replique.bottom <= actions.top + 1,
            actionsVisibles: actions.bottom <= window.innerHeight,
            bandeAncreeEnBas: Math.abs(bande.bottom - window.innerHeight) < 1,
          };
        });
        assert.equal(presentation.voileNoir, false, 'l’illustration n’est pas assombrie par un voile');
        assert.equal(presentation.grain, false, 'l’illustration reste nette, sans calque de texture');
        assert.equal(presentation.imageFiltre, 'none', 'l’illustration conserve ses couleurs');
        assert.equal(presentation.fondBande, 'rgba(0, 0, 0, 0)', 'aucun cadre opaque ne couvre les personnages');
        assert.ok(presentation.repliqueHaut >= height * .5,
          `${width}×${height} : la réplique reste dans la moitié basse de l’image`);
        assert.equal(presentation.repliqueAuDessusDesActions, true, 'le texte reste groupé au-dessus des commandes');
        assert.equal(presentation.actionsVisibles, true, 'les commandes restent à l’écran');
        assert.equal(presentation.bandeAncreeEnBas, true, 'la réplique est ancrée en bas de la scène');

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
        assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('rpg-story__back')), true,
          'la fermeture rend le focus à la sortie de la tour');
        assert.ok(await page.$('.rpg-story__detail'), 'fermer la cinématique laisse la tour ouverte');

        await cliquer('.rpg-story__back');
        await page.waitForSelector('.rpg-atlas--plein-ecran');
        assert.equal(await page.$('[data-conquete-lecture]'), null,
          'retourner à la carte ne relance pas automatiquement la cinématique');
        await cliquer('[aria-label="Réduire la carte"]');
        await page.waitForFunction(() => !document.querySelector('.rpg-atlas')?.classList.contains('rpg-atlas--plein-ecran'));
        await cliquer('[aria-label="Agrandir la carte"]');
        await page.waitForSelector('.rpg-atlas--plein-ecran');
        assert.deepEqual(erreurs, [], `${width}×${height} : aucune erreur JavaScript`);
      } finally { await page.close(); }
    }
  } finally { await browser?.close(); await serveur.close(); }
});
