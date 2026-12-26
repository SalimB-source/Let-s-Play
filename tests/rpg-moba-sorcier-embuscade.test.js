import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuelAvance as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import {rpgDemarrerManaEssai,rpgFinDeTour,rpgMulligan} from '../src/games/rpgDuel.js';
import { rpgMobaPeutEmbuscade } from '../src/games/rpgMobaLocal.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';
const id='sorcier-du-ressac-noir';
function annonce(side, avecAllie = false){
 const deck=Array(30).fill('ashigaru-des-braises'),d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck,rng:()=>.5});
 assert.ok(rpgMulligan(d,'joueur',[]).ok&&rpgMulligan(d,'sorcier',[]).ok&&rpgDemarrerManaEssai(d).ok);
 if(side==='sorcier')rpgFinDeTour(d);
 const defender=side==='joueur'?'sorcier':'joueur';
 d[side].mana.braise=20;
 if (avecAllie) { d[side].main=['ashigaru-des-braises']; assert.ok(rpgMobaJouerCreature(d,side,'ashigaru-des-braises','right',0).entite); }
 d[side].main=['ronin-du-soleil-rouge'];
 d[defender].main=[id];Object.assign(d[defender].mana,{eau:10,tenebres:10});
 assert.ok(rpgMobaJouerCreature(d,side,'ronin-du-soleil-rouge','left',0,{ouvrirReponse:true}).creatureEnAttente);
 return {d,defender};
}
for(const side of ['joueur','sorcier']) {
 test(`${side} : case invalide refuse le Sorcier sans changer la réserve`,()=>{
  const {d,defender}=annonce(side);const before=JSON.stringify(d);
  assert.equal(rpgMobaJouerCreature(d,defender,id,'left',8,{ouvrirReponse:true}).ok,false);assert.equal(JSON.stringify(d),before);
 });
}

test('le Sorcier ne peut pas répondre à un Site annoncé',()=>{
 const deck=Array(30).fill('ashigaru-des-braises');const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck,rng:()=>.5});
 assert.ok(rpgMulligan(d,'joueur',[]).ok&&rpgMulligan(d,'sorcier',[]).ok&&rpgDemarrerManaEssai(d).ok);
 d.joueur.main=['source-de-bimini'];Object.assign(d.joueur.mana,{eau:20,sable:20});
 d.sorcier.main=[id];Object.assign(d.sorcier.mana,{eau:20,tenebres:20});
 assert.ok(rpgMobaJouerCreature(d,'joueur','source-de-bimini','left',0,{ouvrirReponse:true}).creatureEnAttente);
 const avant=JSON.stringify(d);assert.equal(rpgMobaPeutEmbuscade(d,'sorcier',id),false);
 assert.equal(rpgMobaJouerCreature(d,'sorcier',id,'left',0,{ouvrirReponse:true}).ok,false);assert.equal(JSON.stringify(d),avant);
});

test('le Sorcier se joue normalement pendant son tour',()=>{
 const deck=Array(30).fill('ashigaru-des-braises');const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck,rng:()=>.5});
 assert.ok(rpgMulligan(d,'joueur',[]).ok&&rpgMulligan(d,'sorcier',[]).ok&&rpgDemarrerManaEssai(d).ok);
 d.joueur.main=[id];Object.assign(d.joueur.mana,{eau:20,tenebres:20});
 assert.equal(rpgMobaJouerCreature(d,'joueur',id,'left',0).entite?.carteId,id);
});
