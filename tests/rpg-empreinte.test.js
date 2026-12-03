import test from 'node:test';
import assert from 'node:assert/strict';
import { largeurCarteDuel, largeurEntite, casesEmpreinte, positionsEmpreinte, distanceEmpreintes, occupationEmpreintes, ancresLibresEmpreinte, casesVoisinesEmpreinte, casesDerriereEmpreinte } from '../src/games/rpgEmpreinte.js';
import { RPG_DUEL_CARDS, RPG_ASCENSION_CARDS } from '../src/games/rpgCards.js';

const e = (id, carteId, emplacement, reste = {}) => ({ id, carteId, emplacement, largeurCases: largeurCarteDuel({ lignes: true }, carteId), ...reste });
const partie = () => ({ lignes: true, joueur: { creatures: [] }, sorcier: { creatures: [] } });

test('tous les coûts, héros, sites et modes gardent une seule case', () => {
  for (const d of [partie(), { ...partie(), moba: {} }, { lignes: false }]) {
    for (const kind of ['creature', 'hero', 'site']) for (const cost of [0, 4, 5, 6, 7, 8, 10]) {
      assert.equal(largeurCarteDuel(d, { kind, cost }), 1);
    }
    for (const carte of [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS]) {
      assert.equal(largeurCarteDuel(d, carte.id), 1, carte.id);
    }
  }
});

test('les anciennes largeurs sont ignorées sans modifier les sauvegardes', () => {
  for (const largeurCases of [undefined, 1, 2, 3]) {
    const entite = { largeurCases, emplacement: 3 };
    assert.equal(largeurEntite(entite), 1);
    assert.equal(entite.largeurCases, largeurCases);
  }
});

test('la géométrie générique reste bornée à une rangée', () => {
  assert.deepEqual(casesEmpreinte(1, 3), [1, 2, 3]);
  assert.deepEqual(casesEmpreinte(4, 2), [4, 5]);
  assert.equal(casesEmpreinte(2, 3), null);
  assert.equal(casesEmpreinte(7, 2), null);
  assert.equal(casesEmpreinte(-1, 1), null);
});

test('occupation et distance ne comptent que l’ancrage, même chez l’adversaire', () => {
  const d = partie();
  const a = e('a', 'jarl-du-dernier-rempart', 0, { campPose: 'sorcier', largeurCases: 3 });
  const b = e('b', 'chien-du-guet', 3);
  d.joueur.creatures = [a]; d.sorcier.creatures = [b];
  const avant = JSON.stringify(d);
  assert.deepEqual(positionsEmpreinte(d, a, 'joueur').map(p => p.index), [0]);
  assert.equal(occupationEmpreintes(d).cases.has('sorcier:2'), false);
  assert.equal(distanceEmpreintes(d, a, 'joueur', b, 'sorcier'), 3);
  assert.equal(occupationEmpreintes(d).erreurs.length, 0);
  assert.equal(JSON.stringify(d), avant);
});

test('un coût 5 peut entrer dans une case isolée et au bord de la rangée', () => {
  const d = partie();
  d.joueur.creatures = [e('a', 'chien-du-guet', 0), e('b', 'chien-du-guet', 2)];
  const carte = { kind: 'creature', cost: 5 };
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3]), [1, 3]);
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3], ['b']), [1, 2, 3]);
  d.joueur.creatures = [e('a', 'jarl-au-marteau-de-guerre', 1, { largeurCases: 2 })];
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3]), [0, 2, 3]);
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3], ['a']), [0, 1, 2, 3]);
});

test('les anciens envahisseurs ne prennent qu’une case de leur camp physique', () => {
  const d = partie(); d.sorcier.creatures = [e('env', 'jarl-au-marteau-de-guerre', 1, { campPose: 'joueur', largeurCases: 2 })];
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', { kind: 'creature', cost: 5 }, [0, 1, 2, 3]), [0, 2, 3]);
  assert.equal(occupationEmpreintes(d).cases.get('joueur:1').entite.id, 'env');
  assert.equal(occupationEmpreintes(d).cases.has('joueur:2'), false);
});

test('les vrais chevauchements et ancrages hors plateau restent refusés sans mutation', () => {
  const d = partie(); d.joueur.creatures = [e('a', 'jarl-au-marteau-de-guerre', 1), e('b', 'chien-du-guet', 1), e('c', 'jarl-du-dernier-rempart', 8)];
  const avant = JSON.stringify(d); const { erreurs } = occupationEmpreintes(d);
  assert.ok(erreurs.some(e => e.type === 'chevauchement'));
  assert.ok(erreurs.some(e => e.type === 'empreinte-invalide'));
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', { kind: 'creature', cost: 2 }, [0]), []);
  assert.equal(JSON.stringify(d), avant);
});

test('voisins et case arrière se lisent autour de la seule case d’ancrage', () => {
  const d = partie(); const cible = e('cible', 'jarl-au-marteau-de-guerre', 1, { campPose: 'sorcier', largeurCases: 2 });
  const voisines = casesVoisinesEmpreinte(d, cible, 'joueur');
  assert.deepEqual(voisines.filter(p => p.rangee === 1).map(p => p.colonne), [0, 2]);
  assert.deepEqual(voisines.filter(p => p.rangee === 0).map(p => p.colonne), [0, 1, 2]);
  assert.deepEqual(voisines.filter(p => p.rangee === 2).map(p => p.colonne), [0, 1, 2]);
  assert.deepEqual(casesDerriereEmpreinte(d, cible, 'joueur').map(p => [p.camp, p.index]), [['joueur', 1]]);
});
