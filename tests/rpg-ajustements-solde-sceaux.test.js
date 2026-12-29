import { effetsDetailles } from '../src/games/effetIcons.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite,
  rpgResoudreEffetCreatureEnAttente, rpgReprendreActivationApresFlash, rpgFinDeTour, rpgBlesserCreature, rpgPeutAttaquer, rpgPeutDefendre, rpgPeutActiverCapacite, rpgReglerHasard, rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('scribe-de-la-liste');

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

test('fiches et textes : statistiques, mort du Scarabée, fin de la redondance du Chasseur', () => {
  const scarabee = cardById('scarabee-des-sceaux'), scribe = cardById('scribe-de-la-liste'), chasseur = cardById('chasseur-des-epreuves');
  assert.deepEqual([scarabee.atk, scarabee.def], [1, 1]);
  assert.deepEqual(scarabee.destruction, { type: 'gain-or', amount: 1, pioche: 1 });
  assert.match(scarabee.text, /gagnez une pièce d’or et piochez une carte/);
  assert.deepEqual([scribe.atk, scribe.def], [1, 2]);
  assert.equal(scribe.destruction.type, 'recyclage');
  assert.match(texteActivation(scribe), /Gagnez une pièce d’or/);
  assert.doesNotMatch(texteActivation(scribe), /Piochez/);
  assert.doesNotMatch(chasseur.text, /Effet activé|Une fois par présence/);
  assert.deepEqual(chasseur.croissanceSurvieCombat, { atk: 1, def: 1 });
  assert.equal(chasseur.activation.effet.type, 'combat');
  assert.match(effetsDetailles(chasseur).texte, /survit/);
  assert.match(texteActivation(chasseur), /se bat/);
  const tercio = cardById('tercio-de-cuivre'), sonneur = cardById('sonneur-fele');
  assert.match(texteActivation(tercio), /créature adverse ciblée.*Si elle survit.*une pièce/);
  assert.match(texteActivation(tercio), /zone d’attaque/);
  assert.match(texteActivation(rpgMobaCartePourApercu(tercio)), /colonne physique/);
  assert.match(texteActivation(tercio), /derrière le front/);
  assert.match(texteActivation(sonneur), /Renvoyez dans la main.*créature adverse ciblée dans sa zone d’attaque/);
  assert.match(texteActivation(sonneur), /zone d’attaque/);
  assert.match(texteActivation(rpgMobaCartePourApercu(sonneur)), /colonne physique/);
  assert.match(texteActivation(sonneur), /derrière le front/);
  assert.doesNotMatch(texteActivation(cardById('sonneur-fele')), /première rangée/);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : le Mousse ne produit rien à l’arrivée mais garde son activation`, () => {
    const d = partie(moba), or = d[cote].or;
    const c = poser(d, cote, 'mousse-des-galiotes');
    assert.equal(d[cote].or, or - cardById(c.carteId).cost);
    assert.equal(cardById(c.carteId).arrivee, undefined);
    const avant = d[cote].or;
    activer(d, cote, c, null);
    assert.equal(d[cote].or, avant + 1);
  });
  test(`${mode} : le Scribe produit une pièce sans piocher`, () => {
    const d = partie(moba), c = poser(d, cote, 'scribe-de-la-liste');
    d[cote].deck = ['papyrus']; const or = d[cote].or;
    activer(d, cote, c, null);
    assert.equal(d[cote].or, or + 1); assert.deepEqual(d[cote].deck, ['papyrus']);
    assert.deepEqual(d[cote].main, []);
  });
  test(`${mode} : le Scarabée mort donne une pièce et une carte exactement une fois`, () => {
    const d = partie(moba), c = poser(d, cote, 'scarabee-des-sceaux');
    d[cote].deck = ['papyrus']; const or = d[cote].or, orAdv = d[autre(cote)].or;
    rpgBlesserCreature(d, cote, c.id, 1);
    if (d.effetCreatureEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
    assert.equal(d[cote].or, or + 1); assert.deepEqual(d[cote].main, ['papyrus']);
    assert.equal(d[autre(cote)].or, orAdv);
    assert.ok(!d[cote].creatures.some(e => e.id === c.id));
    rpgBlesserCreature(d, cote, c.id, 1);
    assert.equal(d[cote].or, or + 1); assert.deepEqual(d[cote].main, ['papyrus']);
  });
  for (const survit of [false, true]) test(`${mode} : Tercio combat simultanément, pièce seulement s’il ${survit ? 'survit' : 'meurt : non'}`, () => {
    const d = partie(moba), a = poser(d, cote, 'tercio-de-cuivre'), b = poser(d, autre(cote), 'archere-des-remparts-d-ocre', moba ? 0 : 4);
    b.atk = survit ? 2 : 5; const pv = b.pv, or = d[cote].or;
    activer(d, cote, a, b);
    assert.equal(b.pv, pv - 1);
    assert.equal(a.pv, 4 - b.atk);
    assert.equal(d[cote].or, or + (survit ? 1 : 0));
    assert.equal(d[cote].creatures.some(e => e.id === a.id), survit);
  });
  test(`${mode} : Sonneur renvoie une créature derrière le front malgré une créature devant`, () => {
    const d = partie(moba), a = poser(d, cote, 'sonneur-fele');
    const b = poser(d, autre(cote), 'archere-des-remparts-d-ocre', moba ? 0 : 4);
    const front = poser(d, autre(cote), 'chien-du-guet', moba ? 1 : 0);
    d.tour = cote;
    assert.ok(rpgCiblesActivationLegales(d, cote, a.id).includes(b.id));
    activer(d, cote, a, b);
    assert.ok(d[autre(cote)].main.includes(b.carteId));
    assert.ok(d[autre(cote)].creatures.some(e => e.id === front.id));
  });
}

test('Tercio : une cible sortie de la zone pendant le flash ne rapporte pas d’or', () => {
  const d = partie(), a = poser(d, 'joueur', 'tercio-de-cuivre'), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur'; const or = d.joueur.or;
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.emplacement = 3;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.equal(d.joueur.or, or); assert.equal(a.pv, 4); assert.equal(b.pv, 2);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${moba ? 'Conquête' : 'Duel'} ${cote} : une parade empêche le combat du Tercio et son gain d’or`, () => {
    const d = partie(moba), a = poser(d, cote, 'tercio-de-cuivre'), b = poser(d, autre(cote), 'chien-du-guet');
    b.bouclier = 1; const or = d[cote].or, pv = b.pv;
    activer(d, cote, a, b);
    assert.equal(d[cote].or, or); assert.equal(a.pv, 4); assert.equal(b.pv, pv);
    assert.equal(b.bouclier, 0);
  });
}

test('Sonneur : une cible sortie de la zone pendant le flash n’est pas renvoyée', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele'), b = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true }).ok);
  b.emplacement = 3;
  assert.ok(rpgReprendreActivationApresFlash(d).dissipe);
  assert.ok(d.sorcier.creatures.some(e => e.id === b.id));
  assert.ok(!d.sorcier.main.includes(b.carteId));
});
