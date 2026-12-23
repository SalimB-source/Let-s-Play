import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { casesDeZone } from '../src/games/rpgZones.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgPeutActiverCapacite, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent, rpgMobaPasserEffetCreature, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('kenshi-de-la-forge', 'scribe-des-feuillets');

function partie(moba = false) {
 const deck = Array(30).fill('chien-du-guet');
 const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({joueurDeck: deck, sorcierDeck: deck, pvp:true, modeMana: 'essai', lignes: !moba, rng:()=>.99});
 d.numeroTour=8; d.premierTour=false; d.mulliganFait={joueur:true,sorcier:true}; d.manaEssaiDemarre=true;
 for (const c of ['joueur','sorcier']) { d[c].or=100; d[c].main=[]; d[c].manaChoixEnAttente=false; }
 return d;
}
function poser(d, side, id, emplacement, lane = 'left', slot = 0) {
 d.tour=side; d[side].main.push(id); d[side].invocationNormaleJouee=false;
 if(d.moba) d.moba.creaturesJouees[side]=false;
 const r=d.moba ? rpgMobaJouerCreature(d,side,id,lane,slot) : rpgJouerCreature(d,side,id,null,{emplacement});
 assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); return r.entite;
}
function pret(e) { e.malInvocation=false; e.ready=true; e.tourPose=0; }

for(const moba of [false,true]) for(const side of ['joueur','sorcier']) for(const id of ['scribe-des-feuillets','kenshi-de-la-forge','loup-des-neiges']) test(`${moba?'Conquête':'Duel'} ${side} : ${id} produit de l’or`,()=>{
 const d=partie(moba), c=poser(d,side,id,id==='scribe-des-feuillets'||id==='tercio-de-cuivre'?4:0); d.tour=side; pret(c); const avant=d[side].or;
 const r=moba ? rpgMobaActiverCapacite(d,side,c.id,{cibleId:null}) : rpgActiverCapacite(d,side,c.id,null);
 assert.ok(r.ok,JSON.stringify(r)); if(d.effetCreatureEnAttente) (moba?rpgMobaPasserEffetCreature:rpgResoudreEffetCreatureEnAttente)(d,side==='joueur'?'sorcier':'joueur');
 assert.equal(d[side].or,avant+1); assert.equal(rpgPeutActiverCapacite(d,side,c.id),false);
 assert.match(texteActivation(cardById(id)),/une pièce d’or/);
});

test('la zone de l’Archère contient toute la rangée',()=>{
 assert.deepEqual(casesDeZone({forme:'rangee',camp:'sorcier',ligne:'front'}).map(c=>c.index),[0,1,2,3]);
});
for(const side of ['joueur','sorcier']) test(`Duel ${side} : salve sur toute la rangée choisie, pas sur l’autre`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie();
 const a=poser(d,side,'archere-viking-du-givre',4);
 const victimes=[0,1,2,3].map(i=>poser(d,adv,'chien-du-guet',i));
 const fond=poser(d,adv,'scribe-des-feuillets',4); d.tour=side; pret(a);
 const pv=victimes.map(e=>e.pv), pvFond=fond.pv;
 const zone={forme:'rangee',camp:adv,ligne:'front'};
 assert.ok(rpgActiverCapacite(d,side,a.id,null,{zone}).ok);
 victimes.forEach((e,i)=>assert.equal(e.pv,pv[i]-1)); assert.equal(fond.pv,pvFond);
});
for(const side of ['joueur','sorcier']) test(`Conquête ${side} : salve sur toute la rangée adverse`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie(true);
 const a=poser(d,side,'archere-viking-du-givre',null,'left',0);
 const victimes=[poser(d,adv,'chien-du-guet',null,'left',0),poser(d,adv,'chien-du-guet',null,'left',1),poser(d,adv,'chien-du-guet',null,'right',0)];
 d.tour=side; pret(a); const pv=victimes.map(e=>e.pv);
 const choix=rpgMobaChoixActivation(d,side,a.id).find(c=>c.zone?.forme==='rangee-moba'); assert.ok(choix);
 assert.ok(rpgMobaActiverCapacite(d,side,a.id,choix).ok);
 if(d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d,adv).ok);
 victimes.forEach((e,i)=>assert.equal(e.pv,pv[i]-1)); assert.ok(rpgMobaPlacementCoherent(d));
});
for(const side of ['joueur','sorcier']) test(`Duel ${side} : le Sonneur respecte sa zone d’attaque et atteint le fond de sa colonne`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie();
 const source=poser(d,side,'sonneur-fele',1);
 const devant=poser(d,adv,'chien-du-guet',1), diagonal=poser(d,adv,'chien-du-guet',2), loin=poser(d,adv,'chien-du-guet',3), fond=poser(d,adv,'scribe-des-feuillets',5);
 if (!d.moba) source.emplacement=1; // Le Sonneur a avancé au front.
 d.tour=side; pret(source);
 assert.deepEqual(new Set(rpgCiblesActivationLegales(d,side,source.id)),new Set([devant.id,diagonal.id,fond.id]));
 const avant=JSON.stringify(d);
 assert.equal(rpgActiverCapacite(d,side,source.id,loin.id).ok,false);
 assert.equal(JSON.stringify(d),avant);
 assert.ok(rpgActiverCapacite(d,side,source.id,fond.id).ok);
});
for(const side of ['joueur','sorcier']) test(`Duel ${side} : Sonneur atteint le fond quand le front accessible est vide`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie(); const source=poser(d,side,'sonneur-fele',1);
 const fond=poser(d,adv,'scribe-des-feuillets',5); if (!d.moba) source.emplacement=1; // Le Sonneur a avancé au front.
 source.emplacement=1; d.tour=side; pret(source);
 assert.deepEqual(rpgCiblesActivationLegales(d,side,source.id),[fond.id]); assert.ok(rpgActiverCapacite(d,side,source.id,fond.id).ok);
});
for(const side of ['joueur','sorcier']) test(`Conquête ${side} : le Sonneur reste dans sa colonne physique`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie(true);
 const source=poser(d,side,'sonneur-fele',null,'left',0), devant=poser(d,adv,'chien-du-guet',null,'left',0), diagonal=poser(d,adv,'chien-du-guet',null,'left',1), loin=poser(d,adv,'chien-du-guet',null,'right',0);
 d.tour=side; pret(source);
 assert.deepEqual(new Set(rpgMobaChoixActivation(d,side,source.id).map(c=>c.cibleId)),new Set([devant.id]));
 assert.ok(!rpgMobaChoixActivation(d,side,source.id).some(c=>c.cibleId===diagonal.id || c.cibleId===loin.id));
 const avant=d[adv].or; assert.ok(rpgMobaActiverCapacite(d,side,source.id,{cibleId:devant.id}).ok);
 if(d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d,adv).ok);
 assert.ok(d[adv].main.includes('chien-du-guet')); assert.equal(d[adv].or,avant+1); assert.ok(rpgMobaPlacementCoherent(d));
});

for(const side of ['joueur','sorcier']) test(`PvP ${side} : contrôle de la zone et du Sonneur`,()=>{
 const adv=side==='joueur'?'sorcier':'joueur', d=partie();
 const archere=poser(d,side,'archere-viking-du-givre',4), cible=poser(d,adv,'chien-du-guet',0);
 d.tour=side; pret(archere);
 const faux={forme:'rangee',camp:side,ligne:'front'}, avant=JSON.stringify(d);
 assert.equal(rpgPvpAppliquer(d,side,{type:'activer',capacite:true,entiteId:archere.id,zone:faux}).ok,false);
 assert.equal(JSON.stringify(d),avant);
 const pv=cible.pv, zone={...faux,camp:adv};
 assert.ok(rpgPvpAppliquer(d,side,{type:'activer',capacite:true,entiteId:archere.id,zone}).ok);
 if(d.effetCreatureEnAttente) assert.ok(rpgPvpAppliquer(d,adv,{type:'passer-effet'}).ok);
 assert.equal(d[adv].creatures.find(e=>e.id===cible.id).pv,pv-1);
});

test('une créature protégée au front n’empêche plus le Sonneur de viser le fond',()=>{
 const d=partie(), source=poser(d,'joueur','sonneur-fele',1), devant=poser(d,'sorcier','chien-du-guet',1), fond=poser(d,'sorcier','scribe-des-feuillets',5);
 source.emplacement=1; d.tour='joueur'; pret(source); devant.protectionSorts=true;
 const cibles=rpgCiblesActivationLegales(d,'joueur',source.id); assert.ok(!cibles.includes(devant.id)); assert.ok(cibles.includes(fond.id));
});

test('la zone en attente est inversée dans la vue du second siège PvP',()=>{
 const d=partie(); d.effetCreatureEnAttente={cote:'joueur',zone:{forme:'rangee',camp:'sorcier',ligne:'front'}};
 const vue=rpgPvpVue(d,'sorcier'); assert.equal(vue.effetCreatureEnAttente.zone.camp,'joueur');
 assert.equal(d.effetCreatureEnAttente.zone.camp,'sorcier');
});

for (const moba of [false,true]) test(`${moba ? 'Conquête' : 'Duel'} : l’IA choisit la zone de l’Archère`,()=>{
 const d=partie(moba), a=poser(d,'sorcier','archere-viking-du-givre',4,'left',0);
 const c=poser(d,'joueur','chien-du-guet',0,'left',0); d.tour='sorcier'; pret(a);
 if (!moba) a.atk=0; // Isoler le choix de zone, sans attaque à 2 préférable au tir à 1.
 const choix=moba ? rpgMobaChoisirActivationIA(d,'sorcier') : choisirActivationIA(d,'sorcier');
 assert.ok(choix, 'une cible dans la zone doit intéresser l’IA');
 assert.equal(moba ? choix.sourceId : choix.entiteId,a.id);
 const zone=moba ? choix.choix.zone : choix.zone; assert.ok(zone);
 assert.ok(moba ? rpgMobaActiverCapacite(d,'sorcier',a.id,choix.choix).ok : rpgActiverCapacite(d,'sorcier',a.id,null,{zone}).ok);
 assert.equal(c.pv,1);
});
for (const moba of [false,true]) test(`${moba ? 'Conquête' : 'Duel'} : l’IA sait utiliser le Sonneur`,()=>{
 const d=partie(moba), a=poser(d,'sorcier','sonneur-fele',4,'left',0);
 const cible=poser(d,'joueur','chien-du-guet',0,'left',0); cible.atk=9; d.tour='sorcier'; pret(a);
 const choix=moba ? rpgMobaChoisirActivationIA(d,'sorcier') : choisirActivationIA(d,'sorcier');
 assert.ok(choix); assert.equal(moba ? choix.choix.cibleId : choix.cibleId,cible.id);
});

test('Conquête : le flash conserve la zone choisie jusqu’à la résolution',()=>{
 const d=partie(true), a=poser(d,'joueur','archere-viking-du-givre',null,'left',0);
 const c=poser(d,'sorcier','chien-du-guet',null,'right',0); d.tour='joueur'; pret(a);
 const choix=rpgMobaChoixActivation(d,'joueur',a.id)[0];
 assert.ok(rpgMobaActiverCapacite(d,'joueur',a.id,choix,{differerResolution:true}).activationDifferee);
 assert.equal(c.pv,2); assert.ok(rpgMobaReprendreActivationApresFlash(d).ok);
 if(d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d,'sorcier').ok);
 assert.equal(c.pv,1);
});

test('Conquête : le Sonneur ne renvoie pas une cible hors de sa colonne physique',()=>{
 const d=partie(true), a=poser(d,'joueur','sonneur-fele',null,'left',1), c=poser(d,'sorcier','chien-du-guet',null,'center',0);
 d.tour='joueur'; pret(a); assert.equal(a.emplacement,1); assert.equal(c.emplacement,2);
 assert.ok(!rpgMobaChoixActivation(d,'joueur',a.id).some(x=>x.cibleId===c.id));
 assert.equal(rpgMobaActiverCapacite(d,'joueur',a.id,{cibleId:c.id}).ok, false);
 assert.ok(d.sorcier.creatures.some(e=>e.id===c.id)); assert.ok(!d.sorcier.main.includes('chien-du-guet')); assert.ok(rpgMobaPlacementCoherent(d));
});
