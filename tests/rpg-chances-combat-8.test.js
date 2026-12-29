import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgReglerHasard, rpgBlesserCreature, rpgDefendre, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

function partie(moba) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  d.numeroTour = 8; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const side of ['joueur', 'sorcier']) { d[side].or = 50; d[side].main = []; d[side].manaChoixEnAttente = false; }
  return d;
}
function poser(d, cote, id) {
  d.tour = cote; d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); r.entite.malInvocation = false; r.entite.ready = true;
  return r.entite;
}
function armer(d, creature, id) {
  d.tour = 'joueur'; d.joueur.main.push(id);
  const r = d.moba ? rpgMobaJouerArme(d, 'joueur', id, creature.id) : rpgJouerArme(d, 'joueur', id, creature.id);
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`);
}
function attaquer(d, attaquant, cible) {
  d.tour = 'joueur';
  const declaration = d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', attaquant.id, cible.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', attaquant.id, cible.id);
  assert.ok(declaration.ok, JSON.stringify(declaration));
  const result = d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, 'joueur') : rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result)); return result;
}

for (const moba of [false, true]) {
  const mode = moba ? 'Conquête' : 'Duel';
  for (const [jet, attendu] of [[.079, true], [.08, false]]) {
    test(`${mode} critique imprimé : seuil ${jet}`, () => {
      const d = partie(moba), cible = poser(d, 'sorcier', 'dune-marchante'), a = poser(d, 'joueur', 'eirik-du-premier-serment');
      cible.pv = cible.pvMax = cible.def = 50; cible.atk = 0;
      rpgReglerHasard(d, () => jet);
      const r = attaquer(d, a, cible);
      assert.equal(r.resume.critiques.some(c => c.entiteId === a.id), attendu);
    });
  }
  test(`${mode} critique garanti sur blessure malgré un jet défavorable`, () => {
    const d = partie(moba), cible = poser(d, 'sorcier', 'dune-marchante'), a = poser(d, 'joueur', 'eirik-du-premier-serment');
    cible.pv = 49; cible.pvMax = cible.def = 50; cible.atk = 0;
    rpgReglerHasard(d, () => .99);
    assert.ok(attaquer(d, a, cible).resume.critiques.some(c => c.entiteId === a.id && c.garanti));
  });
  test(`${mode} arme critique : les deux sources s'ajoutent et restent au multiplicateur maximal`, () => {
    const d = partie(moba), cible = poser(d, 'sorcier', 'dune-marchante'), a = poser(d, 'joueur', 'eirik-du-premier-serment');
    a.pv = a.pvMax = a.def = 10; armer(d, a, 'sabre-maudit'); assert.equal(a.coupCritique.chance, .16);
    cible.pv = cible.pvMax = cible.def = 50; cible.atk = 0; rpgReglerHasard(d, () => .15);
    assert.ok(attaquer(d, a, cible).resume.critiques.some(c => c.entiteId === a.id));
  });
  for (const [jet, attendu] of [[.159, true], [.16, false]]) test(`${mode} esquive cumulée au seuil ${jet}`, () => {
    const d = partie(moba), c = poser(d, 'joueur', 'onna-musha-des-cendres');
    armer(d, c, 'cuirasse-de-sel'); assert.equal(c.esquiveChance, .16);
    rpgReglerHasard(d, () => jet);
    assert.equal(rpgBlesserCreature(d, 'joueur', c.id, 1, 'braise', null, 'capacite').esquive, attendu);
  });
}

for (const moba of [false, true]) for (const [jet, attendu] of [[.08, false]]) {
  const mode = moba ? 'Conquête' : 'Duel';
  test(`${mode} sphère : renvoi avant dégâts au seuil ${jet}`, () => {
    const d = partie(moba), cible = poser(d, 'sorcier', 'dune-marchante'), a = poser(d, 'joueur', 'tislit-des-aures');
    armer(d, a, 'sphere-de-rotation');
    cible.pv = cible.pvMax = cible.def = 50; cible.atk = 0;
    // Les jets de l'attaque ciblée et du raté à distance précèdent celui de la sphère.
    let n = 0; rpgReglerHasard(d, () => (++n <= 2 ? .9 : jet));
    attaquer(d, a, cible);
    assert.equal(!d.sorcier.creatures.some(c => c.id === cible.id), attendu);
  });
}

test('ancien renfort critique temporaire : taux réduit et expiration correcte', () => {
  const d = partie(false), cible = poser(d, 'sorcier', 'dune-marchante'), a = poser(d, 'joueur', 'eirik-du-premier-serment');
  a.coupCritiqueTemporaire = .25; a.coupCritique = { chance: .5, fois: 2 };
  d.joueur.bonusTemporaires = [{ entiteId: a.id, coupCritique: .25, tour: 'joueur' }];
  cible.pv = cible.pvMax = cible.def = 50; cible.atk = 0;
  rpgReglerHasard(d, () => .17);
  assert.equal(attaquer(d, a, cible).resume.critiques.some(x => x.entiteId === a.id), false);
  rpgFinDeTour(d);
  assert.equal(a.coupCritiqueTemporaire, 0);
  assert.equal(a.coupCritique.chance, .08);
});
