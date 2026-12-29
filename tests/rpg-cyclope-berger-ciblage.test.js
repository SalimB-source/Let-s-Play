import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgReglerHasard, rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

const berger = 'cyclope-berger';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .9 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.numeroTour = 10; d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].main = []; d[cote].deck = []; d[cote].manaChoixEnAttente = null;
    d[cote].or = 100;
  }
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement)
    : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
function activer(d, cote, source, cible, options = {}) {
  d.tour = cote;
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible.id, ...options })
    : rpgActiverCapacite(d, cote, source.id, cible.id, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
  return r;
}

test('le Berger vise une créature À distance et non une colonne entière', () => {
  const c = cardById(berger);
  assert.equal(c.activation.cible, 'creature-adverse');
  assert.equal(c.activation.effet.type, 'degats');
  assert.equal(c.activation.effet.amount, 3);
  assert.equal(c.activation.effet.distanceSeulement, true);
  assert.equal(c.activation.effet.atteintFond, true);
  assert.match(c.text, /une créature adverse À distance ciblée/);
  assert.doesNotMatch(c.text, /aux créatures/);
  assert.match(texteActivation(c), /3 dégâts.*À distance.*ciblée/);
  assert.doesNotMatch(texteActivation(c), /zone d’attaque|colonne physique|portée|derrière le front/);
});
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${moba ? 'Conquête' : 'Duel'} ${cote} : trois dégâts à une seule cible À distance, même derrière le front`, () => {
    const d = partie(moba), a = poser(d, cote, berger), adv = autre(cote);
    const front = poser(d, adv, 'chien-du-guet');
    const b = poser(d, adv, 'archere-des-remparts-d-ocre', moba ? 1 : 4);
    // Une case de fond pour le duel, la colonne en face en Conquête.
    if (moba) {
      b.emplacement = 0; front.emplacement = 1;
      const voie = d.moba.lanes.find(l => l.id === 'left');
      voie.slots[adv][0] = b.id; voie.slots[adv][1] = front.id;
    }
    d.tour = cote;
    assert.ok(rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
    assert.ok(!rpgCiblesActivationLegales(d, cote, a.id).includes(front.id));
    const avant = JSON.stringify(d);
    const r = moba ? rpgMobaActiverCapacite(d, cote, a.id, { cibleId: front.id }) : rpgActiverCapacite(d, cote, a.id, front.id);
    assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
    const pv = b.pv, frontPv = front.pv;
    activer(d, cote, a, b);
    assert.equal(b.pv, pv - 3);
    assert.equal(front.pv, frontPv);
  });
}

test('si la cible perd À distance pendant la réponse, le lancer est dissipé', () => {
  const d = partie(), a = poser(d, 'joueur', berger), b = poser(d, 'sorcier', 'archere-des-remparts-d-ocre', 4);
  d.tour = 'joueur'; const pv = b.pv;
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.distance = false;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(b.pv, pv);
});

test('Polyphème le Cyclope coûte huit pièces sans changer ses statistiques', () => {
  const c = cardById('polypheme-le-cyclope');
  assert.deepEqual([c.cost, c.atk, c.def], [8, 9, 8]);
});

test('la rangée du Dragon précise explicitement que sa source est épargnée', () => {
  assert.match(texteActivation(cardById('dragon-du-brasier')), /3 dégâts.*rangée au choix.*sauf elle-même/);
});
