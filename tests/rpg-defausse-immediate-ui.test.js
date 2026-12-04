import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const camp of ['joueur', 'sorcier']) for (const finTour of [false, true]) test(`PvP ${camp} : défausse immédiate ${finTour ? 'en fin de tour' : 'par effet'}`, async () => {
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
    d.tour=camp; d[camp].or=100;d[camp].main=finTour ? ['chien-du-guet', 'chien-du-guet', 'dune-marchante', 'scalde-des-runes', 'eau-de-la-source', 'rapport-du-greffier', 'grand-hiver', 'scribe-de-la-liste'] : ['chien-du-guet', 'chien-du-guet', 'dune-marchante'];d[camp].deck=['scalde-des-runes','rapport-du-greffier','trait-de-braise','sabre-maudit'];rpgPvpBrancherHasard(d,12);
    if (!finTour) d.defausseEnAttente = { cote: camp, restant: 2, motif: 'effet' };
    const intentions=[];
    const props={vue:rpgPvpVue(d,camp), siege:camp, code:'ABCDEF12', statut:'en_cours',onQuitter(){},onIntention:async intention=>{intentions.push(intention);const r=rpgPvpAppliquer(d,camp,intention);assert.ok(r.ok,JSON.stringify(r));return {etat:rpgPvpVue(d,camp),seq:intentions.length};}};
    root=createRoot(document.getElementById('root')); await act(async()=>root.render(React.createElement(Board,props)));
    assert.equal(document.querySelector('.rpg-btn--discard-confirm'), null);
    if (finTour) {
      const bouton = document.querySelector('.rpg-btn--endturn'); assert.ok(bouton);
      await act(async () => bouton.click());
      assert.equal(d.defausseEnAttente?.restant, 2);
    }
    for (const restant of [1, 0]) {
      const carte = document.querySelector('.rpg-hand__card[data-card-id="chien-du-guet"]');
      assert.ok(carte); assert.equal(carte.disabled, false);
      const taille = d[camp].main.length;
      await act(async () => carte.click());
      assert.equal(d[camp].main.length, taille - 1, 'un clic retire exactement un exemplaire');
      assert.equal(intentions.filter(i => i.type === 'defausser').length, 2 - restant);
      assert.equal(document.querySelector('.rpg-btn--discard-confirm'), null);
      if (restant) assert.equal(d.defausseEnAttente?.restant, 1);
    }
    assert.equal(d.defausseEnAttente, null);
    assert.equal(d[camp].cimetiere.filter(id => id === 'chien-du-guet').length, 2);
    if (finTour) {
      assert.equal(d[camp].main.length, 6);
      assert.equal(d.tour, camp === 'joueur' ? 'sorcier' : 'joueur', 'la fermeture du tour reprend après la dernière défausse');
    } else {
      assert.deepEqual(d[camp].main, ['dune-marchante']);
      assert.equal(d.tour, camp);
    }
  } finally {
    if(root) await act(async()=>root.unmount()); await vite.close();dom.window.close();
    globalThis.window=oldWindow;globalThis.document=oldDocument;delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

