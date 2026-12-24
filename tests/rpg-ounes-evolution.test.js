import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, cardColors, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { cardArtEntite, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { actualiserStatsApercu } from '../src/games/rpgApercuStatistiques.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgBlesserCreature, rpgPeutActiverCapacite, rpgCiblesActivationLegales, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse, rpgSacrifierCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgConsommerInfiltration } from '../src/games/rpgInfiltration.js';
import { mobaRetirer, mobaVoie, mobaPlacer } from '../src/games/rpgMoba.js';
import { RPG_DECKS_PRECONSTRUITS, carteEstArme, rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgMobaValiderDeck, rpgMobaCreerPartie } from '../src/games/rpgMobaLocal.js';
import { rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';

const ID = 'ounes-le-berger-des-ames';
const carte = cardById(ID);
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
 const deck = Array(30).fill('viking-des-neiges');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,joueurCouleurs:['neige','tenebres'],sorcierCouleurs:['neige','tenebres'],modeMana:'essai',pvp:true,rng:()=>.99});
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
function activer(d,s,n,cibleId) {
 return d.moba?rpgMobaActiverCapacite(d,s,n.id,{cibleId}):rpgActiverCapacite(d,s,n.id,cibleId,{attendreReponse:true});
}
function resoudre(d,s) {
 if(d.effetCreatureEnAttente){const r=(d.moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,autre(s));assert.ok(r.ok,JSON.stringify(r));}
}


function mature(d,s){const n=poser(d,s);cycle(d,s);cycle(d,s);return n;}
test('Ounès : Ténèbres, coût 2, trois niveaux exacts et trois scènes distinctes',()=>{
 assert.equal(RPG_DUEL_CARDS.filter(c=>c.id===ID).length,1);
 assert.deepEqual([carte.cost,carte.atk,carte.def,carte.tribut,Boolean(carte.distance)],[2,2,1,1,false]);
 assert.deepEqual(cardColors(carte),['tenebres']);
 assert.deepEqual(carte.evolution.niveaux.map(f=>[f.atk,f.def,f.tribut]),[[2,1,1],[3,2,1],[4,3,2]]);
 const images=[];
 for(const niveauEvolution of [1,2,3]){
  const e={carteId:ID,niveauEvolution},c=rpgCarteEvolution(carte,e),art=cardArtEntite(e);
  assert.equal(cardArtSurTable(e).src,art);
  if(niveauEvolution>1) assert.match(art,/\?v=divinite-loup-blanc-v2$/,'les formes de loup blanc remplacent les anciennes images en cache');
  else assert.ok(!art.includes('?v='),'le berger humain reste inchangé');
  images.push(readFileSync(`public/${art.split('?')[0].replace(/^.*?cards\//,'cards/')}`).toString('base64'));
  assert.equal(Boolean(c.infiltration),niveauEvolution>1);assert.equal(Boolean(c.activation),niveauEvolution===3);
  assert.equal(Boolean(c.fauchage||c.volDeVie),false,'aucun mot-clé de la proposition abandonnée');
 }
 assert.equal(new Set(images).size,3);
 const c=rpgCarteEvolution(carte,{niveauEvolution:3});
 for(const text of [texteActivation(c),texteActivationCourte(c)]) assert.match(text,/Exilez une créature adverse de coût 5 ou plus\..*Recharge pendant trois tours de son camp/);
 assert.equal(texteActivation(rpgCarteEvolution(carte,{niveauEvolution:2})),null);
});
for(const moba of [false,true])for(const side of ['joueur','sorcier']){
 const titre=`${moba?'Conquête':'Duel'} ${side}`;
 test(`${titre} : progression, blessures/bonus/Tribut et plafond conservés`,()=>{
  const d=partie(moba),n=poser(d,side);
  assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);assert.deepEqual(rpgCiblesActivationLegales(d,side,n.id),[]);
  // Le berger a 1 PV : un renfort permet de vérifier les blessures sans le tuer.
  n.atk+=1;n.def+=2;n.pv+=2;n.pvMax+=2;n.tribut+=1;
  rpgBlesserCreature(d,side,n.id,1);
  finir(d);assert.equal(n.niveauEvolution,1);finir(d);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.tribut,n.infiltration],[2,4,3,4,2,true]);
  assert.equal(activer(d,side,n,null).ok,false);
  cycle(d,side);
  assert.deepEqual([n.niveauEvolution,n.atk,n.pv,n.pvMax,n.tribut,n.infiltration],[3,5,4,5,3,true]);
  const v=actualiserStatsApercu({id:n.id,carteId:ID,niveauEvolution:1},d);
  assert.equal(v.niveauEvolution,3);assert.equal(v.infiltration,true);
  const saved=JSON.parse(JSON.stringify(d));cycle(saved,side);
  const a=saved[side].creatures.find(e=>e.id===n.id);
  assert.deepEqual([a.niveauEvolution,a.atk,a.pv,a.pvMax,a.tribut],[3,5,4,5,3]);
 });
 test(`${titre} : Infiltration consommée au N2 non renouvelée au N3`,()=>{
  const d=partie(moba),n=poser(d,side);cycle(d,side);rpgConsommerInfiltration(n);cycle(d,side);
  assert.equal(n.infiltration,false);assert.equal(n.tribut,2);
 });
 test(`${titre} : une cible adverse de coût 5 est exilée sans mourir, une seule activation`,()=>{
  const d=partie(moba),n=mature(d,side),adv=autre(side),c=poser(d,adv,'minotaure-du-tonnerre');d.tour=side;
  // Tenacité et effet de mort ne doivent pas transformer l’exil en destruction.
  c.tenaciteDisponible=true;const or=d[adv].or;
  assert.ok(rpgPeutActiverCapacite(d,side,n.id));assert.deepEqual(rpgCiblesActivationLegales(d,side,n.id),[c.id]);
  if(moba)assert.deepEqual(rpgMobaChoixActivation(d,side,n.id),[{cibleId:c.id}]);
  assert.ok(activer(d,side,n,c.id).ok);resoudre(d,side);
  assert.equal(n.infiltration,false);assert.ok(n.activationUtiliseeMatch);
  assert.ok(!d[adv].creatures.some(e=>e.id===c.id));assert.ok(d[adv].exil.includes(c.carteId));
  assert.ok(!d[adv].cimetiere.includes(c.carteId));assert.equal(d[adv].or,or);
  assert.equal(activer(d,side,n,c.id).ok,false);
  cycle(d,side);assert.equal(rpgPeutActiverCapacite(d,side,n.id),false);
  if(moba)assert.ok(rpgMobaPlacementCoherent(d));
 });
 for(const cas of ['cout4','allie','infiltration','protection','structure'])test(`${titre} : refuse ${cas} sans dépenser la capacité ni Infiltration`,()=>{
  const d=partie(moba),n=mature(d,side),adv=autre(side);
  const c=poser(d,cas==='allie'?side:adv,cas==='cout4'?'orc-des-cendres':cas==='structure'?'tribut-des-cryptes':'minotaure-du-tonnerre',cas==='allie'?1:0);
  if(cas==='allie'&&!moba)c.emplacement=4;
  if(cas==='infiltration')c.infiltration=true;
  if(cas==='protection')c.protectionSortsContre=['tenebres'];
  if(cas==='structure')c.coutBonusArme=5;
  d.tour=side;
  assert.ok(!rpgCiblesActivationLegales(d,side,n.id).includes(c.id));
  assert.equal(activer(d,side,n,c.id).ok,false);
  assert.equal(n.infiltration,true);assert.ok(!n.activationUtiliseeMatch);assert.ok(d[cas==='allie'?side:adv].creatures.some(e=>e.id===c.id));
 });
 for(const cas of ['contre','source-retiree','cible-retiree','cout-abaisse','infiltration','bouclier','esquive','protection','deplacement'])test(`${titre} : réponse ${cas}`,()=>{
  const d=partie(moba),n=mature(d,side),adv=autre(side),c=poser(d,adv,'minotaure-du-tonnerre');
  const sent=poser(d,adv,'sentinelle-du-brasier',2);d.tour=side;
  assert.ok(activer(d,side,n,c.id).ok);assert.ok(d.effetCreatureEnAttente,'fenêtre de réponse');
  if(cas==='contre')assert.ok(rpgActiverEffetReponse(d,adv,sent.id).ok);
  else{
   if(cas==='source-retiree') {assert.ok(rpgSacrifierCreature(d,side,n.id).ok);if(moba)mobaRetirer(d.moba,side,n.id);}
   if(cas==='cible-retiree'){assert.ok(rpgSacrifierCreature(d,adv,c.id).ok);if(moba)mobaRetirer(d.moba,adv,c.id);}
   if(cas==='deplacement'){
    c.emplacement=1;
    if(moba){mobaRetirer(d.moba,adv,c.id);assert.ok(mobaPlacer(d.moba,adv,'left',1,c.id).ok);}
   }
   if(cas==='cout-abaisse')c.carteId='orc-des-cendres';
   if(cas==='infiltration')c.infiltration=true;
   if(cas==='bouclier')c.bouclier=1;
   if(cas==='esquive')c.esquiveChance=1;
   if(cas==='protection')c.protectionSortsContre=['tenebres'];
   resoudre(d,side);
  }
  assert.equal(Boolean(d[adv].exil?.includes('minotaure-du-tonnerre')),cas==='source-retiree'||cas==='deplacement');
  assert.ok(n.activationUtiliseeMatch);assert.equal(n.infiltration,false);
  if(moba)assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${titre} : l’IA n’active que sur une menace légale, même hors colonne`,()=>{
  const d=partie(moba),n=mature(d,side),adv=autre(side),c=poser(d,adv,'minotaure-du-tonnerre',1);
  poser(d,adv,'orc-des-cendres',0);d.tour=side;
  if (!moba) c.pv=c.pvMax=c.def=20; // L'exil doit apporter plus qu'une attaque ordinaire.
  const r=moba?rpgMobaChoisirActivationIA(d,side):choisirActivationIA(d,side);
  assert.ok(r);assert.equal(moba?r.sourceId:r.entiteId,n.id);assert.equal(moba?r.choix.cibleId:r.cibleId,c.id);
  c.infiltration=true;
  assert.equal(moba?rpgMobaChoisirActivationIA(d,side):choisirActivationIA(d,side),null);
 });
 test(`${titre} : une nouvelle présence repart berger sans effet dépensé`,()=>{
  const d=partie(moba),n=mature(d,side);n.activationUtiliseeMatch=true;
  rpgBlesserCreature(d,side,n.id,100);if(moba)mobaRetirer(d.moba,side,n.id);
  const a=poser(d,side);assert.notEqual(a.id,n.id);
  assert.deepEqual([a.niveauEvolution,a.atk,a.pv,a.tribut,a.infiltration],[1,2,1,1,false]);
  assert.ok(!a.activationUtiliseeMatch);
 });
}
test('préconstruit Ténèbres : Ounès remplace le Lecteur, 20 cartes et deux armes distinctes',()=>{
 const d=RPG_DECKS_PRECONSTRUITS.find(d=>d.element==='tenebres');
 assert.equal(d.cardIds.filter(id=>id===ID).length,1);assert.equal(d.cardIds.includes('lecteur-du-dernier-nom'),false);
 assert.equal(d.cardIds.length,20);assert.ok(rpgValiderDeck(d.cardIds).ok);assert.deepEqual(rpgMobaValiderDeck(d),{ok:true});
 const armes=d.cardIds.map(cardById).filter(carteEstArme);assert.equal(armes.length,2);assert.equal(new Set(armes.map(c=>c.id)).size,2);
 const partie=rpgMobaCreerPartie(d,d,{rng:()=>.99}).duel;
 for(const s of ['joueur','sorcier'])assert.equal([...partie[s].main,...partie[s].deck].filter(id=>id===ID).length,1);
});
for(const moba of [false,true])for(const side of ['joueur','sorcier'])for(const niveau of [1,2,3])test(`${moba?'Conquête':'Duel'} ${side} N${niveau} : Tribut réel sur frappe directe`,()=>{
 const d=partie(moba),n=poser(d,side),adv=autre(side);for(let i=1;i<niveau;i++)cycle(d,side);
 Object.assign(n,{ready:true,malInvocation:false,tourPose:0,interditePremierTour:false});
 d[side].pv=10;d[adv].pv=20;if(moba){mobaVoie(d.moba,'left').hp[side]=10;mobaVoie(d.moba,'left').hp[adv]=20;}
 const a=moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,n.id,null,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,n.id,null);
 assert.ok(a.ok,JSON.stringify(a));
 const r=moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
 assert.ok(r.ok,JSON.stringify(r));
 assert.equal(moba?mobaVoie(d.moba,'left').hp[adv]:d[adv].pv,20-n.atk-2*n.tribut);
 assert.equal(moba?mobaVoie(d.moba,'left').hp[side]:d[side].pv,10,'le coût payé à la déclaration est compensé par le transfert du Tribut');
 if(niveau>1)assert.equal(n.infiltration,false);
});
for(const side of ['joueur','sorcier']){
 test(`Duel ${side} : l’exil atteint aussi le fond et les autres colonnes`,()=>{
  const d=partie(false),n=mature(d,side),adv=autre(side),c=poser(d,adv,'minotaure-du-tonnerre');c.emplacement=4;
  const diagonale=poser(d,adv,'ours-du-tonnerre',1);d.tour=side;
  assert.deepEqual(rpgCiblesActivationLegales(d,side,n.id),[c.id,diagonale.id]);
  assert.ok(activer(d,side,n,c.id).ok);resoudre(d,side);assert.ok(d[adv].exil.includes(c.carteId));
 });
 test(`Conquête ${side} : l’exil atteint aussi une autre voie, de la colonne 0 à la colonne 4`,()=>{
  const d=partie(true),n=mature(d,side),c=poser(d,autre(side),'minotaure-du-tonnerre',3);
  mobaRetirer(d.moba,autre(side),c.id);assert.ok(mobaPlacer(d.moba,autre(side),'right',1,c.id).ok);c.emplacement=4;d.tour=side;
  assert.deepEqual(rpgMobaChoixActivation(d,side,n.id),[{cibleId:c.id}]);
  assert.ok(activer(d,side,n,c.id).ok);resoudre(d,side);
  assert.ok(d[autre(side)].exil.includes(c.carteId));assert.ok(rpgMobaPlacementCoherent(d));
 });
}

for(const side of ['joueur','sorcier'])test(`Duel ${side} : Boualem ne redirige que sur un ennemi de coût 5+, sans restriction de colonne`,()=>{
 const d=partie(false),n=mature(d,side),adv=autre(side),b=poser(d,adv,'boualem');b.coutBonusArme=1;
 const c=poser(d,adv,'minotaure-du-tonnerre',1);c.emplacement=5;
 const hors=poser(d,adv,'chien-du-guet',2),ami=poser(d,side,'ours-du-tonnerre',1);ami.emplacement=4;
 d.tour=side;
 assert.ok(activer(d,side,n,b.id).ok);resoudre(d,side);assert.ok(d.boualemEnAttente);
 assert.deepEqual(rpgCiblesContresortBoualem(d),[c.id]);
 assert.equal(rpgResoudreContresortBoualem(d,adv,hors.id).ok,false);
 assert.equal(rpgResoudreContresortBoualem(d,adv,ami.id).ok,false);
 assert.ok(rpgResoudreContresortBoualem(d,adv,c.id).ok);
 assert.ok(d[adv].exil.includes(c.carteId));assert.ok(d[adv].creatures.some(e=>e.id===b.id));
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
 for (const emplacement of (moba ? [1, 2, 3, 4] : [1, 2, 3, 4, 5, 6, 7])) {
  test(`${moba ? 'Conquête' : 'PvP'} ${side} : exile un coût 6 sur la case ${emplacement} après sérialisation`, () => {
   const d = partie(moba), n = mature(d, side), adv = autre(side);
   const c = poser(d, adv, 'ours-du-tonnerre', moba ? Math.min(emplacement, 3) : 0);
   if (moba && emplacement === 4) {
    mobaRetirer(d.moba, adv, c.id);
    assert.ok(mobaPlacer(d.moba, adv, 'right', 1, c.id).ok); c.emplacement = 4;
   }
   if (!moba) c.emplacement = emplacement;
   d.tour = side;
   assert.ok(rpgCiblesActivationLegales(d, side, n.id).includes(c.id));
   if (moba) assert.ok(rpgMobaChoixActivation(d, side, n.id).some(choix => choix.cibleId === c.id));
   const r = moba ? activer(d, side, n, c.id)
    : rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: n.id, cibleId: c.id });
   assert.ok(r.ok, JSON.stringify(r));
   const copie = JSON.parse(JSON.stringify(d));
   resoudre(copie, side);
   assert.ok(copie[adv].exil.includes(c.carteId));
   assert.ok(!copie[adv].creatures.some(e => e.id === c.id));
   assert.ok(copie[side].creatures.find(e => e.id === n.id).activationUtiliseeMatch);
   if (moba) assert.ok(rpgMobaPlacementCoherent(copie));
  });
 }
}
