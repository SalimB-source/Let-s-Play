import test from 'node:test';
import assert from 'node:assert/strict';
import { mobaNouveau } from '../src/games/rpgMoba.js';
import { attractionsDefenseur } from '../src/games/rpgAttractionDefenseur.js';

const creature = (id, props = {}) => ({ id, name: id, carteId: 'gerboise-des-ruines', ...props });
const duel = (joueur, sorcier, extra = {}) => ({ joueur: { creatures: joueur }, sorcier: { creatures: sorcier }, ...extra });

test('Duel et PvP : l’attraction suit les colonnes, les deux camps et les exceptions de ciblage', () => {
  for (const pvp of [false, true]) {
    const a = creature('a', { emplacement: 0 });
    const loin = creature('loin', { emplacement: 3 });
    const infiltre = creature('infiltre', { emplacement: 1, infiltration: true });
    const gardien = creature('gardien', { emplacement: 1, defenseur: true });
    const d = duel([a, loin, infiltre], [gardien], { modeMana: 'essai', lignes: true, pvp });
    const avant = JSON.stringify(d);
    let result = attractionsDefenseur(d);
    assert.equal(result.get('joueur:a')?.defenseurId, 'gardien');
    assert.equal(result.get('joueur:loin'), undefined);
    assert.equal(result.get('joueur:infiltre'), undefined);
    assert.equal(result.get('joueur:a').angle, -45);
    assert.equal(JSON.stringify(d), avant, 'le calcul ne modifie pas la partie');
    gardien.envol = true;
    assert.equal(attractionsDefenseur(d).has('joueur:a'), false, 'un Défenseur volant inaccessible ne leurre pas une mêlée');
    a.distance = true;
    assert.equal(attractionsDefenseur(d).has('joueur:a'), true, 'un tireur peut viser un Défenseur volant');
    gardien.envol = false; gardien.infiltration = true; a.distance = false;
    assert.equal(attractionsDefenseur(d).has('joueur:a'), false);
    a.clairvoyance = true;
    assert.ok(attractionsDefenseur(d).has('joueur:a'));
    gardien.infiltration = false; gardien.defenseur = false;
    a.defenseur = true;
    result = attractionsDefenseur(d);
    assert.equal(result.get('sorcier:gardien')?.defenseurId, 'a', 'le signal est symétrique');
    assert.equal(result.get('sorcier:gardien').angle, 135);
    a.defenseur = false;
    assert.equal(attractionsDefenseur(d).size, 0, 'le départ du Défenseur supprime le signal');
  }
});

test('Conquête : seule une voie partagée active attire ; Infiltration et voies conquises restent respectées', () => {
  const moba = mobaNouveau();
  const a = creature('a', { mobaLane: 'left' });
  const ailleurs = creature('ailleurs', { mobaLane: 'right' });
  const garde = creature('garde', { mobaLane: 'left', defenseur: true });
  const d = duel([a, ailleurs], [garde], { moba });
  let result = attractionsDefenseur(d);
  assert.equal(result.get('joueur:a')?.defenseurId, 'garde');
  assert.equal(result.get('joueur:ailleurs'), undefined);
  a.infiltration = true;
  assert.equal(attractionsDefenseur(d).has('joueur:a'), false);
  a.infiltration = false;
  moba.lanes.find((v) => v.id === 'left').active = false;
  assert.equal(attractionsDefenseur(d).has('joueur:a'), false);
  moba.lanes.find((v) => v.id === 'left').active = true;
  moba.centerJoined = { side: 'joueur', laneId: null };
  a.mobaLane = 'center';
  result = attractionsDefenseur(d);
  assert.equal(result.get('joueur:a')?.defenseurId, 'garde', 'centre conquis et flanc actif');
});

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


test('les Défenseurs attaquants affichent aussi la priorité du Défenseur adverse', () => {
  const a = creature('a', { emplacement: 1, mobaLane: 'left', defenseur: true });
  const garde = creature('garde', { emplacement: 1, mobaLane: 'left', defenseur: true });
  for (const extra of [{ lignes: true, modeMana: 'essai' }, { moba: mobaNouveau() }]) {
    const d = duel([a], [garde], extra);
    const resultat = attractionsDefenseur(d);
    assert.equal(resultat.get('joueur:a')?.defenseurId, 'garde');
    assert.equal(resultat.get('sorcier:garde')?.defenseurId, 'a');
  }
});
