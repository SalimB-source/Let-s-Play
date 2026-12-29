import test from 'node:test';
import assert from 'node:assert/strict';
import { MESURE_CLE, creerMesure, detailPlantage, ecouterPlantages, nettoyerDetail, semaineIso } from '../src/games/sablierMesure.js';

function banc({ date = '2026-12-27T10:00:00Z', stockage, envoyer, refusee } = {}) {
  const m = new Map(); const lignes = []; const temps = { valeur: Date.parse(date) };
  const mesure = creerMesure({
    envoyer: envoyer ?? ((ligne) => { lignes.push(ligne); }),
    stockage: stockage ?? (() => ({ getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) })),
    maintenant: () => temps.valeur, contexte: { plateforme: 'web', version: 'v1', source: null }, refusee,
  });
  return { ...mesure, lignes, memoire: m, aller: (d) => { temps.valeur = Date.parse(d); }, noms: () => lignes.map((l) => l.evenement) };
}

test('une étape est comptée une fois, sans rien qui identifie le joueur', () => {
  const b = banc();
  assert.equal(b.mesurer('accueil_vu'), true);
  assert.equal(b.mesurer('accueil_vu'), false);
  assert.equal(b.mesurer('inconnu'), false);
  assert.deepEqual(b.lignes, [{ evenement: 'accueil_vu', plateforme: 'web', version: 'v1', source: null, detail: null }]);
  assert.deepEqual(Object.keys(JSON.parse(b.memoire.get(MESURE_CLE))).sort(), ['faits', 'premiere', 'semaine']);
});

test('le retour se compte le lendemain, puis la semaine suivante', () => {
  const b = banc({ date: '2026-12-27T23:50:00Z' });
  assert.equal(b.mesurer('retour'), false, 'aucune première visite');
  b.mesurer('jeu_invite');
  assert.equal(b.mesurer('retour'), false, 'le même jour');
  b.aller('2026-12-28T00:10:00Z'); b.mesurer('retour'); b.mesurer('retour');
  b.aller('2026-12-30T00:10:00Z'); assert.equal(b.mesurer('retour'), false);
  b.aller('2027-01-03T12:00:00Z'); b.mesurer('retour');
  b.aller('2027-03-01T12:00:00Z'); assert.equal(b.mesurer('retour'), false);
  assert.deepEqual(b.noms(), ['jeu_invite', 'retour_j1', 'retour_j7']);
});

test('un appareil actif compte une fois par semaine ISO', () => {
  assert.equal(semaineIso(Date.parse('2026-12-27T12:00:00Z')), '2026-W52');
  assert.equal(semaineIso(Date.parse('2026-12-28T12:00:00Z')), '2026-W53');
  assert.equal(semaineIso(Date.parse('2027-01-03T12:00:00Z')), '2026-W53');
  assert.equal(semaineIso(Date.parse('2027-01-04T12:00:00Z')), '2027-W01');
  const b = banc();
  b.mesurer('duel_fini'); b.mesurer('duel_fini'); b.aller('2026-12-28T12:00:00Z'); b.mesurer('duel_fini');
  assert.deepEqual(b.lignes.map((l) => [l.evenement, l.detail]), [['semaine_active', '2026-W52'], ['semaine_active', '2026-W53']]);
});

test('un plantage est signalé une fois, nettoyé et borné', () => {
  const b = banc();
  const erreur = new Error('échec pour ali@example.com sur https://x.dz/a?token=secret');
  assert.equal(b.mesurerPlantage(erreur), true);
  assert.equal(b.mesurerPlantage(erreur), false);
  assert.doesNotMatch(b.lignes[0].detail, /ali@|secret/);
  for (let i = 0; i < 20; i += 1) b.mesurerPlantage(new Error(`e${i}`));
  assert.equal(b.lignes.length, 5);
  assert.ok(nettoyerDetail('mot '.repeat(400)).length <= 300);
  assert.doesNotMatch(nettoyerDetail('at C:\\Users\\Ali Ben\\jeu\\a.js:1:2'), /Ali/);
  assert.doesNotMatch(nettoyerDetail('compte 3f2504e0-4f89-41d3-9a0c-0305e82c3301'), /3f2504e0/);
  assert.match(detailPlantage(null), /erreur inconnue/);
});

test('la mesure se tait sans stockage, en cas de refus ou de panne, et ne lève jamais', async () => {
  const sans = banc({ stockage: () => { throw new Error('interdit'); } });
  assert.equal(sans.mesurer('accueil_vu'), false);
  assert.deepEqual(sans.lignes, []);
  const refus = banc({ refusee: () => true });
  refus.mesurer('accueil_vu'); refus.mesurerPlantage(new Error('x'));
  assert.deepEqual(refus.lignes, []);
  banc({ envoyer: () => Promise.reject(new Error('hors ligne')) }).mesurer('accueil_vu');
  banc({ envoyer: () => { throw new Error('panne'); } }).mesurer('accueil_vu');
  await new Promise((r) => setTimeout(r, 5));
});

test('les erreurs de la page sont écoutées puis relâchées ; une image manquante est ignorée', () => {
  const cible = new EventTarget(); const vus = [];
  const arreter = ecouterPlantages(cible, (e, origine) => vus.push([e.message, origine]));
  const emettre = (nom, props) => cible.dispatchEvent(Object.assign(new Event(nom), props));
  emettre('error', { error: new Error('a') }); emettre('error', {});
  emettre('unhandledrejection', { reason: new Error('b') }); emettre('unhandledrejection', { reason: 'annulé' });
  arreter(); emettre('error', { error: new Error('c') });
  assert.deepEqual(vus, [['a', 'page'], ['b', 'promesse']]);
});
