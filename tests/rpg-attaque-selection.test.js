/** Choisir une créature n'est pas déclarer une attaque.
 *
 *  Cliquer une des siennes ouvre sa manœuvre : le pas d'abord, la cible
 *  ensuite. Tant qu'aucune cible n'est désignée, rien ne s'incline, aucune
 *  lueur rouge ne s'allume, et l'invite ne réclame pas de cible. Le pas, lui,
 *  referme la sélection derrière lui.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

test('une créature choisie n’est pas un assaut déclaré', () => {
  assert.match(page,
    /declaredAttacker=\{Boolean\(\(phase && attaquants\.includes\(entite\.id\) && \(combatCollectif \|\| ciblesAttaque\[entite\.id\]\)\)/,
    'la lueur rouge et l’inclinaison attendent une cible désignée');
  assert.doesNotMatch(page, /declaredAttacker=\{Boolean\(\(phase && attaquants\.includes\(entite\.id\)\) \|\|/,
    'la simple sélection ne suffit plus');
});

test('la doc dit la même chose', () => {
  const doc = readFileSync(new URL('../docs/rpg/36-avancee.md', import.meta.url), 'utf8');
  assert.match(doc, /Choisir n'est pas déclarer/);
  assert.match(doc, /referme\s+la sélection/);
});
