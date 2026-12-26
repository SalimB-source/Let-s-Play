/**
 * Montée de niveau d'une créature : son original, sans source externe.
 *
 * node tools/make-son-montee-niveau.mjs            # écrit le WAV livré
 * node tools/make-son-montee-niveau.mjs --verifier # vérifie sa reproductibilité
 *
 * Ancien son, gardé à côté de celui que joue l'évolution des créatures
 * (`make-son-evolution-creature.mjs`, `montee_niveau_creature`).
 *
 * Calé sur l'ancienne animation de 2 s :
 *  - 0 → 0,44 s   un souffle d'énergie monte en tourbillonnant (bruit filtré
 *                 dont la brillance s'ouvre, glissando discret) ;
 *  - 0,42 s       un tintement doux quand l'énergie atteint la carte ;
 *  - 0,84 → 1,16 s le front de lumière : arpège de cloches cristallines qui
 *                 monte, crépitement d'étincelles ;
 *  - 1,72 s       la carte retombe : choc grave et cloche profonde, puis une
 *                 traîne scintillante qui s'éteint.
 * Une petite réverbération (quatre peignes, deux passe-tout) donne l'espace.
 * Synthèse hors ligne uniquement : le jeu lit un fichier, avec sa
 * normalisation (`rpgNiveauxSons.js`), son volume et sa sourdine habituels.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const SORTIE = new URL('../src/games/assets/montee-niveau.wav', import.meta.url);
const TAUX = 44100;
export const DUREE_MONTEE_NIVEAU = 2.9;

export function creerMonteeNiveauWav() {
  const total = Math.round(TAUX * DUREE_MONTEE_NIVEAU);
  const sec = [new Float64Array(total), new Float64Array(total)];
  let graine = 0x6e697665;
  const bruit = () => {
    graine ^= graine << 13; graine ^= graine >>> 17; graine ^= graine << 5;
    return (graine >>> 0) / 0x100000000 * 2 - 1;
  };
  const ajouter = (i, valeur, pan = 0) => {
    if (i < 0 || i >= total) return;
    sec[0][i] += valeur * (1 - pan * .45);
    sec[1][i] += valeur * (1 + pan * .45);
  };
  const lisse = (a, b, v) => { const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x); };

  // 1. Le souffle d'énergie qui monte (0 → 0,48 s), puis tient sous la scène.
  {
    let bas = 0, passe = 0, phaseTon = 0;
    const fin = Math.round(1.8 * TAUX);
    for (let i = 0; i < fin; i += 1) {
      const t = i / TAUX;
      // La coupure du filtre s'ouvre de 300 Hz à 5 kHz pendant la montée.
      const ouverture = lisse(0, .46, t);
      const coupure = 300 + 4700 * ouverture * ouverture;
      const k = 1 - Math.exp(-2 * Math.PI * coupure / TAUX);
      const n = bruit();
      bas += k * (n - bas);
      passe += .02 * (bas - passe); // retire le grave sourd : un souffle, pas un grondement
      const souffle = (bas - passe);
      const enveloppe = lisse(0, .4, t) * (1 - .72 * lisse(.44, .6, t)) * (1 - lisse(1.4, 1.8, t));
      const tourbillon = .75 + .25 * Math.sin(2 * Math.PI * (3 + 9 * ouverture) * t);
      const pan = Math.sin(2 * Math.PI * 1.3 * t) * .6;
      // Glissando très discret sous le souffle : il donne la direction.
      phaseTon += 2 * Math.PI * (180 + 520 * ouverture) / TAUX;
      const ton = Math.sin(phaseTon) * .08 * lisse(.05, .4, t) * (1 - lisse(.4, .55, t));
      ajouter(i, (souffle * 1.6 * tourbillon + ton) * enveloppe * .55, pan);
    }
  }

  // Cloche : partiels inharmoniques, les aigus s'éteignent plus vite.
  const cloche = (debut, fondamentale, force, pan, longueur = 1.6, brillance = 1) => {
    const partiels = [[1, 1, 1], [2.01, .55, .62], [2.76, .38 * brillance, .42], [4.07, .22 * brillance, .26], [5.43, .12 * brillance, .17]];
    const depart = Math.round(debut * TAUX);
    const fin = Math.min(total, depart + Math.round(longueur * 1.6 * TAUX));
    for (let i = depart; i < fin; i += 1) {
      const t = (i - depart) / TAUX;
      const attaque = 1 - Math.exp(-t / .002);
      let v = 0;
      for (const [rapport, amplitude, extinction] of partiels) {
        v += amplitude * Math.sin(2 * Math.PI * fondamentale * rapport * t + rapport) * Math.exp(-t / (longueur * extinction));
      }
      ajouter(i, v * attaque * force, pan);
    }
  };

  // 2. L'énergie atteint la carte : un tintement doux.
  cloche(.42, 1318.5, .16, 0, .5);

  // 3. Le front de lumière : arpège ascendant (la majeur) et étincelles.
  [[.86, 880, -.35], [.94, 1108.7, -.12], [1.02, 1318.5, .12], [1.1, 1760, .35]]
    .forEach(([debut, f, pan], n) => cloche(debut, f, .2 + n * .02, pan, .9, .8));
  {
    // Étincelles : petits pings aigus aléatoires, plus denses au milieu.
    for (let e = 0; e < 70; e += 1) {
      const debut = .84 + .36 * ((bruit() + 1) / 2) + (e > 50 ? .5 + .9 * ((bruit() + 1) / 2) : 0);
      const f = 3200 + 4200 * ((bruit() + 1) / 2);
      const force = (e > 50 ? .025 : .045) * (.4 + .6 * ((bruit() + 1) / 2));
      const pan = bruit() * .8;
      const depart = Math.round(debut * TAUX), duree = Math.round(.06 * TAUX);
      for (let i = 0; i < duree; i += 1) {
        const t = i / TAUX;
        ajouter(depart + i, Math.sin(2 * Math.PI * f * t) * Math.exp(-t / .012) * force, pan);
      }
    }
  }

  // 4. La carte retombe (1,72 s) : choc grave, cloche profonde, traîne.
  {
    const depart = Math.round(1.72 * TAUX);
    let phase = 0;
    for (let i = depart; i < Math.min(total, depart + Math.round(.6 * TAUX)); i += 1) {
      const t = (i - depart) / TAUX;
      const f = 46 + 70 * Math.exp(-t / .03); // la hauteur chute : un poids qui se pose
      phase += 2 * Math.PI * f / TAUX;
      const corps = Math.sin(phase) * Math.exp(-t / .16) * (1 - Math.exp(-t / .002));
      const claque = bruit() * Math.exp(-t / .006) * .35;
      ajouter(i, (corps * .9 + claque) * .7, 0);
    }
    cloche(1.72, 220, .34, 0, 1.4, .9);
    cloche(1.725, 440 * 1.5, .1, .2, 1.1, .6);
  }

  // Réverbération de Schroeder, discrète.
  const reverb = (entree, decalage) => {
    const sortie = new Float64Array(total);
    for (const [ms, g] of [[29.7, .78], [37.1, .76], [41.1, .74], [43.7, .72]]) {
      const d = Math.round((ms + decalage) * TAUX / 1000);
      const tampon = new Float64Array(total);
      for (let i = 0; i < total; i += 1) {
        tampon[i] = entree[i] + (i >= d ? tampon[i - d] * g : 0);
        sortie[i] += tampon[i] * .25;
      }
    }
    for (const [ms, g] of [[5, .7], [1.7, .7]]) {
      const d = Math.round(ms * TAUX / 1000);
      const copie = Float64Array.from(sortie);
      for (let i = 0; i < total; i += 1) {
        sortie[i] = -g * copie[i] + (i >= d ? copie[i - d] + g * sortie[i - d] : 0);
      }
    }
    return sortie;
  };
  const canaux = sec.map((canal, c) => {
    const humide = reverb(canal, c * 1.3);
    return canal.map((v, i) => v + humide[i] * .22);
  });
  for (const canal of canaux) {
    for (let i = 0; i < total; i += 1) canal[i] *= Math.min(1, (total - 1 - i) / (TAUX * .25), i / (TAUX * .004) + .0001);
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


function encoderWav(canaux, gain) {
  const total = canaux[0].length;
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
  for (const [sortie, wav, duree] of [
    [SORTIE, creerMonteeNiveauWav(), DUREE_MONTEE_NIVEAU],
  ]) {
    const nom = sortie.pathname.split('/').pop();
    if (process.argv.includes('--verifier')) {
      if (!readFileSync(sortie).equals(wav)) throw new Error(`${nom} doit être régénéré`);
      console.log(`✓ ${nom} à jour`);
    } else {
      writeFileSync(sortie, wav);
      console.log(`✓ ${nom} : ${duree} s, stéréo PCM 16 bits, ${TAUX} Hz, crête −3 dBFS`);
    }
  }
}
