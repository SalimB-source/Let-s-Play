import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgMulligan, rpgDemarrerManaEssai, rpgResoudreEffetCreatureEnAttente, rpgActiverEffetReponse, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPlacementCoherent, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';

function duel(pvp = false) {
  const d = rpgNouveauDuel({ pvp, rng: () => .9 }); d.premierTour = false; d.numeroTour = 10;
  d.mulliganFait = { joueur: true, sorcier: true };
  for (const c of ['joueur', 'sorcier']) d[c].mana = { braise: 30, eau: 30, sable: 30, neige: 30, tenebres: 30 };
  const poser = (c, id) => { d.tour = c; d[c].main = [id]; d[c].invocationNormaleJouee = false; const r = rpgJouerCreature(d, c, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; };
  return { d, poser };
}
function conquete() {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .9 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  for (const c of ['joueur', 'sorcier']) d[c].mana = { braise: 30, eau: 30, sable: 30, neige: 30, tenebres: 30 };
  const poser = (c, id, lane, slot = 0) => {
    d.tour = c; d[c].main = [id]; d.moba.creaturesJouees[c] = false;
    if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[c] = [];
    const r = rpgMobaJouerCreature(d, c, id, lane, slot); assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  return { d, poser };
}

test('la carte annonce une vague ennemie et un soin allié sans cible', () => {
  const c = cardById('salem');
  assert.equal(c.activation.cible, 'aucune'); assert.equal(c.activation.effet.amount, 1); assert.equal(c.activation.effet.soinAllies, 1);
  assert.match(texteActivation(c), /1 dégât à chaque créature adverse.*chacune de vos créatures de 1 PV/);
});

test('Duel : toutes les créatures adverses subissent 1 et toutes les alliées récupèrent 1', () => {
  const { d, poser } = duel(); const salem = poser('joueur', 'salem'); const allie = poser('joueur', 'chien-du-guet');
  const a = poser('sorcier', 'chien-du-guet'); const b = poser('sorcier', 'chien-du-guet');
  d.tour = 'joueur'; salem.pv = 2; allie.pv = 1; const points = [d.joueur.pv, d.sorcier.pv];
  assert.equal(rpgCiblesActivationLegales(d, 'joueur', salem.id), null);
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, null).ok);
  assert.equal(a.pv, 1); assert.equal(b.pv, 1); assert.equal(salem.pv, 3); assert.equal(allie.pv, 2);
  assert.deepEqual([d.joueur.pv, d.sorcier.pv], points); assert.equal(salem.activationUtiliseeMatch, true);
  assert.equal(rpgActiverCapacite(d, 'joueur', salem.id, null).raison, 'deja-activee');
});

test('Duel : parade, brûlure et maximum de soin restent respectés', () => {
  const { d, poser } = duel(); const salem = poser('joueur', 'salem'); const allie = poser('joueur', 'chien-du-guet');
  const a = poser('sorcier', 'chien-du-guet'); const b = poser('sorcier', 'chien-du-guet');
  d.tour = 'joueur'; allie.pv = 1; allie.brulure = true; a.bouclier = 1;
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, null).ok);
  assert.equal(a.pv, 2); assert.equal(a.bouclier, 0); assert.equal(b.pv, 1); assert.equal(allie.pv, 1); assert.equal(salem.pv, salem.pvMax);
});

test('Conquête : la vague et le soin concernent toutes les voies, sans toucher aux PV des voies', () => {
  const { d, poser } = conquete(); const salem = poser('joueur', 'salem', 'left'); const allie = poser('joueur', 'chien-du-guet', 'right');
  const a = poser('sorcier', 'chien-du-guet', 'left'); const b = poser('sorcier', 'chien-du-guet', 'right');
  d.tour = 'joueur'; salem.pv = 2; allie.pv = 1; const hp = d.moba.lanes.map(l => ({ ...l.hp }));
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', salem.id), [{ cibleId: null }]);
  const r = rpgMobaActiverCapacite(d, 'joueur', salem.id, { cibleId: null });
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(a.pv, 1); assert.equal(b.pv, 1); assert.equal(salem.pv, 3); assert.equal(allie.pv, 2);
  assert.deepEqual(d.moba.lanes.map(l => l.hp), hp); assert.ok(rpgMobaPlacementCoherent(d));
});

test('PvP et IA : capacité sans cible, utilisable par les deux camps', () => {
  let { d, poser } = duel(true); const salem = poser('joueur', 'salem'); const a = poser('sorcier', 'chien-du-guet'); d.tour = 'joueur';
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: salem.id, cibleId: null }).ok); assert.equal(a.pv, 1);
  ({ d, poser } = duel()); const s = poser('sorcier', 'salem'); const b = poser('joueur', 'chien-du-guet'); d.tour = 'sorcier';
  assert.deepEqual(choisirActivationIA(d, 'sorcier'), { entiteId: s.id, cibleId: null }); assert.equal(b.pv, 2);
  ({ d, poser } = conquete()); const sm = poser('sorcier', 'salem', 'right'); poser('joueur', 'chien-du-guet', 'left'); d.tour = 'sorcier';
  assert.equal(rpgMobaChoisirActivationIA(d, 'sorcier')?.sourceId, sm.id);
});

test('la capacité annoncée reste entière si Salem disparaît pendant la réponse', () => {
  const { d, poser } = duel(true); const salem = poser('joueur', 'salem'); const allie = poser('joueur', 'chien-du-guet');
  const a = poser('sorcier', 'chien-du-guet'); allie.pv = 1;
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', name: 'Vipère', pv: 3, pvMax: 3, ready: true }); d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, null).effetEnAttente);
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== salem.id);
  assert.ok(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').ok);
  assert.equal(a.pv, 1); assert.equal(allie.pv, 2);
});

test('la vague ignore les sites qui ne sont pas des créatures', () => {
  const { d, poser } = duel(); const salem = poser('joueur', 'salem'); d.tour = 'joueur';
  const ami = { id: 'site-ami', carteId: 'source-de-bimini', pv: 1, pvMax: 4, def: 4 };
  const adverse = { id: 'site-adverse', carteId: 'source-de-bimini', pv: 3, pvMax: 4, def: 4 };
  d.joueur.creatures.push(ami); d.sorcier.creatures.push(adverse);
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, null).ok);
  assert.equal(ami.pv, 1); assert.equal(adverse.pv, 3);
});

test('Conquête : les créatures tuées quittent leurs cases et les autres voies sont soignées', () => {
  const { d, poser } = conquete(); const salem = poser('joueur', 'salem', 'left');
  const allie = poser('joueur', 'chien-du-guet', 'right'); allie.pv = 1;
  const a = poser('sorcier', 'chien-du-guet', 'left'); const b = poser('sorcier', 'chien-du-guet', 'right');
  a.pv = b.pv = 1; d.tour = 'joueur';
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', salem.id, { cibleId: null }).ok);
  assert.equal(d.sorcier.creatures.includes(a), false); assert.equal(d.sorcier.creatures.includes(b), false);
  assert.equal(allie.pv, 2); assert.ok(rpgMobaPlacementCoherent(d));
});


test('une réponse contre toute la capacité, sans dégâts ni soin', () => {
  const { d, poser } = duel(true); const salem = poser('joueur', 'salem'); const allie = poser('joueur', 'chien-du-guet');
  const ennemi = poser('sorcier', 'chien-du-guet'); allie.pv = 1;
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', name: 'Vipère', pv: 3, pvMax: 3, ready: true }); d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', salem.id, null).effetEnAttente);
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', 'reponse').ok);
  assert.equal(ennemi.pv, 2); assert.equal(allie.pv, 1); assert.equal(salem.activationUtiliseeMatch, true);
});

test('Conquête : la vague reste globale si la source disparaît pendant la réponse', () => {
  const { d, poser } = conquete(); const salem = poser('joueur', 'salem', 'left');
  const allie = poser('joueur', 'chien-du-guet', 'right'); allie.pv = 1;
  const reponse = poser('sorcier', 'chien-du-guet', 'left'); reponse.carteId = 'vipere-de-verre';
  const ennemi = poser('sorcier', 'chien-du-guet', 'right'); d.tour = 'joueur';
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', salem.id, { cibleId: null }).effetEnAttente);
  assert.ok(rpgBlesserCreature(d, 'joueur', salem.id, 99).ok);
  mobaRetirer(d.moba, 'joueur', salem.id);
  const passage = rpgMobaPasserEffetCreature(d, 'sorcier'); assert.ok(passage.ok, JSON.stringify(passage));
  assert.equal(ennemi.pv, 1); assert.equal(allie.pv, 2); assert.ok(rpgMobaPlacementCoherent(d));
});
