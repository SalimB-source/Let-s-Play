#!/usr/bin/env node
// Chromium requis : npx playwright install chromium ou RPG_TEST_CHROMIUM=/chemin/vers/chromium.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const fixtureId = new URL('../__actions-fixture.jsx', import.meta.url).pathname;
const plugin = {
  name: 'actions-creature-fixture',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!req.url?.startsWith('/__actions-test')) return next();
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><div id="root"></div><script type="module" src="/__actions-fixture.jsx"></script>');
    });
  },
  resolveId(id) { return id === '/__actions-fixture.jsx' ? fixtureId : null; },
  load(id) {
    if (id !== fixtureId) return null;
    return `
      import React, { useState } from 'react';
      import { createRoot } from 'react-dom/client';
      import { TableCard } from '/src/games/RpgDuelPage.jsx';
      window.actions = [];
      function App() {
        const [ouvert, setOuvert] = useState(false);
        const [utilise, setUtilise] = useState(false);
        const params = new URLSearchParams(window.location.search);
        const entite = { id: 'salem-1', carteId: params.has('contre') ? 'garde-du-voile' : params.has('normal') ? 'chien-du-guet' : 'salem', name: 'Créature', atk: 2, pv: 3, pvMax: 3, ready: true,
          defenseurAccorde: new URLSearchParams(window.location.search).has('defenseur'),
          activationUtiliseeMatch: utilise, arme: { carteId: 'sabre-maudit', durabilite: 2 }, enCale: { carteId: 'chien-du-guet', name: 'Chien du guet' } };
        return <div className="rpg-battle" data-scene="duel" data-mode-mana="essai">
          <div className="card-table"><div className="card-row card-row--equipe" style={{left: 0, top: '35%', width: 80, height: 100, overflow: 'hidden'}}>
            <TableCard entite={entite} cote="joueur" activationDispo={!utilise} effetMenuOuvert={ouvert}
              onClick={() => { if (ouvert) { window.actions.push('attaque'); setOuvert(false); } else setOuvert(true); }}
              onActiver={() => { window.actions.push('effet'); setUtilise(true); setOuvert(false); }}
              onEnvoyerCimetiere={params.has('actions') ? () => { window.actions.push('cimetiere'); setOuvert(false); } : null}
              onPreparerContre={params.has('contre') ? () => { window.actions.push('contre'); setOuvert(false); } : null}
              onFermerMenuEffet={() => setOuvert(false)} />
          </div><div style={{position:'absolute', inset: 0, zIndex: 30, pointerEvents: 'none'}} /></div>
        </div>;
      }
      createRoot(document.getElementById('root')).render(<App />);
    `;
  },
};

const server = await createServer({ configFile: false, plugins: [plugin], server: { host: '127.0.0.1', port: 0 }, appType: 'custom', logLevel: 'silent' });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage'] });
  for (const [width, height, touch] of [[1440, 900, false], [390, 844, true], [568, 320, true], [320, 240, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__actions-test`);
    const carte = page.locator('.rpg-card[data-entity-id]');
    const ouvrir = async () => { if (touch) await carte.tap(); else await carte.click(); };
    for (const [nom, attendu] of [['Attaquer', 'attaque'], ['Activer l’effet', 'effet']]) {
      await ouvrir();
      await page.waitForTimeout(200); // fin de l’apparition des boutons
      const bouton = page.getByRole('button', { name: nom, exact: true });
      const box = await bouton.boundingBox();
      assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, `${nom} hors écran ${width}x${height}`);
      assert.ok(box.width >= 50 && box.height >= 50);
      assert.equal(await bouton.evaluate(el => document.elementFromPoint(el.getBoundingClientRect().x + el.offsetWidth / 2, el.getBoundingClientRect().y + el.offsetHeight / 2)?.closest('button') === el), true, `${nom} recouvert`);
      if (touch) await bouton.tap(); else await bouton.click();
      assert.equal((await page.evaluate(() => window.actions)).at(-1), attendu);
    }
    assert.equal(await page.locator('.rpg-card .rpg-card__effet-badge').count(), 0, 'badge consommé');
    await page.reload();
    await ouvrir();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.rpg-card__effet-menu').count(), 0);
    assert.equal(await carte.evaluate(el => el === document.activeElement), true);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__actions-test?defenseur=1`);
    await ouvrir();
    await page.waitForTimeout(200);
    assert.equal(await page.locator('.rpg-card__effet-btn--atk').count(), 0, 'pas de commande d’attaque pour un Défenseur');
    const effet = page.getByRole('button', { name: 'Activer l’effet', exact: true });
    const box = await effet.boundingBox();
    assert.ok(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, 'effet accessible dans l’écran');
    if (touch) await effet.tap(); else await effet.click();
    assert.deepEqual(await page.evaluate(() => window.actions), ['effet']);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__actions-test?actions&normal`);
    await ouvrir(); await page.waitForTimeout(200);
    assert.equal(await page.locator('.rpg-card__effet-btn--atk').count(), 1);
    assert.equal(await page.locator('.rpg-card__effet-btn--effet').count(), 0);
    const crane = page.getByRole('button', { name: 'Envoyer la créature au cimetière' });
    if (!touch) {
      await crane.hover();
      const bulle = page.getByRole('tooltip').filter({ hasText: 'Envoyer la créature au cimetière.' });
      assert.equal(await bulle.isVisible(), true);
      const r = await bulle.boundingBox();
      assert.ok(r.x >= 0 && r.y >= 0 && r.x + r.width <= width && r.y + r.height <= height);
    }
    if (touch) await crane.tap(); else await crane.click();
    assert.deepEqual(await page.evaluate(() => window.actions), ['cimetiere']);
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__actions-test?actions&contre`);
    await ouvrir(); await page.waitForTimeout(200);
    assert.equal(await page.locator('.rpg-card__effet-btn--atk').count(), 0);
    assert.equal(await page.locator('.rpg-card__effet-btn--cimetiere').count(), 1);
    const oeil = page.getByRole('button', { name: 'Préparer le contre' });
    if (touch) await oeil.tap(); else await oeil.click();
    assert.deepEqual(await page.evaluate(() => window.actions), ['contre']);
    console.log(`✓ ${width}x${height} ${touch ? 'tactile' : 'souris'} : attaque, effet, crâne et contre accessibles`);
    await page.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
