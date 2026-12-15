/**
 * Échantillon de touche de machine à écrire, généré hors ligne.
 *
 * node tools/make-typewriter-key.mjs            # écrit le WAV livré
 * node tools/make-typewriter-key.mjs --verifier # vérifie sa reproductibilité
 *
 * Un choc sec de touche, le petit retour du mécanisme et une résonance
 * métallique très courte. Le navigateur ne synthétise rien : le lecteur joue
 * uniquement ce fichier, à faible dose, pendant la révélation du texte.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SORTIE = new URL('../src/games/assets/typewriter-key.wav', import.meta.url);
const TAUX = 44100;
const DUREE = 0.056;
const CRETE_DBFS = -3;

export function creerToucheMachineAEcrireWav() {
  const total = Math.round(TAUX * DUREE);
  const canaux = [new Float64Array(total), new Float64Array(total)];
  let graine = 0x74797065;
  const bruit = () => {
    graine ^= graine << 13; graine ^= graine >>> 17; graine ^= graine << 5;
    return (graine >>> 0) / 0x100000000 * 2 - 1;
  };
  // Des partiels inharmoniques et rapidement amortis donnent le petit choc
  // métallique d'une touche, sans hauteur musicale ni clochette répétitive.
  const modes = [
    [487, .20, .012], [913, .38, .009], [1681, .31, .006],
    [2879, .23, .0038], [4373, .13, .0025], [6311, .07, .0017],
  ];
  const chocs = [
    { debut: .001, force: 1, accord: 1, pan: -.12 },
    { debut: .014, force: .27, accord: 1.061, pan: .16 },
    { debut: .031, force: .12, accord: .947, pan: -.06 },
  ];

  for (const choc of chocs) {
    const depart = Math.round(choc.debut * TAUX);
    let precedent = 0;
    for (let i = depart; i < total; i += 1) {
      const t = (i - depart) / TAUX;
      const attaque = 1 - Math.exp(-t / .00022);
      const resonances = modes.reduce((somme, [frequence, force, extinction], index) => (
        somme + force * Math.sin(2 * Math.PI * frequence * choc.accord * t + index * .83)
          * Math.exp(-t / extinction)
      ), 0);
      const alea = bruit();
      const claquement = (alea - precedent) * .105 * Math.exp(-t / .0014);
      precedent = alea;
      const valeur = choc.force * attaque * (resonances + claquement);
      canaux[0][i] += valeur * (1 - choc.pan * .35);
      canaux[1][i] += valeur * (1 + choc.pan * .35);
    }
  }

  // Une extinction courte évite tout clic de boucle ou queue artificielle.
  const debutFondu = Math.round(.048 * TAUX);
  for (const canal of canaux) {
    for (let i = debutFondu; i < total; i += 1) {
      canal[i] *= 1 - (i - debutFondu) / (total - debutFondu);
    }
  }

  let crete = 0;
  for (const canal of canaux) for (const valeur of canal) crete = Math.max(crete, Math.abs(valeur));
  const gain = 10 ** (CRETE_DBFS / 20) / crete;
  const wav = Buffer.alloc(44 + total * 4);
  wav.write('RIFF', 0); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8);
  wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(TAUX, 24); wav.writeUInt32LE(TAUX * 4, 28);
  wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(total * 4, 40);
  for (let i = 0; i < total; i += 1) for (let canal = 0; canal < 2; canal += 1) {
    wav.writeInt16LE(Math.round(canaux[canal][i] * gain * 32767), 44 + i * 4 + canal * 2);
  }
  return wav;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const wav = creerToucheMachineAEcrireWav();
  if (process.argv.includes('--verifier')) {
    if (!readFileSync(SORTIE).equals(wav)) throw new Error('typewriter-key.wav doit être régénéré');
    console.log('✓ Touche de machine à écrire à jour');
  } else {
    writeFileSync(SORTIE, wav);
    console.log(`✓ typewriter-key.wav : ${DUREE} s, stéréo PCM 16 bits, ${TAUX} Hz, crête −3 dBFS`);
  }
}
