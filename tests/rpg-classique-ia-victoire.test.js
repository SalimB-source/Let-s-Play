import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgBlesserCreature, rpgFinDeTour, rpgJouerArme, rpgJouerCreature, rpgNoterCompteurEntites, rpgReglerHasard, rpgVainqueur } from '../src/games/rpgDuel.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';

function partie(defenseur = 'ashigaru-des-braises') {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = [defenseur];
  const ennemi = rpgJouerCreature(duel, 'joueur', defenseur).entite;
  assert.ok(ennemi);
  rpgFinDeTour(duel);
  duel.sorcier.main = ['chasseuse-de-braise'];
  const forte = rpgJouerCreature(duel, 'sorcier', 'chasseuse-de-braise').entite;
  assert.ok(forte);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.sorcier.main = ['ashigaru-des-braises'];
  const faible = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises').entite;
  assert.ok(faible);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  return { duel, ennemi, forte, faible };
}

function resoudreChoix(duel, choix) {
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
}

test('classique : deux attaques directes gagnent plutôt que détruire une créature non prioritaire', () => {
  const { duel, ennemi, forte, faible } = partie();
  duel.joueur.pv = 3;
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  const avant = JSON.stringify(duel);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(choix?.cibleId, null);
  assert.ok([forte.id, faible.id].includes(choix.attaquantId));
  assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
  resoudreChoix(duel, choix);
  assert.ok(duel.joueur.creatures.includes(ennemi));
  const suivant = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(suivant?.cibleId, null);
  assert.notEqual(suivant.attaquantId, choix.attaquantId);
  resoudreChoix(duel, suivant);
  assert.equal(rpgVainqueur(duel), 'sorcier');
});

test('classique : un Défenseur interdit la séquence de frappes directes', () => {
  const { duel, ennemi } = partie('gardienne-des-portes-de-sable');
  duel.joueur.pv = 3;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(choix?.cibleId, ennemi.id);
  resoudreChoix(duel, choix);
  assert.equal(duel.joueur.pv, 3);
});

test('classique : trois attaques séparées peuvent conclure la partie', () => {
  const { duel, faible } = partie();
  duel.sorcier.main = ['ashigaru-des-braises'];
  const troisieme = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises').entite;
  assert.ok(troisieme && troisieme.id !== faible.id);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.joueur.pv = 4;
  const deja = new Set();
  for (let i = 0; i < 3; i++) {
    const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
    assert.equal(choix?.cibleId, null);
    assert.ok(!deja.has(choix.attaquantId)); deja.add(choix.attaquantId);
    resoudreChoix(duel, choix);
  }
  assert.equal(rpgVainqueur(duel), 'sorcier');
});

test('classique : le bouclier est pris en compte quand les deux attaques suffisent malgré lui', () => {
  const { duel, forte } = partie();
  duel.sorcier.main = ['lance-de-givre'];
  assert.ok(rpgJouerArme(duel, 'sorcier', 'lance-de-givre', forte.id).ok);
  assert.equal(forte.atk, 3);
  duel.joueur.pv = 3; duel.joueur.bouclier = 1;
  const premier = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(premier?.cibleId, null);
  resoudreChoix(duel, premier);
  const second = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(second?.cibleId, null);
  resoudreChoix(duel, second);
  assert.equal(rpgVainqueur(duel), 'sorcier');
});

test('classique : une créature qui ne peut pas encore attaquer ne crée pas de faux létal', () => {
  const { duel, ennemi } = partie();
  duel.sorcier.main = ['ashigaru-des-braises'];
  const malade = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises').entite;
  assert.ok(malade && malade.malInvocation);
  // L'autre Ashigaru a déjà attaqué : seule la Chasseuse est prête.
  const ancien = duel.sorcier.creatures.find((e) => e.carteId === 'ashigaru-des-braises' && e.id !== malade.id);
  ancien.attaquee = true;
  duel.joueur.pv = 3;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.equal(choix?.cibleId, ennemi.id);
});

test('classique : une attaque imposée conserve son choix de cible après interruption', () => {
  const { duel, ennemi, forte } = partie();
  duel.joueur.pv = 3;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', forte.id);
  assert.equal(choix?.attaquantId, forte.id);
  assert.equal(choix?.cibleId, ennemi.id);
});

function partieTribut(cote = 'sorcier') {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  const adv = cote === 'sorcier' ? 'joueur' : 'sorcier';
  if (cote === 'sorcier') {
    duel.joueur.main = ['porteuse-de-cruches'];
    assert.ok(rpgJouerCreature(duel, 'joueur', 'porteuse-de-cruches').ok);
    rpgFinDeTour(duel);
  }
  duel[cote].main = ['chacal-du-seuil'];
  const allie = rpgJouerCreature(duel, cote, 'chacal-du-seuil').entite;
  assert.ok(allie);
  if (cote === 'joueur') {
    rpgFinDeTour(duel);
    duel.sorcier.main = ['porteuse-de-cruches'];
    assert.ok(rpgJouerCreature(duel, 'sorcier', 'porteuse-de-cruches').ok);
    rpgFinDeTour(duel);
  }
  const ennemi = duel[adv].creatures[0];
  assert.ok(rpgBlesserCreature(duel, adv, ennemi.id, 1).ok);
  return { duel, allie, ennemi, adv };
}

for (const cote of ['joueur', 'sorcier']) test(`classique ${cote} : une attaque gagnante avec Tribut prime sur un échange`, () => {
  const { duel, allie, ennemi, adv } = partieTribut(cote);
  duel[adv].pv = 3;
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  const uid = rpgNoterCompteurEntites(duel); const avant = JSON.stringify(duel);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel, cote);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: null });
  assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
  assert.equal(rpgNoterCompteurEntites(duel), uid);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, cote, choix.attaquantId, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, cote).ok);
  assert.equal(rpgVainqueur(duel), cote);
  assert.ok(duel[adv].creatures.includes(ennemi));
});

test('classique : un bouclier absorbe les dégâts et peut empêcher le Tribut gagnant', () => {
  const { duel, allie, adv } = partieTribut();
  duel[adv].pv = 3; duel[adv].bouclier = 2;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: null }, 'la frappe directe reste utile sans conclure');
  resoudreChoix(duel, choix);
  assert.equal(rpgVainqueur(duel), null);
  assert.ok(duel[adv].pv > 0);
});

test('classique : une reprise imposée peut choisir la frappe gagnante avec Tribut', () => {
  const { duel, allie, adv } = partieTribut();
  duel[adv].pv = 3;
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', allie.id), { attaquantId: allie.id, cibleId: null });
});

test('classique : Tribut peut conclure même après absorption partielle du bouclier', () => {
  const { duel, allie, adv } = partieTribut();
  duel[adv].pv = 2; duel[adv].bouclier = 1;
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: allie.id, cibleId: null });
  resoudreChoix(duel, choix);
  assert.equal(rpgVainqueur(duel), 'sorcier');
});

test('classique : une reprise imposée ne choisit pas un autre attaquant gagnant', () => {
  const { duel, allie, adv } = partieTribut();
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.sorcier.main = ['ashigaru-des-braises'];
  const impose = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises').entite;
  assert.ok(impose); rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel[adv].pv = 3;
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), { attaquantId: allie.id, cibleId: null });
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', impose.id);
  assert.equal(choix?.attaquantId, impose.id);
});
