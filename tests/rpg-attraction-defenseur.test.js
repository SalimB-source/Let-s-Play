import test from 'node:test';
import assert from 'node:assert/strict';
import { attractionsDefenseur } from '../src/games/rpgAttractionDefenseur.js';

const creature = (id, props = {}) => ({ id, name: id, carteId: 'gerboise-des-ruines', ...props });
const duel = (joueur, sorcier, extra = {}) => ({ joueur: { creatures: joueur }, sorcier: { creatures: sorcier }, ...extra });

test('les tirs et les attaques ciblées indiquent aussi les Défenseurs prioritaires', () => {
  const melee = creature('melee', { emplacement: 1 });
  const tir = creature('tir', { emplacement: 1, distance: true });
  const ciblee = creature('ciblee', { emplacement: 1, coupRapide: true });
  const garde = creature('garde', { emplacement: 1, defenseur: true });
  const d = duel([melee, tir, ciblee], [garde], { modeMana: 'essai', lignes: true });
  const resultat = attractionsDefenseur(d);
  assert.ok(resultat.has('joueur:melee'));
  assert.equal(resultat.get('joueur:tir')?.defenseurId, 'garde');
  assert.equal(resultat.get('joueur:ciblee')?.defenseurId, 'garde');
});

test('plusieurs Défenseurs : la cible visible est stable, proche et mise à jour', () => {
  const a = creature('a', { emplacement: 1 });
  const gauche = creature('gauche', { emplacement: 0, defenseur: true });
  const proche = creature('proche', { emplacement: 1, defenseur: true });
  const d = duel([a], [gauche, proche], { modeMana: 'essai', lignes: true });
  assert.equal(attractionsDefenseur(d).get('joueur:a')?.defenseurId, 'proche');
  assert.deepEqual(attractionsDefenseur(d).get('joueur:a').defenseurs.map(x => x.id), ['proche', 'gauche']);
  d.sorcier.creatures = [proche, gauche];
  assert.equal(attractionsDefenseur(d).get('joueur:a')?.defenseurId, 'proche');
  proche.defenseur = false;
  assert.equal(attractionsDefenseur(d).get('joueur:a')?.defenseurId, 'gauche');
});
