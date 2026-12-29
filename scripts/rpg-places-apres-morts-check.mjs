// Quand un coup tue plusieurs créatures, les survivantes gardent leur place
// jusqu'à la fin des animations de mort, puis glissent vers les places libres.
// CAPTURES=/dossier enregistre une image pendant et après.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

const server = await createServer({ configFile: false, plugins: [react()], server: { host: '127.0.0.1', port: 0 }, logLevel: 'silent' });
// Sans carte graphique, le décor 3D ne laisserait passer que quelques images.
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox', '--disable-3d-apis'] });
  const echecs = [];
  for (const [nom, cas, width, height, touch] of [['oni-ordinateur', 'oni', 1440, 900, false], ['oni-telephone', 'oni', 390, 844, true],
    ['zone-ordinateur', 'zone', 1440, 900, false], ['combat-ordinateur', 'combat', 1440, 900, false]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/scripts/rpg-places-apres-morts-visuel.html?cas=${cas}`, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.querySelectorAll('.card-row--ennemi .rpg-card').length === 4, null, { timeout: 60000 });
    await page.waitForTimeout(3000);
    const releve = page.evaluate(() => new Promise((fin) => {
      const place = (id) => document.querySelector(`.card-row--ennemi [data-entity-id="${id}"]`)?.closest('.card-row--ennemi > *')?.offsetLeft;
      const ids = [...document.querySelectorAll('.card-row--ennemi [data-entity-id]')].map((e) => e.dataset.entityId);
      const depart = Object.fromEntries(ids.map((id) => [id, place(id)]));
      const images = [], debut = performance.now();
      window.frapper();
      const suivre = () => {
        const t = performance.now() - debut, vivantes = window.vivantes ?? [];
        images.push({ t, mort: Boolean(document.querySelector('.rpg-morts, .rpg-card-destruction-fx')), ecarts: vivantes.map((id) => Math.abs(place(id) - depart[id])) });
        if (t < 4500) requestAnimationFrame(suivre); else fin(images);
      };
      requestAnimationFrame(suivre);
    }));
    if (process.env.CAPTURES) {
      for (const t of [700, 2600]) { await page.waitForTimeout(t === 700 ? 700 : 1900); await page.screenshot({ path: `${process.env.CAPTURES}/${nom}-${t}.png` }); }
    }
    const images = await releve;
    const pendant = images.filter((i) => i.mort), finMorts = pendant.at(-1)?.t ?? 0;
    const bouge = pendant.find((i) => i.ecarts.some((e) => e > 1));
    const final = images.at(-1).ecarts;
    console.log(`${nom} : mort jusqu'à ${Math.round(finMorts)} ms, premier mouvement à ${Math.round(images.find((i) => i.ecarts.some((e) => e > 1))?.t ?? -1)} ms, déplacement final ${final.join(' / ')} px, ${images.length} images`);
    if (finMorts < 300) echecs.push(`${nom} : aucune animation de mort vue`);
    // Une image de marge : la minuterie et l'animation n'ont pas la même horloge.
    if (bouge && bouge.t < finMorts - 80) echecs.push(`${nom} : une survivante bouge à ${Math.round(bouge.t)} ms, avant la fin des morts`);
    if (final.length !== 2 || !final.some((e) => e > 1)) echecs.push(`${nom} : les places libérées ne sont pas reprises`);
    await page.close();
  }
  assert.deepEqual(echecs, []);
} finally {
  await browser?.close();
  await server.close();
}
