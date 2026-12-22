import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const camp of ['joueur', 'sorcier']) for (const carteId of ['geant-des-banquises']) test(`PvP ${camp} : ${carteId} surligne et transmet la rangée choisie`, async () => {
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
    const {rpgNouveauDuel,rpgJouerCreature}=await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const {rpgPvpVue,rpgPvpAppliquer,rpgPvpBrancherHasard}=await vite.ssrLoadModule('/src/games/rpgPvp.js');
    const d=rpgNouveauDuel({joueurDeck:Array(30).fill('chien-du-guet'),sorcierDeck:Array(30).fill('chien-du-guet'),modeMana:'essai',pvp:true,lignes:true,rng:()=>.5});
    d.mulliganFait={joueur:true,sorcier:true};d.manaEssaiDemarre=true;d.joueur.manaChoixEnAttente=null;d.sorcier.manaChoixEnAttente=null;
    const adverse = camp === 'joueur' ? 'sorcier' : 'joueur';
    d.numeroTour = 10; d.premierTour = false; d.tour = adverse; d[adverse].or = 100; d[adverse].main = ['guetteur-corbeau'];
    const cible = rpgJouerCreature(d, adverse, 'guetteur-corbeau', null, { emplacement: 5 }).entite; assert.ok(cible);
    d.tour=camp; d[camp].or=100;d[camp].main=[carteId];d[camp].deck=['scalde-des-runes','rapport-du-greffier','trait-de-braise','sabre-maudit'];rpgPvpBrancherHasard(d,12);
    const intentions=[];
    const props={vue:rpgPvpVue(d,camp), siege:camp, code:'ABCDEF12', statut:'en_cours',onQuitter(){},onIntention:async intention=>{intentions.push(intention);const r=rpgPvpAppliquer(d,camp,intention);assert.ok(r.ok,JSON.stringify(r));return {etat:rpgPvpVue(d,camp),seq:1};}};
    root=createRoot(document.getElementById('root')); await act(async()=>root.render(React.createElement(Board,props)));
    const carte = document.querySelector(`.rpg-hand__card[data-card-id="${carteId}"]`);
    assert.ok(carte); assert.equal(carte.disabled, false);
    await act(async () => carte.click());
    const ancre = document.querySelector('[data-zone-sort="ancre"][data-case-index="6"]');
    assert.ok(ancre);
    assert.equal(document.querySelectorAll('[data-zone-sort="ancre"]').length, 8, 'seul le camp adverse se choisit');
    assert.equal(document.querySelector('.rpg-aide-main__contenu'), null, 'aucune bulle ne couvre les rangées');
    await act(async () => ancre.click());
    const cases = [...document.querySelectorAll('[data-zone-atteinte="true"]')];
    assert.equal(cases.length, 4);
    const panneau = document.querySelector('.rpg-hand-dock > .rpg-zone-sort'); assert.ok(panneau, 'confirmation ancrée au dock de la main');
    assert.equal(panneau.nextElementSibling?.classList.contains('rpg-hand'), true);

    const bouton = panneau.querySelector('.rpg-zone-sort__valider'); assert.ok(bouton);
    await act(async () => bouton.click());
    // La carte vole jusqu'au plateau avant d'être jouée.
    for (let i = 0; i < 40 && !intentions.length; i += 1) await act(async () => new Promise(fin => setTimeout(fin, 100)));
    const intention = intentions.find(i => i.type === 'jouer-carte'); assert.ok(intention);
    assert.deepEqual(intention.zone, { forme: 'rangee', camp: adverse, ligne: 'fond' });
    assert.ok(!d[camp].main.includes(carteId));
    assert.equal(cible.pv, cible.pvMax - 1, 'la rangée du fond est frappée');
  } finally {
    if(root) await act(async()=>root.unmount()); await vite.close();dom.window.close();
    globalThis.window=oldWindow;globalThis.document=oldDocument;delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});

