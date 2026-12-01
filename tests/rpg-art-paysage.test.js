import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { RPG_DUEL_CARDS, RPG_ASCENSION_CARDS, cardArtId, cardById } from '../src/games/rpgCards.js';
import { cardArtPaysage, definirIllustrationsAffichees } from '../src/games/rpgCardArt.js';
import { alternativeDeCarte } from '../src/games/rpgCardArtAlternatives.js';

function dimensionsJpeg(fichier) {
  const data = readFileSync(fichier);
  assert.equal(data.readUInt16BE(0), 0xffd8, `${fichier} est un JPEG`);
  for (let i = 2; i + 9 < data.length;) {
    if (data[i] !== 0xff) { i += 1; continue; }
    const balise = data[i + 1];
    if (balise >= 0xc0 && balise <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(balise)) {
      return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
    }
    i += 2 + data.readUInt16BE(i + 2);
  }
  throw new Error(`${fichier} : dimensions JPEG introuvables`);
}

test('chaque créature large dispose d’une illustration paysage distincte', () => {
  const cartes = [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS].map(c => cardById(c.id))
    .filter(c => c && ['creature', 'hero'].includes(c.kind) && c.cost >= 5);
  assert.ok(cartes.length >= 59);
  for (const carte of cartes) {
    const art = cardArtId(carte), fichier = new URL(`../public/cards/landscape/${art}.jpg`, import.meta.url);
    assert.match(cardArtPaysage({ carteId: carte.id }), new RegExp(`/cards/landscape/${art}\\.jpg`));
    assert.ok(statSync(fichier).size > 1000);
    const [largeur, hauteur] = dimensionsJpeg(fichier);
    assert.ok(largeur > hauteur, `${carte.id} doit avoir une illustration paysage`);
  }
  assert.equal(cardArtPaysage({ carteId: 'chien-du-guet' }), null);
});

test('les illustrations alternatives et Furie conservent leur face spécifique', () => {
  const alternatives = ['susanoo', 'orochi', 'cavalier-des-deux-sabres', 'oni-de-la-fournaise',
    'kagutsuchi-flamme-originelle', 'tojiro-le-pourfendeur', 'daimyo-du-soleil-rouge',
    'la-devoreuse', 'celui-qui-juge', 'passeur-au-masque-de-chacal',
    'maitre-des-hieroglyphes', 'faucon-du-zenith', 'lionne-du-midi-ardent',
    'dame-aux-ailes-d-or', 'seigneur-des-machoires', 'galion-de-la-flotte',
    'le-chasseur-d-ocracoke', 'la-barbe-rousse', 'la-barbe-noire', 'anqa-des-braises',
    'ifrit-des-ergs', 'cavalier-amazigh-du-desert', 'valkyrie-des-glaces',
    'geant-des-banquises', 'drakkar-a-tete-de-dragon', 'kraken', 'leviathan',
    'jormungandr', 'tour-des-tenebres', 'tarek', 'ifrit-al-ahmar',
    'pere-des-corbeaux', 'serpent-du-monde'];
  const attendues = [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS].map(c => cardById(c.id))
    .filter(c => c && ['creature', 'hero'].includes(c.kind) && c.cost >= 5)
    .map(cardArtId).filter(id => alternativeDeCarte(id));
  assert.deepEqual([...new Set(alternatives)].sort(), [...new Set(attendues)].sort());
  const furies = ['jarl-du-dernier-rempart', 'jarl-au-marteau-de-guerre', 'valkyrie-des-neuf-nuits', 'maitre-du-marteau'];
  try {
    definirIllustrationsAffichees([...alternatives, 'tengu-du-mont-ardent']);
    for (const id of alternatives) {
      assert.match(cardArtPaysage({ carteId: id }), new RegExp(`/cards/landscape/alt/${id}\\.jpg`));
      const [largeur, hauteur] = dimensionsJpeg(new URL(`../public/cards/landscape/alt/${id}.jpg`, import.meta.url));
      assert.ok(largeur > hauteur, `${id} alternative doit être en paysage`);
    }
    assert.equal(cardArtPaysage({ carteId: 'tengu-du-mont-ardent' }), null);
    for (const id of furies) {
      assert.match(cardArtPaysage({ carteId: id, furieDeclenchee: true }), new RegExp(`/cards/landscape/${id}-furie\\.jpg`));
      const [largeur, hauteur] = dimensionsJpeg(new URL(`../public/cards/landscape/${id}-furie.jpg`, import.meta.url));
      assert.ok(largeur > hauteur, `${id} Furie doit être en paysage`);
    }
    assert.equal(cardArtPaysage({ carteId: 'susanoo', furieDeclenchee: true }), null);
    assert.ok(cardArtPaysage({ carteId: 'jarl-au-marteau-de-guerre' }));
  } finally { definirIllustrationsAffichees([]); }
});
