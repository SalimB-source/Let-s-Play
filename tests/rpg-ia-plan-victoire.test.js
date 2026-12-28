import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import * as moteur from '../src/games/rpgDuel.js';
import { choisirCarteIA, rpgProfilIA } from '../src/games/rpgAI.js';
import { planifierVictoireCarteIA } from '../src/games/rpgPlanVictoireIA.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

function partie(niveau = 'normale', cote = 'sorcier') {
  const d = moteur.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], {
    or: 100, main: [], deck: Array(20).fill('chien-du-guet'), ia: { niveau, style: 'equilibre' },
  });
  return d;
}

function poser(d, side, id, stats = {}) {
  const tour = d.tour;
  d.tour = side;
  d[side].invocationNormaleJouee = false;
  d[side].main.push(id);
  const res = moteur.rpgJouerCreature(d, side, id);
  assert.ok(res.ok, `${id}: ${JSON.stringify(res)}`);
  Object.assign(res.entite, { ready: true, malInvocation: false, interditePremierTour: false, tourPose: 0 }, stats);
  d.tour = tour;
  return res.entite;
}

function finirParAttaques(d, cote = 'sorcier') {
  for (let n = 0; n < 5 && !moteur.rpgVainqueur(d); n++) {
    const coup = rpgChoisirAttaqueIndividuelleClassiqueIA(d, cote);
    assert.ok(coup, 'la suite choisie par le vrai sélecteur doit conclure');
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, cote, coup.attaquantId, coup.cibleId).ok);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, cote).ok);
  }
  assert.equal(moteur.rpgVainqueur(d), cote);
}

for (const cote of ['joueur', 'sorcier']) test(`${cote} : conserve les cartes si plusieurs attaques suffisent déjà`, () => {
  const d = partie('normale', cote);
  const adv = cote === 'sorcier' ? 'joueur' : 'sorcier';
  poser(d, cote, 'chasseuse-de-braise');
  d[cote].invocationNormaleJouee = false;
  poser(d, cote, 'chasseuse-de-braise');
  d[cote].invocationNormaleJouee = false;
  d[adv].pv = 4;
  d[cote].main = ['seigneur-des-machoires', 'djinn-de-foudre'];
  assert.equal(choisirCarteIA(d, cote), null);
  finirParAttaques(d, cote);
});

test('une arme qui rend l’attaque gagnante passe avant une grosse invocation', () => {
  const d = partie(); d.joueur.pv = 3;
  const source = poser(d, 'sorcier', 'chasseuse-de-braise');
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['seigneur-des-machoires', 'lance-de-givre'];
  const coup = choisirCarteIA(d, 'sorcier');
  assert.equal(coup?.carteId, 'lance-de-givre');
  assert.equal(coup?.cibleId, source.id);
  assert.ok(moteur.rpgJouerArme(d, 'sorcier', coup.carteId, coup.cibleId).ok);
  finirParAttaques(d);
});

test('combine une invocation rapide et un allié déjà prêt pour gagner', () => {
  const d = partie(); d.joueur.pv = 4;
  poser(d, 'sorcier', 'chasseuse-de-braise');
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['seigneur-des-machoires', 'djinn-de-foudre'];
  const coup = choisirCarteIA(d, 'sorcier');
  assert.equal(coup?.carteId, 'djinn-de-foudre');
  assert.ok(moteur.rpgJouerCreature(d, 'sorcier', coup.carteId, coup.cibleId, { emplacement: coup.emplacement }).ok);
  finirParAttaques(d);
});

test('un petit attaquant écarte le Défenseur avant la frappe décisive', () => {
  const d = partie(); d.joueur.pv = 4;
  poser(d, 'sorcier', 'chasseuse-de-braise', { atk: 4 });
  const garde = poser(d, 'joueur', 'gardienne-des-portes-de-sable', { pv: 1 });
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['messagere-des-cendres', 'seigneur-des-machoires'];
  const coup = choisirCarteIA(d, 'sorcier');
  assert.equal(coup?.carteId, 'messagere-des-cendres');
  assert.ok(moteur.rpgJouerCreature(d, 'sorcier', coup.carteId, coup.cibleId, { emplacement: coup.emplacement }).ok);
  const attaque = rpgChoisirAttaqueIndividuelleClassiqueIA(d);
  assert.equal(attaque?.cibleId, garde.id);
  finirParAttaques(d);
});

test('à victoire égale, préfère la carte la moins coûteuse', () => {
  const d = partie(); d.joueur.pv = 2;
  d.sorcier.main = ['ronin-du-soleil-rouge', 'djinn-de-foudre'];
  const candidats = [
    { carteId: 'ronin-du-soleil-rouge', score: 100 },
    { carteId: 'djinn-de-foudre', score: 10 },
  ];
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', candidats, rpgProfilIA())?.carteId, 'djinn-de-foudre');
});

test('respecte le bouclier et la fatigue d’invocation : pas de fausse victoire', () => {
  const d = partie(); d.joueur.pv = 3; d.joueur.bouclier = 2;
  poser(d, 'sorcier', 'chasseuse-de-braise');
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['djinn-de-foudre'];
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', [{ carteId: 'djinn-de-foudre', score: 10 }], rpgProfilIA()), undefined);
  d.joueur.bouclier = 0;
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', [{ carteId: 'djinn-de-foudre', score: 10 }], rpgProfilIA())?.carteId, 'djinn-de-foudre');
  d.sorcier.main = ['chasseuse-de-braise'];
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', [{ carteId: 'chasseuse-de-braise', score: 10 }], rpgProfilIA()), undefined);
});

test('la recherche ne modifie ni le duel, ni ses identifiants, ni son hasard', () => {
  const d = partie('veilleur'); d.joueur.pv = 4;
  d.joueur.main = ['chien-du-guet', 'chasseuse-de-braise'];
  poser(d, 'sorcier', 'chasseuse-de-braise');
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['djinn-de-foudre', 'seigneur-des-machoires'];
  let jets = 0;
  moteur.rpgReglerHasard(d, () => { jets++; return .01; });
  const uid = moteur.rpgNoterCompteurEntites(d);
  const avant = JSON.stringify(d);
  const coup = choisirCarteIA(d, 'sorcier');
  assert.equal(coup?.carteId, 'djinn-de-foudre');
  assert.equal(JSON.stringify(d), avant);
  assert.equal(moteur.rpgNoterCompteurEntites(d), uid);
  assert.equal(jets, 0);
  d.joueur.main = ['polypheme-le-cyclope', 'trait-de-braise'];
  d.joueur.deck.fill('ronin-du-soleil-rouge');
  d.sorcier.deck.fill('polypheme-le-cyclope');
  assert.deepEqual(choisirCarteIA(d, 'sorcier'), coup);
});

test('un critique ou une pioche ne devient pas une victoire certaine', () => {
  const d = partie(); d.joueur.pv = 2;
  d.sorcier.main = ['djinn-de-la-flamme-mourante', 'djinn-de-la-fleche-ardente'];
  for (const carteId of d.sorcier.main) {
    assert.equal(planifierVictoireCarteIA(d, 'sorcier', [{ carteId, score: 10 }], rpgProfilIA()), undefined);
  }
});

test('le mode Récit, Conquête et les réponses conservent leur politique', () => {
  const d = partie('recit'); d.joueur.pv = 1;
  poser(d, 'sorcier', 'chasseuse-de-braise');
  const plan = () => planifierVictoireCarteIA(d, 'sorcier', [], rpgProfilIA(d.sorcier.ia));
  assert.equal(plan(), undefined);
  d.sorcier.ia.niveau = 'normale';
  d.moba = {}; assert.equal(plan(), undefined); delete d.moba;
  d.fenetreReponse = {}; assert.equal(plan(), undefined); delete d.fenetreReponse;
  d.brouillardCombat = true; assert.equal(plan(), undefined);
});

test('une table chargée reste bornée sans recherche exhaustive', () => {
  const d = partie('oubliee'); d.joueur.pv = 100;
  for (let n = 0; n < 4; n++) {
    poser(d, 'sorcier', 'chasseuse-de-braise');
    poser(d, 'joueur', 'chasseuse-de-braise');
  }
  d.sorcier.invocationNormaleJouee = false;
  d.sorcier.main = ['djinn-de-foudre', 'ronin-du-soleil-rouge'];
  const debut = performance.now();
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', d.sorcier.main.map(carteId => ({ carteId, score: 10 })), rpgProfilIA(d.sorcier.ia)), undefined);
  assert.ok(performance.now() - debut < 2500, 'budget borné sur une table chargée');
});

test('un Défenseur volant protège aussi contre les volants : pas de panique inutile', () => {
  const d = partie(); d.sorcier.pv = 2;
  poser(d, 'sorcier', 'gardienne-des-portes-de-sable', { envol: true });
  const tireur = poser(d, 'sorcier', 'ashigaru-des-braises', { coupRapide: true });
  poser(d, 'joueur', 'chasseuse-de-braise', { envol: true, atk: 6, pv: 6, pvMax: 6, def: 6 });
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(d), { attaquantId: tireur.id, cibleId: null });
});


test('une carte gagnante mais impayable n’est jamais proposée par le plan', () => {
  const d = partie(); d.joueur.pv = 2;
  d.sorcier.or = 0;
  d.sorcier.main = ['djinn-de-foudre'];
  assert.equal(planifierVictoireCarteIA(d, 'sorcier', [{ carteId: 'djinn-de-foudre', score: 10 }], rpgProfilIA()), undefined);
  assert.equal(choisirCarteIA(d, 'sorcier'), null);
});
