import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArt, cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';

const ID = 'mousse-des-galiotes';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill(ID);
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['sable'],sorcierCouleurs:['sable'],modeMana:'essai',pvp:true,rng:()=>.99});
 Object.assign(d,{premierTour:false,numeroTour:10,phase:'principale',manaEssaiDemarre:true,mulliganFait:{joueur:true,sorcier:true}});
 for(const s of ['joueur','sorcier']) Object.assign(d[s],{main:[],or:100,manaChoixEnAttente:false});
 return d;
}
function poser(d, side, id=ID, emplacement=0) {
 d.tour=side; d.phase='principale'; Object.assign(d[side],{main:[id],or:100,invocationNormaleJouee:false});
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const lane=emplacement<2?'left':emplacement===2?'center':'right';
 const slot=emplacement<2?emplacement:emplacement===2?0:emplacement-3;
 const r=d.moba?rpgMobaJouerCreature(d,side,id,lane,slot):rpgJouerCreature(d,side,id,null,{emplacement});
 assert.ok(r.ok,`${id}: ${JSON.stringify(r)}`);return r.entite;
}
function finir(d) {
 if(!d.moba) return rpgFinDeTour(d);
 const s=d.tour;const r=rpgMobaTerminerTour(d,s); assert.ok(r.ok,JSON.stringify(r));
 const p=rpgMobaPasserFinDeTour(d,autre(s));assert.ok(p.ok,JSON.stringify(p));
}
function cycle(d,side) {
 d.tour=side;d.phase='principale'; for(const s of ['joueur','sorcier']) d[s].main=[];
 finir(d);finir(d);assert.equal(d.tour,side);
}

const noms = ['Mousse des galiotes', 'Matelot des galiotes', 'Capitaine des galiotes'];
test('Mousse : coût 1, progression de noms/stats, trois scènes et une identité de collection', () => {
 const c=cardById(ID);assert.equal(c.cost,1);
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.equal(RPG_DUEL_CARDS.some(c=>noms.slice(1).includes(c.name)),false);
 assert.deepEqual(c.evolution.niveaux.map(f=>[f.name,f.atk,f.def]),noms.map((nom,i)=>[nom,i+1,i+2]));
 const images=[],urls=[];
 for(const niveauEvolution of [1,2,3]) {
  const e={carteId:ID,niveauEvolution},fiche=rpgCarteEvolution(c,e);
  assert.equal(fiche.name,noms[niveauEvolution-1]);assert.equal(fiche.cost,1);
  assert.equal(fiche.activation,c.activation);assert.deepEqual(fiche.activation.effet,{type:'gain-or',amount:1});
  urls.push(cardArtEntite(e));images.push(readFileSync(`public/cards/${fiche.art}.jpg`).toString('base64'));
  assert.equal(cardArtSurTable(e).src,cardArtEntite(e));
 }
 assert.equal(new Set(images).size,3);assert.equal(new Set(urls).size,3);
 assert.match(urls[2],/mousse-des-galiotes-niveau-3\.jpg\?v=capitaine-duel-epique-v2$/);
 assert.match(urls[0],/mousse-des-galiotes\.jpg\?v=sable-souls-desore-v3$/);
});
for(const moba of [false,true])for(const side of ['joueur','sorcier']) {
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : devient matelot puis capitaine au début du tour propre, sans effacer les blessures/bonus`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[0],1,1,2,2]);
  assert.equal(rpgPeutAttaquer(n),false);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  rpgBlesserCreature(d,side,n.id,1);n.atk+=1;n.def+=2;n.pv+=2;n.pvMax+=2;
  finir(d);assert.equal(n.name,noms[0]);finir(d);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[1],2,3,4,5]);
  const apercuAvant={id:n.id,carteId:ID,name:noms[0],niveauEvolution:1};
  cycle(d,side);
  assert.deepEqual([n.name,n.niveauEvolution,n.atk,n.pv,n.pvMax],[noms[2],3,4,5,6]);
  assert.equal(n.carteId,ID);
  const apercu=actualiserStatsApercu(apercuAvant,d);assert.equal(apercu.name,noms[2]);assert.equal(apercu.niveauEvolution,3);
  assert.ok(d.log.some(l=>l.includes('Capitaine des galiotes évolue au niveau 3')));
  const vue=rpgPvpVue(d,autre(side));assert.equal(vue.sorcier.creatures.find(e=>e.id===n.id).name,noms[2]);
  const sauvegarde=JSON.parse(JSON.stringify(d));cycle(sauvegarde,side);
  const sauve=sauvegarde[side].creatures.find(e=>e.id===n.id);
  assert.deepEqual([sauve.name,sauve.niveauEvolution,sauve.atk,sauve.pv,sauve.pvMax],[noms[2],3,4,5,6]);
  if(moba)assert.ok(rpgMobaPlacementCoherent(sauvegarde));
 });
 test(`${titre} : Solde rapporte toujours 1 or, une fois par présence, sans recharge N3`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);assert.equal(n.niveauEvolution,2);
  const or=d[side].or;
  const r=moba?rpgMobaActiverCapacite(d,side,n.id,{cibleId:null}):rpgActiverCapacite(d,side,n.id,null,{attendreReponse:true});
  assert.ok(r.ok,JSON.stringify(r));
  if(d.effetCreatureEnAttente) {
   const p=(moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(side));assert.ok(p.ok,JSON.stringify(p));
  }
  assert.equal(d[side].or,or+1);assert.equal(n.activationUtiliseeMatch,true);
  cycle(d,side);assert.equal(n.name,noms[2]);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  assert.equal(n.activationUtiliseeMatch,true);
 });
 test(`${titre} : le capitaine détruit redevient mousse à la prochaine présence`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);cycle(d,side);n.activationUtiliseeMatch=true;
  rpgBlesserCreature(d,side,n.id,100);assert.ok(!d[side].creatures.includes(n));
  if(moba)mobaRetirer(d.moba,side,n.id);
  const neuf=poser(d,side);assert.notEqual(neuf.id,n.id);
  assert.deepEqual([neuf.name,neuf.niveauEvolution,neuf.atk,neuf.pv],[noms[0],1,1,2]);
  assert.equal(Boolean(neuf.activationUtiliseeMatch),false);
 });
}
