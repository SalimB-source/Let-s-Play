import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgActiverCapacite, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverEffetReponse, rpgMobaLancerMagie, rpgMobaPlacementCoherent, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';

const ID = 'voileuse-des-abysses';
function partie(mode = 'classique') {
  const deck = Array(30).fill('gardienne-des-portes-de-sable');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99, pvp: true });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  d.joueur.main = [ID];
  const pose = mode === 'moba' ? rpgMobaJouerCreature(d, 'joueur', ID, 'right', 0) : rpgJouerCreature(d, 'joueur', ID);
  assert.ok(pose.ok, JSON.stringify(pose));
  return { d, e: pose.entite };
}
function annoncerSort(d, carteId) {
  d.tour = 'sorcier'; d.sorcier.main = [carteId];
  d.annonce = { cote: 'sorcier', carteId }; d.fenetreReponse = true;
}

test('Voileuse : Eau 0/3, coût 2, Infiltration et recharge de sa réponse', () => {
  const c = cardById(ID);
  assert.equal(c.element, 'eau'); assert.equal(c.cost, 2); assert.equal(c.atk, 0); assert.equal(c.def, 3);
  assert.ok(c.infiltration);
  assert.match(texteActivation(c), /Recharge pendant trois tours de son camp\./);
  const { d, e } = partie();
  assert.equal(e.atk, 0); assert.equal(e.pv, 3); assert.equal(e.infiltration, true); assert.equal(e.malInvocation, true);
  assert.equal(d.joueur.or, 98);
  assert.ok(existsSync(new URL(`../public/cards/${ID}.jpg`, import.meta.url)));
  for (const texte of [texteActivation(c), texteActivationCourte(c)]) {
    assert.match(texte, /un sort ou un effet activé adverse annoncé/);
    assert.doesNotMatch(texte, /effet d’arrivée|de mort|une carte adverse/);
  }
});

for (const mode of ['classique', 'pvp']) for (const sort of ['silence-decume', 'rapport-du-greffier']) {
  test(`${mode} : contre ${sort} dès le tour de son arrivée en perdant Infiltration`, () => {
    const { d, e } = partie(mode); annoncerSort(d, sort);
    assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur').map(c => c.id), [e.id]);
    const r = mode === 'pvp' ? rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: e.id }) : rpgActiverEffetReponse(d, 'joueur', e.id);
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(d.sorcier.cimetiere.includes(sort)); assert.equal(d.annonce, null);
    assert.equal(e.infiltration, false); assert.equal(e.infiltrationImprimeeConsommee, true); assert.equal(e.activationUtiliseeMatch, true);
    annoncerSort(d, sort);
    assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
  });
}

for (const type of ['arrivee', 'destruction', 'activation']) test(`annonce d’effet de créature ${type} : seule l’activation est admissible`, () => {
  const { d, e } = partie();
  d.tour = 'sorcier'; d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'adverse', type };
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, type === 'activation');
  if (type !== 'activation') assert.equal(JSON.stringify(d), avant);
  else { assert.equal(d.effetCreatureEnAttente, null); assert.equal(e.infiltration, false); }
});

for (const carteId of ['chien-du-guet', 'hache-de-la-banquise', 'atelier-des-deniers-ardents']) test(`ne contre pas la carte ${carteId}`, () => {
  const { d, e } = partie(); annoncerSort(d, carteId);
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});

test('un effet réellement activé est annulé en PvP sans retirer sa source', () => {
  const { d, e } = partie();
  d.tour = 'sorcier'; d.sorcier.main = ['vampire-des-braises'];
  const pose = rpgJouerCreature(d, 'sorcier', 'vampire-des-braises');
  assert.ok(pose.ok, JSON.stringify(pose));
  const source = pose.entite; source.malInvocation = false;
  // La Voileuse est infiltrée : on utilise une cible alliée distincte.
  d.joueur.creatures.push({ id: 'cible', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 2, pv: 3, pvMax: 3 });
  const annonce = rpgActiverCapacite(d, 'sorcier', source.id, 'cible', { attendreReponse: true });
  assert.equal(annonce.effetEnAttente, true, JSON.stringify(annonce));
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: e.id }).ok, true);
  assert.ok(d.sorcier.creatures.includes(source));
  assert.equal(d.joueur.creatures.find(c => c.id === 'cible').pv, 3);
});

test('Conquête : répond à un sort prépayé sans coût doublé ni incohérence de placement', () => {
  const { d, e } = partie('moba');
  d.tour = 'sorcier'; d.sorcier.main = ['rapport-du-greffier'];
  const annonce = rpgMobaLancerMagie(d, 'sorcier', 'rapport-du-greffier', null, null, null, { ouvrirReponse: true });
  assert.ok(annonce.ok, JSON.stringify(annonce));
  assert.ok(d.mobaSortEnAttente);
  const or = d.sorcier.or;
  assert.equal(rpgMobaActiverEffetReponse(d, 'joueur', e.id).ok, true);
  assert.equal(e.infiltration, false); assert.equal(e.infiltrationImprimeeConsommee, true);
  assert.equal(d.sorcier.or, or); assert.equal(d.mobaSortEnAttente, null);
  assert.ok(d.sorcier.cimetiere.includes('rapport-du-greffier'));
  assert.ok(rpgMobaPlacementCoherent(d));
});

for (const etat of [{ etourdissementToursRestants: 1 }, { activationUtiliseeMatch: true }, { pv: 0 }]) test(`la réponse respecte les restrictions : ${JSON.stringify(etat)}`, () => {
  const { d, e } = partie(); annoncerSort(d, 'rapport-du-greffier'); Object.assign(e, etat);
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});


test('Conquête : contre un effet activé en conservant sa créature source et ses coûts payés', () => {
  const { d, e } = partie('moba');
  d.joueur.main = ['chien-du-guet'];
  const cible = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0).entite;
  assert.ok(cible);
  d.tour = 'sorcier'; d.sorcier.main = ['vampire-des-braises'];
  const source = rpgMobaJouerCreature(d, 'sorcier', 'vampire-des-braises', 'left', 0).entite;
  assert.ok(source); source.malInvocation = false;
  const pv = cible.pv;
  const annonce = rpgMobaActiverCapacite(d, 'sorcier', source.id, { cibleId: cible.id });
  assert.equal(annonce.effetEnAttente, true, JSON.stringify(annonce));
  const or = d.sorcier.or;
  assert.equal(rpgMobaActiverEffetReponse(d, 'joueur', e.id).ok, true);
  assert.equal(e.infiltration, false); assert.equal(e.infiltrationImprimeeConsommee, true);
  assert.equal(d.sorcier.or, or); assert.equal(cible.pv, pv);
  assert.ok(d.sorcier.creatures.includes(source));
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('l’IA peut choisir le contre d’un sort sans préparer sa Voileuse', () => {
  const { d, e } = partie(); d.pvp = false;
  d.joueur.creatures = []; d.sorcier.creatures.push(e);
  d.joueur.main = ['rapport-du-greffier'];
  const r = rpgLancerMagie(d, 'joueur', 'rapport-du-greffier');
  assert.equal(r.contre, true, JSON.stringify(r));
  assert.equal(e.activationUtiliseeMatch, true);
  assert.equal(e.infiltration, false);
  assert.ok(d.joueur.cimetiere.includes('rapport-du-greffier'));
});
