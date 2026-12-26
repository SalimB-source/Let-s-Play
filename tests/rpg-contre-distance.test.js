import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreature, rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function classique(pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'joueur', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) { d[cote].main = []; d[cote].manaChoixEnAttente = null; }
  const poser = (cote, id, emplacement) => {
    d.tour = cote; d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
    const r = rpgJouerCreature(d, cote, id, null, { emplacement }); assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  const a = poser('joueur', 'sonneur-fele', 0), c = poser('sorcier', 'chien-du-guet', 0);
  d.tour = 'joueur'; Object.assign(a, { ready: true, malInvocation: false, atk: 1, pv: 10 });
  Object.assign(c, { contreAttaque: true, atk: 2, pv: 8 }); rpgReglerHasard(d, () => .99);
  return { d, a, c, jouer() {
    if (pvp) { assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id }).ok); return rpgPvpAppliquer(d, 'sorcier', { type: 'bloquer', blocages: {} }); }
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok); return rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  } };
}
function conquete() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .99 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = ['ashigaru-des-braises']; const a = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); d.sorcier.main = ['ashigaru-des-braises']; const c = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); Object.assign(a, { ready: true, malInvocation: false, atk: 1, pv: 10, distance: true, coupRapide: false });
  Object.assign(c, { carteId: 'chien-du-guet', contreAttaque: true, atk: 2, pv: 8, distance: false }); rpgReglerHasard(d, () => .99);
  return { d, a, c, jouer() { assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok); return rpgMobaResoudreAttaqueIndividuelle(d, 'joueur'); } };
}

for (const [mode, fabrique] of [['duel', () => classique()], ['PvP', () => classique(true)], ['Conquête', conquete]]) {
  for (const cibleDistance of [false, true]) test(`${mode} : Contre-attaque répond une fois au tir, cible ${cibleDistance ? 'à distance' : 'de mêlée'}`, () => {
    const { d, a, c, jouer } = fabrique(); c.distance = cibleDistance;
    assert.ok(jouer().ok); assert.equal(a.pv, 8); assert.equal(c.pv, 7);
    assert.equal(d.combatAnimations.filter(e => e.type === 'contre-attaque').length, 1);
  });
  test(`${mode} : Contre-attaque survit au coup fatal`, () => {
    const { d, a, c, jouer } = fabrique(); c.pv = 1;
    assert.ok(jouer().ok); assert.equal(a.pv, 8); assert.equal(d.sorcier.creatures.some(e => e.id === c.id), false);
    assert.equal(d.combatAnimations.filter(e => e.type === 'contre-attaque').length, 1);
  });
}

test('une esquive riposte une seule fois, mais pas un tir raté', () => {
  const esquive = classique(); esquive.c.esquive = true; esquive.c.esquiveChance = 1;
  assert.ok(esquive.jouer().ok); assert.equal(esquive.a.pv, 8); assert.equal(esquive.c.pv, 8);
  assert.equal(esquive.d.combatAnimations.filter(e => e.type === 'contre-attaque').length, 1);
  const rate = classique(); rpgReglerHasard(rate.d, () => 0);
  assert.ok(rate.jouer().ok); assert.equal(rate.a.pv, 10);
  assert.equal((rate.d.combatAnimations ?? []).filter(e => e.type === 'contre-attaque').length, 0);
});

test('une protection intercepte le tir avant la Contre-attaque', () => {
  const { d, a, c, jouer } = classique(); c.bouclierLumiere = true;
  assert.ok(jouer().ok); assert.equal(c.bouclierLumiere, false); assert.equal(a.pv, 10);
  assert.equal((d.combatAnimations ?? []).filter(e => e.type === 'contre-attaque').length, 0);
});

test('Conquête : une esquive déclenche une seule riposte', () => {
  const { d, a, c, jouer } = conquete(); c.esquive = true; c.esquiveChance = 1;
  assert.ok(jouer().ok); assert.equal(a.pv, 8); assert.equal(c.pv, 8);
  assert.equal(d.combatAnimations.filter(e => e.type === 'contre-attaque').length, 1);
});
