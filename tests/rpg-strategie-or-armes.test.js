import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverArme, rpgPeutActiverArme, rpgArmeCompatible, rpgBlesserCreature, rpgFinDeTour, rpgReglerHasard, rpgEmplacementSorcierIA, rpgSorcierResoudreAnnonce } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaActiverArme } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirAttaqueIndividuelleIA, rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { rpgFlashCarteAffichable } from '../src/games/rpgFlashCartes.js';

function partie(moba = false) {
 const deck = Array(30).fill('chien-du-guet');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck:deck,sorcierDeck:deck,pvp:true,rng:()=>.99});
 d.numeroTour=10; d.premierTour=false; d.mulliganFait={joueur:true,sorcier:true}; d.manaEssaiDemarre=true;
 for(const side of ['joueur','sorcier']) { d[side].or=100; d[side].main=[]; d[side].manaChoixEnAttente=false; }
 return d;
}
function poser(d, side, id, lane='left', slot=0) {
 d.tour=side; d[side].main.push(id); d[side].invocationNormaleJouee=false;
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const r=d.moba?rpgMobaJouerCreature(d,side,id,lane,slot):rpgJouerCreature(d,side,id);
 assert.ok(r.ok,JSON.stringify(r)); r.entite.ready=true; r.entite.malInvocation=false; r.entite.interditePremierTour=false; return r.entite;
}
function equiper(d, side, entite, id) {
 d.tour=side; d[side].main.push(id);
 const r=d.moba?rpgMobaJouerArme(d,side,id,entite.id):rpgJouerArme(d,side,id,entite.id);
 assert.ok(r.ok,JSON.stringify(r)); return r;
}
function frapper(d, side, a, c) {
 d.tour=side;
 const decl=d.moba?rpgMobaDeclarerAttaqueIndividuelle(d,side,a.id,c.id,'left'):rpgDeclarerAttaqueIndividuelleClassique(d,side,a.id,c.id);
 assert.ok(decl.ok,JSON.stringify(decl));
 const r=d.moba?rpgMobaResoudreAttaqueIndividuelle(d,side):rpgResoudreAttaqueIndividuelleClassique(d,side);
 assert.ok(r.ok,JSON.stringify(r)); return r;
}
for (const moba of [false,true]) {
 const mode=moba?'Conquête':'Duel';
 test(`${mode} : le marteau recharge trois tours et conserve son flash`,()=>{
  const d=partie(moba), cible=poser(d,'sorcier','chien-du-guet'), p=poser(d,'joueur','guetteuse-des-marees');
  cible.pv=cible.pvMax=cible.def=20; cible.esquive=false; cible.bouclier=0;
  equiper(d,'joueur',p,'marteau-du-tonnerre');
  const f=d.flashCarteSeq??0;
  const activer=()=>moba?rpgMobaActiverArme(d,'joueur',p.id,cible.id):rpgActiverArme(d,'joueur',p.id,{cibleId:cible.id});
  const r=activer();
  assert.ok(r.ok,JSON.stringify(r)); assert.ok(d.flashCartes.some(x=>x.id>f&&x.carteId==='marteau-du-tonnerre'&&rpgFlashCarteAffichable(x)));
  assert.equal(rpgPeutActiverArme(d,'joueur',p.id),false);
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverArme(d,'joueur',p.id),false,'reste en recharge au premier tour revenu');
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverArme(d,'joueur',p.id),false,'reste en recharge au deuxième tour revenu');
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(rpgPeutActiverArme(d,'joueur',p.id),true,'disponible au troisième tour revenu');
  assert.ok(activer().ok); assert.equal(cible.pv,14);
 });
 test(`${mode} : lance de lune protège et ne rate pas même sur un porteur à distance`,()=>{
  const d=partie(moba), c=poser(d,'sorcier','chien-du-guet'), p=poser(d,'joueur','guetteuse-des-marees');
  equiper(d,'joueur',p,'lance-de-la-lune-givree'); assert.equal(p.bouclier,1); assert.ok(p.coupRapide);
  c.pv=c.pvMax=c.def=50; c.atk=0; c.esquive=false; rpgReglerHasard(d,()=>0);
  frapper(d,'joueur',p,c); assert.ok(c.pv<50);
 });
 if (!moba) for(const [jet,applique] of [[.079,true],[.08,false]]) test(`${mode} : arc affaiblit à 8 % et expire`,()=>{
  const d=partie(moba), c=poser(d,'sorcier','chien-du-guet'), p=poser(d,'joueur','guetteuse-des-marees');
  equiper(d,'joueur',p,'arc-de-givre'); c.pv=c.pvMax=c.def=50; c.atk=5; c.esquive=false;
  let n=0; rpgReglerHasard(d,()=>++n<=2?.99:jet);
  frapper(d,'joueur',p,c); assert.equal(c.atk,applique?4:5);
  rpgFinDeTour(d); assert.equal(c.atk,5);
 });
}
test('lance de givre de mêlée et sabre sans infiltration',()=>{
 assert.equal(cardById('lance-de-givre').porteeArme,'melee');
 assert.equal(rpgArmeCompatible(cardById('lance-de-givre'),{distance:false,coupRapide:false}),true);
 assert.equal(rpgArmeCompatible(cardById('lance-de-givre'),{distance:true}),false);
 assert.equal(cardById('sabre-du-croissant-noir').donne.infiltration,undefined);
 assert.equal(cardById('sabre-du-croissant-noir').donne.volDeVie,true);
 assert.equal(cardById('lance-de-la-lune-givree').donne.coupCritique,undefined);
});
for (const cost of [1,3,4,6,7]) test(`destruction hostile coût ${cost} : aucune prime aux deux camps`,()=>{
 const id=RPG_DUEL_CARDS.find(x=>['creature','hero'].includes(x.kind)&&x.cost===cost&&!x.ascension)?.id;
 assert.ok(id); const d=partie(), c=poser(d,'sorcier','chien-du-guet'); c.carteId=id; c.esquive=false;c.bouclier=0;c.indestructible=false;
 const avant=[d.joueur.or,d.sorcier.or];
 rpgBlesserCreature(d,'sorcier',c.id,999,null,null,'attaque',null,null,'joueur');
 assert.equal(d.joueur.or,avant[0]); assert.equal(d.sorcier.or,avant[1]);
});

test('Conquête : l’IA choisit une voie menacée à défendre',()=>{
 const d=partie(true); const ennemi=poser(d,'joueur','chien-du-guet','right',0); ennemi.atk=8; ennemi.ready=true;
 d.tour='sorcier'; d.sorcier.main=['chien-du-guet']; d.moba.creaturesJouees.sorcier=false;
 const before=JSON.stringify(d); const choix=rpgMobaChoisirCreatureIA(d,'sorcier');
 assert.equal(JSON.stringify(d),before); assert.equal(choix?.lane,'right');
});

test('Conquête : l’IA accepte un sacrifice pour achever un Défenseur menaçant avec une seconde attaque',()=>{
 const d=partie(true); const cible=poser(d,'joueur','chien-du-guet','left',0);
 const a=poser(d,'sorcier','chien-du-guet','left',0), b=poser(d,'sorcier','chien-du-guet','left',1);
 cible.atk=8;cible.pv=cible.pvMax=cible.def=5;cible.defenseurAccorde=true;
 a.atk=3;a.pv=a.pvMax=a.def=1;b.atk=3;b.pv=b.pvMax=b.def=1;
 d.tour='sorcier'; const avant=JSON.stringify(d); const choix=rpgMobaChoisirAttaqueIndividuelleIA(d,'sorcier');
 assert.equal(JSON.stringify(d),avant); assert.equal(choix?.cibleId,cible.id);
});


test('Duel à lignes : l’IA pose à la case qu’elle a choisie, sans devoir couvrir une colonne',()=>{
 const d=partie(); d.lignes=true; d.modeMana='essai';
 d.joueur.creatures=[{id:'menace',carteId:'chien-du-guet',emplacement:2,atk:8,pv:5}];
 d.sorcier.creatures=[];
 const carte=cardById('chien-du-guet');
 const prevu=rpgEmplacementSorcierIA(d,carte); assert.ok(Number.isInteger(prevu));
 d.tour='sorcier';d.sorcier.main=['chien-du-guet'];d.sorcier.invocationNormaleJouee=false;
 d.annonce={cote:'sorcier',carteId:'chien-du-guet',cibleId:null}; d.fenetreReponse=true;
 const pose=rpgSorcierResoudreAnnonce(d); assert.ok(pose.ok,JSON.stringify(pose)); assert.equal(pose.entite.emplacement,prevu);
});

test('destruction alliée et mort sans source ne distribuent pas la prime hostile',()=>{
 for(const source of ['joueur',null]) {
  const d=partie(), c=poser(d,'joueur','chien-du-guet'); c.esquive=false;c.bouclier=0;
  const avant=[d.joueur.or,d.sorcier.or];
  rpgBlesserCreature(d,'joueur',c.id,999,null,null,'capacite',null,null,source);
  assert.deepEqual([d.joueur.or,d.sorcier.or],avant);
 }
});

test('les descriptions et la vue PvP conservent la recharge et le flash', async ()=>{
 const { texteActivation } = await import('../src/games/rpgActivationTexte.js');
 const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
 assert.match(texteActivation(cardById('marteau-du-tonnerre')), /Recharge pendant trois tours de son camp/);
 const d=partie(), cible=poser(d,'sorcier','chien-du-guet'), p=poser(d,'joueur','guetteuse-des-marees');
 cible.pv=cible.pvMax=cible.def=20; cible.bouclier=0;cible.esquive=false;
 equiper(d,'joueur',p,'marteau-du-tonnerre');
 assert.ok(rpgActiverArme(d,'joueur',p.id,{cibleId:cible.id}).ok);
 const vue=rpgPvpVue(d,'joueur');
 const vuePorteur=vue.joueur.creatures.find(e=>e.id===p.id);
 assert.equal(vuePorteur.activationArmeUtilisee,true);
 assert.equal(vuePorteur.activationArmeRechargeToursRestants,3);
 assert.equal(vuePorteur.arme.activationRechargeToursRestants,3);
 assert.ok(vue.flashCartes.some(e=>e.carteId==='marteau-du-tonnerre'&&e.type==='activation'));
});

test('Duel : l’IA échange une petite créature contre une menace plus forte', async ()=>{
 const { rpgChoisirAttaqueIndividuelleClassiqueIA } = await import('../src/games/rpgCombatIndividuelClassique.js');
 const d=partie(), c=poser(d,'joueur','chien-du-guet'), a=poser(d,'sorcier','chien-du-guet');
 c.atk=9;c.pv=c.pvMax=c.def=5; a.atk=5;a.pv=a.pvMax=a.def=1;
 d.tour='sorcier'; const avant=JSON.stringify(d);
 const choix=rpgChoisirAttaqueIndividuelleClassiqueIA(d,'sorcier');
 assert.equal(JSON.stringify(d),avant); assert.deepEqual(choix,{attaquantId:a.id,cibleId:c.id});
});
