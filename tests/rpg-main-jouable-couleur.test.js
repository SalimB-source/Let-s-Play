import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

test('une carte de la main qu’on ne peut pas jouer s’assombrit sans perdre ses couleurs, quel que soit l’écran', () => {
  const regle = lire('../src/games/rpg-carte-moderne.css')
    .match(/:is\(body, #carte-moderne\) \.rpg-hand__card\.is-unplayable:not\(([^)]*)\) \{ filter: ([^;]+); \}/);
  assert.ok(regle, 'la règle passe devant les ombres portées du téléphone et du survol');
  assert.match(regle[2], /brightness\(\.68\)/);
  assert.doesNotMatch(regle[2], /grayscale/);
  for (const etat of ['.is-targeting', '.is-selected', '.is-retour-deck-cible', '.rpg-card-flight']) {
    assert.ok(regle[1].includes(etat), `${etat} garde sa couleur pendant l’action`);
  }
});

test('Conquête : sans porteur, sans cible ou sans case, la carte s’éteint aussi', () => {
  const plateau = lire('../src/games/RpgMobaBoard.jsx');
  assert.match(plateau, /const eteinte = disabled \|\| \(!defausse && !cibleRetourMoba && sansIssueMoba\(id\)\);/);
  assert.match(plateau, /\$\{eteinte \? ' is-unplayable' : ' is-playable'\}/);
  assert.match(plateau, /sansPorteurMoba\(c\) \|\| sansCibleMoba\(c\) \|\| sansPlaceMoba\(c\)/);
});
