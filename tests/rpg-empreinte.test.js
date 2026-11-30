import test from 'node:test';
import assert from 'node:assert/strict';
import { largeurCarteDuel, casesEmpreinte, positionsEmpreinte, distanceEmpreintes, occupationEmpreintes, ancresLibresEmpreinte, casesVoisinesEmpreinte, casesDerriereEmpreinte } from '../src/games/rpgEmpreinte.js';

const e = (id, carteId, emplacement, reste = {}) => ({ id, carteId, emplacement, largeurCases: largeurCarteDuel({ lignes: true }, carteId), ...reste });
const partie = () => ({ lignes: true, joueur: { creatures: [] }, sorcier: { creatures: [] } });

test('largeur : coût imprimé, héros compris, sites et Conquête exclus', () => {
  const d = partie();
  assert.equal(largeurCarteDuel(d, { kind: 'creature', cost: 4 }), 1);
  assert.equal(largeurCarteDuel(d, { kind: 'creature', cost: 5 }), 2);
  assert.equal(largeurCarteDuel(d, { kind: 'creature', cost: 6 }), 2);
  assert.equal(largeurCarteDuel(d, { kind: 'hero', cost: 7 }), 3);
  assert.equal(largeurCarteDuel(d, { kind: 'site', cost: 9 }), 1);
  assert.equal(largeurCarteDuel(d, { carteId: 'jarl-au-marteau-de-guerre', cost: 1 }), 2);
  assert.equal(largeurCarteDuel(d, { carteId: 'chien-du-guet', cost: 9 }), 1);
  assert.equal(largeurCarteDuel({ ...d, moba: {} }, 'jarl-du-dernier-rempart'), 1);
  assert.equal(largeurCarteDuel({ ...d, lignes: false }, 'jarl-du-dernier-rempart'), 1);
});
test('l’empreinte reste sur une seule rangée et ne déborde jamais', () => {
  assert.deepEqual(casesEmpreinte(1, 3), [1, 2, 3]);
  assert.deepEqual(casesEmpreinte(4, 2), [4, 5]);
  assert.equal(casesEmpreinte(2, 3), null);
  assert.equal(casesEmpreinte(7, 2), null);
  assert.equal(casesEmpreinte(-1, 1), null);
});
test('occupations et distances utilisent toutes les cases, y compris chez l’adversaire', () => {
  const d = partie();
  const a = e('a', 'jarl-du-dernier-rempart', 0, { campPose: 'sorcier' });
  const b = e('b', 'chien-du-guet', 3);
  d.joueur.creatures = [a]; d.sorcier.creatures = [b];
  assert.deepEqual(positionsEmpreinte(d, a, 'joueur').map(p => p.index), [0, 1, 2]);
  assert.equal(occupationEmpreintes(d).cases.get('sorcier:2').entite, a);
  assert.equal(distanceEmpreintes(d, a, 'joueur', b, 'sorcier'), 1);
  assert.equal(occupationEmpreintes(d).erreurs.length, 0);
});
test('la pose exige des cases contiguës et les sacrifices libèrent toute leur empreinte', () => {
  const d = partie();
  d.joueur.creatures = [e('a', 'chien-du-guet', 0), e('b', 'chien-du-guet', 2)];
  const carte = { kind: 'creature', cost: 5 };
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3]), []);
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3], ['b']), [1, 2]);
  d.joueur.creatures = [e('a', 'jarl-au-marteau-de-guerre', 1)];
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', carte, [0, 1, 2, 3], ['a']), [0, 1, 2]);
});
test('les envahisseurs prennent les cases de leur camp physique', () => {
  const d = partie(); d.sorcier.creatures = [e('env', 'jarl-au-marteau-de-guerre', 1, { campPose: 'joueur' })];
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', { kind: 'creature', cost: 5 }, [0, 1, 2, 3]), []);
  assert.equal(occupationEmpreintes(d).cases.get('joueur:2').entite.id, 'env');
});
test('un chevauchement ou une grande carte hors bord est détecté sans mutation', () => {
  const d = partie(); d.joueur.creatures = [e('a', 'jarl-au-marteau-de-guerre', 1), e('b', 'chien-du-guet', 2), e('c', 'jarl-du-dernier-rempart', 3)];
  const avant = JSON.stringify(d); const { erreurs } = occupationEmpreintes(d);
  assert.ok(erreurs.some(e => e.type === 'chevauchement'));
  assert.ok(erreurs.some(e => e.type === 'empreinte-invalide'));
  assert.deepEqual(ancresLibresEmpreinte(d, 'joueur', { kind: 'creature', cost: 2 }, [0]), []);
  assert.equal(JSON.stringify(d), avant);
});
test('voisins et cases arrière se lisent autour du bloc entier sans doublon', () => {
  const d = partie(); const cible = e('cible', 'jarl-au-marteau-de-guerre', 1, { campPose: 'sorcier' });
  const voisines = casesVoisinesEmpreinte(d, cible, 'joueur');
  assert.deepEqual(voisines.filter(p => p.rangee === 1).map(p => p.colonne), [0, 3]);
  assert.deepEqual(voisines.filter(p => p.rangee === 0).map(p => p.colonne), [0, 1, 2, 3]);
  assert.deepEqual(voisines.filter(p => p.rangee === 2).map(p => p.colonne), [0, 1, 2, 3]);
  assert.deepEqual(casesDerriereEmpreinte(d, cible, 'joueur').map(p => [p.camp, p.index]), [['joueur', 1], ['joueur', 2]]);
});
