import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { creerMonteeNiveauWav, DUREE_MONTEE_NIVEAU } from '../tools/make-son-montee-niveau.mjs';
import { creerEvolutionCreatureWav, DUREE_EVOLUTION_CREATURE } from '../tools/make-son-evolution-creature.mjs';
import { rpgSfx } from '../src/games/rpgAudio.js';
import { RPG_NIVEAUX_ECHANTILLONS } from '../src/games/rpgNiveauxSons.js';

const wav = readFileSync(new URL('../src/games/assets/montee-niveau.wav', import.meta.url));

test('la montée de niveau livre un son reproductible, mesuré et calé sur l’animation', () => {
  assert.deepEqual(wav, creerMonteeNiveauWav());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt16LE(22), 2, 'stéréo');
  assert.equal(wav.readUInt32LE(24), 44100);
  const duree = wav.readUInt32LE(40) / wav.readUInt32LE(28);
  assert.ok(Math.abs(duree - DUREE_MONTEE_NIVEAU) < 1e-3);
  assert.deepEqual(rpgSfx('montee_niveau'), [{ kind: 'sample', at: 0, dur: DUREE_MONTEE_NIVEAU, g: 1 }]);
  assert.ok(RPG_NIVEAUX_ECHANTILLONS.montee_niveau, 'le fichier est mesuré (niveau commun)');
});

test('l’évolution des créatures joue son propre son, reproductible et mesuré au niveau commun', () => {
  const son = readFileSync(new URL('../src/games/assets/evolution-creature.wav', import.meta.url));
  assert.deepEqual(son, creerEvolutionCreatureWav());
  const duree = son.readUInt32LE(40) / son.readUInt32LE(28);
  assert.ok(Math.abs(duree - DUREE_EVOLUTION_CREATURE) < 1e-3);
  assert.deepEqual(rpgSfx('montee_niveau_creature'), [{ kind: 'sample', at: 0, dur: DUREE_EVOLUTION_CREATURE, g: 1 }]);
  const audio = readFileSync(new URL('../src/games/rpgAudio.js', import.meta.url), 'utf8');
  assert.match(audio, /'montee_niveau_creature', new URL\('\.\/assets\/evolution-creature\.wav'/);
  assert.ok(RPG_NIVEAUX_ECHANTILLONS.montee_niveau_creature);
});

test('le duel joue ce son à chaque évolution, des deux camps, animée ou non', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /jouerSfx\('montee_niveau_creature'\);\s*animerEntites\(\s*\[evolution\.entityId\]/);
  assert.match(page, /else if \(evoluees\.length\) \{[\s\S]*?jouerSfx\('montee_niveau_creature'\)/);
  assert.match(page, /autoriserEvolution && duel\.tour === entite\.camp/);
});

test('l’évolution d’une Structure joue le même son, quel que soit son camp', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /if \(montee\) jouerSfx\('montee_niveau_creature'\);[\s\S]{0,120}\[niveauxStructures\]\)/);
});

test('la montée de niveau du joueur joue son propre son fourni, avec ou sans paquet', () => {
  assert.ok(existsSync(new URL('../src/games/assets/level-up-joueur.mp3', import.meta.url)));
  assert.deepEqual(rpgSfx('montee_niveau_joueur'), [{ kind: 'sample', at: 0, dur: 2.04, g: 1 }]);
  assert.ok(RPG_NIVEAUX_ECHANTILLONS.montee_niveau_joueur);
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /if \(!monteeNiveau\) return;\s*jouerSfx\('montee_niveau_joueur'\);/);
});
