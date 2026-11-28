import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, RPG_JETON_CARDS, cardById, magieById } from '../src/games/rpgCards.js';
import { RPG_ASCENSION_CARDS } from '../src/games/rpgAscensionCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';

function ajouter(d, cote, id, emplacement) {
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main.push(id);
  d[cote].mana = { braise: 20, eau: 20, sable: 20, neige: 20, tenebres: 20 };
  const r = rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.emplacement = emplacement;
  return r.entite;
}

test('Duel : même colonne, devant ou derrière et à portée, sans soi ni diagonale', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const arriere = ajouter(d, 'joueur', 'chien-du-guet', 4);
  const devant = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const diagonale = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  const loin = ajouter(d, 'sorcier', 'chien-du-guet', 4);
  d.lignes = true; d.tour = 'joueur';
  const cibles = () => rpgCiblesActivationLegales(d, 'joueur', source.id);
  assert.deepEqual(new Set(cibles()), new Set([arriere.id, devant.id]));
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, diagonale.id).raison, 'cible');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, source.id).raison, 'cible');
  assert.notEqual(source.activationUtiliseeMatch, true);
  source.distance = true;
  assert.deepEqual(new Set(cibles()), new Set([arriere.id, devant.id, loin.id]));
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, loin.id).ok);
});

test('Duel historique : la colonne utilise la case ou la position visible', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 1);
  const a = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const b = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [b.id]);
  delete source.emplacement; delete a.emplacement; delete b.emplacement;
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [a.id]);
});

test('Conquête : cases physiques alignées, pas simplement la même voie', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, slot) => {
    d.tour = side; d[side].main = [id]; d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = [];
    const r = rpgMobaJouerCreature(d, side, id, 'left', slot);
    assert.ok(r.ok, JSON.stringify(r)); return r.entite;
  };
  const source = poser('joueur', 'vampire-des-braises', 0);
  const bonne = poser('sorcier', 'chien-du-guet', 0);
  const autre = poser('sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', source.id), [{ cibleId: bonne.id }]);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: autre.id }).ok, false);
  assert.notEqual(source.activationUtiliseeMatch, true);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: bonne.id }).ok, true);
});

test('les cinq activations validées ont disparu sans supprimer les magies', () => {
  for (const [id, sort] of [['oni-de-la-fournaise', 'feux-de-kitsune'], ['la-devoreuse', 'effacement-des-faibles'], ['geant-des-banquises', 'hurlement-du-blizzard'], ['leviathan', 'courant-de-retour'], ['le-cavalier-du-ressac-gele', 'verglas']]) {
    assert.ok(cardById(id).arrivee, id);
    assert.equal(cardById(id).activation, undefined, id);
    assert.ok(magieById(sort), sort);
  }
});

test('catalogues : ni Rapidité ni icône promise, texte de ciblage explicite', () => {
  for (const c of [...RPG_DUEL_CARDS, ...RPG_JETON_CARDS, ...RPG_ASCENSION_CARDS]) {
    assert.ok(!c.rapidite && !c.donne?.rapidite, c.id);
    assert.doesNotMatch(c.text ?? '', /rapidité/i, c.id);
  }
  assert.match(texteActivation(cardById('vampire-des-braises')), /même colonne et à sa portée/);
});

test('Conquête : toutes les capacités de dégâts ciblés disponibles passent par le même filtre', () => {
  for (const id of ['vampire-des-braises', 'lionne-du-midi-ardent', 'berserk-des-trois-hivers', 'garde-du-trone-givre']) {
    const deck = Array(30).fill('chien-du-guet');
    const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
    d.joueur.main = ['vampire-des-braises'];
    const source = rpgMobaJouerCreature(d, 'joueur', 'vampire-des-braises', 'left', 0).entite;
    d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
    const cible = rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'left', 0).entite;
    source.carteId = id; cible.pv = cible.pvMax = cible.def = 10;
    d.tour = 'joueur';
    assert.ok(rpgMobaChoixActivation(d, 'joueur', source.id).some(x => x.cibleId === cible.id), id);
    const r = rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: cible.id });
    assert.equal(r.ok, true, `${id}: ${r.raison}`);
    assert.ok(cible.pv < 10, id);
    if (id === 'garde-du-trone-givre') assert.ok(cible.gelToursRestants > 0, id);
  }
});

test('PvP : une cible diagonale est refusée par l’arbitre sans engager la source', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false; d.numeroTour = 10;
  d.mulliganFait = { joueur: true, sorcier: true };
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const cible = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  d.lignes = true; d.tour = 'joueur';
  const avant = JSON.stringify(d);
  const r = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id, cibleId: cible.id });
  assert.equal(r.ok, false); assert.equal(r.raison, 'cible');
  assert.equal(JSON.stringify(d), avant);
});

test('Boualem : la redirection reste dans la colonne, y compris dans la vue PvP inversée', async () => {
  const { rpgCiblesContresortBoualem, rpgResoudreContresortBoualem } = await import('../src/games/rpgDuel.js');
  const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const derriere = ajouter(d, 'joueur', 'chien-du-guet', 4);
  const b = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  b.carteId = 'boualem'; b.boualemContresortDisponible = true;
  const horsColonne = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  d.lignes = true; d.tour = 'joueur'; d.sorcier.main = [];
  const resultat = rpgActiverCapacite(d, 'joueur', source.id, b.id);
  assert.ok(resultat.boualemEnAttente);
  assert.deepEqual(rpgCiblesContresortBoualem(d), [derriere.id]);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(rpgCiblesContresortBoualem(vue), [derriere.id]);
  assert.equal(rpgResoudreContresortBoualem(d, 'sorcier', horsColonne.id).raison, 'cible');
  assert.equal(rpgResoudreContresortBoualem(d, 'sorcier', derriere.id).ok, true);
});

test('Boualem conserve la portée de la source disparue pendant la réponse', async () => {
  const { rpgCiblesContresortBoualem, rpgResoudreEffetCreatureEnAttente } = await import('../src/games/rpgDuel.js');
  const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const arriere = ajouter(d, 'joueur', 'chien-du-guet', 4);
  const b = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  b.carteId = 'boualem'; b.boualemContresortDisponible = true;
  d.sorcier.creatures.push({ id: 'reponse', carteId: 'vipere-de-verre', pv: 3, ready: true, emplacement: 1 });
  d.lignes = true; d.tour = 'joueur';
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, b.id).effetEnAttente);
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== source.id);
  assert.ok(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').boualemEnAttente);
  assert.deepEqual(rpgCiblesContresortBoualem(d), [arriere.id]);
  assert.deepEqual(rpgCiblesContresortBoualem(rpgPvpVue(d, 'sorcier')), [arriere.id]);
});
