import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, cardArtId, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { vivierRayon } from '../src/games/rpgBoosters.js';
import { pastillesPourCarte, effetsDetailles } from '../src/games/effetIcons.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgJouerCreature, rpgReglerHasard, rpgDefausserCarte } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { MOBA_CARTES_AUTORISEES, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('ombre-des-hauts-fonds');

const cartes = [
  { id: 'veilleuse-des-cendres', element: 'braise', cost: 3, atk: 3, def: 1 },
  { id: 'traqueur-des-dunes-muettes', element: 'sable', cost: 2, atk: 1, def: 2 },
  { id: 'ombre-des-hauts-fonds', element: 'eau', cost: 3, atk: 2, def: 3 },
];

function table(mode) {
  const moba = mode === 'conquete';
  const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: mode === 'pvp', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  Object.assign(duel, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const cote of ['joueur', 'sorcier']) {
    duel[cote].mana = { sable: 50, braise: 50, eau: 50, neige: 50, tenebres: 50 };
    duel[cote].manaChoixEnAttente = null;
  }
  const poser = (cote, id) => {
    duel.tour = cote; duel[cote].invocationNormaleJouee = false; duel[cote].main = [id];
    if (moba) duel.moba.creaturesJouees[cote] = false;
    const resultat = moba ? rpgMobaJouerCreature(duel, cote, id, 'left', 0) : mode === 'pvp' ? rpgPvpAppliquer(duel, cote, { type: 'jouer-carte', carteId: id }) : rpgJouerCreature(duel, cote, id);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    const entite = resultat.entite ?? duel[cote].creatures.find(e => e.carteId === id);
    assert.ok(entite, 'la créature est en jeu');
    entite.ready = true; entite.malInvocation = false;
    return entite;
  };
  const choix = (id) => moba ? rpgMobaCiblesIndividuelles(duel, 'joueur', id, 'left') : rpgCiblesIndividuellesClassique(duel, 'joueur', id);
  const declare = (id, cibleId) => moba ? rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', id, cibleId, 'left') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'attaquer', declarer: true, attaquants: [id], cibleId }) : rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', id, cibleId);
  const resout = () => moba ? rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
  return { duel, poser, choix, declare, resout };
}

for (const fiche of cartes) {
  test(`${fiche.id} : fiche, collection, Souk, Conquête et illustration`, () => {
    const carte = cardById(fiche.id);
    assert.equal(RPG_DUEL_CARDS.filter(c => c.id === fiche.id).length, 1);
    for (const cle of ['element', 'cost', 'atk', 'def']) assert.equal(carte[cle], fiche[cle]);
    assert.equal(carte.kind, 'creature'); assert.equal(carte.infiltration, true);
    assert.match(carte.text, /Infiltration.*Clairvoyance/);
    assert.ok(pastillesPourCarte(carte).some(p => p.cle === 'infiltration'));
    assert.ok(COLLECTION_DEPART.includes(fiche.id));
    assert.ok(vivierRayon('souk').includes(fiche.id));
    assert.ok(MOBA_CARTES_AUTORISEES.includes(fiche.id));
    assert.equal(cardArtId(carte), fiche.id);
    assert.ok(existsSync(new URL(`../public/cards/${fiche.id}.jpg`, import.meta.url)));
  });
  for (const mode of ['classique', 'pvp', 'conquete']) {
    test(`${mode} : ${fiche.id} est invisible en combat sans Clairvoyance`, () => {
      const t = table(mode); const a = t.poser('joueur', 'chien-du-guet'); const cache = t.poser('sorcier', fiche.id);
      t.duel.tour = 'joueur'; assert.equal(cache.infiltration, true);
      assert.deepEqual(t.choix(a.id), { cibles: [], directe: true });
      a.clairvoyance = true; assert.ok(t.choix(a.id).cibles.includes(cache.id));
    });
    test(`${mode} : ${fiche.id} frappe sans riposte sauf contre Clairvoyance`, () => {
      for (const voit of [false, true]) {
        const t = table(mode); const a = t.poser('joueur', fiche.id); const c = t.poser('sorcier', 'chien-du-guet');
        a.pv = 10; a.pvMax = 10; a.def = 10; c.pv = 10; c.pvMax = 10; c.def = 10; c.atk = 2; c.clairvoyance = voit;
        t.duel.tour = 'joueur'; assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
        assert.equal(a.pv, voit ? 8 : 10); assert.equal(c.pv, 10 - fiche.atk);
      }
    });
  }
}

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : l’Ombre des hauts-fonds pioche à son arrivée`, () => {
    const t = table(mode);
    t.duel.joueur.deck = ['viking-des-neiges'];
    const ombre = t.poser('joueur', 'ombre-des-hauts-fonds');
    assert.equal(ombre.infiltration, true);
    assert.deepEqual(t.duel.joueur.deck, []);
    assert.deepEqual(t.duel.joueur.main, ['viking-des-neiges']);
  });

  test(`${mode} : le Traqueur des dunes muettes déclenche Butin en frappant directement`, () => {
    const t = table(mode); const a = t.poser('joueur', 'traqueur-des-dunes-muettes');
    t.duel.joueur.deck = ['viking-des-neiges'];
    t.duel.joueur.main = ['chien-du-guet'];
    assert.equal(a.butin, true);
    assert.ok(t.declare(a.id, null).ok); assert.ok(t.resout().ok);
    assert.deepEqual(t.duel.joueur.deck, []);
    assert.ok(t.duel.joueur.main.includes('viking-des-neiges'));
    assert.equal(t.duel.defausseEnAttente?.restant, 1);
    assert.ok(rpgDefausserCarte(t.duel, 'joueur', 'chien-du-guet').ok);
    assert.ok(t.duel.joueur.cimetiere.includes('chien-du-guet'));
  });

  test(`${mode} : le Butin ne se déclenche pas contre une créature`, () => {
    const t = table(mode); const a = t.poser('joueur', 'traqueur-des-dunes-muettes');
    const c = t.poser('sorcier', 'gerboise-des-ruines');
    t.duel.joueur.deck = ['viking-des-neiges']; t.duel.tour = 'joueur';
    assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
    assert.deepEqual(t.duel.joueur.deck, ['viking-des-neiges']);
    assert.ok(!t.duel.defausseEnAttente);
  });

  test(`${mode} : la Veilleuse des cendres peut infliger un coup critique`, () => {
    for (const [jet, blessee, degats] of [[.99, false, 3], [.01, false, 6], [.99, true, 6]]) {
      const t = table(mode); const a = t.poser('joueur', 'veilleuse-des-cendres');
      const c = t.poser('sorcier', 'gerboise-des-ruines');
      c.pvMax = 20; c.def = 20; c.pv = blessee ? 19 : 20;
      t.duel.tour = 'joueur'; rpgReglerHasard(t.duel, () => jet);
      assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
      assert.equal(c.pv, (blessee ? 19 : 20) - degats, JSON.stringify({ jet, blessee, atk: a.atk, pvMax: c.pvMax, critique: a.coupCritique, log: t.duel.log.slice(-5) }));
    }
  });
}

test('les nouvelles capacités sont visibles sur les fiches', () => {
  const veilleuse = cardById('veilleuse-des-cendres');
  const traqueur = cardById('traqueur-des-dunes-muettes');
  const ombre = cardById('ombre-des-hauts-fonds');
  assert.ok(pastillesPourCarte(veilleuse).some(p => p.cle === 'coupCritique'));
  assert.ok(pastillesPourCarte(traqueur).some(p => p.cle === 'butin'));
  assert.match(effetsDetailles(veilleuse).pastilles.find(p => p.cle === 'coupCritique').description, /25 %.*déjà blessée/);
  assert.match(effetsDetailles(traqueur).pastilles.find(p => p.cle === 'butin').description, /piochez.*défaussez/);
  assert.match(effetsDetailles(ombre).texte, /piochez une carte/i);
  assert.ok(rpgMobaNotesCarte(traqueur).some(note => /Butin.*voie adverse/.test(note))); 
});
