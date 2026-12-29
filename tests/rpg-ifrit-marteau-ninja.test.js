import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgPeutActiverCapacite, rpgCiblesActivationLegales, rpgResoudreEffetCreatureEnAttente, rpgResoudreArriveeCiblee } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreArrivee, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPasserEffetCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('maitre-du-marteau');
function partie(moba = false) {
 const deck=Array(30).fill('chien-du-guet');
 const d=(moba?rpgMobaNouveauDuel:rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,pvp:true,modeMana:'essai',rng:()=>.99});
 d.numeroTour=8; d.premierTour=false; d.mulliganFait={joueur:true,sorcier:true}; d.manaEssaiDemarre=true;
 for(const side of ['joueur','sorcier']) {d[side].or=100; d[side].main=[]; d[side].manaChoixEnAttente=false;}
 return d;
}
function poser(d, side, id, slot=0, options={}, lane='left') {
 d.tour=side; d[side].main.push(id); d[side].invocationNormaleJouee=false;
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const r=d.moba?rpgMobaJouerCreature(d,side,id,lane,slot,options):rpgJouerCreature(d,side,id,null,options);
 assert.ok(r.ok,`${id}: ${JSON.stringify(r)}`); return r.entite;
}
function pret(e) { e.malInvocation=false; e.ready=true; e.tourPose=0; }
function passer(d, side) { if(d.effetCreatureEnAttente) {const r=d.moba?rpgMobaPasserEffetCreature(d,side):rpgResoudreEffetCreatureEnAttente(d,side); assert.ok(r.ok,JSON.stringify(r));} }
function invoquer(d, side, id) {
 const e=poser(d,side,id,0,{cibleDifferee:true});
 if(d.arriveeEnAttente) {
   const r=d.moba?rpgMobaResoudreArrivee(d,side,'sorcier'):rpgResoudreArriveeCiblee(d,side,'sorcier');
   assert.ok(r.ok,JSON.stringify(r)); passer(d,side==='joueur'?'sorcier':'joueur');
 }
 pret(e); return e;
}
test('fiches et texte : les trois changements conservent les autres capacités',()=>{
 const b=cardById('berserk-des-trois-hivers'), m=cardById('maitre-du-marteau'), n=cardById('ninja-samourai-des-toits'), i=cardById('ifrit-al-ahmar');
 assert.equal(b.activation,undefined); assert.deepEqual(m.activation, { nom: 'Éclair du marteau', cible: 'creature', effet: { type: 'degats', amount: 3, cible: 'creature' } }); assert.equal(m.arrivee.amount,3); assert.equal(m.tenacite,true);
 assert.match(texteActivation(m),/3 dégâts/i); assert.equal(n.infiltration,true); assert.match(n.text,/Infiltration/); assert.equal(Boolean(n.distance),false); assert.equal(n.honneur,1);
 assert.ok(pastillesPourCarte(n).some(p=>p.cle==='infiltration')); assert.match(texteActivation(i),/deux.*Djinns de coût 3 ou moins.*main/i);
});
for(const moba of [false,true]) for(const side of ['joueur','sorcier']) {
 const adv=side==='joueur'?'sorcier':'joueur';
 test(`${moba?'Conquête':'Duel'} ${side} : l’éclair du Maître inflige 3 et ne s’active qu’une fois`,()=>{
  const d=partie(moba), m=invoquer(d,side,'maitre-du-marteau');
  const cible=poser(d,adv,'gardien-des-sept-sceaux'); cible.pv=cible.def=cible.pvMax=10; d.tour=side; pret(m);
  assert.ok(rpgCiblesActivationLegales(d,side,m.id).includes(cible.id));
  if(moba) assert.ok(rpgMobaChoixActivation(d,side,m.id).some(c=>c.cibleId===cible.id));
  const r=moba?rpgMobaActiverCapacite(d,side,m.id,{cibleId:cible.id}):rpgActiverCapacite(d,side,m.id,cible.id);
  assert.ok(r.ok,JSON.stringify(r)); passer(d,adv); assert.equal(cible.pv,7); assert.equal(rpgPeutActiverCapacite(d,side,m.id),false);
 });
 test(`${moba?'Conquête':'Duel'} ${side} : l’Ifrit invoque deux Djinns jusqu’à coût 3 depuis la main`,()=>{
  const d=partie(moba), i=invoquer(d,side,'ifrit-al-ahmar'); d.tour=side;
  d[side].main=['chien-du-guet','ifrit-al-ahmar','djinn-des-braises-voilees','djinn-de-la-premiere-etincelle','djinn-de-la-fleche-ardente'];
  assert.ok(rpgPeutActiverCapacite(d,side,i.id));
  if(moba) assert.ok(rpgMobaChoixActivation(d,side,i.id).some(c=>c.cibleId===null));
  const r=moba?rpgMobaActiverCapacite(d,side,i.id,{cibleId:null}):rpgActiverCapacite(d,side,i.id,null);
  assert.ok(r.ok,JSON.stringify(r)); passer(d,adv);
  assert.deepEqual(d[side].creatures.filter(e=>e.id!==i.id).map(e=>e.carteId),['djinn-des-braises-voilees','djinn-de-la-premiere-etincelle']);
  assert.deepEqual(d[side].main,['chien-du-guet','ifrit-al-ahmar','djinn-de-la-fleche-ardente']);
  assert.equal(rpgPeutActiverCapacite(d,side,i.id),false); if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} ${side} : le Ninja acquiert puis perd Infiltration en attaquant`,()=>{
  const d=partie(moba), n=poser(d,side,'ninja-samourai-des-toits'), ennemi=poser(d,adv,'chien-du-guet');
  assert.equal(n.infiltration,true); pret(ennemi); d.tour=adv;
  const viser=moba?rpgMobaDeclarerAttaqueIndividuelle(d,adv,ennemi.id,n.id,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,adv,ennemi.id,n.id);
  assert.equal(viser.ok,false); d.tour=side; pret(n); ennemi.pv=ennemi.pvMax=ennemi.def=10;
  const dec=moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,n.id,ennemi.id,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,n.id,ennemi.id);
  assert.ok(dec.ok,JSON.stringify(dec)); assert.equal(n.infiltration,false);
  const res=moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
  assert.ok(res.ok,JSON.stringify(res)); assert.equal(n.pv,1);
 });
}

for(const moba of [false,true]) {
 test(`${moba?'Conquête':'Duel'} : aucun Djinn admissible ne consomme l’activation`,()=>{
  const d=partie(moba), i=invoquer(d,'joueur','ifrit-al-ahmar');
  d.joueur.main=['ifrit-al-ahmar','chien-du-guet'];
  assert.equal(rpgPeutActiverCapacite(d,'joueur',i.id),false);
  assert.equal(rpgActiverCapacite(d,'joueur',i.id,null).ok,false); assert.ok(!i.activationUtiliseeMatch);
 });
 test(`${moba?'Conquête':'Duel'} : une seule place ne consomme pas le deuxième Djinn`,()=>{
  const d=partie(moba), i=invoquer(d,'joueur','ifrit-al-ahmar');
  if(moba) { poser(d,'joueur','chien-du-guet',1); poser(d,'joueur','chien-du-guet',0,{},'center'); }
  else for(let k=0;k<2;k++) poser(d,'joueur','chien-du-guet');
  d.tour='joueur'; pret(i); d.joueur.main=['djinn-de-la-premiere-etincelle','djinn-des-braises-voilees'];
  const r=moba?rpgMobaActiverCapacite(d,'joueur',i.id,{cibleId:null}):rpgActiverCapacite(d,'joueur',i.id,null);
  assert.ok(r.ok,JSON.stringify(r)); passer(d,'sorcier');
  assert.deepEqual(d.joueur.main,['djinn-des-braises-voilees']);
  assert.equal(d.joueur.creatures.filter(e=>e.carteId==='djinn-de-la-premiere-etincelle').length,1);
  assert.equal(d.renfortChoixEnAttente??null,null); assert.equal(d.mobaRechercheEnAttente??null,null);
  if(moba) assert.ok(rpgMobaPlacementCoherent(d));
 });
 test(`${moba?'Conquête':'Duel'} : l’arrivée du premier Djinn se résout avant le second`,()=>{
  const d=partie(moba), i=invoquer(d,'joueur','ifrit-al-ahmar');
  d.joueur.main=['djinn-de-la-flamme-mourante','djinn-de-la-premiere-etincelle'];
  d.joueur.deck=['chien-du-guet'];
  const r=moba?rpgMobaActiverCapacite(d,'joueur',i.id,{cibleId:null}):rpgActiverCapacite(d,'joueur',i.id,null);
  assert.ok(r.ok,JSON.stringify(r)); passer(d,'sorcier');
  // Les arrivées peuvent ouvrir leur propre fenêtre de réponse.
  for(let n=0;n<4 && d.effetCreatureEnAttente;n++) passer(d,'sorcier');
  assert.deepEqual(d.joueur.creatures.filter(e=>e.id!==i.id).map(e=>e.carteId),['djinn-de-la-flamme-mourante','djinn-de-la-premiere-etincelle']);
  assert.deepEqual(d.joueur.main,['chien-du-guet']);
 });
 test(`${moba?'Conquête':'Duel'} : l’IA choisit l’activation de l’Ifrit`,()=>{
  const d=partie(moba), i=invoquer(d,'sorcier','ifrit-al-ahmar'); d.sorcier.main=['djinn-des-braises-voilees','djinn-de-la-premiere-etincelle'];
  const choix=moba?rpgMobaChoisirActivationIA(d,'sorcier'):choisirActivationIA(d,'sorcier');
  assert.equal(moba?choix?.sourceId:choix?.entiteId,i.id);
 });
}

for (const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : deux Djinns de coût 3, exemplaires répétés`,()=>{
 const d=partie(moba), i=invoquer(d,'joueur','ifrit-al-ahmar');
 d.joueur.main=['djinn-de-la-fleche-ardente','djinn-de-la-fleche-ardente'];
 const r=moba?rpgMobaActiverCapacite(d,'joueur',i.id,{cibleId:null}):rpgActiverCapacite(d,'joueur',i.id,null);
 assert.ok(r.ok,JSON.stringify(r)); passer(d,'sorcier');
 assert.equal(d.joueur.creatures.filter(e=>e.carteId==='djinn-de-la-fleche-ardente').length,2);
 assert.deepEqual(d.joueur.main,[]); if(moba) assert.ok(rpgMobaPlacementCoherent(d));
});
for (const moba of [false,true]) test(`${moba?'Conquête':'Duel'} : l’IA peut choisir l’éclair du Maître`,()=>{
 const d=partie(moba), m=invoquer(d,'sorcier','maitre-du-marteau'), c=poser(d,'joueur','chien-du-guet'); d.tour='sorcier'; pret(m);
 const choix=moba?rpgMobaChoisirActivationIA(d,'sorcier'):choisirActivationIA(d,'sorcier');
 assert.equal(moba?choix?.sourceId:choix?.entiteId,m.id); assert.equal(moba?choix.choix.cibleId:choix.cibleId,c.id);
});

for(const side of ['joueur','sorcier']) test(`PvP ${side} : l’Ifrit invoque les deux Djinns après réponse`,()=>{
 const d=partie(), i=invoquer(d,side,'ifrit-al-ahmar'), adv=side==='joueur'?'sorcier':'joueur';
 d[side].main=['djinn-de-foudre','djinn-de-la-fleche-ardente'];
 assert.ok(rpgPvpAppliquer(d,side,{type:'activer',capacite:true,entiteId:i.id}).ok);
 if(d.effetCreatureEnAttente) assert.ok(rpgPvpAppliquer(d,adv,{type:'passer-effet'}).ok);
 assert.equal(d[side].creatures.filter(e=>e.id!==i.id).length,2);
 assert.deepEqual(d[side].main,[]);
});
