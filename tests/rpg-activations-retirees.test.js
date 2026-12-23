import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, magieById } from '../src/games/rpgCards.js';
import { rpgActiverCapacite, rpgBlesserCreature, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaActiverEffetReponse } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

const cartes = [
  ['volva-soigneuse', 'arrivee', 'soin-creatures', 'eau-de-la-source'],
  ['valkyrie-des-glaces', 'arrivee', 'degats', null],
  ['traqueur-des-nuits-sans-lune', 'arrivee', 'renvoi-ou-destruction', 'ressac-de-la-lune-noire'],
  ['veilleuse-de-la-lune-givree', 'arrivee', 'gel', 'brume-du-fjord'],
  ['gardienne-des-derniers-noms', 'destruction', 'renfort-ascension', 'retour-des-ensevelis'],
  ['scribe-des-feuillets', 'destruction', 'defaussePaquet', 'les-feuillets'],
];

for (const [id, evenement, type, magie] of cartes) {
  test(`${id} : plus d’activation, effet et magie conservés`, () => {
    const c = cardById(id);
    assert.equal(c.activation, undefined);
    assert.equal(c[evenement].type, type);
    if (magie) assert.ok(magieById(magie));
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); d.premierTour = false;
    const e = { id, carteId: id, name: c.name, pv: c.def, pvMax: c.def, ready: true, malInvocation: false };
    d.joueur.creatures.push(e);
    assert.equal(rpgActiverCapacite(d, 'joueur', id).ok, false);
  });
}

test('le Scribe conserve sa défausse à sa mort', () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
  const c = cardById('scribe-des-feuillets');
  d.joueur.creatures.push({ id: 'scribe', carteId: c.id, name: c.name, pv: c.def, pvMax: c.def });
  d.sorcier.deck = ['chien-du-guet', 'garde-du-voile'];
  assert.ok(rpgBlesserCreature(d, 'joueur', 'scribe', 10).ok);
  assert.equal(d.sorcier.deck.length, 1);
  assert.equal(d.sorcier.cimetiere.length, 1);
});

test('Déflection indépendante garde sa pioche et son Lien', () => {
  const magie = magieById('maree-contraire');
  assert.ok(magie);
  assert.ok(magie.lien);
  assert.equal(magie.effet.pioche, 1);
});

test('Jörmungandr contre en PvP sans piocher', () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  d.mulliganFait = { joueur: true, sorcier: true }; d.tour = 'sorcier';
  d.joueur.creatures.push({ id: 'serpent', carteId: 'jormungandr', name: 'Jörmungandr', pv: 10, ready: true });
  d.joueur.deck = ['chien-du-guet']; d.joueur.main = [];
  d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'source', type: 'activation' };
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: 'serpent' }).ok, true);
  assert.equal(d.effetCreatureEnAttente, null);
  assert.deepEqual(d.joueur.deck, ['chien-du-guet']); assert.deepEqual(d.joueur.main, []);
});

test('Jörmungandr contre en Conquête sans piocher', () => {
  const deck = Array(12).fill('gardienne-des-portes-de-sable');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.numeroTour = 2;
  d.joueur.main = ['chien-du-guet'];
  const e = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0).entite;
  assert.ok(e); e.carteId = 'jormungandr'; e.name = 'Jörmungandr'; e.malInvocation = false; e.ready = true;
  d.joueur.deck = ['chien-du-guet']; d.joueur.main = []; d.tour = 'sorcier'; d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'source', type: 'activation' };
  assert.equal(rpgMobaActiverEffetReponse(d, 'joueur', e.id).ok, true);
  assert.equal(d.effetCreatureEnAttente, null);
  assert.deepEqual(d.joueur.deck, ['chien-du-guet']); assert.deepEqual(d.joueur.main, []);
});

test('la scène Eau du tutoriel permet encore d’activer une capacité de soin', async () => {
  const { preparerDuelTutoriel, tutorielParId } = await import('../src/games/rpgTutorial.js');
  const { RPG_MODE_MANA_ESSAI } = await import('../src/games/rpgManaEssai.js');
  const { rpgJouerCreature } = await import('../src/games/rpgDuel.js');
  const deck = Array(12).fill('gardienne-des-portes-de-sable');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, rng: () => .5 });
  preparerDuelTutoriel(d, tutorielParId('maree-des-abysses'));
  assert.equal(rpgDemarrerManaEssai(d).ok, true);
  const scalde = d.joueur.creatures.find(e => e.carteId === 'scalde-des-runes');
  assert.ok(scalde);
  assert.equal(rpgJouerCreature(d, 'joueur', 'porteuse-de-cruches').ok, true);
  const pv = d.joueur.pv;
  assert.equal(rpgActiverCapacite(d, 'joueur', scalde.id).ok, true);
  assert.equal(d.joueur.pv, pv + 2);
});
