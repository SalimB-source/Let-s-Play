import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_SOLEIL_ROUGE_SET_ID } from '../src/games/rpgSoleilRouge.js';
import { RPG_DECKS_ARCHETYPES, cardById, cardReceivesResonance } from '../src/games/rpgCards.js';
import { COLLECTION_DEPART, carteReveleePar } from '../src/games/rpgCollection.js';
import { rpgBlesserCreature, rpgAttaquerCreature, rpgResonanceEnJeu, rpgBonusResonance, rpgLancerAttaque, rpgActionsEtat } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

function duelTest(rng = () => 0.5) {
  const duel = rpgNouveauDuel({
    joueurDeck: Array(40).fill('montagne'), sorcierDeck: Array(40).fill('montagne'), rng,
  });
  for (const cote of ['joueur', 'sorcier']) {
    duel[cote].mana = { braise: 100, eau: 100, sable: 100, neige: 100 };
  }
  return duel;
}
function jouer(duel, cote, id, cibleId = null) {
  duel[cote].main.push(id);
  quotaLibre(duel, cote); // scène préparée, pas une seconde invocation du tour
  let resultat = rpgJouerCreature(duel, cote, id, cibleId);
  if (!resultat.ok && resultat.raison === 'cible') {
    const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
    const carte = cardById(id);
    if (carte?.arrivee?.type === 'degats' && carte.arrivee.cible === 'creature') {
      const adversaires = duel[adv].creatures;
      const cible = adversaires[adversaires.length - 1] ?? adversaires[0];
      if (cible) resultat = rpgJouerCreature(duel, cote, id, cible.id);
    }
  }
  assert.equal(resultat.ok, true, `${id} ${resultat.raison ?? ''}`.trim());
  if (id === 'seigneur-des-machoires') Object.assign(resultat.entite, { tenaciteDisponible: false, tribut: 0 });
  return resultat.entite;
}
function jouerTojiroSurSonTour(duel, cote) {
  // Ces tests préparent le camp adverse avant de simuler son attaque : Tojiro
  // doit désormais être posé sur son propre tour, sauf Embuscade avec un Djinn.
  const tour = duel.tour;
  duel.tour = cote;
  try { return jouer(duel, cote, 'tojiro-le-pourfendeur'); }
  finally { duel.tour = tour; }
}

test('le rōnin garde Rapidité et le tengu combine Envol et Résonance', () => {
  const duel = duelTest();
  assert.equal(jouer(duel, 'joueur', 'ronin-du-soleil-rouge').ready, true);
  const avant = duel.joueur.main.length;
  const tengu = jouer(duel, 'joueur', 'tengu-du-mont-ardent');
  assert.equal(tengu.envol, true);
  assert.equal(duel.joueur.main.length, avant, 'aucune pioche à l’arrivée');
  assert.deepEqual([tengu.atk, tengu.def], [2, 3]);
});

test('la Résonance samouraï se cumule dans les deux camps, sans toucher les autres types ni la Neige', () => {
  const duel = duelTest();
  const ami = jouer(duel, 'joueur', 'samourai-du-torii');
  const adverse = jouer(duel, 'sorcier', 'samourai-du-torii');
  // Ashigaru, Rōnin et Onna-musha sont des Samouraïs : ils reçoivent la Résonance.
  const samourais = [
    jouer(duel, 'joueur', 'ashigaru-des-braises'),
    jouer(duel, 'joueur', 'ronin-du-soleil-rouge'),
    jouer(duel, 'joueur', 'onna-musha-des-cendres'),
  ];
  const exclus = [
    jouer(duel, 'sorcier', 'oni-de-la-fournaise'),
    jouer(duel, 'sorcier', 'chien-du-guet'),
  ];
  const neige = jouer(duel, 'joueur', 'loup-des-neiges');
  const tengu = jouer(duel, 'joueur', 'tengu-du-mont-ardent');
  assert.equal(rpgResonanceEnJeu(duel, 'samourai'), 3);
  for (const entite of samourais) assert.equal(entite.resonance, 3, entite.name);
  assert.equal(rpgResonanceEnJeu(duel, 'braise'), 0);
  // Chaque Shogun (2/2) reçoit les trois sources, lui compris : +3/+3.
  assert.deepEqual([ami.atk, ami.def], [5, 5]);
  assert.deepEqual([adverse.atk, adverse.def], [5, 5]);
  assert.equal(tengu.resonance, 0, 'le Tengu n’est pas de type Samouraï');
  for (const entite of exclus) assert.equal(entite.resonance, 0, entite.name);
  assert.equal(neige.resonance, 0);
  const kagutsuchi = jouer(duel, 'sorcier', 'kagutsuchi-flamme-originelle');
  assert.equal(rpgResonanceEnJeu(duel, 'samourai'), 3);
  for (const entite of samourais) assert.equal(entite.resonance, 3, entite.name);
  assert.deepEqual([ami.atk, ami.def], [5, 5]);
  assert.deepEqual([adverse.atk, adverse.def], [5, 5]);
  assert.equal(kagutsuchi.resonance, 0, 'le Kami n’est pas de type Samouraï');
  jouer(duel, 'joueur', 'valkyrie-au-corbeau');
  assert.equal(rpgResonanceEnJeu(duel, 'viking'), 0, 'la Valkyrie ne porte plus de Résonance viking');
  assert.equal(neige.resonance, 0, 'la Neige ne reçoit aucune Résonance dans ce duel');
  assert.equal(ami.resonance, 3, 'le Shogun compte sa propre source');
  for (const entite of exclus) assert.equal(entite.resonance, 0, entite.name);
  assert.equal(rpgBonusResonance(duel, { kind: 'creature', element: 'neige', typeLine: 'Créature — Samouraï' }), 3, 'seule la tribu compte pour un Samouraï');
  assert.ok(duel.log.some((ligne) => ligne.startsWith('La Résonance samouraï')));
  assert.ok(!duel.log.some((ligne) => ligne.startsWith('La Résonance renforce la Braise')));
});

test('la Résonance samouraï suit le sous-type imprimé, pas le nom ni la couleur', () => {
  assert.equal(cardReceivesResonance({ kind: 'creature', element: 'eau', typeLine: 'Créature — Humain · Samouraï' }, 'samourai'), true);
  assert.equal(cardReceivesResonance({ kind: 'creature', element: 'braise', name: 'Samouraï imaginaire', typeLine: 'Créature — Oni' }, 'samourai'), false);
  assert.equal(cardReceivesResonance({ kind: 'magie', element: 'braise', typeLine: 'Sorcellerie — Samouraï' }, 'samourai'), false);
  for (const id of ['samourai-du-torii', 'tengu-du-mont-ardent']) {
    assert.equal(cardById(id).resonanceTribu, 'samourai');
    assert.match(cardById(id).text, /Résonance samouraï/);
    assert.match(cardById(id).text, /type Samouraï/);
  }
  assert.equal(cardById('kagutsuchi-flamme-originelle').resonanceTribu, undefined);
  assert.doesNotMatch(cardById('kagutsuchi-flamme-originelle').text, /Résonance samouraï/);
});

test('Harakiri tire au hasard parmi tous les adversaires vivants, jamais les alliés', () => {
  for (const [rng, attendu] of [[() => 0, 0], [() => 0.5, 1], [() => 0.99, 2]]) {
    const duel = duelTest(rng);
    const honneur = jouer(duel, 'joueur', 'hatamoto-des-cendres');
    const allie = jouer(duel, 'joueur', 'chien-du-guet');
    const cibles = Array.from({ length: 3 }, () => jouer(duel, 'sorcier', 'drakkar-a-tete-de-dragon'));
    rpgBlesserCreature(duel, 'joueur', honneur.id, 10, 'eau');
    assert.deepEqual(cibles.map((c) => c.def), [0, 1, 2].map((i) => i === attendu ? 5 : 6));
    assert.equal(allie.def, 2);
    assert.equal(duel.sorcier.pv, 25);
    assert.equal(duel.log.filter((ligne) => ligne.startsWith('Harakiri')).length, 1);
  }
});

test('Harakiri inflige 1 dégât quelle que soit la rareté et fonctionne dans les deux camps', () => {
  // L'Oni de la fournaise n'a plus de Harakiri : sa mort ne frappe personne.
  for (const [id, montant] of [['ashigaru-des-braises', 1], ['oni-de-la-fournaise', 0], ['hatamoto-des-cendres', 1], ['ronin-du-soleil-rouge', 1], ['samourai-du-torii', 1]]) {
    for (const cote of ['joueur', 'sorcier']) {
      const duel = duelTest();
      const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
      const mort = jouer(duel, cote, id);
      const cible = jouer(duel, adverse, 'seigneur-des-machoires');
      const avant = cible.def;
      rpgBlesserCreature(duel, cote, mort.id, 20, 'eau');
      assert.equal(cible.def, avant - montant, `${cote} ${id}`);
    }
  }
});

test('sans créature adverse, Harakiri frappe le sorcier adverse', () => {
  for (const cote of ['joueur', 'sorcier']) {
    const duel = duelTest();
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    const hatamoto = jouer(duel, cote, 'hatamoto-des-cendres');
    rpgBlesserCreature(duel, cote, hatamoto.id, 20, 'eau');
    assert.equal(duel[adverse].pv, 24);
    assert.match(duel.log.at(-1), /Harakiri : Hatamoto des cendres inflige 1 dégât au sorcier/);
  }
});

test('les victimes simultanées sont retirées avant les tirages du Harakiri', () => {
  const duel = duelTest(() => 0);
  const attaquant = jouer(duel, 'joueur', 'hatamoto-des-cendres');
  const bloqueur = jouer(duel, 'sorcier', 'hatamoto-des-cendres');
  const survivant = jouer(duel, 'sorcier', 'drakkar-a-tete-de-dragon');
  attaquant.ready = true;
  assert.equal(rpgLancerAttaque(duel, 'joueur', [attaquant.id], { [attaquant.id]: bloqueur.id }).ok, true);
  assert.equal(survivant.def, 5);
  assert.equal(duel.joueur.creatures.length, 0);
  assert.deepEqual(duel.sorcier.creatures.map((c) => c.id), [survivant.id]);
});


test('les actions d’état déclenchent Harakiri une seule fois pour une créature morte', () => {
  const duel = duelTest();
  const mort = jouer(duel, 'joueur', 'samourai-du-torii');
  const cible = jouer(duel, 'sorcier', 'seigneur-des-machoires');
  mort.pv = 0;
  mort.def = 0;
  assert.equal(rpgActionsEtat(duel), 1);
  assert.equal(cible.def, 5);
  assert.equal(rpgActionsEtat(duel), 0);
  assert.equal(duel.joueur.cimetiere.filter((id) => id === 'samourai-du-torii').length, 1);
});

test('Harakiri fonctionne aussi après un aller-retour JSON de la partie', () => {
  let duel = duelTest();
  const mort = jouer(duel, 'joueur', 'hatamoto-des-cendres');
  const cible = jouer(duel, 'sorcier', 'seigneur-des-machoires');
  duel = JSON.parse(JSON.stringify(duel));
  rpgBlesserCreature(duel, 'joueur', mort.id, 20, 'eau');
  assert.equal(duel.sorcier.creatures.find((c) => c.id === cible.id).def, 5);
});


test('le Cavalier des deux sabres est mythique, rapide, samouraï et porte Harakiri', () => {
  const carte = cardById('cavalier-des-deux-sabres');
  assert.equal(carte.rarity, 'mythique');
  assert.equal(carte.honneur, 1);
  assert.equal(carte.rapidite, true);
  assert.equal(cardReceivesResonance(carte, 'samourai'), true);
  assert.deepEqual([carte.cost, carte.atk, carte.def], [6, 5, 4]);
  const deck = RPG_DECKS_ARCHETYPES.find((d) => d.id === RPG_SOLEIL_ROUGE_SET_ID);
  assert.equal(deck.cardIds.filter((id) => id === carte.id).length, 0, 'la mythique non-signature reste au Souk');
  assert.equal(COLLECTION_DEPART.includes(carte.id), false);
  assert.equal(carteReveleePar(carte.id).etageId, 'sables-3');
  const duel = duelTest();
  jouer(duel, 'joueur', 'tengu-du-mont-ardent');
  const cavalier = jouer(duel, 'joueur', carte.id);
  assert.equal(cavalier.ready, true);
  assert.deepEqual([cavalier.atk, cavalier.def], [6, 5]);
  const cible = jouer(duel, 'sorcier', 'seigneur-des-machoires');
  rpgBlesserCreature(duel, 'joueur', cavalier.id, 20, 'eau');
  assert.equal(cible.def, 5, 'Harakiri à la mort');
});


test('Orochi est un serpent 7/8 pour 8 et crée deux Petits Orochi 4/4 à sa mort dans son camp', () => {
  const carte = cardById('orochi');
  assert.deepEqual([carte.cost, carte.atk, carte.def], [8, 7, 8]);
  assert.match(carte.typeLine, /Serpent/);
  assert.equal(cardReceivesResonance(carte, 'samourai'), false);
  assert.equal(carteReveleePar(carte.id).etageId, 'sables-3');
  for (const cote of ['joueur', 'sorcier']) {
    const duel = duelTest();
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    const cible = jouer(duel, adverse, 'seigneur-des-machoires');
    const defenseAvant = cible.def;
    const orochi = jouer(duel, cote, 'orochi');
    assert.equal(orochi.honneur, 0);
    rpgBlesserCreature(duel, cote, orochi.id, 8, 'eau');
    assert.equal(cible.def, defenseAvant, 'Orochi ne déclenche plus Harakiri');
    const petits = duel[cote].creatures;
    assert.equal(petits.length, 2);
    assert.notEqual(petits[0].id, petits[1].id);
    for (const petit of petits) {
      assert.equal(petit.carteId, 'petit-orochi');
      assert.equal(petit.jeton, true);
      assert.deepEqual([petit.atk, petit.def, petit.pvMax], [4, 4, 4]);
      assert.equal(petit.malInvocation, true);
    }
    assert.ok(duel[cote].cimetiere.includes('orochi'));
    rpgActionsEtat(duel);
    assert.equal(duel[cote].creatures.length, 2, 'aucune création en double');
    rpgBlesserCreature(duel, cote, petits[0].id, 4, 'eau');
    assert.equal(duel[cote].creatures.length, 1, 'le petit ne crée pas de descendants');
  }
});


test('Contre-attaque : une capacité qui cible Tojiro se paie sur la créature qui la porte', () => {
  const duel = duelTest();
  const tojiro = jouerTojiroSurSonTour(duel, 'sorcier');
  duel.joueur.main.push('tour-de-braise');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'tour-de-braise', tojiro.id).ok, true);
  assert.equal(tojiro.pv, 4, 'l’arrivée inflige son dégât');
  assert.equal(duel.joueur.creatures.some((entite) => entite.carteId === 'tour-de-braise'), false,
    'la Tour de Braise encaisse la Contre-attaque et meurt');
  assert.equal(duel.joueur.pv, 25, 'un effet de créature ne touche jamais le sorcier');
});
