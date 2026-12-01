// Contrôle navigateur avec les feuilles réelles : derniers enfants, deux camps,
// largeurs 2/3, avec ou sans armes et aperçu de coût sur PC et téléphone.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright';

const source = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const feuilles = [...source.matchAll(/^import '\.\/(.*\.css)';/gm)].map(m => m[1]);
const css = [await readFile(new URL('../src/styles.css', import.meta.url), 'utf8'),
  ...await Promise.all(feuilles.map(nom => readFile(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')))].join('\n');
const browser = await chromium.launch({ headless: true, executablePath: process.env.RPG_TEST_CHROMIUM || undefined, args: ['--no-sandbox'] });
try {
  for (const [width, height, touch] of [[1280,720,false],[390,844,true],[844,390,true]]) {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' });
    const page = await context.newPage();
    for (const side of ['equipe', 'ennemi']) for (const span of [2,3]) for (const prison of [false,true]) for (const col of [1, 5-span]) {
      const attrs = `data-case-essai="${col}" data-largeur-cases="${span}" data-ligne="front" style="--case-essai:${col};--case-col:${col};--largeur-cases:${span}"`;
      const face = `<button class="rpg-card rpg-card--img" ${attrs}></button>`;
      await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
        <div class="rpg-battle ${touch?'rpg-battle--touch':''}" data-scene="duel" data-mode-mana="essai"><div class="card-table">
          <div class="card-row card-row--${side}" data-lignes="true">
            <div class="rpg-creature-slots rpg-creature-slots--${side==='equipe'?'joueur':'ennemi'}">${Array.from({length:4},(_,i)=>`<div class="rpg-creature-slot" data-ligne="front" style="--case-col:${i+1}"></div>`).join('')}</div>
            <span class="rpg-empreinte-large" data-ligne="front" style="--case-col:${col};--largeur-cases:${span}"></span>
            ${prison ? `<span class="rpg-card-prison rpg-card-avec-arme" ${attrs}><button class="rpg-card__arme-derriere"></button>${face}</span>` : face}
          </div>
        </div></div>`);
      const m = await page.evaluate(({col,span}) => {
        const row=document.querySelector('.card-row');
        const slots=[...document.querySelectorAll('.rpg-creature-slot')].map(e=>e.getBoundingClientRect());
        const wrapper=row.querySelector(':scope > [data-largeur-cases]');
        const r=wrapper.getBoundingClientRect(), footprint=row.querySelector('.rpg-empreinte-large').getBoundingClientRect();
        return { left:r.left,right:r.right,width:r.width,center:(r.left+r.right)/2, expected:(slots[col-1].left+slots[col+span-2].right)/2,
          footprint:(footprint.left+footprint.right)/2, slotWidth:slots[col-1].width, margin:getComputedStyle(wrapper).marginInlineEnd, last:wrapper===row.lastElementChild };
      }, {col,span});
      const label=`${width}x${height}, ${side}, ${span} cases, colonne ${col}, ${prison?'équipée':'seule'}`;
      assert.equal(m.last,true,label);
      assert.ok(Math.abs(m.center-m.expected)<1.5 && Math.abs(m.center-m.footprint)<1.5,`${label}: ${JSON.stringify(m)}`);
      assert.ok(Math.abs(m.width-m.slotWidth)<3,`${label}: ${JSON.stringify(m)}`);
    }
    for (const moba of [false,true]) {
      await page.setContent(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
        <div class="rpg-battle ${moba?'moba':''} ${touch?'rpg-battle--touch':''}" data-scene="duel"><div class="rpg-hover-card-preview__face" style="width:200px;height:250px">
          <span class="rpg-mana-cost rpg-mana-cost--or"><img class="rpg-mana-cost__piece"><b>5</b></span>
        </div></div>`);
      const r=await page.evaluate(()=>{ const face=document.querySelector('.rpg-hover-card-preview__face').getBoundingClientRect(), cost=document.querySelector('.rpg-mana-cost'), box=cost.getBoundingClientRect(); return {position:getComputedStyle(cost).position,top:box.top-face.top,left:box.left-face.left,width:box.width,height:box.height,faceWidth:face.width,faceHeight:face.height}; });
      assert.equal(r.position,'absolute',JSON.stringify(r));
      assert.ok(r.top>=0 && r.top<r.faceHeight*.12 && r.left>=0 && r.left<r.faceWidth*.12 && r.width>0 && r.height>0,`${width} ${moba?'Conquête':'Duel'}: ${JSON.stringify(r)}`);
    }
    await context.close();
  }
  console.log('Cartes larges centrées et coût en haut des aperçus : ordinateur, portrait et paysage.');
} finally { await browser.close(); }
