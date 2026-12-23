import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { invocationPossible, limiteInvocationMoba } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgPeutActiverCapacite, rpgActiverEffetReponse, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPasserCreature, rpgMobaPlacementCoherent, rpgMobaLimiteCarte } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('maitre-du-marteau');
const ID='chien-du-guet';
function partie(moba=false,side='joueur') {
 const deck=Array(30).fill(ID);
 const d=(moba?rpgMobaNouveauDuel:rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,pvp:true,modeMana:'essai',rng:()=>.99});
 d.numeroTour=8; d.premierTour=false; d.mulliganFait={joueur:true,sorcier:true}; d.manaEssaiDemarre=true; d.tour=side;
 for(const c of ['joueur','sorcier']) {d[c].or=30;d[c].main=[];d[c].manaChoixEnAttente=false;}
 return d;
}
const jouer=(d,side,id,lane='left',slot=0,options={})=>d.moba?rpgMobaJouerCreature(d,side,id,lane,slot,options):rpgJouerCreature(d,side,id,null,options);
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 test(`${moba?'Conquête':'Duel'} ${side} : plusieurs créatures de la main dans le même tour`,()=>{
  const d=partie(moba,side); d[side].main=[ID,ID,ID]; const cost=cardById(ID).cost, or=d[side].or;
  assert.ok(jouer(d,side,ID,'left',0).ok);
  assert.equal(invocationPossible(d,side,cardById(ID)),true);
  assert.equal(limiteInvocationMoba(d,side,cardById(ID)),null);
  if(moba) assert.equal(rpgMobaLimiteCarte(d,side,cardById(ID)),null);
  assert.ok(jouer(d,side,ID,'left',1).ok); assert.ok(jouer(d,side,ID,'right',0).ok);
  assert.equal(d[side].creatures.length,3); assert.equal(d[side].or,or-3*cost); assert.equal(d[side].main.length,0);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : les anciens quotas enregistrés n’empêchent pas une pose`,()=>{
  const d=partie(moba,side); d[side].main=[ID]; d[side].invocationNormaleJouee=true; if(moba)d.moba.creaturesJouees[side]=true;
  assert.ok(jouer(d,side,ID).ok); if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : l’or reste nécessaire à chaque pose`,()=>{
  const d=partie(moba,side); d[side].main=[ID,ID]; d[side].or=cardById(ID).cost;
  assert.ok(jouer(d,side,ID,'left',0).ok);
  const avant=JSON.stringify(d); const r=jouer(d,side,ID,'left',1);
  assert.equal(r.ok,false); assert.equal(r.raison,'mana'); assert.equal(JSON.stringify(d),avant);
 });
 test(`${moba?'Conquête':'Duel'} ${side} : le Berserk garde Furie et Fauchage, sans Overkill ni activation`,()=>{
  const d=partie(moba,side); d[side].main=['berserk-des-trois-hivers']; const r=jouer(d,side,'berserk-des-trois-hivers');
  assert.ok(r.ok,JSON.stringify(r)); r.entite.malInvocation=false;r.entite.ready=true;r.entite.tourPose=0;
  assert.equal(cardById('berserk-des-trois-hivers').activation,undefined);
  assert.equal(cardById('berserk-des-trois-hivers').furie,2); assert.equal(cardById('berserk-des-trois-hivers').overkill,undefined); assert.equal(r.entite.overkill,false); assert.equal(r.entite.fauchage,true);
  assert.equal(rpgPeutActiverCapacite(d,side,r.entite.id),false);
  assert.equal(cardById('maitre-du-marteau').activation?.effet?.amount,3);
 });
}
for(const side of ['joueur','sorcier']) test(`PvP ${side} : plusieurs intentions de créature successives`,()=>{
 const d=partie(false,side); d[side].main=[ID,ID];
 for(let i=0;i<2;i++) assert.ok(rpgPvpAppliquer(d,side,{type:'jouer-carte',carteId:ID}).ok);
 assert.equal(d[side].creatures.length,2);
});
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : le champ plein reste une limite physique`,()=>{
 const d=partie(moba); d.joueur.main=Array(7).fill(ID);
 const positions=moba?[['left',0],['left',1],['center',0],['right',0]]:[['left',0],['left',1],['right',0],['right',1]];
 for(const [lane,slot] of positions) {const r=jouer(d,'joueur',ID,lane,slot); assert.ok(r.ok,JSON.stringify(r));}
 const avant=JSON.stringify(d), r=jouer(d,'joueur',ID,'left',0); assert.equal(r.ok,false); assert.equal(JSON.stringify(d),avant);
 if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});
test('Conquête : résolution d’une annonce puis nouvelle invocation au même tour',()=>{
 const d=partie(true); d.joueur.main=[ID,ID];
 const annonce=jouer(d,'joueur',ID,'left',0,{ouvrirReponse:true}); assert.ok(annonce.ok); assert.ok(annonce.creatureEnAttente);
 const r=rpgMobaPasserCreature(d,'sorcier'); assert.ok(r.ok,JSON.stringify(r));
 assert.ok(jouer(d,'joueur',ID,'left',1).ok); assert.equal(d.joueur.creatures.length,2); assert.ok(rpgMobaPlacementCoherent(d));
});
test('Conquête : l’IA choisit encore une créature après une première invocation',()=>{
 const d=partie(true,'sorcier'); d.sorcier.main=[ID,ID]; assert.ok(jouer(d,'sorcier',ID).ok);
 const avant=JSON.stringify(d), choix=rpgMobaChoisirCreatureIA(d,'sorcier'); assert.ok(choix,JSON.stringify(choix)); assert.equal(JSON.stringify(d),avant);
 assert.ok(jouer(d,'sorcier',choix.id,choix.lane,choix.slot,{sacrificeIds:choix.sacrificeIds}).ok); assert.equal(d.sorcier.creatures.length,2);
});
test('Duel : le sorcier peut annoncer et résoudre deux invocations au même tour',()=>{
 const d=partie(false,'sorcier'); d.pvp=false; d.sorcier.main=[ID,ID];
 for(let i=0;i<2;i++) { const annonce=rpgSorcierAnnonceSuivante(d,()=>.5); assert.ok(annonce); const r=rpgSorcierResoudreAnnonce(d); assert.ok(r.ok,JSON.stringify(r)); }
 assert.equal(d.sorcier.creatures.length,2);
});
test('Conquête : après une invocation contrée, une autre reste jouable',()=>{
 const d=partie(true,'sorcier'); d.sorcier.main=['garde-du-voile'];
 const garde=jouer(d,'sorcier','garde-du-voile').entite;
 Object.assign(garde,{contrePrepare:true,ready:true,malInvocation:false,tourPose:0});
 d.tour='joueur'; d.joueur.main=[ID,ID];
 const annonce=jouer(d,'joueur',ID,'left',0,{ouvrirReponse:true}); assert.ok(annonce.ok);
 const contre=rpgActiverEffetReponse(d,'sorcier',garde.id); assert.ok(contre.ok,JSON.stringify(contre));
 assert.ok(jouer(d,'joueur',ID,'left',0).ok); assert.equal(d.joueur.creatures.length,1); assert.ok(rpgMobaPlacementCoherent(d));
});
for(const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : deux créatures dès le premier tour si leur coût est payé`,()=>{
 const d=partie(moba); d.numeroTour=1; d.premierTour=true; d.joueur.main=[ID,ID]; d.joueur.or=2*cardById(ID).cost;
 assert.ok(jouer(d,'joueur',ID,'left',0).ok); assert.ok(jouer(d,'joueur',ID,'left',1).ok);
 assert.equal(d.joueur.creatures.length,2); assert.equal(d.joueur.or,0); if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});
