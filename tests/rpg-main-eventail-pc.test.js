import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync } from 'node:fs';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const feuilles = [...new Set(['RpgMobaBoard.jsx', 'RpgDuelPage.jsx'].flatMap(nom =>
  [...lire(nom).matchAll(/import '\.\/(.*?\.css)';/g)].map(([, css]) => css)))];
// Le binaire Chromium sans périphérique annonce pointer:none/hover:none.
// Simuler ici les seules capacités de la souris dans les media queries ;
// dimensions, cascade et interactions restent celles des feuilles réelles.
const css = [...feuilles, 'rpg-ascension.css'].map(lire).join('\n')
  .replace(/\(hover:\s*none\)|\(pointer:\s*coarse\)/g, '(min-width: 99999px)')
  .replace(/\(hover:\s*hover\)|\(pointer:\s*fine\)/g, '(min-width: 0px)');

function fixture(nombre, moba = false, vol = false, piles = true, mana = true) {
  const cartes = Array.from({ length: nombre }, (_, index) => {
    const place = index - (nombre - 1) / 2;
    const variables = `--hand-fan:${place};--hand-fan-arc:${place * place}`;
    if (moba) return `<div class="moba__hand-item" style="${variables}"><button class="moba__real-hand rpg-hand__card rpg-hand__card--img" data-index="${index}">${index}</button></div>`;
    const contenu = `<button class="rpg-hand__card rpg-hand__card--img${index === 2 ? ' is-targeting' : ''}" data-index="${index}" style="${variables}">${index}</button>`;
    if (index === 1 && vol) return `<span class="rpg-hand__pile"><button class="rpg-hand__card rpg-card-flight" style="position:fixed;left:20px;top:20px;width:80px;height:100px;${variables}">vol</button><span class="rpg-hand__flight-placeholder" style="width:80px;height:100px"></span></span>`;
    if (!piles) return contenu;
    return `${index === 3 ? '<span class="rpg-hand__ecart"></span>' : ''}<span class="rpg-hand__pile">${contenu}${index === 1 ? '<span class="rpg-hand__pile-count">×3</span>' : ''}</span>`;
  }).join('');
  const portrait = `<span class="rpg-wizard-plate__avatar"></span><span class="rpg-gold-counter"><img class="rpg-gold-counter__piece" src="" alt=""><strong class="rpg-gold-counter__montant" data-chiffres="2">12</strong><span class="rpg-gold-counter__revenu"><span class="rpg-gold-counter__revenu-long">Tour suivant : +3 or <small>de base</small></span><span class="rpg-gold-counter__revenu-court">Prochain<br>+3 or<br>de base</span><span class="rpg-gold-counter__revenu-portrait">Proch. +3</span></span></span><span class="rpg-wizard-plate__profile-name">Vous</span><span class="rpg-wizard-plate__pv rpg-jauge-vie"><span class="rpg-jauge-vie__rond"><span class="rpg-jauge-vie__chiffre">20</span></span></span>`;
  const hud = `<div class="rpg-wizard-plate rpg-wizard-plate--joueur">${portrait}</div><button class="rpg-ascension-placement rpg-ascension-placement--joueur rpg-ascension-zone">Ascension</button>${mana ? '<div class="rpg-terrains rpg-terrains--joueur rpg-flux-track rpg-flux-track--joueur"><span class="rpg-flux-track__bar"><b class="rpg-flux-track__reserve">3/5</b><span class="rpg-flux-track__slots">Mana</span></span></div>' : ''}`;
  const zones = `<div class="rpg-card-piles rpg-card-piles--player">${['graveyard', 'deck'].map((variant, i) => {
    const pile = `<div class="rpg-card-pile rpg-card-pile--${variant} is-clickable" role="button" tabindex="0"><span class="rpg-card-pile__stack"><span class="rpg-card-pile__card rpg-card-pile__card--back"></span><span class="rpg-card-pile__card rpg-card-pile__card--back"></span><span class="rpg-card-pile__card rpg-card-pile__card--top rpg-card-pile__card--back"></span></span><b>${i ? 24 : 3}</b><small>${i ? 'Paquet' : 'Cimetière'}</small></div>`;
    return pile;
  }).join('')}</div>`;
  const main = moba
    ? `<div class="moba"><div class="moba__scoreboard"><div class="moba__player moba__player--joueur"><span class="moba__player-emblem">Vous</span><span class="moba__player-name">20 PV</span></div></div><section class="moba__hand"><div class="moba__hand-cards" style="--hand-count:${nombre}">${cartes}</div></section></div>`
    : `<div class="rpg-battle" data-scene="duel" data-mode-mana="${mana ? 'essai' : 'classique'}"><div class="card-table">${hud}${zones}<div class="card-row card-row--equipe" data-lignes="true"></div><div class="rpg-hand-dock"><div class="rpg-hand is-main-impaire" style="--hand-count:${nombre}"><span class="rpg-hand__cale-fantome"></span>${cartes}</div></div></div></div>`;
  return `<style>${css}</style><style>
    body { margin:0; }
    * { box-sizing:border-box; }
    :root { --display:system-ui; --mono:monospace; }
    /* Le harnais fixe uniquement la surface et le dock. Les dimensions et
       transformations des cartes restent celles de toutes les feuilles réelles. */
    .rpg-battle[data-scene="duel"] .card-table,
    .moba { position:relative; display:block; width:100vw; height:100dvh; padding:0; margin:0; }
    .rpg-battle[data-scene="duel"] .card-table > .rpg-hand-dock { bottom:8px; }
    .rpg-hand__card, .moba__hand-item { transition:none; }
    .rpg-hand__card, .moba__real-hand { background:#423050; color:white; }
  </style>${main}`;
}

test('PC : main à gauche, en rangées droites pour le duel large, en éventail ailleurs', async () => {
  const browser = await puppeteer.launch({ args: chromium.args, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH ?? await chromium.executablePath(), headless: true });
  try {
    const page = await browser.newPage();
    await page.setRequestInterception(true);
    page.on('request', req => req.abort());
    for (const [width, height] of [[1024, 600], [1024, 768], [1366, 768], [1920, 1080]]) {
      await page.setViewport({ width, height, isMobile: false, hasTouch: false });
      for (const [moba, mana] of [[false, true], [false, false], [true, true]]) for (const nombre of [1, 4, 5, 8, 12]) {
        await page.setContent(fixture(nombre, moba, false, true, mana));
        await page.evaluate(() => {
          const table = document.querySelector('.card-table'), portrait = table?.querySelector('.rpg-wizard-plate--joueur');
          if (portrait && table.closest('[data-mode-mana="essai"]')) table.style.setProperty('--rpg-plaque-joueur-h', `${portrait.offsetHeight}px`);
        });
        const valeurs = await page.evaluate(() => [...document.querySelectorAll('[data-index]')].map(carte => {
          const r = carte.getBoundingClientRect(), s = getComputedStyle(carte);
          const t = new DOMMatrix(getComputedStyle(carte.closest('.moba__hand-item') ?? carte).transform);
          let point = null;
          for (let y = Math.max(0, r.top); !point && y < Math.min(innerHeight, r.bottom); y += 4) {
            for (let x = Math.max(0, r.left); x < Math.min(innerWidth, r.right); x += 4) {
              if (document.elementFromPoint(x, y)?.closest('[data-index]') === carte) { point = { x, y }; break; }
            }
          }
          return { largeur: parseFloat(s.width), hauteur: parseFloat(s.height), left: r.left, top: r.top, right: r.right, bottom: r.bottom, point,
            angle: Math.atan2(t.b, t.a) * 180 / Math.PI };
        }));
        const contexte = `${width}×${height}, ${nombre}, ${moba ? 'Conquête' : mana ? 'Duel/PvP essai' : 'Duel classique'}`;
        for (const carte of valeurs) {
          assert.ok(carte.largeur >= 78, `pas de miniaturisation (${carte.largeur}px) : ${contexte}`);
          assert.ok(carte.hauteur >= carte.largeur * 1.2, `face 4:5 : ${contexte}`);
          assert.ok(carte.left >= 0 && carte.right <= width && carte.bottom <= height, `pas de rognage ${JSON.stringify(carte)} : ${contexte}`);
          assert.ok(carte.point, `chaque carte accessible : ${contexte}`);
        }
        // Le duel sur grand écran suit la disposition du mobile en paysage
        // (rpg-duel-disposition-pc.css) : piles,
        // et or sur une même rangée au milieu, main en dessous ; la vie debout
        // entre la main et le champ, le portrait à son pied, vers le milieu.
        if (!moba && width >= 1101) {
          const blocs = await page.evaluate(() => Object.fromEntries(Object.entries({
            vie: '.rpg-wizard-plate--joueur .rpg-jauge-vie__rond', champ: '.card-row--equipe', piles: '.rpg-card-piles--player', portrait: '.rpg-wizard-plate--joueur > .rpg-wizard-plate__avatar',
            or: '.rpg-wizard-plate--joueur > .rpg-gold-counter', main: '.rpg-hand-dock',
          }).map(([nom, sel]) => { const r = document.querySelector(sel).getBoundingClientRect(); return [nom, { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }]; })));
          const detail = `${contexte} ${JSON.stringify(blocs)}`;
          assert.ok(valeurs.every(c => Math.abs(c.angle) < .5), `rangées droites : ${contexte}`);
          if (nombre === 5) assert.ok(Math.abs(valeurs[0].top - valeurs[1].top) < 1 && valeurs[3].top > valeurs[0].bottom, `trois cartes puis deux : ${contexte}`);
          // La troisième carte est visée : elle grossit sur place de quelques pixels.
          assert.ok(Math.max(...valeurs.map(c => c.right)) <= blocs.main.right + 8 && blocs.main.right < width * .3, `main dans la colonne gauche : ${detail}`);
          assert.ok(Math.min(...valeurs.map(c => c.top)) > blocs.piles.bottom && blocs.piles.top > height / 2 && blocs.piles.top - height / 2 < 20, `piles sous la ligne centrale, main en dessous : ${detail}`);
          assert.ok(blocs.vie.h > blocs.vie.w * 5 && blocs.vie.left > blocs.main.right && blocs.vie.right < blocs.champ.left && blocs.vie.bottom <= height, `vie debout à gauche du champ : ${detail}`);
          assert.ok(Math.abs(blocs.champ.left + blocs.champ.right - width) < 2, `champ centré sur l’écran : ${detail}`);
          assert.ok(blocs.piles.right <= blocs.or.left && blocs.or.right <= blocs.main.right + 1, `piles, or : ${detail}`);
          assert.ok(blocs.portrait.left > blocs.main.right && blocs.portrait.right < blocs.champ.left && Math.abs(blocs.portrait.left + blocs.portrait.right - blocs.vie.left - blocs.vie.right) < 2, `portrait dans l’axe de la vie, entre la main et le champ : ${detail}`);
          assert.ok(Math.abs(blocs.portrait.w - blocs.portrait.h) < 1 && blocs.portrait.top > height / 2 && blocs.portrait.bottom > blocs.vie.top && blocs.portrait.bottom < blocs.vie.top + blocs.portrait.h * .3, `médaillon entier : ${detail}`);
          // Un seul cadre entoure les trois éléments, et eux seuls.
          const cadre = await page.evaluate(() => {
            const piles = document.querySelector('.rpg-card-piles--player'), r = piles.getBoundingClientRect(), c = getComputedStyle(piles, '::before');
            const left = r.left + piles.clientLeft + parseFloat(c.left), top = r.top + piles.clientTop + parseFloat(c.top);
            return { left, top, right: left + parseFloat(c.width), bottom: top + parseFloat(c.height), fonds: [...document.querySelectorAll('.rpg-card-piles--player > .rpg-card-pile, .rpg-wizard-plate--joueur > .rpg-gold-counter')].map(e => getComputedStyle(e).backgroundImage) };
          });
          assert.ok(cadre.left >= 0 && cadre.left < blocs.piles.left && cadre.right > blocs.or.right && cadre.right - blocs.or.right < 12 && cadre.top < blocs.piles.top && cadre.top > height / 2 && cadre.bottom > blocs.piles.bottom && cadre.bottom < blocs.main.top, `cadre commun : ${detail} ${JSON.stringify(cadre)}`);
          assert.ok(cadre.fonds.every(f => f === 'none'), `plus de boîte par élément : ${contexte}`);
          for (const nom of ['or']) assert.ok(Math.abs(blocs[nom].bottom - blocs.piles.bottom) < 1.5 && Math.abs(blocs[nom].h - blocs.piles.h) < 1.5, `même rangée : ${detail}`);
          continue;
        }
        assert.ok((valeurs[0].left + valeurs.at(-1).right) / 2 < width * .35, `éventail à gauche : ${contexte}`);
        const hud = await page.evaluate(() => {
          const avatar = document.querySelector('.rpg-wizard-plate--joueur, .moba__player--joueur');
          const r = avatar.getBoundingClientRect();
          const dependances = [...document.querySelectorAll('.rpg-wizard-plate--joueur, .rpg-wizard-plate--joueur .rpg-jauge-vie, .rpg-flux-track--joueur, .moba__player--joueur')];
          const portrait = avatar.querySelector('.rpg-wizard-plate__avatar')?.getBoundingClientRect();
          return { display: getComputedStyle(avatar).display, portraitW: portrait?.width, portraitH: portrait?.height, left: r.left, right: r.right, avatarBottom: r.bottom, bottom: Math.max(...dependances.map(e => e.getBoundingClientRect().bottom)) };
        });
        assert.ok(hud.left >= 0 && hud.right < width * .3, `avatar dans la colonne gauche : ${contexte} ${JSON.stringify(hud)}`);
        assert.ok(Math.abs(hud.avatarBottom - height / 2) <= 2, `ancrage au milieu : ${contexte} ${JSON.stringify(hud)}`);
        assert.ok(Math.min(...valeurs.map(c => c.top)) > hud.bottom + 2, `main sous l’avatar/PV/ressources : ${contexte} ${JSON.stringify({ hud, top: Math.min(...valeurs.map(c => c.top)) })}`);
        if (!moba) {
          const zones = await page.evaluate(() => {
            const parent = document.querySelector('.rpg-card-piles--player');
            const r = parent.getBoundingClientRect();
            // La prévision a quitté le dessus du paquet : elle vit dans l'écrin
            // du coffre, sur la plaque du joueur.
            const ecrin = document.querySelector('.rpg-wizard-plate--joueur .rpg-gold-counter');
            const revenu = document.querySelector('.rpg-wizard-plate--joueur .rpg-gold-counter__revenu');
            const dansEcrin = ecrin.contains(revenu);
            const bEcrin = ecrin.getBoundingClientRect(), bRevenu = revenu.getBoundingClientRect();
            return { left: r.left, top: r.top, right: r.right, bottom: r.bottom,
              dansEcrin,
              revenuDedans: bRevenu.left >= bEcrin.left - 1 && bRevenu.right <= bEcrin.right + 1
                && bRevenu.top >= bEcrin.top - 1 && bRevenu.bottom <= bEcrin.bottom + 1,
              plusDeTexteAuDessusDuPaquet: !document.querySelector('.rpg-deck-revenu'),
              piles: [...parent.querySelectorAll('.rpg-card-pile')].map(pile => {
                const stack = pile.querySelector('.rpg-card-pile__stack').getBoundingClientRect();
                const label = pile.querySelector('small').getBoundingClientRect();
                return { width: stack.width, height: stack.height,
                  accessible: pile.contains(document.elementFromPoint(stack.x + stack.width / 2, stack.y + stack.height / 2)),
                  labelAccessible: pile.contains(document.elementFromPoint(label.x + label.width / 2, label.y + label.height / 2)) };
              }) };
          });
          assert.ok(zones.dansEcrin && zones.revenuDedans && zones.plusDeTexteAuDessusDuPaquet, `prévision dans l’écrin du coffre : ${contexte} ${JSON.stringify(zones)}`);
          assert.ok(zones.left >= 0 && zones.right < width * .3 && zones.top > hud.bottom && zones.bottom < height, `zones sous l’avatar et son mana : ${contexte} ${JSON.stringify(zones)}`);
          for (const pile of zones.piles) {
            assert.ok(pile.width >= 54 && pile.height >= 72, `piles agrandies : ${contexte}`);
            assert.ok(pile.accessible && pile.labelAccessible, `piles et libellés non masqués par la main : ${contexte} ${JSON.stringify(zones)}`);
          }
          assert.equal(await page.evaluate(() => {
            const ascension = document.querySelector('.rpg-ascension-placement--joueur').getBoundingClientRect();
            const nom = document.querySelector('.rpg-wizard-plate__profile-name').getBoundingClientRect();
            return ascension.top >= 0 && ascension.bottom + 2 < nom.top;
          }), true, `Ascension séparée du nom et de l’avatar : ${contexte}`);
        }
        if (width === 1366 && nombre === 8) {
          mkdirSync('.cache/main-gauche', { recursive: true });
          await page.screenshot({ path: `.cache/main-gauche/${moba ? 'conquete' : mana ? 'duel' : 'classique'}.png` });
        }
        if (nombre > 1) {
          assert.ok(valeurs[0].angle < -1 && valeurs.at(-1).angle > 1, `inclinaison symétrique : ${contexte}`);
          assert.ok(valeurs[0].right > valeurs[1].left, `chevauchement comme sur mobile : ${contexte}`);
        }
      }
    }
    // DOM sans piles (main classique), puis survol, focus clavier et vol fixe.
    await page.setContent(fixture(5, false, false, false));
    assert.equal(await page.$eval('.rpg-hand', el => getComputedStyle(el).display), 'grid');
    const mesure = () => page.$eval('[data-index="0"]', el => ({ top: el.getBoundingClientRect().top, width: el.getBoundingClientRect().width, z: +getComputedStyle(el).zIndex || 0 }));
    const repos = await mesure();
    const point = await page.$eval('[data-index="0"]', el => {
      const r = el.getBoundingClientRect();
      for (let y = r.top + 4; y < r.bottom; y += 4) for (let x = r.left + 4; x < r.right; x += 4) {
        if (document.elementFromPoint(x, y)?.closest('[data-index]') === el) return { x, y };
      }
    });
    await page.mouse.move(point.x, point.y);
    await page.waitForFunction(top => document.querySelector('[data-index="0"]').getBoundingClientRect().top < top - 6, {}, repos.top);
    const survol = await mesure();
    assert.ok(survol.top < repos.top - 6 && survol.width > repos.width * 1.03, `la carte grossit sur place au survol : ${JSON.stringify({ repos, survol })}`);
    assert.ok(survol.z >= 8, 'elle passe devant ses voisines');
    await page.mouse.move(0, 0);
    await page.waitForFunction(top => document.querySelector('[data-index="0"]').getBoundingClientRect().top >= top - 1, {}, repos.top);
    await page.focus('[data-index="0"]');
    await page.waitForFunction(top => document.querySelector('[data-index="0"]').getBoundingClientRect().top < top - 6, {}, repos.top);
    assert.ok((await mesure()).top < repos.top - 6, 'même accès au clavier');
    await page.$eval('[data-index="0"]', el => el.addEventListener('click', () => el.dataset.clique = 'oui'));
    await page.click('[data-index="0"]');
    assert.equal(await page.$eval('[data-index="0"]', el => el.dataset.clique), 'oui');
    await page.setContent(fixture(5, false, true));
    const vol = await page.$eval('.rpg-card-flight', el => ({ position: getComputedStyle(el).position, top: el.getBoundingClientRect().top }));
    assert.equal(vol.position, 'fixed');
    assert.ok(vol.top < 50, 'la grille ne capture pas les vols fixes');
    assert.equal(await page.$eval('.rpg-hand__cale-fantome', el => getComputedStyle(el).display), 'none');
    assert.equal(await page.$eval('.rpg-hand__ecart', el => getComputedStyle(el).display), 'none');
  } finally { await browser.close(); }
});
