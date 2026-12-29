/** Rendus transparents des mêmes maquettes que les fiches, sans décor de fond.
 * Relancer après modification des modèles : node scripts/generate-conquete-towers.mjs
 * Requiert Chromium/WebGL (PUPPETEER_EXECUTABLE_PATH facultatif).
 * Aucun générateur d'images ni ressource externe : géométrie/éclairage du jeu.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { RPG_CONQUETE_TOURS } from '../src/games/rpgStoryTours.js';

// Des identifiants passés sur la ligne de commande limitent un rendu ciblé
// sans retoucher les couvertures historiques déjà approuvées.
const idsDemandes = new Set(process.argv.slice(2));
const toursARendre = idsDemandes.size
  ? RPG_CONQUETE_TOURS.filter((tour) => idsDemandes.has(tour.id))
  : RPG_CONQUETE_TOURS;
if (idsDemandes.size && toursARendre.length !== idsDemandes.size) {
  throw new Error(`Tour inconnue : ${[...idsDemandes].filter((id) => !RPG_CONQUETE_TOURS.some((tour) => tour.id === id)).join(', ')}`);
}

const serveur = await createServer({ server: { host: '0.0.0.0', port: 0 }, logLevel: 'error' });
let browser;
try {
  await serveur.listen();
  const port = serveur.httpServer.address().port;
  browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
  const page = await browser.newPage();
  await page.goto(`http://localhost:${port}/Let-s-Play/`);
  const dossier = new URL('../public/sablier-conquete/tours/', import.meta.url);
  await mkdir(dossier, { recursive: true });
  for (const tour of toursARendre) {
    const image = await page.evaluate(async ({ id }) => {
      const { mountStoryTowerScene } = await import('/Let-s-Play/src/games/rpgStoryTowerScene.js');
      const host = document.createElement('div'), canvas = document.createElement('canvas');
      host.style.cssText = 'position:fixed;inset:0 auto auto 0;width:320px;height:384px';
      host.append(canvas); document.body.append(host);
      let scene;
      try {
        await new Promise((resolve, reject) => {
          scene = mountStoryTowerScene({ host, canvas, tourId: id, carte: true, onReady: resolve, onUnavailable: () => reject(new Error(`WebGL indisponible : ${id}`)) });
        });
        return canvas.toDataURL('image/webp', .94);
      } finally { scene?.dispose(); host.remove(); }
    }, { id: tour.id });
    if (!image.startsWith('data:image/webp;base64,')) throw new Error('Encodage WebP indisponible');
    const chemin = new URL(`${tour.id}.webp`, dossier);
    const bytes = Buffer.from(image.split(',')[1], 'base64');
    await writeFile(chemin, bytes);
    console.log(`${fileURLToPath(chemin)} (${bytes.length} octets)`);
  }
} finally { await browser?.close(); await serveur.close(); }
