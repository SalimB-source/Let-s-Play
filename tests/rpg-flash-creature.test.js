import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgActiverCapacite, rpgActiverEffetReponse, rpgResoudreEffetCreatureEnAttente, rpgActionsEtat, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaActiverCapacite, rpgMobaActiverEffetReponse } from '../src/games/rpgMobaLocal.js';
import { nouveauxFlashsCartes, rpgFlashCarteAffichable } from '../src/games/rpgFlashCartes.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreatureEnScene as rpgJouerCreature, rpgMobaJouerCreatureEnScene as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre', 'scalde-des-runes');

function partie(mode, cote = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: mode === 'pvp', lignes: mode !== 'moba', rng: () => .99 };
  const d = mode === 'moba' ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: [] });
  return d;
}
function poser(d, cote, id, slot = 0) {
  d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
const flashs = (d) => d.flashCartes ?? [];

for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : arrivée puis activation réussie, mais aucun flash pour un refus`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'scalde-des-runes');
    assert.deepEqual(flashs(d).map(e => [e.type, e.carteId, e.cote]), [['arrivee', source.carteId, cote]]);
    const effectuer = () => mode === 'moba' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: null, voieSoin: 'left' })
      : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: null })
        : rpgActiverCapacite(d, cote, source.id, null);
    assert.equal(effectuer().ok, false);
    assert.equal(flashs(d).length, 1);
    const actuel = d[cote].creatures.find(e => e.id === source.id); actuel.malInvocation = false;
    assert.ok(effectuer().ok);
    assert.deepEqual(flashs(d).map(e => e.type), ['arrivee', 'activation']);
    assert.deepEqual(nouveauxFlashsCartes(d, 0).filter(rpgFlashCarteAffichable).map(e => e.type), ['activation']);
    assert.equal(flashs(d)[1].entiteId, source.id);
    assert.equal(flashs(d)[1].cote, cote);
  });
}

test('créature sans effet d’arrivée et mort sans capacité ne déclenchent pas de flash', () => {
  const d = partie('classique'), c = poser(d, 'joueur', 'chien-du-guet');
  assert.equal(flashs(d).length, 0);
  c.pv = 0; rpgActionsEtat(d);
  assert.equal(flashs(d).length, 0);
});

test('un effet de mort produit un flash même après disparition de la créature', () => {
  for (const cote of ['joueur', 'sorcier']) {
    const d = partie('classique', cote), c = poser(d, cote, 'scarabee-des-sceaux');
    c.pv = 0; rpgActionsEtat(d);
    assert.ok(!d[cote].creatures.some(e => e.id === c.id));
    assert.deepEqual(flashs(d).map(e => [e.type, e.carteId, e.cote]), [['destruction', c.carteId, cote]]);
  }
});

test('les effets de mort simultanés sont ordonnés et conservés dans la vue PvP', () => {
  const d = partie('pvp'), a = poser(d, 'joueur', 'scarabee-des-sceaux'), b = poser(d, 'joueur', 'scarabee-des-sceaux');
  a.pv = 0; b.pv = 0; rpgActionsEtat(d);
  assert.deepEqual(flashs(d).map(e => e.entiteId), [a.id, b.id]);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(nouveauxFlashsCartes(vue, 0).map(e => [e.cote, e.type]), [['sorcier', 'destruction'], ['sorcier', 'destruction']]);
});

test('un effet annoncé puis contré affiche les deux créatures, sans répétition', () => {
  const d = partie('pvp', 'sorcier'), a = poser(d, 'sorcier', 'scalde-des-runes');
  const vipere = { id: 'vipere', carteId: 'vipere-de-verre', name: 'Vipère', pv: 3, pvMax: 3, ready: true, malInvocation: false };
  d.joueur.creatures.push(vipere); a.malInvocation = false;
  assert.equal(rpgActiverCapacite(d, 'sorcier', a.id, null, { attendreReponse: true }).effetEnAttente, true);
  assert.ok(rpgActiverEffetReponse(d, 'joueur', vipere.id).ok);
  assert.deepEqual(flashs(d).map(e => e.type), ['arrivee', 'activation', 'reponse']);
  assert.deepEqual(nouveauxFlashsCartes(rpgPvpVue(d, 'joueur'), 0).filter(rpgFlashCarteAffichable).map(e => e.type), ['activation', 'reponse']);
  assert.equal(flashs(d).at(-1).entiteId, vipere.id);
  assert.equal(rpgResoudreEffetCreatureEnAttente(d, 'joueur').ok, false);
  assert.equal(flashs(d).length, 3);
});

test('un effet réponse contre une carte affiche la créature qui répond', () => {
  const d = partie('classique', 'sorcier');
  const e = { id: 'garde', carteId: 'garde-du-voile', name: 'Garde', pv: 10, pvMax: 10, ready: true, malInvocation: false };
  d.joueur.creatures.push(e); d.sorcier.main = ['chien-du-guet'];
  d.annonce = { cote: 'sorcier', carteId: 'chien-du-guet', cibleId: null }; d.fenetreReponse = true;
  assert.ok(rpgActiverEffetReponse(d, 'joueur', e.id).ok);
  assert.deepEqual(flashs(d).map(e => [e.type, e.carteId]), [['reponse', 'garde-du-voile']]);
});

test('retour du cimetière : le déclenchement d’arrivée est montré une seule fois', () => {
  for (const mode of ['classique', 'moba']) {
    const d = partie(mode);
    d.joueur.cimetiere = ['scalde-des-runes'];
    poser(d, 'joueur', 'passeur-au-masque-de-chacal');
    if (d.renfortChoixEnAttente || d.mobaRechercheEnAttente) assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', 0).ok);
    assert.equal(flashs(d).filter(e => e.carteId === 'scalde-des-runes' && e.type === 'arrivee').length, 1);
  }
});

test('Conquête : effet réponse et effet de mort sont émis par le moteur commun', () => {
  const d = partie('moba', 'joueur');
  const source = poser(d, 'joueur', 'scarabee-des-sceaux'); source.pv = 0; rpgActionsEtat(d);
  assert.equal(flashs(d).filter(e => e.type === 'destruction' && e.entiteId === source.id).length, 1);
  // Une source de réponse placée dans une case valide répond à un effet adverse.
  d.joueur.creatures = [];
  d.moba.lanes.find(v => v.id === 'left').slots.joueur[0] = null;
  const vipere = poser(d, 'joueur', 'vipere-de-verre'); vipere.malInvocation = false;
  d.tour = 'sorcier'; d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'scalde-des-runes', entiteId: 'source', type: 'activation' };
  assert.ok(rpgMobaActiverEffetReponse(d, 'joueur', vipere.id).ok);
  assert.equal(flashs(d).at(-1).type, 'reponse');
  assert.equal(flashs(d).at(-1).entiteId, vipere.id);
});

test('Harakiri est bien un effet de mort', () => {
  const d = partie('classique'), source = poser(d, 'joueur', 'ashigaru-des-braises');
  source.pv = 0; rpgActionsEtat(d);
  assert.ok(flashs(d).some(e => e.type === 'destruction' && e.entiteId === source.id));
});
