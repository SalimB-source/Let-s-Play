import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgLancerAttaque, rpgAttaquerCreature } from '../src/games/rpgDuel.js';
import { resultatBlocage } from '../src/games/rpgAI.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';
function duel() { const d=rpgNouveauDuel({joueurDeck:[],sorcierDeck:[],rng:()=>0.9}); for (const cote of ['joueur','sorcier']) d[cote].mana=Object.fromEntries(RPG_ELEMENTS.map(e=>[e,40])); return d; }
function pose(d,c,id, cible=null, opts={}) { d[c].main.push(id); const r=rpgJouerCreature(d,c,id,cible,opts); assert.equal(r.ok,true,`${id}: ${r.raison}`); return r.entite; }
test('un bloqueur éliminé par la capacité ne riposte pas et bloque toujours la créature',()=>{
 const d=duel(), a=pose(d,'joueur','vampire-des-braises'), b=pose(d,'sorcier','fennec-des-decombres'); const pv=d.sorcier.pv;
 a.ready=true; // Attaque au tour suivant, pas de Rapidité.
 const simulation=resultatBlocage(a,b); assert.equal(simulation.attaquantMeurt,false);
 const r=rpgLancerAttaque(d,'joueur',[a.id],{[a.id]:[b.id]}); assert.equal(r.ok,true); assert.equal(a.pv,2); assert.ok(!d.sorcier.creatures.includes(b)); assert.equal(d.sorcier.pv,pv);
});
test('plusieurs bloqueurs sont chacun frappés et le Bouclier adverse protège',()=>{
 const d=duel(), a=pose(d,'joueur','vampire-des-braises'), b=pose(d,'sorcier','dune-marchante'), c=pose(d,'sorcier','dune-marchante'); c.bouclier=1;
 a.ready=true;
 assert.equal(rpgLancerAttaque(d,'joueur',[a.id],{[a.id]:[b.id,c.id]}).ok,true); assert.equal(c.bouclier,0); assert.ok(b.pv<=3);
});
test('le duel ciblé ne déclenche pas l’effet réservé au blocage',()=>{
 const d=duel(), a=pose(d,'joueur','vampire-des-braises'), b=pose(d,'sorcier','dune-marchante');
 a.ready=true;
 assert.ok(rpgAttaquerCreature(d,'joueur',a.id,b.id).ok); assert.equal(b.pv,2);
});
