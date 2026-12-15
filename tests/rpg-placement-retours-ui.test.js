import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

// Run with Chromium's system dependencies available (LD_LIBRARY_PATH=/tmp/lib
// in the sandbox when using the AL2023 libraries supplied with the package).
test('placement : vrais boutons, cases occupées désactivées, focus et clics en Duel/Conquête sur mobile et PC', { timeout: 90000 }, async () => {
  const vite = await createServer({ logLevel: 'silent', server: { host: '0.0.0.0', port: 0 }, plugins: [{ name: 'placement-retour-test', configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.endsWith('/__placement-retour-test__')) return next();
      try {
        const html = await server.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#111"><div id="root"></div><script type="module">
          import React from 'react'; import {createRoot} from 'react-dom/client';
          import Placement from '/src/games/RpgPlacementRetour.jsx';
          import {rpgNouveauDuel,rpgJouerCreature,rpgJouerArme} from '/src/games/rpgDuel.js';
          import {rpgMobaNouveauDuel,rpgMobaJouerCreature,rpgMobaJouerArme,rpgMobaResoudreRecherche} from '/src/games/rpgMobaLocal.js';
          import {rpgPvpAppliquer} from '/src/games/rpgPvp.js';
          const root=createRoot(document.getElementById('root'));
          function render(){
            const d=window.testDuel,a=d.renfortChoixEnAttente??d.mobaRechercheEnAttente;
            root.render(a?.placementRetour?React.createElement(Placement,{duel:d,attente:a,onChoisir:index=>{
              const result=d.moba?rpgMobaResoudreRecherche(d,'joueur',index===null?null:a.placementRetour.entite.carteId,index??undefined)
                :rpgPvpAppliquer(d,'joueur',{type:'choisir-renfort',index});
              if(!result.ok)throw Error(JSON.stringify(result));render();
            }}):React.createElement('p',{'data-termine':true},'Placement terminé'));
          }
          window.installer=(moba)=>{
            const d=(moba?rpgMobaNouveauDuel:rpgNouveauDuel)({joueurDeck:[],sorcierDeck:[],joueurCouleurs:['eau'],sorcierCouleurs:['eau'],modeMana:'essai',lignes:!moba,pvp:true,rng:()=>.99});
            Object.assign(d,{tour:'joueur',phase:'principale',numeroTour:10,premierTour:false,manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
            for(const c of ['joueur','sorcier'])Object.assign(d[c],{or:100,main:[],deck:Array(20).fill('chien-du-guet'),manaChoixEnAttente:false});
            d.joueur.main=['chien-du-guet'];
            const pose=moba?rpgMobaJouerCreature(d,'joueur','chien-du-guet','left',0):rpgJouerCreature(d,'joueur','chien-du-guet',null,{emplacement:0});
            if(!pose.ok)throw Error(JSON.stringify(pose));
            d.joueur.main=['baton-des-citernes'];
            const arme=moba?rpgMobaJouerArme(d,'joueur','baton-des-citernes',pose.entite.id):rpgJouerArme(d,'joueur','baton-des-citernes',pose.entite.id);
            if(!arme.ok)throw Error(JSON.stringify(arme));
            window.testDuel=d;render();
          };
          window.installer(false);
        </script></body></html>`);
        res.setHeader('content-type', 'text/html'); res.end(html);
      } catch (error) { next(error); }
    });
  } }] });
  let browser;
  try {
    await vite.listen();
    browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
    const page = await browser.newPage(); const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const width of [390, 1200]) for (const moba of [false, true]) {
      await page.setViewport({ width, height: 900 });
      await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__placement-retour-test__`, { waitUntil: 'networkidle0' });
      await page.evaluate(moba => window.installer(moba), moba);
      await page.waitForSelector('[aria-labelledby="rpg-placement-retour-titre"]');
      const modal = await page.evaluate(() => {
        const panel = document.querySelector('.rpg-placement-retour__panel');
        const buttons = [...document.querySelectorAll('.rpg-placement-retour__cases button')];
        const box = panel.getBoundingClientRect();
        return { count: buttons.length, occupied: buttons[0].disabled, name: buttons[0].textContent, focus: document.activeElement === buttons.find(b => !b.disabled), fits: box.left >= 0 && box.right <= innerWidth && panel.scrollWidth <= panel.clientWidth };
      });
      assert.equal(modal.count, moba ? 5 : 8); assert.equal(modal.occupied, true);
      assert.match(modal.name, /Chien du guet/); assert.equal(modal.focus, true); assert.equal(modal.fits, true);
      if (process.env.PLACEMENT_SCREENSHOT && width === 1200 && !moba) await page.screenshot({ path: process.env.PLACEMENT_SCREENSHOT });
      for (let i = 0; i < (moba ? 1 : 3); i++) {
        await page.evaluate(() => [...document.querySelectorAll('.rpg-placement-retour__cases button')].filter(b => !b.disabled).at(-1).click());
        await page.waitForFunction(count => window.testDuel.joueur.creatures.length === count, {}, i + 2);
        if (i < (moba ? 0 : 2)) await page.waitForFunction(() => document.activeElement?.closest('.rpg-placement-retour__cases') !== null);
      }
      await page.waitForSelector('[data-termine]');
      assert.equal(await page.evaluate(() => window.testDuel.joueur.creatures[0].emplacement), 0, 'le porteur ne se déplace pas');
    }
    assert.deepEqual(errors, []);
  } finally { await browser?.close(); await vite.close(); }
});
