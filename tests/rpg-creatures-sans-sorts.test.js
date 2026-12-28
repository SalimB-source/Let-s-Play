import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, RPG_MAGIE_CARDS, cardById, carteAdmissibleRechercheDeck } from '../src/games/rpgCards.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { texteSurCarte } from '../src/games/rpgTexteCarte.js';
import { effetsDetailles, definitionPastille } from '../src/games/effetIcons.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { choisirSourceContreIA } from '../src/games/rpgAI.js';
import * as moteur from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';

const obsoletes = /\bsorts?\b|\bmagies?\b|\bsorcelleries?\b/iu;
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';

function partie(conquete = false) {
  const d = (conquete ? moba.rpgMobaNouveauDuel : moteur.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['eau', 'sable'], sorcierCouleurs: ['eau', 'sable'], rng: () => .5 });
  Object.assign(d, { phase: 'principale', tour: 'joueur', premierTour: false, numeroTour: 10,
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { main: [], deck: [], or: 100, manaChoixEnAttente: false });
  return d;
}

function poser(d, cote, carteId, slot = 0) {
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? moba.rpgMobaJouerCreature(d, cote, carteId, 'left', slot) : moteur.rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  return r.entite;
}

// Ne pas compter « contresort » ni le verbe « sortir » comme une carte de sort.
test('les créatures du catalogue et leurs aides ne décrivent plus de cartes de sort', () => {
  assert.equal(RPG_MAGIE_CARDS.length, 0, 'les sorts restent retirés du vivier');
  for (const carte of RPG_DUEL_CARDS.filter(c => ['creature', 'hero'].includes(c.kind))) {
    const lecture = effetsDetailles(carte);
    const textes = [carte.text, texteActivation(carte), texteActivationCourte(carte), JSON.stringify(texteSurCarte(carte)),
      lecture.texte, ...lecture.pastilles.flatMap(p => [p.description, definitionPastille(p)]), ...rpgMobaNotesCarte(carte)];
    for (const texte of textes) assert.doesNotMatch(texte ?? '', obsoletes, `${carte.id} : ${texte}`);
  }
});

test('les deux adaptations préservent coûts, statistiques et mots-clés', () => {
  const ombre = cardById('ombre-des-hauts-fonds'), tiziri = cardById('tiziri-du-djurdjura');
  assert.deepEqual([ombre.cost, ombre.atk, ombre.def, ombre.infiltration], [3, 2, 3, true]);
  assert.deepEqual([tiziri.cost, tiziri.atk, tiziri.def, tiziri.distance], [2, 2, 1, true]);
  assert.equal(ombre.activation.effet.cible, 'activation');
  assert.deepEqual(tiziri.arrivee, { type: 'recherche-deck-categories', effetCreature: true, coutMax: 3 });
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${conquete ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : l’Ombre annule une vraie activation sans détruire sa source`, () => {
    const d = partie(conquete), ombre = poser(d, cote, 'ombre-des-hauts-fonds');
    const adv = autre(cote), source = poser(d, adv, 'guetteur-du-beffroi');
    d[adv].deck = ['chien-du-guet'];
    const r = conquete ? moba.rpgMobaActiverCapacite(d, adv, source.id, { cibleId: null })
      : moteur.rpgActiverCapacite(d, adv, source.id, null, { attendreReponse: true });
    assert.ok(r.effetEnAttente, JSON.stringify(r));
    assert.equal(choisirSourceContreIA(d, cote)?.id, ombre.id);
    const reponse = conquete ? moba.rpgMobaActiverEffetReponse(d, cote, ombre.id) : moteur.rpgActiverEffetReponse(d, cote, ombre.id);
    assert.ok(reponse.ok, JSON.stringify(reponse));
    assert.equal(d.effetCreatureEnAttente, null);
    assert.deepEqual(d[adv].main, [], 'pas de pioche après le contre');
    assert.deepEqual(d[adv].deck, ['chien-du-guet']);
    assert.ok(d[adv].creatures.includes(source));
    assert.equal(ombre.infiltration, false);
    assert.equal(ombre.activationRechargeToursRestants, 3);
    if (conquete) assert.ok(moba.rpgMobaPlacementCoherent(d));
  });

  for (const type of ['arrivee', 'destruction', 'carte', 'allie', 'recharge', 'etourdi']) test(`${mode} : l’Ombre refuse ${type} sans mutation`, () => {
    const d = partie(conquete), ombre = poser(d, cote, 'ombre-des-hauts-fonds');
    const adv = autre(cote);
    const annonce = { cote: type === 'allie' ? cote : adv, carteId: 'guetteur-du-beffroi', entiteId: 'source',
      type: ['arrivee', 'destruction'].includes(type) ? type : 'activation' };
    d.tour = adv; d.fenetreReponse = true;
    if (type === 'carte') d.annonce = { cote: adv, carteId: 'chien-du-guet' };
    else d.effetCreatureEnAttente = annonce;
    if (type === 'recharge') ombre.activationRechargeToursRestants = 2;
    if (type === 'etourdi') ombre.etourdissementToursRestants = 1;
    const avant = JSON.stringify(d);
    assert.deepEqual(moteur.rpgEffetsReponseDisponibles(d, cote), []);
    assert.equal(moteur.rpgActiverEffetReponse(d, cote, ombre.id).ok, false);
    assert.equal(JSON.stringify(d), avant);
  });

  test(`${mode} : Tiziri propose uniquement les créatures avec effet de coût 3 ou moins`, () => {
    const d = partie(conquete);
    const deck = ['chien-du-guet', 'guetteur-du-beffroi', 'ifrit-des-ergs', 'porteuse-de-cruches', 'trait-de-braise', 'lance-de-givre'];
    d[cote].deck = [...deck];
    poser(d, cote, 'tiziri-du-djurdjura');
    const choix = conquete ? moba.rpgMobaCandidatsRecherche(d, cote)
      : moteur.rpgCartesRenfortChoisi(d, cote).filter(c => c.admissible).map(c => c.id);
    assert.deepEqual(new Set(choix), new Set(['guetteur-du-beffroi', 'porteuse-de-cruches']));
    const or = d[cote].or;
    const invalide = conquete ? moba.rpgMobaResoudreRecherche(d, cote, 'ifrit-des-ergs') : moteur.rpgResoudreRenfortChoisi(d, cote, 2);
    assert.equal(invalide.ok, false);
    const r = conquete ? moba.rpgMobaResoudreRecherche(d, cote, 'guetteur-du-beffroi') : moteur.rpgResoudreRenfortChoisi(d, cote, 1);
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual(d[cote].main, ['guetteur-du-beffroi']);
    assert.deepEqual(d[cote].deck, deck.filter(id => id !== 'guetteur-du-beffroi'));
    assert.equal(d[cote].or, or, 'chercher ne paie ni ne rembourse une invocation');
    assert.equal(d[cote].creatures.length, 1, 'la carte va en main, pas sur la table');
    assert.ok(!d.renfortChoixEnAttente && !d.mobaRechercheEnAttente);
    if (conquete) assert.ok(moba.rpgMobaPlacementCoherent(d));
  });
}

test('les sorts archivés restent connus, mais exclus des recherches de Tiziri', () => {
  const effet = cardById('tiziri-du-djurdjura').arrivee;
  for (const id of ['trait-de-braise', 'verglas', 'rapport-du-greffier']) {
    assert.ok(cardById(id), id);
    assert.equal(carteAdmissibleRechercheDeck(id, effet), false, id);
  }
});
