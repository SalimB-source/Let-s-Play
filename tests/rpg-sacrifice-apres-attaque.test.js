import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { combinaisonsAscension, validerMateriauxAscension } from '../src/games/rpgAscension.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgSacrifierCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie(moba, cote) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const c of ['joueur', 'sorcier']) { d[c].or = 100; d[c].main = []; d[c].manaChoixEnAttente = false; }
  d.tour = cote;
  return d;
}
function poser(d, cote, id, slot) {
  d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  d[cote].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.ready = true; r.entite.malInvocation = false; r.entite.interditePremierTour = false;
  return r.entite;
}
function refuserSansMutation(d, action, raison) {
  const avant = JSON.stringify(d);
  assert.equal(action().raison, raison);
  assert.equal(JSON.stringify(d), avant);
}

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'}, ${cote}`;
  test(`${mode} : une attaque réelle empêche le sacrifice jusqu’au prochain tour`, () => {
    const d = partie(moba, cote);
    const a = poser(d, cote, 'ronin-du-soleil-rouge', 0);
    const b = poser(d, cote, 'onna-musha-des-cendres', 1);
    const carte = cardById('samourai-du-dragon-rouge');
    d[cote].reserveAscension = [carte.id];
    assert.ok(validerMateriauxAscension(d[cote], carte, [a.id, b.id]).ok);
    const declare = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, null, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id);
    assert.ok(declare.ok, JSON.stringify(declare));
    const resultat = moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : rpgResoudreAttaqueIndividuelleClassique(d, cote);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    assert.equal(a.attaquee, true);
    refuserSansMutation(d, () => rpgEnvoyerCreatureCimetiere(d, cote, a.id), 'sacrifice-engage');
    refuserSansMutation(d, () => rpgSacrifierCreature(d, cote, a.id), 'sacrifice-engage');
    if (!moba) refuserSansMutation(d, () => rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: a.id }), 'sacrifice-engage');
    assert.equal(validerMateriauxAscension(d[cote], carte, [a.id, b.id]).raison, 'ascension-engagee');
    assert.deepEqual(combinaisonsAscension(d[cote], carte), []);
    const invocation = () => moba
      ? rpgMobaJouerCreature(d, cote, carte.id, 'right', 0, { sacrificeIds: [a.id, b.id] })
      : rpgJouerCreature(d, cote, carte.id, null, { sacrificeIds: [a.id, b.id] });
    refuserSansMutation(d, invocation, 'sacrifice-engage');
    assert.ok(d[cote].creatures.some((e) => e.id === a.id));
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
    rpgFinDeTour(d); assert.equal(d[cote].creatures.find((e) => e.id === a.id)?.attaquee, true, 'reste engagée pendant le tour adverse');
    rpgFinDeTour(d); assert.equal(d.tour, cote); assert.equal(d[cote].creatures.find((e) => e.id === a.id)?.attaquee, false);
    assert.ok(validerMateriauxAscension(d[cote], carte, [a.id, b.id]).ok);
    const avant = d[cote].or;
    assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, a.id).ok);
    assert.equal(d[cote].or, avant + 1);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : les intentions de combat et de sacrifice respectent la même règle`, () => {
  const d = partie(false, cote);
  const a = poser(d, cote, 'ronin-du-soleil-rouge', 0);
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id] }).ok);
  assert.ok(rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }).ok);
  if (d[cote].manaChoixEnAttente) assert.ok(rpgPvpAppliquer(d, cote, { type: 'choix-mana', couleur: d[cote].couleurs[0] }).ok);
  refuserSansMutation(d, () => rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: a.id }), 'sacrifice-engage');
  assert.equal(d[cote].creatures.find((e) => e.id === a.id)?.attaquee, true);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : le sacrifice volontaire est permis avant toute attaque`, () => {
  const d = partie(moba, 'joueur');
  const creature = poser(d, 'joueur', 'ronin-du-soleil-rouge', 0);
  const avant = d.joueur.or;
  assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', creature.id).ok);
  assert.equal(d.joueur.or, avant + 1);
  assert.ok(!d.joueur.creatures.some((e) => e.id === creature.id));
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
});
