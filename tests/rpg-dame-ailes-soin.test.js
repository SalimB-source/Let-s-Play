import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgActiverCapacite, rpgCiblesActivationLegales, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaNouveauDuel, rpgMobaChoixActivation, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('dame-aux-ailes-d-or', 'vipere-de-verre');

function classique(pvp = false) {
  const d = rpgNouveauDuel({ pvp }); d.premierTour = false; d.numeroTour = 10;
  d.mulliganFait = { joueur: true, sorcier: true };
  for (const side of ['joueur', 'sorcier']) d[side].mana = { braise: 30, eau: 30, sable: 30, neige: 30, tenebres: 30 };
  const poser = (side, id) => { d.tour = side; d[side].main = [id]; d[side].invocationNormaleJouee = false; const r = rpgJouerCreature(d, side, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; };
  const dame = poser('joueur', 'chien-du-guet'); dame.carteId = 'dame-aux-ailes-d-or'; dame.name = 'La Dame aux ailes d’or';
  const amie = poser('joueur', 'chien-du-guet'); amie.pv = 1; amie.pvMax = 5;
  const ennemi = poser('sorcier', 'chien-du-guet'); d.tour = 'joueur';
  return { d, dame, amie, ennemi };
}
function conquete() {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (slot) => { d.joueur.main = ['chien-du-guet']; d.moba.creaturesJouees.joueur = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes.joueur = []; const r = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', slot); assert.ok(r.ok, JSON.stringify(r)); return r.entite; };
  const dame = poser(0); dame.carteId = 'dame-aux-ailes-d-or'; dame.name = 'La Dame aux ailes d’or';
  const amie = poser(1); amie.pv = 1; amie.pvMax = 5; d.tour = 'joueur';
  const voie = d.moba.lanes.find(l => l.id === 'left'); voie.hp.joueur -= 4;
  return { d, dame, amie, voie };
}

test('la Dame n’a plus Envol et conserve son soin, son bouclier et Vol de vie', () => {
  const c = cardById('dame-aux-ailes-d-or');
  assert.match(texteActivation(c), /créature alliée ou votre sorcier de 2 PV/);
  assert.equal(c.arrivee.type, 'bouclier-lumiere'); assert.equal(c.destruction.amount, 5);
  assert.equal(c.envol, undefined); assert.equal(c.volDeVie, true);
  assert.doesNotMatch(c.text, /Envol —/); assert.match(c.text, /Vol de vie\./);
});

test('Duel : le soin cible une alliée, sans soigner le joueur et sans dépasser le maximum', () => {
  const { d, dame, amie, ennemi } = classique(); d.joueur.pv -= 5;
  assert.ok(rpgCiblesActivationLegales(d, 'joueur', dame.id).includes(amie.id));
  assert.equal(rpgActiverCapacite(d, 'joueur', dame.id, ennemi.id).raison, 'cible');
  assert.equal(rpgActiverCapacite(d, 'joueur', dame.id, amie.id).ok, true);
  assert.equal(amie.pv, 3); assert.equal(d.joueur.pv, d.joueur.pvMax - 5);
});

test('Duel PvP : le joueur se choisit explicitement sans soigner la créature', () => {
  const { d, dame, amie } = classique(true); const pv = d.joueur.pv; d.joueur.pv -= 5;
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: dame.id, cibleId: 'sorcier' }).ok);
  assert.equal(d.joueur.pv, pv - 3); assert.equal(amie.pv, 1);
});

test('Conquête : choix de la créature ou de la vie de la voie, sans cibler une autre voie', () => {
  let { d, dame, amie, voie } = conquete(); const pv = voie.hp.joueur;
  let choix = rpgMobaChoixActivation(d, 'joueur', dame.id);
  assert.ok(choix.some(x => x.cibleId === amie.id)); assert.ok(choix.some(x => x.cibleId === 'sorcier' && x.voieSoin === 'left'));
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', dame.id, { cibleId: 'sorcier', voieSoin: 'right' }).ok, false);
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', dame.id, { cibleId: amie.id }).ok);
  assert.equal(amie.pv, 3); assert.equal(voie.hp.joueur, pv);
  ({ d, dame, amie, voie } = conquete()); const vie = voie.hp.joueur;
  const res = rpgMobaActiverCapacite(d, 'joueur', dame.id, { cibleId: 'sorcier', voieSoin: 'left' });
  assert.ok(res.ok, JSON.stringify(res)); assert.equal(voie.hp.joueur, vie + 2); assert.equal(amie.pv, 1);
  assert.equal(res.healingEvents[0].laneId, 'left');
});

test('les IA peuvent choisir un soin utile pour le joueur ou une créature', () => {
  let { d, dame, amie } = classique(); amie.pv = amie.pvMax; d.joueur.pv -= 3;
  assert.deepEqual(choisirActivationIA(d, 'joueur'), { entiteId: dame.id, cibleId: 'sorcier' });
  ({ d, dame, amie } = classique());
  assert.equal(choisirActivationIA(d, 'joueur')?.cibleId, amie.id);
  ({ d, dame, amie } = conquete()); amie.pv = amie.pvMax;
  assert.equal(rpgMobaChoisirActivationIA(d, 'joueur')?.choix.cibleId, 'sorcier');
});

test('les interfaces présentent le choix du sorcier et de sa voie', () => {
  const duel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/RpgMobaBoard.jsx', import.meta.url), 'utf8');
  assert.match(duel, /Me soigner/); assert.match(duel, /executerActivation\(sourceId, 'sorcier'\)/);
  assert.match(moba, /Soigner la voie/);
});

test('le soin d’une créature respecte son plafond et la brûlure', () => {
  let { d, dame, amie } = classique(); amie.pv = 4; amie.pvMax = 5;
  assert.ok(rpgActiverCapacite(d, 'joueur', dame.id, amie.id).ok); assert.equal(amie.pv, 5);
  ({ d, dame, amie } = classique()); amie.brulure = true;
  assert.ok(rpgActiverCapacite(d, 'joueur', dame.id, amie.id).ok); assert.equal(amie.pv, 1);
});

test('le choix du sorcier survit à la fenêtre de réponse même si la source disparaît', async () => {
  const { rpgResoudreEffetCreatureEnAttente } = await import('../src/games/rpgDuel.js');
  const { d, dame, amie } = classique(true); d.joueur.pv -= 4; const pv = d.joueur.pv;
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', pv: 3, ready: true });
  assert.ok(rpgActiverCapacite(d, 'joueur', dame.id, 'sorcier').effetEnAttente);
  assert.equal(d.joueur.pv, pv);
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== dame.id);
  assert.ok(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').ok);
  assert.equal(d.joueur.pv, pv + 2); assert.equal(amie.pv, 1);
});

test('la Dame réellement invoquée peut se soigner en Duel et en Conquête', () => {
  for (const moba of [false, true]) {
    const deck = Array(30).fill('chien-du-guet');
    const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.premierTour = false; d.numeroTour = 10;
    d.joueur.mana = { braise: 40, eau: 40, sable: 40, neige: 40, tenebres: 40 }; d.joueur.manaChoixEnAttente = null;
    d.joueur.main = ['chien-du-guet'];
    const offrande = moba ? rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0).entite : rpgJouerCreature(d, 'joueur', 'chien-du-guet').entite;
    assert.ok(offrande); d.joueur.invocationNormaleJouee = false;
    if (moba) { d.moba.creaturesJouees.joueur = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes.joueur = []; }
    d.joueur.main = ['dame-aux-ailes-d-or', 'chien-du-guet'];
    const pose = moba ? rpgMobaJouerCreature(d, 'joueur', 'dame-aux-ailes-d-or', 'left', 1, { retourIds: ['chien-du-guet'] }) : rpgJouerCreature(d, 'joueur', 'dame-aux-ailes-d-or', null, { retourIds: ['chien-du-guet'] });
    assert.ok(pose.ok, JSON.stringify(pose)); const dame = pose.entite; dame.pv -= 2;
    const r = moba ? rpgMobaActiverCapacite(d, 'joueur', dame.id, { cibleId: dame.id }) : rpgActiverCapacite(d, 'joueur', dame.id, dame.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(dame.pv, dame.pvMax);
  }
});
