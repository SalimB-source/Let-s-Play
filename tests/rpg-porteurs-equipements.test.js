import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { RPG_PORTEURS_EQUIPEMENTS } from '../src/games/rpgPorteursEquipements.js';
import { cardById, cardColors, RPG_DUEL_CARDS, RPG_CREATURE_CARDS } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chevalier-chien-des-salines');

const mots = ['envol', 'fauchage', 'defenseur', 'contreAttaque', 'overkill', 'coupRapide', 'clairvoyance', 'rapidite', 'butin', 'distance', 'infiltration', 'volDeVie'];
const empreinte = image => createHash('sha256').update(image).digest('hex');
const art = id => readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));

function dimensionsJpeg(image) {
  assert.equal(image.readUInt16BE(0), 0xffd8);
  for (let i = 2; i + 9 < image.length;) {
    if (image[i] !== 0xff) { i++; continue; }
    const m = image[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) {
      return [image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)];
    }
    i += 2 + image.readUInt16BE(i + 2);
  }
  throw new Error('Dimensions JPEG introuvables');
}

test('vingt porteurs distincts, cinq éléments, sans réutiliser les illustrations des équipements', () => {
  assert.equal(RPG_PORTEURS_EQUIPEMENTS.length, 20);
  assert.equal(new Set(RPG_PORTEURS_EQUIPEMENTS.map(c => c.id)).size, 20);
  assert.equal(new Set(RPG_PORTEURS_EQUIPEMENTS.map(c => c.element)).size, 5);
  assert.equal(new Set(RPG_PORTEURS_EQUIPEMENTS.map(c => empreinte(art(c.id)))).size, 20);
});

test('les sept Chevaliers de sel sont hybrides Sable-Neige et réduisent les tirs', () => {
  const chevaliers = RPG_PORTEURS_EQUIPEMENTS.filter(c => c.typeLine?.includes('Chevalier')
    && (c.equipementInspiration === 'cuirasse-de-sel' || c.id === 'chevalier-serpent-des-salines'));
  assert.equal(chevaliers.length, 7);
  for (const chevalier of chevaliers) {
    assert.deepEqual(cardColors(chevalier), ['sable', 'neige'], chevalier.id);
    assert.deepEqual(chevalier.colorCost, { sable: 1, neige: 1 }, chevalier.id);
    assert.equal(chevalier.reductionDegatsDistance, 1, chevalier.id);
    assert.match(chevalier.text, /Chaque coup d’une créature À distance lui inflige 1 dégât de moins/);
  }
});

test('les trois nouveaux porteurs sont des animaux humanoïdes équipés de la Cuirasse de sel', () => {
  const lion = cardById('lion-des-salines');
  const scarabee = cardById('scarabee-cuirasse-de-sel');
  const faucon = cardById('faucon-cuirasse-de-sel');
  assert.deepEqual([lion.typeLine, lion.equipementInspiration, lion.defenseur],
    ['Créature — Lion · Gardien', 'cuirasse-de-sel', true]);
  assert.deepEqual([lion.cost, lion.atk, lion.def], [5, 5, 4]);
  assert.deepEqual([scarabee.typeLine, scarabee.equipementInspiration, scarabee.bouclierInitial],
    ['Créature — Scarabée · Gardien', 'cuirasse-de-sel', true]);
  assert.deepEqual([faucon.typeLine, faucon.equipementInspiration, faucon.envol],
    ['Créature — Faucon · Sentinelle', 'cuirasse-de-sel', true]);
});

for (const brut of RPG_PORTEURS_EQUIPEMENTS) {
  test(`${brut.id} : catalogue, vivier, Conquête et portrait propre optimisé`, () => {
    const c = cardById(brut.id);
    assert.equal(c.kind, 'creature');
    assert.equal(RPG_DUEL_CARDS.filter(carte => carte.id === c.id).length, 1);
    assert.ok(RPG_CREATURE_CARDS.some(carte => carte.id === c.id));
    assert.ok(carteAuVivier(c.id));
    assert.ok(MOBA_CARTES_AUTORISEES.includes(c.id));
    assert.ok(cardById(c.equipementInspiration));
    const revision = ({
      'lionne-des-pistes-royales': 'lionne-course-v2',
      'chevalier-reptile-du-sel': 'reptile-epee-bouclier-sel-v2',
      'lion-des-salines': 'salines-cristal-v3',
      'scarabee-cuirasse-de-sel': 'salines-cristal-v3',
      'faucon-cuirasse-de-sel': 'salines-cristal-v3',
      'girafe-cuirasse-de-sel': 'girafe-lance-frontale-v1',
      'chevalier-chat-cuirasse-de-sel': 'chat-cuirasse-sel-cristal-v3',
      'chevalier-serpent-des-salines': 'chevalier-serpent-baton-azur-v1',
      'hibou-archer-des-ramures': 'hibou-archer-sel-v2',
      'chevalier-dragon-des-salines': 'chevalier-dragon-ailes-sang-v2',
      'chevalier-chien-des-salines': 'chevalier-chien-meute-zombie-v1',
      'vieille-tortue-des-salines': 'vieille-tortue-sagesse-sel-v1',
      'orc-des-cendres': 'orc-hache-combat-v3',
    })[c.id] ?? 'porteurs-creatures-v1';
    assert.equal(cardArt(c.id), `/cards/${c.id}.jpg?v=${revision}`);
    const image = art(c.id);
    assert.deepEqual(dimensionsJpeg(image), [768, 960]);
    assert.ok(image.length < 260 * 1024);
    assert.notEqual(empreinte(image), empreinte(art(c.equipementInspiration)));
    assert.ok(c.cost > 0 && c.atk >= 0 && c.def > 0);
    if (c.id === 'vieille-tortue-des-salines') assert.equal(c.atk, 0);
    else assert.ok(c.atk > 0);
    assert.ok(!c.blocage && !c.ascension && !c.jeton);
    if (c.id === 'chevalier-chien-des-salines') {
      assert.deepEqual(c.arrivee, { type: 'jetons', jeton: 'chien-zombie-des-salines', nombre: 2, prioriteGaucheDroite: true });
    } else assert.ok(!c.arrivee, 'aucun effet implicite à la pose');
  });

  for (const mode of ['Duel', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
    test(`${brut.id} : pose ${mode} ${side}, coût et mots-clés sans bonus gratuit d’équipement`, () => {
      const moba = mode === 'Conquête';
      const couleurs = cardColors(cardById(brut.id));
      const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true,
        joueurCouleurs: couleurs, sorcierCouleurs: couleurs, modeMana: 'essai', lignes: !moba, rng: () => .99 });
      Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      Object.assign(d[side], { or: 100, manaChoixEnAttente: false, main: [brut.id], deck: [] });
      const r = moba ? rpgMobaJouerCreature(d, side, brut.id, 'left', 0, {})
        : rpgJouerCreature(d, side, brut.id, null, { emplacement: 0 });
      assert.ok(r.ok, JSON.stringify(r));
      assert.equal(d[side].or, 100 - brut.cost);
      const e = r.entite;
      assert.equal(e.bouclier, brut.bouclierInitial ? 1 : 0);
      assert.equal(e.atk, brut.atk);
      assert.equal(e.def, brut.def);
      for (const mot of mots) assert.equal(Boolean(e[mot]), Boolean(brut[mot]), mot);
      assert.ok(!d[side].main.includes(brut.id));
      assert.equal(d[side].creatures.filter(c => c.carteId === brut.id).length, 1);
      assert.doesNotThrow(() => JSON.stringify(d));
    });
  }
}

test('la lionne garde son profil 4/4 et gagne Rapidité', () => {
  const c = cardById('lionne-des-pistes-royales');
  assert.deepEqual([c.cost, c.atk, c.def, c.butin, Boolean(c.rapidite)], [5, 4, 4, true, true]);
  assert.match(cardArt(c.id), /\?v=lionne-course-v2$/);
});

test('la Vieille tortue est le Chevalier de sel 0/3 au moteur de pioche et d’or', () => {
  const c = cardById('vieille-tortue-des-salines');
  assert.deepEqual([c.name, c.cost, c.atk, c.def, c.rarity, c.defenseur, c.typeLine],
    ['Vieille tortue des salines', 3, 0, 3, 'inhabituelle', true, 'Créature — Tortue · Chevalier']);
  assert.deepEqual(cardColors(c), ['sable', 'neige']);
  assert.deepEqual(c.colorCost, { sable: 1, neige: 1 });
  assert.deepEqual(c.activation.effet, { type: 'gain-or', amount: 1, pioche: 1 });
  assert.equal(c.equipementInspiration, 'cuirasse-de-sel');
});

test('l’ours est un guerrier Neige à Fauchage, distinct du loup', () => {
  const c = cardById('ours-du-tonnerre');
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.fauchage], ['neige', 6, 5, 5, true]);
  assert.equal(c.equipementInspiration, 'marteau-du-tonnerre');
  assert.notEqual(c.art, cardById('loup-briseur-de-banquise').art);
});
