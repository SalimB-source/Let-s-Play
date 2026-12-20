import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { EFFET_DEFINITIONS, effetsEpuisesPourEntite } from '../src/games/effetIcons.js';
import { rpgCibleSortVisible } from '../src/games/rpgInfiltration.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgActiverArme, rpgActiverEffetReponse, rpgReprendreActivationApresFlash, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite, rpgMobaActiverArme, rpgMobaActiverEffetReponse, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const deck = Array(30).fill('garde-du-voile');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['tenebres'], sorcierCouleurs: ['tenebres'], rng: () => .99, pvp: true });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  function poser(camp, id, slot = 0) {
    d.tour = camp; d[camp].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[camp] = false;
    d[camp].main = [id];
    const r = mode === 'moba' ? rpgMobaJouerCreature(d, camp, id, 'left', slot) : rpgJouerCreature(d, camp, id);
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  }
  function activer(e, cibleId = null, options = {}) {
    d.tour = side;
    return mode === 'moba' ? rpgMobaActiverCapacite(d, side, e.id, { cibleId }, options) : mode === 'pvp' && !Object.keys(options).length ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: e.id, cibleId }) : rpgActiverCapacite(d, side, e.id, cibleId, options);
  }
  function equiper(e, id) {
    d.tour = side; d[side].main = [id];
    const r = mode === 'moba' ? rpgMobaJouerArme(d, side, id, e.id) : rpgJouerArme(d, side, id, e.id);
    assert.ok(r.ok, JSON.stringify(r));
  }
  return { d, poser, activer, equiper };
}
function devoilee(e, imprimee = Boolean(cardById(e.carteId).infiltration)) {
  assert.equal(e.infiltration, false);
  assert.equal(e.infiltrationImprimeeConsommee, true);
  assert.equal(e.infiltrationTour, false);
  assert.equal(rpgCibleSortVisible(e), true);
  if (imprimee) assert.ok(effetsEpuisesPourEntite(cardById(e.carteId), e).includes('infiltration'));
}

for (const mode of ['classique', 'pvp', 'moba']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : activer une créature retire son Infiltration dès l’annonce, même si le contre annule l’effet`, () => {
    const t = partie(mode, side), e = t.poser(side, mode === 'moba' ? 'loup-des-neiges' : 'rodeuse-des-tombes');
    if (mode === 'moba') t.equiper(e, 'takouba-des-pistes');
    const contre = t.poser(autre(side), 'voileuse-des-abysses');
    e.malInvocation = false;
    t.d[autre(side)].cimetiere = ['chien-du-guet'];
    const r = t.activer(e); assert.ok(r.ok, JSON.stringify(r));
    assert.ok(t.d.effetCreatureEnAttente); devoilee(e);
    assert.ok(contre.infiltration);
    const c = mode === 'moba' ? rpgMobaActiverEffetReponse(t.d, autre(side), contre.id) : mode === 'pvp' ? rpgPvpAppliquer(t.d, autre(side), { type: 'activer-reponse', entiteId: contre.id }) : rpgActiverEffetReponse(t.d, autre(side), contre.id);
    assert.ok(c.ok, JSON.stringify(c)); devoilee(e); devoilee(contre);
    assert.deepEqual(t.d[autre(side)].cimetiere, ['chien-du-guet']);
    assert.equal(t.d.effetCreatureEnAttente, null);
    if (mode !== 'moba') { rpgFinDeTour(t.d); rpgFinDeTour(t.d); devoilee(e); devoilee(contre); }
  });

  test(`${mode} ${side} : une activation refusée ne dévoile pas la créature`, () => {
    const t = partie(mode, side), e = t.poser(side, mode === 'moba' ? 'loup-des-neiges' : 'rodeuse-des-tombes');
    Object.assign(e, { infiltration: true, infiltrationTour: true });
    assert.equal(t.activer(e).ok, false, 'tour de pose'); assert.equal(e.infiltration, true);
    e.malInvocation = false; e.etourdissementToursRestants = 1;
    assert.equal(t.activer(e).ok, false, 'étourdissement'); assert.equal(e.infiltration, true);
    assert.notEqual(e.infiltrationImprimeeConsommee, true);
  });

  test(`${mode} ${side} : activer une arme dévoile son porteur, mais pas une tentative avec une cible illégale`, () => {
    const t = partie(mode, side); let e = t.poser(side, 'rodeuse-des-tombes');
    const cible = t.poser(autre(side), 'chien-du-guet');
    t.equiper(e, 'marteau-du-tonnerre');
    const activer = cibleId => mode === 'moba' ? rpgMobaActiverArme(t.d, side, e.id, cibleId) : mode === 'pvp' ? rpgPvpAppliquer(t.d, side, { type: 'activer', arme: true, entiteId: e.id, options: { cibleId } }) : rpgActiverArme(t.d, side, e.id, { cibleId });
    assert.equal(activer('absente').ok, false);
    e = t.d[side].creatures.find(c => c.id === e.id); assert.equal(e.infiltration, true);
    const r = activer(cible.id); assert.ok(r.ok, JSON.stringify(r)); devoilee(e);
  });
}

for (const mode of ['classique', 'moba']) test(`${mode} : le flash différé dévoile déjà la source avant toute résolution`, () => {
  const t = partie(mode), e = t.poser('joueur', mode === 'moba' ? 'loup-des-neiges' : 'rodeuse-des-tombes');
  Object.assign(e, { infiltration: true, infiltrationTour: true });
  e.malInvocation = false;
  const r = t.activer(e, null, { differerResolution: true });
  assert.ok(r.activationDifferee, JSON.stringify(r)); devoilee(e);
  const reprise = mode === 'moba' ? rpgMobaReprendreActivationApresFlash(t.d) : rpgReprendreActivationApresFlash(t.d);
  assert.ok(reprise.ok, JSON.stringify(reprise));
  if (mode === 'classique') {
    assert.equal(e.infiltration, true, 'la Rôdeuse regagne Infiltration à la résolution');
    assert.equal(e.atk, 4);
  } else devoilee(e);
});

for (const source of ['arme', 'temporaire']) test(`une Infiltration ${source} est aussi consommée sans réapparaître`, () => {
  const t = partie('classique'), e = t.poser('joueur', 'loup-des-neiges');
  e.malInvocation = false;
  if (source === 'arme') t.equiper(e, 'takouba-des-pistes');
  else Object.assign(e, { infiltration: true, infiltrationTour: true });
  assert.ok(e.infiltration);
  assert.ok(t.activer(e).ok); devoilee(e, false);
  if (source === 'arme') {
    assert.equal(e.arme.infiltrationConsommee, true);
    t.equiper(e, 'sandales-de-tislit'); devoilee(e, false);
    t.equiper(e, 'takouba-des-pistes'); assert.equal(e.infiltration, true, 'une nouvelle source reste possible');
  }
});

test('le glossaire explique la perte sur effet activé et de réponse', () => {
  assert.match(EFFET_DEFINITIONS.infiltration, /effet activé.*arme.*effet de réponse/);
  assert.match(EFFET_DEFINITIONS.infiltration, /même si cet effet est ensuite contré/);
});
