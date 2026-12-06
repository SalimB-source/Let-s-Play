import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgFinDeTour, rpgDefendre, rpgPeutDefendre, rpgDeclencherBlocage, rpgReglerHasard, rpgPeutAttaquer, rpgActiverCapacite, rpgDefausserCarte } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';

function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  d.numeroTour = 8; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const side of ['joueur', 'sorcier']) { d[side].or = 50; d[side].main = []; d[side].manaChoixEnAttente = false; }
  return d;
}
function poser(d, cote, id, slot = 0) {
  d.tour = cote; d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`);
  return r.entite;
}
function declarer(d, cote, a, cible) {
  return d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, cible.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cible.id);
}
function resoudre(d, cote) {
  return d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : rpgResoudreAttaqueIndividuelleClassique(d, cote);
}

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${moba ? 'Conquête' : 'Duel'} ${cote} : pas de défense au tour d’arrivée, même avec Rapidité`, () => {
    const d = partie(moba); const c = poser(d, cote, 'ronin-du-soleil-rouge');
    assert.equal(c.malInvocation, true); assert.equal(rpgPeutDefendre(d, cote, c.id), false);
    assert.equal(rpgDefendre(d, cote, c.id).ok, false);
    if (!moba) assert.equal(rpgPvpAppliquer(d, cote, { type: 'defendre', entiteId: c.id }).ok, false);
    rpgFinDeTour(d); rpgFinDeTour(d);
    const actuel = d[cote].creatures.find(e => e.id === c.id);
    assert.equal(actuel.malInvocation, false); assert.equal(rpgPeutDefendre(d, cote, c.id), true);
    assert.ok(rpgDefendre(d, cote, c.id).ok); assert.equal(rpgPeutAttaquer(actuel), false);
    assert.equal(actuel.esquive, true); assert.equal(actuel.esquiveChance, .08);
  });
}

test('Blocage préparé : 16 % pour toute créature, sans Esquive ajoutée et expiration', () => {
  const d = partie(); const c = poser(d, 'joueur', 'gardien-des-sept-sceaux');
  c.malInvocation = false; c.ready = true;
  assert.ok(rpgDefendre(d, 'joueur', c.id).ok); assert.equal(c.esquive, true); assert.equal(c.esquiveChance, .08);
  const def = c.def;
  rpgReglerHasard(d, () => .16); assert.equal(rpgDeclencherBlocage(d, 'joueur', c), false);
  rpgReglerHasard(d, () => .159); assert.equal(rpgDeclencherBlocage(d, 'joueur', c), true);
  assert.equal(c.def, def + 2);
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(c.defensePreparee, false); assert.equal(c.def, def);
  rpgReglerHasard(d, () => .08); assert.equal(rpgDeclencherBlocage(d, 'joueur', c), false);
  rpgReglerHasard(d, () => 0); assert.equal(rpgDeclencherBlocage(d, 'joueur', c), false);
});

test('défendre ne modifie pas une Esquive imprimée', () => {
  const d = partie(); const c = poser(d, 'joueur', 'onna-musha-des-cendres');
  c.malInvocation = false; c.ready = true;
  assert.equal(c.esquiveChance, .16); assert.ok(rpgDefendre(d, 'joueur', c.id).ok);
  assert.equal(c.esquiveChance, .16);
  rpgFinDeTour(d); rpgFinDeTour(d); assert.equal(c.esquiveChance, .16);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : une attaque réelle déclenche le Blocage préparé`, () => {
  const d = partie(moba); const cible = poser(d, 'sorcier', 'gardien-des-sept-sceaux');
  cible.malInvocation = false; cible.ready = true; assert.ok(rpgDefendre(d, 'sorcier', cible.id).ok);
  const a = poser(d, 'joueur', 'ashigaru-des-braises'); a.malInvocation = false; a.ready = true;
  const avant = cible.def; rpgReglerHasard(d, () => .15);
  assert.ok(declarer(d, 'joueur', a, cible).ok); assert.equal(cible.def, avant + 2);
  assert.ok(d.combatAnimations.some(e => e.type === 'blocage' && e.cible?.entiteId === cible.id && e.cible?.cote === 'sorcier'));
  assert.ok(resoudre(d, 'joueur').ok);
});

for (const moba of [false, true]) for (const [random, rate] of [[.079, true], [.08, false]]) {
  test(`${moba ? 'Conquête' : 'Duel'} : tir à 8 %, jet ${random}`, () => {
    const d = partie(moba); const cible = poser(d, 'sorcier', 'chien-du-guet');
    const a = poser(d, 'joueur', 'archere-des-remparts-d-ocre'); a.malInvocation = false; a.ready = true;
    cible.pv = cible.pvMax = cible.def = 50;
    assert.ok(declarer(d, 'joueur', a, cible).ok); rpgReglerHasard(d, () => random);
    const r = resoudre(d, 'joueur'); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(Boolean(r.resume.attaquesRatees?.length), rate);
    assert.equal(cible.pv === 50, rate);
  });
}

for (const id of ['mousse-des-galiotes', 'ibis-des-comptes']) for (const moba of [false, true]) {
  test(`${moba ? 'Conquête' : 'Duel'} : ${id} gagne une pièce par activation et une seule par présence`, () => {
    const d = partie(moba); const c = poser(d, 'joueur', id);
    // L'arrivée de l'Ibis peut ouvrir une défausse : elle doit être résolue.
    while (d.defausseEnAttente?.restant && d.joueur.main.length) rpgDefausserCarte(d, 'joueur', 0);
    assert.match(texteActivation(cardById(id)), /pièce.*or/i);
    assert.equal(rpgActiverCapacite(d, 'joueur', c.id).ok, false);
    rpgFinDeTour(d); rpgFinDeTour(d);
    assert.equal(d.tour, 'joueur'); assert.equal(c.malInvocation, false);
    const avant = d.joueur.or; const gains = d.gainsOr;
    if (moba) {
      assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', c.id), [{ cibleId: null }]);
      assert.equal(rpgMobaChoisirActivationIA(d, 'joueur')?.sourceId, c.id);
      const r = rpgMobaActiverCapacite(d, 'joueur', c.id, { cibleId: null }); assert.ok(r.ok, JSON.stringify(r));
      if (d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d, 'sorcier').ok);
    } else {
      assert.equal(choisirActivationIA(d, 'joueur')?.entiteId, c.id);
      assert.ok(rpgActiverCapacite(d, 'joueur', c.id).ok);
    }
    assert.equal(d.joueur.or, avant + 1); assert.equal(d.gainsOr, gains + 1);
    assert.equal(rpgActiverCapacite(d, 'joueur', c.id).ok, false);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : l’intention d’activation donne une pièce une fois par présence`, () => {
  const d = partie(); const c = poser(d, cote, 'mousse-des-galiotes');
  rpgFinDeTour(d); rpgFinDeTour(d);
  const avant = d[cote].or;
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: c.id }).ok);
  assert.equal(d[cote].or, avant + 1);
  const apres = JSON.stringify(d);
  assert.equal(rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: c.id }).ok, false);
  assert.equal(JSON.stringify(d), apres);
});

for (const jet of [0, .99]) test(`une arme Immanquable annule le raté à distance sans supprimer l’Esquive : ${jet}`, () => {
  const d = partie(); const cible = poser(d, 'sorcier', 'chien-du-guet');
  const a = poser(d, 'joueur', 'archere-des-remparts-d-ocre'); a.malInvocation = false; a.ready = true;
  d.joueur.main.push('arbalete-de-precision');
  assert.ok(rpgJouerArme(d, 'joueur', 'arbalete-de-precision', a.id).ok);
  cible.pv = cible.pvMax = cible.def = 50;
  assert.ok(declarer(d, 'joueur', a, cible).ok); rpgReglerHasard(d, () => jet);
  const r = resoudre(d, 'joueur'); assert.ok(r.ok); assert.equal(r.resume.attaquesRatees?.length ?? 0, 0);
  assert.equal(cible.pv < 50, jet >= .08);
});
