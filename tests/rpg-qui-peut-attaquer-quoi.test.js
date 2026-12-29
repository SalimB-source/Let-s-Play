/** Qui peut attaquer quoi, en Duel, PvP et Conquête, des deux côtés.
 *
 * - toute créature peut attaquer le sorcier ou une créature adverse au choix ;
 * - seul un Défenseur l'en empêche ;
 * - Envol passe au-dessus des Défenseurs au sol, vers le sorcier ou une
 *   créature À distance ;
 * - une mêlée sans Défenseur ne couvre personne. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
import { mobaPlacer, mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { prioriteDefenseurVisuelle, textePrioriteDefenseur } from '../src/games/rpgPrioriteDefenseurVisuelle.js';
import { attractionsDefenseur } from '../src/games/rpgAttractionDefenseur.js';
import { rpgPlanAttaqueTousClassique, rpgPlanAttaqueTousMoba } from '../src/games/rpgAttaqueTous.js';

const MELEE = 'chien-du-guet';
const TIREUR = 'ashigaru-des-braises';
const autre = (s) => s === 'joueur' ? 'sorcier' : 'joueur';

function partie(mode, side) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'],
    modeMana: 'essai', lignes: mode !== 'Conquête', pvp: mode === 'PvP', rng: () => .99,
  });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { main: [], deck: Array(20).fill(MELEE), or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, s, id, emplacement, lane = 'left', etat = {}) {
  const tour = d.tour; d.tour = s; d[s].main.push(id); d[s].or = 100; d[s].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[s] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, s, id, lane, emplacement) : rpgJouerCreature(d, s, id, null, { emplacement });
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, atk: 2, def: 8, pv: 8, pvMax: 8, ...etat });
  return r.entite;
}
/** Une mêlée au front, une créature À distance derrière elle. */
function scene(mode, side, attaquant = {}, devant = {}) {
  const d = partie(mode, side), adv = autre(side);
  const a = poser(d, side, MELEE, 0, 'left', attaquant);
  const melee = poser(d, adv, MELEE, 0, 'left', devant);
  const tireur = poser(d, adv, TIREUR, d.moba ? 1 : 4, 'left', { distance: true, coupRapide: false });
  const choix = () => d.moba ? rpgMobaCiblesIndividuelles(d, side, a.id, 'left') : rpgCiblesIndividuellesClassique(d, side, a.id);
  const declarer = (cibleId = null) => d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, cibleId, 'left')
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId })
      : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cibleId);
  const resoudre = () => {
    const r = d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, side)
      : mode === 'PvP' ? rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);
    assert.ok(r.ok, JSON.stringify(r));
  };
  const pvSorcier = () => d.moba ? d.moba.lanes.find((l) => l.id === 'left').hp[adv] : d[adv].pv;
  const refuse = (cibleId) => {
    const avant = JSON.stringify(d);
    assert.equal(declarer(cibleId).ok, false);
    assert.equal(JSON.stringify(d), avant, 'un refus ne modifie rien');
  };
  return { d, adv, a, melee, tireur, choix, declarer, resoudre, pvSorcier, refuse };
}
const ids = (...entites) => entites.map((e) => e.id);

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  const nom = `${mode} ${side}`;

  for (const [type, etat] of [['mêlée', {}], ['À distance', { distance: true }], ['Attaque ciblée', { coupRapide: true }], ['Envol', { envol: true }], ['Infiltration', { infiltration: true }]]) {
    test(`${nom} : sans Défenseur, ${type} choisit le sorcier ou n'importe quelle créature`, () => {
      const s = scene(mode, side, etat);
      assert.deepEqual(s.choix(), { cibles: ids(s.melee, s.tireur), directe: true });
      assert.equal(prioriteDefenseurVisuelle(s.d, side, s.a.id), null);
      if (mode === 'PvP') assert.equal(rpgCiblesIndividuellesClassique(rpgPvpVue(s.d, side), 'joueur', s.a.id).directe, true);
      const pv = s.pvSorcier();
      assert.ok(s.declarer().ok);
      s.resoudre();
      assert.equal(s.pvSorcier(), pv - s.a.atk);
      assert.equal(s.melee.pv, 8, 'la mêlée en face ne s’interpose pas');
    });
    test(`${nom} : ${type} atteint la créature À distance derrière une mêlée`, () => {
      const s = scene(mode, side, etat);
      assert.ok(s.declarer(s.tireur.id).ok);
      s.resoudre();
      assert.equal(s.tireur.pv, 6);
    });
  }

  for (const [type, etat] of [['mêlée', {}], ['À distance', { distance: true }], ['Attaque ciblée', { coupRapide: true }]]) {
    test(`${nom} : un Défenseur arrête ${type}`, () => {
      const s = scene(mode, side, etat, { defenseurAccorde: true });
      assert.deepEqual(s.choix(), { cibles: ids(s.melee), directe: false });
      s.refuse(null); s.refuse(s.tireur.id);
      const vue = prioriteDefenseurVisuelle(s.d, side, s.a.id);
      assert.deepEqual([...vue.prioritaires], ids(s.melee));
      assert.deepEqual([...vue.protegees], ids(s.tireur));
      assert.equal(attractionsDefenseur(s.d).get(`${side}:${s.a.id}`)?.defenseurId, s.melee.id);
      assert.ok(s.declarer(s.melee.id).ok);
    });
  }

  test(`${nom} : un Défenseur À distance protège même derrière une mêlée`, () => {
    const s = scene(mode, side);
    s.tireur.defenseurAccorde = true;
    assert.deepEqual(s.choix(), { cibles: ids(s.tireur), directe: false });
    s.refuse(s.melee.id);
  });

  test(`${nom} : Infiltration ignore les Défenseurs`, () => {
    const s = scene(mode, side, { infiltration: true }, { defenseurAccorde: true, envol: true });
    s.a.coupRapide = true;
    assert.deepEqual(s.choix(), { cibles: ids(s.melee, s.tireur), directe: true });
  });

  test(`${nom} : Envol passe un Défenseur au sol vers le sorcier ou une créature À distance seulement`, () => {
    const s = scene(mode, side, { envol: true }, { defenseurAccorde: true });
    const simple = poser(s.d, s.adv, MELEE, s.d.moba ? 0 : 1, 'right');
    assert.deepEqual(s.choix(), { cibles: ids(s.melee, s.tireur), directe: true });
    s.refuse(simple.id);
    const vue = prioriteDefenseurVisuelle(s.d, side, s.a.id);
    assert.deepEqual([...vue.protegees], ids(simple));
    assert.equal(vue.prioritaires.size, 0);
    assert.match(textePrioriteDefenseur(vue), /Envol : attaquez le sorcier/);
    assert.equal(attractionsDefenseur(s.d).has(`${side}:${s.a.id}`), false);
    const pv = s.pvSorcier();
    assert.ok(s.declarer().ok);
    s.resoudre();
    assert.equal(s.pvSorcier(), pv - s.a.atk);
  });

  test(`${nom} : un Défenseur avec Envol arrête l'Envol`, () => {
    const s = scene(mode, side, { envol: true }, { defenseurAccorde: true, envol: true });
    assert.deepEqual(s.choix(), { cibles: ids(s.melee), directe: false });
    s.refuse(null); s.refuse(s.tireur.id);
    const sol = poser(s.d, s.adv, MELEE, s.d.moba ? 0 : 1, 'right', { defenseurAccorde: true });
    assert.deepEqual(s.choix().cibles, ids(s.melee, sol), 'tous les Défenseurs restent au choix');
  });

  test(`${nom} : une volante sans Défenseur ou une Clairvoyance n'arrêtent pas l'Envol`, () => {
    const s = scene(mode, side, { envol: true }, { envol: true, clairvoyance: true });
    assert.deepEqual(s.choix(), { cibles: ids(s.melee, s.tireur), directe: true });
    s.tireur.defenseurAccorde = true;
    assert.equal(s.choix().directe, true, 'un Défenseur au sol à côté d’une volante ordinaire');
  });

  test(`${nom} : un Défenseur impossible à viser n'arrête pas l'attaque`, () => {
    const s = scene(mode, side, {}, { defenseurAccorde: true, envol: true });
    assert.deepEqual(s.choix(), { cibles: ids(s.tireur), directe: true });
    s.melee.envol = false; s.melee.infiltration = true;
    assert.deepEqual(s.choix(), { cibles: ids(s.tireur), directe: true });
  });

  test(`${nom} : un Défenseur protège depuis une autre colonne ou voie`, () => {
    const s = scene(mode, side);
    const loin = poser(s.d, s.adv, MELEE, s.d.moba ? 0 : 3, 'right', { defenseurAccorde: true });
    assert.deepEqual(s.choix(), { cibles: ids(loin), directe: false });
  });

  test(`${nom} : un Défenseur n'attaque pas`, () => {
    const s = scene(mode, side, { defenseurAccorde: true });
    assert.deepEqual(s.choix(), { cibles: [], directe: false });
    s.refuse(null); s.refuse(s.melee.id);
  });

  for (const [cas, attaquant, arrivee, touche] of [
    ['une créature ordinaire laisse', {}, {}, true],
    ['un Défenseur annule', {}, { defenseurAccorde: true }, false],
    ['un Défenseur au sol laisse, face à Envol,', { envol: true }, { defenseurAccorde: true }, true],
    ['un Défenseur avec Envol annule, face à Envol,', { envol: true }, { defenseurAccorde: true, envol: true }, false],
  ]) test(`${nom} : ${cas} la frappe au sorcier déjà annoncée`, () => {
    const s = scene(mode, side, attaquant, arrivee);
    // La créature entre en jeu pendant la fenêtre de réponse.
    s.d[s.adv].creatures = s.d[s.adv].creatures.filter((e) => e !== s.melee);
    if (s.d.moba) assert.ok(mobaRetirer(s.d.moba, s.adv, s.melee.id).ok);
    assert.ok(s.declarer().ok);
    s.d[s.adv].creatures.push(s.melee);
    if (s.d.moba) assert.ok(mobaPlacer(s.d.moba, s.adv, 'left', 0, s.melee.id).ok);
    const pv = s.pvSorcier();
    s.resoudre();
    assert.equal(s.pvSorcier(), touche ? pv - s.a.atk : pv);
  });

  test(`${nom} : un Défenseur arrivé en réponse ne détourne pas une cible déjà choisie`, () => {
    const s = scene(mode, side);
    assert.ok(s.declarer(s.tireur.id).ok);
    s.melee.defenseurAccorde = true;
    s.resoudre();
    assert.equal(s.tireur.pv, 6);
  });

  if (mode !== 'PvP') test(`${nom} : l'IA et « Attaquer avec tous » gagnent sans Défenseur et le respectent sinon`, () => {
    for (const garde of [false, true]) {
      const s = scene(mode, side, {}, { defenseurAccorde: garde });
      if (s.d.moba) s.d.moba.lanes.find((l) => l.id === 'left').hp[s.adv] = 1;
      else s.d[s.adv].pv = 1;
      const ia = s.d.moba ? rpgMobaChoisirAttaqueIndividuelleIA(s.d, side) : rpgChoisirAttaqueIndividuelleClassiqueIA(s.d, side);
      const plan = s.d.moba ? rpgPlanAttaqueTousMoba(s.d, side) : rpgPlanAttaqueTousClassique(s.d, side);
      assert.equal(plan[0].cibleId, garde ? s.melee.id : null);
      if (garde) assert.ok(!ia || ia.cibleId === s.melee.id);
      else assert.equal(ia.cibleId, null);
    }
  });
}

test('le raccourci sans interface suit la même règle', () => {
  const s = scene('Duel', 'joueur', {}, { defenseurAccorde: true });
  assert.equal(rpgAttaquerSorcier(s.d, 'joueur', s.a.id).raison, 'cible-obligatoire');
  s.melee.defenseurAccorde = false;
  assert.ok(rpgAttaquerSorcier(s.d, 'joueur', s.a.id).ok);
});

test('l’IA menacée de mourir au prochain tour abat l’attaquante plutôt que de blesser le sorcier', () => {
  const s = scene('Duel', 'sorcier', { atk: 5, pv: 5 }, { atk: 5, pv: 5 });
  s.tireur.atk = 0;
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(s.d, 'sorcier').cibleId, null, 'sans menace, le sorcier d’abord');
  s.d.sorcier.pv = 5;
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(s.d, 'sorcier').cibleId, s.melee.id);
});
