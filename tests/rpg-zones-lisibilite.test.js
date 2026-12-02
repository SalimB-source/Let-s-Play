import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
// Même ordre que la page : les surcharges de plateau/mobile doivent participer
// aux mesures, pas seulement la première définition d'un sélecteur.
const styles = [...lire('RpgDuelPage.jsx').matchAll(/import '\.\/(.*?\.css)';/g)]
  .map(([, nom]) => lire(nom)).join('\n') + lire('rpg-contre-prepare.css');
const pile = variant => `<div class="rpg-card-pile rpg-card-pile--${variant}">
  <span class="rpg-card-pile__stack"><span class="rpg-card-pile__card"></span></span>
  <b>12</b><small>${variant === 'deck' ? 'Paquet' : 'Cimetière'}</small></div>`;
const zones = camp => `<div class="rpg-card-piles rpg-card-piles--${camp}">${pile('graveyard')}
  ${camp === 'player' ? `<span class="rpg-deck-revenu-wrap"><span class="rpg-deck-revenu">Tour suivant : +2 or <small>de base</small></span>${pile('deck')}</span>` : pile('deck')}</div>`;
const fixture = `<style>${styles}</style><style>
  :root { --display: system-ui; --mono: monospace; }
  body { margin: 0; }
</style><div class="rpg-battle" data-scene="duel" style="height:100vh">
  <div class="card-table" style="position:relative;width:100%;height:100%">
    ${zones('player')}${zones('opponent')}
    <div class="rpg-wizard-plate rpg-wizard-plate--joueur">
      <span class="rpg-wizard-plate__profile-name">Un pseudonyme particulièrement long sans troncature</span>
    </div>
    <div class="rpg-card rpg-card--img has-arme" style="position:absolute;top:200px;left:50%;width:80px;height:100px">
      <span class="rpg-card__contre-prepare"><svg viewBox="0 0 28 18"></svg></span>
    </div>
  </div>
</div>`;

test('zones : dimensions communes, revenu ancré au deck et œil entièrement dégagé (Chromium)', async () => {
  const browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
  try {
    const page = await browser.newPage();
    // Aucune ressource réseau n'est nécessaire à ces mesures de géométrie.
    await page.setRequestInterception(true);
    page.on('request', request => request.abort());
    for (const width of [1440, 1024, 768, 620, 390]) {
      await page.setViewport({ width, height: 900 });
      await page.setContent(fixture);
      const mesures = await page.evaluate(() => {
        const rect = element => {
          const { x, y, width, height, top, bottom } = element.getBoundingClientRect();
          return { x, y, width, height, top, bottom };
        };
        return {
          souris: matchMedia('(hover: hover) and (pointer: fine)').matches,
          zones: [...document.querySelectorAll('.rpg-card-piles')].map(zone => {
            const deck = zone.querySelector('.rpg-card-pile--deck');
            const tombe = zone.querySelector('.rpg-card-pile--graveyard');
            return { deck: rect(deck), tombe: rect(tombe),
              stackDeck: rect(deck.querySelector('.rpg-card-pile__stack')),
              stackTombe: rect(tombe.querySelector('.rpg-card-pile__stack')) };
          }),
          revenu: rect(document.querySelector('.rpg-deck-revenu')),
          tailleRevenu: parseFloat(getComputedStyle(document.querySelector('.rpg-deck-revenu')).fontSize),
          oeil: rect(document.querySelector('.rpg-card__contre-prepare')),
          carte: rect(document.querySelector('.rpg-card')),
          margeOeil: parseFloat(getComputedStyle(document.querySelector('.rpg-card')).overflowClipMargin),
          nom: rect(document.querySelector('.rpg-wizard-plate__profile-name')),
          plaque: rect(document.querySelector('.rpg-wizard-plate')),
          nomStyle: getComputedStyle(document.querySelector('.rpg-wizard-plate__profile-name')).whiteSpace,
        };
      });
      for (const zone of mesures.zones) {
        assert.equal(zone.deck.width, zone.tombe.width, `largeur à ${width}px`);
        assert.equal(zone.deck.height, zone.tombe.height, `hauteur à ${width}px`);
        assert.equal(zone.stackDeck.width, zone.stackTombe.width, `illustrations à ${width}px`);
        assert.equal(zone.stackDeck.height, zone.stackTombe.height);
        assert.equal(zone.deck.bottom, zone.tombe.bottom, 'piles alignées en bas');
      }
      const deck = mesures.zones[0].deck;
      assert.ok(Math.abs(mesures.revenu.x + mesures.revenu.width / 2 - deck.x - deck.width / 2) < 1, 'revenu centré sur le deck');
      assert.ok(deck.top - mesures.revenu.bottom >= 8 && deck.top - mesures.revenu.bottom <= 10, 'revenu juste au-dessus du deck');
      assert.ok(mesures.tailleRevenu >= 16, 'revenu agrandi');
      assert.ok(mesures.carte.top - mesures.oeil.bottom >= 12, 'œil remonté');
      assert.ok(mesures.margeOeil >= mesures.carte.top - mesures.oeil.top, 'œil non rogné, même avec une arme');
      if (width >= 900 && mesures.souris) {
        assert.ok(mesures.plaque.top - mesures.nom.bottom >= 17, 'le nom respire au-dessus du portrait');
        assert.equal(mesures.nomStyle, 'normal', 'un nom long peut revenir à la ligne');
        assert.ok(mesures.nom.height > 30, 'le nom long reste lisible sur plusieurs lignes');
      }
    }
  } finally { await browser.close(); }
});

test('nom du joueur : espace et retour à la ligne sur le rail de bureau', () => {
  const css = lire('rpg-avatars-plateau.css');
  const nom = css.slice(css.indexOf('.rpg-wizard-plate--joueur :is(.rpg-wizard-plate__profile-name'));
  const regle = nom.slice(0, nom.indexOf('}'));
  assert.match(regle, /bottom: calc\(100% \+ 18px\)/);
  assert.match(regle, /white-space: normal/);
  assert.match(regle, /overflow-wrap: anywhere/);
  assert.match(regle, /max-width: min\(260px, 30vw\)/);
});
