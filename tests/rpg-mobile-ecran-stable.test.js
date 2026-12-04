import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const css = ['rpg-battle.css', 'rpg-avatar-eclatement.css'].map((nom) =>
  readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')).join('\n');

test('mobile : pas de secousse de combat ou de défaite ; souris PC inchangée', async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
  try {
    const page = await browser.newPage();
    for (const [width, height, tactile, marqueur] of [
      [1440, 900, false, ''], [844, 600, false, ''],
      [390, 844, true, ''], [844, 390, true, ''], [1366, 1024, true, ''],
      [1440, 900, false, 'data-screen-motion="stable"'],
      [1440, 900, false, 'class="rpg-battle rpg-battle--touch"'],
    ]) {
      await page.setViewport({ width, height, isMobile: tactile, hasTouch: tactile });
      // Le Chromium sans périphérique n'annonce pas la souris fine : la simuler
      // seulement dans les cas PC, comme dans les autres harnais du dépôt.
      const styles = tactile ? css : css.replace(/\(hover:\s*none\)|\(pointer:\s*coarse\)/g, '(min-width: 99999px)');
      await page.setContent(`<style>${styles}</style><div ${marqueur.startsWith('class=') ? marqueur : `class="rpg-battle" ${marqueur}`}>
        <div id="table" class="card-table"></div><div id="moba" class="moba__surface"></div>
        <div class="rpg-avatar-eclatement is-eclate"></div><div id="carte" class="rpg-card fx-foudre"></div>
      </div>`);
      const stable = tactile || Boolean(marqueur);
      for (const [id, classe, nom] of [
        ['table', 'rpg-screen-shake--a', 'rpg-screen-shake-a'],
        ['table', 'rpg-screen-shake--b', 'rpg-screen-shake-b'],
        ['table', 'rpg-combat-screen-shake--a', 'rpg-screen-shake-a'],
        ['table', 'rpg-combat-screen-shake--b', 'rpg-screen-shake-b'],
        ['moba', 'rpg-combat-screen-shake--a', 'rpg-screen-shake-a'],
        ['moba', 'rpg-combat-screen-shake--b', 'rpg-screen-shake-b'],
      ]) {
        const animation = await page.evaluate(({ id, classe }) => {
          const el = document.getElementById(id);
          el.className = `${id === 'table' ? 'card-table' : 'moba__surface'} ${classe}`;
          el.dataset.screenAttaqueDirecte = 'true';
          return getComputedStyle(el).animationName;
        }, { id, classe });
        assert.equal(animation, stable ? 'none' : nom, `${width}×${height} ${classe} ${marqueur}`);
      }
      const effets = await page.evaluate(() => ({
        ecran: getComputedStyle(document.querySelector('.rpg-battle')).animationName,
        carte: getComputedStyle(document.getElementById('carte')).animationName,
      }));
      assert.equal(effets.ecran, stable ? 'none' : 'rpg-avatar-screen-shake', 'défaite sans secousse sur mobile');
      assert.equal(effets.carte, 'rpg-foudre-secousse', 'l’effet local de blessure reste actif');
    }
  } finally { await browser.close(); }
});
