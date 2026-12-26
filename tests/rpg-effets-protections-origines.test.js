import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelAvance as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgActiverCapacite, rpgCiblesActivationLegales, rpgBlesserCreature, rpgResoudreDestructionCiblee, rpgEstProtegeeDesSorts } from '../src/games/rpgDuel.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('porteur-de-la-plume', 'porteuse-de-cruches', 'vipere-de-verre', 'dune-marchante', 'jormungandr', 'maitre-du-marteau');

function duel() { return rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .99 }); }
function poser(d, side, id) {
  const c = cardById(id);
  const e = { id: `${side}-${id}`, carteId: id, name: c.name, atk: c.atk, def: c.def, pv: c.def, pvMax: c.def, ready: true, malInvocation: false, attaquee: false, contreAttaque: Boolean(c.contreAttaque), contrePrepare: c.activation?.effet?.type === 'contresort' };
  d[side].creatures.push(e); return e;
}

test('une protection permanente vise seulement les trois effets et respecte leur couleur', () => {
  const cible = { protectionSortsContre: ['braise'] };
  assert.equal(rpgEstProtegeeDesSorts(cible, 'braise', 'effet-creature'), true);
  for (const type of ['attaque', 'capacite', 'magie']) assert.equal(rpgEstProtegeeDesSorts(cible, 'braise', type), false);
  assert.equal(rpgEstProtegeeDesSorts(cible, 'eau', 'effet-creature'), false);
});

test('un effet activé adverse est arrêté par le bouclier de sa couleur', () => {
  const d = duel(), source = poser(d, 'joueur', 'vampire-des-braises');
  const cible = poser(d, 'sorcier', 'chien-du-guet'); cible.protection = { contre: 'braise' };
  const pv = cible.pv;
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, cible.id).ok, true);
  assert.equal(cible.pv, pv); assert.equal(cible.protection, null);
});

test('une protection permanente exclut la cible des activations adverses', () => {
  const d = duel(), source = poser(d, 'joueur', 'vampire-des-braises');
  const cible = poser(d, 'sorcier', 'chien-du-guet'); cible.protectionSortsContre = 'braise';
  assert.equal(rpgCiblesActivationLegales(d, 'joueur', source.id).includes(cible.id), false);
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, cible.id).ok, false);
  assert.equal(source.activationUtiliseeMatch, undefined);
});

test('l’arrivée et son bouclier de couleur : la Vipère ne change pas l’attaque', () => {
  const d = duel(), cible = poser(d, 'joueur', 'chien-du-guet');
  cible.protection = { contre: 'eau' }; const atk = cible.atk;
  d.tour = 'sorcier'; d.sorcier.main = ['vipere-de-verre'];
  const r = rpgJouerCreature(d, 'sorcier', 'vipere-de-verre', cible.id);
  assert.equal(r.ok, true, r.raison); assert.equal(cible.atk, atk); assert.equal(cible.protection, null);
});

test('une créature avec Contre-attaque riposte sur la source d’un effet activé', () => {
  const d = duel(), source = poser(d, 'joueur', 'vampire-des-braises'); source.pv = source.pvMax = source.def = 10;
  const cible = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, cible.id).ok, true);
  assert.equal(source.pv, 8); assert.equal(d.joueur.pv, 25);
});

test('une Contre-attaque sur un effet de mort frappe le sorcier de la source disparue', () => {
  const d = duel(), ghul = poser(d, 'joueur', 'ghul-des-cendres');
  const cible = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  assert.equal(rpgBlesserCreature(d, 'joueur', ghul.id, 10).ok, true);
  assert.equal(rpgResoudreDestructionCiblee(d, 'joueur', cible.id).ok, true);
  assert.equal(cible.pv, 3); assert.equal(d.joueur.pv, 23);
});

test('en PvP, seule la personne qui répond peut contrer l’effet en attente', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const vipere = poser(d, 'joueur', 'vipere-de-verre'), cible = poser(d, 'joueur', 'chien-du-guet');
  const source = poser(d, 'sorcier', 'vampire-des-braises'); d.tour = 'sorcier';
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer', capacite: true, entiteId: source.id, cibleId: cible.id }).ok, true);
  assert.ok(d.effetCreatureEnAttente);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, false);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.effetCreatureEnAttente, null); assert.equal(d.joueur.creatures.find(e => e.id === cible.id).pv, cible.pv);
});

test('en PvP, un effet de mort ciblé peut être contré après le choix de cible', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true }; d.tour = 'joueur';
  const ghul = poser(d, 'joueur', 'ghul-des-cendres');
  const vipere = poser(d, 'sorcier', 'vipere-de-verre'); vipere.pv = vipere.def = vipere.pvMax = 5;
  const pv = vipere.pv;
  assert.equal(rpgBlesserCreature(d, 'joueur', ghul.id, 10).ok, true);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'resoudre-destruction', cibleId: vipere.id }).ok, true);
  assert.equal(d.effetCreatureEnAttente?.type, 'destruction');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.sorcier.creatures.find(e => e.id === vipere.id).pv, pv);
  assert.ok(d.joueur.cimetiere.includes('ghul-des-cendres'));
});

test('passer sur un effet de mort ciblé le résout et conserve l’identité de la source', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true }; d.tour = 'joueur';
  const ghul = poser(d, 'joueur', 'ghul-des-cendres'); poser(d, 'sorcier', 'vipere-de-verre');
  const cible = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  rpgBlesserCreature(d, 'joueur', ghul.id, 10);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'resoudre-destruction', cibleId: cible.id }).ok, true);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'passer-effet' }).ok, true);
  assert.equal(d.sorcier.creatures.find(e => e.id === cible.id).pv, 3); assert.equal(d.joueur.pv, 23);
});

test('une activation sans cible peut être contrée en PvP après paiement', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'rodeuse-des-tombes');
  const vipere = poser(d, 'sorcier', 'vipere-de-verre'); d.joueur.deck = ['chien-du-guet'];
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id }).ok, true);
  assert.equal(d.effetCreatureEnAttente?.type, 'activation');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.joueur.deck.length, 1); assert.equal(source.activationUtiliseeMatch, true);
});

test('une arrivée ciblée ne peut pas viser une créature protégée contre sa couleur', async () => {
  const { arriveeACibleLegale } = await import('../src/games/rpgDuel.js');
  const d = duel(), cible = poser(d, 'sorcier', 'chien-du-guet'); cible.protectionSortsContre = 'eau';
  d.joueur.main = ['vipere-de-verre'];
  assert.equal(arriveeACibleLegale(d, 'joueur', cardById('vipere-de-verre')), false);
  assert.equal(rpgJouerCreature(d, 'joueur', 'vipere-de-verre', cible.id).ok, false);
  assert.deepEqual(d.joueur.main, ['vipere-de-verre']);
});

test('en PvP le deuxième siège choisit lui-même la cible de son effet de mort', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true }; d.tour = 'sorcier';
  const ghul = poser(d, 'sorcier', 'ghul-des-cendres'), vipere = poser(d, 'joueur', 'vipere-de-verre');
  rpgBlesserCreature(d, 'sorcier', ghul.id, 10);
  assert.equal(d.destructionsEnAttente?.[0]?.cote, 'sorcier');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'resoudre-destruction', cibleId: vipere.id }).ok, true);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
});

test('en PvP, on peut contrer une arrivée sans cible sans contrer la créature', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const vipere = poser(d, 'sorcier', 'vipere-de-verre');
  d.joueur.main = ['dune-marchante']; d.joueur.deck = ['garde-du-voile'];
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: 'dune-marchante' }).ok, true);
  assert.equal(d.effetCreatureEnAttente?.type, 'arrivee');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'dune-marchante'));
  assert.deepEqual(d.joueur.deck, ['garde-du-voile']); assert.equal(Boolean(d.renfortChoixEnAttente), false);
});

test('un effet de mort sans cible peut être contré en PvP', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'scarabee-des-sceaux'), vipere = poser(d, 'sorcier', 'vipere-de-verre');
  d.joueur.deck = ['chien-du-guet'];
  rpgBlesserCreature(d, 'joueur', source.id, 10);
  assert.equal(d.effetCreatureEnAttente?.mortSansCible, true); assert.equal(d.joueur.main.length, 0);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.deepEqual(d.joueur.deck, ['chien-du-guet']); assert.ok(d.joueur.cimetiere.includes(source.carteId));
});

test('laisser passer un effet de mort sans cible le résout', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'scarabee-des-sceaux'); poser(d, 'sorcier', 'vipere-de-verre');
  d.joueur.deck = ['chien-du-guet']; rpgBlesserCreature(d, 'joueur', source.id, 10);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'passer-effet' }).ok, true);
  assert.deepEqual(d.joueur.main, ['chien-du-guet']); assert.equal(d.effetCreatureEnAttente, null);
});

test('deux effets de mort annoncés sont résolus dans l’ordre sans écraser la première réponse', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const premier = poser(d, 'joueur', 'scarabee-des-sceaux'), second = poser(d, 'joueur', 'porteur-de-la-plume');
  const vipere = poser(d, 'sorcier', 'vipere-de-verre'); d.joueur.deck = ['chien-du-guet']; d.joueur.pv = 15;
  rpgBlesserCreature(d, 'joueur', premier.id, 10); rpgBlesserCreature(d, 'joueur', second.id, 10);
  assert.equal(d.effetCreatureEnAttente.carteId, premier.carteId); assert.equal(d.effetsMortEnFile?.length, 1);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.joueur.main.length, 0); assert.equal(d.joueur.pv, 16); assert.equal(d.effetsMortEnFile.length, 0);
});

test('en duel solo, le Ghul de l’IA annonce sa cible avant de frapper', async () => {
  const { rpgActiverEffetReponse } = await import('../src/games/rpgDuel.js');
  const d = duel(); const vipere = poser(d, 'joueur', 'vipere-de-verre');
  const ghul = poser(d, 'sorcier', 'ghul-des-cendres'); d.tour = 'sorcier';
  const pv = vipere.pv; rpgBlesserCreature(d, 'sorcier', ghul.id, 10);
  assert.equal(d.effetCreatureEnAttente?.type, 'destruction');
  assert.equal(rpgActiverEffetReponse(d, 'joueur', vipere.id).ok, true); assert.equal(vipere.pv, pv);
});

test('un retour programmé suspend l’arrivée avant de poursuivre la transition', async () => {
  const { rpgFinDeTour, rpgActiverEffetReponse } = await import('../src/games/rpgDuel.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true }; d.tour = 'sorcier';
  const vipere = poser(d, 'sorcier', 'vipere-de-verre');
  d.joueur.cimetiere = ['dune-marchante']; d.joueur.deck = ['garde-du-voile', 'chien-du-guet'];
  d.joueur.retoursProgrammes = [{ carteId: 'dune-marchante', toursRestants: 1 }];
  rpgFinDeTour(d);
  assert.equal(d.effetCreatureEnAttente?.retourAutomatique, true); assert.ok(d.transitionRetours);
  assert.equal(rpgActiverEffetReponse(d, 'sorcier', vipere.id).ok, true);
  assert.equal(d.transitionRetours, null); assert.equal(Boolean(d.renfortChoixEnAttente), false);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'dune-marchante'));
});

test('le contre automatique de l’IA ne réentre pas dans la transition des retours', async () => {
  const { rpgFinDeTour } = await import('../src/games/rpgDuel.js');
  const d = duel(); d.tour = 'sorcier'; const vipere = poser(d, 'sorcier', 'vipere-de-verre');
  d.joueur.cimetiere = ['dune-marchante']; d.joueur.deck = ['garde-du-voile', 'chien-du-guet'];
  d.joueur.retoursProgrammes = [{ carteId: 'dune-marchante', toursRestants: 1 }];
  assert.doesNotThrow(() => rpgFinDeTour(d));
  assert.equal(d.transitionRetours, null); assert.equal(vipere.activationUtiliseeMatch, true);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'dune-marchante')); assert.equal(Boolean(d.renfortChoixEnAttente), false);
});

test('contrer le Brûlot annule les dégâts à la fois au tueur et au sorcier', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const brulot = poser(d, 'joueur', 'le-brulot'), vipere = poser(d, 'sorcier', 'vipere-de-verre');
  const tueur = poser(d, 'sorcier', 'chien-du-guet'); tueur.pv = tueur.pvMax = tueur.def = 6;
  rpgBlesserCreature(d, 'joueur', brulot.id, 2, 'sable', null, 'attaque', tueur.carteId, { cote: 'sorcier', id: tueur.id }, 'sorcier');
  assert.equal(d.effetCreatureEnAttente?.tueur?.id, tueur.id); assert.equal(d.sorcier.pv, 25); assert.equal(tueur.pv, 6);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.sorcier.pv, 25); assert.equal(tueur.pv, 6);
});

test('laisser passer le Brûlot touche son tueur et son sorcier', async () => {
  const { rpgPvpAppliquer, rpgPvpVue } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const brulot = poser(d, 'joueur', 'le-brulot'); poser(d, 'sorcier', 'vipere-de-verre');
  const tueur = poser(d, 'sorcier', 'chien-du-guet'); tueur.pv = tueur.pvMax = tueur.def = 6;
  rpgBlesserCreature(d, 'joueur', brulot.id, 2, 'sable', null, 'attaque', tueur.carteId, { cote: 'sorcier', id: tueur.id }, 'sorcier');
  assert.equal(rpgPvpVue(d, 'sorcier').effetCreatureEnAttente.tueur.cote, 'joueur');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'passer-effet' }).ok, true);
  assert.equal(d.sorcier.pv, 23); assert.equal(d.sorcier.creatures.find(e => e.id === tueur.id).pv, 4);
});

test('un effet d’arrivée ciblant le sorcier peut être contré après désignation', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'maitre-du-marteau'), vipere = poser(d, 'sorcier', 'vipere-de-verre');
  d.arriveeEnAttente = { cote: 'joueur', entiteId: source.id, carteId: source.carteId };
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'resoudre-arrivee', cibleId: 'sorcier' }).ok, true);
  assert.equal(d.effetCreatureEnAttente?.cibleId, 'sorcier');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'activer-reponse', entiteId: vipere.id }).ok, true);
  assert.equal(d.sorcier.pv, 25); assert.ok(d.joueur.creatures.includes(source));
});

test('un effet d’arrivée ciblant le sorcier inflige ses dégâts si on le laisse passer', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = duel(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const source = poser(d, 'joueur', 'maitre-du-marteau'); poser(d, 'sorcier', 'vipere-de-verre');
  d.arriveeEnAttente = { cote: 'joueur', entiteId: source.id, carteId: source.carteId };
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'resoudre-arrivee', cibleId: 'sorcier' }).ok, true);
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'passer-effet' }).ok, true);
  assert.equal(d.sorcier.pv, 22);
});

test('une cible protégée est refusée pour l’effet de mort même si une autre cible est légale', () => {
  const d = duel(), ghul = poser(d, 'joueur', 'ghul-des-cendres');
  const protegee = poser(d, 'sorcier', 'chien-du-guet'); protegee.protectionSortsContre = cardById(ghul.carteId).element;
  const autreCible = poser(d, 'sorcier', 'garde-du-voile');
  assert.equal(rpgBlesserCreature(d, 'joueur', ghul.id, 10).ok, true);
  assert.equal(rpgResoudreDestructionCiblee(d, 'joueur', protegee.id).raison, 'cible');
  assert.equal(d.destructionsEnAttente.length, 1);
  assert.equal(rpgResoudreDestructionCiblee(d, 'joueur', autreCible.id).ok, true);
});

test('deux créatures mortes dans la même action d’état ne perdent pas leurs effets', async () => {
  const { rpgActionsEtat, rpgActiverEffetReponse } = await import('../src/games/rpgDuel.js');
  const d = duel(); d.pvp = true;
  const premier = poser(d, 'joueur', 'scarabee-des-sceaux'), second = poser(d, 'joueur', 'porteur-de-la-plume');
  const vipere = poser(d, 'sorcier', 'vipere-de-verre'); d.joueur.deck = ['chien-du-guet']; d.joueur.pv = 15;
  premier.pv = 0; second.pv = 0;
  rpgActionsEtat(d);
  assert.ok(!d.joueur.creatures.includes(premier) && !d.joueur.creatures.includes(second));
  assert.equal(d.effetCreatureEnAttente?.carteId, premier.carteId); assert.equal(d.effetsMortEnFile?.length, 1);
  assert.equal(rpgActiverEffetReponse(d, 'sorcier', vipere.id).ok, true);
  assert.equal(d.joueur.main.length, 0); assert.equal(d.joueur.pv, 16); assert.equal(d.effetsMortEnFile.length, 0);
});
