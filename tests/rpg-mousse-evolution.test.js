import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { pastillesPourCarte, definitionPastille } from '../src/games/effetIcons.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArt, cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgPeutActiverCapacite, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgConsommerPrisesEnCale } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer, mobaVoie } from '../src/games/rpgMoba.js';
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


test('Capitaine : Abordage 3 automatique et Malédiction 1 imprimés uniquement au niveau 3', () => {
 for (const niveauEvolution of [1, 2, 3]) {
  const fiche = rpgCarteEvolution(cardById(ID), { niveauEvolution });
  const pastilles = pastillesPourCarte(fiche);
  assert.equal(fiche.abordage, niveauEvolution === 3 ? 3 : undefined);
  assert.equal(fiche.malediction?.atk, niveauEvolution === 3 ? 1 : undefined);
  for (const cle of ['abordage', 'malediction']) assert.equal(pastilles.some(p => p.cle === cle), niveauEvolution === 3);
  if (niveauEvolution === 3) {
   const prise = pastilles.find(p => p.cle === 'abordage');
   assert.equal(prise.valeur, 3);
   assert.match(definitionPastille(prise), /passage au niveau 3.*automatiquement.*une seule fois/);
   assert.doesNotMatch(definitionPastille(prise), /À son arrivée/);
   assert.equal(pastilles.find(p => p.cle === 'malediction').valeur, 1);
  }
 }
 assert.match(definitionPastille(pastillesPourCarte(cardById('la-barbe-noire')).find(p => p.cle === 'abordage')), /À son arrivée/);
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
 const titre = `${moba ? 'Conquête' : 'Duel'} ${side} Capitaine`;
 test(`${titre} : prise automatique au N3, coût 3 inclus, sans mort ni dépense de Solde`, () => {
  const d = partie(moba), n = poser(d, side), adv = autre(side);
  const v = poser(d, adv, 'momie-de-lin');
  cycle(d, side);
  assert.equal(n.niveauEvolution, 2); assert.equal(n.enCale ?? null, null);
  assert.equal(v.atk, cardById(v.carteId).atk);
  cycle(d, side);
  assert.equal(n.enCale?.entite.id, v.id);
  assert.equal(d[adv].creatures.some(e => e.id === v.id), false);
  assert.equal(d[adv].cimetiere.includes(v.carteId), false);
  assert.equal(Boolean(n.activationUtiliseeMatch), false);
  assert.equal(d.arriveeEnAttente ?? null, null);
  assert.equal(d.effetCreatureEnAttente ?? null, null);
  assert.equal(rpgConsommerPrisesEnCale(d).length, 1);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  cycle(d, side); assert.equal(rpgConsommerPrisesEnCale(d).length, 0);
  rpgBlesserCreature(d, side, n.id, 100);
  assert.ok(d[adv].creatures.some(e => e.id === v.id), 'la mort libère la cale');
  if (moba) mobaRetirer(d.moba, side, n.id);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : pas de prise tardive après une évolution sans cible`, () => {
  const d = partie(moba), n = poser(d, side), adv = autre(side);
  cycle(d, side); cycle(d, side);
  assert.equal(n.enCale ?? null, null);
  const v = poser(d, adv, 'momie-de-lin');
  assert.equal(v.atk, cardById(v.carteId).atk - 1, 'les arrivées ultérieures subissent Malédiction 1');
  cycle(d, side);
  assert.equal(n.enCale ?? null, null);
  assert.equal(v.atk, cardById(v.carteId).atk - 1, 'le malus ne se réapplique pas cumulativement');
  rpgBlesserCreature(d, side, n.id, 100);
  assert.equal(v.atk, cardById(v.carteId).atk);
 });
 for (const restriction of ['coût 4', 'tenacité', 'hors portée', 'cale occupée']) {
  test(`${titre} : respecte ${restriction} et applique quand même Malédiction 1`, () => {
   const d = partie(moba), n = poser(d, side), adv = autre(side);
   const id = restriction === 'coût 4' ? 'orc-des-cendres' : 'momie-de-lin';
   const v = poser(d, adv, id, restriction === 'hors portée' ? 3 : 0);
   if (restriction === 'tenacité') v.tenaciteDisponible = true;
   const cale = restriction === 'cale occupée' ? { carteId: ID, name: 'Prise existante' } : undefined;
   if (cale) n.enCale = cale;
   cycle(d, side); cycle(d, side);
   assert.equal(n.enCale ?? null, cale ?? null);
   const maudite = !moba || restriction !== 'hors portée';
   assert.equal(v.atk, cardById(id).atk - (maudite ? 1 : 0));
   assert.equal(rpgConsommerPrisesEnCale(d).length, 0);
   if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
 }
}

for (const side of ['joueur', 'sorcier']) test(`Conquête ${side} : Malédiction 1 partage les flancs au centre conquis et se cumule`, () => {
 const d = partie(true), adv = autre(side);
 const n = poser(d, side, ID, 2);
 const gauche = poser(d, adv, 'orc-des-cendres', 0);
 const droite = poser(d, adv, 'orc-des-cendres', 3);
 const centre = mobaVoie(d.moba, 'center');
 centre.active = false; centre.conqueredBy = side; centre.hp[adv] = 0;
 d.moba.centerJoined = { side, laneId: null };
 cycle(d, side); cycle(d, side);
 assert.equal(n.niveauEvolution, 3);
 assert.deepEqual([gauche.atk, droite.atk], [2, 2]);
 const second = poser(d, side, ID, 0);
 cycle(d, side); cycle(d, side);
 assert.deepEqual([gauche.atk, droite.atk], [1, 2]);
 rpgBlesserCreature(d, side, second.id, 100); mobaRetirer(d.moba, side, second.id);
 assert.deepEqual([gauche.atk, droite.atk], [2, 2]);
 rpgBlesserCreature(d, side, n.id, 100); mobaRetirer(d.moba, side, n.id);
 assert.deepEqual([gauche.atk, droite.atk], [3, 3]);
 assert.ok(rpgMobaPlacementCoherent(d));
});
