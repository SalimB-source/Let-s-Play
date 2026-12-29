import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaReprendreActivationApresFlash, rpgMobaActiverEffetReponse, rpgMobaChoixActivation, rpgMobaTerminerTour, rpgMobaPasserFinDeTour } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgConsommerInfiltration } from '../src/games/rpgInfiltration.js';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote, contre = false) {
  const deck = Array(30).fill('garde-du-voile');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, rng: () => .99, pvp: true });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  function poser(camp, id, slot = 0) {
    d.tour = camp; d[camp].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[camp] = false;
    d[camp].main = [id];
    const r = mode === 'moba' ? rpgMobaJouerCreature(d, camp, id, 'left', slot) : rpgJouerCreature(d, camp, id);
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  }
  const e = poser(cote, 'rodeuse-des-tombes');
  const allie = poser(cote, 'chien-du-guet', 1);
  const reponse = contre ? poser(autre(cote), 'voileuse-des-abysses') : null;
  d.tour = cote; e.malInvocation = false;
  d[autre(cote)].cimetiere = ['chien-du-guet'];
  const activer = options => mode === 'moba' ? rpgMobaActiverCapacite(d, cote, e.id, { cibleId: null }, options) : mode === 'pvp' && !options ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: e.id }) : rpgActiverCapacite(d, cote, e.id, null, options);
  function fin() {
    const avant = d.tour;
    if (mode === 'moba') {
      assert.ok(rpgMobaTerminerTour(d, avant).ok);
      assert.ok(rpgMobaPasserFinDeTour(d, autre(avant)).ok);
    } else rpgFinDeTour(d);
    assert.equal(d.tour, autre(avant));
  }
  return { d, e, allie, reponse, activer, fin };
}
for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : Infiltration et +2/+0 sur elle seule jusqu’à la fin de son prochain tour`, () => {
    const { d, e, allie, activer, fin } = partie(mode, cote);
    if (mode === 'moba') {
      assert.deepEqual(rpgMobaChoixActivation(d, cote, e.id), [{ cibleId: null }]);
      assert.ok(rpgMobaChoisirActivationIA(d, cote), 'l’IA sait utiliser le nouveau renfort');
    }
    assert.ok(activer().ok);
    assert.deepEqual([e.atk, e.pv, e.pvMax, e.infiltration], [4, 1, 1, true]);
    assert.equal(allie.atk, 2); assert.ok(!allie.infiltration);
    assert.deepEqual(d[autre(cote)].cimetiere, ['chien-du-guet']);
    fin(); assert.equal(e.atk, 4); assert.equal(e.infiltration, true);
    fin(); assert.equal(e.atk, 4); assert.equal(e.infiltration, true);
    fin(); assert.equal(e.atk, 2); assert.equal(e.infiltration, false);
    fin(); assert.equal(e.atk, 2); assert.equal(e.infiltration, false);
  });
  test(`${mode} ${cote} : consommer Infiltration ne retire pas le bonus et ne la fait pas revenir`, () => {
    const { e, activer, fin } = partie(mode, cote);
    assert.ok(activer().ok); assert.ok(rpgConsommerInfiltration(e));
    for (let i = 0; i < 3; i++) { fin(); assert.equal(e.infiltration, false); assert.equal(e.atk, i < 2 ? 4 : 2); }
  });
  test(`${mode} ${cote} : un contre empêche les deux gains`, () => {
    const { d, e, reponse, activer } = partie(mode, cote, true);
    assert.ok(activer().ok); assert.ok(d.effetCreatureEnAttente);
    assert.equal(e.infiltration, false); assert.equal(e.atk, 2);
    const r = mode === 'moba' ? rpgMobaActiverEffetReponse(d, autre(cote), reponse.id) : mode === 'pvp' ? rpgPvpAppliquer(d, autre(cote), { type: 'activer-reponse', entiteId: reponse.id }) : rpgActiverEffetReponse(d, autre(cote), reponse.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(e.atk, 2); assert.equal(e.infiltration, false);
  });
}
for (const mode of ['classique', 'moba']) test(`${mode} : les gains attendent la résolution après le flash`, () => {
  const { d, e, activer } = partie(mode, 'joueur');
  const r = activer({ differerResolution: true });
  assert.ok(r.activationDifferee); assert.equal(e.atk, 2); assert.equal(e.infiltration, false);
  assert.ok((mode === 'moba' ? rpgMobaReprendreActivationApresFlash : rpgReprendreActivationApresFlash)(d).ok);
  assert.equal(e.atk, 4); assert.equal(e.infiltration, true);
});
test('texte complet et aperçu : deux gains et durée explicite', () => {
  const carte = cardById('rodeuse-des-tombes');
  assert.equal(carte.infiltration, true);
  for (const texte of [texteActivation(carte), texteActivationCourte(carte)]) {
    assert.match(texte, /\+2\/\+0 et Infiltration jusqu’à la fin de son prochain tour/);
    assert.doesNotMatch(texte, /Exile/);
  }
});
