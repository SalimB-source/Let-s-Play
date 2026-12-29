import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const source = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const css = [...source.matchAll(/import '\.\/(.*\.css)'/g)].map(([, file]) =>
  readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8')).join('\n') +
  readFileSync(new URL('../src/games/rpg-effets-complementaires.css', import.meta.url), 'utf8');

test('alerte rouge locale : portrait, jauge et voie, sans secousse et sans clignotement en mouvement réduit', async () => {
  const browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
  try {
    const page = await browser.newPage();
    for (const [width, height, touch] of [[1440, 900, false], [390, 844, true], [844, 390, true]]) {
      await page.setViewport({ width, height, isMobile: touch, hasTouch: touch });
      await page.setContent(`<meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style>
        <div class="rpg-battle${touch ? ' rpg-battle--touch' : ''}" data-scene="duel" data-mode-mana="essai">
        <div class="card-table"><div class="rpg-wizard-plate rpg-wizard-plate--joueur">
          <span class="rpg-wizard-plate__avatar"><span class="rpg-avatar-alerte-vie"></span><img alt=""></span>
          <span class="rpg-wizard-plate__pv rpg-jauge-vie is-danger"><span class="rpg-jauge-vie__rond">9</span></span>
        </div></div><div class="moba__health-bar is-danger"><i></i></div></div>`);
      const masques = await page.evaluate(() => [
        '.rpg-jauge-vie__rond', '.moba__health-bar',
      ].map(selector => {
        const el = document.querySelector(selector);
        const style = getComputedStyle(el);
        const pulse = getComputedStyle(el, '::after');
        const ancienCalque = getComputedStyle(document.querySelector('.rpg-jauge-vie'), '::after');
        return { overflow: style.overflow, decoupe: pulse.clipPath, inset: [pulse.top, pulse.right, pulse.bottom, pulse.left],
          shadow: pulse.boxShadow, width: parseFloat(pulse.width), height: parseFloat(pulse.height),
          clientWidth: el.clientWidth, clientHeight: el.clientHeight, ancienContenu: ancienCalque.content };
      }));
      // La monture de la barre du duel dépasse du rond : la pulsation s'y découpe seule.
      assert.match(masques[0].decoupe, /^inset\(/, `${width} : la pulsation reste sur le sang`);
      assert.equal(masques[1].overflow, 'hidden', `${width} : la pulsation reste écrêtée`);
      for (const masque of masques) {
        assert.deepEqual(masque.inset, ['0px', '0px', '0px', '0px'], 'aucun débordement du calque rouge');
        assert.ok(masque.shadow.split(/,(?![^()]*\))/).every(ombre => ombre.includes('inset')), 'halos uniquement intérieurs');
        // clientWidth/clientHeight sont arrondis à l'entier : une jauge de 326,47 px annonce 326.
        assert.ok(masque.width <= masque.clientWidth + 0.5 && masque.height <= masque.clientHeight + 0.5);
        assert.ok(['none', 'normal'].includes(masque.ancienContenu), 'aucun calque sur la plaque extérieure');
      }
      for (const [systemeReduit, jeuReduit] of [[false, false], [true, false], [false, true]]) {
        await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: systemeReduit ? 'reduce' : 'no-preference' }]);
        await page.evaluate(reduit => document.querySelector('.rpg-battle').classList.toggle('is-reduced', reduit), jeuReduit);
        const styles = await page.evaluate(() => [
          ['.rpg-avatar-alerte-vie', null], ['.rpg-jauge-vie__rond', '::after'], ['.moba__health-bar', '::after'],
        ].map(([selector, pseudo]) => {
          const el = document.querySelector(selector);
          const style = getComputedStyle(el, pseudo);
          // Contrôler la variation d'opacité sans attendre une seconde réelle.
          const animations = el.getAnimations({ subtree: true }).filter(a => a.animationName === 'rpg-danger-jauge');
          const animation = animations[0];
          let opacites = [];
          const transformAvant = style.transform;
          if (animation) {
            animation.pause();
            for (const currentTime of [0, 700]) {
              animation.currentTime = currentTime;
              opacites.push(Number(getComputedStyle(el, pseudo).opacity));
            }
          }
          return { name: style.animationName, color: style.backgroundColor, pointer: style.pointerEvents,
            duration: style.animationDuration, opacity: Number(style.opacity), transform: style.transform, transformAvant, opacites };
        }));
        for (const style of styles) {
          assert.equal(style.color, 'rgb(255, 16, 16)', `${width} : rouge`);
          assert.equal(style.pointer, 'none', 'aucun clic intercepté');
          assert.equal(style.transform, style.transformAvant, 'aucune secousse pendant le clignotement');
          if (systemeReduit || jeuReduit) {
            assert.equal(style.name, 'none');
            assert.ok(style.opacity > 0, 'alerte fixe toujours lisible');
          } else {
            assert.equal(style.name, 'rpg-danger-jauge');
            assert.equal(style.duration, '1.4s', 'pulsation lente');
            assert.ok(style.opacites[1] > style.opacites[0], 'le rouge clignote réellement');
          }
        }
      }
    }
  } finally { await browser.close(); }
});
