import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import {rpgMulligan,rpgDemarrerManaEssai,rpgFinDeTour} from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaDeclarerAttaque, rpgMobaDeclarerBlocages } from '../src/games/rpgMobaLocal.js';

function partie(side, cibleRapide = false){
 const deck=Array(30).fill('ashigaru-des-braises'); const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck,rng:()=>.5});
 assert.ok(rpgMulligan(d,'joueur',[]).ok&&rpgMulligan(d,'sorcier',[]).ok&&rpgDemarrerManaEssai(d).ok);
 const defender=side==='joueur'?'sorcier':'joueur';
 if(side==='joueur')rpgFinDeTour(d);
 d[defender].main=['vampire-des-braises','vampire-des-braises'];d[defender].mana.braise=20;
 const b=rpgMobaJouerCreature(d,defender,'vampire-des-braises','left',0).entite;
 const horsVoie=rpgMobaJouerCreature(d,defender,'vampire-des-braises','right',0).entite;
 assert.ok(b&&horsVoie);rpgFinDeTour(d);
 const attaquant = cibleRapide ? 'sorcier-du-ressac-noir' : 'ronin-du-soleil-rouge';
 d[side].main=[attaquant];Object.assign(d[side].mana,{braise:20,eau:20,tenebres:20});
 const a=rpgMobaJouerCreature(d,side,attaquant,'left',0).entite;assert.ok(a);a.ready=true;
 assert.ok(rpgMobaDeclarerAttaque(d,side,[a.id],cibleRapide ? {[a.id]:b.id} : {}).ok);return {d,a,b,horsVoie,defender};
}
for(const side of ['joueur','sorcier']){
 test(`déclaration illégale ne modifie rien (${side})`,()=>{
  const {d,a,b,horsVoie,defender}=partie(side);
  for(const blocks of [{[a.id]:[horsVoie.id]},{[a.id]:[b.id,b.id]}]){
   const before=JSON.stringify(d);assert.equal(rpgMobaDeclarerBlocages(d,defender,blocks).ok,false);assert.equal(JSON.stringify(d),before);
  }
  b.gelToursRestants=1;const before=JSON.stringify(d);
  assert.equal(rpgMobaDeclarerBlocages(d,defender,{[a.id]:[b.id]}).ok,false);assert.equal(JSON.stringify(d),before);
 });
}
