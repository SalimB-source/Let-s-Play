import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { DUREE_GLITCH_ARRIVEE, IMPACTS_GLITCH_ARRIVEE, RPG_GLITCH_ARRIVEE_SFX, nouvellesInfiltrations, releverGlitchArrivee, preparerGlitchArrivee, intensiteGlitchArrivee, dessinerGlitchArrivee } from '../src/games/rpgGlitchArrivee.js';
import { creerGlitchInfiltrationWav, DUREE_GLITCH_AUDIO } from '../tools/make-infiltration-glitch.mjs';
import { rpgSfx, RpgAudioPlayer } from '../src/games/rpgAudio.js';
import { RPG_NIVEAUX_ECHANTILLONS, gainEchantillon } from '../src/games/rpgNiveauxSons.js';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const creature = (id, plus = {}) => ({ id, pv: 3, infiltration: true, ...plus });

test('uniquement les nouvelles présences vivantes avec Infiltration active', () => {
  const entites = [creature('nouvelle'), creature('existante'), creature('visible', { infiltration: false }),
    creature('morte', { pv: 0 }), creature('silence', { silence: true })];
  assert.deepEqual(nouvellesInfiltrations(entites, null), [], 'pas de rejeu de sauvegarde');
  assert.deepEqual(nouvellesInfiltrations(entites, new Set(['existante'])).map(e => e.id), ['nouvelle']);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : repère zoomé, bonne créature, pas la main`, () => {
  const dom = new JSDOM(`<div id="table"><div ${moba ? 'data-moba-entity' : 'data-entity-id'}="a"><button class="rpg-card"><img src="a.jpg"></button></div></div>`);
  try {
    const table = dom.window.document.getElementById('table');
    table.getBoundingClientRect = () => ({ left: 20, top: 40, width: 400, height: 300 });
    Object.defineProperty(table, 'clientWidth', { value: 800 });
    table.querySelector('.rpg-card').getBoundingClientRect = () => ({ left: 70, top: 90, width: 50, height: 70 });
    const cibles = releverGlitchArrivee(table, [creature('a'), creature('absente')]);
    assert.equal(cibles.length, 1);
    assert.deepEqual([cibles[0].left, cibles[0].top, cibles[0].width, cibles[0].height], [100, 100, 100, 140]);
    assert.match(cibles[0].image.src, /a.jpg$/);
  } finally { dom.window.close(); }
});

test('deux ruptures espacées, durée courte, dessin déterministe et extinction complète', () => {
  assert.equal(DUREE_GLITCH_ARRIVEE, DUREE_GLITCH_AUDIO * 1000);
  assert.equal(IMPACTS_GLITCH_ARRIVEE.length, 2);
  assert.ok(IMPACTS_GLITCH_ARRIVEE[1] - IMPACTS_GLITCH_ARRIVEE[0] >= 1000 / 3);
  for (const ms of [-1, 0, DUREE_GLITCH_ARRIVEE, 2000]) assert.equal(intensiteGlitchArrivee(ms), 0);
  for (const ms of IMPACTS_GLITCH_ARRIVEE) assert.equal(intensiteGlitchArrivee(ms), 1);
  const effet = { id: 'g1', cibles: [{ entityId: 'a', left: 40, top: 60, width: 80, height: 110 }] };
  const vue = { w: 500, h: 400, densite: 1 };
  assert.deepEqual(preparerGlitchArrivee(effet, vue), preparerGlitchArrivee(effet, vue));
  assert.notDeepEqual(preparerGlitchArrivee(effet, vue), preparerGlitchArrivee({ ...effet, id: 'g2' }, vue));
});

test('la toile dessine aux positions suivies et ne garde rien après la fin ou le départ', () => {
  const ancien = globalThis.document;
  const appels = [];
  const gradient = () => ({ addColorStop() {} });
  const ctx = { canvas: { width: 500, height: 400 }, setTransform() {}, clearRect() { appels.push('clear'); },
    save() {}, restore() {}, createLinearGradient: gradient, createRadialGradient: gradient,
    fillRect(...args) { appels.push(args); }, drawImage(...args) { appels.push(args); } };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
  try {
    const node = { isConnected: true };
    const cible = { entityId: 'a', node, left: 20, top: 30, width: 80, height: 100,
      image: { complete: true, naturalWidth: 768, naturalHeight: 960 } };
    const scene = preparerGlitchArrivee({ id: 1, cibles: [cible] }, { densite: 1 });
    dessinerGlitchArrivee(ctx, scene, 180, [{ x: 100, y: 60 }]);
    const fragments = appels.filter(a => Array.isArray(a) && a.length === 9);
    assert.equal(fragments.length, 15);
    assert.ok(fragments.every(a => a.slice(1).every(Number.isFinite)));
    assert.ok(fragments.every(a => a[5] > 90 && a[6] >= 90), 'les fragments suivent la carte déplacée');
    appels.length = 0;
    node.isConnected = false;
    dessinerGlitchArrivee(ctx, scene, 650);
    assert.deepEqual(appels, ['clear']);
    node.isConnected = true;
    appels.length = 0;
    dessinerGlitchArrivee(ctx, scene, DUREE_GLITCH_ARRIVEE);
    assert.deepEqual(appels, ['clear']);
  } finally { if (ancien === undefined) delete globalThis.document; else globalThis.document = ancien; }
});

test('le glitch sonore est un fichier original reproductible, court, mesuré et sans saturation', () => {
  const wav = readFileSync(new URL('../src/games/assets/infiltration-glitch.wav', import.meta.url));
  assert.deepEqual(wav, creerGlitchInfiltrationWav());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.readUInt16LE(22), 2);
  assert.equal(wav.readUInt32LE(40) / wav.readUInt32LE(28), DUREE_GLITCH_AUDIO);
  assert.deepEqual(rpgSfx(RPG_GLITCH_ARRIVEE_SFX), [{ kind: 'sample', at: 0, dur: DUREE_GLITCH_AUDIO, g: 1 }]);
  let pic = 0;
  for (let i = 44; i < wav.length; i += 2) pic = Math.max(pic, Math.abs(wav.readInt16LE(i)) / 32768);
  assert.ok(Math.abs(20 * Math.log10(pic) + 4) < .01);
  assert.equal(wav.readInt16LE(wav.length - 2), 0);
  const [lufs, crete] = RPG_NIVEAUX_ECHANTILLONS[RPG_GLITCH_ARRIVEE_SFX];
  assert.ok(Math.abs(20 * Math.log10(pic) - crete) < .01);
  assert.ok(Math.abs(lufs + 20 * Math.log10(gainEchantillon(RPG_GLITCH_ARRIVEE_SFX)) + 20) < .01);
  const lecteur = new RpgAudioPlayer();
  assert.ok(lecteur.echantillonsParNom.has(RPG_GLITCH_ARRIVEE_SFX));
  lecteur.destroy();
});

test('Duel et Conquête utilisent la même toile non interactive, vitesse et mouvement réduit inclus', () => {
  for (const nom of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) {
    assert.match(lire(nom), /useRpgGlitchArrivee\(duel,/);
    assert.match(lire(nom), /<RpgGlitchArrivee/);
  }
  assert.match(lire('RpgGlitchArrivee.jsx'), /useToileTable\(effet, REGLAGES\)/);
  assert.match(lire('RpgGlitchArrivee.jsx'), /aria-hidden="true"/);
  const css = lire('rpg-glitch-arrivee.css');
  assert.match(css, /pointer-events: none/);
  assert.match(css, /calc\(1\.12s \* var\(--rpg-anim-scale, 1\)\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /is-reduced/);
});
