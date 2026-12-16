import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  createSessionSablier, sessionsSablierOuvertes, reinitialiserSessionsSablier,
} from '../src/games/rpgSessionSablier.js';

const lire = (chemin) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');

function environnement({ pont = true, pleinEcran = true } = {}) {
  const calls = [];
  const doc = { fullscreenElement: null };
  if (pleinEcran) {
    doc.documentElement = {
      requestFullscreen: async () => { calls.push('fullscreen'); doc.fullscreenElement = doc.documentElement; },
    };
    doc.exitFullscreen = async () => { calls.push('exit'); doc.fullscreenElement = null; };
  } else doc.documentElement = {};

  const win = {
    screen: { orientation: {
      lock: async (mode) => { calls.push(`lock:${mode}`); },
      unlock: () => calls.push('unlock'),
    } },
  };
  if (pont) win.LetsPlayAndroid = {
    setPaysageSablier: (actif) => calls.push(`paysage:${actif}`),
    setSablierActif: (actif) => calls.push(`sablier:${actif}`),
  };
  return { calls, win, doc };
}

test('la session active le paysage natif et le désactive en quittant', async () => {
  const e = environnement();
  const s = createSessionSablier(e.win, e.doc);
  await s.enter({ fullscreen: false });
  s.leave();
  assert.deepEqual(e.calls, ['paysage:true', 'sablier:true', 'paysage:false', 'sablier:false', 'unlock']);
});

test('le navigateur verrouille le paysage après le plein écran', async () => {
  const e = environnement({ pont: false });
  const s = createSessionSablier(e.win, e.doc);
  await s.enter();
  s.leave();
  assert.deepEqual(e.calls, ['fullscreen', 'lock:landscape', 'unlock', 'exit']);
});

test('une session de route garde le verrou natif sans ouvrir le plein écran', async () => {
  const e = environnement();
  const s = createSessionSablier(e.win, e.doc);
  await s.enter({ fullscreen: false });
  assert.deepEqual(e.calls, ['paysage:true', 'sablier:true']);
  s.leave();
  assert.deepEqual(e.calls, ['paysage:true', 'sablier:true', 'paysage:false', 'sablier:false', 'unlock']);
});

test('les sessions imbriquées ne libèrent le paysage qu’à la dernière fermeture', async () => {
  const e = environnement();
  reinitialiserSessionsSablier();
  const route = createSessionSablier(e.win, e.doc);
  const duel = createSessionSablier(e.win, e.doc);
  await route.enter({ fullscreen: false });
  await duel.enter({ fullscreen: false });
  assert.equal(sessionsSablierOuvertes(), 2);
  duel.leave();
  assert.equal(e.calls.length, 2);
  route.leave();
  assert.deepEqual(e.calls, ['paysage:true', 'sablier:true', 'paysage:false', 'sablier:false', 'unlock']);
  assert.equal(sessionsSablierOuvertes(), 0);
});

test('une ancienne APK sans pont reste jouable sans erreur', async () => {
  const e = environnement({ pont: false });
  const s = createSessionSablier(e.win, e.doc);
  await assert.doesNotReject(s.enter({ fullscreen: false }));
  s.leave();
  assert.deepEqual(e.calls, ['unlock']);
});

test('un pont Android défaillant ne bloque pas le démarrage', async () => {
  const e = environnement({ pont: false });
  e.win.LetsPlayAndroid = {
    setPaysageSablier: () => { throw new Error('pont indisponible'); },
    setSablierActif: () => {},
  };
  const s = createSessionSablier(e.win, e.doc);
  await assert.doesNotReject(s.enter({ fullscreen: false }));
  s.leave();
});

test('un appareil sans Fullscreen API reste utilisable', async () => {
  const e = environnement({ pont: false, pleinEcran: false });
  const s = createSessionSablier(e.win, e.doc);
  await assert.doesNotReject(s.enter());
  s.leave();
  assert.deepEqual(e.calls, ['lock:landscape', 'unlock']);
});

test('les trois routes du Sablier ouvrent la même session', () => {
  const main = lire('src/main.jsx');
  const lignes = main.split('\n').filter((l) => l.includes('sablier-de-bab-el'));
  assert.equal(lignes.length, 3);
  for (const ligne of lignes) {
    assert.match(ligne, /<SessionSablier>/);
    assert.match(ligne, /<\/SessionSablier>/);
  }
  assert.equal((main.match(/import SessionSablier from '\.\/games\/SessionSablier';/g) ?? []).length, 1);
});

test('la coque ne bloque plus les interactions en paysage', () => {
  const coque = lire('src/games/SessionSablier.jsx');
  assert.doesNotMatch(coque, /rpg-orientation-portrait|createPortal|stopImmediatePropagation/);
  assert.match(coque, /s\.enter\(\{ fullscreen: false \}\)/);
  const java = lire('android/app/src/main/java/dz/letsplay/officiel/MainActivity.java');
  assert.match(java, /public void setPaysageSablier\(boolean active\)/);
});
