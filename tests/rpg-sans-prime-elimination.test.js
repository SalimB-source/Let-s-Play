import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgReglerHasard, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent, rpgMobaTerminerTour, rpgMobaPasserFinDeTour } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { instantaneGainsOr, nouveauxGainsOr } from '../src/games/rpgGainsOr.js';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck,
    joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', pvp: true });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { or: 100, main: [], manaChoixEnAttente: false });
  rpgReglerHasard(d, () => .99);
  return d;
}
function poser(d, cote) {
  d.tour = cote;d[cote].main = ['chien-du-guet'];
  const r = d.moba ? rpgMobaJouerCreature(d, cote, 'chien-du-guet', 'left', 0) : rpgJouerCreature(d, cote, 'chien-du-guet');
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, esquive: false, esquiveChance: 0 });
  return r.entite;
}
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const label = `${moba ? 'Conquête' : 'Duel/PvP'} ${cote}`;
  for (const type of ['attaque', 'capacite', 'effet-creature', 'sort']) test(`${label} : élimination par ${type}, aucun or ni événement pour le tueur`, () => {
    const d = partie(moba), victime = poser(d, autre(cote));
    const avant = [d.joueur.or, d.sorcier.or], gains = instantaneGainsOr(d);
    rpgBlesserCreature(d, autre(cote), victime.id, 99, null, null, type, null, null, cote);
    assert.ok(!d[autre(cote)].creatures.includes(victime));
    assert.deepEqual([d.joueur.or, d.sorcier.or], avant);
    assert.deepEqual(nouveauxGainsOr(d, gains), []);
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(vue.joueur.or, avant[1]);assert.equal(vue.sorcier.or, avant[0]);
    // Une seconde notification ou un rechargement ne verse rien non plus.
    const recharge = JSON.parse(JSON.stringify(d));
    rpgBlesserCreature(recharge, autre(cote), victime.id, 99, null, null, type, null, null, cote);
    assert.deepEqual([recharge.joueur.or, recharge.sorcier.or], avant);
  });
  for (const simultane of [false, true]) test(`${label} : combat de mêlée ${simultane ? 'à morts simultanées' : 'mortel'}, sans prime`, () => {
    const d = partie(moba), source = poser(d, cote), victime = poser(d, autre(cote));
    Object.assign(source, { atk: 20, pv: simultane ? 1 : 20, def: simultane ? 1 : 20 });
    Object.assign(victime, { atk: simultane ? 20 : 0, pv: 1, def: 1 });
    d.tour = cote;
    const avant = [d.joueur.or, d.sorcier.or], gains = instantaneGainsOr(d);
    const declarer = moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique;
    assert.ok(declarer(d, cote, source.id, victime.id, 'left').ok);
    assert.ok(resoudre(d, cote).ok);
    assert.equal(d[autre(cote)].creatures.length, 0);
    assert.equal(d[cote].creatures.length, simultane ? 0 : 1);
    assert.deepEqual([d.joueur.or, d.sorcier.or], avant);
    assert.deepEqual(nouveauxGainsOr(d, gains), []);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const affliction of ['poison', 'brulure']) test(`${label} : ${affliction} au tour adverse ne rapporte rien à sa source`, () => {
    const d = partie(moba), victime = poser(d, autre(cote));
    victime.pv = 1;
    if (affliction === 'poison') victime.poison = { degats: 1, toursRestants: 1, sourceCote: cote };
    else { victime.brulure = true;victime.brulureSourceCote = cote; }
    d.tour = cote;
    const avant = d[cote].or, gains = instantaneGainsOr(d);
    if (moba) {
      assert.ok(rpgMobaTerminerTour(d, cote).ok);assert.ok(rpgMobaPasserFinDeTour(d, autre(cote)).ok);
    } else rpgFinDeTour(d);
    assert.ok(!d[autre(cote)].creatures.includes(victime));
    assert.equal(d[cote].or, avant);
    assert.ok(nouveauxGainsOr(d, gains).every(e => e.cause !== 'destruction'));
  });
}
