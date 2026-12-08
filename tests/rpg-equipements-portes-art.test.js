import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { RPG_ARME_CARDS } from '../src/games/rpgCards.js';
import { cardArt, cardArtEntite, CARD_ART_LARGEUR, CARD_ART_HAUTEUR } from '../src/games/rpgCardArt.js';

const suivi = JSON.parse(readFileSync(new URL('../docs/rpg/equipements-portes.json', import.meta.url), 'utf8'));
const refaits = suivi.equipements.filter(e => e.statut === 'refait');

function dimensionsJpeg(octets) {
  assert.equal(octets.readUInt16BE(0), 0xffd8, 'JPEG valide');
  for (let i = 2; i + 9 < octets.length;) {
    if (octets[i] !== 0xff) { i++; continue; }
    const marqueur = octets[i + 1];
    if (marqueur >= 0xc0 && marqueur <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marqueur)) {
      return [octets.readUInt16BE(i + 7), octets.readUInt16BE(i + 5)];
    }
    i += 2 + octets.readUInt16BE(i + 2);
  }
  throw new Error('Dimensions JPEG introuvables');
}

test('la refonte terminée couvre chaque équipement actif exactement une fois', () => {
  const ids = suivi.equipements.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...ids].sort(), RPG_ARME_CARDS.map(c => c.id).sort());
  assert.equal(refaits.length, RPG_ARME_CARDS.length, 'tous les équipements actifs sont refaits');
  for (const e of suivi.equipements) assert.ok(['refait', 'a-faire'].includes(e.statut), e.id);
});

for (const { id, revision = suivi.revision } of refaits) test(`${id} : portrait optimisé, illustration renouvelée dans le catalogue et sur la table`, () => {
  const image = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
  assert.deepEqual(dimensionsJpeg(image), [CARD_ART_LARGEUR, CARD_ART_HAUTEUR]);
  assert.ok(image.length < 260 * 1024);
  assert.equal(cardArt(id), `/cards/${id}.jpg?v=${revision}`);
  assert.equal(cardArtEntite({ carteId: id }), cardArt(id));
});

test('chaque illustration portée est distincte et les images non refaites gardent leur cache', () => {
  const empreintes = refaits.map(({ id }) => createHash('sha256')
    .update(readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url))).digest('hex'));
  assert.equal(new Set(empreintes).size, refaits.length);
  for (const { id } of suivi.equipements.filter(e => e.statut === 'a-faire')) {
    assert.ok(!cardArt(id).includes(`?v=${suivi.revision}`), id);
  }
});

test('le suivi de la passe en ombres reste distinct de la première refonte portée', () => {
  const ombres = suivi.equipements.filter(e => e.ombreStatut === 'refait');
  assert.equal(ombres.length, RPG_ARME_CARDS.length, 'la passe en ombres est terminée pour tous les équipements');
  for (const e of suivi.equipements) {
    assert.ok(['refait', 'a-faire'].includes(e.ombreStatut), e.id);
    if (e.ombreStatut === 'refait') {
      assert.match(e.revision, /^equipements-ombres(?:-[a-z]+)?-v\d+$/, e.id);
      assert.equal(cardArt(e.id), `/cards/${e.id}.jpg?v=${e.revision}`, e.id);
    } else {
      assert.ok(!cardArt(e.id).includes('?v=equipements-ombres-v1'), e.id);
    }
  }
});

test('la nouvelle Arbalète et la Lance lunaire invalident leurs anciens caches', () => {
  assert.equal(cardArt('arbalete-de-precision'), '/cards/arbalete-de-precision.jpg?v=equipements-ombres-corbeau-v3');
  assert.equal(cardArt('lance-de-la-lune-givree'), '/cards/lance-de-la-lune-givree.jpg?v=equipements-ombres-v1');
});
