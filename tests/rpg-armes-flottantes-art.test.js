import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { cardArt, CARD_ART_LARGEUR, CARD_ART_HAUTEUR } from '../src/games/rpgCardArt.js';
import { RPG_ARME_CARDS, cardById } from '../src/games/rpgCards.js';
import { RPG_TOUR_OUBLIEE_ARMES } from '../src/games/rpgTourOubliee.js';

const suivi = JSON.parse(readFileSync(new URL('../docs/rpg/equipements-portes.json', import.meta.url), 'utf8'));
const portes = new Map(suivi.equipements.filter(e => e.statut === 'refait')
  .map(e => [e.id, e.revision ?? suivi.revision]));

// Les armes du catalogue et celles de la Tour oubliée ont chacune leur peinture.
const ARMES_REPEINTES = [
  'sabre-maudit', 'braise-et-sable', 'khopesh-d-or', 'grappin-d-abordage',
  'takouba-des-pistes', 'baton-des-citernes', 'armure-de-cendres',
  'lance-de-givre', 'hache-de-la-banquise', 'sandales-de-tislit',
  'cuirasse-de-sel', 'javelot-du-beffroi', 'jitte-d-amayas',
  'lame-des-ergs', 'takouba-de-tin-hinan', 'sphere-de-rotation',
  'arc-long-des-dunes', 'carquois-de-braise', 'arbalete-de-precision',
  'arc-de-givre', 'sabre-du-croissant-noir', 'lance-de-la-lune-givree',
  'pilon-du-fossoyeur', 'marteau-du-tonnerre',
];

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

test('les armes repeintes livrent une image optimisée avec une URL de cache renouvelée', () => {
  const catalogue = new Set([...RPG_ARME_CARDS, ...RPG_TOUR_OUBLIEE_ARMES].map(c => c.id));
  assert.ok(ARMES_REPEINTES.every(id => catalogue.has(id)), 'le lot repeint reste au catalogue');
  for (const id of ARMES_REPEINTES) {
    assert.equal(cardById(id)?.kind, 'arme', id);
    const image = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
    assert.deepEqual(dimensionsJpeg(image), [CARD_ART_LARGEUR, CARD_ART_HAUTEUR], id);
    assert.ok(image.length < 260 * 1024, id);
    const revision = portes.has(id) ? portes.get(id) : id === 'arc-de-givre' ? 'arc-de-givre-unique-v2'
      : id === 'javelot-du-beffroi' ? 'javelot-beffroi-abstrait-v3' : 'armes-flottantes-v1';
    assert.match(cardArt(id), new RegExp(`/cards/${id}\\.jpg\\?v=${id === 'armure-de-cendres' ? 'armure-sans-casque-v3' : revision}$`), id);
  }
});
