import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');

test('la page calcule la disponibilité uniquement sur les cibles', () => {
  const debut = page.indexOf('const pretAAgir = (entite, proprietaire) => {');
  assert.ok(debut > 0, 'le calcul existe');
  const bloc = page.slice(debut, debut + 900);
  assert.match(bloc, /if \(!entite \|\| !rpgPeutAttaquer\(entite\)\) return false;/, 'engagée, gelée, malade : jamais disponible');
  assert.match(bloc, /if \(combatCollectif \|\| !lignesActives\(duel\)\) return true;/, 'hors des lignes, la lecture historique reste');
  assert.match(bloc, /const choix = rpgCiblesIndividuellesClassique\(duel, proprietaire, entite\.id\);/, 'les cibles viennent du moteur');
  assert.match(bloc, /return Boolean\(choix\.directe \|\| choix\.cibles\.length\);/, 'frapper une cible ou le sorcier suffit');
  assert.match(bloc, /return false;/, 'sans cible légale, pas de déplacement de secours');
  assert.doesNotMatch(bloc, /deplacementsLegaux/);
});

test('les deux rangées passent la disponibilité à leur carte', () => {
  const passes = page.match(/pretAAgir=\{pretAAgir\(entite, proprietaire\)\}/g) ?? [];
  assert.equal(passes.length, 2, 'une rangée par camp');
  // Le propriétaire vient du champ réel : un envahisseur se mesure chez lui.
  assert.match(page, /const proprietaire = campDeLaCreature\(duel, entite\) \?\? 'sorcier';/);
  assert.match(page, /const proprietaire = campDeLaCreature\(duel, entite\) \?\? 'joueur';/);
});

test('la carte suit la prop, et garde son ancienne lecture sans elle', () => {
  assert.match(page, /\n  pretAAgir = null,/, 'la prop a un défaut neutre');
  assert.match(page, /\(pretAAgir \?\? rpgPeutAttaquer\(entite\)\) \? 'is-pret' : '',/,
    'aperçus, MOBA et écrans sans duel gardent « peut attaquer »');
});
