import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { RPG_DUEL_CARDS, RPG_ASCENSION_CARDS, cardArtId, cardById } from '../src/games/rpgCards.js';
import { cardArtPaysage, cardArtPaysagePlateau, definirIllustrationsAffichees } from '../src/games/rpgCardArt.js';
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

test('les décors prolongés sont réservés aux faces et formats correspondants', () => {
  const ids = ['jarl-au-marteau-de-guerre', 'susanoo', 'oni-de-la-fournaise',
    'kagutsuchi-flamme-originelle', 'maitre-des-hieroglyphes', 'tour-des-tenebres',
    'tin-hinan-des-pistes', 'lecteur-du-dernier-nom', 'archer-du-pachyderme-ardent',
    'daimyo-du-soleil-rouge', 'celui-qui-juge', 'passeur-au-masque-de-chacal', 'dame-aux-ailes-d-or',
    'tojiro-le-pourfendeur', 'galion-de-la-flotte', 'la-barbe-noire',
    'maitre-du-marteau', 'valkyrie-des-glaces', 'anqa-des-braises',
    'geant-des-banquises', 'ifrit-des-ergs', 'rempart-des-sables-eternels', 'valkyrie-des-neuf-nuits',
    'le-cavalier-sans-nom', 'souverain-de-la-lune-noire', 'cavalier-des-deux-sabres', 'la-devoreuse',
    'archonte-du-sablier-noir', 'faucon-du-zenith', 'lionne-du-midi-ardent',
    'le-cavalier-du-bucher', 'le-cavalier-du-cimetiere', 'kusayla-roi-des-imazighen',
    'pere-des-corbeaux', 'valkyrie-de-la-derniere-aurore', 'tarek',
    'le-chasseur-d-ocracoke', 'manticore-des-dunes', 'le-cavalier-du-ressac-gele',
    'serpent-du-monde', 'griffon-des-dunes-gelees', 'seigneur-des-machoires',
    'la-barbe-rousse', 'cavalier-amazigh-du-desert', 'ifrit-al-ahmar', 'amiral-des-abysses',
    'drakkar-a-tete-de-dragon', 'empereur-du-colisee'];
  for (const id of ids) {
    const fichier = new URL(`../public/cards/landscape/plein/${id}.jpg`, import.meta.url);
    const [w, h] = dimensionsJpeg(fichier);
    assert.ok(Math.abs(w / h - 1.5) < 0.01, `${id} possède une marge de décor adaptée`);
    assert.match(cardArtPaysagePlateau({ carteId: id }, 2), /\/landscape\/plein\//);
    assert.equal(cardArtPaysagePlateau({ carteId: id }, 3), cardArtPaysage({ carteId: id }));
  }
  const principalesTroisCases = ['fleau-de-la-lune-noire', 'scorpion-de-l-eclipse',
    'orochi', 'kraken', 'leviathan', 'jormungandr', 'maitre-des-corbeaux', 'samourai-du-dragon-rouge',
    'jarl-du-dernier-rempart', 'colosse-du-verre-ardent', 'serpent-des-deux-rivages'];
  for (const id of principalesTroisCases) {
    const [w, h] = dimensionsJpeg(new URL(`../public/cards/landscape/plein/${id}.jpg`, import.meta.url));
    assert.ok(Math.abs(w / h - 2.4) < 0.01, `${id} possède un décor adapté aux trois cases`);
    assert.match(cardArtPaysagePlateau({ carteId: id }, 3), new RegExp(`/landscape/plein/${id}\\.jpg`));
    assert.equal(cardArtPaysagePlateau({ carteId: id }, 2), cardArtPaysage({ carteId: id }));
  }
  try {
    const alternativesProlongees = ['susanoo', 'oni-de-la-fournaise', 'celui-qui-juge',
      'maitre-des-hieroglyphes', 'galion-de-la-flotte', 'la-barbe-noire', 'ifrit-des-ergs',
      'tojiro-le-pourfendeur', 'la-devoreuse', 'faucon-du-zenith', 'dame-aux-ailes-d-or',
      'cavalier-des-deux-sabres', 'la-barbe-rousse', 'anqa-des-braises',
      'cavalier-amazigh-du-desert', 'geant-des-banquises', 'drakkar-a-tete-de-dragon',
      'tarek', 'ifrit-al-ahmar', 'pere-des-corbeaux', 'serpent-du-monde',
      'le-chasseur-d-ocracoke', 'valkyrie-des-glaces', 'kagutsuchi-flamme-originelle',
      'passeur-au-masque-de-chacal', 'seigneur-des-machoires', 'tour-des-tenebres',
      'daimyo-du-soleil-rouge', 'lionne-du-midi-ardent'];
    const alternativesTroisCases = ['orochi', 'kraken', 'leviathan', 'jormungandr'];
    definirIllustrationsAffichees([...alternativesProlongees, ...alternativesTroisCases]);
    for (const id of alternativesProlongees) {
      assert.match(cardArtPaysagePlateau({ carteId: id }, 2), new RegExp(`/landscape/plein/alt/${id}\\.jpg`));
      const [w, h] = dimensionsJpeg(new URL(`../public/cards/landscape/plein/alt/${id}.jpg`, import.meta.url));
      assert.ok(Math.abs(w / h - 1.5) < 0.01, `${id} alternative possède une marge adaptée`);
      assert.match(cardArtPaysagePlateau({ carteId: id }, 3), new RegExp(`/landscape/alt/${id}\\.jpg`));
    }
    for (const id of alternativesTroisCases) {
      assert.match(cardArtPaysagePlateau({ carteId: id }, 3), new RegExp(`/landscape/plein/alt/${id}\\.jpg`));
      const [w, h] = dimensionsJpeg(new URL(`../public/cards/landscape/plein/alt/${id}.jpg`, import.meta.url));
      assert.ok(Math.abs(w / h - 2.4) < 0.01, `${id} alternative adaptée aux trois cases`);
      assert.match(cardArtPaysagePlateau({ carteId: id }, 2), new RegExp(`/landscape/alt/${id}\\.jpg`));
    }
    assert.match(cardArtPaysagePlateau({ carteId: 'tojiro-le-pourfendeur' }, 2), /\/plein\/alt\/tojiro-le-pourfendeur\.jpg\?v=4$/);
    for (const id of ['jarl-au-marteau-de-guerre', 'maitre-du-marteau', 'valkyrie-des-neuf-nuits']) {
      assert.match(cardArtPaysagePlateau({ carteId: id, furieDeclenchee: true }, 2), new RegExp(`/plein/${id}-furie\\.jpg`));
      const [w, h] = dimensionsJpeg(new URL(`../public/cards/landscape/plein/${id}-furie.jpg`, import.meta.url));
      assert.ok(Math.abs(w / h - 1.5) < 0.01);
      assert.match(cardArtPaysagePlateau({ carteId: id, furieDeclenchee: true }, 3), new RegExp(`/landscape/${id}-furie\\.jpg`));
    }
    assert.match(cardArtPaysagePlateau({ carteId: 'jarl-du-dernier-rempart', furieDeclenchee: true }, 2), /\/landscape\/jarl-du-dernier-rempart-furie\.jpg/);
    assert.match(cardArtPaysagePlateau({ carteId: 'jarl-du-dernier-rempart', furieDeclenchee: true }, 3), /\/landscape\/plein\/jarl-du-dernier-rempart-furie\.jpg/);
    const [furie3W, furie3H] = dimensionsJpeg(new URL('../public/cards/landscape/plein/jarl-du-dernier-rempart-furie.jpg', import.meta.url));
    assert.ok(Math.abs(furie3W / furie3H - 2.4) < 0.01);
    assert.equal(cardArtPaysagePlateau({ carteId: 'orochi' }, 2), cardArtPaysage({ carteId: 'orochi' }));
    assert.equal(cardArtPaysagePlateau(null, 2), null);
  } finally { definirIllustrationsAffichees([]); }
});

test('toutes les créatures larges utilisent leur décor prolongé sur le plateau', () => {
  const cartes = [...new Map([...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS]
    .map(c => [c.id, cardById(c.id)])).values()]
    .filter(c => c && ['creature', 'hero'].includes(c.kind) && c.cost >= 5);
  try {
    definirIllustrationsAffichees([]);
    for (const carte of cartes) {
      const largeur = carte.cost >= 7 ? 3 : 2;
      assert.match(cardArtPaysagePlateau({ carteId: carte.id }, largeur), /\/landscape\/plein\//, `${carte.id} face principale`);
    }
    const alternatives = cartes.filter(c => alternativeDeCarte(cardArtId(c)));
    definirIllustrationsAffichees(alternatives.map(cardArtId));
    for (const carte of alternatives) {
      const largeur = carte.cost >= 7 ? 3 : 2;
      assert.match(cardArtPaysagePlateau({ carteId: carte.id }, largeur), /\/landscape\/plein\/alt\//, `${carte.id} alternative`);
    }
    for (const id of ['jarl-du-dernier-rempart', 'jarl-au-marteau-de-guerre', 'valkyrie-des-neuf-nuits', 'maitre-du-marteau']) {
      const largeur = cardById(id).cost >= 7 ? 3 : 2;
      assert.match(cardArtPaysagePlateau({ carteId: id, furieDeclenchee: true }, largeur), /\/landscape\/plein\/.*-furie\.jpg/, `${id} Furie`);
    }
  } finally { definirIllustrationsAffichees([]); }
});
