/**
 * Les trois sons de l'ouverture des boosters, sans source externe.
 *
 * node tools/make-sons-ouverture.mjs            # écrit les WAV livrés
 * node tools/make-sons-ouverture.mjs --verifier # vérifie leur reproductibilité
 *
 *   - booster-dechire : feuille métallisée, une pluie de micro-craquements ;
 *   - cartes-posees   : cinq cartes qui claquent sur le bois, au rythme de
 *     l'animation (`PAS_SORTIE` et `VOL_SORTIE` dans `RpgBoosterOuverture.jsx`) ;
 *   - coffret-ouvre   : secousses du bois, fermoir, grincement, souffle doré.
 *
 * Synthèse hors ligne uniquement : le jeu lit toujours un fichier audio.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const TAUX = 44100;
const DOSSIER = new URL('../src/games/assets/', import.meta.url);

function hasard(graine) {
  let g = graine >>> 0;
  return () => { g ^= g << 13; g ^= g >>> 17; g ^= g << 5; g >>>= 0; return g / 0x100000000; };
}
/** Bruit filtré : passe-bande à deux pôles, balayé de `f0` à `f1`. */
function souffle(sortie, alea, { debut, duree, f0, f1 = f0, q = 1, force, attaque = .002, chute = 4 }) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  const depart = Math.round(debut * TAUX), n = Math.round(duree * TAUX);
  for (let i = 0; i < n && depart + i < sortie.length; i += 1) {
    const t = i / n, w = 2 * Math.PI * (f0 + (f1 - f0) * t) / TAUX, a = Math.sin(w) / (2 * q);
    const x = alea() * 2 - 1;
    const y = (a * x - a * x2 + 2 * Math.cos(w) * y1 - (1 - a) * y2) / (1 + a);
    x2 = x1; x1 = x; y2 = y1; y1 = y;
    sortie[depart + i] += y * force * Math.min(1, i / (attaque * TAUX)) * Math.exp(-chute * t);
  }
}
function mode(sortie, { debut, f, force, chute, glisse = 0 }) {
  const depart = Math.round(debut * TAUX); let phase = 0;
  for (let i = 0; depart + i < sortie.length; i += 1) {
    const t = i / TAUX, e = Math.exp(-t / chute); if (e < .0005) break;
    phase += 2 * Math.PI * (f + glisse * e) / TAUX;
    sortie[depart + i] += Math.sin(phase) * force * e * Math.min(1, i / 40);
  }
}
function wav(son) {
  const n = son.length; let crete = 0;
  for (let i = 0; i < n; i += 1) { son[i] *= Math.min(1, (n - i) / (TAUX * .03)); crete = Math.max(crete, Math.abs(son[i])); }
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(TAUX, 24); b.writeUInt32LE(TAUX * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  // Saturation douce : le corps remonte sans écrêter les attaques.
  for (let i = 0; i < n; i += 1) b.writeInt16LE(Math.round(Math.tanh(son[i] / crete * 2.2) / Math.tanh(2.2) * .84 * 32767), 44 + i * 2);
  return b;
}

const SONS = {
  'booster-dechire.wav'() {
    const s = new Float64Array(Math.round(.62 * TAUX)), h = hasard(0x626f6f73);
    souffle(s, h, { debut: 0, duree: .5, f0: 2600, f1: 6200, q: .8, force: .5, attaque: .03, chute: 1 });
    for (let t = .01; t < .5; t += .003 + h() * .011) souffle(s, h, { debut: t, duree: .004 + h() * .012, f0: 1800 + h() * 6500, q: 2, force: .5 + h() * 1.6, attaque: .0004, chute: 5 });
    souffle(s, h, { debut: .47, duree: .14, f0: 1400, f1: 500, q: .7, force: 1.6, chute: 6 });
    return wav(s);
  },
  'cartes-posees.wav'() {
    const s = new Float64Array(Math.round(1.45 * TAUX)), h = hasard(0x63617274);
    for (let i = 0; i < 5; i += 1) {
      const vol = i * .11, choc = vol + .62;
      souffle(s, h, { debut: vol, duree: .3, f0: 900, f1: 3000, q: 1.2, force: .3, attaque: .08, chute: 3 });
      souffle(s, h, { debut: choc, duree: .05, f0: 2400 + h() * 700, f1: 900, q: .7, force: 1.5, attaque: .0005, chute: 7 });
      mode(s, { debut: choc, f: 128 + h() * 26, force: .75, chute: .05, glisse: 60 });
      mode(s, { debut: choc, f: 340 + h() * 60, force: .28, chute: .028 });
    }
    return wav(s);
  },
  'coffret-ouvre.wav'() {
    const s = new Float64Array(Math.round(1.7 * TAUX)), h = hasard(0x636f6666);
    for (let i = 0; i < 6; i += 1) {
      const t = .03 + i * .088;
      mode(s, { debut: t, f: 96 + h() * 30, force: .5 + i * .05, chute: .06, glisse: 40 });
      souffle(s, h, { debut: t, duree: .05, f0: 700, q: 1, force: .7, chute: 6 });
    }
    // Le fermoir de laiton.
    for (const [f, force, chute] of [[1240, .5, .09], [2310, .36, .07], [3970, .22, .045]]) mode(s, { debut: .57, f, force, chute });
    souffle(s, h, { debut: .57, duree: .03, f0: 3000, q: .8, force: 1.6, attaque: .0004, chute: 6 });
    // Le bois qui grince pendant que le couvercle bascule.
    for (let t = .6; t < .98; t += .012 + h() * .006) souffle(s, h, { debut: t, duree: .012, f0: 420 + (t - .6) * 900, q: 7, force: .9, attaque: .001, chute: 4 });
    mode(s, { debut: .64, f: 62, force: .8, chute: .25, glisse: 30 });
    // La lumière : un souffle et quelques éclats clairs.
    souffle(s, h, { debut: .62, duree: 1, f0: 700, f1: 5200, q: .9, force: .42, attaque: .12, chute: 3.4 });
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => mode(s, { debut: .68 + i * .07, f, force: .13, chute: .38 }));
    return wav(s);
  },
};

let ecart = false;
for (const [nom, creer] of Object.entries(SONS)) {
  const url = new URL(nom, DOSSIER), donnees = creer();
  if (process.argv.includes('--verifier')) { const ok = readFileSync(url).equals(donnees); ecart ||= !ok; console.log(`${ok ? '✓' : '✗'} ${nom}`); }
  else { writeFileSync(url, donnees); console.log(`écrit : ${nom} (${donnees.length} octets)`); }
}
if (ecart) process.exitCode = 1;
