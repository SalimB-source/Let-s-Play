import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const cartes = [
  ['archere-des-remparts-d-ocre', 'sable', 3, 2, 4],
  ['vigie-des-glaces', 'neige', 4, 3, 4],
  ['harponneur-des-digues', 'eau', 3, 2, 3],
];
const toutesLesCartes = [...cartes.map(([id]) => id), 'lestrygon-lanceur-de-rocs'];
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';

test('aucune créature À distance du catalogue ne porte Défenseur', () => {
  assert.deepEqual(RPG_DUEL_CARDS.filter(c => c.distance && c.defenseur).map(c => c.id), []);
});

test('les anciennes sauvegardes ne réactivent pas le Défenseur imprimé de ces tireurs', () => {
  for (const id of toutesLesCartes) {
    const ancienneEntite = { id: `ancienne-${id}`, carteId: id, defenseur: true, distance: true };
    assert.equal(estDefenseur(ancienneEntite), false, id);
    assert.equal(estDefenseur({ ...ancienneEntite, defenseurAccorde: true }), true, `${id} peut toujours recevoir Défenseur par un effet`);
  }
});

for (const [id, element, cost, atk, def] of cartes) test(`${id} : reste À distance, sans Défenseur ni Blocage imprimé`, () => {
  const c = cardById(id);
  assert.deepEqual([c.element, c.cost, c.atk, c.def, Boolean(c.defenseur), c.distance, c.blocage], [element, cost, atk, def, false, true, undefined]);
  assert.ok(RPG_DUEL_CARDS.includes(c));
  assert.ok(m.MOBA_CARTES_AUTORISEES.includes(id));
  assert.ok(existsSync(`public/cards/${id}.jpg`));
  assert.equal(cardArt(id), `/cards/${id}.jpg`);
  const image = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
  assert.equal(image.readUInt16BE(0), 0xffd8);
  let dimensions;
  for (let i = 2; i + 9 < image.length;) {
    if (image[i] !== 0xff) { i++; continue; }
    const marker = image[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      dimensions = [image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)]; break;
    }
    i += 2 + image.readUInt16BE(i + 2);
  }
  assert.deepEqual(dimensions, [768, 960]);
  assert.ok(image.length < 260 * 1024, 'illustration optimisée');
  assert.ok(!pastillesPourCarte(c).some(p => p.cle === 'defenseur'));
  assert.doesNotMatch(c.text, /Défenseur|Ne peut pas attaquer/);
});

test('les quatre anciennes créatures Défenseur À distance gardent leurs autres capacités et peuvent attaquer', () => {
  const archere = cardById('archere-des-remparts-d-ocre');
  const vigie = cardById('vigie-des-glaces');
  const harponneur = cardById('harponneur-des-digues');
  const rocs = cardById('lestrygon-lanceur-de-rocs');
  assert.deepEqual([archere.activation.effet.amount, archere.activation.effet.distanceSeulement, archere.activation.effet.etourdissement], [2, true, true]);
  assert.equal(vigie.clairvoyance, true);
  assert.deepEqual(harponneur.arrivee, { type: 'soin', amount: 2 });
  assert.deepEqual(rocs.arrivee, { type: 'detruire-site-legendaire' });
  for (const id of toutesLesCartes) {
    const c = cardById(id);
    assert.equal(c.distance, true, id);
    assert.equal(Boolean(c.defenseur), false, id);
    assert.equal(e.rpgPeutAttaquer({ carteId: id, ready: true, malInvocation: false }), true, id);
  }
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) for (const [id] of cartes) {
  test(`${mode} ${cote} ${id} : une créature À distance peut déclarer son attaque`, () => {
    const moba = mode === 'conquete';
    const couleur = cardById(id).element;
    const couleurs = [...new Set(['sable', couleur])];
    if (couleurs.length === 1) couleurs.push('eau');
    const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({
      joueurDeck: [], sorcierDeck: [], pvp: mode === 'pvp', modeMana: 'essai',
      joueurCouleurs: couleurs, sorcierCouleurs: couleurs, rng: () => .99,
    });
    Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
      phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
    for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 50, manaChoixEnAttente: false });
    const poser = (side, carteId) => {
      d.tour = side; d.phase = 'principale'; d[side].main = [carteId];
      const r = moba ? m.rpgMobaJouerCreature(d, side, carteId, 'left', 0) : e.rpgJouerCreature(d, side, carteId);
      assert.ok(r.ok, JSON.stringify(r));
      return r.entite;
    };
    const a = poser(cote, id);
    const cible = poser(autre(cote), 'chien-du-guet');
    Object.assign(a, { ready: true, malInvocation: false, interditePremierTour: false });
    cible.distance = true;
    d.tour = cote; d.phase = 'principale';
    assert.equal(e.rpgPeutAttaquer(a), true);
    const choix = () => moba ? rpgMobaCiblesIndividuelles(d, cote, a.id, 'left') : solo.rpgCiblesIndividuellesClassique(d, cote, a.id);
    assert.ok(choix().cibles.includes(cible.id));
    const r = moba ? m.rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, cible.id, 'left') : mode === 'pvp'
      ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: cible.id })
      : solo.rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
  });
}

test('aucun Défenseur ne possède Blocage hors mode défense', () => {
  const defenseurs = RPG_DUEL_CARDS.filter(c => c.defenseur);
  assert.equal(defenseurs.filter(c => c.blocage).length, 0);
  for (const c of defenseurs) assert.equal(e.rpgChanceBlocage({ carteId: c.id, defenseur: true }), 0, c.id);
  assert.equal(e.rpgChanceBlocage({ carteId: 'chien-du-guet' }), 0, 'aucun Blocage inné');
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : le Tercio ne reçoit Blocage qu’en mode défense`, () => {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'eau'], sorcierCouleurs: ['sable', 'eau'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = 50; d.joueur.manaChoixEnAttente = false; d.joueur.main = ['tercio-de-cuivre'];
  const r = moba ? m.rpgMobaJouerCreature(d, 'joueur', 'tercio-de-cuivre', 'left', 0) : e.rpgJouerCreature(d, 'joueur', 'tercio-de-cuivre');
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(e.rpgChanceBlocage(r.entite), 0);
  r.entite.malInvocation = false;
  assert.ok(e.rpgDefendre(d, 'joueur', r.entite.id).ok);
  assert.equal(e.rpgChanceBlocage(r.entite), .16);
  e.rpgReglerHasard(d, () => .079);
  assert.equal(e.rpgDeclencherBlocage(d, 'joueur', r.entite), true);
  assert.equal(r.entite.def, cardById('tercio-de-cuivre').def + 2);
});
