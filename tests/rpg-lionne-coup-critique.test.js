import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgLancerAttaque, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

const id = 'lionne-du-midi-ardent';
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 });
  for (const side of ['joueur', 'sorcier']) d[side].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 30]));
  return d;
}
function poser(d, side, carte, cible = null, options = {}) {
  const tour = d.tour; d.tour = side; d[side].main.push(carte);
  const r = rpgJouerCreature(d, side, carte, cible, options); d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function lionne(d, side = 'joueur', cible = null) {
  const offrande = poser(d, side, 'chien-du-guet');
  d[side].invocationNormaleJouee = false; // offrande du tour précédent
  return poser(d, side, id, cible, { sacrificeId: offrande.id });
}
test('Lionne : fiche, pastille et équipement conservent le critique', () => {
  const c = cardById(id); assert.deepEqual(c.coupCritique, { chance: 0.08, fois: 2 });
  assert.ok(pastillesPourCarte(c).some(p => p.cle === 'coupCritique'));
  assert.match(c.text, /Coup critique.*8 %.*doubler/);
  assert.equal(c.rapidite, true);
  const d = duel(); const cible = poser(d, 'sorcier', 'chien-du-guet'); cible.pv = cible.def = cible.pvMax = 20;
  rpgReglerHasard(d, () => 0); const a = lionne(d, 'joueur', cible.id);
  assert.deepEqual(a.coupCritique, c.coupCritique); assert.equal(cible.pv, 20, 'plus de dégâts à l’arrivée');
  d.joueur.main.push('lance-de-la-lune-givree'); assert.ok(rpgJouerArme(d, 'joueur', 'lance-de-la-lune-givree', a.id).ok);
  assert.deepEqual(a.coupCritique, c.coupCritique, 'la Lance ne change pas le critique imprimé');
  d.joueur.main.push('cuirasse-de-sel'); assert.ok(rpgJouerArme(d, 'joueur', 'cuirasse-de-sel', a.id).ok);
  assert.deepEqual(a.coupCritique, { chance: 0.08, fois: 2 });
});
for (const [jet, multiple] of [[0.079, 2], [0.08, 1]]) test(`Lionne : attaque directe classique au seuil ${jet}`, () => {
  const d = duel(); const a = lionne(d); a.ready = true; a.malInvocation = false;
  const pv = d.sorcier.pv; rpgReglerHasard(d, () => jet);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id).ok);
  const r = rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.ok(r.ok); assert.equal(d.sorcier.pv, pv - 4 * multiple);
  assert.equal(r.resume.critiques.length, multiple === 2 ? 1 : 0);
});
test('Lionne : critique au blocage en combat collectif', () => {
  const d = duel(); const b = lionne(d, 'sorcier'); const a = poser(d, 'joueur', 'chien-du-guet');
  a.ready = true; a.malInvocation = false; a.pv = a.pvMax = a.def = 20;
  rpgReglerHasard(d, () => 0.05);
  const r = rpgLancerAttaque(d, 'joueur', [a.id], { [a.id]: b.id });
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(a.pv, 12);
  assert.ok(r.resume.critiques.some(c => c.entiteId === b.id && c.fois === 2));
});

test('Lionne : critique dans un échange individuel contre une créature', () => {
  const d = duel(); const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.pv = cible.def = cible.pvMax = 20;
  const a = lionne(d, 'joueur', cible.id); a.ready = true; a.malInvocation = false;
  rpgReglerHasard(d, () => 0.05);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, cible.id).ok);
  const r = rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.ok(r.ok); assert.equal(cible.pv, 12); // 4 d’attaque doublés
  assert.ok(r.resume.critiques.some(c => c.entiteId === a.id && c.fois === 2));
});
