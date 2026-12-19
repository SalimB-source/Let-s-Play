// Vrai plateau rempli : taille des cartes, alignement et clics, PC/mobile.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';

const entree = '/__cartes-plateau-check.js';
const server = await createServer({ configFile: false, base: '/', logLevel: 'error',
  server: { host: '0.0.0.0', port: 0, allowedHosts: true }, plugins: [react(), {
    name: 'cartes-plateau-check',
    resolveId(id) { if (id === entree) return '\0cartes-plateau-check'; },
    load(id) {
      if (id !== '\0cartes-plateau-check') return;
      return `import '/src/styles.css';
        import React from 'react';
        import { createRoot } from 'react-dom/client';
        import Page from '/src/games/RpgDuelPage.jsx';
        import { rpgNouveauDuel, rpgJouerCreature } from '/src/games/rpgDuel.js';
        const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], lignes: true, pvp: true, rng: () => .99 });
        Object.assign(d, { numeroTour: 8, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
        for (const side of ['joueur', 'sorcier']) {
          Object.assign(d[side], { or: 100, manaChoixEnAttente: null, deck: Array(20).fill('viking-des-neiges') });
          d.tour = side; d.phase = 'principale';
          for (let slot = 0; slot < 8; slot++) {
            const id = slot < 4 ? 'viking-des-neiges' : 'archere-viking-du-givre';
            d[side].main = [id];
            const r = rpgJouerCreature(d, side, id, null, { emplacement: slot });
            if (!r.ok) throw new Error('Fixture : ' + JSON.stringify(r));
          }
          d[side].main = Array(5).fill('viking-des-neiges');
        }
        d.tour = 'joueur'; d.phase = 'principale';
        createRoot(document.getElementById('root')).render(React.createElement(Page, { pvp: { vue: d, seq: 1, onIntention: async () => ({ ok: true }), onQuitter() {}, onAbandon() {} } }));`;
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (req.url !== '/__cartes-plateau-check') return next();
        try {
          res.setHeader('Content-Type', 'text/html');
          res.end(await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="${entree}"></script></body></html>`));
        } catch (error) { next(error); }
      });
    },
  }] });

// Rejouer l'ancienne échelle sans toucher au moteur ni aux fichiers : les
// autres styles sont identiques, donc la main ne doit pas changer de taille.
const anciennesMesures = [
  ['--rpg-lignes-gap: clamp(16px, 2vh, 24px)', '--rpg-lignes-gap: clamp(28px, 4.2vh, 48px)'],
  ['clamp(92px, min(14vw, 23.5vh), 200px)', 'clamp(86px, min(13vw, 22vh), 185px)'],
  ['clamp(68px, min(10.2vw, 14.5vh), 150px)', 'clamp(64px, min(9.5vw, 13.5vh), 140px)'],
  ['var(--duel-card, 64px)) * .72)', 'var(--duel-card, 64px)) * .66)'],
  ['- 12px) / 2.6)', '- 12px) / 2.72)'],
  ['calc(var(--rpg-field-card) * 1.10)', 'calc(var(--rpg-field-card) * 1.02)'],
];
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(),
    args: serverlessChromium.args.filter(arg => arg !== '--single-process'), headless: true });
  for (const [width, height, mobile] of [[1280, 720, false], [1440, 900, false], [1920, 1080, false],
    [320, 568, true], [390, 844, true], [768, 1024, true], [568, 320, true], [844, 390, true]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__cartes-plateau-check`);
    await page.locator('.card-row--equipe > [data-entity-id]').first().waitFor();
    // Au repos, le duel ne dessine pas les cases tactiques. Ajoute une grille
    // de mesure transparente, calquée sur les 4 colonnes × 2 lignes, pour
    // comparer les cartes aux mêmes cellules CSS sans toucher au jeu.
    await page.evaluate(() => {
      for (const row of document.querySelectorAll('.card-row[data-lignes="true"]')) {
        let slots = row.querySelector('.rpg-creature-slots');
        if (!slots) {
          const cote = row.classList.contains('card-row--equipe') ? 'joueur' : 'ennemi';
          slots = document.createElement('div');
          slots.className = `rpg-creature-slots rpg-creature-slots--${cote}`;
          row.prepend(slots);
        }
        if (slots.querySelector('.rpg-creature-slot')) continue;
        slots.dataset.grilleMesure = 'true';
        slots.setAttribute('aria-hidden', 'true');
        for (let index = 0; index < 8; index++) {
          const ligne = index < 4 ? 'front' : 'fond';
          const slot = document.createElement('span');
          slot.className = `rpg-creature-slot ${ligne === 'front' ? 'is-front' : 'is-fond'}`;
          slot.dataset.ligne = ligne;
          slot.dataset.caseIndex = String(index);
          slot.style.setProperty('--case-col', String((index % 4) + 1));
          slots.append(slot);
        }
        row.prepend(slots);
      }
    });
    const mesurer = () => page.evaluate(() => {
      const box = el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }; };
      const colonnes = [...document.querySelectorAll('.card-row[data-lignes="true"]')].map(row => {
        const probe = document.createElement('i');
        probe.style.cssText = 'position:absolute;width:var(--essai-colonne);height:0;visibility:hidden;pointer-events:none';
        row.querySelector('.rpg-creature-slots').append(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
      });
      return {
        cartes: [...document.querySelectorAll('.card-row > [data-entity-id]')].map(el => ({ ...box(el), cssWidth: el.offsetWidth, hit: document.elementFromPoint(el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2, el.getBoundingClientRect().y + el.getBoundingClientRect().height / 2)?.className,
          clic: [.25, .5, .75].some(y => el.contains(document.elementFromPoint(el.getBoundingClientRect().x + el.getBoundingClientRect().width / 2, el.getBoundingClientRect().y + el.getBoundingClientRect().height * y))) })),
        cases: [...document.querySelectorAll('.rpg-creature-slot')].map(box),
        colonnes,
        main: document.querySelector('.rpg-hand .rpg-hand__card')?.offsetWidth,
      };
    });
    const apres = await mesurer();
    assert.equal(apres.cartes.length, 16, `${width}×${height} : les deux camps sont remplis`);
    assert.equal(apres.cases.length, 16, `${width}×${height} : grille de mesure présente dans les deux rangées`);
    await page.evaluate(paires => {
      for (const style of document.querySelectorAll('style[data-vite-dev-id]')) {
        for (const [actuel, ancien] of paires) style.textContent = style.textContent.replaceAll(actuel, ancien);
      }
    }, anciennesMesures);
    const avant = await mesurer();
    for (const [index, c] of apres.cartes.entries()) {
      assert.ok(c.x >= -1 && c.y >= -1 && c.right <= width + 1 && c.bottom <= height + 1,
        `${width}×${height} : carte hors écran ${JSON.stringify(c)}`);
      // La main peut déjà recouvrir une partie du fond sur certaines tailles.
      // Ne pas rendre inaccessible une carte qui était encore atteignable.
      assert.ok(c.clic || !avant.cartes[index].clic, `${width}×${height} : carte accessible ${JSON.stringify(c)}`);
      // Tolérance de 2 px pour la perspective 3D des faces, pas une autre grille.
      assert.ok(apres.cases.some(s => Math.abs((s.x + s.width / 2) - (c.x + c.width / 2)) < 2
        && Math.abs((s.y + s.height / 2) - (c.y + c.height / 2)) < 4), `${width}×${height} : case alignée sur sa carte`);
    }
    assert.equal(apres.main, avant.main, 'la main garde sa taille');
    const facteur = apres.cartes[0].cssWidth / avant.cartes[0].cssWidth;
    // Une autre contrainte viewport peut déjà plafonner la colonne : dans ce
    // cas, l'ancienne et la nouvelle formule ont la même largeur effective.
    const colonnePlafonnee = Math.abs(apres.colonnes[0] - avant.colonnes[0]) < 0.5;
    const facteurMinimum = (mobile && height <= 500) || colonnePlafonnee ? 1 : 1.02;
    assert.ok(facteur >= facteurMinimum && facteur < 1.13, `${width}×${height} : agrandissement modéré (${facteur.toFixed(3)}, colonne ${apres.colonnes[0].toFixed(2)}px / ancienne ${avant.colonnes[0].toFixed(2)}px)`);
    const notePlafond = facteur < 1.02 && colonnePlafonnee ? ' (colonne déjà contrainte)' : '';
    console.log(`${width}×${height} : +${((facteur - 1) * 100).toFixed(1)} %${notePlafond}, 16 cartes alignées, aucune nouvelle carte inaccessible, main inchangée`);
    await context.close();
  }
  const anciensMoba = [
    ['min(11.3vw, 15.6vh, 149px)', 'min(10.5vw, 14.5vh, 138px)'],
    ['min(14.5vw, 16.4vh, 104px)', 'min(13.5vw, 15.2vh, 96px)'],
    ['min(18.3vw, 12.2vh, 93px)', 'min(17vw, 11.3vh, 86px)'],
    ['min(13.6vw, 17.8vh, 212px)', 'min(12.6vw, 16.5vh, 196px)'],
  ];
  for (const [width, height, mobile] of [[1440, 900, false], [1920, 1080, false], [390, 844, true], [844, 390, true]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/scripts/rpg-moba-plateau-visuel.html?test`);
    await page.locator('.moba__mulligan .moba__primary').click();
    await page.locator('.moba__mulligan').waitFor({ state: 'detached' });
    await page.locator('.moba__hand-cards .moba__card').first().click();
    await page.locator('[data-moba-side="joueur"] .moba__slot.is-empty:not(:disabled)').first().click();
    const card = page.locator('.moba__real-slot .rpg-card').first();
    await card.waitFor();
    const apres = await card.evaluate(el => ({ width: el.offsetWidth, height: el.offsetHeight }));
    const main = await page.locator('.moba__hand-cards .moba__card').first().evaluate(el => el.offsetWidth);
    await page.evaluate(paires => {
      for (const style of document.querySelectorAll('style[data-vite-dev-id]')) {
        for (const [actuel, ancien] of paires) style.textContent = style.textContent.replaceAll(actuel, ancien);
      }
    }, anciensMoba);
    const avant = await card.evaluate(el => el.offsetWidth);
    assert.ok(apres.width >= avant && apres.width <= avant * 1.13, 'Conquête : agrandissement borné par la place dans la voie');
    assert.ok(Math.abs(apres.height / apres.width - 1.25) < .04, 'Conquête : face complète au ratio 4:5');
    assert.equal(await page.locator('.moba__hand-cards .moba__card').first().evaluate(el => el.offsetWidth), main, 'Conquête : main inchangée');
    console.log(`Conquête ${width}×${height} : +${((apres.width / avant - 1) * 100).toFixed(1)} %, pose et ratio vérifiés`);
    await context.close();
  }
} finally { await browser?.close(); await server.close(); }
