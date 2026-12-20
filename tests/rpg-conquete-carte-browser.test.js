import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { RPG_STORY_STORAGE_KEY } from '../src/games/rpgStory.js';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';

// Vraie page, vrais événements et toute la cascade CSS ; aucun compte distant.
test('atlas en navigateur : tactile, zoom, vue d’ensemble, verrous et ouverture PC/mobile', { timeout: 180000 }, async () => {
  const serveur = await createServer({
    server: { host: '0.0.0.0', port: 0 }, logLevel: 'silent',
    plugins: [{ name: 'atlas-test-page', configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url?.endsWith('/__atlas-test__')) return next();
        try {
          const html = await vite.transformIndexHtml(req.url, '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:0;background:#101820}</style></head><body><div id="root"></div><script type="module">import React from "react";import {createRoot} from "react-dom/client";import Page from "/src/games/RpgDuelPage.jsx";createRoot(document.getElementById("root")).render(React.createElement(Page));</script></body></html>');
          res.setHeader('content-type', 'text/html'); res.end(html);
        } catch (error) { next(error); }
      });
    } }],
  });
  let browser;
  try {
    await serveur.listen();
    const port = serveur.httpServer.address().port;
    browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: [...chromium.args, '--disable-webgl'], headless: true });
    for (const [width, height] of [[1440, 1000], [390, 844], [320, 568], [844, 390]]) {
      const page = await browser.newPage();
      try {
        const erreurs = []; page.on('pageerror', e => erreurs.push(e.message));
        await page.setViewport({ width, height, isMobile: width < 900, hasTouch: width < 900 });
        await page.evaluateOnNewDocument(() => { try { localStorage.clear(); } catch {} });
        await page.goto(`http://localhost:${port}/Let-s-Play/__atlas-test__`, { waitUntil: 'networkidle0' });
        await page.waitForSelector('[aria-label="Jouer en Conquête"]', {timeout: 15000}).catch(async error => {
          console.error('Atlas fixture:', erreurs); throw error;
        });
        await page.$eval('[aria-label="Jouer en Conquête"]', b => b.click());
        await page.waitForSelector('.rpg-atlas');
        await page.waitForFunction(() => document.querySelector('.rpg-atlas__viewport').clientWidth > 0);
        const ecran = await page.$eval('.rpg-atlas__viewport', el => el.getBoundingClientRect().toJSON());
        assert.equal(ecran.x, 0, 'carte bord à bord à gauche');
        assert.equal(ecran.y, 0, 'carte bord à bord en haut');
        assert.equal(ecran.width, width, 'la carte prend toute la largeur');
        assert.equal(ecran.height, height, 'la carte prend toute la hauteur');
        assert.equal(await page.$eval('.rpg-atlas-fiche', el => el.hidden), true, 'aucune fiche ne masque la carte au départ');
        await page.focus('[aria-label="Voir toute la carte"]'); await page.keyboard.press('Tab');
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Retour au menu', 'le focus reste dans la carte immersive');
        await page.keyboard.down('Shift'); await page.keyboard.press('Tab'); await page.keyboard.up('Shift');
        assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'Voir toute la carte');


        assert.equal(await page.$$eval('[data-conquete-selection]', els => els.length), RPG_STORY_TOURS.length);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${width} : pas de débordement horizontal`);
        assert.ok(await page.$('.rpg-atlas-fiche__visuel > .rpg-atlas-monument'), 'la fiche reste illustrée sans WebGL');
        await page.waitForFunction(() => [...document.querySelectorAll('.rpg-atlas-monument')].filter(el => el.getBoundingClientRect().top < innerHeight && el.getBoundingClientRect().bottom > 0).every(el => el.complete && el.naturalWidth > 0));
        assert.equal(await page.$$eval('.rpg-atlas canvas', els => els.length), 0, 'aucune scène ni rotation sur la carte, fiche incluse');
        for (const selector of ['.rpg-atlas-lieu.is-selectionne img', '.rpg-atlas-lieu.is-verrouillee img', '.rpg-atlas-fiche__visuel img']) {
          const style = await page.$eval(selector, img => { const css = getComputedStyle(img); return { filter: css.filter, animation: css.animationName, pointerEvents: css.pointerEvents }; });
          assert.equal((style.filter.match(/drop-shadow\(/g) ?? []).length, 6, `${width} ${selector} : contour sur quatre côtés, halo et ombre`);
          assert.match(style.filter, /4px/);
          assert.equal(style.animation, 'none', 'halo fixe, sans pulsation');
          assert.equal(style.pointerEvents, 'none', 'le détourage ne bloque pas les interactions');
        }

        assert.equal(await page.$eval('[data-conquete-selection="tour-des-listes"] img', img => new URL(img.src).pathname), '/Let-s-Play/sablier-conquete/tours/tour-des-listes.webp');
        const sourceFixe = await page.$eval('[data-conquete-selection="tour-des-listes"] img', img => ({ src: img.src, transform: getComputedStyle(img).transform }));
        await page.hover('[data-conquete-selection="tour-des-listes"]');
        assert.deepEqual(await page.$eval('[data-conquete-selection="tour-des-listes"] img', img => ({ src: img.src, transform: getComputedStyle(img).transform })), sourceFixe);

        const tailleTour = await page.$eval('[data-conquete-selection="tour-du-souk"] img', img => ({ width: getComputedStyle(img).width, height: getComputedStyle(img).height }));
        assert.deepEqual(tailleTour, { width: '112px', height: '126px' }, 'les tours sont légèrement agrandies');
        const sauvegarde = await page.evaluate(key => localStorage.getItem(key), RPG_STORY_STORAGE_KEY);
        const zoom = () => page.$eval('.rpg-atlas__zoom output', el => parseInt(el.textContent));
        const avantZoom = await zoom();
        await page.$eval('[aria-label="Zoomer la carte"]', b => b.click());
        assert.ok(await zoom() > avantZoom);
        const avantMolette = await zoom();
        await page.mouse.move(width * .45, height * .45);
        await page.mouse.wheel({deltaY: -100});
        await page.waitForFunction(avant => parseInt(document.querySelector('.rpg-atlas__zoom output').textContent) > avant, {}, avantMolette);

        await page.$eval('[aria-label="Voir toute la carte"]', b => b.click());
        assert.equal(await page.$eval('[aria-label="Dézoomer la carte"]', b => b.disabled), true);
        await page.$eval('[aria-label="Recentrer sur mon ascension"]', b => b.click());
        await page.$eval('.rpg-atlas__viewport', el => el.scrollIntoView({ block: 'start' }));
        const v = await page.$eval('.rpg-atlas__viewport', el => ({ rect: el.getBoundingClientRect().toJSON(), x: el.scrollLeft, y: el.scrollTop }));
        // Chercher une zone de terrain sans monument et sans bouton superposé.
        const depart = await page.evaluate(() => {
          const v = document.querySelector('.rpg-atlas__viewport'), r = v.getBoundingClientRect();
          for (const fx of [.6, .4, .7, .3]) for (const fy of [.35, .5, .25]) {
            const x = r.left + r.width * fx, y = r.top + Math.min(r.height * fy, 160);
            const cible = document.elementFromPoint(x, y);
            if (cible && v.contains(cible) && !cible.closest('button')) return { x, y };
          }
          return null;
        });
        assert.ok(depart, `${width} : terrain manipulable`);
        if (width < 900) {
          const cdp = await page.createCDPSession();
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: depart.x, y: depart.y }] });
          for (let n = 1; n <= 8; n++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: depart.x - n * 10, y: depart.y - n * 3 }] });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        } else {
          await page.mouse.move(depart.x, depart.y); await page.mouse.down();
          await page.mouse.move(depart.x - 80, depart.y - 24, { steps: 8 }); await page.mouse.up();
        }
        const apres = await page.$eval('.rpg-atlas__viewport', el => ({ x: el.scrollLeft, y: el.scrollTop }));
        assert.ok(Math.abs(apres.x - v.x) > 10 || Math.abs(apres.y - v.y) > 10, `${width} : glisser déplace bien la carte`);
        if (width < 900) {
          const centre = await page.evaluate(() => {
            const v = document.querySelector('.rpg-atlas__viewport'), r = v.getBoundingClientRect();
            for (const fy of [.25, .35, .45]) for (const fx of [.5, .6, .4]) {
              const x = r.left + r.width * fx, y = r.top + Math.min(r.height * fy, 140);
              const cibles = [x - 24, x + 24].map(px => document.elementFromPoint(px, y));
              if (cibles.every(e => e && v.contains(e) && !e.closest('button'))) return { x, y };
            }
            return null;
          });
          assert.ok(centre, 'zone de pincement sans contrôle superposé');
          const cdp = await page.createCDPSession(), avantPincement = await zoom();

          const contacts = rayon => [{ id: 1, x: centre.x - rayon, y: centre.y }, { id: 2, x: centre.x + rayon, y: centre.y }];
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: contacts(24) });
          for (const rayon of [28, 34, 40, 46]) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: contacts(rayon) });
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });

          assert.ok(await zoom() > avantPincement, `${width} : un vrai pincement zoome la carte`);
          assert.ok(await zoom() <= 200);
        } else {
          await page.focus('.rpg-atlas__viewport');
          await page.keyboard.press('ArrowRight');
          assert.ok(await page.$eval('.rpg-atlas__viewport', el => el.scrollLeft) > apres.x, 'navigation au clavier');
        }
        await page.$eval('[aria-label="Afficher la liste des tours"]', b => b.click());
        assert.equal(await page.$$eval('.rpg-atlas__liste button', b => b.length), RPG_STORY_TOURS.length);
        await page.$eval('.rpg-atlas__liste button:last-child', b => b.click());
        assert.equal(await page.$eval('.rpg-atlas-fiche__jouer', b => b.disabled), true);
        assert.match(await page.$eval('.rpg-atlas-fiche__verrou', el => el.textContent), /Terminez/);
        await page.$eval('.rpg-atlas-fiche__jouer', b => b.click());
        assert.equal(await page.$('.rpg-story__detail'), null);
        assert.equal(await page.evaluate(key => localStorage.getItem(key), RPG_STORY_STORAGE_KEY), sauvegarde);
        await page.$eval('[aria-label="Recentrer sur mon ascension"]', b => b.click());
        assert.equal(await page.$('.rpg-atlas__liste'), null);
        assert.equal(await page.$eval('.rpg-atlas-fiche__jouer', b => b.disabled), false);
        await page.$eval('.rpg-atlas__viewport', el => el.scrollIntoView({ block: 'start' }));
        const repere = await page.$eval('[data-conquete-selection="tour-des-listes"]', el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
        if (width < 900) {
          await page.touchscreen.tap(repere.x, repere.y);
          await page.waitForFunction(() => !document.querySelector('.rpg-atlas-fiche').hidden);
          assert.equal(await page.$('.rpg-story__detail'), null, 'toucher le repère consulte sans lancer le duel');
        } else {
          await page.mouse.click(repere.x, repere.y);
          await page.waitForFunction(() => !document.querySelector('.rpg-atlas-fiche').hidden);
          assert.equal(await page.$('.rpg-story__detail'), null);
        }
        const ficheAncree = await page.$eval('.rpg-atlas-fiche', fiche => {
          const tour = document.querySelector('[data-conquete-selection="tour-des-listes"]');
          const panneau = fiche.getBoundingClientRect(), monument = tour.getBoundingClientRect();
          return {
            sousLaTour: panneau.top >= monument.bottom - 1,
            alignee: Math.abs((panneau.left + panneau.width / 2) - (monument.left + monument.width / 2)) < 3,
            dansLeTerrain: fiche.parentElement.classList.contains('rpg-atlas__terrain'),
            id: fiche.dataset.tourFiche,
          };
        });
        assert.deepEqual(ficheAncree, { sousLaTour: true, alignee: true, dansLeTerrain: true, id: 'tour-des-listes' }, `${width} : la fenêtre est ancrée sous la tour sélectionnée`);
        if (width < 900) {
          await page.$eval('.rpg-atlas-fiche__retour', b => b.click());
          assert.equal(await page.evaluate(() => document.activeElement.classList.contains('rpg-atlas__viewport')), true);
        }
        await page.$eval('.rpg-atlas-fiche__jouer', b => b.click());
        await page.waitForSelector('.rpg-story__detail');
        await page.waitForSelector('[data-conquete-lecture]');
        await page.click('.rpg-conquete-lecture__fermer');
        await page.waitForFunction(() => !document.querySelector('[data-conquete-lecture]'));
        assert.equal(await page.$$eval('.rpg-story-floor__miniature img', els => els.length), RPG_STORY_TOURS[0].etages.length);
        const cadreTour = await page.$eval('.rpg-story-tour', el => {
          const css = getComputedStyle(el);
          return { bord: css.borderWidth, fond: css.backgroundColor, ombre: css.boxShadow };
        });
        assert.deepEqual(cadreTour, { bord: '0px', fond: 'rgba(0, 0, 0, 0)', ombre: 'none' }, 'aucun cadre général autour du détail de tour');
        for (const etage of RPG_STORY_TOURS[0].etages) {
          const selecteur = `[data-etage="${etage.id}"]`;
          await page.$eval(selecteur, el => el.scrollIntoView({block:'center'}));
          await page.waitForFunction(sel => { const img = document.querySelector(`${sel} .rpg-story-floor__miniature img`); return img.complete && img.naturalWidth > 0; }, {}, selecteur);
          const geometrie = await page.$eval(selecteur, el => {
            const portrait = el.querySelector('.rpg-story-floor__miniature').getBoundingClientRect();
            const texte = el.querySelector('.rpg-story-floor__copy').getBoundingClientRect();
            const carte = el.getBoundingClientRect();
            const css = getComputedStyle(el);
            const image = el.querySelector('.rpg-story-floor__miniature img').getBoundingClientRect();
            return { largeur:portrait.width, hauteur:portrait.height, droite:portrait.right, texteGauche:texte.left, debordement:el.scrollWidth>el.clientWidth+1,
              gauche: portrait.left - carte.left - parseFloat(css.borderLeftWidth),
              haut: portrait.top - carte.top - parseFloat(css.borderTopWidth),
              bas: carte.bottom - portrait.bottom - parseFloat(css.borderBottomWidth),
              imageHauteur: image.height, imageLargeur: image.width };

          });
          assert.ok(geometrie.largeur >= 96 && geometrie.hauteur >= 140, `${width} : miniature lisible`);
          for (const bord of ['gauche', 'haut', 'bas']) assert.ok(Math.abs(geometrie[bord]) < 1.1, `${width} : portrait bord à bord (${bord})`);
          assert.ok(Math.abs(geometrie.imageHauteur - geometrie.hauteur) < 1, 'l’image remplit toute la hauteur');
          assert.ok(Math.abs(geometrie.imageLargeur - geometrie.largeur) < 1, 'l’image remplit toute la largeur du volet gauche');
          assert.ok(geometrie.droite <= geometrie.texteGauche, 'le portrait ne recouvre pas le texte');
          assert.equal(geometrie.debordement, false, 'aucun débordement horizontal dans la carte d’étage');
        }

        assert.ok(await page.$('.rpg-tour-prochain .rpg-narrative-button'), 'la tour conserve son accès au prochain duel');
        await page.$eval('.rpg-story-floor:not(:disabled) .rpg-story-floor__miniature img', img => img.click());
        await page.waitForSelector('dialog[data-chargement-etage][open]');
        assert.equal(await page.$('.rpg-battle[data-scene="duel"]'), null, 'le duel attend les trois secondes');
        await page.waitForFunction(() => { const img = document.querySelector('.rpg-chargement-etage img'); return img?.complete && img.naturalWidth > 0; });
        const cadrageChargement = await page.$eval('.rpg-chargement-etage__illustration', el => ({
          width: el.clientWidth, height: el.clientHeight, viewport: [innerWidth, innerHeight],
          objectFit: getComputedStyle(el.querySelector('img')).objectFit,
        }));
        assert.deepEqual([cadrageChargement.width, cadrageChargement.height], cadrageChargement.viewport, 'illustration en plein écran');
        assert.equal(cadrageChargement.objectFit, 'cover', 'une source portrait est cadrée en paysage sans bandes vides');
        assert.ok(await page.$eval('.rpg-chargement-etage__conseil', el => el.textContent.length > 30));
        assert.equal(await page.$eval('.rpg-chargement-etage', el => el.scrollWidth > el.clientWidth + 1), false);
        await page.click('.rpg-chargement-etage button');
        await page.waitForSelector('dialog[data-chargement-etage]', {hidden:true});
        assert.ok(await page.$('.rpg-story__detail'), 'annuler retrouve la liste d’étages');

        await page.$eval('.rpg-story__back', b => b.click());
        await page.waitForSelector('.rpg-atlas');
        assert.equal(await page.$eval('.rpg-atlas-fiche__jouer', b => b.dataset.tour), RPG_STORY_TOURS[0].id);
        await page.$eval('[aria-label="Réduire la carte"]', b => b.click());
        assert.equal(await page.$('.rpg-atlas--plein-ecran'), null);
        assert.ok(await page.$('.rpg-story__reset'), 'gestion de progression toujours accessible en vue réduite');
        await page.$eval('[aria-label="Agrandir la carte"]', b => b.click());
        assert.ok(await page.$('.rpg-atlas--plein-ecran'));
        await page.focus('.rpg-atlas__viewport'); await page.keyboard.press('Escape');
        await page.waitForSelector('[aria-label="Jouer en Conquête"]');
        assert.equal(await page.$('.rpg-atlas--plein-ecran'), null);
        assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden', 'verrou de scroll nettoyé');
        if (width === 1440) {
          await page.$eval('[aria-label="Jouer en Conquête"]', b => b.click());
          await page.waitForSelector('.rpg-atlas');
          await page.$eval('.rpg-atlas-fiche__jouer', b => b.click());
          await page.waitForSelector('.rpg-story__detail');
          const debut = Date.now();
          await page.$eval('.rpg-story-floor:not(:disabled)', b => { b.click(); b.click(); });
          await page.waitForSelector('dialog[data-chargement-etage][open]');
          await page.waitForSelector('.rpg-battle[data-scene="duel"]');
          assert.ok(Date.now() - debut >= 2900, 'le délai réel de trois secondes précède le duel');
          assert.equal(await page.$('dialog[data-chargement-etage]'), null);
          assert.equal(await page.evaluate(key => localStorage.getItem(key), RPG_STORY_STORAGE_KEY), sauvegarde, 'le chargement ne donne aucune victoire');
        }


        assert.deepEqual(erreurs, [], `${width} : pas d’erreur JavaScript`);
      } finally { await page.close(); }
    }
  } finally { await browser?.close(); await serveur.close(); }
});
