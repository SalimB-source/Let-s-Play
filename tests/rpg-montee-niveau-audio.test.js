import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerMonteeNiveauBrefWav, creerMonteeNiveauWav, DUREE_MONTEE_NIVEAU, DUREE_MONTEE_NIVEAU_BREVE } from '../tools/make-son-montee-niveau.mjs';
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

test('la version brève est reproductible, courte et mesurée', () => {
  const bref = readFileSync(new URL('../src/games/assets/montee-niveau-bref.wav', import.meta.url));
  assert.deepEqual(bref, creerMonteeNiveauBrefWav());
  const duree = bref.readUInt32LE(40) / bref.readUInt32LE(28);
  assert.ok(Math.abs(duree - DUREE_MONTEE_NIVEAU_BREVE) < 1e-3 && duree < 1, 'moins d’une seconde');
  assert.deepEqual(rpgSfx('montee_niveau_bref'), [{ kind: 'sample', at: 0, dur: DUREE_MONTEE_NIVEAU_BREVE, g: 1 }]);
  assert.ok(RPG_NIVEAUX_ECHANTILLONS.montee_niveau_bref);
});

test('le duel joue le son bref à chaque évolution, des deux camps, animée ou non', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /jouerSfx\('montee_niveau_bref'\);\s*animerEntites\(\s*\[evolution\.entityId\]/);
  assert.match(page, /else if \(evoluees\.length\) \{[\s\S]*?jouerSfx\('montee_niveau_bref'\)/);
  assert.match(page, /autoriserEvolution && duel\.tour === entite\.camp/);
});
