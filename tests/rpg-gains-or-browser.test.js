import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('pièce visible au-dessus du plateau : bond, rotation, clics traversants et mouvement réduit', async () => {
  const browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.setContent(`<style>${lire('rpg-battle.css')}\n${lire('rpg-gains-or.css')}</style>
      <div class="rpg-battle" style="position:fixed;inset:0;background:#271b10"><button id="cible" style="position:fixed;left:60px;top:320px;width:80px;height:80px" onclick="this.dataset.clicked='yes'">Carte</button></div>
      <div class="rpg-gains-or" aria-hidden="true"><span class="rpg-gain-or" style="left:100px;top:350px;--or-duree:1050ms;--or-saut:68px"><span class="rpg-gain-or__bond"><img class="rpg-gain-or__piece" alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill="gold"/></svg>')}"></span><b class="rpg-gain-or__montant">+1</b></span></div>`);
    const mesures = await page.evaluate(() => {
      const couche = document.querySelector('.rpg-gains-or');
      const piece = document.querySelector('.rpg-gain-or__piece');
      const bond = document.querySelector('.rpg-gain-or__bond');
      const animations = document.getAnimations().filter(a => a.effect.target.closest('.rpg-gains-or'));
      const a = temps => {
        animations.forEach(a => { a.pause(); a.currentTime = temps; });
        return { y: bond.getBoundingClientRect().top, rotation: getComputedStyle(piece).transform,
          opacity: +getComputedStyle(document.querySelector('.rpg-gain-or')).opacity };
      };
      return { depart: a(0), sommet: a(367.5), retour: a(682.5), rebond: a(840), fin: a(1050),
        z: +getComputedStyle(couche).zIndex, plateauZ: +getComputedStyle(document.querySelector('.rpg-battle')).zIndex,
        pointer: getComputedStyle(couche).pointerEvents };
    });
    assert.ok(mesures.z > mesures.plateauZ, 'le portail doit passer devant le jeu, pas derrière sa couche immersive');
    assert.ok(mesures.sommet.y < mesures.depart.y - 60, 'saut visible');
    assert.ok(mesures.retour.y > mesures.sommet.y + 60, 'retombée');
    assert.ok(mesures.rebond.y < mesures.retour.y - 10, 'petit second rebond');
    assert.notEqual(mesures.sommet.rotation, mesures.depart.rotation, 'rotation sur la tranche');
    assert.equal(mesures.fin.opacity, 0);
    assert.equal(mesures.pointer, 'none');
    await page.mouse.click(100, 350);
    assert.equal(await page.$eval('#cible', el => el.dataset.clicked), 'yes');
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    assert.deepEqual(await page.$$eval('.rpg-gain-or, .rpg-gain-or__bond, .rpg-gain-or__piece', els => els.map(el => getComputedStyle(el).animationName)), ['none', 'none', 'none']);
  } finally { await browser.close(); }
});
