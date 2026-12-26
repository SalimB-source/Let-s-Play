/**
 * Évolution d'une créature : son original, sans source externe.
 *
 * node tools/make-son-evolution-creature.mjs            # écrit le WAV livré
 * node tools/make-son-evolution-creature.mjs --verifier # vérifie sa reproductibilité
 *
 * Quatre notes pincées, comme une harpe, qui montent avec la ligne de lumière
 * de l'animation (`rpg-evolution-levee`, 1,3 s). La dernière tombe quand la
 * nouvelle forme est entièrement révélée (0,65 s), puis s'éteint doucement.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SORTIE = new URL('../src/games/assets/evolution-creature.wav', import.meta.url);
const TAUX = 44100;
export const DUREE_EVOLUTION_CREATURE = 1.6;

export function creerEvolutionCreatureWav() {
  const total = Math.round(TAUX * DUREE_EVOLUTION_CREATURE);
  const canaux = [new Float64Array(total), new Float64Array(total)];

  // Corde pincée : partiels presque harmoniques, les aigus s'éteignent d'abord.
  const corde = (debut, f, force, pan, tenue) => {
    const depart = Math.round(debut * TAUX);
    for (let i = depart; i < total; i += 1) {
      const t = (i - depart) / TAUX;
      let v = 0;
      for (let n = 1; n <= 7; n += 1) {
        const partiel = f * n * Math.sqrt(1 + .0004 * n * n);
        v += Math.sin(2 * Math.PI * partiel * t) * Math.exp(-t * (1 + .7 * (n - 1)) / tenue) / n ** 1.7;
      }
      v *= force * (1 - Math.exp(-t / .003));
      canaux[0][i] += v * (1 - pan);
      canaux[1][i] += v * (1 + pan);
    }
  };
  // Ré majeur, dans le médium : ré, la, ré, fa dièse.
  corde(.03, 293.66, .5, -.25, .5);
  corde(.23, 440, .5, -.1, .45);
  corde(.43, 587.33, .55, .1, .45);
  corde(.64, 739.99, .7, .2, .55);
  // La basse et l'octave qui ferment l'accord avec la dernière note.
  corde(.64, 146.83, .5, 0, .6);
  corde(.66, 1174.66, .18, -.2, .5);

  // Un peu d'espace : échos courts, croisés d'une oreille à l'autre.
  const secs = canaux.map((c) => Float64Array.from(c));
  for (const [ms, g] of [[43, .2], [71, .16], [113, .12], [167, .08], [229, .05]]) {
    const d = Math.round(ms * TAUX / 1000);
    for (let c = 0; c < 2; c += 1) for (let i = d; i < total; i += 1) canaux[c][i] += secs[1 - c][i - d] * g;
  }

  let crete = 0;
  const fondu = TAUX * .3;
  for (const canal of canaux) for (let i = 0; i < total; i += 1) {
    canal[i] *= Math.min(1, (total - 1 - i) / fondu);
    crete = Math.max(crete, Math.abs(canal[i]));
  }
  const gain = 10 ** (-3 / 20) / crete;
  const wav = Buffer.alloc(44 + total * 4);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(TAUX, 24); wav.writeUInt32LE(TAUX * 4, 28);
  wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(total * 4, 40);
  for (let i = 0; i < total; i += 1) for (let c = 0; c < 2; c += 1) {
    wav.writeInt16LE(Math.round(canaux[c][i] * gain * 32767), 44 + i * 4 + c * 2);
  }
  return wav;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wav = creerEvolutionCreatureWav();
  if (process.argv.includes('--verifier')) {
    if (!readFileSync(SORTIE).equals(wav)) throw new Error('evolution-creature.wav doit être régénéré');
    console.log('✓ evolution-creature.wav à jour');
  } else {
    writeFileSync(SORTIE, wav);
    console.log(`✓ evolution-creature.wav : ${DUREE_EVOLUTION_CREATURE} s, stéréo PCM 16 bits, ${TAUX} Hz, crête −3 dBFS`);
  }
}
