import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const feuilles = [...new Set(['RpgMobaBoard.jsx', 'RpgDuelPage.jsx'].flatMap(nom =>
  [...lire(nom).matchAll(/import '\.\/(.*?\.css)';/g)].map(([, css]) => css)))];
const css = feuilles.map(lire).join('\n');

function fixture(nombre, moba = false, vol = false) {
  const cartes = Array.from({ length: nombre }, (_, index) => {
    const place = index - (nombre - 1) / 2;
    const variables = `--hand-fan:${place};--hand-fan-arc:${place * place}`;
    if (moba) return `<div class="moba__hand-item" style="${variables}"><button class="moba__real-hand rpg-hand__card rpg-hand__card--img" data-index="${index}">${index}</button></div>`;
    const contenu = `<button class="rpg-hand__card rpg-hand__card--img${index === 2 ? ' is-targeting' : ''}" data-index="${index}" style="${variables}">${index}</button>`;
    if (index === 1 && vol) return `<span class="rpg-hand__pile"><button class="rpg-hand__card rpg-card-flight" style="position:fixed;left:20px;top:20px;width:80px;height:100px;${variables}">vol</button><span class="rpg-hand__flight-placeholder" style="width:80px;height:100px"></span></span>`;
    return `${index === 3 ? '<span class="rpg-hand__ecart"></span>' : ''}<span class="rpg-hand__pile">${contenu}${index === 1 ? '<span class="rpg-hand__pile-count">×3</span>' : ''}</span>`;
  }).join('');
  const main = moba
    ? `<div class="moba"><section class="moba__hand"><div class="moba__hand-cards" style="--hand-count:${nombre}">${cartes}</div></section></div>`
    : `<div class="rpg-battle rpg-battle--touch" data-scene="duel" data-mode-mana="essai"><div class="card-table"><div class="rpg-hand-dock"><div class="rpg-hand is-main-impaire" style="--hand-count:${nombre}"><span class="rpg-hand__cale-fantome"></span>${cartes}</div></div></div></div>`;
  return `<style>${css}</style><style>
    body { margin:0; }
    :root { --display:system-ui; --mono:monospace; }
    /* Le harnais fixe uniquement la surface et le dock. Les dimensions et
       transformations des cartes restent celles de toutes les feuilles réelles. */
    .rpg-battle[data-scene="duel"].rpg-battle--touch .card-table,
    .moba { position:relative; display:block; width:100vw; height:100dvh; padding:0; margin:0; }
    .rpg-battle[data-scene="duel"].rpg-battle--touch .card-table > .rpg-hand-dock,
    .moba .moba__hand { position:absolute; inset:auto 0 8px; width:100%; height:170px; padding:0; margin:0; }
    .rpg-hand__card, .moba__real-hand { background:#423050; color:white; }
  </style>${main}`;
}

test('mobile : grandes cartes en éventail, centrées et accessibles', async () => {
  const browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', req => req.abort());
    for (const [width, height] of [[320, 568], [390, 844], [430, 932], [844, 390], [1024, 768]]) {
      await page.setViewport({ width, height, isMobile: true, hasTouch: true });
      for (const moba of [false, true]) for (const nombre of [1, 5, 8, 12]) {
        // Le duel couché a sa propre disposition (rpg-duel-paysage.css, rpg-duel-disposition-pc.css).
        if (!moba && width > height) continue;
        await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1">${fixture(nombre, moba)}`);
        const valeurs = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll('[data-index]')];
          return cartes.map(carte => {
            const r = carte.getBoundingClientRect();
            const style = getComputedStyle(carte);
            const hote = carte.closest('.moba__hand-item') ?? carte;
            const transformation = new DOMMatrix(getComputedStyle(hote).transform);
            return { largeur: parseFloat(style.width), hauteur: parseFloat(style.height),
              gauche: r.left, droite: r.right, bas: r.bottom,
              angle: Math.atan2(transformation.b, transformation.a) * 180 / Math.PI,
              position: style.position, pointer: style.pointerEvents,
              accessible: (() => {
                for (let y = Math.max(0, r.top); y < Math.min(innerHeight, r.bottom); y += 3) {
                  for (let x = Math.max(0, r.left); x < Math.min(innerWidth, r.right); x += 3) {
                    if (document.elementFromPoint(x, y)?.closest('[data-index]') === carte) return true;
                  }
                }
                return false;
              })() };
          });
        });
        const contexte = `${width}×${height}, ${nombre} cartes, ${moba ? 'Conquête' : 'classique/PvP'}`;
        for (const carte of valeurs) {
          assert.ok(carte.largeur >= (width > height ? 64 : 72) - 1, `cartes agrandies : ${contexte} (${carte.largeur}px)`);
          assert.ok(carte.hauteur >= carte.largeur * 1.2, `face 4:5 : ${contexte}`);
          assert.ok(carte.gauche >= 0 && carte.droite <= width, `pas de rognage horizontal : ${contexte}`);
          assert.ok(carte.bas <= height, `pas de rognage en bas : ${contexte}`);
          assert.equal(carte.pointer, 'auto');
          assert.ok(carte.accessible, `chaque carte garde une zone tactile visible : ${contexte}`);
        }
        if (nombre > 1) {
          assert.ok(valeurs[0].angle < -1 && valeurs.at(-1).angle > 1, `éventail symétrique : ${contexte}`);
          assert.ok(valeurs[0].droite > valeurs[1].gauche, `recouvrement plutôt que rétrécissement : ${contexte}`);
          for (let i = 1; i < valeurs.length; i++) assert.ok(valeurs[i].gauche > valeurs[i - 1].gauche, `ordre des cartes : ${contexte}`);
        } else assert.equal(Math.round(valeurs[0].angle), 0);
        const centre = (valeurs[0].gauche + valeurs.at(-1).droite) / 2;
        assert.ok(Math.abs(centre - width / 2) < 2, `main centrée : ${contexte}`);
      }
    }
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1">${fixture(5, false, true)}`);
    const vol = await page.$eval('.rpg-card-flight', el => ({ position: getComputedStyle(el).position, marge: getComputedStyle(el).marginLeft, haut: el.getBoundingClientRect().top }));
    assert.equal(vol.position, 'fixed', 'la carte en vol quitte toujours la rangée');
    assert.ok(vol.haut < 50, 'le dock ne crée pas de nouveau repère pour le vol fixe');
  } finally { await browser.close(); }
});

test('l’éventail reste borné au tactile et conserve les repères de pioche et les interactions', () => {
  const mobile = lire('rpg-main-eventail-mobile.css');
  assert.match(mobile, /@media \(hover: none\), \(pointer: coarse\)/);
  assert.doesNotMatch(mobile, /!important/);
  assert.match(lire('RpgDuelPage.jsx'), /'--hand-fan': eventail/);
  assert.match(lire('RpgMobaBoard.jsx'), /'--hand-fan': eventail/);
  assert.match(lire('RpgDuelPage.jsx'), /onPointerDown/);
  assert.match(lire('rpg-battle.css'), /rotate\(var\(--hand-fan-angle\)\)/, 'la pioche rejoint le même éventail');
});
