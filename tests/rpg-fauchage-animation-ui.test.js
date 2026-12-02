import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { positionsCasesFauchage, fauchagesCombat } from '../src/games/rpgFauchageAnimation.js';

const css = readFileSync(new URL('../src/games/rpg-fauchage-arc.css', import.meta.url), 'utf8');
test('le croissant balaye trois colonnes sur mobile et PC, ne bloque aucun clic et respecte les mouvements réduits', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let browser;
  try {
    const { default: Arc } = await server.ssrLoadModule('/src/games/RpgFauchageArc.jsx');
    browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
    const page = await browser.newPage();
    await page.setRequestInterception(true); page.on('request', r => r.abort());
    mkdirSync('.cache/fauchage-animation', { recursive: true });
    for (const width of [390, 1024]) {
      await page.setViewport({ width, height: 720 });
      await page.setContent(`<style>${css}
        body{margin:0;background:#0d1014;color:#e9d9bb;font:14px Georgia}
        #table{position:relative;margin:40px 20px;width:calc(100% - 40px);max-width:900px;height:520px;background:#1c242a}
        .rpg-creature-slots--ennemi{position:absolute;inset:50px 12px auto;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
        button{height:140px;background:#303c46;color:inherit;border:1px solid #8e7857;border-radius:9px}
        #source{position:absolute;left:30%;top:310px;width:20%;height:140px;background:#39372d;border:1px solid #bd9c5b;border-radius:9px;text-align:center;display:grid;place-items:center}
        h2{padding:12px;font-size:16px;font-weight:normal}
      </style><div id="table"><h2>Fauchage</h2><div class="rpg-creature-slots--ennemi">${[1, 2, 3, 4].map(i => `<button data-creature-slot="${i}">${i === 2 ? 'Cible' : 'Colonne ' + i}</button>`).join('')}</div><div id="source">Faucheur</div><div id="fx"></div></div>`);
      const table = await page.$('#table');
      const cases = await page.evaluate(positionsCasesFauchage, table);
      const avant = await page.evaluate(() => {
        const t = document.querySelector('#table').getBoundingClientRect();
        return [['a', '#source'], ['b', '[data-creature-slot="2"]']].map(([entityId, selector]) => {
          const r = document.querySelector(selector).getBoundingClientRect();
          return { entityId, left: r.left - t.left, top: r.top - t.top, width: r.width, height: r.height };
        });
      });
      avant.casesFauchage = cases;
      const [effet] = fauchagesCombat([{ type: 'fauchage', id: width, source: { entiteId: 'a' },
        cible: { entiteId: 'b', cote: 'sorcier', emplacement: 1 } }], avant);
      const last = cases.find(p => p.index === 2);
      assert.ok(Math.abs(effet.x + effet.width - last.left - last.width) < 1);
      const html = renderToStaticMarkup(React.createElement(Arc, { effet }));
      await page.$eval('#fx', (node, markup) => { node.innerHTML = markup; }, html);
      const at = async (time) => page.evaluate(t => {
        const host = document.querySelector('.rpg-fauchage-arc');
        host.getAnimations({ subtree: true }).forEach(a => { a.pause(); a.currentTime = t; });
        return { opacity: Number(getComputedStyle(host).opacity),
          offset: Number.parseFloat(getComputedStyle(host.querySelector('.rpg-fauchage-arc__lame')).strokeDashoffset) };
      }, time);
      const debut = await at(0), milieu = await at(260);
      assert.equal(debut.opacity, 0); assert.equal(debut.offset, 1);
      assert.equal(milieu.opacity, 1); assert.ok(milieu.offset < .4);
      await page.screenshot({ path: `.cache/fauchage-animation/${width}.png` });
      const clique = await page.evaluate(() => {
        const target = document.querySelector('[data-creature-slot="2"]');
        const r = target.getBoundingClientRect();
        return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === target;
      });
      assert.equal(clique, true, 'l’arc laisse passer le ciblage tactile et souris');
      assert.equal((await at(720)).opacity, 0);
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
      assert.equal(await page.$eval('.rpg-fauchage-arc', e => getComputedStyle(e).display), 'none');
      await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
      await table.dispose();
    }
  } finally { await browser?.close(); await server.close(); }
});
