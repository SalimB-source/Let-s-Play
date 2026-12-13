import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgAttaquerCreature, rpgLancerAttaque } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, scoreFrappeIndividuelle } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, side, ciblee = false) {
  const moba = mode === 'Conquête';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: !moba, pvp: mode === 'PvP', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { main: [], or: 100, manaChoixEnAttente: null });
  const poser = camp => {
    d.tour = camp; d[camp].main = ['chien-du-guet'];
    const r = moba ? rpgMobaJouerCreature(d, camp, 'chien-du-guet', 'left', 0) : rpgJouerCreature(d, camp, 'chien-du-guet', null, { emplacement: 0 });
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  const a = poser(side), c = poser(autre(side)); d.tour = side;
  Object.assign(a, { distance: true, coupRapide: ciblee, atk: 3, pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false });
  Object.assign(c, { atk: 4, pv: 8, pvMax: 8, def: 8, distance: false, coupRapide: false });
  rpgReglerHasard(d, () => .99);
  return { d, a, c, jouer({ rater = false } = {}) {
    const annonce = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, c.id)
      : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id })
        : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, c.id);
    assert.ok(annonce.ok, JSON.stringify(annonce));
    if (rater) { Object.assign(a, { esquiveChance: 0, esquiveBaseIncluse: true }); rpgReglerHasard(d, () => 0); }
    const r = moba ? rpgMobaResoudreAttaqueIndividuelle(d, side)
      : mode === 'PvP' ? rpgPvpAppliquer(d, autre(side), { type: 'bloquer', blocages: {} })
        : rpgResoudreAttaqueIndividuelleClassique(d, side);
    assert.ok(r.ok, JSON.stringify(r)); return r;
  } };
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) for (const ciblee of [false, true]) {
  const titre = `${mode} ${side}, tir ${ciblee ? 'ciblé' : 'ordinaire'}`;
  test(`${titre} : la mêlée survit puis riposte, sans consommer son action`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee);
    const actionAvant = { ready: c.ready, attaquee: c.attaquee };
    const res = jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 6);
    assert.deepEqual({ ready: c.ready, attaquee: c.attaquee }, actionAvant);
    if (mode !== 'PvP') assert.deepEqual(res.resume.blessures.map(b => b.entiteId), [c.id, a.id], 'tir puis retour');
  });
  test(`${titre} : pas de riposte posthume de la mêlée`, () => {
    const { d, a, c, jouer } = scene(mode, side, ciblee); c.pv = 3;
    jouer(); assert.equal(d[autre(side)].creatures.some(e => e.id === c.id), false); assert.equal(a.pv, 10);
  });
  test(`${titre} : le retour peut tuer le tireur après que son tir a porté`, () => {
    const { d, a, c, jouer } = scene(mode, side, ciblee); a.pv = 4;
    jouer(); assert.equal(c.pv, 5); assert.equal(d[side].creatures.some(e => e.id === a.id), false);
  });
  for (const etat of ['gelToursRestants', 'etourdissementToursRestants']) test(`${titre} : cible neutralisée (${etat}), aucun retour`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee); c[etat] = 1;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
  });
  test(`${titre} : Infiltration conserve sa frappe sans riposte, Clairvoyance lève cette exception`, () => {
    for (const clairvoyance of [false, true]) {
      const { a, c, jouer } = scene(mode, side, ciblee); a.infiltration = true; c.clairvoyance = clairvoyance;
      jouer(); assert.equal(a.pv, clairvoyance ? 6 : 10);
    }
  });
  test(`${titre} : la mêlée répond même si le tir rate`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee);
    jouer({ rater: true }); assert.equal(c.pv, 8); assert.equal(a.pv, 6);
  });
  test(`${titre} : Contre-attaque garde une seule riposte, même mortelle`, () => {
    for (const pv of [3, 8]) {
      const { a, c, jouer } = scene(mode, side, ciblee); c.pv = pv; c.contreAttaque = true;
      jouer(); assert.equal(a.pv, 6);
    }
  });
  test(`${titre} : un tir esquivé permet le retour de la mêlée survivante`, () => {
    const { a, c, jouer } = scene(mode, side, ciblee); c.esquive = true; c.esquiveChance = 1;
    jouer(); assert.equal(c.pv, 8); assert.equal(a.pv, 6);
  });
}

test('une Attaque ciblée sans À distance ne gagne pas cette nouvelle riposte', () => {
  const { a, c, jouer } = scene('Duel', 'joueur', true); a.distance = false;
  jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
});
test('les échanges mêlée / mêlée et tireur / tireur restent simultanés', () => {
  for (const distance of [false, true]) {
    const { d, a, c, jouer } = scene('Duel', 'joueur'); a.distance = distance; c.distance = distance; a.pv = 4; c.pv = 3;
    jouer(); assert.equal(d.joueur.creatures.length, 0); assert.equal(d.sorcier.creatures.length, 0);
  }
});
test('les raccourcis historiques appliquent aussi le retour après survie', () => {
  for (const collectif of [false, true]) for (const pv of [3, 8]) {
    const { d, a, c } = scene('Duel', 'joueur', collectif); c.pv = pv;
    const r = collectif ? rpgLancerAttaque(d, 'joueur', [a.id], null, null, null, { [a.id]: c.id }) : rpgAttaquerCreature(d, 'joueur', a.id, c.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(a.pv, pv === 3 ? 10 : 6);
  }
});
test('le score IA tient compte du retour d’une mêlée survivante, pas d’une cible tuée', () => {
  const { d, a, c } = scene('Duel', 'joueur'); a.pv = 4;
  const danger = scoreFrappeIndividuelle(d, 'joueur', a, c);
  a.pv = 10;
  assert.ok(danger < scoreFrappeIndividuelle(d, 'joueur', a, c));
});

for (const mode of ['Duel', 'PvP', 'Conquête']) {
  test(`${mode} : la lumière absorbe le tir mais la mêlée survivante répond`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); c.bouclierLumiere = true;
    jouer(); assert.equal(c.pv, 8); assert.equal(a.pv, 6); assert.equal(c.bouclierLumiere, false);
  });
  test(`${mode} : la riposte peut être esquivée par le tireur`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); a.esquiveChance = 1; a.esquiveBaseIncluse = true;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10);
  });
  test(`${mode} : un bouclier de lumière du tireur absorbe le retour`, () => {
    const { a, c, jouer } = scene(mode, 'joueur'); a.bouclierLumiere = true;
    jouer(); assert.equal(c.pv, 5); assert.equal(a.pv, 10); assert.equal(a.bouclierLumiere, false);
  });
  if (mode !== 'Conquête') test(`${mode} : Vol de vie s’applique au coup de retour`, () => {
    const { d, a, c, jouer } = scene(mode, 'joueur'); c.volDeVie = true;
    d.sorcier.pv = 10;
    jouer(); assert.equal(a.pv, 6); assert.equal(d.sorcier.pv, 12);
  });
}

test('la riposte différée conserve Fauchage et ses blessures secondaires', () => {
  const { d, a, c, jouer } = scene('Duel', 'joueur'); c.fauchage = true;
  d.joueur.invocationNormaleJouee = false; d.joueur.main = ['chien-du-guet'];
  const r = rpgJouerCreature(d, 'joueur', 'chien-du-guet', null, { emplacement: 1 }); assert.ok(r.ok);
  r.entite.pv = 10;
  const result = jouer();
  assert.equal(a.pv, 6); assert.equal(r.entite.pv, 8);
  assert.ok(result.resume.blessures.some(b => b.entiteId === r.entite.id && b.montant === 2));
});
