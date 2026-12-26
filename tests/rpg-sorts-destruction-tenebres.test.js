import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgLancerMagie, rpgSortACibleValide } from '../src/games/rpgDuel.js';
import { choisirCibleAutoIA } from '../src/games/rpgAI.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

function scene() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .99 });
  d.joueur.mana = { sable: 20, eau: 20, neige: 20, braise: 20, tenebres: 20 };
  d.sorcier.mana = { sable: 20, eau: 20, neige: 20, braise: 20, tenebres: 20 };
  return d;
}
function poser(d, cote, id) {
  d[cote].main.push(id); quotaLibre(d, cote); // scène préparée
  const res = rpgJouerCreature(d, cote, id);
  assert.equal(res.ok, true, id); return res.entite;
}
function preparer(d, id) { d.joueur.main.push(id); return cardById(id); }
const faible = 'effacement-des-faibles';
const fort = 'le-jugement-des-colosses';

test('deux Sorcelleries Ténèbres aux coûts et seuils demandés', () => {
  for (const [id, cost, champ, valeur] of [[faible, 3, 'coutMax', 3], [fort, 5, 'coutMin', 4]]) {
    const c = cardById(id); assert.equal(c.element, 'tenebres'); assert.equal(c.cost, cost);
    assert.equal(c.effet[champ], valeur); assert.equal(c.instant, undefined);
  }
});
for (const [id, creature, autorise] of [
  [faible, 'dune-marchante', false],
  [fort, 'chien-du-guet', false],
]) {
  test(`${id} vérifie le coût de ${creature} avant paiement`, () => {
    const d = scene(); const victime = poser(d, 'sorcier', creature); const c = preparer(d, id);
    const manaAvant = { ...d.joueur.mana }; const cibleAvant = rpgSortACibleValide(d, 'joueur', c);
    assert.equal(cibleAvant, autorise);
    const res = rpgLancerMagie(d, 'joueur', id, victime.id);
    assert.equal(res.ok, autorise);
    assert.equal(d.sorcier.creatures.some((e) => e.id === victime.id), !autorise);
    if (autorise) assert.ok(d.sorcier.cimetiere.includes(creature));
    else { assert.deepEqual(d.joueur.mana, manaAvant); assert.ok(d.joueur.main.includes(id)); }
  });
}
test('l’IA choisit une créature adverse respectant le seuil', () => {
  const d = scene(); const petite = poser(d, 'joueur', 'chien-du-guet');
  const grande = poser(d, 'joueur', 'dune-marchante');
  assert.equal(choisirCibleAutoIA(d, 'sorcier', cardById(faible)), petite.id);
  assert.equal(choisirCibleAutoIA(d, 'sorcier', cardById(fort)), grande.id);
});
