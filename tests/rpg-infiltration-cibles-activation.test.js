import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgChampionsActivationLegales, rpgReprendreActivationApresFlash, rpgCiblesContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgConsommerInfiltration } from '../src/games/rpgInfiltration.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('dame-aux-ailes-d-or');

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  function poser(camp, id, slot = 0) {
    d.tour = camp; d[camp].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[camp] = false;
    d[camp].main = [id];
    const r = mode === 'moba' ? rpgMobaJouerCreature(d, camp, id, 'left', slot) : rpgJouerCreature(d, camp, id);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { malInvocation: false, ready: true, tourPose: 0 });
    d.tour = cote;
    return r.entite;
  }
  const activer = (source, cible, options = {}) => mode === 'moba'
    ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible.id }, options)
    : mode === 'pvp' && !Object.keys(options).length
      ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: cible.id })
      : rpgActiverCapacite(d, cote, source.id, cible.id, options);
  return { d, poser, activer };
}

for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : une activation ne cible pas une infiltrée, même avec Clairvoyance ou Infiltration`, () => {
    const t = partie(mode, cote);
    const source = t.poser(cote, 'vampire-des-braises');
    let cible = t.poser(autre(cote), 'rodeuse-des-tombes');
    Object.assign(source, { clairvoyance: true, infiltration: true });
    assert.ok(cible.infiltration);
    assert.ok(!rpgCiblesActivationLegales(t.d, cote, source.id).includes(cible.id));
    if (mode === 'moba') assert.ok(!rpgMobaChoixActivation(t.d, cote, source.id).some(c => c.cibleId === cible.id));
    const avant = JSON.stringify(t.d);
    assert.equal(t.activer(source, cible).ok, false);
    assert.equal(JSON.stringify(t.d), avant, 'pas de coût, de révélation ou d’activation consommée en cas de refus');
    const vue = rpgPvpVue(t.d, cote);
    assert.ok(!rpgCiblesActivationLegales(vue, 'joueur', source.id).includes(cible.id));
    cible = [...t.d.joueur.creatures, ...t.d.sorcier.creatures].find(e => e.id === cible.id);
    rpgConsommerInfiltration(cible);
    assert.ok(rpgCiblesActivationLegales(t.d, cote, source.id).includes(cible.id));
    assert.ok(t.activer(source, cible).ok);
  });

  test(`${mode} ${cote} : les effets activés alliés ne peuvent pas non plus désigner une infiltrée`, () => {
    const t = partie(mode, cote);
    const source = t.poser(cote, 'dame-aux-ailes-d-or');
    let cible = t.poser(cote, 'traqueur-des-dunes-muettes', 1);
    cible.pv = 1;
    assert.ok(!rpgCiblesActivationLegales(t.d, cote, source.id).includes(cible.id));
    assert.equal(t.activer(source, cible).ok, false);
    cible = [...t.d.joueur.creatures, ...t.d.sorcier.creatures].find(e => e.id === cible.id);
    rpgConsommerInfiltration(cible);
    assert.ok(rpgCiblesActivationLegales(t.d, cote, source.id).includes(cible.id));
    assert.ok(t.activer(source, cible).ok);
    assert.ok(cible.pv > 1);
  });

  test(`${mode} ${cote} : une cible devenue cachée pendant le flash ne reçoit pas l’effet`, () => {
    const t = partie(mode, cote), source = t.poser(cote, 'vampire-des-braises');
    const cible = t.poser(autre(cote), 'chien-du-guet');
    const r = t.activer(source, cible, { differerResolution: true });
    assert.ok(r.activationDifferee, JSON.stringify(r));
    cible.infiltration = true;
    const pv = cible.pv;
    const reprise = mode === 'moba' ? rpgMobaReprendreActivationApresFlash(t.d) : rpgReprendreActivationApresFlash(t.d);
    assert.ok(reprise.ok); assert.ok(reprise.dissipe);
    assert.equal(cible.pv, pv);
    assert.ok(source.activationUtiliseeMatch, 'une activation déjà annoncée reste dépensée');
  });
}

for (const id of ['vampire-des-braises', 'seigneur-des-machoires']) test(`Boualem : ${id} ne redirige pas une activation sur une infiltrée`, () => {
  const t = partie('classique', 'joueur');
  const source = t.poser('joueur', id);
  t.poser('joueur', 'chien-du-guet');
  t.poser('joueur', 'rodeuse-des-tombes');
  const boualem = t.poser('sorcier', 'boualem');
  const cible = t.poser('sorcier', 'rodeuse-des-tombes', 1);
  assert.ok(t.activer(source, boualem).ok);
  assert.ok(t.d.boualemEnAttente);
  const cibles = rpgCiblesContresortBoualem(t.d);
  assert.ok(!cibles.includes(cible.id));
  const sauvegarde = JSON.parse(JSON.stringify(t.d));
  assert.ok(!rpgCiblesContresortBoualem(sauvegarde).includes(cible.id));
});

test('le champion allié d’un défi activé doit aussi être visible', () => {
  const t = partie('classique', 'joueur'), source = t.poser('joueur', 'jarl-au-marteau-de-guerre');
  const cache = t.poser('joueur', 'rodeuse-des-tombes');
  assert.ok(!rpgChampionsActivationLegales(t.d, 'joueur', source.id).includes(cache.id));
  rpgConsommerInfiltration(cache);
  assert.ok(rpgChampionsActivationLegales(t.d, 'joueur', source.id).includes(cache.id));
});

for (const mode of ['classique', 'moba']) test(`${mode} : une activation de zone peut encore toucher une infiltrée`, () => {
  const t = partie(mode, 'joueur'), source = t.poser('joueur', 'braisier-du-souk');
  const cible = t.poser('sorcier', 'traqueur-des-dunes-muettes');
  const pv = cible.pv;
  const r = mode === 'moba' ? rpgMobaActiverCapacite(t.d, 'joueur', source.id, { cibleId: null, zone: { forme: 'rangee-moba', camp: 'sorcier' } })
    : rpgActiverCapacite(t.d, 'joueur', source.id, null);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(cible.pv, pv - 1, 'la zone ne désigne pas la créature cachée');
  assert.ok(cible.infiltration);
});
