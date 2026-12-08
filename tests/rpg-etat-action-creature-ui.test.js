import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function avecTable(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

test('états des cartes : libellés accessibles, clics conservés, pas de badge MOBA/réserve', async () => avecTable(async ({vite,root,click}) => {
  const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const base = {id:'test',carteId:'chien-du-guet',name:'Chien',atk:2,pv:3,pvMax:3,ready:true};
  let clicks=0;
  for(const [props, attendu] of [[{},'prete'],[{gelToursRestants:1},'gelee'],[{etourdissementToursRestants:1},'etourdie'],[{attaquee:true},'engagee']]){
    await act(async()=>root.render(React.createElement(TableCard,{entite:{...base,...props},cote:'joueur',playerTurn:true,pretAAgir:true,onClick:()=>clicks++})));
    assert.equal(document.querySelector('[data-etat-action]').dataset.etatAction,attendu);
    assert.ok(document.querySelector('.rpg-card').getAttribute('aria-description'));
    await click(document.querySelector('.rpg-card'));
  }
  assert.equal(clicks,4);
  for(const extra of [{moba:{}},{reserveAscension:true},{cote:'ennemi'}]){
    await act(async()=>root.render(React.createElement(TableCard,{entite:base,cote:'joueur',playerTurn:true,pretAAgir:true,...extra})));
    assert.equal(document.querySelector('[data-etat-action]'),null);
  }
}));

test('duel : toucher une créature gelée explique sans intention et le motif disparaît au dégel', async () => avecTable(async ({vite,root,click})=>{
  const {default:Page}=await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const {rpgNouveauDuel,rpgJouerCreature}=await vite.ssrLoadModule('/src/games/rpgDuel.js');
  const d=rpgNouveauDuel({joueurDeck:[],sorcierDeck:[],modeMana:'essai',joueurCouleurs:['sable'],sorcierCouleurs:['sable'],lignes:true,pvp:true,rng:()=>.99});
  Object.assign(d,{tour:'joueur',numeroTour:10,phase:'principale',premierTour:false,manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
  for(const side of ['joueur','sorcier'])Object.assign(d[side],{or:100,main:[],manaChoixEnAttente:false});
  d.joueur.main=['chien-du-guet'];const pose=rpgJouerCreature(d,'joueur','chien-du-guet',null,{emplacement:0});assert.ok(pose.ok);
  Object.assign(pose.entite,{ready:true,malInvocation:false,gelToursRestants:1});d.flashCartes=[];d.flashCarteSeq=0;
  const intentions=[];
  const render=async seq=>act(async()=>root.render(React.createElement(Page,{pvp:{vue:structuredClone(d),seq,onIntention:async i=>{intentions.push(i);return{ok:true}},onQuitter(){},onAbandon(){}}})));
  await render(1);const avant=JSON.stringify(d);
  await click(document.querySelector(`[data-entity-id="${pose.entite.id}"]`));
  assert.match(document.querySelector('.rpg-aide-main').textContent,/Gelée : ne peut ni attaquer ni bloquer/);
  assert.equal(intentions.length,0);assert.equal(JSON.stringify(d),avant);
  pose.entite.gelToursRestants=0;await render(2);
  assert.equal(document.querySelector('.rpg-aide-main').textContent,'');
  pose.entite.gelToursRestants=1;d.joueur.main=['jitte-d-amayas'];await render(3);
  await click(document.querySelector('.rpg-hand__card[data-card-id="jitte-d-amayas"]'));
  assert.match(document.querySelector('.rpg-aide-main').textContent,/Choisissez une créature alliée/);
  await click(document.querySelector(`[data-entity-id="${pose.entite.id}"]`));
  assert.equal(intentions.length,1,'la créature gelée reste une cible légale pour son équipement');
  assert.doesNotMatch(document.querySelector('.rpg-aide-main').textContent,/Gelée/);
}));
