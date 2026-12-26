import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgFinDeTour, rpgAttaquerSorcier, rpgLancerAttaque, rpgResoudreArriveeCiblee } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaResoudreArrivee } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { effetsEpuisesPourEntite, EFFET_DEFINITIONS } from '../src/games/effetIcons.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgJouerArmeEnScene as rpgJouerArme, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function table(mode, cote = 'joueur') {
  const moba = mode === 'conquete';
  const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(duel, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const camp of ['joueur', 'sorcier']) {
    duel[camp].mana = { sable: 50, braise: 50, eau: 50, neige: 50, tenebres: 50 };
    duel[camp].manaChoixEnAttente = null;
  }
  function poser(camp, id, slot = 0) {
    duel.tour = camp; duel[camp].invocationNormaleJouee = false; duel[camp].main = [id];
    if (moba) duel.moba.creaturesJouees[camp] = false;
    const r = moba ? rpgMobaJouerCreature(duel, camp, id, 'left', slot) : rpgJouerCreature(duel, camp, id);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, interditePremierTour: false, atk: 2, def: 10, pv: 10, pvMax: 10, distance: false, coupRapide: false });
    duel.arriveeEnAttente = null; duel.effetCreatureEnAttente = null;
    return r.entite;
  }
  const declare = (a, cible) => moba ? rpgMobaDeclarerAttaqueIndividuelle(duel, cote, a, cible, 'left') : mode === 'pvp' ? rpgPvpAppliquer(duel, cote, { type: 'attaquer', declarer: true, attaquants: [a], cibleId: cible }) : rpgDeclarerAttaqueIndividuelleClassique(duel, cote, a, cible);
  const resout = () => moba ? rpgMobaResoudreAttaqueIndividuelle(duel, cote) : mode === 'pvp' ? rpgPvpAppliquer(duel, autre(cote), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(duel, cote);
  function equiper(id, a) {
    duel.tour = cote; duel[cote].main = [id];
    return moba ? rpgMobaJouerArme(duel, cote, id, a.id) : rpgJouerArme(duel, cote, id, a.id);
  }
  return { duel, poser, declare, resout, equiper };
}
for (const mode of ['classique', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : consommation à l'annonce, frappe de l'ombre et cibles infiltrées`, () => {
    const t = table(mode, cote);
    let a = t.poser(cote, 'traqueur-des-dunes-muettes'), c = t.poser(autre(cote), 'traqueur-des-dunes-muettes');
    t.duel.tour = cote;
    const avant = JSON.stringify(t.duel);
    assert.equal(t.declare(a.id, 'inexistante').ok, false);
    assert.equal(JSON.stringify(t.duel), avant);
    a = t.duel[cote].creatures.find(e => e.id === a.id); c = t.duel[autre(cote)].creatures.find(e => e.id === c.id);
    assert.ok(t.declare(a.id, c.id).ok);
    assert.equal(a.infiltration, false);
    assert.ok(effetsEpuisesPourEntite(cardById(a.carteId), a).includes('infiltration'));
    assert.equal(t.duel.combatDeclare.cibleIndividuelle.infiltrationAnnoncee, true);
    // La cible peut voir l'attaquant pendant la réponse, mais la frappe annoncée garde ses avantages.
    assert.ok(t.resout().ok); assert.equal(a.pv, 10); assert.equal(c.pv, 8);
    rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
    rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
    t.duel.tour = cote; a.ready = true; a.attaquee = false;
    assert.equal(t.declare(a.id, c.id).ok, false, 'la cible infiltrée est maintenant invisible');
  });
  test(`${mode} ${cote} : une cible Clairvoyante riposte et une annulation consomme la capacité`, () => {
    const t = table(mode, cote), a = t.poser(cote, 'traqueur-des-dunes-muettes'), c = t.poser(autre(cote), 'chien-du-guet');
    t.duel.tour = cote; c.clairvoyance = true;
    assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok); assert.equal(a.pv, 8); assert.equal(a.infiltration, false);
    const u = table(mode, cote), b = u.poser(cote, 'traqueur-des-dunes-muettes'), d = u.poser(autre(cote), 'chien-du-guet');
    u.duel.tour = cote; assert.ok(u.declare(b.id, d.id).ok);
    d.envol = true;
    const r = u.resout(); assert.ok(r.ok); if (mode !== 'pvp') assert.equal(r.annule, true);
    assert.equal(d.pv, 10); assert.equal(b.infiltration, false);
  });
  test(`${mode} ${cote} : arme dépensée, remplacement et nouvelle Infiltration`, () => {
    const t = table(mode, cote), a = t.poser(cote, 'traqueur-des-dunes-muettes'), c = t.poser(autre(cote), 'chien-du-guet');
    assert.ok(t.equiper('takouba-des-pistes', a).ok);
    t.duel.tour = cote; assert.ok(t.declare(a.id, c.id).ok); assert.equal(a.arme.infiltrationConsommee, true);
    assert.ok(t.resout().ok); rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
    assert.ok(t.equiper('sandales-de-tislit', a).ok); assert.equal(a.infiltration, false, 'retirer l’arme ne réactive pas la capacité imprimée');
    assert.ok(t.equiper('takouba-des-pistes', a).ok); assert.equal(a.infiltration, true, 'une nouvelle arme redonne Infiltration');
    rpgFinDeTour(t.duel); assert.equal(a.infiltration, true, 'la nouvelle source non dépensée subsiste');
  });
}

test('une attaque directe historique consomme Infiltration et ne la récupère pas en fin de tour', () => {
  const t = table('classique'); const a = t.poser('joueur', 'traqueur-des-dunes-muettes');
  t.duel.tour = 'joueur'; assert.ok(rpgAttaquerSorcier(t.duel, 'joueur', a.id).ok);
  assert.equal(a.infiltration, false); rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
});

test('reprise de la même attaque après interruption conserve les avantages sans réactiver la visibilité', () => {
  const t = table('classique'), a = t.poser('joueur', 'traqueur-des-dunes-muettes');
  t.duel.tour = 'joueur'; assert.ok(t.declare(a.id, null).ok);
  t.duel.combatDeclare.cibleIndividuelle.interrompueParEmbuscade = true;
  assert.equal(t.resout().choisirNouvelleCible, true);
  const c = t.poser('sorcier', 'traqueur-des-dunes-muettes'); t.duel.tour = 'joueur';
  assert.equal(a.infiltration, false);
  assert.ok(rpgCiblesIndividuellesClassique(t.duel, 'joueur', a.id).cibles.includes(c.id));
  assert.ok(t.declare(a.id, c.id).ok); assert.equal(a.infiltration, false);
  assert.ok(t.resout().ok); assert.equal(a.pv, 10); assert.equal(c.pv, 8);
});

test('le glossaire explique la consommation', () => assert.match(EFFET_DEFINITIONS.infiltration, /perd cet effet dès la déclaration/));

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : une nouvelle Infiltration temporaire expire sans ressusciter la source imprimée`, () => {
    const t = table(mode), a = t.poser('joueur', 'traqueur-des-dunes-muettes');
    t.duel.tour = 'joueur'; assert.ok(t.declare(a.id, null).ok); assert.ok(t.resout().ok);
    t.duel.joueur.main = ['faiseur-de-passage']; t.duel.joueur.invocationNormaleJouee = false;
    if (mode === 'conquete') t.duel.moba.creaturesJouees.joueur = false;
    const pose = mode === 'conquete' ? rpgMobaJouerCreature(t.duel, 'joueur', 'faiseur-de-passage', 'left', 1) : rpgJouerCreature(t.duel, 'joueur', 'faiseur-de-passage', null, { cibleDifferee: true });
    assert.ok(pose.ok, JSON.stringify(pose));
    const resultat = mode === 'conquete' ? rpgMobaResoudreArrivee(t.duel, 'joueur', a.id) : rpgResoudreArriveeCiblee(t.duel, 'joueur', a.id);
    assert.ok(resultat.ok, JSON.stringify(resultat)); assert.equal(a.infiltration, true);
    assert.equal(a.infiltrationTour, true);
    rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
  });
  test(`${mode} : Attaque ciblée ne reçoit pas la réplique du Gardien sans Clairvoyance`, () => {
    const t = table(mode), a = t.poser('joueur', 'traqueur-des-dunes-muettes'), c = t.poser('sorcier', 'gardien-de-la-porte-ardente');
    t.duel.tour = 'joueur'; a.coupRapide = true; c.atk = 0;
    assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
    assert.equal(a.pv, 10);
  });
}

test('combat groupé historique dépense l’effet uniquement après validation', () => {
  const t = table('classique'), a = t.poser('joueur', 'traqueur-des-dunes-muettes');
  t.duel.tour = 'joueur';
  assert.equal(rpgLancerAttaque(t.duel, 'joueur', [a.id, 'absente'], {}).ok, false);
  assert.equal(a.infiltration, true);
  assert.ok(rpgLancerAttaque(t.duel, 'joueur', [a.id], { [a.id]: [] }).ok);
  assert.equal(a.infiltration, false); rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
});

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : Infiltration regagnée pendant la réponse n'est pas consommée par l'attaque déjà annoncée`, () => {
    const t = table(mode), a = t.poser('joueur', 'traqueur-des-dunes-muettes'), c = t.poser('sorcier', 'chien-du-guet');
    t.duel.tour = 'joueur'; assert.ok(t.declare(a.id, c.id).ok);
    Object.assign(a, { infiltration: true, infiltrationTour: true });
    assert.ok(t.resout().ok); assert.equal(a.infiltration, true);
    rpgFinDeTour(t.duel); assert.equal(a.infiltration, false);
  });
}
