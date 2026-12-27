// Vérifie la visibilité des réserves d'or en Conquête sur les téléphones.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const source = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const styles = [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map((m) => m[1]);
const css = [await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
  ...await Promise.all(styles.map((f) => readFile(new URL(`../src/games/${f}`, import.meta.url), 'utf8'))),
  await readFile(new URL('../src/games/rpg-moba.css', import.meta.url), 'utf8')].join('\n');
const coffre = `data:image/webp;base64,${(await readFile(new URL('../public/coffres/coffre-pieces-plein.webp', import.meta.url))).toString('base64')}`;
const compteur = (n, revenu = false) => `<span class="rpg-gold-counter"><img class="rpg-gold-counter__piece" src="${coffre}"><strong class="rpg-gold-counter__montant" data-chiffres="${Math.min(4, String(n).length)}">${n}</strong>${revenu ? '<span class="rpg-gold-counter__revenu"><span class="rpg-gold-counter__revenu-long">Tour suivant : +2 or <small>de base</small></span><span class="rpg-gold-counter__revenu-court">Prochain<br>+2 or<br>de base</span><span class="rpg-gold-counter__revenu-portrait">Proch. +2</span></span>' : ''}</span>`;
const browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
const chevauche = (a, b) => a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y;
try {
  for (const [width, height] of [[320, 568], [390, 844], [568, 320], [844, 390]]) {
    const page = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
    await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><div class="rpg-battle rpg-battle--moba"><div class="moba"><div class="moba__surface"><header class="moba__header"><div class="moba__brand"><span>LE SABLIER ✦ DUEL SOLO</span><h1>MOBA</h1></div><div class="moba__header-meta"><span class="moba__gold-reserves"><span class="moba__gold-reserve"><span>Vous</span>${compteur(12, true)}</span><span class="moba__gold-reserve"><span>Adv.</span>${compteur(13)}</span></span><strong class="moba__turn-number">Tour 12</strong><button class="moba__back moba__sound">♫ <span class="moba__sound-label">Son activé</span></button><button class="moba__back moba__settings-button">⚙</button><button class="moba__back moba__quit">← <span>Quitter la partie</span></button></div></header><div class="moba__intro"><details class="moba__rules"><summary>Règles du plateau</summary></details></div><div class="moba__hidden-hand"><div><span></span><span></span><span></span></div></div><div class="moba__scoreboard"><div class="moba__player moba__player--sorcier">Sorcier</div><div class="moba__player moba__player--joueur">Joueur</div></div><div class="moba__field-scroll">terrain</div></div></div></div>`);
    const m = await page.evaluate(() => {
      const rect = (s) => { const el = document.querySelector(s); const r = el.getBoundingClientRect(); return { x:r.x, y:r.y, right:r.right, bottom:r.bottom, width:r.width, height:r.height, font:parseFloat(getComputedStyle(el).fontSize) }; };
      return { header:rect('.moba__header'), intro:rect('.moba__intro'), score:rect('.moba__player--sorcier'), hand:rect('.moba__hidden-hand'), coffre:rect('.rpg-gold-counter__piece'), montant:rect('.rpg-gold-counter__montant'), revenu:rect('.rpg-gold-counter__revenu'), reserves:rect('.moba__gold-reserves'), tour:rect('.moba__turn-number'), quitter:rect('.moba__quit') };
    });
    assert.ok(m.coffre.width >= 25 && m.montant.font >= 19, JSON.stringify(m));
    for (const key of ['reserves', 'revenu', 'tour', 'quitter']) assert.ok(m[key].x >= 0 && m[key].right <= width && m[key].y >= 0 && m[key].bottom <= height, `${key}: ${JSON.stringify(m)}`);
    assert.ok(!chevauche(m.reserves, m.tour) && !chevauche(m.reserves, m.quitter) && !chevauche(m.reserves, m.intro), JSON.stringify(m));
    assert.ok(!chevauche(m.revenu, m.score) && !chevauche(m.revenu, m.hand), JSON.stringify(m));
    // Les soldes à trois ou quatre chiffres doivent rester entiers et ne pas chasser les règles.
    for (const valeur of ['123', '9999']) {
      await page.locator('.rpg-gold-counter__montant').evaluateAll((elements, valeur) => elements.forEach((el) => { el.textContent = valeur; el.dataset.chiffres = String(valeur.length); }), valeur);
      const grand = await page.evaluate(() => {
        const rect = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return {x:r.x, y:r.y, right:r.right, bottom:r.bottom}; };
        return { reserves:rect('.moba__gold-reserves'), intro:rect('.moba__intro'), revenu:rect('.rpg-gold-counter__revenu') };
      });
      assert.ok(grand.reserves.x >= 0 && grand.reserves.right <= width && grand.revenu.x >= 0 && grand.revenu.right <= width && !chevauche(grand.reserves, grand.intro), JSON.stringify(grand));
    }
    await page.close();
  }
  console.log('Coffres et réserves Conquête : visibles sur téléphone.');
} finally { await browser.close(); }
