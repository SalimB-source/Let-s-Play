import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cinematiqueCombatClassique } from '../src/games/rpgCombatClassiqueCinematique.js';

const source = (name) => readFileSync(new URL(`../src/games/${name}`, import.meta.url), 'utf8');
const duel = source('RpgDuelPage.jsx');
const moba = source('RpgMobaBoard.jsx');

// Vérifier les points de montage, pas le CSS : les tracés ne doivent plus
// exister dans le DOM, ni pendant le choix ni pendant la réponse adverse.
test('Duel et PvP ne montent plus de flèches d’attaque', () => {
  const montages = duel.match(/<BlockerArrows\b[^>]*\/>/g) ?? [];
  assert.equal(montages.length, 1, 'seul le rendu des blocages subsiste');
  assert.match(montages[0], /assignments=\{combatEntrant\.blocages\}/);
  assert.doesNotMatch(montages[0], /\battaque\b/);
  assert.doesNotMatch(duel, /const destinationsAttaque\b/);
  assert.match(source('RpgPvpBoard.jsx'), /<RpgDuelPage\b/, 'le PvP utilise la même table');
});

test('Conquête ne monte que les flèches de blocage, jamais celles des attaquants', () => {
  const montages = moba.match(/<rendu\.BlockerArrows\b[^>]*\/>/g) ?? [];
  assert.equal(montages.length, 1);
  assert.match(montages[0], /assignments=\{indications\.blockArrows\}/);
  assert.doesNotMatch(montages[0], /\battaque\b|attackArrows/);
});

test('aucun plateau ne trace de pointillés vers les Défenseurs', () => {
  for (const plateau of [duel, moba]) {
    assert.doesNotMatch(plateau, /LiensDefenseur|liens-defenseur/);
    assert.match(plateau, /descriptionAttractionDefenseur\(/, 'la priorité reste annoncée sur la carte');
  }
});

test('les annonces accessibles et les cibles sélectionnées restent disponibles', () => {
  assert.match(duel, /className="sr-only">\{flechesAttaque\.map/);
  assert.match(moba, /aria-live="polite">\{indications\.descriptions\.join/);
  assert.match(duel, /is-coup-rapide-cible/);
  assert.match(duel, /is-ciblable/);
});

for (const cote of ['joueur', 'sorcier']) {
  test(`attaque directe : pas de trait vers l’avatar, impacts et dégâts conservés (${cote})`, () => {
    const defenseur = cote === 'joueur' ? 'sorcier' : 'joueur';
    const positions = { entities: { a: { x: 100, y: 200 } }, avatars: { [defenseur]: { x: 50, y: 40 } } };
    const resultat = { ok: true, resume: { frappeSorcier: 3, critiques: [{ entiteId: 'a' }] } };
    const avant = JSON.stringify(resultat);
    const effet = cinematiqueCombatClassique({ attaquants: ['a'], cibleIndividuelle: { cibleId: null, ciblee: false } }, cote, resultat, positions);
    assert.equal(effet.cibleAvatar, true);
    assert.deepEqual(effet.destination, positions.avatars[defenseur]);
    assert.deepEqual(effet.impacts, [{ id: `avatar:${defenseur}`, montant: 3, point: positions.avatars[defenseur], critique: true }]);
    assert.match(effet.annonce, /3 dégâts/);
    assert.equal(JSON.stringify(resultat), avant, 'la présentation ne modifie pas le résultat du combat');
    assert.match(duel, /!impact\.tirCible && !impact\.cibleAvatar && <line className="moba__impact-trail"/);
    const creature = cinematiqueCombatClassique({ attaquants: ['a'], cibleIndividuelle: { cibleId: 'b', ciblee: false } }, cote, resultat, positions);
    assert.equal(creature.cibleAvatar, false, 'les échanges entre créatures restent distincts');
  });
}
