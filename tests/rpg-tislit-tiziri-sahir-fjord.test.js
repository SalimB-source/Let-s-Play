import { effetsDetailles } from '../src/games/effetIcons.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, carteAdmissibleRechercheDeck } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgBlesserCreature, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgReglerHasard, rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaCandidatsRecherche, rpgMobaResoudreRecherche, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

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
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible?.id ?? null, ...options })
    : rpgActiverCapacite(d, cote, source.id, cible?.id ?? null, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
  return r;
}

test('fiches : Tislit sans Attaque ciblée, autres mots-clés conservés', () => {
  const c = cardById('tislit-des-aures');
  assert.equal(c.coupRapide, undefined); assert.equal(c.distance, true);
  assert.deepEqual(c.coupCritique, { chance: .08, fois: 2 });
  assert.doesNotMatch(c.text, /Attaque ciblée|sans riposte/);
});
test('Tiziri : filtre de sort de coût 3 ou moins, sans les créatures ni armes', () => {
  const c = cardById('tiziri-du-djurdjura'), e = c.arrivee;
  assert.match(c.text, /un sort de coût 3 ou moins/);
  for (const id of ['rapport-du-greffier', 'essor-des-dragons']) assert.equal(carteAdmissibleRechercheDeck(id, e), true, id);
  for (const id of ['confluence-des-etincelles', 'scalde-des-runes', 'chien-du-guet', 'hache-du-faucheur']) assert.equal(carteAdmissibleRechercheDeck(id, e), false, id);
});
test('Sahir et Gardien : nouveaux effets et descriptions', () => {
  const s = cardById('sahir-des-braises'), g = cardById('gardien-viking-du-fjord');
  assert.equal(s.arrivee, undefined); assert.equal(s.combat, undefined); assert.equal(s.distance, true);
  assert.match(texteActivation(s), /un Djinn de coût 4 ou moins choisi dans votre deck/);
  assert.equal(g.activation.sortAssocie, undefined);
  assert.deepEqual(g.activation.effet, { type: 'degats', amount: 2, cible: 'creature', gel: true });
  assert.match(texteActivation(g), /2 dégâts.*la gèle/);
  assert.equal(g.defenseur, true); assert.equal(g.furie, 1);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : Tislit en jeu n’a plus Attaque ciblée`, () => {
    const d = partie(moba), c = poser(d, cote, 'tislit-des-aures');
    assert.equal(Boolean(c.coupRapide), false); assert.equal(c.distance, true);
  });
  test(`${mode} : Tiziri cherche un sort admissible dans tout le deck`, () => {
    const d = partie(moba);
    d[cote].deck = ['scalde-des-runes', 'rapport-du-greffier', 'confluence-des-etincelles', 'essor-des-dragons', 'chien-du-guet'];
    poser(d, cote, 'tiziri-du-djurdjura');
    const candidats = moba ? rpgMobaCandidatsRecherche(d, cote) : rpgCartesRenfortChoisi(d, cote).map(c => c.id);
    assert.deepEqual(new Set(candidats), new Set(['rapport-du-greffier', 'essor-des-dragons']));
    const avant = JSON.stringify(d);
    const mauvais = moba ? rpgMobaResoudreRecherche(d, cote, 'confluence-des-etincelles') : rpgResoudreRenfortChoisi(d, cote, 2);
    assert.equal(mauvais.ok, false); assert.equal(JSON.stringify(d), avant);
    const or = d[cote].or;
    const r = moba ? rpgMobaResoudreRecherche(d, cote, 'essor-des-dragons') : rpgResoudreRenfortChoisi(d, cote, 3);
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual(d[cote].main, ['essor-des-dragons']);
    assert.ok(!d[cote].deck.includes('essor-des-dragons'));
    assert.equal(d[cote].or, or);
  });
  test(`${mode} : Sahir ne pioche plus à l’arrivée et invoque un Djinn de coût 4 sans le payer`, () => {
    const d = partie(moba);
    d[cote].deck = ['chien-du-guet', 'djinn-du-dernier-brasier', 'djinn-des-braises-voilees', 'ifrit-des-ergs'];
    const a = poser(d, cote, 'sahir-des-braises');
    assert.equal(d[cote].deck.length, 4); assert.deepEqual(d[cote].main, []);
    const or = d[cote].or;
    activer(d, cote, a, null);
    const candidats = rpgCartesRenfortChoisi(d, cote).filter(c => c.admissible);
    assert.deepEqual(new Set(candidats.map(c => c.id)), new Set(['djinn-du-dernier-brasier', 'djinn-des-braises-voilees']));
    const r = moba ? rpgMobaResoudreRecherche(d, cote, 'djinn-du-dernier-brasier') : rpgResoudreRenfortChoisi(d, cote, 1);
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(d[cote].creatures.some(e => e.carteId === 'djinn-du-dernier-brasier'));
    assert.equal(d[cote].or, or);
    assert.ok(!d[cote].deck.includes('djinn-du-dernier-brasier'));
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} : le Gardien inflige deux dégâts puis gèle la cible survivante`, () => {
    const d = partie(moba), a = poser(d, cote, 'gardien-viking-du-fjord'), b = poser(d, autre(cote), 'gardien-viking-du-fjord');
    const pv = b.pv;
    activer(d, cote, a, b);
    assert.equal(b.pv, pv - 2); assert.ok(b.gelToursRestants > 0);
    assert.equal(a.pv, 4);
  });
  test(`${mode} : une parade bloque les deux dégâts et le gel`, () => {
    const d = partie(moba), a = poser(d, cote, 'gardien-viking-du-fjord'), b = poser(d, autre(cote), 'gardien-viking-du-fjord');
    b.bouclier = 1;
    activer(d, cote, a, b);
    assert.equal(b.pv, 4); assert.equal(b.gelToursRestants, 0); assert.equal(b.bouclier, 0);
  });
}

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : Tiziri sans sort admissible n’ouvre pas de choix vide`, () => {
  const d = partie(moba);
  d.joueur.deck = ['scalde-des-runes', 'confluence-des-etincelles'];
  poser(d, 'joueur', 'tiziri-du-djurdjura');
  assert.ok(!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente);
  assert.deepEqual(d.joueur.main, []);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : le Sahir peut terminer sans invocation si aucun Djinn n’est disponible`, () => {
  const d = partie(moba), s = poser(d, 'joueur', 'sahir-des-braises');
  d.joueur.deck = ['chien-du-guet'];
  activer(d, 'joueur', s, null);
  const r = moba ? rpgMobaResoudreRecherche(d, 'joueur', null) : rpgResoudreRenfortChoisi(d, 'joueur', null);
  // Le moteur peut déjà avoir dissipé le choix sans candidat.
  assert.ok(r.ok || (!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente));
  assert.deepEqual(d.joueur.deck, ['chien-du-guet']);
  assert.equal(d.joueur.creatures.length, 1);
});
