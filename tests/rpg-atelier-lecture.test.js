import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, carteEstArme, carteJouableSansTerrain } from '../src/games/rpgCards.js';
import { familleCarteAtelier, normaliserRechercheAtelier } from '../src/games/rpgAtelierLecture.js';

test('les familles de l’atelier couvrent chaque carte jouable sans doublon', () => {
  const familles = new Set(['creature', 'hero', 'magie', 'arme', 'structure', 'site']);
  for (const carte of RPG_DUEL_CARDS.filter(carteJouableSansTerrain)) {
    const avant = JSON.stringify(carte);
    assert.ok(familles.has(familleCarteAtelier(carte)), carte.id);
    assert.equal(JSON.stringify(carte), avant);
    if (carte.structure) assert.equal(familleCarteAtelier(carte), 'structure');
    else if (carteEstArme(carte)) assert.equal(familleCarteAtelier(carte), 'arme');
    else if (carte.kind === 'magie') assert.equal(familleCarteAtelier(carte), 'magie');
  }
});

test('les armes magiques et Structures ont priorité sur leur kind', () => {
  assert.equal(familleCarteAtelier({kind:'magie',effet:{type:'arme'}}), 'arme');
  assert.equal(familleCarteAtelier({kind:'creature',structure:true}), 'structure');
});

test('la recherche ignore accents, casse et apostrophes typographiques', () => {
  assert.equal(normaliserRechercheAtelier('  ÉPÉE d’Âme  '), "epee d'ame");
  assert.equal(normaliserRechercheAtelier('TÉNÈBRES'), 'tenebres');
});
