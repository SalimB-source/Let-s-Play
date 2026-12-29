import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReprendreActivationApresFlash, rpgNombreDestructions } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre', 'scalde-des-runes');

function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: !moba, rng: () => .99 };
  const d = moba ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'joueur', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: [] });
  d.joueur.main = ['scalde-des-runes'];
  const r = moba ? rpgMobaJouerCreature(d, 'joueur', 'scalde-des-runes', 'left', 1) : rpgJouerCreature(d, 'joueur', 'scalde-des-runes');
  assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; r.entite.pv = 1;
  return { d, source: r.entite };
}
for (const mode of ['duel', 'Conquête']) test(`${mode} : le flash précède réellement la résolution`, () => {
  const { d, source } = partie(mode === 'Conquête');
  const declencher = () => mode === 'Conquête'
    ? rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null, voieSoin: 'left' }, { differerResolution: true })
    : rpgActiverCapacite(d, 'joueur', source.id, null, { differerResolution: true });
  const reprendre = () => mode === 'Conquête' ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
  const seq = d.flashCarteSeq ?? 0;
  const r = declencher(); assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.activationDifferee, true);
  assert.equal(source.pv, 1, 'le soin n’est pas encore résolu');
  assert.equal(d.flashCarteSeq, seq + 1); assert.equal(d.flashCartes.at(-1).type, 'activation');
  assert.equal(source.activationUtiliseeMatch, true, 'le paiement est conservé à l’annonce');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, null).raison, 'flash-en-cours');
  const suite = reprendre(); assert.ok(suite.ok, JSON.stringify(suite));
  assert.ok(source.pv > 1, 'le soin se résout à la reprise');
  assert.equal(d.flashCarteSeq, seq + 1, 'pas de second flash');
  assert.equal(reprendre().raison, 'aucune-activation');
});

for (const mode of ['duel', 'Conquête']) test(`${mode} : destruction et son journal attendent la reprise`, () => {
  const moba = mode === 'Conquête';
  const { d } = partie(moba);
  d.joueur.invocationNormaleJouee = false;
  if (moba) d.moba.creaturesJouees.joueur = false;
  d.joueur.main = ['vampire-des-braises'];
  const placer = (camp, carte, slot) => moba ? rpgMobaJouerCreature(d, camp, carte, 'left', slot) : rpgJouerCreature(d, camp, carte);
  const src = placer('joueur', 'vampire-des-braises', 0); assert.ok(src.ok, JSON.stringify(src)); src.entite.malInvocation = false;
  d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
  const cible = placer('sorcier', 'chien-du-guet', 0); assert.ok(cible.ok, JSON.stringify(cible));
  d.tour = 'joueur'; const cibleId = cible.entite.id;
  const avant = rpgNombreDestructions(d);
  const r = moba ? rpgMobaActiverCapacite(d, 'joueur', src.entite.id, { cibleId }, { differerResolution: true })
    : rpgActiverCapacite(d, 'joueur', src.entite.id, cibleId, { differerResolution: true });
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.activationDifferee, true);
  assert.ok(d.sorcier.creatures.some(e => e.id === cibleId));
  assert.equal(rpgNombreDestructions(d), avant);
  const suite = moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
  assert.ok(suite.ok, JSON.stringify(suite));
  assert.ok(!d.sorcier.creatures.some(e => e.id === cibleId));
  assert.equal(rpgNombreDestructions(d), avant + 1);
});


test('la fenêtre de réponse ne s’ouvre qu’après le flash', () => {
  const { d, source } = partie();
  d.pvp = true;
  d.sorcier.creatures.push({ id: 'vipere', carteId: 'vipere-de-verre', name: 'Vipère', pv: 3, pvMax: 3, ready: true, malInvocation: false });
  const r = rpgActiverCapacite(d, 'joueur', source.id, null, { differerResolution: true, attendreReponse: true });
  assert.equal(r.activationDifferee, true);
  assert.equal(d.effetCreatureEnAttente, null);
  const suite = rpgReprendreActivationApresFlash(d);
  assert.equal(suite.effetEnAttente, true);
  assert.equal(d.effetCreatureEnAttente.entiteId, source.id);
  assert.equal(source.pv, 1);
});
