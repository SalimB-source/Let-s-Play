import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgBlesserCreature,
  rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite,
  rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('veuve-des-urnes');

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
test('Veuve : activation sans cible, une pièce ; arrivée et Tribut conservés', () => {
  const c = cardById('veuve-des-urnes');
  assert.equal(c.activation.cible, 'aucune');
  assert.deepEqual(c.activation.effet, { type: 'gain-or', amount: 1 });
  assert.equal(c.tribut, 1);
  assert.deepEqual(c.arrivee, { type: 'payer-vie-pioche', amount: 2, pioche: 1 });
  assert.match(texteActivation(c), /Gagnez une pièce d’or/);
});

test('Gardien : Malédiction sans rang affichée, Défenseur conservé, sans Blocage imprimé', () => {
  const c = cardById('gardien-des-sept-sceaux');
  assert.deepEqual([c.cost, c.atk, c.def], [4, 3, 4]);
  assert.deepEqual(c.malediction, { atk: 1, def: 0 });
  assert.equal(c.defenseur, true);
  assert.equal(c.blocage, undefined);
  assert.match(c.text, /Malédiction —.*perdent 1 ATK/);
  assert.equal(pastillesPourCarte(c).find(p => p.cle === 'malediction')?.valeur, null);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : la Veuve fait gagner exactement une pièce au bon camp`, () => {
    const d = partie(moba), v = poser(d, cote, 'veuve-des-urnes');
    d.tour = cote;
    const or = d[cote].or, orAdverse = d[autre(cote)].or;
    const avant = JSON.stringify({ pv: d[cote].pv, main: d[cote].main, atk: v.atk, def: v.def });
    if (moba) assert.ok(rpgMobaChoixActivation(d, cote, v.id).length);
    const r = moba ? rpgMobaActiverCapacite(d, cote, v.id, { cibleId: null }) : rpgActiverCapacite(d, cote, v.id);
    assert.ok(r.ok, JSON.stringify(r));
    if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
    assert.equal(d[cote].or, or + 1);
    assert.equal(d[autre(cote)].or, orAdverse);
    assert.equal(JSON.stringify({ pv: d[cote].pv, main: d[cote].main, atk: v.atk, def: v.def }), avant);
  });
  test(`${mode} : la malédiction affecte seulement les ennemis et se lève à la mort du Gardien`, () => {
    const d = partie(moba), ennemi = poser(d, autre(cote), 'chien-du-guet');
    const allie = poser(d, cote, 'chien-du-guet', 1);
    const g = poser(d, cote, 'gardien-des-sept-sceaux');
    assert.equal(ennemi.atk, cardById('chien-du-guet').atk - 1); assert.equal(ennemi.pv, 2);
    assert.equal(allie.atk, cardById('chien-du-guet').atk); assert.equal(g.atk, 3);
    rpgBlesserCreature(d, cote, g.id, g.pv);
    assert.equal(ennemi.atk, cardById('chien-du-guet').atk); assert.equal(ennemi.pv, 2);
    assert.equal(allie.atk, cardById('chien-du-guet').atk);
  });
}
