import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgBlesserCreature, rpgJouerArme, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaTerminerTour, rpgMobaPasserFinDeTour } from '../src/games/rpgMobaLocal.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgConsommerInfiltration } from '../src/games/rpgInfiltration.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { rpgSignaturePile } from '../src/games/rpgCardStacks.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { pastillesPourCarte, effetsEpuisesPourEntite } from '../src/games/effetIcons.js';
const ID = 'le-ninja-de-la-vengeance';
const carte = cardById(ID);
function partie(moba) {
 const deck = Array(30).fill('chien-du-guet');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['braise','sable'],sorcierCouleurs:['braise','sable'],pvp:true,modeMana:'essai',rng:()=>.99});
 Object.assign(d,{premierTour:false,numeroTour:10,phase:'principale',manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
 for(const side of ['joueur','sorcier']) Object.assign(d[side],{or:100,main:[],manaChoixEnAttente:false});
 return d;
}
function poser(d, side, id=ID, slot=0) {
 d.tour=side; d.phase='principale'; d[side].main.push(id); d[side].invocationNormaleJouee=false;
 if(d.moba) { d.moba.creaturesJouees[side]=false; }
 const r = d.moba ? rpgMobaJouerCreature(d,side,id,'left',slot) : rpgJouerCreature(d,side,id);
 assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function finir(d) {
 if(d.moba) {
  const side=d.tour, adv=side==='joueur'?'sorcier':'joueur';
  const r=rpgMobaTerminerTour(d,side); assert.ok(r.ok,JSON.stringify(r));
  const p=rpgMobaPasserFinDeTour(d,adv); assert.ok(p.ok,JSON.stringify(p));
 } else rpgFinDeTour(d);
}
function evoluer(d,side) {
 d.tour=side; d.phase='principale';
 if((d[side].or??0)<10) d[side].or=10;
 for(const e of [...d[side].creatures]) rpgEvoluerCreature(d,side,e.id);
}
function cycle(d, side) {
 d.tour=side; d.phase='principale';
 for(const s of ['joueur','sorcier']) d[s].main=[];
 finir(d); finir(d); assert.equal(d.tour,side);
 evoluer(d,side);
}

test('Ninja de la vengeance : une seule carte de coût 3, trois formes, sans Harakiri ni effet initial',()=>{
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual([carte.cost,carte.atk,carte.def,carte.honneur],[3,2,3,0]);
 assert.equal(Boolean(carte.distance),false);
 assert.deepEqual(pastillesPourCarte(carte),[]);
 assert.deepEqual(carte.evolution.niveaux.map(f=>[f.atk,f.def]),[[2,3],[3,3],[4,4]]);
 assert.equal(cardById('le-renegat').typeLine,'Créature — Humain · Corsaire');
 for(const f of carte.evolution.niveaux) {
  const image=readFileSync(`public/cards/${f.art}.jpg`);
  assert.equal(image[0],255); assert.equal(image[1],216); assert.ok(image.length>25000);
 }
 assert.equal(new Set(carte.evolution.niveaux.map(f=>f.art)).size,3);
});
test('Ninja des toits : mêlée, Infiltration et Harakiri inchangés',()=>{
 const c=cardById('ninja-samourai-des-toits');
 assert.deepEqual([c.cost,c.atk,c.def,c.infiltration,c.honneur],[2,2,1,true,1]);
 assert.equal(Boolean(c.distance),false); assert.doesNotMatch(c.text,/À distance/);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : évolue seulement aux débuts de ses tours, jusqu’à 3, garde blessures et bonus`,()=>{
  const d=partie(moba), n=poser(d,side), autre=side==='joueur'?'sorcier':'joueur';
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.infiltration,n.volDeVie,n.coupCritique],[1,2,3,3,false,false,null]);
  const signature=rpgSignaturePile(n), art1=cardArtEntite(n);
  n.atk+=2; n.def+=2; n.pvMax+=2; n.pv+=1; // bonus +2/+2 et blessure de 1
  finir(d); assert.equal(d.tour,autre); assert.equal(n.niveauEvolution,1);
  finir(d); evoluer(d,side); assert.equal(d.tour,side); assert.equal(n.niveauEvolution,2);
  assert.deepEqual([n.atk,n.def,n.pv,n.pvMax,n.infiltration],[5,5,4,5,true]);
  assert.notEqual(rpgSignaturePile(n),signature); assert.notEqual(cardArtEntite(n),art1);
  assert.match(cardArtSurTable(n).src,/niveau-2/);
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.def,n.pv,n.pvMax,n.infiltration,n.volDeVie],[3,6,6,5,6,true,true]);
  assert.deepEqual(n.coupCritique,{chance:.08,fois:2});
  assert.match(cardArtEntite(n),/niveau-3/);
  const fiche=rpgCarteEvolution(carte,n);
  assert.deepEqual(pastillesPourCarte(fiche).map(p=>p.cle).sort(),['infiltration','volDeVie','coupCritique'].sort());
  const saved=JSON.parse(JSON.stringify(d)); cycle(saved,side);
  const restored=saved[side].creatures.find(e=>e.id===n.id);
  assert.deepEqual([restored.niveauEvolution,restored.atk,restored.pv],[3,6,5]);
  assert.equal(rpgPvpVue(saved,side).joueur.creatures.find(e=>e.id===n.id).niveauEvolution,3);
  if(moba) assert.ok(rpgMobaPlacementCoherent(saved));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : l’Infiltration consommée ne revient pas au niveau 3`,()=>{
  const d=partie(moba), n=poser(d,side); cycle(d,side);
  assert.ok(rpgConsommerInfiltration(n)); cycle(d,side);
  assert.equal(n.niveauEvolution,3); assert.equal(n.infiltration,false);
  assert.ok(effetsEpuisesPourEntite(carte,n).includes('infiltration'));
  cycle(d,side); assert.equal(n.infiltration,false); assert.ok(n.volDeVie); assert.ok(n.coupCritique);
 });
 test(`${moba?'Conquête':'Duel'} ${side} : niveau 3 inflige le critique et soigne son contrôleur`,()=>{
  const d=partie(moba), n=poser(d,side), adv=side==='joueur'?'sorcier':'joueur';
  cycle(d,side); cycle(d,side);
  const ennemi=poser(d,adv,'chien-du-guet');
  ennemi.pvMax=ennemi.def=20; ennemi.pv=19; // critique garanti contre créature blessée
  d.tour=side; n.malInvocation=false; n.ready=true; n.tourPose=0;
  d[side].pv=10;
  if(moba) d.moba.lanes.find(l=>l.id==='left').hp[side]=5;
  const declare=moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,n.id,ennemi.id,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,n.id,ennemi.id);
  assert.ok(declare.ok,JSON.stringify(declare));
  const res=moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
  assert.ok(res.ok,JSON.stringify(res)); assert.equal(ennemi.pv,11);
  assert.equal(n.infiltration,false);
  if(moba) assert.equal(d.moba.lanes.find(l=>l.id==='left').hp[side],9);
  else assert.equal(d[side].pv,14);
 });
}

test('équipement remplacé : les capacités permanentes du niveau 3 ne sont pas effacées',()=>{
 const d=partie(false), n=poser(d,'joueur'); cycle(d,'joueur'); cycle(d,'joueur');
 // Les équipements sont ciblés : consommer Infiltration avant de les poser.
 rpgConsommerInfiltration(n);
 for(const id of ['sabre-du-croissant-noir','sabre-maudit','takouba-des-pistes','cape-de-soin']) {
  d.joueur.main=[id]; d.joueur.or=100;
  const r=rpgJouerArme(d,'joueur',id,n.id); assert.ok(r.ok,JSON.stringify(r));
  assert.equal(n.volDeVie,true); assert.deepEqual(n.coupCritique,{chance:id==='sabre-maudit'?.16:.08,fois:2});
 }
 assert.equal(n.niveauEvolution,3);
});
test('une nouvelle présence repart au niveau 1 après la mort',()=>{
 const d=partie(false), n=poser(d,'joueur'); cycle(d,'joueur'); cycle(d,'joueur');
 assert.ok(rpgBlesserCreature(d,'joueur',n.id,100));
 assert.ok(!d.joueur.creatures.some(e=>e.id===n.id));
 assert.ok(d.joueur.cimetiere.includes(ID));
 const neuf=poser(d,'joueur');
 assert.notEqual(neuf.id,n.id);
 assert.deepEqual([neuf.niveauEvolution,neuf.atk,neuf.def,neuf.infiltration,neuf.volDeVie,neuf.coupCritique],[1,2,3,false,false,null]);
 assert.equal(neuf.carteId,ID);
});
