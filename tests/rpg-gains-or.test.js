import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgSacrifierCreature, rpgFinDeTour, rpgBlesserCreature, rpgReglerHasard, rpgResoudreEchangeIndividuelClassique, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { instantaneGainsOr, nouveauxGainsOr } from '../src/games/rpgGainsOr.js';

function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'] });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = d.sorcier.or = 40;
  return d;
}
function poser(d, cote, id = 'chien-du-guet') {
  d.tour = cote; d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}

test('revenu : événement exact au coffre du camp qui commence son tour', () => {
  const d = partie();
  const avant = instantaneGainsOr(d);
  const or = d.sorcier.or;
  rpgFinDeTour(d);
  const [event] = nouveauxGainsOr(d, avant);
  assert.equal(event.cause, 'tour');
  assert.equal(event.montant, d.sorcier.or - or);
  assert.deepEqual(event.origine, { type: 'coffre', cote: 'sorcier' });
  assert.equal(nouveauxGainsOr(structuredClone(d), instantaneGainsOr(d)).length, 0);
});

test('sacrifice volontaire : événement sur la carte retirée, aucun pour un refus ou un coût', () => {
  const d = partie(); const c = poser(d, 'joueur');
  let avant = instantaneGainsOr(d);
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).ok, false);
  assert.deepEqual(nouveauxGainsOr(d, avant), []);
  c.malInvocation = false;
  assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).ok);
  const [event] = nouveauxGainsOr(d, avant);
  assert.equal(event.cause, 'sacrifice'); assert.equal(event.montant, 1);
  assert.equal(event.origine.entiteId, c.id); assert.equal(event.origine.cote, 'joueur');
  assert.ok(!d.joueur.creatures.includes(c));
  const autre = poser(d, 'joueur'); avant = instantaneGainsOr(d);
  d.modeMana = RPG_MODE_MANA_ESSAI;
  assert.ok(rpgSacrifierCreature(d, 'joueur', autre.id).ok);
  assert.deepEqual(nouveauxGainsOr(d, avant), [], 'les sacrifices comme coût ne créent pas d’or');
});

test('mort causée par un effet : une animation par victime, sans doubler les primes', () => {
  const d = partie(); const victime = poser(d, 'sorcier');
  const avant = instantaneGainsOr(d); const j = d.joueur.or, s = d.sorcier.or;
  rpgReglerHasard(d, () => .99);
  rpgBlesserCreature(d, 'sorcier', victime.id, 99, null, null, 'effet-creature', null, null, 'joueur');
  const events = nouveauxGainsOr(d, avant);
  assert.equal(d.gainsOr - avant.compteur, 2);
  assert.equal(d.joueur.or, j + 1); assert.equal(d.sorcier.or, s + 1);
  assert.equal(events.length, 1); assert.equal(events[0].cause, 'destruction');
  assert.equal(events[0].origine.entiteId, victime.id);
  // Le compteur ne sert pas à mesurer le solde : un paiement simultané ne
  // doit jamais masquer la récompense ou la confondre avec un revenu.
  d.joueur.or = 0;
  assert.equal(nouveauxGainsOr(d, avant).length, 1);
});

test('échange de combat : une pièce sur chacune des deux victimes', () => {
  const d = partie(); const a = poser(d, 'joueur'), b = poser(d, 'sorcier');
  Object.assign(a, { ready: true, malInvocation: false, atk: 20, pv: 1, def: 1 });
  Object.assign(b, { atk: 20, pv: 1, def: 1, bouclier: 0, esquive: false });
  Object.assign(d, { tour: 'joueur', phase: 'blocage', fenetreReponse: true,
    combatDeclare: { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: b.id, ciblee: false } } });
  rpgReglerHasard(d, () => .99);
  const avant = instantaneGainsOr(d);
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, b.id, false).ok);
  assert.deepEqual(new Set(nouveauxGainsOr(d, avant).map(e => e.origine.entiteId)), new Set([a.id, b.id]));
});

test('Conquête : la case d’une victime est conservée avant sa libération', () => {
  for (const sacrifice of [true, false]) {
    const d = partie(true); const cote = sacrifice ? 'joueur' : 'sorcier';
    d.tour = cote; d[cote].main = ['chien-du-guet'];
    const res = rpgMobaJouerCreature(d, cote, 'chien-du-guet', 'left', 0);
    assert.ok(res.ok, JSON.stringify(res)); res.entite.malInvocation = false;
    const avant = instantaneGainsOr(d);
    if (sacrifice) assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, res.entite.id).ok);
    else { rpgReglerHasard(d, () => .99); rpgBlesserCreature(d, cote, res.entite.id, 99, null, null, 'attaque', null, null, 'joueur'); }
    const [event] = nouveauxGainsOr(d, avant);
    assert.equal(event.origine.mobaLane, 'left'); assert.equal(event.origine.mobaSlot, 0);
    const inverse = rpgPvpVue(d, 'sorcier').animationsOr.find(e => e.id === event.id);
    assert.equal(inverse.origine.cote, cote === 'joueur' ? 'sorcier' : 'joueur');
    assert.equal(inverse.cote, event.cote === 'joueur' ? 'sorcier' : 'joueur');
    assert.equal(event.origine.cote, cote, 'inversion sans mutation de l’original');
  }
});

test('gain par capacité : la pièce part de la créature source', () => {
  const d = partie(); const source = poser(d, 'joueur', 'loup-des-neiges');
  Object.assign(source, { ready: true, malInvocation: false, tourPose: 0 });
  const avant = instantaneGainsOr(d);
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id).ok);
  const [event] = nouveauxGainsOr(d, avant);
  assert.equal(event.cause, 'effet'); assert.equal(event.origine.entiteId, source.id);
});

test('anciennes sauvegardes : pas de dépendance au journal narratif des gains', () => {
  const d = partie(); delete d.animationsOr;
  const avant = instantaneGainsOr(d); rpgFinDeTour(d);
  assert.equal(nouveauxGainsOr(d, avant).length, 1, 'le premier nouveau gain ouvre un journal borné');
  delete d.animationsOr;
  assert.equal(nouveauxGainsOr(d, avant)[0].cause, 'tour', 'repli de compatibilité des vues anciennes');
});
