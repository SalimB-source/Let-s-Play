import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgDemarrerManaEssai, rpgEnvoyerCreatureCimetiere, rpgFinDeTour, rpgJouerCreature, rpgNouveauDuel, rpgPiocher, rpgRefusRenouvelerEtal, rpgRenouvelerEtal, rpgRenouvelerEtalIA } from '../src/games/rpgDuel.js';
import { RPG_ETAL_TAILLE, rpgTailleEtal } from '../src/games/rpgEtal.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { RPG_TUTORIELS, paquetDeLaLecon, preparerDuelTutoriel } from '../src/games/rpgTutorial.js';
import { etatInitial } from '../src/server/sablierArbitre.js';

const DECK = Array.from({ length: 20 }, (_, i) => ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres', 'gardienne-des-portes-de-sable', 'convoi-des-dunes'][i % 5]);
const partie = (options = {}) => {
  const duel = rpgNouveauDuel({ joueurDeck: DECK, sorcierDeck: DECK, modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, rng: () => .5, ...options });
  duel.mulliganFait = { joueur: true, sorcier: true };
  rpgDemarrerManaEssai(duel);
  return duel;
};
const passer = (duel) => { const tour = duel.tour; for (let i = 0; i < 4 && duel.tour === tour; i += 1) rpgFinDeTour(duel); };

test('l’étal présente quatre cartes de son propre paquet ; sans le drapeau, la main de départ ne change pas', () => {
  const duel = partie();
  assert.equal(duel.joueur.main.length, RPG_ETAL_TAILLE);
  assert.equal(duel.sorcier.main.length, RPG_ETAL_TAILLE);
  assert.equal(duel.joueur.deck.length, 16);
  assert.equal(partie({ etal: false }).joueur.main.length, 3);
});

test('aucune carte ni fatigue au début du tour : les places vides le restent', () => {
  const duel = partie();
  duel.joueur.main = duel.joueur.main.slice(0, 1);
  const gardees = [...duel.joueur.main];
  const { pv } = duel.joueur;
  for (let i = 0; i < 6; i += 1) passer(duel);
  assert.equal(duel.tour, 'joueur');
  assert.deepEqual(duel.joueur.main, gardees);
  assert.equal(duel.joueur.deck.length, 16);
  duel.joueur.deck = [];
  passer(duel); passer(duel);
  assert.equal(duel.joueur.pv, pv);
});

test('renouveler ramène l’étal à quatre cartes, même vide ou avec une seule carte gardée', () => {
  for (const [main, reserve] of [[[], null], [['chien-du-guet'], 0], [['chien-du-guet', 'tislit-des-aures'], 1]]) {
    const duel = partie();
    duel.joueur.or = 1;
    duel.joueur.main = [...main];
    assert.equal(rpgRenouvelerEtal(duel, 'joueur', reserve).ok, true);
    assert.equal(duel.joueur.main.length, 4);
    if (reserve != null) assert.equal(duel.joueur.main[0], main[reserve]);
    assert.equal(duel.joueur.or, 0);
  }
});

test('un étal agrandi par une pioche garde sa taille au renouvellement', () => {
  const duel = partie();
  duel.joueur.or = 1;
  rpgPiocher(duel, 'joueur');
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
  assert.equal(duel.joueur.main.length, 5);
});

test('une créature ne se sacrifie plus contre de l’or', () => {
  const duel = partie();
  duel.joueur.or = 9;
  duel.joueur.main = ['chien-du-guet'];
  assert.equal(rpgJouerCreature(duel, 'joueur', 'chien-du-guet').ok, true);
  passer(duel); passer(duel);
  const { or } = duel.joueur;
  const [creature] = duel.joueur.creatures;
  assert.equal(rpgEnvoyerCreatureCimetiere(duel, 'joueur', creature.id).raison, 'creature-non-sacrifiable');
  assert.equal(duel.joueur.or, or);
  assert.equal(duel.joueur.creatures.length, 1);
});

test('renouveler coûte 1 pièce, garde la carte réservée et range les autres sous le paquet', () => {
  const duel = partie();
  duel.joueur.or = 3;
  duel.joueur.main = ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres', 'convoi-des-dunes'];
  const dessus = duel.joueur.deck.slice(-3).reverse();
  assert.deepEqual(rpgRenouvelerEtal(duel, 'joueur', 2), { ok: true, sortantes: 3 });
  assert.equal(duel.joueur.or, 2);
  assert.deepEqual(duel.joueur.main, ['fennec-des-decombres', ...dessus]);
  assert.deepEqual(duel.joueur.deck.slice(0, 3), ['tislit-des-aures', 'chien-du-guet', 'convoi-des-dunes']);
  assert.equal(duel.joueur.main.length + duel.joueur.deck.length, 20);
});

test('une seule fois par tour, et de nouveau au tour suivant', () => {
  const duel = partie();
  duel.joueur.or = 5;
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').raison, 'etal-renouvele');
  passer(duel);
  assert.equal(rpgRefusRenouvelerEtal(duel, 'joueur'), 'moment-invalide');
  passer(duel);
  assert.equal(rpgRefusRenouvelerEtal(duel, 'joueur'), null);
});

test('un renouvellement refusé ne change rien', () => {
  const refus = (preparer, raison, reserve = null) => {
    const duel = partie();
    duel.joueur.or = 3;
    preparer(duel);
    const avant = JSON.stringify(duel);
    assert.equal(rpgRenouvelerEtal(duel, 'joueur', reserve).raison, raison);
    assert.equal(JSON.stringify(duel), avant);
  };
  refus((d) => { d.joueur.or = 0; }, 'or');
  refus((d) => { d.joueur.deck = []; }, 'paquet-vide');
  refus((d) => { d.tour = 'sorcier'; }, 'moment-invalide');
  refus((d) => { delete d.etal; }, 'sans-etal');
  refus(() => {}, 'hors-main', 4);
});

test('le pacte d’un gardien de Tour agrandit son étal, sans dépasser six cartes', () => {
  const duel = partie({ sorcierAtouts: { main: 1 } });
  assert.equal(duel.sorcier.main.length, 5);
  assert.equal(rpgTailleEtal(duel, 'joueur'), 4);
  assert.equal(rpgTailleEtal({ sorcier: { atouts: { main: 9 } } }, 'sorcier'), 6);
});

test('l’IA renouvelle un étal dégarni, réserve sa carte, et garde sa dernière pièce si l’étal est plein', () => {
  const duel = partie();
  duel.tour = 'sorcier';
  duel.sorcier.or = 5;
  duel.sorcier.main = ['cavalier-amazigh-du-desert', 'cavalier-amazigh-du-desert'];
  assert.equal(rpgRenouvelerEtalIA(duel).ok, true);
  assert.equal(duel.sorcier.or, 4);
  assert.equal(duel.sorcier.main[0], 'cavalier-amazigh-du-desert', 'la carte bientôt abordable est réservée');
  const riche = partie();
  riche.tour = 'sorcier';
  riche.sorcier.or = 1;
  assert.equal(rpgRenouvelerEtalIA(riche).ok, false);
  riche.sorcier.main = [];
  assert.equal(rpgRenouvelerEtalIA(riche).ok, true);
  assert.equal(riche.sorcier.main.length, 4);
});

test('en ligne, l’arbitre donne un étal et applique le renouvellement sans montrer le paquet', () => {
  const etat = etatInitial(DECK, DECK, 7);
  assert.equal(etat.etal, true);
  assert.equal(etat.joueur.main.length, 4);
  etat.mulliganFait = { joueur: true, sorcier: true };
  rpgDemarrerManaEssai(etat);
  etat.joueur.or = 3;
  const vue = rpgPvpVue(etat, 'joueur');
  assert.equal(rpgRefusRenouvelerEtal(vue, 'joueur'), null, 'la vue suffit à activer le bouton');
  const reponse = rpgPvpAppliquer(etat, 'joueur', { type: 'renouveler-etal', reserve: 0 });
  assert.equal(reponse.ok, true, reponse.raison);
});

test('chaque leçon commence avec un étal plein', () => {
  for (const tutoriel of RPG_TUTORIELS) {
    const paquet = paquetDeLaLecon(tutoriel);
    const duel = preparerDuelTutoriel(partie({ joueurDeck: paquet, sorcierDeck: paquet }), tutoriel);
    assert.ok(duel.joueur.main.length >= 4, tutoriel.id);
    for (const id of [...(tutoriel.openingHand ?? []), ...(tutoriel.playerDraws ?? [])].slice(0, 4)) assert.ok(duel.joueur.main.includes(id), `${tutoriel.id} : ${id}`);
  }
});

test('l’interface branche l’étal : prix, réserve, envoi en ligne et adversaire', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /<RpgEtalPrix carte=\{carte\}/);
  assert.match(page, /type: 'renouveler-etal', reserve/);
  assert.match(page, /rpgRenouvelerEtalIA\(duel, 'sorcier'\)/);
  assert.match(page, /etalVisible && \(!tutorielActif \|\| tutorielCourant\?\.economie\) && <RpgEtalRenouveler/, 'dans les leçons, seule celle du shop montre le bouton');
});
