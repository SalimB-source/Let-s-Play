import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReglerHasard, rpgPeutActiverCapacite, rpgSorcierActiverCapacitesIA, rpgAvecCompteurEntitesIsole } from '../src/games/rpgDuel.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

function partie(niveau = 'normale') {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: true, pvp: true,
    joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
  Object.assign(d, { tour: 'sorcier', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  d.sorcier.ia = { niveau, style: 'equilibre' };
  return d;
}
function poser(d, side, id, emplacement = 0, stats = {}) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false; d[side].main.push(id);
  const res = rpgJouerCreature(d, side, id, null, { emplacement });
  assert.ok(res.ok, `${id}: ${JSON.stringify(res)}`); d.tour = tour;
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 }, stats);
  return res.entite;
}
function executer(d, coup) {
  const res = rpgActiverCapacite(d, 'sorcier', coup.entiteId, coup.cibleId, coup);
  assert.ok(res.ok, JSON.stringify(res)); return res;
}

test('garde une attaque létale plutôt que gagner une pièce d’or', () => {
  const d = partie(); d.joueur.pv = 1;
  const source = poser(d, 'sorcier', 'kenshi-de-la-forge');
  assert.ok(rpgPeutActiverCapacite(d, 'sorcier', source.id));
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  assert.deepEqual(rpgSorcierActiverCapacitesIA(d), []);
  const attaque = rpgChoisirAttaqueIndividuelleClassiqueIA(d);
  assert.equal(attaque.attaquantId, source.id); assert.equal(attaque.cibleId, null);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'sorcier', source.id).ok);
  rpgReglerHasard(d, () => .99);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'sorcier').ok);
  assert.ok(d.joueur.pv <= 0);
});

test('économise une capacité de dégâts si l’attaque fait mieux', () => {
  const d = partie(); d.joueur.pv = 4;
  poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 8 });
  poser(d, 'joueur', 'chien-du-guet', 1);
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
});

test('choisit la capacité tactique utile avant le premier producteur d’or', () => {
  const d = partie();
  const or = poser(d, 'sorcier', 'kenshi-de-la-forge', 1, { atk: 0 });
  const mage = poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 });
  const cible = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3 });
  const choix = choisirActivationIA(d, 'sorcier');
  assert.equal(choix?.entiteId, mage.id); assert.equal(choix?.cibleId, cible.id);
  executer(d, choix);
  assert.ok(!d.joueur.creatures.some(e => e.id === cible.id));
  assert.ok(!or.activationUtiliseeMatch);
});

test('le choix de source ne dépend pas de son ordre sur le plateau', () => {
  const d = partie();
  poser(d, 'sorcier', 'kenshi-de-la-forge', 1, { atk: 0 });
  poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 });
  poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3 });
  const avant = choisirActivationIA(d, 'sorcier');
  d.sorcier.creatures.reverse();
  assert.deepEqual(choisirActivationIA(d, 'sorcier'), avant);
});

test('accepte une activation qui libère la frappe gagnante d’un allié', () => {
  const d = partie(); d.joueur.pv = 4;
  const mage = poser(d, 'sorcier', 'vampire-des-braises', 1, { atk: 0 });
  const finisseur = poser(d, 'sorcier', 'chien-du-guet', 0, { atk: 5 });
  const mur = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3, defenseur: true });
  const choix = choisirActivationIA(d, 'sorcier');
  assert.equal(choix?.entiteId, mage.id); assert.equal(choix?.cibleId, mur.id);
  executer(d, choix);
  const attaque = rpgChoisirAttaqueIndividuelleClassiqueIA(d);
  assert.equal(attaque?.attaquantId, finisseur.id); assert.equal(attaque?.cibleId, null);
});

test('une attaque utile ne doit pas être échangée contre une pièce en réserve', () => {
  const d = partie();
  const source = poser(d, 'sorcier', 'kenshi-de-la-forge', 0, { atk: 6 });
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
  assert.ok(!source.activationUtiliseeMatch);
});

test('gagne de l’or quand la source ne peut infliger aucun dégât', () => {
  const d = partie();
  const source = poser(d, 'sorcier', 'kenshi-de-la-forge', 0, { atk: 0 });
  d.sorcier.or = 0;
  const coup = choisirActivationIA(d, 'sorcier');
  assert.deepEqual(coup, { entiteId: source.id, cibleId: null });
  executer(d, coup); assert.equal(d.sorcier.or, 1);
});

test('le niveau Récit conserve son choix accessible sans nouvelle recherche', () => {
  const d = partie('recit'); d.joueur.pv = 1;
  const source = poser(d, 'sorcier', 'kenshi-de-la-forge');
  assert.equal(choisirActivationIA(d, 'sorcier')?.entiteId, source.id);
});

test('les informations cachées et le hasard réel ne changent pas le choix', () => {
  const d = partie('veilleur');
  poser(d, 'sorcier', 'kenshi-de-la-forge', 1, { atk: 0 });
  poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 });
  poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3 });
  let jets = 0; rpgReglerHasard(d, () => { jets++; return .99; });
  const avant = JSON.stringify(d);
  const choix = choisirActivationIA(d, 'sorcier', { rng: () => { throw Error('pas de hasard de décision en Normale'); } });
  assert.equal(JSON.stringify(d), avant); assert.equal(jets, 0);
  d.joueur.main = ['kraken', 'jormungandr'];
  const avecMain = choisirActivationIA(d, 'sorcier');
  d.joueur.main = ['chien-du-guet', 'kenshi-de-la-forge'];
  d.joueur.deck.reverse(); d.sorcier.deck.fill('kraken');
  assert.deepEqual(choisirActivationIA(d, 'sorcier'), avecMain);
  assert.deepEqual(choix, avecMain);
});

test('la réflexion reste bornée et ne mute pas un plateau chargé', () => {
  const d = partie('oubliee');
  for (let i = 0; i < 3; i++) {
    poser(d, 'sorcier', 'vampire-des-braises', i, { atk: 1 });
    poser(d, 'joueur', 'chien-du-guet', i, { atk: 4, pv: 4, pvMax: 4, def: 4 });
  }
  const avant = JSON.stringify(d), debut = performance.now();
  const choix = choisirActivationIA(d, 'sorcier');
  assert.ok(performance.now() - debut < 2000);
  assert.equal(JSON.stringify(d), avant);
  if (choix) assert.ok(rpgPeutActiverCapacite(d, 'sorcier', choix.entiteId));
});

test('en principale2, produire de l’or ne sacrifie plus une attaque disponible', () => {
  const d = partie();
  const source = poser(d, 'sorcier', 'kenshi-de-la-forge', 0, { atk: 6 });
  d.phase = 'principale2';
  assert.deepEqual(choisirActivationIA(d, 'sorcier'), { entiteId: source.id, cibleId: null });
});

test('une capacité de dégâts évite une riposte mortelle à sa source', () => {
  const d = partie();
  const source = poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 2, pv: 1, def: 1, pvMax: 2 });
  const cible = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3 });
  const choix = choisirActivationIA(d, 'sorcier');
  assert.deepEqual(choix, { entiteId: source.id, cibleId: cible.id });
  executer(d, choix);
  assert.equal(source.pv, 1);
  assert.ok(!d.joueur.creatures.some(e => e.id === cible.id));
});

test('ne dépense pas un renfort temporaire quand plus personne ne peut attaquer', () => {
  const d = partie();
  const source = poser(d, 'sorcier', 'daimyo-du-soleil-rouge', 0, { defenseur: true });
  for (const e of d.sorcier.creatures) if (e.id !== source.id) e.attaquee = true;
  assert.equal(choisirActivationIA(d, 'sorcier'), null);
});

test('l’activation prépare une cible résistante avant le coup d’un allié', () => {
  const d = partie();
  const mage = poser(d, 'sorcier', 'vampire-des-braises', 1, { atk: 1, pv: 1, def: 1 });
  poser(d, 'sorcier', 'chien-du-guet', 0, { atk: 3, pv: 10, def: 10, pvMax: 10 });
  const cible = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 2, pv: 6, pvMax: 6, def: 6 });
  const choix = choisirActivationIA(d, 'sorcier');
  assert.deepEqual(choix, { entiteId: mage.id, cibleId: cible.id });
  executer(d, choix);
  assert.equal(cible.pv, 3, 'le tir ne tue pas seul mais prépare le prochain coup');
});


test('les jetons créés pendant la recherche ne consomment pas les identifiants réels', () => {
  const scenario = reflechir => rpgAvecCompteurEntitesIsole(() => {
    const d = partie();
    poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 });
    poser(d, 'joueur', 'scarabee-du-natron', 0, { pv: 2, pvMax: 2, def: 2 });
    if (reflechir) choisirActivationIA(d, 'sorcier');
    return poser(d, 'sorcier', 'chien-du-guet', 1).id;
  });
  assert.equal(scenario(true), scenario(false));
});
