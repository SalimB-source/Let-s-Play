// Géométrie du coffre et de la prévision, avec les styles réellement importés.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const source = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const styles = [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map((m) => m[1]);
const css = [await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
  ...await Promise.all(styles.map((f) => readFile(new URL(`../src/games/${f}`, import.meta.url), 'utf8')))].join('\n');
const coffre = `data:image/webp;base64,${(await readFile(new URL('../public/coffres/coffre-pieces-plein.webp', import.meta.url))).toString('base64')}`;
const browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
const plaque = (side) => `<div class="rpg-wizard-plate rpg-wizard-plate--${side}"><span class="rpg-wizard-plate__avatar"><img></span><span class="rpg-gold-counter"><img class="rpg-gold-counter__piece" src="${coffre}"><strong class="rpg-gold-counter__montant" data-chiffres="2">12</strong>${side === 'joueur' ? '<span class="rpg-gold-counter__revenu"><span class="rpg-gold-counter__revenu-long">Tour suivant : +2 or <small>de base</small></span><span class="rpg-gold-counter__revenu-court">Prochain<br>+2 or<br>de base</span><span class="rpg-gold-counter__revenu-portrait">Proch. +2</span></span>' : ''}</span><span class="${side === 'joueur' ? 'rpg-wizard-plate__profile-name' : 'rpg-wizard-plate__enemy-name'}">Joueur</span><span class="rpg-wizard-plate__zones">Paquet 30 · Cimetière 0</span><span class="rpg-wizard-plate__pv rpg-jauge-vie"><span class="rpg-jauge-vie__rond">25</span></span></div>`;
const piles = (side) => `<div class="rpg-card-piles rpg-card-piles--${side}"><div class="rpg-card-pile rpg-card-pile--deck"><span class="rpg-card-pile__stack"></span><b>30</b><small>Paquet</small></div><div role="button" tabindex="0" class="rpg-card-pile rpg-card-pile--graveyard"><span class="rpg-card-pile__stack"></span><b>0</b><small>Cimetière</small></div></div>`;
try {
  for (const [width, height, touch] of [[1280, 720, false], [1024, 600, false], [390, 844, true], [320, 568, true], [844, 390, true], [568, 320, true]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
    await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><div class="rpg-battle ${touch ? 'rpg-battle--touch' : ''}" data-scene="duel" data-mode-mana="essai"><div class="card-table">${plaque('ennemi')}${plaque('joueur')}${piles('opponent')}${piles('player')}<div class="card-row card-row--ennemi" data-lignes="true"></div><div class="card-row card-row--equipe" data-lignes="true"></div><div class="rpg-hand-dock"><div class="rpg-hand"><button class="rpg-hand__card">Carte</button></div></div></div></div>`);
    const m = await page.evaluate(() => {
      const rect = (s) => { const el = document.querySelector(s), r = el.getBoundingClientRect(); return { x:r.x, y:r.y, right:r.right, bottom:r.bottom, width:r.width, height:r.height, display:getComputedStyle(el).display }; };
      return { revenu:rect('.rpg-gold-counter__revenu'), vie:rect('.rpg-wizard-plate--joueur .rpg-jauge-vie'), joueur:rect('.rpg-wizard-plate--joueur'), piles:rect('.rpg-card-piles--player'), champ:rect('.card-row--equipe'), main:rect('.rpg-hand__card'), coffre:document.querySelector('.rpg-wizard-plate--joueur .rpg-gold-counter__piece').naturalWidth, icone:rect('.rpg-wizard-plate--joueur .rpg-gold-counter__piece'), chiffre:rect('.rpg-wizard-plate--joueur .rpg-gold-counter__montant'), badge:rect('.rpg-wizard-plate--joueur .rpg-gold-counter'), badgeAdv:rect('.rpg-wizard-plate--ennemi .rpg-gold-counter') };
    });
    const chevauche = (a,b) => a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
    assert.ok(m.coffre && m.revenu.width > 0 && m.revenu.x >= 0 && m.revenu.right <= width && m.revenu.y >= 0 && m.revenu.bottom <= height, JSON.stringify(m));
    assert.ok(!chevauche(m.revenu, m.vie) && !chevauche(m.revenu, m.main), JSON.stringify(m));
    if (touch) {
      assert.ok(m.icone.width >= 25 && m.chiffre.height >= 19, JSON.stringify(m));
      assert.ok(m.badge.x >= 0 && m.badge.right <= width && m.badgeAdv.x >= 0 && m.badgeAdv.right <= width, JSON.stringify(m));
      assert.ok(!chevauche(m.badge, m.vie) && !chevauche(m.badge, m.main), JSON.stringify(m));
    }
    if (touch && width > height) assert.ok(!chevauche(m.revenu, m.champ), JSON.stringify(m));
    if (touch && height > width) assert.ok(m.revenu.x >= m.joueur.x && m.revenu.right <= m.joueur.right && m.revenu.y >= m.joueur.y && m.revenu.bottom <= m.joueur.bottom, JSON.stringify(m));
    if (!touch) {
      assert.ok(m.piles.x >= m.joueur.right && m.piles.x - m.joueur.right < 12, JSON.stringify(m));
      assert.ok(!chevauche(m.piles, m.champ) && !chevauche(m.piles, m.revenu), JSON.stringify(m));
    }
    if (touch) {
      for (const valeur of ['123', '9999']) {
        await page.locator('.rpg-gold-counter__montant').evaluateAll((elements, valeur) => elements.forEach((el) => { el.textContent = valeur; el.dataset.chiffres = String(valeur.length); }), valeur);
        const grand = await page.evaluate(() => {
          const rect = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return { x:r.x, y:r.y, right:r.right, bottom:r.bottom }; };
          return { badge:rect('.rpg-wizard-plate--joueur .rpg-gold-counter'), adv:rect('.rpg-wizard-plate--ennemi .rpg-gold-counter'), vie:rect('.rpg-wizard-plate--joueur .rpg-jauge-vie') };
        });
        assert.ok(grand.badge.x >= 0 && grand.badge.right <= width && grand.adv.x >= 0 && grand.adv.right <= width && !chevauche(grand.badge, grand.vie), JSON.stringify(grand));
      }
    }
    await page.close();
  }
  console.log('Coffre, revenu et piles : géométrie vérifiée sur ordinateur et mobile.');
} finally { await browser.close(); }
