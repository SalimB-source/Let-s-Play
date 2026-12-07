import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const camp of ['joueur', 'sorcier']) test(`PvP ${camp} : Lame des ergs jouable et cliquable sans aucune créature`, async () => {
  const carteId = 'lame-des-ergs';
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
    d.tour=camp; d[camp].or=100;d[camp].main=[carteId, 'sandales-de-tislit'];d[camp].deck=['scalde-des-runes','rapport-du-greffier','trait-de-braise','sabre-maudit'];rpgPvpBrancherHasard(d,12);

    const intentions=[];
    const props={vue:rpgPvpVue(d,camp), siege:camp, code:'ABCDEF12', statut:'en_cours',onQuitter(){},onIntention:async intention=>{
      intentions.push(intention); const r=rpgPvpAppliquer(d,camp,intention); assert.ok(r.ok,JSON.stringify(r));
      return {etat:rpgPvpVue(d,camp),seq:1};
    }};
    root=createRoot(document.getElementById('root')); await act(async()=>root.render(React.createElement(Board,props)));
    const lame = document.querySelector(`.rpg-hand__card[data-card-id="${carteId}"]`);
    assert.ok(lame); assert.equal(lame.disabled, false); assert.ok(lame.classList.contains('is-playable'));
    const sandales = document.querySelector('.rpg-hand__card[data-card-id="sandales-de-tislit"]');
    assert.equal(sandales.dataset.jouable, 'false', 'une arme ordinaire exige toujours un porteur');
    assert.equal(d[camp].creatures.length, 0);
    const orAvant = d[camp].or;
    await act(async () => lame.click());
    const intention = intentions.find(i => i.type === 'jouer-carte');
    assert.ok(intention, 'le clic transmet réellement la pose au moteur');
    assert.equal(intention.carteId, carteId); assert.equal(intention.cibleId, null);
    assert.equal(d[camp].creatures.length, 1);
    const chien = d[camp].creatures[0];
    assert.equal(chien.carteId, 'chien-de-sable'); assert.equal(chien.arme.carteId, carteId);
    assert.equal(chien.atk, 3); assert.equal(chien.pv, 2);
    assert.equal(d[camp].or, orAvant - 3); assert.ok(!d[camp].main.includes(carteId));
  } finally {
    if(root) await act(async()=>root.unmount()); await vite.close();dom.window.close();
    globalThis.window=oldWindow;globalThis.document=oldDocument;delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

