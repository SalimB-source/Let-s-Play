/**
 * Les sons de l'ouverture des boosters et des coffres de quête, sans source externe.
 *
 * node tools/make-sons-ouverture.mjs            # écrit les WAV livrés
 * node tools/make-sons-ouverture.mjs --verifier # vérifie leur reproductibilité
 *
 *   - booster-dechire : feuille métallisée, une pluie de micro-craquements ;
 *   - cartes-posees   : cinq cartes qui claquent sur le bois, au rythme de
 *     l'animation (`PAS_SORTIE` et `VOL_SORTIE` dans `RpgBoosterOuverture.jsx`) ;
 *   - coffret-ouvre   : secousses de plus en plus fortes, explosion puis pluie
 *     de pièces (à 0,97 s, comme `ECLAT_COFFRET`) ;
 *   - coffre-coup     : un coup sur un coffre de quête, bois sourd, ferrures
 *     qui vibrent et pièces qui sautent dedans.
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
  'coffre-coup.wav'() {
    const s = new Float64Array(Math.round(.6 * TAUX)), h = hasard(0x636f7570);
    souffle(s, h, { debut: 0, duree: .045, f0: 1900, f1: 500, q: .7, force: 2.6, attaque: .0004, chute: 6 });
    mode(s, { debut: 0, f: 92, force: 1.9, chute: .085, glisse: 70 });
    mode(s, { debut: 0, f: 214, force: .7, chute: .05, glisse: 30 });
    for (const [f, force, chute] of [[1180, .16, .09], [1890, .11, .07], [2740, .07, .05]]) mode(s, { debut: .002, f, force, chute });
    for (let i = 0; i < 9; i += 1) {
      const t = .05 + h() * .3, f = 2900 + h() * 2300, force = .1 + h() * .12;
      for (const [k, part, chute] of [[1, 1, .05], [1.62, .6, .035], [2.41, .3, .025]]) mode(s, { debut: t, f: f * k, force: force * part, chute });
    }
    return wav(s);
  },
  'coffret-ouvre.wav'() {
    const s = new Float64Array(Math.round(3 * TAUX)), h = hasard(0x636f6666);
    for (let i = 0; i < 11; i += 1) {
      const t = .03 + i * .088;
      mode(s, { debut: t, f: 96 + h() * 30, force: .22 + i * .05, chute: .06, glisse: 40 });
      souffle(s, h, { debut: t, duree: .05, f0: 700, q: 1, force: .25 + i * .06, chute: 6 });
    }
    // La lumière monte pendant qu'il tremble.
    souffle(s, h, { debut: .1, duree: .86, f0: 300, f1: 2400, q: 1.4, force: .5, attaque: .7, chute: .2 });
    // L'explosion : un coup sourd, le souffle, le bois qui se brise.
    mode(s, { debut: .97, f: 38, force: 3.2, chute: .42, glisse: 74 });
    mode(s, { debut: .97, f: 83, force: 1.3, chute: .2, glisse: 60 });
    souffle(s, h, { debut: .965, duree: .09, f0: 2600, f1: 500, q: .5, force: 4.4, attaque: .0004, chute: 5 });
    souffle(s, h, { debut: .97, duree: 1.5, f0: 420, f1: 90, q: .5, force: 3, attaque: .004, chute: 4.5 });
    for (let i = 0; i < 26; i += 1) souffle(s, h, { debut: 1 + h() ** 2 * .7, duree: .012 + h() * .03, f0: 500 + h() * 1900, q: 1.6, force: 1.6 * (1 - i / 34), attaque: .0004, chute: 6 });
    // Les pièces retombent sur la table, de plus en plus rares.
    for (let i = 0; i < 34; i += 1) {
      const t = 1.3 + h() ** 1.5 * 1.35, f = 2900 + h() * 2300, force = .1 + h() * .14;
      for (const [k, part, chute] of [[1, 1, .07], [1.62, .6, .045], [2.41, .3, .03]]) mode(s, { debut: t, f: f * k, force: force * part, chute });
    }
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
