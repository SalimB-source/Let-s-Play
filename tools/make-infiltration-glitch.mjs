/** Glitch d'arrivée original : bruit numérique haché, fragments stéréo et
 * chute de fréquence. Synthèse hors ligne uniquement ; le jeu lit ce WAV
 * via le lecteur, son limiteur et les réglages audio habituels.
 * node tools/make-infiltration-glitch.mjs [--verifier]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SORTIE = new URL('../src/games/assets/infiltration-glitch.wav', import.meta.url);
export const DUREE_GLITCH_AUDIO = 1.12;
const TAUX = 44100;

export function creerGlitchInfiltrationWav() {
  const total = Math.round(TAUX * DUREE_GLITCH_AUDIO);
  const canaux = [new Float64Array(total), new Float64Array(total)];
  let graine = 0x676c6974;
  const bruit = () => {
    graine ^= graine << 13; graine ^= graine >>> 17; graine ^= graine << 5;
    return (graine >>> 0) / 0x100000000 * 2 - 1;
  };
  // Les deux paquets principaux coïncident avec les ruptures visuelles.
  const fragments = [[.035, .075, .2, -.2], [.145, .2, 1, -.3], [.265, .09, .42, .35],
    [.59, .19, .8, .3], [.735, .11, .3, -.25], [.86, .18, .12, 0]];
  for (const [debut, duree, force, pan] of fragments) {
    const depart = Math.round(debut * TAUX);
    let phase = 0, retenu = 0, precedent = 0;
    for (let i = 0; i < Math.round(duree * TAUX) && depart + i < total; i++) {
      const t = i / TAUX, u = t / duree;
      // Enveloppe sans clic ; écrêtage doux et quantification volontaire de
      // la texture, pas du bus de sortie. Pas de son strident ni d'alarme.
      const enveloppe = Math.min(1, t / .008) * (1 - u) ** 1.4 * Math.min(1, (duree - t) / .015);
      const diviseur = 6 + Math.floor(u * 20);
      if (i % diviseur === 0) retenu = Math.round(bruit() * 12) / 12;
      const filtre = precedent * .68 + retenu * .32;
      precedent = filtre;
      phase += 2 * Math.PI * (900 * Math.exp(-t * 16) + 65) / TAUX;
      const grain = filtre * (.65 + .35 * Math.sin(t * 117)) + Math.sin(phase) * .18;
      const valeur = Math.tanh(grain * 1.8) * enveloppe * force;
      canaux[0][depart + i] += valeur * (1 - pan);
      canaux[1][depart + i] += valeur * (1 + pan);
    }
  }
  let pic = 0;
  for (const canal of canaux) for (const valeur of canal) pic = Math.max(pic, Math.abs(valeur));
  const gain = 10 ** (-4 / 20) / pic;
  const wav = Buffer.alloc(44 + total * 4);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(TAUX, 24); wav.writeUInt32LE(TAUX * 4, 28);
  wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(total * 4, 40);
  for (let i = 0; i < total; i++) for (let c = 0; c < 2; c++)
    wav.writeInt16LE(Math.round(canaux[c][i] * gain * 32767), 44 + i * 4 + c * 2);
  return wav;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wav = creerGlitchInfiltrationWav();
  if (process.argv.includes('--verifier')) {
    if (!readFileSync(SORTIE).equals(wav)) throw new Error('infiltration-glitch.wav doit être régénéré');
    console.log('✓ Glitch Infiltration à jour');
  } else {
    writeFileSync(SORTIE, wav);
    console.log('✓ infiltration-glitch.wav : 1,12 s, stéréo PCM 16 bits, crête −4 dBFS');
  }
}
