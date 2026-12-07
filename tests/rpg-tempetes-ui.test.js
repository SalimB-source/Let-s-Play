import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const camp of ['joueur', 'sorcier']) for (const carteId of ['tempete-de-sable', 'tempete-de-foudre-et-de-givre']) test(`PvP ${camp} : ${carteId} surligne et transmet sa zone`, async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/jeu/sablier-de-bab-el/defi/ABCDEF12', pretendToBeVisual: true });
  const oldWindow=globalThis.window, oldDocument=globalThis.document;
  globalThis.window=dom.window; globalThis.document=dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  Object.defineProperty(globalThis,'navigator',{value:dom.window.navigator, configurable:true});
  for (const name of ['HTMLElement','SVGElement','Element','Node','CustomEvent','Event','MouseEvent']) globalThis[name]=dom.window[name];
  globalThis.PointerEvent=dom.window.MouseEvent; globalThis.localStorage=dom.window.localStorage; globalThis.sessionStorage=dom.window.sessionStorage;
  globalThis.requestAnimationFrame=(cb)=>setTimeout(()=>cb(Date.now()),16); globalThis.cancelAnimationFrame=clearTimeout;
  globalThis.ResizeObserver=class { observe(){} unobserve(){} disconnect(){} };
  dom.window.matchMedia=()=>({ matches:false, addListener(){}, removeListener(){}, addEventListener(){}, removeEventListener(){} });
  dom.window.scrollTo=()=>{}; dom.window.HTMLMediaElement.prototype.play=()=>Promise.resolve(); dom.window.HTMLMediaElement.prototype.pause=()=>{}; dom.window.HTMLMediaElement.prototype.load=()=>{};
  const vite=await createServer({server:{middlewareMode:true,hmr:false},ssr:{external:['react','react-dom','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},appType:'custom',logLevel:'silent'});
  let root;
  try {
    const {default:Board}=await vite.ssrLoadModule('/src/games/RpgPvpBoard.jsx');
    const {rpgNouveauDuel}=await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const {rpgPvpVue,rpgPvpAppliquer,rpgPvpBrancherHasard}=await vite.ssrLoadModule('/src/games/rpgPvp.js');
    const d=rpgNouveauDuel({joueurDeck:Array(30).fill('chien-du-guet'),sorcierDeck:Array(30).fill('chien-du-guet'),modeMana:'essai',pvp:true,lignes:true,rng:()=>.5});
    d.mulliganFait={joueur:true,sorcier:true};d.manaEssaiDemarre=true;d.joueur.manaChoixEnAttente=null;d.sorcier.manaChoixEnAttente=null;
    d.tour=camp; d[camp].or=100;d[camp].main=[carteId];d[camp].deck=['scalde-des-runes','rapport-du-greffier','trait-de-braise','sabre-maudit'];rpgPvpBrancherHasard(d,12);
    const intentions=[];
    const props={vue:rpgPvpVue(d,camp), siege:camp, code:'ABCDEF12', statut:'en_cours',onQuitter(){},onIntention:async intention=>{intentions.push(intention);const r=rpgPvpAppliquer(d,camp,intention);assert.ok(r.ok,JSON.stringify(r));return {etat:rpgPvpVue(d,camp),seq:1};}};
    root=createRoot(document.getElementById('root')); await act(async()=>root.render(React.createElement(Board,props)));
    const carte = document.querySelector(`.rpg-hand__card[data-card-id="${carteId}"]`);
    assert.ok(carte); assert.equal(carte.disabled, false);
    await act(async () => carte.click());
    const ancre = document.querySelector('[data-zone-sort="ancre"][data-case-index="1"]');
    assert.ok(ancre);
    await act(async () => ancre.click());
    const cases = [...document.querySelectorAll('[data-zone-atteinte="true"]')];
    assert.equal(cases.length, carteId === 'tempete-de-sable' ? 3 : 4);
    const panneau = document.querySelector('.rpg-hand-dock > .rpg-zone-sort'); assert.ok(panneau, 'confirmation ancrée au dock de la main');
    assert.equal(panneau.nextElementSibling?.classList.contains('rpg-hand'), true);

    // Mesures de plateau déterministes : l'effet doit aussi couvrir les cases vides.
    const table = document.querySelector('.card-table');
    table.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 560 });
    for (const slot of table.querySelectorAll('[data-creature-slot]')) {
      const i = Number(slot.dataset.creatureSlot) - 1;
      const bas = Boolean(slot.closest('.rpg-creature-slots--joueur'));
      slot.getBoundingClientRect = () => ({ left: i % 4 * 100, top: (bas ? 280 : 0) + Math.floor(i / 4) * 140, width: 90, height: 130 });
    }
    const bouton = panneau.querySelector('.rpg-zone-sort__valider'); assert.ok(bouton);
    await act(async () => bouton.click());
    const intention = intentions.find(i => i.type === 'jouer-carte'); assert.ok(intention);
    assert.equal(intention.zone.forme, carteId === 'tempete-de-sable' ? 'rangee3' : 'colonne');
    if (carteId === 'tempete-de-sable') assert.ok(['joueur', 'sorcier'].includes(intention.zone.camp));
    assert.ok(!d[camp].main.includes(carteId));
    const vagues = [...document.querySelectorAll('[data-sort-zone-fx]')];
    assert.equal(vagues.length, carteId === 'tempete-de-sable' ? 1 : 2);
    assert.ok(vagues.every(v => v.getAttribute('aria-hidden') === 'true'));
    assert.equal(vagues[0].querySelectorAll('.rpg-sort-zone-fx__particule').length, 12);
  } finally {
    if(root) await act(async()=>root.unmount()); await vite.close();dom.window.close();
    globalThis.window=oldWindow;globalThis.document=oldDocument;delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

