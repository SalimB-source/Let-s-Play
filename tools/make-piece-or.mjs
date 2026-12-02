/**
 * Gain de pièces : cliquetis métallique original, sans source externe.
 *
 * node tools/make-piece-or.mjs            # écrit le WAV livré
 * node tools/make-piece-or.mjs --verifier # vérifie sa reproductibilité
 *
 * Trois petits chocs irréguliers excitent des modes inharmoniques de métal.
 * Pas de gamme ascendante ni de bip : les partiels aigus s'éteignent plus
 * vite que le corps du tintement. La dernière pièce rebondit doucement.
 * Synthèse hors ligne uniquement : le jeu lit toujours un fichier audio,
 * avec sa normalisation, son volume et sa sourdine habituels.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SORTIE = new URL('../src/games/assets/piece-or.wav', import.meta.url);
const TAUX = 44100;
const DUREE = .82;

export function creerPieceOrWav() {
  const total = Math.round(TAUX * DUREE);
  const canaux = [new Float64Array(total), new Float64Array(total)];
  let graine = 0x70696563;
  const bruit = () => {
    graine ^= graine << 13; graine ^= graine >>> 17; graine ^= graine << 5;
    return (graine >>> 0) / 0x100000000 * 2 - 1;
  };
  // Fréquences volontairement non harmoniques : une petite pièce, pas une note.
  const modes = [
    [2183, .52, .105], [3461, .36, .082], [4919, .23, .055],
    [6389, .13, .036], [8171, .06, .021],
  ];
  const chocs = [
    { debut: .008, force: 1, accord: 1, pan: -.12 },
    { debut: .081, force: .72, accord: 1.067, pan: .16 },
    { debut: .167, force: .45, accord: .973, pan: -.06 },
    { debut: .246, force: .17, accord: 1.029, pan: .1 },
  ];
  for (const choc of chocs) {
    const depart = Math.round(choc.debut * TAUX);
    let precedent = 0;
    for (let i = depart; i < total; i += 1) {
      const t = (i - depart) / TAUX;
      const attaque = 1 - Math.exp(-t / .00045);
      const resonance = modes.reduce((somme, [frequence, force, extinction], index) =>
        somme + force * Math.sin(2 * Math.PI * frequence * choc.accord * t + index * .71)
          * Math.exp(-t / extinction), 0);
      const alea = bruit();
      const clic = (alea - precedent) * .12 * Math.exp(-t / .0015);
      precedent = alea;
      const valeur = choc.force * attaque * (resonance + clic);
      canaux[0][i] += valeur * (1 - choc.pan * .35);
      canaux[1][i] += valeur * (1 + choc.pan * .35);
    }
  }
  // Petite réflexion de la surface ; pas de longue réverbération dans le duel.
  const retard = Math.round(.019 * TAUX);
  for (const canal of canaux) {
    for (let i = total - 1; i >= retard; i -= 1) canal[i] += canal[i - retard] * .07;
    for (let i = 0; i < total; i += 1) {
      canal[i] *= Math.min(1, (total - 1 - i) / (TAUX * .035));
    }
  }
  let crete = 0;
  for (const canal of canaux) for (const valeur of canal) crete = Math.max(crete, Math.abs(valeur));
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
  const wav = creerPieceOrWav();
  if (process.argv.includes('--verifier')) {
    if (!readFileSync(SORTIE).equals(wav)) throw new Error('piece-or.wav doit être régénéré');
    console.log('✓ Tintement métallique à jour');
  } else {
    writeFileSync(SORTIE, wav);
    console.log(`✓ piece-or.wav : ${DUREE} s, stéréo PCM 16 bits, ${TAUX} Hz, crête −3 dBFS`);
  }
}
