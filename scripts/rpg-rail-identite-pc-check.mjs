// Vrai plateau React, sans connexion ni modification de données distantes.
// npm ci ; RPG_TEST_CHROMIUM=/chemin/chromium node scripts/rpg-rail-identite-pc-check.mjs
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright';

const server = await createServer({ configFile: false, plugins: [(await import('@vitejs/plugin-react')).default()], server: { host: '0.0.0.0', port: 0 }, logLevel: 'error' });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    Math.random = () => .425;
    for (const key of ['requestFullscreen', 'webkitRequestFullscreen']) Object.defineProperty(Element.prototype, key, { value: undefined, configurable: true });
  });
  await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/scripts/rpg-plateau-visuel.html`);
  await page.getByRole('button', { name: 'Deck', exact: true }).click();
  await page.locator('.rpg-deck-choice__button').first().click();
  await page.locator('.rpg-deck-detail__play').click();
  await page.getByRole('button', { name: 'Garder cette main', exact: true }).click();
  await page.locator('.rpg-mulligan').waitFor({ state: 'detached' });

  for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1152, 648], [1280, 600]]) {
    await page.setViewportSize({ width, height });
    // Attendre le recalage du viewport et le ResizeObserver des plaques.
    await page.waitForFunction(() => !document.querySelector('.rpg-battle--touch'));
    await page.waitForFunction(() => {
      const table = document.querySelector('.card-table');
      const plaque = table.querySelector('.rpg-wizard-plate--joueur');
      return Math.abs(parseFloat(table.style.getPropertyValue('--rpg-plaque-joueur-h')) - plaque.offsetHeight) < 1;
    });
    const mesures = await page.locator('.card-table').evaluate((table) => {
      const rect = (selector, root = table) => root.querySelector(selector).getBoundingClientRect();
      const overlap = (a, b) => a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1;
      const noms = ['.rpg-wizard-plate--ennemi', '.rpg-card-piles--opponent', '.rpg-wizard-plate--joueur', '.rpg-card-piles--player'];
      const zones = noms.map((s) => rect(s));
      const plaques = ['ennemi', 'joueur'].map((camp) => {
        const el = table.querySelector(`.rpg-wizard-plate--${camp}`);
        const panel = el.getBoundingClientRect();
        const avatar = rect('.rpg-wizard-plate__avatar', el), or = rect('.rpg-gold-counter', el), pv = rect('.rpg-wizard-plate__pv', el);
        const nomEl = el.querySelector('.rpg-wizard-plate__profile-name, .rpg-wizard-plate__enemy-name');
        const nomVisible = nomEl && getComputedStyle(nomEl).display !== 'none';
        const nom = nomVisible ? nomEl.getBoundingClientRect() : null;
        const dedans = (r) => r.left >= panel.left && r.right <= panel.right + 1 && r.top >= panel.top && r.bottom <= panel.bottom + 1;
        const zonesVisibles = nom ? [avatar, or, pv, nom] : [avatar, or, pv];
        const sansChevauchementNom = !nom || (!overlap(nom, avatar) && !overlap(nom, or) && !overlap(nom, pv));
        const gapCoffreVie = pv.top - or.bottom;
        return {
          carre: Math.abs(avatar.width - avatar.height) < 1,
          rayon: parseFloat(getComputedStyle(el.querySelector('.rpg-wizard-plate__avatar img')).borderRadius),
          dedans: zonesVisibles.every(dedans),
          sansChevauchement: !overlap(avatar, or) && !overlap(avatar, pv) && !overlap(or, pv) && sansChevauchementNom,
          nomAvantCoffre: !nom || camp !== 'ennemi' || nom.bottom <= or.top + 1,
          coffreAvantVie: gapCoffreVie >= -1 && gapCoffreVie <= 8,
        };
      });
      const cartesMain = [...table.querySelectorAll('.rpg-hand__card')].map((el) => el.getBoundingClientRect());
      return {
        plaques,
        decalageDepuisBord: zones[0].left - table.getBoundingClientRect().left,
        alignement: zones.every((r) => Math.abs(r.left - zones[0].left) < 1 && Math.abs(r.width - zones[0].width) < 1),
        separees: zones.every((r, i) => !zones.slice(i + 1).some((autre) => overlap(r, autre))),
        visibles: zones.every((r) => r.left >= 0 && r.top >= 0 && r.bottom <= innerHeight + 1),
        pilesAccessibles: !cartesMain.some((r) => overlap(r, zones[3])),
        pasDeDebord: document.documentElement.scrollWidth <= innerWidth,
      };
    });
    assert.ok(mesures.plaques.every((p) => p.carre && p.rayon < 5 && p.dedans && p.sansChevauchement), `${width}×${height} : avatar carré, or et PV dans leur grille`);
    assert.ok(mesures.plaques[0].coffreAvantVie, `${width}×${height} : barre de vie adverse directement sous le coffre`);
    assert.ok(mesures.alignement && mesures.separees && mesures.visibles, `${width}×${height} : colonne alignée, visible, sans chevauchement`);
    assert.ok(mesures.decalageDepuisBord >= 25 && mesures.decalageDepuisBord <= 45, `${width}×${height} : colonne latérale rapprochée du plateau`);
    assert.ok(mesures.pilesAccessibles && mesures.pasDeDebord, `${width}×${height} : piles libres et aucun débordement horizontal`);
    console.log(`${width}×${height} : colonne PC vérifiée`);
  }
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.locator('.rpg-wizard-plate').evaluateAll((plaques) => {
    for (const plaque of plaques) {
      plaque.querySelector('.rpg-gold-counter__montant').textContent = '9999';
      plaque.querySelector('.rpg-gold-counter__montant').dataset.chiffres = '4';
      plaque.querySelector('.rpg-wizard-plate__profile-name, .rpg-wizard-plate__enemy-name').textContent = 'Un nom de sorcier particulièrement long pour vérifier la colonne';
    }
  });
  await page.waitForFunction(() => {
    const table = document.querySelector('.card-table');
    const plaque = table.querySelector('.rpg-wizard-plate--ennemi');
    return Math.abs(parseFloat(table.style.getPropertyValue('--rpg-plaque-ennemi-h')) - plaque.offsetHeight) < 1;
  });
  const longsTextes = await page.locator('.rpg-wizard-plate').evaluateAll((plaques) => plaques.every((plaque) => {
    const box = plaque.getBoundingClientRect();
    const montant = plaque.querySelector('.rpg-gold-counter__montant').getBoundingClientRect();
    return plaque.scrollWidth <= plaque.clientWidth + 1 && montant.right <= box.right && montant.left >= box.left;
  }));
  assert.ok(longsTextes, 'noms longs et 9999 pièces ne débordent pas du panneau');
  console.log('Noms longs et or à quatre chiffres : vérifiés');
  // L'interface Ascension est temporairement masquée sur le duel PC.
  const ascensionsMasquees = await page.locator('.rpg-ascension-placement').evaluateAll((nodes) => nodes.every((node) => getComputedStyle(node).display === 'none'));
  assert.ok(ascensionsMasquees, 'les blocs Ascension sont masqués sur PC');
  console.log('Ascensions masquées : vérifiées');
} finally {
  await browser?.close();
  await server.close();
}
