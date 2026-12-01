// Vérifie le trait animé dans Chromium ; RPG_TEST_CHROMIUM peut fournir le navigateur.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><style>${css}
    .carte { position: relative; width: 100px; height: 125px; background: #18100b; border: 0; padding: 0; }
    .large { width: 245px; }
  </style>
  <button class="carte"><span class="rpg-contour-defenseur" data-contour-defenseur="true"><span class="rpg-contour-defenseur__courant"></span></span></button>
  <button class="carte large"><span class="rpg-contour-defenseur" data-contour-defenseur="true"><span class="rpg-contour-defenseur__courant"></span></span></button>`);
  for (const index of [0, 1]) {
    const positions = await page.evaluate((index) => {
      const carte = document.querySelectorAll('.carte')[index];
      const contour = carte.querySelector('.rpg-contour-defenseur');
      const trait = contour.firstElementChild;
      const animation = trait.getAnimations()[0];
      animation.pause();
      const resultats = [0, 2500, 5000, 7500, 10000].map(temps => {
        animation.currentTime = temps;
        const c = carte.getBoundingClientRect(), t = trait.getBoundingClientRect();
        return { x: t.left - c.left, right: t.right - c.left, y: t.top - c.top, width: c.width, color: getComputedStyle(trait).backgroundColor };
      });
      return { resultats, pointerEvents: getComputedStyle(contour).pointerEvents, duration: animation.effect.getTiming().duration };
    }, index);
    const [depart, milieu, fin, retour, boucle] = positions.resultats;
    assert.equal(positions.duration, 5000);
    assert.equal(positions.pointerEvents, 'none');
    assert.equal(depart.color, 'rgb(147, 102, 47)');
    assert.ok(depart.x < milieu.x && milieu.x < fin.x && retour.x < fin.x, 'aller puis retour');
    assert.ok(Math.abs(milieu.x - retour.x) < 1 && Math.abs(depart.x - boucle.x) < 1, 'retour au point de départ');
    for (const p of positions.resultats) assert.ok(p.y === 2 && p.x >= 3 && p.right <= p.width - 3, 'trait limité au bord supérieur');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.rpg-contour-defenseur__courant').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.carte').first().evaluate(el => el.classList.add('is-reduced'));
  assert.equal(await page.locator('.rpg-contour-defenseur__courant').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  console.log('Trait Défenseur : couleur, aller-retour, tailles et mouvement réduit vérifiés.');
} finally { await browser.close(); }
