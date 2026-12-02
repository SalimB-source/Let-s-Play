import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgSonsResolutionCombat, rpgSonsAttaquesRateesAnimations } from '../src/games/rpgAttackAudio.js';
import { RPG_ARROW_MISS_SFX } from '../src/games/rpgAudio.js';

const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side, ciblee) {
  const moba = mode === 'conquete', deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const camp of ['joueur', 'sorcier']) { d[camp].or = 50; d[camp].manaChoixEnAttente = false; }
  const poser = camp => {
    d.tour = camp; d[camp].main = ['chien-du-guet'];
    const r = moba ? rpgMobaJouerCreature(d, camp, 'chien-du-guet', 'left', 0) : rpgJouerCreature(d, camp, 'chien-du-guet');
    assert.ok(r.ok, JSON.stringify(r)); Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, atk: 2, pv: 10, def: 10, pvMax: 10 }); return r.entite;
  };
  const a = poser(side), c = poser(autre(side)); a.distance = true; a.coupRapide = ciblee; d.tour = side;
  return { d, a, c, declare: () => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, c.id, 'left') : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id }) : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, c.id),
    resout: () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, side) : mode === 'pvp' ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side) };
}

for (const mode of ['classique', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) for (const ciblee of [false, true]) {
  test(`${mode} ${side} : whoosh unique pour une attaque ${ciblee ? 'ciblée' : 'à distance'} ratée`, () => {
    const { d, a, declare, resout } = partie(mode, side, ciblee);
    rpgReglerHasard(d, () => 0); assert.ok(declare().ok);
    const deja = new Set((d.combatAnimations ?? []).map(e => e.id));
    const r = resout(); assert.ok(r.ok, JSON.stringify(r));
    if (mode === 'pvp') {
      for (const spectateur of ['joueur', 'sorcier']) {
        const animations = rpgPvpVue(d, spectateur).combatAnimations;
        assert.deepEqual(rpgSonsAttaquesRateesAnimations(animations, deja).map(s => s.nom), [RPG_ARROW_MISS_SFX]);
        assert.deepEqual(rpgSonsAttaquesRateesAnimations(animations, new Set(animations.map(e => e.id))), []);
      }
    } else {
      assert.equal(r.resume.attaquesRatees[0].attaquantId, a.id);
      assert.deepEqual(rpgSonsResolutionCombat(r.resume).map(s => s.nom), [RPG_ARROW_MISS_SFX]);
    }
  });
}

test('tir annulé ou réussi : aucun whoosh de raté ; un raté ciblé ne se répète pas', () => {
  assert.deepEqual(rpgSonsResolutionCombat({ coupsRapides: [{ attaquantId:'a', annule:true, rate:true }], attaquesRatees: [] }), []);
  assert.ok(!rpgSonsResolutionCombat({ coupsRapides: [{ attaquantId:'a' }] }).some(s => s.nom === RPG_ARROW_MISS_SFX));
  assert.deepEqual(rpgSonsResolutionCombat({ coupsRapides: [{ attaquantId:'a', rate:true }], attaquesRatees: [{ attaquantId:'a', ciblee:true }] }).map(s => s.nom), [RPG_ARROW_MISS_SFX]);
  assert.deepEqual(rpgSonsAttaquesRateesAnimations([{id:1, type:'choc-creatures'}], new Set()), []);
});

test('plusieurs ratés produisent chacun un souffle et préservent les autres chocs', () => {
  const sons = rpgSonsResolutionCombat({
    coupsRapides: [{ attaquantId: 'a', rate: true }, { attaquantId: 'b', rate: true }],
    attaquesRatees: [{ attaquantId: 'a', ciblee: true }, { attaquantId: 'c', ciblee: false }],
    paires: [['tireur', 'cible'], ['combattant', 'bloqueur']],
  });
  assert.deepEqual(sons.map(s => s.nom), [RPG_ARROW_MISS_SFX, RPG_ARROW_MISS_SFX, RPG_ARROW_MISS_SFX, 'player_attack_hit']);
  assert.ok(sons[1].delai > sons[0].delai && sons[2].delai > sons[1].delai);
  assert.deepEqual(rpgSonsResolutionCombat({ attaquesRatees: [{ attaquantId: 'a', ciblee: true }] }).map(s => s.nom), [RPG_ARROW_MISS_SFX]);
  assert.deepEqual(rpgSonsResolutionCombat({ coupsRapides: [{ attaquantId: 'a', annule: true, rate: true }], attaquesRatees: [{ attaquantId: 'a', ciblee: true }] }), []);
});

for (const mode of ['classique', 'pvp', 'conquete']) for (const cas of ['touche', 'annule']) {
  test(`${mode} : pas de whoosh de raté quand l'attaque ${cas}`, () => {
    const t = partie(mode, 'joueur', true);
    rpgReglerHasard(t.d, () => cas === 'touche' ? .99 : 0);
    assert.ok(t.declare().ok);
    if (cas === 'annule') t.c.infiltration = true;
    const deja = new Set((t.d.combatAnimations ?? []).map(e => e.id));
    const r = t.resout(); assert.ok(r.ok, JSON.stringify(r));
    if (mode === 'pvp') assert.deepEqual(rpgSonsAttaquesRateesAnimations(rpgPvpVue(t.d, 'joueur').combatAnimations, deja), []);
    else assert.ok(!rpgSonsResolutionCombat(r.resume).some(s => s.nom === RPG_ARROW_MISS_SFX));
  });
}
