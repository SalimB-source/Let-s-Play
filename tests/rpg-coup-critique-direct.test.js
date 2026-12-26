import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { rpgReglerHasard, rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { mobaVoie } from '../src/games/rpgMoba.js';
import { rpgMobaCombatFeedback } from '../src/games/rpgMobaCombatFeedback.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

function classique(side, carte = 'kagutsuchi-flamme-originelle') {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 });
  for (const camp of ['joueur', 'sorcier']) d[camp].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
  d.tour = side;
  if (carte === 'kagutsuchi-flamme-originelle') {
    const fiche = cardById(carte);
    const a = { id: 'kagutsuchi', carteId: carte, name: fiche.name, atk: fiche.atk, def: fiche.def, pv: fiche.def, pvMax: fiche.def,
      ready: true, attaquee: false, coupRapide: fiche.coupRapide, coupCritique: { ...fiche.coupCritique } };
    d[side].creatures.push(a);
    return { d, a };
  }
  d[side].main.push(carte);
  const resultat = rpgJouerCreature(d, side, carte);
  assert.ok(resultat.ok, JSON.stringify(resultat));
  const a = resultat.entite; a.ready = true; a.malInvocation = false;
  return { d, a };
}
for (const side of ['joueur', 'sorcier']) {
  const enemy = side === 'joueur' ? 'sorcier' : 'joueur';
  for (const [rng, fois] of [[0.079, 4], [0.08, 1]]) {
    test(`${side} : critique imprimé sur une attaque directe classique (tirage ${rng})`, () => {
      const { d, a } = classique(side); rpgReglerHasard(d, () => rng);
      const pv = d[enemy].pv;
      assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, null).ok);
      const result = rpgResoudreAttaqueIndividuelleClassique(d, side);
      assert.ok(result.ok); assert.equal(d[enemy].pv, pv - a.atk * fois);
      assert.equal(result.resume.critiques.length, fois === 1 ? 0 : 1);
      if (fois > 1) assert.deepEqual(result.resume.critiques[0], { entiteId: a.id, carteId: a.carteId, fois });
    });
  }
  test(`${side} : PvP résout le critique après la fenêtre de réponse`, () => {
    const { d, a } = classique(side); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true }; rpgReglerHasard(d, () => 0.05);
    const pv = d[enemy].pv;
    assert.ok(rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: null }).ok);
    assert.equal(d[enemy].pv, pv);
    const result = rpgPvpAppliquer(d, enemy, { type: 'bloquer', blocages: {} });
    assert.ok(result.ok, JSON.stringify(result)); assert.equal(d[enemy].pv, pv - a.atk * 4);
    assert.ok(d.log.some(line => /Coup critique.*4 fois/.test(line)));
  });
  for (const [rng, multiplicateur] of [[0.08, 1]]) {
    test(`${side} : la Lance peut critiquer directement une voie MOBA (tirage ${rng})`, () => {
      const deck = Array(30).fill('ashigaru-des-braises');
      const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
      assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
      if (d.tour !== side) rpgFinDeTour(d);
      d[side].mana.neige = 20; d[side].mana.tenebres = 20;
      d[side].main = ['ashigaru-des-braises', 'lance-de-la-lune-givree'];
      const a = rpgMobaJouerCreature(d, side, 'ashigaru-des-braises', 'left', 0).entite;
      assert.ok(a); assert.ok(rpgMobaJouerArme(d, side, 'lance-de-la-lune-givree', a.id).ok);
      a.ready = true; a.malInvocation = false; rpgReglerHasard(d, () => rng);
      const pv = mobaVoie(d.moba, 'left').hp[enemy];
      assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, null, 'left').ok);
      const r = rpgMobaResoudreAttaqueIndividuelle(d, side);
      assert.ok(r.ok, JSON.stringify(r)); assert.equal(mobaVoie(d.moba, 'left').hp[enemy], pv - 2 * multiplicateur);
      assert.equal(r.resume.critiques.length, multiplicateur === 1 ? 0 : 1);
      if (multiplicateur > 1) assert.match(rpgMobaCombatFeedback(r.resume, [a], 1).annonce, /coup critique ×2/);
    });
  }
}

test('le brouillard empêche une frappe directe et son jet critique', () => {
  const { d, a } = classique('joueur'); d.brouillardCombat = true;
  let jets = 0; rpgReglerHasard(d, () => { jets++; return 0; });
  const pv = d.sorcier.pv;
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id).ok);
  const r = rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.equal(d.sorcier.pv, pv); assert.equal(jets, 0); assert.deepEqual(r.resume.critiques, []);
});
