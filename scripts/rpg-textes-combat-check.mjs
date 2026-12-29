// Les mots de combat et les annonces du milieu restent devant les créatures,
// rangées pleines, sur téléphone debout, téléphone couché et deux tailles d'ordinateur.
// CAPTURES=/dossier enregistre une image par écran.
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';

const server = await createServer({ configFile: false, plugins: [react()], server: { host: '127.0.0.1', port: 0 }, logLevel: 'error' });
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
  // Un écran après l'autre : chaque visite recharge tous les modules du jeu.
  for (const [nom, width, height, touch] of [['telephone-debout', 390, 844, true], ['telephone-couche', 844, 390, true], ['ordinateur', 1440, 900, false], ['petit-ordinateur', 1280, 640, false]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch, deviceScaleFactor: 2 });
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/scripts/rpg-textes-combat-visuel.html`, { waitUntil: 'commit' });
    await page.waitForFunction(() => document.querySelectorAll('.card-row .rpg-card').length === 16, null, { timeout: 45000 });
    await page.waitForTimeout(3000);
    const defauts = await page.evaluate(() => {
      const style = document.createElement('style');
      // Figer chaque texte à son point le plus haut, et le rendre visible à elementFromPoint.
      style.textContent = `.sonde, .sonde * { pointer-events: auto !important; animation: none !important; opacity: 1 !important; }
        .sonde.rpg-card__miss { transform: translate(-50%, -14px) !important; }`;
      document.head.append(style);
      const table = document.querySelector('.card-table'), trouves = [];
      const sonder = (element, contexte) => {
        const r = element.getBoundingClientRect(), devant = new Set();
        let points = 0, dehors = false;
        for (let i = 1; i < 12; i++) for (let j = 1; j < 6; j++) {
          const x = r.left + r.width * i / 12, y = r.top + r.height * j / 6;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) { dehors = true; continue; }
          points++;
          const dessus = document.elementFromPoint(x, y);
          // Les coins arrondis d'un bandeau laissent voir ce qu'il y a derrière.
          if (!element.contains(dessus) && (j === 3 || !element.matches('p'))) devant.add(dessus?.className?.baseVal ?? dessus?.className);
        }
        if (dehors) devant.add('coupé par le bord de l’écran');
        if (!points || devant.size) trouves.push(`${contexte} : ${[...devant].join(' | ')}`);
      };
      const cartes = [...document.querySelectorAll('.card-row .rpg-card')];
      const voisine = (carte) => cartes[(cartes.indexOf(carte) + 4) % 16];
      for (const evolution of [false, true]) for (const carte of cartes) {
        const mot = document.createElement('span');
        mot.className = 'rpg-card__miss sonde'; mot.textContent = 'ESQUIVE';
        carte.classList.add('is-miss'); carte.append(mot);
        if (evolution) voisine(carte).classList.add('fx-evolution');
        sonder(mot, `${evolution ? 'pendant une montée de niveau, ' : ''}${carte.closest('.card-row').className} ${carte.getAttribute('aria-label').split(',')[0]}`);
        voisine(carte).classList.remove('fx-evolution'); mot.remove(); carte.classList.remove('is-miss');
      }
      // Des hôtes à part : ceux du jeu appartiennent à React.
      document.querySelectorAll('.card-table > :is(.rpg-annonce-tour, .rpg-annonce-action)').forEach((el) => { el.style.display = 'none'; });
      const bandeaux = ['tour', 'action'].map((type) => {
        const hote = document.createElement('div'); hote.className = `rpg-annonce-${type}`; table.append(hote);
        const p = document.createElement('p'); p.className = `rpg-annonce-${type}__bandeau is-joueur sonde`;
        p.innerHTML = '<strong>Votre tour · Tour 5</strong>'; hote.replaceChildren(p);
        return [type, p, hote];
      });
      const vol = document.createElement('span');
      vol.className = 'rpg-card-flight'; vol.style.cssText = 'left:0;top:0;width:100%;height:100%;pointer-events:auto';
      const fantome = document.createElement('span');
      fantome.className = 'rpg-card-destruction-fx'; fantome.style.cssText = 'left:0;top:0;width:100%;height:100%;pointer-events:auto;animation:none';
      for (const [type, p, hote] of bandeaux) {
        bandeaux.forEach(([, , autre]) => { autre.style.visibility = autre === hote ? '' : 'hidden'; });
        sonder(p, `annonce ${type}, au repos`);
        for (const carte of [cartes[4], cartes[12]]) { carte.classList.add('fx-evolution'); sonder(p, `annonce ${type}, montée de niveau`); carte.classList.remove('fx-evolution'); }
        for (const [effet, libelle] of [[vol, 'carte adverse en vol'], [fantome, 'créature détruite']]) { table.append(effet); sonder(p, `annonce ${type}, ${libelle}`); effet.remove(); }
        hote.style.visibility = '';
      }
      // État laissé pour la capture : un mot sur chaque carte et l'annonce du tour.
      bandeaux[1][2].remove();
      for (const carte of cartes) { const mot = document.createElement('span'); mot.className = 'rpg-card__miss sonde'; mot.textContent = 'ESQUIVE'; carte.classList.add('is-miss'); carte.append(mot); }
      for (const mot of document.querySelectorAll('.rpg-card__miss.sonde')) sonder(mot, `tous les mots à la fois, ${mot.closest('.card-row').className} ${mot.closest('.rpg-card').getAttribute('aria-label').split(',')[0]}`);
      return trouves;
    });
    if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/${nom}.png` });
    await page.close();
    assert.deepEqual(defauts, [], `${nom} : textes cachés`);
    console.log(`${nom} : 16 mots et annonces du milieu devant les créatures`);
  }
} finally {
  await browser?.close();
  await server.close();
}
