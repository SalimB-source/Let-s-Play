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
  r.entite.malInvocation = false;
  return r.entite;
}

test('Duel : colonne à portée et cases adjacentes, y compris en diagonale, sans soi', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const arriere = ajouter(d, 'joueur', 'chien-du-guet', 4);
  const devant = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const diagonale = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  const loin = ajouter(d, 'sorcier', 'chien-du-guet', 4);
  d.lignes = true; d.tour = 'joueur';
  const cibles = () => rpgCiblesActivationLegales(d, 'joueur', source.id);
  assert.deepEqual(new Set(cibles()), new Set([arriere.id, devant.id, diagonale.id]));
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, loin.id).raison, 'cible');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, source.id).raison, 'cible');
  assert.notEqual(source.activationUtiliseeMatch, true);
  source.distance = true;
  assert.deepEqual(new Set(cibles()), new Set([arriere.id, devant.id, diagonale.id, loin.id]));
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, loin.id).ok);
});

test('Duel historique : la colonne utilise la case ou la position visible', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 1);
  const a = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const b = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [a.id, b.id]);
  delete source.emplacement; delete a.emplacement; delete b.emplacement;
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [a.id, b.id]);
});

test('Conquête : cases physiques alignées, pas simplement la même voie', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, slot) => {
    d.tour = side; d[side].main = [id]; d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = [];
    const r = rpgMobaJouerCreature(d, side, id, 'left', slot);
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; return r.entite;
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
  assert.match(texteActivation(cardById('vampire-des-braises')), /case adjacente, y compris en diagonale/);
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
    source.carteId = id; source.malInvocation = false; cible.pv = cible.pvMax = cible.def = 10;
    d.tour = 'joueur';
    assert.ok(rpgMobaChoixActivation(d, 'joueur', source.id).some(x => x.cibleId === cible.id), id);
    const r = rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: cible.id });
    assert.equal(r.ok, true, `${id}: ${r.raison}`);
    assert.ok(cible.pv < 10, id);
    if (id === 'garde-du-trone-givre') assert.ok(cible.gelToursRestants > 0, id);
  }
});

test('PvP : une cible diagonale est acceptée par l’arbitre', async () => {
  const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
  const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false; d.numeroTour = 10;
  d.mulliganFait = { joueur: true, sorcier: true };
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const cible = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  d.lignes = true; d.tour = 'joueur';
  d.sorcier.main = [];
  const r = rpgPvpAppliquer(d, 'joueur', { type: 'activer', capacite: true, entiteId: source.id, cibleId: cible.id });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(source.activationUtiliseeMatch, true);
});

test('Boualem : redirection possible en diagonale, y compris dans la vue PvP inversée', async () => {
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
  assert.deepEqual(new Set(rpgCiblesContresortBoualem(d)), new Set([derriere.id, horsColonne.id]));
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(new Set(rpgCiblesContresortBoualem(vue)), new Set([derriere.id, horsColonne.id]));
  assert.equal(rpgResoudreContresortBoualem(d, 'sorcier', horsColonne.id).ok, true);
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
  assert.deepEqual(new Set(rpgCiblesContresortBoualem(d)), new Set([arriere.id, 'reponse']));
  assert.deepEqual(new Set(rpgCiblesContresortBoualem(rpgPvpVue(d, 'sorcier'))), new Set([arriere.id, 'reponse']));
});

test('géométrie classique : huit voisins, colonne à portée, pas de diagonale éloignée', async () => {
  const { cibleDegatsActivationAccessible: accessible } = await import('../src/games/rpgCiblageActivation.js');
  const d = { lignes: true, joueur: { creatures: [] }, sorcier: { creatures: [] } };
  const source = { id: 'source', emplacement: 1 };
  const cible = (emplacement, campPose) => ({ id: `cible-${emplacement}-${campPose ?? ''}`, emplacement, campPose });
  for (const [camp, position] of [['joueur', 0], ['joueur', 2], ['joueur', 4], ['joueur', 5], ['joueur', 6], ['sorcier', 0], ['sorcier', 1], ['sorcier', 2]]) {
    assert.equal(accessible(d, 'joueur', source, camp, cible(position)), true, `${camp}:${position}`);
  }
  for (const [camp, position] of [['joueur', 3], ['joueur', 7], ['sorcier', 3], ['sorcier', 4], ['sorcier', 5], ['sorcier', 6]]) {
    assert.equal(accessible(d, 'joueur', source, camp, cible(position)), false, `${camp}:${position}`);
  }
  source.distance = true;
  assert.equal(accessible(d, 'joueur', source, 'sorcier', cible(5)), true, 'deux rangées dans la colonne');
  assert.equal(accessible(d, 'joueur', source, 'sorcier', cible(4)), false, 'pas toute la colonne voisine');
  assert.equal(accessible(d, 'joueur', source, 'joueur', source), false, 'ne se cible pas soi-même');
  assert.equal(accessible(d, 'joueur', source, 'sorcier', cible(0, 'joueur')), true, 'camp occupé après mouvement');
  const bord = { id: 'bord', emplacement: 3 };
  assert.equal(accessible(d, 'joueur', bord, 'joueur', cible(4)), false, 'pas de raccord entre les bords de rangées');
});

test('la présentation Conquête conserve la restriction propre aux voies', async () => {
  const { rpgMobaCartePourApercu } = await import('../src/games/rpgMobaPresentation.js');
  const carte = cardById('vampire-des-braises');
  assert.match(texteActivation(carte), /case adjacente, y compris en diagonale/);
  assert.match(texteActivation(rpgMobaCartePourApercu(carte)), /en face, dans la même colonne physique/);
  assert.doesNotMatch(texteActivation(rpgMobaCartePourApercu(carte)), /diagonale/);
});

for (const cote of ['joueur', 'sorcier']) {
  test(`PvP : ${cote} active sur une créature alliée adjacente`, async () => {
    const { rpgPvpAppliquer } = await import('../src/games/rpgPvp.js');
    const d = rpgNouveauDuel({ pvp: true }); d.premierTour = false; d.numeroTour = 10;
    d.mulliganFait = { joueur: true, sorcier: true };
    const source = ajouter(d, cote, 'vampire-des-braises', 1);
    const cible = ajouter(d, cote, 'chien-du-guet', 2);
    cible.pv = cible.pvMax = 10;
    d.lignes = true; d.tour = cote; d.joueur.main = []; d.sorcier.main = [];
    assert.ok(rpgCiblesActivationLegales(d, cote, source.id).includes(cible.id));
    const r = rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: cible.id });
    assert.equal(r.ok, true, JSON.stringify(r));
    assert.ok(cible.pv < 10);
  });
}

test('IA classique : une cible diagonale légale peut être choisie', async () => {
  const { choisirActivationIA } = await import('../src/games/rpgAI.js');
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'sorcier', 'vampire-des-braises', 1);
  const cible = ajouter(d, 'joueur', 'chien-du-guet', 0);
  cible.pv = 1; cible.atk = 6;
  d.tour = 'sorcier'; d.lignes = true;
  const choix = choisirActivationIA(d, 'sorcier');
  assert.equal(choix?.entiteId, source.id);
  assert.equal(choix?.cibleId, cible.id);
});

test('les effets d’arrivée à cible unique gardent leur portée diagonale', () => {
  const d = rpgNouveauDuel({ lignes: true }); d.numeroTour = 10; d.premierTour = false;
  const cible = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  cible.pv = cible.pvMax = 10;
  d.tour = 'joueur'; d.joueur.main = ['tour-de-braise'];
  const r = rpgJouerCreature(d, 'joueur', 'tour-de-braise', cible.id, { emplacement: 0 });
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(cible.pv, 9);
});
