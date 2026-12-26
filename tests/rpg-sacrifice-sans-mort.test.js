import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgSacrifierCreature, rpgBlesserCreature, rpgResoudreArriveeCiblee, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreArrivee, rpgMobaPasserEffetCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { cardById } from '../src/games/rpgCards.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('galion-de-la-flotte', 'maitre-du-marteau');
function partie(moba = false) {
 const deck=Array(30).fill('chien-du-guet');
 const d=(moba?rpgMobaNouveauDuel:rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,pvp:true,modeMana:'essai',rng:()=>.99});
 d.numeroTour=8; d.premierTour=false; d.mulliganFait={joueur:true,sorcier:true}; d.manaEssaiDemarre=true;
 for(const side of ['joueur','sorcier']) {d[side].or=100; d[side].main=[]; d[side].manaChoixEnAttente=false;}
 return d;
}
function poser(d,side,id,slot=0,lane='left',options={}) {
 d.tour=side; d[side].main.push(id); d[side].invocationNormaleJouee=false;
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const r=d.moba?rpgMobaJouerCreature(d,side,id,lane,slot,options):rpgJouerCreature(d,side,id,null,options);
 assert.ok(r.ok,`${id}: ${JSON.stringify(r)}`);
 if(d.arriveeEnAttente) {
  const a=d.moba?rpgMobaResoudreArrivee(d,side,'sorcier'):rpgResoudreArriveeCiblee(d,side,'sorcier');
  assert.ok(a.ok,JSON.stringify(a));
 }
 if(d.effetCreatureEnAttente) {
  const a=d.moba?rpgMobaPasserEffetCreature(d,side==='joueur'?'sorcier':'joueur'):rpgResoudreEffetCreatureEnAttente(d,side==='joueur'?'sorcier':'joueur');
  assert.ok(a.ok,JSON.stringify(a));
 }
 return r.entite;
}
function vieAdverse(d, side) {
 const adv=side==='joueur'?'sorcier':'joueur';
 return d.moba ? d.moba.lanes.map(l=>l.hp[adv]) : d[adv].pv;
}
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const adv=side==='joueur'?'sorcier':'joueur';
 test(`${moba?'Conquête':'Duel'} ${side} : un sacrifice comme prix ne paie pas d’or et ne déclenche rien`,()=>{
  const d=partie(moba); poser(d,side,'djinn-des-cendres-vengeresses',0); const c=poser(d,side,'scarabee-du-natron',1);
  const vie=vieAdverse(d,side), or=d[side].or; assert.ok(rpgSacrifierCreature(d,side,c.id).ok);
  assert.deepEqual(vieAdverse(d,side),vie); assert.equal(d[side].or,or); assert.ok(!d[side].creatures.some(e=>e.carteId==='shabti'));
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : une destruction ordinaire déclenche toujours la mort`,()=>{
  const d=partie(moba); poser(d,side,'djinn-des-cendres-vengeresses',0); const c=poser(d,side,'scarabee-du-natron',1);
  const avant=vieAdverse(d,side); rpgBlesserCreature(d,side,c.id,50);
  if(moba) {const apres=vieAdverse(d,side); assert.equal(apres[0],avant[0]-1);} else assert.equal(vieAdverse(d,side),avant-1);
  assert.ok(d[side].creatures.some(e=>e.carteId==='shabti'));
 });
}
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : Ascension sans Harakiri ni récompense de sacrifice`,()=>{
 const d=partie(moba); d.joueur.reserveAscension=['samourai-du-dragon-rouge'];
 const a=poser(d,'joueur','ronin-du-soleil-rouge',0), b=poser(d,'joueur','onna-musha-des-cendres',1);
 const vie=vieAdverse(d,'joueur'), or=d.joueur.or;
 const options={sacrificeIds:[a.id,b.id]};
 const r=moba?rpgMobaJouerCreature(d,'joueur','samourai-du-dragon-rouge','right',0,options):rpgJouerCreature(d,'joueur','samourai-du-dragon-rouge',null,options);
 assert.ok(r.ok,JSON.stringify(r)); assert.deepEqual(vieAdverse(d,'joueur'),vie); assert.equal(d.joueur.or,or-cardById('samourai-du-dragon-rouge').cost);
 assert.ok(d.joueur.cimetiere.includes(a.carteId)); assert.ok(d.joueur.cimetiere.includes(b.carteId)); if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});

for (const moba of [false, true]) for (const mort of [true]) {
 test(`${moba?'Conquête':'Duel'} : cargaison et arme au ${mort?'décès':'sacrifice'}`, () => {
  const d=partie(moba), c=poser(d,'joueur','chien-du-guet');
  // Simule un état sauvegardé avec le Licou retiré du catalogue jouable.
  c.carteId='galion-de-la-flotte'; c.arme={carteId:'licou-du-chien-de-sable'};
  assert.equal(cardById(c.carteId)?.cargaison,1);
  const main=d.joueur.main.length, deck=d.joueur.deck.length;
  if(mort) rpgBlesserCreature(d,'joueur',c.id,50); else assert.ok(rpgEnvoyerCreatureCimetiere(d,'joueur',c.id).ok);
  assert.equal(d.joueur.main.length,main+(mort?2:0)); assert.equal(d.joueur.deck.length,deck-(mort?2:0));
  assert.ok(d.joueur.cimetiere.includes('licou-du-chien-de-sable')); assert.ok(d.joueur.cimetiere.includes(c.carteId));
  if(moba && !mort) assert.ok(rpgMobaPlacementCoherent(d));
 });
}
for (const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : Ascension contrée par une créature, matériaux sans effet de mort`,()=>{
 const d=partie(moba); d.joueur.reserveAscension=['samourai-du-dragon-rouge'];
 const garde=poser(d,'sorcier','garde-du-voile'); garde.contrePrepare=true; garde.ready=true; garde.malInvocation=false; garde.tourPose=0;
 poser(d,'joueur','djinn-des-cendres-vengeresses',0);
 const a=poser(d,'joueur','ronin-du-soleil-rouge',1), b=poser(d,'joueur','onna-musha-des-cendres',0,'right');
 const annonce={cote:'joueur',carteId:'samourai-du-dragon-rouge',sacrificeIds:[a.id,b.id]};
 if(moba) d.mobaCreatureEnAttente=annonce; else d.annonce=annonce;
 d.fenetreReponse=true; d.tour='joueur'; const vie=vieAdverse(d,'joueur');
 const res=rpgActiverEffetReponse(d,'sorcier',garde.id); assert.ok(res.ok,JSON.stringify(res));
 assert.deepEqual(vieAdverse(d,'joueur'),vie); assert.ok(d.joueur.cimetiere.includes(a.carteId)); assert.ok(d.joueur.cimetiere.includes(b.carteId));
 if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : une vraie mort programme toujours Tenacité`,()=>{
 const d=partie(moba), e=poser(d,'joueur','maitre-du-marteau',0,'left',{cibleDifferee:true});
 rpgBlesserCreature(d,'joueur',e.id,50);
 assert.ok(d.joueur.retoursProgrammes.some(r=>r.carteId===e.carteId && r.tenacite));
});
