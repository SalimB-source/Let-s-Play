import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgSonActivationCreature, rpgSonsResolutionCombat, RPG_MELEE_SFX } from '../src/games/rpgAttackAudio.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReprendreActivationApresFlash } from '../src/games/rpgDuel.js';

const scene = { joueur: { creatures: [{ id: 'allié' }] }, sorcier: { creatures: [{ id: 'adverse' }] } };
test('effet ciblant une créature adverse : pas d’épée, même en cible secondaire', () => {
  assert.equal(rpgSonActivationCreature(scene, 'joueur', 'adverse'), null);
  assert.equal(rpgSonActivationCreature(scene, 'joueur', 'allié', 'adverse'), null);
  assert.equal(rpgSonActivationCreature(scene, 'sorcier', 'allié'), null);
  assert.equal(rpgSonActivationCreature(scene, 'joueur', 'allié'), RPG_MELEE_SFX);
  assert.equal(rpgSonActivationCreature(scene, 'joueur', 'sorcier'), RPG_MELEE_SFX);
  assert.deepEqual(rpgSonsResolutionCombat({ paires: [['a', 'b']] }).map(s => s.nom), [RPG_MELEE_SFX]);
});

test('le choix du son précède la disparition de la cible, immédiate ou après flash', () => {
  for (const differee of [false, true]) {
    const deck = Array(30).fill('chien-du-guet');
    const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .99 });
    Object.assign(duel, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
    for (const camp of ['joueur', 'sorcier']) { duel[camp].or = 50; duel[camp].manaChoixEnAttente = false; }
    duel.tour = 'joueur'; duel.joueur.main = ['vampire-des-braises'];
    const source = rpgJouerCreature(duel, 'joueur', 'vampire-des-braises'); assert.ok(source.ok, JSON.stringify(source)); source.entite.malInvocation = false;
    duel.tour = 'sorcier'; duel.sorcier.main = ['chien-du-guet'];
    const cible = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet'); assert.ok(cible.ok, JSON.stringify(cible)); duel.tour = 'joueur';
    const son = rpgSonActivationCreature(duel, 'joueur', cible.entite.id);
    const res = rpgActiverCapacite(duel, 'joueur', source.entite.id, cible.entite.id, { differerResolution: differee });
    assert.ok(res.ok, JSON.stringify(res));
    if (differee) { assert.equal(res.activationDifferee, true); assert.ok(rpgReprendreActivationApresFlash(duel).ok); }
    assert.ok(!duel.sorcier.creatures.some(e => e.id === cible.entite.id));
    assert.equal(son, null);
  }
});

test('la page conserve le résultat du choix du son pour les résolutions immédiates et différées, et le son d’erreur', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const executer = page.slice(page.indexOf('  const executerActivation ='), page.indexOf('  const resoudreActivation ='));
  assert.match(executer, /const sonActivation = rpgSonActivationCreature\(duel, 'joueur', cibleId, cibleSecondaireId\);[\s\S]*const res = rpgActiverCapacite/);
  assert.match(executer, /son: sonActivation/);
  assert.match(executer, /if \(!res\.ok\) jouerSfx\('erreur'\)/);
  assert.match(executer, /!res\.activationDifferee && sonActivation\) jouerSfx\(sonActivation\)/);
  assert.match(page, /if \(attente\.son\) jouerSfx\(attente\.son\)/);
});
