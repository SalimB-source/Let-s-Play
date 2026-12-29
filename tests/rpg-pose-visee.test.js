import test from 'node:test';
import assert from 'node:assert/strict';
import { POSE_VISEE_ID, cartePoseeParAdversaire, colonnesCentrees, creerPoseVisee, reserveDeCarte } from '../src/games/rpgPoseVisee.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgFlashCarteAffichable } from '../src/games/rpgFlashCartes.js';
import { casesDeLigne, ligneDePose } from '../src/games/rpgLignes.js';

const MELEE = 'gardienne-des-portes-de-sable', DISTANCE = 'archere-des-remparts-d-ocre';
const pose = (carteId, sansIds) => creerPoseVisee({ cote: 'joueur', carteId, sansIds });
const caseDe = (ligne, colonne) => casesDeLigne(ligne)[colonne] + 1;

test('chaque carte vise sa rangée ou sa réserve ; un sort ne vise aucune case', () => {
  assert.equal(pose(MELEE).ligne, 'front');
  assert.equal(pose(DISTANCE).ligne, 'fond');
  assert.equal(ligneDePose(cardById(DISTANCE)), 'fond');
  assert.equal(reserveDeCarte(cardById('echoppe-des-dinars')), 'structure');
  assert.equal(pose('temple-des-dunes-sans-fin').reserve, 'site');
  assert.equal(pose('temple-des-dunes-sans-fin').ligne, null);
  assert.equal(pose('trait-de-braise'), null);
});

test('le repère prend la colonne exacte que la carte posée occupera', () => {
  const [a, b, c] = ['a', 'b', 'c'].map((id) => ({ id }));
  const cases = new Map([['a', caseDe('front', 0)], ['b', caseDe('front', 1)], ['c', caseDe('front', 2)]]);
  const largeur = () => 1;
  const avant = colonnesCentrees({ visibles: [a, b], cases, largeur, pose: pose(MELEE), ordre: ['a', 'b'] });
  const apres = colonnesCentrees({ visibles: [a, b, c], cases, largeur, ordre: ['a', 'b', 'c'] });
  assert.equal(avant.get(POSE_VISEE_ID), apres.get('c'));
  assert.equal(avant.get('a'), apres.get('a'));
  assert.equal(avant.get('b'), apres.get('b'));
  const distance = colonnesCentrees({ visibles: [a, b], cases, largeur, pose: pose(DISTANCE), ordre: ['a', 'b'] });
  assert.equal(distance.get(POSE_VISEE_ID), 10, 'seule sur la rangée du fond, donc au centre');
});

test('la créature sacrifiée libère sa place pour la nouvelle venue', () => {
  const cases = new Map([['a', caseDe('front', 0)], ['b', caseDe('front', 1)]]);
  const colonnes = colonnesCentrees({ visibles: [{ id: 'a' }, { id: 'b' }], cases, largeur: () => 1, pose: pose(MELEE, ['a']), ordre: ['a', 'b'] });
  assert.ok(colonnes.get(POSE_VISEE_ID) < colonnes.get('b'));
  assert.equal(colonnes.has('a'), false);
});

test('en ligne, seule une carte sortie de la main adverse déclenche un vol', () => {
  const vue = (mainCount, ...ids) => ({ sorcier: { mainCount, creatures: ids.map((id) => ({ id })) } });
  assert.equal(cartePoseeParAdversaire(vue(4, 'a'), vue(3, 'a', 'b')).id, 'b');
  assert.equal(cartePoseeParAdversaire(vue(4, 'a'), vue(4, 'a', 'b')), null, 'renfort sans carte jouée');
  assert.equal(cartePoseeParAdversaire(vue(4, 'a'), vue(3, 'a')), null, 'un sort ne pose rien');
});

test('la pose d’un site n’est plus remontrée en grand, ses étapes le restent', () => {
  assert.equal(rpgFlashCarteAffichable({ type: 'site', restants: 2, pose: true }), false);
  assert.equal(rpgFlashCarteAffichable({ type: 'site', restants: 1 }), true);
});
