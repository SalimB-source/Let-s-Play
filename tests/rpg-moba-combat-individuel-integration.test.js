import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { mobaVoie } from '../src/games/rpgMoba.js';
import { rpgMobaNouveauDuel, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = ['ashigaru-des-braises'];
  const a = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d);
  d.sorcier.main = ['ashigaru-des-braises'];
  const c = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); a.ready = true;
  return { d, a, c };
}

test('échange simultané sans blocage et reprise de la phase principale', () => {
  const { d, a, c } = partie();
  a.atk = 5; c.atk = 5;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  assert.equal(a.attaquee, true); assert.equal(d.fenetreReponse, true);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.deepEqual(result.resume.blessures, [
    { entiteId: c.id, sourceId: a.id, montant: 5 },
    { entiteId: a.id, sourceId: c.id, montant: 5 },
  ]);
  assert.equal(d.joueur.creatures.length, 0); assert.equal(d.sorcier.creatures.length, 0);
  assert.equal(d.phase, 'principale'); assert.equal(d.attaqueJouee, null); assert.equal(d.combatDeclare, null);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('une cible retirée pendant la réponse annule sans redirection', () => {
  const { d, a, c } = partie();
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  c.infiltration = true; // Une réponse lui prête Infiltration avant les dégâts.
  const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result)); assert.equal(result.annule, true);
  assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
});

test('Attaque ciblée : la créature visée ne riposte pas', () => {
  const { d, a, c } = partie();
  a.coupRapide = true; a.atk = 3; a.pv = a.pvMax = a.def = 10;
  c.atk = 8; c.pv = c.pvMax = c.def = 10;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.equal(a.pv, 10, 'la cible ne rend pas ses dégâts à l’attaquant');
  assert.equal(c.pv, 7, 'la frappe ciblée conserve ses dégâts');
});

test('deux créatures attaquent séparément pendant le même tour', () => {
  const { d, a, c } = partie();
  d.joueur.main = ['ashigaru-des-braises'];
  const b = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'right', 0).entite;
  b.ready = true; a.coupRapide = true;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, null).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', b.id, null).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  assert.equal(a.attaquee, true); assert.equal(b.attaquee, true);
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok, false);
});

test('ancien marqueur : Défenseur sans bonus à la déclaration', () => {
  const { d, a, c } = partie();
  c.provocation = true;
  const avant = [c.def, c.pv, c.pvMax];
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, null).ok, false);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  assert.deepEqual([c.def, c.pv, c.pvMax], avant);
});

test('un Bouclier de lumière empêche aussi le passage Overkill', () => {
  const { d, a, c } = partie();
  a.atk = 5; a.overkill = true; c.atk = 0; c.bouclierLumiere = true;
  const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok);
  assert.deepEqual(result.resume.blessures, []);
  assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
  assert.equal(c.bouclierLumiere, false);
});

test('l’IA évalue une attaque individuelle sur copie sans consommer son tour', async () => {
  const { rpgMobaChoisirAttaqueIndividuelleIA } = await import('../src/games/rpgMobaAI.js');
  const { d, a, c } = partie(); a.coupRapide = true;
  const avant = JSON.stringify(d);
  const choix = rpgMobaChoisirAttaqueIndividuelleIA(d, 'joueur');
  assert.ok(choix); assert.equal(choix.attaquantId, a.id);
  assert.equal(JSON.stringify(d), avant);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', choix.attaquantId, choix.cibleId).ok);
});

test('Contre-attaque explicite frappe en réponse à une Attaque ciblée', () => {
  const { d, a, c } = partie();
  a.coupRapide = true; a.atk = 3; a.pv = 9; a.pvMax = 9; a.def = 9;
  c.contreAttaque = true; c.atk = 2;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  assert.equal(d.sorcier.creatures.some((e) => e.id === c.id), false);
  assert.ok(a.pv < 9, 'la Contre-attaque reste l’exception explicite');
  assert.ok(d.log.some((ligne) => /Contre-attaque/.test(ligne)));
});

test('Attaque ciblée : les effets de défense ne partent pas sans duel ordinaire', () => {
  const { d, a, c } = partie();
  a.coupRapide = true; a.pv = a.pvMax = a.def = 5;
  c.carteId = 'sahir-des-braises'; c.atk = 0; c.pv = c.pvMax = c.def = 4;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.equal(result.resume.effetsAvantCombat, undefined);
  assert.equal(a.pv, 5);
});

test('frappe directe : sans duel, l’effet « à l’attaque » du Sahir ne part pas', () => {
  const { d, a, c } = partie();
  a.carteId = 'sahir-des-braises'; a.infiltration = true; a.envol = true; a.atk = 2;
  const pv = c.pv, hp = mobaVoie(d.moba, 'left').hp.sorcier;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, null).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.equal(result.resume.effetsAvantCombat, undefined);
  assert.equal(c.pv, pv);
  assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp - 2);
});

test('une cible devenue illégale en réponse ne reçoit pas d’effet précombat', () => {
  const { d, a, c } = partie();
  a.carteId = 'sahir-des-braises'; a.atk = 0;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  c.infiltration = true;
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.equal(result.annule, true);
  assert.equal(c.pv, c.pvMax);
  assert.equal(result.resume.effetsAvantCombat, undefined);
});

test('une cible qui quitte le plateau après l’annonce annule l’attaque sans viser la voie', async () => {
  const { mobaRetirer } = await import('../src/games/rpgMoba.js');
  const { d, a, c } = partie();
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  d.sorcier.creatures = d.sorcier.creatures.filter((e) => e.id !== c.id);
  assert.ok(mobaRetirer(d.moba, 'sorcier', c.id).ok);
  const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.equal(result.annule, true); assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
});

test('l’attaque directe conquiert le centre sans choix ni transfert de PV', () => {
  const { d, a } = partie();
  // Utiliser un emplacement central valide pour une seconde créature.
  d.joueur.main = ['ashigaru-des-braises'];
  const centre = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'center', 0).entite;
  centre.ready = true; centre.atk = 15;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', centre.id, null).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result));
  assert.equal(d.moba.centerChoice, null);
  assert.deepEqual(d.moba.centerJoined, { side: 'joueur', laneId: null });
  assert.equal(mobaVoie(d.moba, 'center').hp.joueur, 0);
  assert.equal(mobaVoie(d.moba, 'left').hp.joueur, 20);
  assert.equal(mobaVoie(d.moba, 'right').hp.joueur, 20);
  assert.equal(centre.mobaLane, 'center');
  assert.equal(d.combatDeclare, null); assert.equal(d.phase, 'principale');
  assert.ok(rpgMobaPlacementCoherent(d));
  assert.equal(a.attaquee, false);
});

test('Overkill ne traverse pas une esquive', () => {
  const { d, a, c } = partie();
  a.atk = 5; a.overkill = true; c.atk = 0; c.esquive = true; c.esquiveChance = 1;
  const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  assert.equal(c.pv, c.pvMax); assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
});

test('une Attaque ciblée esquivée ne provoque aucun Overkill', () => {
  const { d, a, c } = partie();
  a.coupRapide = true; a.overkill = true; a.atk = 5; c.esquiveChance = 1;
  const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  rpgReglerHasard(d, () => 0);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.deepEqual(result.resume.blessures, []);
  assert.equal(c.pv, c.pvMax); assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
});

test('la Sphère peut renvoyer la créature ciblée avant l’échange', () => {
  const { d, a, c } = partie();
  d.joueur.main = ['sphere-de-rotation'];
  const equipe = rpgMobaJouerArme(d, 'joueur', 'sphere-de-rotation', a.id);
  assert.ok(equipe.ok, JSON.stringify(equipe));
  rpgReglerHasard(d, () => 0);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(result.ok, JSON.stringify(result)); assert.equal(result.annule, true);
  assert.equal(d.sorcier.creatures.some((e) => e.id === c.id), false);
  assert.ok(d.sorcier.main.includes(c.carteId)); assert.ok(rpgMobaPlacementCoherent(d));
});

test('les anciennes entrées MOBA ne permettent ni combat groupé ni blocage', async () => {
  const { rpgMobaDeclarerAttaque, rpgMobaDeclarerBlocages, rpgMobaLancerAttaque } = await import('../src/games/rpgMobaLocal.js');
  const { d, a, c } = partie();
  assert.equal(rpgMobaDeclarerAttaque(d, 'joueur', [a.id, a.id]).ok, false);
  assert.equal(rpgMobaLancerAttaque(d, 'joueur', [a.id]).ok, false);
  assert.ok(rpgMobaDeclarerAttaque(d, 'joueur', [a.id], { [a.id]: c.id }).ok);
  assert.equal(rpgMobaDeclarerBlocages(d, 'sorcier', { [a.id]: [c.id] }).ok, false);
  assert.equal(rpgMobaLancerAttaque(d, 'joueur', [a.id], { [a.id]: [c.id] }, { declaree: true }).ok, false);
  assert.ok(rpgMobaLancerAttaque(d, 'joueur', [a.id], {}, { declaree: true }).ok);
});

test('seul un Défenseur empêche une créature normale de frapper une voie occupée', () => {
  const { d, a, c } = partie();
  assert.equal(rpgMobaCiblesIndividuelles(d, 'joueur', a.id).directe, true);
  c.defenseurAccorde = true;
  assert.ok(c); const hp = mobaVoie(d.moba, 'left').hp.sorcier;
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, null).raison, 'cible');
  assert.equal(mobaVoie(d.moba, 'left').hp.sorcier, hp);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok);
});
