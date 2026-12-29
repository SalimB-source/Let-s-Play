import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { existsSync, readFileSync } from 'node:fs';
import { plateauParId, vignettePlateau } from '../src/games/rpgPlateaux.js';
import { tableSceneTheme } from '../src/games/rpgTableSceneThemes.js';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';

test('Palais : nouvelle peinture en relief, vignette révisée, aucun effet global', () => {
  const p = plateauParId('palais-du-pharaon'), theme = tableSceneTheme(p.id);
  assert.equal(p.fichier, 'plateau-palais-du-pharaon-dark-fantasy-v1.jpg');
  assert.ok(existsSync(new URL(`../public/${p.fichier}`, import.meta.url)));
  assert.match(vignettePlateau(p), /pharaon-dark-fantasy-v1/);
  assert.equal(theme.cameraFixe, true);
  assert.ok(theme.terrainModele, 'la peinture est posée sur un terrain modelé');
  assert.deepEqual([theme.particles, theme.overlay, theme.reliefs, theme.objets], [null, null, [], []]);
  assert.equal(theme.lights.length, 2, 'une lumière par brasero');
  assert.ok(theme.lights.every((lamp) => lamp.flicker > 0 && lamp.jitter > 0 && !lamp.orbit), 'la lumière des braseros vacille sur le décor, sans faire le tour du plateau');
  const decor = RPG_DECORS_ANIMES[p.id];
  assert.equal(decor.peintureAnimee, true);
  assert.equal(decor.eau.length, 2); assert.equal(decor.feux.length, 2);
});

test('l’eau et les flammes coulent sans aller-retour visible', () => {
  for (const fichier of ['RpgPalaisPharaonAnime.jsx', 'RpgRiviereNil.jsx']) {
    const source = readFileSync(new URL(`../src/games/${fichier}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /attributeName="baseFrequency"/, `${fichier} : le motif ne respire plus (grossir puis rétrécir trahit l’inversion)`);
    assert.match(source, /<SvgFluxBruit /, `${fichier} : le bruit glisse en continu`);
    assert.match(source, /regionFlux\(/, `${fichier} : la région du filtre couvre le défilement (sinon une ligne nette apparaît)`);
  }
  const flux = readFileSync(new URL('../src/games/SvgFluxBruit.jsx', import.meta.url), 'utf8');
  assert.match(flux, /begin=\{demi\}/, 'la seconde copie est décalée d’une demi-période');
  assert.match(flux, /values="0;1;0"[\s\S]*values="1;0;1"/, 'chaque copie est invisible quand elle se recale');
});

test('Palais en navigateur : seules l’eau et les flammes bougent, cadrage partagé et mouvement réduit', { timeout: 180000 }, async () => {
  const vite = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{ name: 'pharaon-test', configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.endsWith('/__pharaon-test__')) return next();
      try {
        const html = await server.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
        <body style="margin:0;background:#111"><div id="root"></div><script type="module">
          import React from 'react'; import {createRoot} from 'react-dom/client';
          import Decor from '/src/games/RpgDecorAnime.jsx';
          import {RpgAmbiancePlateau} from '/src/games/RpgAmbiancePlateau.jsx';
          import Scene from '/src/games/RpgTableScene3D.jsx';
          import {plateauParId} from '/src/games/rpgPlateaux.js';
          const root=createRoot(document.getElementById('root')), p=plateauParId('palais-du-pharaon');
          window.afficher=(cote='entier',reduit=false)=>root.render(React.createElement('main',{
            className:'rpg-battle'+(reduit?' is-reduced':''),style:{position:'relative',width:'100vw',height:'100dvh',backgroundImage:'url(/Let-s-Play/'+p.fichier+')',backgroundSize:'cover',backgroundPosition:'center'}},
            React.createElement(Scene,{plateau:p,enabled:true,paused:true}),
            React.createElement(RpgAmbiancePlateau,{plateau:p.id,cote}),
            React.createElement(Decor,{plateau:p.id,cote})
          )); window.afficher();
        </script></body></html>`);
        res.setHeader('content-type', 'text/html'); res.end(html);
      } catch (error) { next(error); }
    });
  } }] });
  let browser;
  try {
    await vite.listen();
    browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
    const page = await browser.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.setViewport({ width: 1200, height: 800 });
    await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__pharaon-test__`, { waitUntil: 'networkidle0', timeout: 120000 });
    await page.waitForSelector('[data-palais-animation="eau"]');
    const etat = await page.evaluate(async () => {
      const layer = document.querySelector('.rpg-decor-anime');
      await Promise.all([...layer.querySelectorAll('image')].map(el => new Promise((resolve, reject) => {
        const img = new Image(); img.onload = resolve; img.onerror = reject; img.src = el.getAttribute('href');
      })));
      return { eau: layer.querySelectorAll('[data-palais-animation="eau"]').length,
        feu: layer.querySelectorAll('[data-palais-animation="feu"]').length,
        canvas: document.querySelectorAll('[data-table-3d="palais-du-pharaon"] canvas').length,
        ambiance: document.querySelectorAll('.rpg-ambiance').length,
        pointer: getComputedStyle(layer).pointerEvents,
        hidden: layer.getAttribute('aria-hidden'),
        animationGlobale: [...document.getAnimations()].some(a => !a.effect.target.closest('[data-palais-animation="feu"]')) };
    });
    assert.deepEqual(etat, { eau: 2, feu: 2, canvas: 1, ambiance: 0, pointer: 'none', hidden: 'true', animationGlobale: false });
    const temps = async t => page.evaluate(t => {
      const svg = document.querySelector('.rpg-decor-anime > svg');
      // Le calque peint est vérifié seul : la lumière 3D des braseros, elle,
      // vacille volontairement sur les pierres et se masque pour la capture.
      document.querySelector('.rpg-table-3d')?.style.setProperty('visibility', 'hidden');
      svg.pauseAnimations(); svg.setCurrentTime(t);
      document.getAnimations().forEach(a => { a.pause(); a.currentTime = 0; });
    }, t);
    const centre = { x: 320, y: 280, width: 560, height: 350 };
    const eau = { x: 150, y: 250, width: 50, height: 70 };
    const feu = { x: 205, y: 380, width: 45, height: 30 };
    const statues = { x: 270, y: 125, width: 130, height: 200 };
    const pierreBrasero = { x: 180, y: 430, width: 110, height: 35 };
    await temps(1);
    const avant = await Promise.all([centre, eau, feu, statues, pierreBrasero].map(clip => page.screenshot({ clip })));
    await temps(3.1);
    const apres = await Promise.all([centre, eau, feu, statues, pierreBrasero].map(clip => page.screenshot({ clip })));
    assert.deepEqual(avant[0], apres[0], 'les pierres du centre sont rigoureusement immobiles');
    assert.notDeepEqual(avant[1], apres[1], 'la texture de l’eau ondule');
    assert.notDeepEqual(avant[2], apres[2], 'les flammes peintes vacillent');
    assert.deepEqual(avant[3], apres[3], 'les sphinx ne bougent pas');
    assert.deepEqual(avant[4], apres[4], 'le socle du brasero ne bouge pas');
    if (process.env.RPG_CAPTURE_DIR) await page.screenshot({ path: `${process.env.RPG_CAPTURE_DIR}/pharaon-desktop.png` });
    for (const [width, height] of [[390,844], [844,390]]) {
      await page.setViewport({ width, height });
      for (const cote of ['joueur', 'adverse']) {
        await page.evaluate(cote => window.afficher(cote), cote);
        const cadre = await page.$eval('.rpg-decor-anime', el => ({ w: el.clientWidth, h: el.clientHeight, clip: getComputedStyle(el).clipPath, ratio: el.querySelector('svg').getAttribute('preserveAspectRatio') }));
        assert.deepEqual([cadre.w,cadre.h], [width,height]);
        assert.match(cadre.clip, /inset/); assert.equal(cadre.ratio, 'xMidYMid slice');
      }
    }
    await page.evaluate(() => window.afficher('entier', true));
    assert.equal(await page.$eval('.rpg-decor-anime', el => getComputedStyle(el).display), 'none');
    await page.evaluate(() => window.afficher());
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    assert.equal(await page.$eval('.rpg-decor-anime', el => getComputedStyle(el).display), 'none');
    assert.deepEqual(errors, []);
  } finally { await browser?.close(); await vite.close(); }
});
