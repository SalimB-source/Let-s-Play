import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgPeutActiverCapacite, rpgCiblesActivationLegales, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse, rpgBlesserCreature, rpgPeutAttaquer, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaCiblesAttaque, rpgMobaActiverCapacite, rpgMobaPlacementCoherent, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre');

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode = 'Duel', cote = 'joueur') {
  const moba = mode === 'Conquête';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: !moba, pvp: mode === 'PvP', rng: () => .99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: null });
  const poser = (camp, id, emplacement) => {
    d.tour = camp; Object.assign(d[camp], { main: [id], invocationNormaleJouee: false });
    if (moba) d.moba.creaturesJouees[camp] = false;
    const r = moba ? rpgMobaJouerCreature(d, camp, id, emplacement === 0 ? 'left' : 'right', 0)
      : rpgJouerCreature(d, camp, id, null, { emplacement });
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { malInvocation: false, ready: true });
    return r.entite;
  };
  const salem = poser(cote, 'salem', 0), allie = poser(cote, 'chien-du-guet', 3);
  Object.assign(salem, { niveauEvolution: 3, atk: 3, pv: 4, pvMax: 4, def: 4 });
  const cible = poser(autre(cote), 'chien-du-guet', 3), voisin = poser(autre(cote), 'chien-du-guet', 0);
  Object.assign(cible, { pv: 8, pvMax: 8, def: 8 });
  allie.pv = 1; d.tour = cote;
  const activer = (id = cible.id, options = {}) => moba
    ? rpgMobaActiverCapacite(d, cote, salem.id, { cibleId: id, ...options })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: salem.id, cibleId: id })
      : rpgActiverCapacite(d, cote, salem.id, id, options);
  return { d, salem, cible, allie, voisin, activer };
}

test('Salem perd Attaque ciblée et annonce 3 dégâts avec étourdissement sans soin de zone', () => {
  const c = cardById('salem');
  assert.equal(Boolean(c.coupRapide), false); assert.doesNotMatch(c.text, /Attaque ciblée/);
  assert.equal(c.cost, 2); assert.equal(c.rapidite, true);
  assert.equal(c.activation.cible, 'creature');
  assert.deepEqual(c.activation.effet, { type: 'degats', cible: 'creature', amount: 3, adversaireSeulement: true, etourdissement: true });
  assert.equal(c.activation.niveauMinimum, 3);
  assert.equal(texteActivation(c), null);
  assert.match(texteActivation({ ...c, niveauEvolution: 3 }), /3 dégâts à une créature adverse ciblée.*étourdit/);
  assert.doesNotMatch(texteActivation({ ...c, niveauEvolution: 3 }), /soigne|chaque créature/);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  const titre = `${mode}, ${cote}`;
  for (const niveau of [1, 2]) test(`${titre} : Le Sondeur indisponible au niveau ${niveau}`, () => {
    const { d, salem, cible, activer } = scene(mode, cote); salem.niveauEvolution = niveau;
    assert.equal(rpgPeutActiverCapacite(d, cote, salem.id), false);
    assert.deepEqual(rpgCiblesActivationLegales(d, cote, salem.id), []);
    if (d.moba) assert.deepEqual(rpgMobaChoixActivation(d, cote, salem.id), []);
    const or = d[cote].or;
    assert.equal(activer().ok, false);
    assert.equal(cible.pv, 8); assert.equal(cible.etourdissementToursRestants, 0);
    assert.equal(Boolean(salem.activationUtiliseeMatch), false); assert.equal(d[cote].or, or);
    const choixIA = d.moba ? rpgMobaChoisirActivationIA(d, cote) : choisirActivationIA(d, cote);
    assert.equal(choixIA, null);
  });
  test(`${titre} : une seule créature adverse subit 3 dégâts et est étourdie, sans soin allié`, () => {
    const { d, salem, cible, allie, voisin, activer } = scene(mode, cote);
    const hp = d.moba ? d.moba.lanes.map(l => ({ ...l.hp })) : [d.joueur.pv, d.sorcier.pv];
    const choix = d.moba ? rpgMobaChoixActivation(d, cote, salem.id).map(c => c.cibleId) : rpgCiblesActivationLegales(d, cote, salem.id);
    assert.deepEqual(new Set(choix), new Set([cible.id, voisin.id]), 'une cible adverse quelconque, même dans une autre colonne/voie');
    assert.ok(activer().ok);
    assert.equal(cible.pv, 5); assert.ok(cible.etourdissementToursRestants > 0); assert.equal(rpgPeutAttaquer(cible), false);
    assert.equal(voisin.pv, 2); assert.equal(allie.pv, 1); assert.equal(salem.pv, 4);
    assert.equal(salem.activationUtiliseeMatch, true);
    assert.equal(rpgPeutActiverCapacite(d, cote, salem.id), false);
    assert.deepEqual(d.moba ? d.moba.lanes.map(l => l.hp) : [d.joueur.pv, d.sorcier.pv], hp);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${titre} : son attaque ordinaire est de mêlée, son effet reste ciblé à distance`, () => {
    const { d, salem, cible, voisin } = scene(mode, cote);
    assert.equal(Boolean(salem.coupRapide), false); assert.equal(Boolean(salem.distance), false);
    const cibles = d.moba ? rpgMobaCiblesAttaque(d, cote, salem.id).cibles : rpgCiblesIndividuellesClassique(d, cote, salem.id).cibles;
    assert.ok(cibles.includes(voisin.id)); assert.ok(!cibles.includes(cible.id));
    assert.ok(rpgCiblesActivationLegales(d, cote, salem.id).includes(cible.id));
  });
  test(`${titre} : refuse une absence de cible, un allié et le contrôleur`, () => {
    for (const type of ['aucune', 'allie', 'controleur']) {
      const { salem, cible, allie, activer } = scene(mode, cote);
      const r = activer(type === 'aucune' ? null : type === 'allie' ? allie.id : autre(cote));
      assert.equal(r.ok, false); assert.equal(cible.pv, 8); assert.equal(Boolean(salem.activationUtiliseeMatch), false);
    }
  });
  test(`${titre} : le bouclier empêche les dégâts et l’étourdissement`, () => {
    const { cible, activer } = scene(mode, cote); cible.bouclier = 1;
    assert.ok(activer().ok); assert.equal(cible.pv, 8); assert.equal(cible.bouclier, 0);
    assert.equal(cible.etourdissementToursRestants, 0);
  });
  test(`${titre} : une esquive annule aussi l’étourdissement`, () => {
    const { cible, activer } = scene(mode, cote); cible.esquiveChance = 1; cible.esquiveBaseIncluse = true;
    assert.ok(activer().ok); assert.equal(cible.pv, 8); assert.equal(cible.etourdissementToursRestants, 0);
  });
  test(`${titre} : une cible tuée est retirée du plateau`, () => {
    const { d, cible, voisin, activer } = scene(mode, cote); cible.pv = 3;
    assert.ok(activer().ok); assert.equal(d[autre(cote)].creatures.includes(cible), false); assert.equal(voisin.pv, 2);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${titre} : ne cible pas Infiltration ni les Sites et Structures`, () => {
    const { d, salem, cible } = scene(mode, cote); cible.infiltration = true;
    for (const [id, carteId] of [['site', 'source-de-bimini'], ['structure', 'echoppe-des-dinars']]) {
      d[autre(cote)].creatures.push({ id, carteId, site: true, kind: 'site', pv: 5, pvMax: 5 });
    }
    const choix = rpgCiblesActivationLegales(d, cote, salem.id);
    for (const id of [cible.id, 'site', 'structure']) assert.ok(!choix.includes(id));
  });
}

test('Duel : l’étourdissement expire à la fin du prochain tour de la cible', () => {
  const { d, cible, activer } = scene(); assert.ok(activer().ok);
  rpgFinDeTour(d); assert.ok(cible.etourdissementToursRestants > 0);
  rpgFinDeTour(d); assert.equal(cible.etourdissementToursRestants, 0);
});

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} : la capacité annoncée reste ciblée si Salem disparaît pendant la réponse`, () => {
    const { d, salem, cible, allie, voisin } = scene(mode);
    d.pvp = true; voisin.carteId = 'vipere-de-verre';
    const r = d.moba ? rpgMobaActiverCapacite(d, 'joueur', salem.id, { cibleId: cible.id, attendreReponse: true })
      : rpgActiverCapacite(d, 'joueur', salem.id, cible.id, { attendreReponse: true });
    assert.ok(r.effetEnAttente, JSON.stringify(r));
    assert.ok(rpgBlesserCreature(d, 'joueur', salem.id, 99).ok);
    if (d.moba) mobaRetirer(d.moba, 'joueur', salem.id);
    assert.ok((d.moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, 'sorcier').ok);
    assert.equal(cible.pv, 5); assert.ok(cible.etourdissementToursRestants > 0);
    assert.equal(allie.pv, 1); assert.equal(voisin.pv, 2);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} : l’IA choisit une cible ennemie pour Le Sondeur`, () => {
    const { d, salem, cible, voisin } = scene(mode, 'sorcier');
    const choix = d.moba ? rpgMobaChoisirActivationIA(d, 'sorcier') : choisirActivationIA(d, 'sorcier');
    assert.equal(choix?.sourceId ?? choix?.entiteId, salem.id);
    assert.ok([cible.id, voisin.id].includes(choix.choix?.cibleId ?? choix.cibleId));
  });
}

test('une réponse contre tout Le Sondeur : ni dégâts ni étourdissement', () => {
  const { d, salem, cible, allie } = scene('PvP');
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', name: 'Vipère', pv: 3, pvMax: 3, ready: true });
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, cible.id, { attendreReponse: true }).effetEnAttente);
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', 'reponse').ok);
  assert.equal(cible.pv, 8); assert.equal(cible.etourdissementToursRestants, 0); assert.equal(allie.pv, 1);
  assert.equal(salem.activationUtiliseeMatch, true);
});
