import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { choisirCibleAutoIA } from '../src/games/rpgAI.js';
import { rpgBlesserCreature, rpgFinDeTour, rpgJouerCreature, rpgReglerHasard, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce } from '../src/games/rpgDuel.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';

function partie(contexte, carteForte = 'ashigaru-des-braises') {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel);
  duel.sorcier.main = ['gardienne-des-portes-de-sable'];
  const faible = rpgJouerCreature(duel, 'sorcier', 'gardienne-des-portes-de-sable').entite;
  assert.ok(faible); faible.pv = faible.def = 1;
  rpgFinDeTour(duel);
  let menace = null;
  if (contexte !== 'aucune') {
    duel.joueur.main = ['ashigaru-des-braises'];
    menace = rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises').entite;
    assert.ok(menace); menace.atk = 3;
  }
  rpgFinDeTour(duel);
  duel.sorcier.main = [carteForte];
  const forte = rpgJouerCreature(duel, 'sorcier', carteForte, faible.id).entite;
  assert.ok(forte);
  if (carteForte === 'volva-soigneuse') {
    faible.pv = faible.def = 1;
    assert.ok(rpgBlesserCreature(duel, 'sorcier', forte.id, 1).ok);
  } else Object.assign(forte, { atk: 6, pv: 4, def: 4, pvMax: 6 });
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  if (contexte === 'gelee') menace.gelToursRestants = 2;
  if (contexte === 'interdite') menace.nePeutPasAttaquer = true;
  duel.sorcier.main = ['volva-soigneuse'];
  return { duel, faible, forte };
}

for (const contexte of ['aucune', 'gelee', 'interdite']) {
  test(`classique : la Völva annonce un soin selon le contexte (${contexte})`, () => {
    const { duel, faible, forte } = partie(contexte);
    let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
    const avant = JSON.stringify(duel);
    const choix = choisirCibleAutoIA(duel, 'sorcier', cardById('volva-soigneuse'));
    assert.equal(choix, contexte === 'menace' ? faible.id : forte.id);
    assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
    const annonce = rpgSorcierAnnonceSuivante(duel, () => .5);
    assert.equal(annonce?.carteId, 'volva-soigneuse');
    assert.equal(annonce.cibleId, choix);
    const result = rpgSorcierResoudreAnnonce(duel);
    assert.ok(result.ok, JSON.stringify(result));
    assert.equal(faible.pv, contexte === 'menace' ? 4 : 1);
    assert.equal(forte.pv, contexte === 'menace' ? 4 : 6);
  });
}

test('classique : une menace sans Envol ne peut pas atteindre une cible volante', () => {
  const { duel, faible, forte } = partie('menace');
  faible.envol = true;
  const annonce = rpgSorcierAnnonceSuivante(duel, () => .5);
  assert.equal(annonce?.cibleId, forte.id);
  assert.ok(rpgSorcierResoudreAnnonce(duel).ok);
  assert.equal(faible.pv, 1); assert.equal(forte.pv, 6);
});
