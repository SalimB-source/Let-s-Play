/** Images détourées des objets des tours, sans générateur d'images ni
 * ressource externe : `objets-tours-modeles.js` rendu une fois par WebGL.
 * node scripts/generate-objets-tours.mjs [id…] (PUPPETEER_EXECUTABLE_PATH facultatif)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';
import { RPG_OBJETS_TOURS } from '../src/games/rpgObjetsTours.js';

const demandes = process.argv.slice(2);
const serveur = await createServer({ server: { host: '0.0.0.0', port: 0 }, logLevel: 'error' });
let browser;
try {
  await serveur.listen();
  const base = `http://localhost:${serveur.httpServer.address().port}${serveur.config.base}`;
  browser = await puppeteer.launch({ executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), args: chromium.args, headless: true });
  const page = await browser.newPage();
  await page.goto(base);
  const dossier = new URL('../public/sablier-conquete/objets/', import.meta.url);
  await mkdir(dossier, { recursive: true });
  for (const { id } of RPG_OBJETS_TOURS.filter((objet) => !demandes.length || demandes.includes(objet.id))) {
    const image = await page.evaluate(async (module, objet) => (await import(module)).rendreObjet(objet), `${serveur.config.base}scripts/objets-tours-modeles.js`, id);
    if (!image.startsWith('data:image/webp;base64,')) throw new Error('Encodage WebP indisponible');
    const bytes = Buffer.from(image.split(',')[1], 'base64');
    await writeFile(new URL(`${id}.webp`, dossier), bytes);
    console.log(`${id}.webp (${bytes.length} octets)`);
  }
} finally { await browser?.close(); await serveur.close(); }
