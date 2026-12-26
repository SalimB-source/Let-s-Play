import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Worker as NodeWorker } from 'node:worker_threads';
import { creerClientIAWorker, rpgInstantaneIA, rpgInstantaneIAToujoursValide } from '../src/games/rpgIAWorkerClient.js';
import { calculerDecisionIA } from '../src/games/rpgIAWorkerTasks.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgSorcierAnnonceSuivante, rpgSorcierActiverCapacitesIA } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rngSeme } from '../src/games/rpgHasard.js';
import { rpgMobaChoisirArmeIA, rpgMobaChoisirActivationIA, rpgMobaChoisirCreatureIA, rpgMobaChoisirMagieIA, rpgMobaChoisirAttaqueIndividuelleIA, rpgMobaChoisirEmbuscadeIA } from '../src/games/rpgMobaAI.js';

function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: !moba, pvp: true,
    joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
  Object.assign(d, { tour: 'sorcier', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  d.sorcier.ia = { niveau: 'normale', style: 'equilibre' };
  return d;
}
function poser(d, side, carteId, slot, stats = {}) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false; d[side].main.push(carteId);
  if (d.moba) d.moba.creaturesJouees[side] = false;
  const res = d.moba ? rpgMobaJouerCreature(d, side, carteId, 'left', slot) : rpgJouerCreature(d, side, carteId, null, { emplacement: slot });
  assert.ok(res.ok, JSON.stringify(res)); d.tour = tour;
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 }, stats);
  return res.entite;
}
function fauxClient({ echecEnvoi = false, ...options } = {}) {
  const workers = [];
  const client = creerClientIAWorker({ creerWorker() {
    const w = { messages: [], terminaisons: 0, postMessage(m) { if (echecEnvoi) throw Error('envoi impossible'); this.messages.push(m); }, terminate() { this.terminaisons++; }, repondre(valeur, id = this.messages.at(-1).id) { this.onmessage({ data: { id, ok: true, valeur } }); } };
    workers.push(w); return w;
  }, ...options });
  return { client, workers };
}

test('réutilise un seul worker et accepte une décision null', async () => {
  const { client, workers } = fauxClient();
  const a = client.calculer('a', '{}'); workers[0].repondre(null); assert.equal(await a, null);
  const b = client.calculer('b', '{}'); workers[0].repondre({ coup: 1 }); assert.deepEqual(await b, { coup: 1 });
  assert.equal(workers.length, 1); client.detruire(); assert.equal(workers[0].terminaisons, 1);
});
test('ignore les messages de demandes différentes', async () => {
  const { client, workers } = fauxClient(); const p = client.calculer('a', '{}');
  workers[0].repondre('obsolète', 999); workers[0].repondre('actuel');
  assert.equal(await p, 'actuel'); client.detruire();
});
test('annule le calcul au changement de plateau et détruit son worker', async () => {
  let replis = 0; const { client, workers } = fauxClient({ secours: () => { replis++; } });
  const controle = new AbortController(); const p = client.calculer('a', '{}', { signal: controle.signal });
  const rejet = assert.rejects(p, { name: 'AbortError' }); controle.abort(); await rejet;
  assert.equal(workers[0].terminaisons, 1); assert.equal(replis, 0); client.detruire();
});
test('une nouvelle demande remplace la précédente sans accepter sa réponse tardive', async () => {
  const { client, workers } = fauxClient(); const a = client.calculer('a', '{}'); const rejet = assert.rejects(a, { name: 'AbortError' });
  const b = client.calculer('b', '{}'); workers[0].repondre('ancien'); workers[1].repondre('nouveau');
  await rejet; assert.equal(await b, 'nouveau'); client.detruire();
});
test('le démontage interrompt aussi une demande en cours', async () => {
  const { client } = fauxClient(); const p = client.calculer('a', '{}'); const rejet = assert.rejects(p, { name: 'AbortError' });
  client.detruire(); await rejet;
});
test('un signal déjà annulé ne démarre aucun worker', async () => {
  const { client, workers } = fauxClient(); const c = new AbortController(); c.abort();
  await assert.rejects(client.calculer('a', '{}', { signal: c.signal }), { name: 'AbortError' }); assert.equal(workers.length, 0);
});
for (const panne of ['construction', 'chargement', 'message', 'calcul', 'envoi', 'timeout']) test(`repli sans blocage permanent après panne : ${panne}`, async () => {
  let nombre = 0;
  const { client, workers } = fauxClient({ echecEnvoi: panne === 'envoi', delaiMax: 5, secours: demande => { nombre++; return demande.graine; },
    ...(panne === 'construction' ? { creerWorker() { throw new Error('Worker indisponible'); } } : {}),
  });
  const p = client.calculer('a', '{}', { graine: 42 });
  if (panne === 'chargement') workers[0].onerror({ preventDefault() {} });
  if (panne === 'message') workers[0].onmessageerror();
  if (panne === 'calcul') workers[0].onmessage({ data: { id: workers[0].messages[0].id, ok: false } });
  // La première requête utilise le délai pour simuler un worker muet ; la
  // suivante vérifie que le repli reste utilisable sans recréer le worker.
  assert.equal(await p, 42); assert.equal(await client.calculer('b', '{}', { graine: 43 }), 43);
  assert.equal(nombre, 2); client.detruire();
});
test('une erreur du secours est propagée, sans laisser le client verrouillé', async () => {
  const client = creerClientIAWorker({ creerWorker() { throw Error(); }, secours() { throw Error('échec secours'); } });
  await assert.rejects(client.calculer('a', '{}'), /échec secours/); client.detruire();
});
test('annuler pendant un repli asynchrone interdit son résultat tardif', async () => {
  let rendre; const client = creerClientIAWorker({ creerWorker() { throw Error(); }, secours: () => new Promise(r => { rendre = r; }) });
  const p = client.calculer('a', '{}'); const rejet = assert.rejects(p, { name: 'AbortError' }); client.detruire(); rendre('tardif'); await rejet;
});
test('détecte les mutations du même objet de partie', () => {
  const d = partie(); const s = rpgInstantaneIA(d); assert.ok(rpgInstantaneIAToujoursValide(d, s));
  d.sorcier.or--; assert.ok(!rpgInstantaneIAToujoursValide(d, s));
});
test('annonce identique au moteur synchrone, sans mutation de la partie', () => {
  const d = partie(); d.sorcier.main = ['chien-du-guet']; const avant = rpgInstantaneIA(d);
  const copie = JSON.parse(avant); const debut = copie.log.length; const annonce = rpgSorcierAnnonceSuivante(copie, rngSeme(42));
  const resultat = calculerDecisionIA({ type: 'classique-annonce', instantane: avant, graine: 42 });
  assert.deepEqual(resultat, { annonce, messages: copie.log.slice(debut) }); assert.ok(resultat.annonce); assert.equal(rpgInstantaneIA(d), avant);
});
test('activation préparée identique et validée par le moteur réel', () => {
  const d = partie(); poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 });
  poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8, pv: 3, pvMax: 3, def: 3 });
  const avant = rpgInstantaneIA(d); const coupPrepare = calculerDecisionIA({ type: 'classique-activation', instantane: avant, graine: 42 });
  assert.deepEqual(coupPrepare, choisirActivationIA(d, 'sorcier', { rng: rngSeme(42) })); assert.ok(coupPrepare); assert.equal(rpgInstantaneIA(d), avant);
  assert.ok(rpgSorcierActiverCapacitesIA(d, rngSeme(42), { coupPrepare }).length);
});
test('null préparé signifie ne pas activer, pas relancer une recherche', () => {
  const d = partie(); poser(d, 'sorcier', 'kenshi-de-la-forge', 0, { atk: 0 }); d.sorcier.or = 0;
  const avant = rpgInstantaneIA(d); assert.deepEqual(rpgSorcierActiverCapacitesIA(d, Math.random, { coupPrepare: null }), []);
  assert.equal(rpgInstantaneIA(d), avant);
});
test('un coup préparé devenu illégal ne consomme rien', () => {
  const d = partie(); const avant = rpgInstantaneIA(d);
  assert.deepEqual(rpgSorcierActiverCapacitesIA(d, Math.random, { coupPrepare: { entiteId: 'absent', cibleId: null } }), []);
  assert.equal(rpgInstantaneIA(d), avant);
});
test('décisions Conquête identiques aux sélecteurs existants, sans mutation', () => {
  const d = partie(true); poser(d, 'sorcier', 'vampire-des-braises', 0, { atk: 0 }); poser(d, 'joueur', 'chien-du-guet', 0);
  const avant = rpgInstantaneIA(d);
  const armeIA = rpgMobaChoisirArmeIA(d); const activationIA = rpgMobaChoisirActivationIA(d);
  const creature = rpgMobaChoisirCreatureIA(d); const magie = rpgMobaChoisirMagieIA(d);
  const attaque = !armeIA && !activationIA && !creature && !magie ? rpgMobaChoisirAttaqueIndividuelleIA(d) : null;
  assert.deepEqual(calculerDecisionIA({ type: 'moba-tour', instantane: avant, graine: 42 }), { armeIA, activationIA, creature, magie, attaque });
  assert.deepEqual(calculerDecisionIA({ type: 'moba-reponse', instantane: avant, graine: 42 }), { embuscade: rpgMobaChoisirEmbuscadeIA(d), magie: rpgMobaChoisirMagieIA(d, 'sorcier', true) });
  assert.equal(rpgInstantaneIA(d), avant);
});
test('le vrai point d’entrée worker répond dans un autre thread', async () => {
  const entree = new URL('../src/games/rpgIA.worker.js', import.meta.url).href;
  const worker = new NodeWorker(`const { parentPort } = require('node:worker_threads');
    globalThis.self = { postMessage: m => parentPort.postMessage(m) };
    import(${JSON.stringify(entree)}).then(() => parentPort.on('message', data => self.onmessage({ data })));`, { eval: true });
  try {
    const d = partie(); d.sorcier.main = ['chien-du-guet'];
    const demande = { id: 7, type: 'classique-annonce', instantane: rpgInstantaneIA(d), graine: 42 };
    const resultat = new Promise((resolve, reject) => { worker.once('message', resolve); worker.once('error', reject); });
    worker.postMessage(demande);
    assert.deepEqual(await resultat, { id: 7, ok: true, valeur: calculerDecisionIA(demande) });
    const erreur = new Promise(resolve => worker.once('message', resolve)); worker.postMessage({ ...demande, id: 8, type: 'inconnu' });
    assert.deepEqual(await erreur, { id: 8, ok: false });
  } finally { await worker.terminate(); }
});

// Le coordinateur réel de la page, isolé des animations et de React. Les
// décisions sont livrées manuellement afin de provoquer les courses de reprise.
function coordinateur() {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const debut = page.indexOf('  const demanderDecisionSorcier = ');
  const corps = page.slice(debut, page.indexOf('\n  };', debut) + 5);
  const duel = partie(); const callbacks = []; let livrer; let calculs = 0; let reprises = 0;
  const calculSorcierRef = { current: null }, duelRef = { current: duel }, sessionDuelRef = { current: 1 };
  const deps = { duel, calculSorcierRef, duelRef, sessionDuelRef, rpgInstantaneIA, rpgInstantaneIAToujoursValide,
    rpgVainqueur: () => null, iaWorkerRef: { current: { calculer() { calculs++; return new Promise(r => { livrer = r; }); } } },
    later: fn => callbacks.push(fn), pauseSiAttenteJoueur: () => false,
    annoncerSuivantSorcier: () => { reprises++; }, finirTourSorcier: () => assert.fail('pas de fin de tour inattendue'),
  };
  const demander = new Function(...Object.keys(deps), `${corps}; return demanderDecisionSorcier;`)(...Object.values(deps));
  return { duel, demander, duelRef, sessionDuelRef, calculSorcierRef, callbacks, calculs: () => calculs, reprises: () => reprises,
    async livrer(valeur) { livrer(valeur); await Promise.resolve(); } };
}
test('le résultat classique attend la file de pause du tour avant application', async () => {
  const c = coordinateur(); let coups = 0;
  c.demander('classique-annonce', () => assert.fail('calcul remplacé')); c.demander('classique-annonce', () => { coups++; });
  assert.equal(c.calculs(), 2, 'la seconde demande remplace la première'); await c.livrer(null); assert.equal(coups, 0); assert.equal(c.callbacks.length, 1);
  c.callbacks.shift()(); assert.equal(coups, 1); assert.equal(c.calculSorcierRef.current, null);
});
test('une mutation après livraison invalide la décision classique et relance la recherche', async () => {
  const c = coordinateur(); c.demander('classique-annonce', () => assert.fail('coup périmé'));
  await c.livrer(null); c.duel.sorcier.or--; c.callbacks.shift()(); assert.equal(c.reprises(), 1);
});
for (const changement of ['session', 'partie', 'tour', 'annulation']) test(`un résultat classique ne fuit pas après changement : ${changement}`, async () => {
  const c = coordinateur(); c.demander('classique-annonce', () => assert.fail('ancienne partie'));
  await c.livrer(null);
  if (changement === 'session') c.sessionDuelRef.current++;
  if (changement === 'partie') c.duelRef.current = partie();
  if (changement === 'tour') c.duel.tour = 'joueur';
  if (changement === 'annulation') c.calculSorcierRef.current.abort();
  c.callbacks.shift()(); assert.equal(c.reprises(), 0);
});
