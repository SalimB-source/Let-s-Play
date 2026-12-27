import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { demarrerGlisserAttaque } from '../src/games/rpgGlisserAttaque.js';

function scene({ debut = true, type = 'touch' } = {}) {
  const dom = new JSDOM('<button id="source"></button><button id="cible"></button>', { pretendToBeVisual: true });
  const { document: doc } = dom.window;
  const [source, element] = [doc.querySelector('#source'), doc.querySelector('#cible')];
  element.getBoundingClientRect = () => ({ left: 100, top: 100, right: 160, bottom: 180, width: 60, height: 80 });
  const appels = [];
  const visees = [];
  const annuler = demarrerGlisserAttaque({ pointerId: 1, pointerType: type, isPrimary: true, button: 0, clientX: 10, clientY: 300 }, {
    source, cibles: () => [{ id: 'proie', element }],
    onDebut: () => { appels.push('debut'); return debut; },
    onViser: (id) => visees.push(id),
    onFrappe: (id) => appels.push(`frappe:${id}`),
    onAbandon: (point) => appels.push(point ? 'abandon' : 'interrompu'),
  });
  const envoyer = (nom, x = 0, y = 0, pointerId = 1) => {
    const e = new dom.window.Event(nom, { bubbles: true, cancelable: true });
    Object.assign(e, { pointerId, clientX: x, clientY: y });
    dom.window.dispatchEvent(e);
  };
  return { visees, dom, doc, source, element, appels, annuler, envoyer };
}

for (const type of ['touch', 'mouse']) test(`${type} : lâcher sur une cible légale frappe et avale le clic`, () => {
  const s = scene({ type });
  let clics = 0;
  s.source.addEventListener('click', () => { clics += 1; });
  s.envoyer('pointermove', 60, 200);
  s.envoyer('pointermove', 130, 140);
  assert.ok(s.element.hasAttribute('data-visee-attaque'));
  s.envoyer('pointerup', 130, 140);
  assert.deepEqual(s.appels, ['debut', 'frappe:proie']);
  assert.deepEqual(s.visees, ['proie', null], 'la visée est annoncée puis retirée');
  assert.ok(!s.element.hasAttribute('data-visee-attaque'));
  s.source.click();
  assert.equal(clics, 0);
  s.source.click();
  assert.equal(clics, 1, 'un seul clic est avalé');
  s.dom.window.close();
});

test('un simple appui reste un clic', () => {
  const s = scene();
  s.envoyer('pointermove', 14, 303);
  s.envoyer('pointerup', 14, 303);
  assert.deepEqual(s.appels, []);
  s.dom.window.close();
});

test('lâcher dans le vide ou perdre le geste n’attaque jamais', () => {
  for (const [fin, attendu] of [[(s) => s.envoyer('pointerup', 400, 20), 'abandon'], [(s) => s.envoyer('pointercancel'), 'interrompu'], [(s) => s.annuler(), 'interrompu']]) {
    const s = scene();
    s.envoyer('pointermove', 60, 200);
    fin(s);
    s.envoyer('pointerup', 130, 140);
    assert.deepEqual(s.appels, ['debut', attendu]);
    s.dom.window.close();
  }
});

test('un geste refusé ou un second doigt ne fait rien', () => {
  const s = scene({ debut: false });
  s.envoyer('pointermove', 60, 200, 2);
  assert.deepEqual(s.appels, []);
  s.envoyer('pointermove', 60, 200);
  s.envoyer('pointerup', 130, 140);
  assert.deepEqual(s.appels, ['debut']);
  s.dom.window.close();
});
