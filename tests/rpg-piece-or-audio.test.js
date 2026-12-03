import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { creerPieceOrWav } from '../tools/make-piece-or.mjs';
import { DOSE_PIECE_OR, rpgSfx } from '../src/games/rpgAudio.js';
import { gainEchantillon, RPG_NIVEAUX_ECHANTILLONS } from '../src/games/rpgNiveauxSons.js';

const wav = readFileSync(new URL('../src/games/assets/piece-or.wav', import.meta.url));

/** Le niveau intégré du fichier une fois ramené au niveau commun du jeu. */
function lufsJeu(nom) {
  const [lufs] = RPG_NIVEAUX_ECHANTILLONS[nom];
  return lufs + 20 * Math.log10(gainEchantillon(nom));
}

test('le gain de pièces livre le nouveau cliquetis métallique reproductible', () => {
  assert.deepEqual(wav, creerPieceOrWav());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(20), 1, 'PCM');
  assert.equal(wav.readUInt16LE(22), 2, 'stéréo');
  assert.equal(wav.readUInt32LE(24), 44100);
  assert.equal(wav.readUInt16LE(34), 16);
  const duree = wav.readUInt32LE(40) / wav.readUInt32LE(28);
  assert.equal(duree, .82);
  assert.deepEqual(rpgSfx('piece_or'), [{ kind: 'sample', at: 0, dur: duree, g: DOSE_PIECE_OR }]);
  // La récompense reste sous le niveau commun : elle accompagne un autre
  // bruitage (attaque, destruction, pioche) et peut tomber plusieurs fois dans
  // le même tour. 0,32 ≈ -10 dB sous les -20 LUFS des bruitages de table.
  assert.ok(DOSE_PIECE_OR > 0 && DOSE_PIECE_OR <= 0.4,
    'sa dose garde le tintement discret sans le rendre inaudible');
  const niveauJeu = lufsJeu('piece_or') + 20 * Math.log10(DOSE_PIECE_OR);
  assert.ok(Math.abs(niveauJeu + 30) < 0.6,
    `le tintement joue vers -30 LUFS (obtenu ${niveauJeu.toFixed(2)})`);
});

test('le tintement ne sature pas et garde une fin sans clic et le niveau commun', () => {
  let pic = 0;
  for (let offset = 44; offset < wav.length; offset += 2) pic = Math.max(pic, Math.abs(wav.readInt16LE(offset)) / 32768);
  const picDb = 20 * Math.log10(pic);
  assert.ok(Math.abs(picDb - (-3)) < .02);
  assert.equal(wav.readInt16LE(wav.length - 2), 0);
  assert.equal(wav.readInt16LE(wav.length - 4), 0);
  const [lufs, crete] = RPG_NIVEAUX_ECHANTILLONS.piece_or;
  assert.ok(Math.abs(crete - picDb) < .02, 'crête publiée conforme au fichier');
  assert.ok(Math.abs(lufs + 20 * Math.log10(gainEchantillon('piece_or')) - (-20)) < .01);
});
