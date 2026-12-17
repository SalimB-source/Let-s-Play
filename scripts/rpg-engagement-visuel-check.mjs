import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import { latestPublishedNewsPlugin } from './lib/latest-published-news.mjs';

const probe = { name: 'engagement-probe', enforce: 'pre', transform(code, id) {
  if (id.endsWith('RpgMobaBoard.jsx')) {
    const ancre = '  const [version, redraw] = useReducer((n) => n + 1, 0);';
    if (!code.includes(ancre)) throw Error('sonde Conquête introuvable');
    return code.replace(ancre, `${ancre}\n window.__etatTest = duel; window.__forceTest = redraw;`);
  }
  if (id.endsWith('RpgDuelPage.jsx')) {
    const ancre = '  const duel = duelRef.current;';
    if (!code.includes(ancre)) throw Error('sonde duel introuvable');
    return code.replace(ancre, `${ancre}\n window.__etatTest = duel; window.__forceTest = force;`);
  }
  return null;
} };
/** Le gris d'engagement s'applique à la carte entière ; le mal d'invocation
 *  reste limité au portrait. Les filtres calculés des enfants ne reflètent pas
 *  celui de leur parent, d'où les deux assertions distinctes. */
async function verifierIllustration(carte, { grisCarte = false, grisPortrait = false } = {}) {
  const infos = await carte.evaluate((el) => {
    const portrait = el.matches('.rpg-card') ? el.querySelector(':scope > .rpg-card__img') : el.querySelector(':scope > img');
    const elements = [...el.querySelectorAll('.rpg-card-icone, .rpg-effet-icone, .rpg-card__stat--atk, .rpg-card__pt, .rpg-card-element-badge, .moba__slot-label')];
    return { portrait: portrait && getComputedStyle(portrait).filter, carte: getComputedStyle(el).filter,
      hover: el.matches(':hover'), focus: el.matches(':focus'), focusVisible: el.matches(':focus-visible'),
      classes: el.className, parent: el.parentElement?.className, indicateurs: elements.map((item) => getComputedStyle(item).filter) };
  });
  assert.ok(infos.portrait !== null, 'portrait présent');
  if (grisPortrait) assert.match(infos.portrait, /grayscale\(1\)/, 'portrait entièrement grisé');
  else assert.doesNotMatch(infos.portrait, /grayscale/, 'le portrait ne porte pas seul le gris d’engagement');
  if (grisCarte) assert.match(infos.carte, /grayscale\(1\)/,
    `la carte engagée est entièrement grisée (${infos.classes}; parent: ${infos.parent}; hover: ${infos.hover}; focus: ${infos.focus}; focus-visible: ${infos.focusVisible})`);
  else assert.doesNotMatch(infos.carte, /grayscale/,
    `la carte ne porte pas le filtre d’engagement (${infos.classes}; parent: ${infos.parent})`);
  assert.ok(infos.indicateurs.length, 'indicateurs présents');
  for (const filtre of infos.indicateurs) assert.doesNotMatch(filtre, /grayscale/, 'icône ou valeur reste lisible');
}

/** Éloigne le pointeur de la zone survolable, même après un scroll dans la carte. */
async function retirerPointeur(page, cible) {
  const zone = await cible.elementHandle();
  const [x, y] = await page.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const points = [[innerWidth - 8, innerHeight - 8], [8, innerHeight - 8],
      [innerWidth - 8, 8], [8, 8], [innerWidth / 2, 8], [innerWidth / 2, innerHeight - 8]];
    return points.find(([px, py]) => px < rect.left - 12 || px > rect.right + 12 || py < rect.top - 12 || py > rect.bottom + 12)
      ?? [-10, -10];
  }, zone);
  await page.mouse.move(x, y);
  await page.evaluate(() => document.activeElement?.blur());
}

/** Le survol précis révèle les couleurs, puis le gris revient quand on sort. */
async function verifierCouleursSurvol(page, cibleSurvol, carte = cibleSurvol) {
  const element = await carte.elementHandle();
  await page.evaluate(() => document.activeElement?.blur());
  const [x, y] = await page.evaluate((el) => {
    el.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const rect = el.getBoundingClientRect();
    return [rect.left + rect.width / 2, rect.top + rect.height / 2];
  }, element);
  // Déplacer la souris sur la carte évite l'action Playwright `hover()` qui
  // peut expirer sur des boutons désactivés ou des rangées de cartes.
  await page.mouse.move(x, y);
  await page.waitForTimeout(350); // laisse finir la transition du filtre
  await verifierIllustration(carte);
  await retirerPointeur(page, cibleSurvol);
  await page.waitForTimeout(350);
  await verifierIllustration(carte, { grisCarte: true });
}

const server = await createServer({ configFile: false, plugins: [probe, latestPublishedNewsPlugin(), (await import('@vitejs/plugin-react')).default()], server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
let browser;
try {
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const duelOnly = process.env.RPG_TEST_DUEL_ONLY || process.env.RPG_TEST_DUEL_MOBILE_ONLY;
  const scenariosMoba = duelOnly ? [] : [[1440, 900, false], [844, 390, false], [844, 390, true]];
  for (const [width, height, autonome] of scenariosMoba) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`${base}/scripts/rpg-moba-plateau-visuel.html?test${autonome ? '&autonome' : ''}`, { waitUntil: 'domcontentloaded' });
    await page.locator('.moba__mulligan .moba__primary').click();
    const ids = await page.evaluate(async () => {
      const m = await import('/src/games/rpgMobaLocal.js'); const d = window.__etatTest;
      d.joueur.main = ['ashigaru-des-braises']; d.moba.creaturesJouees.joueur = false;
      const a = m.rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
      d.joueur.main = ['ashigaru-des-braises']; d.moba.creaturesJouees.joueur = false;
      const b = m.rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 1).entite;
      if (!a || !b) throw Error('pose impossible');
      a.attaquee = true; a.malInvocation = false; a.defenseur = true;
      b.attaquee = false; b.malInvocation = true; b.rapidite = false;
      d.moba.creaturesJouees.joueur = false; window.__forceTest();
      return [a.id, b.id];
    });
    const select = (id) => page.locator(`[data-moba-entity="${id}"] .moba__slot`).first();
    const a = select(ids[0]), b = select(ids[1]);
    const aWrapper = page.locator(`[data-moba-entity="${ids[0]}"]`).first();
    await a.waitFor({ state: 'attached' });
    // Laisser finir l’animation d’arrivée, qui applique son propre filtre.
    await page.waitForTimeout(800);
    // L'engagement grise toute la carte ; le survol la révèle en couleurs.
    await verifierIllustration(a, { grisCarte: true });
    await verifierCouleursSurvol(page, aWrapper, a);
    // Le mal d'invocation ne grise que l'art.
    await verifierIllustration(b, { grisPortrait: true });
    assert.ok(await a.evaluate(el => el.classList.contains('is-attacked')));
    assert.ok(await b.evaluate(el => el.classList.contains('is-summoning-sick')));
    await page.evaluate((id) => {
      const entite = window.__etatTest.joueur.creatures.find((candidate) => candidate.id === id);
      entite.attaquee = false;
      entite.aActiveEffetCeTour = true;
      window.__forceTest();
    }, ids[0]);
    assert.ok(await a.evaluate(el => el.classList.contains('is-action-effectuee')),
      'l’activation est marquée dans le rendu MOBA autonome et partagé');
    await verifierIllustration(a, { grisCarte: true });
    await page.evaluate((id) => {
      const entite = window.__etatTest.joueur.creatures.find((candidate) => candidate.id === id);
      entite.attaquee = true;
      entite.aActiveEffetCeTour = false;
      window.__forceTest();
    }, ids[0]);
    assert.equal(await a.evaluate(el => el.dataset.combatTilted ?? 'false'), 'false',
      'une créature engagée reste droite');
    const tailles = await Promise.all([a, b].map(c => c.evaluate(el => ({ width: el.offsetWidth, height: el.offsetHeight, scale: getComputedStyle(el).scale }))));
    assert.ok(Math.abs(tailles[0].width - tailles[1].width) < 1 && Math.abs(tailles[0].height - tailles[1].height) < 1);
    assert.notEqual(tailles[0].scale, '1.1');
    await page.evaluate(() => { const d = window.__etatTest; d.joueur.creatures.forEach(e => {
      e.attaquee = false; e.malInvocation = false; e.ready = true;
      e.aActiveEffetCeTour = false; e.defensePreparee = false;
    }); window.__forceTest(); });
    // Attendre la fin de la transition du filtre, pas seulement le re-rendu React.
    await page.waitForFunction((entityIds) => entityIds.every((id) => {
      const carte = document.querySelector(`[data-moba-entity="${id}"] .moba__slot`);
      return carte && !getComputedStyle(carte).filter.includes('grayscale');
    }), ids, { timeout: 5000 });
    for (const c of [a, b]) await verifierIllustration(c);
    await page.close(); console.log(`${width}×${height} Conquête ${autonome ? 'autonome' : 'partagé'} : états et taille vérifiés`);
  }
  const scenariosDuel = process.env.RPG_TEST_DUEL_MOBILE_ONLY ? [[844, 390]]
    : process.env.RPG_TEST_DUEL_ONLY ? [[1440, 900]] : [[1440, 900], [844, 390]];
  for (const [width, height] of scenariosDuel) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.addInitScript(() => { Math.random = () => .425; });
    await page.goto(`${base}/scripts/rpg-plateau-visuel.html?split`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Deck', exact: true }).click();
    await page.locator('.rpg-deck-choice__button').first().click();
    await page.locator('.rpg-deck-detail__play').click();
    await page.getByRole('button', { name: 'Garder cette main', exact: true }).click({ noWaitAfter: true });
    await page.locator('.rpg-mulligan').waitFor({ state: 'detached' });
    const ids = await page.evaluate(async () => {
      const m = await import('/src/games/rpgDuel.js'), d = window.__etatTest;
      for (const c of Object.keys(d.joueur.mana)) d.joueur.mana[c] = 30;
      d.joueur.main = ['ashigaru-des-braises']; d.joueur.invocationNormaleJouee = false;
      const a = m.rpgJouerCreature(d, 'joueur', 'ashigaru-des-braises').entite;
      d.joueur.main = ['ashigaru-des-braises']; d.joueur.invocationNormaleJouee = false;
      const b = m.rpgJouerCreature(d, 'joueur', 'ashigaru-des-braises').entite;
      if (!a || !b) throw Error('pose impossible');
      a.attaquee = true; a.malInvocation = false; a.defenseur = true;
      b.attaquee = false; b.malInvocation = true; b.rapidite = false;
      d.joueur.invocationNormaleJouee = false;
      return [a.id, b.id];
    });
    await page.evaluate(() => window.__forceTest());
    const a = page.locator(`[data-entity-id="${ids[0]}"]`), b = page.locator(`[data-entity-id="${ids[1]}"]`);
    await a.waitFor({ state: 'attached' }); await b.waitFor({ state: 'attached' });
    // Laisser finir l’animation d’arrivée, qui applique son propre filtre.
    await page.waitForTimeout(800);
    await retirerPointeur(page, a);
    await verifierIllustration(a, { grisCarte: true });
    await verifierCouleursSurvol(page, a);
    await verifierIllustration(b, { grisPortrait: true });
    await page.evaluate((id) => {
      const entite = window.__etatTest.joueur.creatures.find((candidate) => candidate.id === id);
      entite.attaquee = false;
      entite.aActiveEffetCeTour = true;
      entite.ready = false;
      window.__forceTest();
    }, ids[0]);
    await retirerPointeur(page, a);
    assert.equal(await a.evaluate(el => el.classList.contains('is-action-effectuee')), true,
      'utiliser un effet marque aussi la carte comme ayant agi');
    await verifierIllustration(a, { grisCarte: true });
    await page.evaluate((id) => {
      const entite = window.__etatTest.joueur.creatures.find((candidate) => candidate.id === id);
      entite.attaquee = true;
      entite.aActiveEffetCeTour = false;
      window.__forceTest();
    }, ids[0]);
    await retirerPointeur(page, a);
    const ciblageSurCarteEngagee = await a.evaluate((el) => {
      el.classList.add('is-spell-target');
      const style = getComputedStyle(el);
      return { filtre: style.filter, contour: style.outlineStyle, halo: style.boxShadow };
    });
    assert.match(ciblageSurCarteEngagee.filtre, /grayscale\(1\)/,
      'la cible engagée reste grise');
    assert.equal(ciblageSurCarteEngagee.contour, 'solid',
      'le contour rouge de ciblage reste visible sur la carte grise');
    assert.notEqual(ciblageSurCarteEngagee.halo, 'none',
      'le halo de ciblage reste visible sur la carte grise');
    await a.evaluate(el => {
      el.classList.remove('is-spell-target');
      el.classList.add('is-ciblable');
    });
    await page.waitForTimeout(80);
    const filtreCiblable = await a.evaluate(el => ({
      filtre: getComputedStyle(el).filter,
      contour: getComputedStyle(el).outlineStyle,
      halo: getComputedStyle(el).boxShadow,
    }));
    assert.match(filtreCiblable.filtre, /grayscale\(1\)/,
      'la pulsation cyan garde le gris au repos');
    assert.equal(filtreCiblable.contour, 'solid', 'le contour cyan reste visible');
    assert.notEqual(filtreCiblable.halo, 'none', 'le halo cyan reste visible');
    await verifierCouleursSurvol(page, a);
    await a.evaluate(el => el.classList.remove('is-ciblable'));
    assert.equal(await a.evaluate(el => el.dataset.combatTilted ?? 'false'), 'false',
      'attaquer ne penche plus la carte une fois l’assaut résolu');
    const tailles = await Promise.all([a,b].map(c => c.evaluate(el => ({ width: el.offsetWidth, height: el.offsetHeight, scale: getComputedStyle(el).scale }))));
    assert.ok(Math.abs(tailles[0].width - tailles[1].width) < 1 && Math.abs(tailles[0].height - tailles[1].height) < 1);
    assert.notEqual(tailles[0].scale, '1.1');
    const terrain = await page.evaluate(() => {
      const carte = document.createElement('div'); carte.className = 'rpg-terrain is-tapped'; carte.style.transition = 'none';
      carte.innerHTML = '<img alt=""><span>Terrain</span>';
      document.querySelector('.card-table').append(carte);
      const engage = getComputedStyle(carte).filter;
      carte.classList.remove('is-tapped');
      const degage = getComputedStyle(carte).filter;
      carte.remove(); return { engage, degage };
    });
    assert.match(terrain.engage, /grayscale\(1\)/);
    assert.doesNotMatch(terrain.degage, /grayscale\(1\)/);
    await page.close(); console.log(`${width}×${height} duel : états, ciblage, taille et terrain vérifiés`);
  }
} finally { if (browser) await browser.close(); await server.close(); }
