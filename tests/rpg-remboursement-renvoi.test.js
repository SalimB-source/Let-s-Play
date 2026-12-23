import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ASCENSION_CARDS } from '../src/games/rpgAscensionCards.js';
import { cardById } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgBlesserCreature, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaActiverCapacite, rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreRecherche, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { consommerSortiesCimetiere } from '../src/games/rpgCimetiereAnimation.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';

function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp: true, rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const s of ['joueur', 'sorcier']) { d[s].or = 100; d[s].main = []; d[s].deck = []; d[s].manaChoixEnAttente = null; }
  return d;
}
function poser(d, side, id, slot = 0) {
  d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, slot < 2 ? 'left' : 'center', slot < 2 ? slot : 0) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
/** Renvoi par l'effet activé du Sorcier du ressac noir, sans compter son prix. */
function renvoyer(d, side, cible) {
  const or = d[side].or;
  const sorcier = poser(d, side, 'sorcier-du-ressac-noir');
  Object.assign(sorcier, { ready: true, malInvocation: false, interditePremierTour: false });
  d[side].or = or;
  if (d.moba) return rpgMobaActiverCapacite(d, side, sorcier.id, { cibleId: cible.id }).ok;
  return rpgActiverCapacite(d, side, sorcier.id, cible.id).ok;
}
function choisir(d, side, id) {
  const choix = rpgCartesRenfortChoisi(d, side).find(c => c.id === id && c.admissible);
  assert.ok(choix);
  const r = d.moba ? rpgMobaResoudreRecherche(d, side, id, choix.index) : rpgResoudreRenfortChoisi(d, side, choix.index);
  assert.ok(r.ok, JSON.stringify(r));
}

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const adversaire = cote === 'joueur' ? 'sorcier' : 'joueur';
  const mode = `${moba ? 'Conquête' : 'Duel'}, ${cote}`;
  test(`retour ciblé, coût impair, propriétaire et événement d’or (${mode})`, () => {
    const d = partie(moba);
    const cible = poser(d, adversaire, 'scalde-des-runes');
    const avant = d[adversaire].or; const gains = d.gainsOr;
    assert.equal(renvoyer(d, cote, cible), true);
    assert.ok(d[adversaire].main.includes(cible.carteId));
    assert.equal(d[adversaire].or, avant + 1); // coût imprimé 3 → 1
    assert.equal(d.gainsOr, gains + 1);
    assert.ok(d.log.some(l => /1 pièce d’or.*retour en main de Scalde/.test(l)));
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
    else assert.equal(rpgPvpVue(d, adversaire).joueur.or, avant + 1);
  });
  test(`recyclage depuis le cimetière et choix du Convoi (${mode})`, () => {
    const d = partie(moba); d[cote].cimetiere = ['dune-marchante'];
    const gainsInitiaux = d.gainsOr;
    poser(d, cote, 'faussoyeur-des-dunes');
    assert.equal(d.gainsOr, gainsInitiaux);
    assert.deepEqual(consommerSortiesCimetiere(d), [{ cote, carteId: 'dune-marchante', destination: 'main', entiteId: null }]);
    assert.equal(d[cote].or, 100 - cardById('faussoyeur-des-dunes').cost);
    assert.ok(d[cote].main.includes('dune-marchante'));
    d[cote].cimetiere = ['ureus-du-seuil'];
    poser(d, cote, 'convoi-des-dunes', 1);
    const avant = d[cote].or, gains = d.gainsOr; choisir(d, cote, 'ureus-du-seuil');
    assert.equal(d[cote].or, avant);
    assert.equal(d.gainsOr, gains);
    assert.ok(d[cote].main.includes('ureus-du-seuil'));
    assert.ok(!d[cote].cimetiere.includes('ureus-du-seuil'));
    assert.deepEqual(consommerSortiesCimetiere(d), [{ cote, carteId: 'ureus-du-seuil', destination: 'main', entiteId: null }]);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('retour de zone : remboursement individuel sur le coût imprimé, dans les deux camps', () => {
  const d = partie(true);
  const allie = poser(d, 'joueur', 'chien-du-guet');
  const pair = poser(d, 'sorcier', 'dune-marchante');
  const impair = poser(d, 'sorcier', 'scalde-des-runes', 1);
  const j = d.joueur.or, s = d.sorcier.or, gains = d.gainsOr;
  poser(d, 'joueur', 'leviathan', 1);
  assert.equal(d.joueur.or, j - cardById('leviathan').cost + 1);
  assert.equal(d.sorcier.or, s + 2 + 1, JSON.stringify(d.log));
  assert.equal(d.gainsOr, gains + 3);
  assert.ok(d.joueur.main.includes(allie.carteId) && d.sorcier.main.includes(pair.carteId) && d.sorcier.main.includes(impair.carteId));
});

test('un jeton qui cesse d’exister ne rapporte rien', () => {
  const d = partie();
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  cible.jeton = true;
  const avant = d.sorcier.or, gains = d.gainsOr;
  poser(d, 'joueur', 'leviathan');
  assert.equal(d.sorcier.or, avant); assert.equal(d.gainsOr, gains);
  assert.ok(!d.sorcier.main.includes('chien-du-guet'));
});

test('une protection empêche le renvoi et donc le remboursement', () => {
  const d = partie();
  const cible = poser(d, 'sorcier', 'scalde-des-runes');
  cible.protectionSortsContre = ['eau'];
  const avant = d.sorcier.or, gains = d.gainsOr;
  assert.equal(renvoyer(d, 'joueur', cible), false);
  assert.equal(d.sorcier.or, avant); assert.equal(d.gainsOr, gains);
  assert.ok(d.sorcier.creatures.includes(cible));
});

test('le renvoi d’un capteur rembourse chaque propriétaire pour sa propre carte', () => {
  const d = partie(); const prisonniere = poser(d, 'sorcier', 'chien-du-guet');
  d.tour = 'joueur'; d.joueur.invocationNormaleJouee = false; d.joueur.main.push('cotre-de-course');
  const capture = rpgJouerCreature(d, 'joueur', 'cotre-de-course', prisonniere.id);
  assert.ok(capture.ok && capture.entite.enCale, JSON.stringify(capture));
  const j = d.joueur.or, s = d.sorcier.or, gains = d.gainsOr;
  assert.equal(renvoyer(d, 'sorcier', capture.entite), true);
  assert.ok(d.joueur.main.includes('cotre-de-course'));
  assert.ok(d.sorcier.main.includes('chien-du-guet'));
  assert.equal(d.joueur.or, j + 1); assert.equal(d.sorcier.or, s + 1);
  assert.equal(d.gainsOr, gains + 2);
});

test('un jeton libéré de la cale ne devient pas une carte en main', () => {
  const d = partie(); const chien = poser(d, 'sorcier', 'chien-du-guet');
  chien.jeton = true;
  d.tour = 'joueur'; d.joueur.invocationNormaleJouee = false; d.joueur.main.push('cotre-de-course');
  const capture = rpgJouerCreature(d, 'joueur', 'cotre-de-course', chien.id);
  assert.ok(capture.ok && capture.entite.enCale);
  const avant = d.sorcier.or;
  assert.equal(renvoyer(d, 'sorcier', capture.entite), true);
  assert.ok(!d.sorcier.main.includes('chien-du-guet')); assert.equal(d.sorcier.or, avant);
});

test('une carte de coût 1 ne rapporte aucune pièce', () => {
  const d = partie(); const cible = poser(d, 'sorcier', 'mousse-des-galiotes');
  const avant = d.sorcier.or, gains = d.gainsOr;
  assert.equal(renvoyer(d, 'joueur', cible), true);
  assert.ok(d.sorcier.main.includes('mousse-des-galiotes'));
  assert.equal(d.sorcier.or, avant); assert.equal(d.gainsOr, gains);
});

test('une Ascension retournant dans sa réserve ne rembourse pas', () => {
  const d = partie();
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  const id = RPG_ASCENSION_CARDS[0].id;
  cible.carteId = id;
  d.sorcier.reserveAscension = d.sorcier.reserveAscension.filter(x => x !== id);
  const avant = d.sorcier.or, gains = d.gainsOr;
  poser(d, 'joueur', 'leviathan');
  assert.ok(d.sorcier.reserveAscension.includes(id));
  assert.ok(!d.sorcier.main.includes(id));
  assert.equal(d.sorcier.or, avant); assert.equal(d.gainsOr, gains);
});

test('le Scribe rend aussi une carte du cimetière lorsqu’il meurt', () => {
  const d = partie(); const e = poser(d, 'joueur', 'scribe-de-la-liste');
  d.joueur.cimetiere = ['dune-marchante']; const avant = d.joueur.or, gains = d.gainsOr;
  rpgBlesserCreature(d, 'joueur', e.id, 100);
  assert.ok(d.joueur.main.includes('dune-marchante'));
  assert.equal(d.joueur.or, avant); assert.equal(d.gainsOr, gains);
});

test('les recherches dans le deck ne remboursent pas une carte piochée', () => {
  const d = partie(); d.joueur.deck = ['rapport-du-greffier'];
  poser(d, 'joueur', 'dune-marchante');
  const avant = d.joueur.or, gains = d.gainsOr;
  choisir(d, 'joueur', 'rapport-du-greffier');
  assert.equal(d.joueur.or, avant); assert.equal(d.gainsOr, gains);
});

test('l’effet activé utilise le coût imprimé et non le surcoût d’arme', () => {
  const d = partie(); const cible = poser(d, 'sorcier', 'scalde-des-runes');
  const sonneur = poser(d, 'joueur', 'sonneur-fele');
  cible.coutBonusArme = 5; // La carte coûte toujours 3 sur sa fiche.
  sonneur.ready = true; sonneur.malInvocation = false; sonneur.interditePremierTour = false;
  const avant = d.sorcier.or;
  const r = rpgActiverCapacite(d, 'joueur', sonneur.id, cible.id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(d.sorcier.or, avant + 1);
});

test('toutes les fiches de renvoi et leur lecture affichent la règle', () => {
  for (const id of ['rais-de-la-galiote','sonneur-fele','leviathan','traqueur-des-nuits-sans-lune','le-cavalier-sans-nom','le-cavalier-de-vapeur','tour-des-flots','sphere-de-rotation','ressac','courant-de-retour','ressac-de-la-lune-noire']) {
    const c = cardById(id); assert.ok(c, id);
    assert.match(c.text, /moitié du coût imprimé.*arrondie à l’inférieur/u, id);
    assert.match(effetsDetailles(c).texte, /moitié du coût imprimé.*arrondie à l’inférieur/u, id);
  }
  for (const id of ['sonneur-fele', 'sorcier-du-ressac-noir']) {
    assert.match(texteActivation(cardById(id)), /moitié du coût imprimé.*arrondie à l’inférieur/u, id);
  }
});

test('les retours du cimetière ne promettent plus de remboursement', () => {
  for (const id of ['convoi-des-dunes', 'faussoyeur-des-dunes', 'scribe-de-la-liste']) {
    assert.match(cardById(id).text, /ne rapporte pas d’or/, id);
    assert.doesNotMatch(effetsDetailles(cardById(id)).texte, /moitié du coût/, id);
  }
});

for (const moba of [false, true]) test(`Convoi : une Ascension revient à sa réserve, sans or (${moba ? 'Conquête' : 'Duel'})`, () => {
  const d = partie(moba);
  const carte = RPG_ASCENSION_CARDS.find(c => c.element === 'sable' || c.colors?.includes('sable'));
  assert.ok(carte);
  d.joueur.reserveAscension = d.joueur.reserveAscension.filter(id => id !== carte.id);
  d.joueur.cimetiere = [carte.id];
  poser(d, 'joueur', 'convoi-des-dunes');
  const or = d.joueur.or, gains = d.gainsOr;
  choisir(d, 'joueur', carte.id);
  assert.ok(d.joueur.reserveAscension.includes(carte.id));
  assert.ok(!d.joueur.main.includes(carte.id));
  assert.deepEqual(d.joueur.cimetiere, []);
  assert.equal(d.joueur.or, or); assert.equal(d.gainsOr, gains);
  assert.deepEqual(consommerSortiesCimetiere(d), []);
});
