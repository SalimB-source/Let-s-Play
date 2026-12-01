// Vérifie le contour animé dans Chromium ; RPG_TEST_CHROMIUM peut fournir le navigateur.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const css = await readFile(new URL('../src/games/rpg-contour-defenseur.css', import.meta.url), 'utf8');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  const contour = `<span class="rpg-contour-defenseur" data-contour-defenseur="true"><svg class="rpg-contour-defenseur__svg" viewBox="0 0 100 100" preserveAspectRatio="none"><rect class="rpg-contour-defenseur__courant" x="1" y="1" width="98" height="98" rx="3" pathLength="100" vector-effect="non-scaling-stroke" /></svg></span>`;
  await page.setContent(`<!doctype html><style>${css}
    .carte { position: relative; width: 100px; height: 125px; background: #18100b; border: 0; padding: 0; }
    .large { width: 245px; }
  </style><button class="carte">${contour}</button><button class="carte large">${contour}</button>`);
  for (const index of [0, 1]) {
    const mesures = await page.evaluate((index) => {
      const carte = document.querySelectorAll('.carte')[index];
      const contour = carte.querySelector('.rpg-contour-defenseur');
      const trait = contour.querySelector('rect');
      const animation = trait.getAnimations()[0];
      animation.pause();
      const offsets = [0, 1250, 2500, 3750, 5000].map(temps => {
        animation.currentTime = temps;
        return parseFloat(getComputedStyle(trait).strokeDashoffset);
      });
      const c = carte.getBoundingClientRect(), svg = trait.ownerSVGElement.getBoundingClientRect();
      return { offsets, pointerEvents: getComputedStyle(contour).pointerEvents,
        duration: animation.effect.getTiming().duration, color: getComputedStyle(trait).stroke,
        dash: getComputedStyle(trait).strokeDasharray, largeur: c.width, hauteur: c.height,
        svgLargeur: svg.width, svgHauteur: svg.height, rect: trait.getAttribute('pathLength'),
        nonDeforme: trait.getAttribute('vector-effect') };
    }, index);
    assert.equal(mesures.duration, 5000);
    assert.equal(mesures.pointerEvents, 'none');
    assert.equal(mesures.color, 'rgb(215, 172, 104)');
    assert.equal(mesures.dash, '84px, 16px');
    assert.deepEqual(mesures.offsets, [0, -25, -50, -75, 0], 'le segment parcourt une boucle complète');
    assert.ok(mesures.svgLargeur > mesures.largeur * .95 && mesures.svgHauteur > mesures.hauteur * .95);
    assert.equal(mesures.rect, '100'); assert.equal(mesures.nonDeforme, 'non-scaling-stroke');
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await page.locator('.rpg-contour-defenseur__courant').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('.carte').first().evaluate(el => el.classList.add('is-reduced'));
  assert.equal(await page.locator('.rpg-contour-defenseur__courant').first().evaluate(el => getComputedStyle(el).animationName), 'none');
  console.log('Contour Défenseur : tour complet, cartes portrait et paysage, mouvement réduit vérifiés.');
} finally { await browser.close(); }
