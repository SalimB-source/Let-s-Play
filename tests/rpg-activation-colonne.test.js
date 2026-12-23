import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, magieById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgCiblesActivationLegales, rpgActiverCapacite, rpgActivationCibleUnique, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { cibleEffetCreatureAccessible } from '../src/games/rpgCiblageActivation.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('momie-de-lin', 'vipere-de-verre', 'geant-des-banquises', 'leviathan');

function ajouter(d, cote, id, emplacement) {
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main.push(id);
  d[cote].or = 100;
  d[cote].mana = { braise: 20, eau: 20, sable: 20, neige: 20, tenebres: 20 };
  const r = rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.emplacement = emplacement;
  r.entite.malInvocation = false;
  return r.entite;
}

test('Duel : une cible unique adverse est accessible sans limite de position', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 0);
  const arriereAllie = ajouter(d, 'joueur', 'chien-du-guet', 7);
  const devant = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const diagonale = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  const loin = ajouter(d, 'sorcier', 'chien-du-guet', 7);
  d.lignes = true; d.tour = 'joueur';
  const cibles = rpgCiblesActivationLegales(d, 'joueur', source.id);
  assert.deepEqual(new Set(cibles), new Set([devant.id, diagonale.id, loin.id]));
  assert.ok(!cibles.includes(arriereAllie.id), 'une alliée éloignée garde la géométrie classique');
  assert.ok(!cibles.includes(source.id));
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, loin.id).ok);
});

test('Duel historique : une cible distante reste légale avec ou sans emplacement explicite', () => {
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'joueur', 'vampire-des-braises', 1);
  const a = ajouter(d, 'sorcier', 'chien-du-guet', 0);
  const b = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  const loin = ajouter(d, 'sorcier', 'chien-du-guet', 7);
  d.tour = 'joueur';
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [a.id, b.id, loin.id]);
  delete source.emplacement; delete a.emplacement; delete b.emplacement; delete loin.emplacement;
  assert.deepEqual(rpgCiblesActivationLegales(d, 'joueur', source.id), [a.id, b.id, loin.id]);
});

test('Conquête : une activation ciblée peut viser toutes les colonnes et voies', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, lane, slot) => {
    d.tour = side; d[side].main = [id]; d[side].or = 100;
    d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = [];
    const r = rpgMobaJouerCreature(d, side, id, lane, slot);
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; return r.entite;
  };
  const source = poser('joueur', 'vampire-des-braises', 'left', 0);
  const bonne = poser('sorcier', 'chien-du-guet', 'left', 0);
  const autre = poser('sorcier', 'chien-du-guet', 'left', 1);
  const loin = poser('sorcier', 'chien-du-guet', 'right', 0);
  d.tour = 'joueur';
  assert.deepEqual(new Set(rpgMobaChoixActivation(d, 'joueur', source.id).map(x => x.cibleId)), new Set([bonne.id, autre.id, loin.id]));
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: loin.id }).ok, true);
});

test('IA Conquête : une cible unique dans une autre voie reste sélectionnable', async () => {
  const { rpgMobaChoisirActivationIA } = await import('../src/games/rpgMobaAI.js');
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, lane) => {
    d.tour = side; d[side].main = [id]; d[side].or = 100;
    d.moba.creaturesJouees[side] = false;
    const r = rpgMobaJouerCreature(d, side, id, lane, 0);
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; r.entite.ready = true; return r.entite;
  };
  const source = poser('sorcier', 'vampire-des-braises', 'right');
  const cible = poser('joueur', 'chien-du-guet', 'left');
  cible.pv = 1; cible.atk = 6; d.tour = 'sorcier';
  const choix = rpgMobaChoisirActivationIA(d, 'sorcier');
  assert.equal(choix?.sourceId, source.id);
  assert.equal(choix?.choix.cibleId, cible.id);
});

test('Conquête : un combat à champion allié atteint une cible d’une autre voie sans omettre le champion', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, lane, slot) => {
    d.tour = side; d[side].main = [id]; d[side].or = 100;
    d.moba.creaturesJouees[side] = false;
    const r = rpgMobaJouerCreature(d, side, id, lane, slot);
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; return r.entite;
  };
  const source = poser('joueur', 'jarl-au-marteau-de-guerre', 'left', 0);
  const champion = poser('joueur', 'chien-du-guet', 'left', 1);
  const cible = poser('sorcier', 'chien-du-guet', 'right', 0);
  d.tour = 'joueur';
  const choix = rpgMobaChoixActivation(d, 'joueur', source.id);
  assert.ok(choix.some(c => c.championId === champion.id && c.cibleId === cible.id));
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: cible.id }).ok, false, 'le champion reste obligatoire');
  const resultat = rpgMobaActiverCapacite(d, 'joueur', source.id, { championId: champion.id, cibleId: cible.id });
  assert.equal(resultat.ok, true, JSON.stringify(resultat));
});

test('les cinq activations validées ont disparu sans supprimer les magies', () => {
  for (const [id, sort] of [['oni-de-la-fournaise', 'feux-de-kitsune'], ['la-devoreuse', 'effacement-des-faibles'], ['geant-des-banquises', 'hurlement-du-blizzard'], ['leviathan', 'courant-de-retour'], ['le-cavalier-du-ressac-gele', 'verglas']]) {
    assert.ok(cardById(id).arrivee, id);
    assert.equal(cardById(id).activation, undefined, id);
    assert.ok(magieById(sort), sort);
  }
});

test('catalogues : ni Rapidité ni icône promise, texte de ciblage explicite', () => {
  for (const id of ['oni-de-la-fournaise', 'la-devoreuse', 'geant-des-banquises', 'leviathan', 'le-cavalier-du-ressac-gele']) {
    const c = cardById(id);
    assert.ok(!c.rapidite && !c.donne?.rapidite, c.id);
    assert.doesNotMatch(c.text ?? '', /rapidité/i, c.id);
  }
  assert.equal(rpgActivationCibleUnique(cardById('vampire-des-braises').activation), true);
  assert.equal(rpgActivationCibleUnique(cardById('feriel').activation), false, 'le choix à une ou deux cibles garde ses règles');
  assert.equal(rpgActivationCibleUnique(cardById('jarl-au-marteau-de-guerre').activation), true, 'le défi reste une cible ennemie unique malgré le choix du champion');
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'degats', zoneAttaqueSource: true } }), false);
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'degats', zoneAttaque: true } }), false);
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'etourdissement', porteeMelee: true } }), false);
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'exil', colonneSource: true } }), false);
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', sortAssocie: 'tempete-de-sable', effet: { type: 'degats', cible: 'creature' } }), false);
  assert.equal(rpgActivationCibleUnique(cardById('cyclope-berger').activation), true, 'Distance reste obligatoire, sans rétablir la portée héritée');
  for (const id of ['sentinelle-des-sables', 'tercio-de-cuivre', 'sonneur-fele', 'loup-briseur-de-banquise', 'momie-de-lin', 'ounes-le-berger-des-ames']) {
    assert.equal(rpgActivationCibleUnique(cardById(id).activation), false, `${id} conserve sa restriction de portée imprimée`);
  }
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'degats', nombre: 2 } }), false);
  assert.equal(rpgActivationCibleUnique({ cible: 'creature-adverse', effet: { type: 'degats', degatsAdjacents: 1 } }), false);
  assert.match(texteActivation(cardById('vampire-des-braises')), /à une créature ciblée/);
  assert.doesNotMatch(texteActivation(cardById('vampire-des-braises')), /case adjacente|zone d’attaque|même colonne/);
});

test('Conquête : les dégâts ciblés ignorent la voie, mais gardent les conditions propres à la cible', () => {
  for (const id of ['vampire-des-braises', 'lionne-du-midi-ardent', 'cyclope-berger', 'garde-du-trone-givre']) {
    const deck = Array(30).fill('chien-du-guet');
    const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
    d.joueur.main = ['vampire-des-braises']; d.joueur.or = 100; d.sorcier.or = 100;
    const source = rpgMobaJouerCreature(d, 'joueur', 'vampire-des-braises', 'left', 0).entite;
    d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
    const cible = rpgMobaJouerCreature(d, 'sorcier', 'chien-du-guet', 'right', 0).entite;
    source.carteId = id; source.malInvocation = false; cible.pv = cible.pvMax = cible.def = 10;
    if (['cyclope-berger'].includes(id)) cible.distance = true;
    d.tour = 'joueur';
    assert.ok(rpgMobaChoixActivation(d, 'joueur', source.id).some(x => x.cibleId === cible.id), id);
    const r = rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: cible.id });
    assert.equal(r.ok, true, `${id}: ${r.raison}`);
    assert.ok(cible.pv < 10, id);
    if (id === 'garde-du-trone-givre') assert.ok(cible.gelToursRestants > 0, id);
  }
});

test('Conquête : choixDegats garde sa colonne pour une cible et sa voie partagée pour deux', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d); d.premierTour = false; d.numeroTour = 10;
  const poser = (side, id, lane, slot) => {
    d.tour = side; d[side].main = [id]; d[side].or = 100;
    d.moba.creaturesJouees[side] = false;
    const r = rpgMobaJouerCreature(d, side, id, lane, slot);
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; return r.entite;
  };
  const source = poser('joueur', 'feriel', 'left', 0);
  source.niveauEvolution = 3;
  const memeColonne = poser('sorcier', 'chien-du-guet', 'left', 0);
  const memeVoieAutreColonne = poser('sorcier', 'chien-du-guet', 'left', 1);
  const autreVoie = poser('sorcier', 'chien-du-guet', 'right', 0);
  d.tour = 'joueur';
  const choix = rpgMobaChoixActivation(d, 'joueur', source.id);
  assert.ok(choix.some(c => c.cibleId === memeColonne.id && !c.cibleSecondaireId));
  assert.ok(!choix.some(c => c.cibleId === memeVoieAutreColonne.id && !c.cibleSecondaireId), 'une cible unique reste limitée à la colonne physique');
  assert.ok(choix.some(c => c.cibleId === memeColonne.id && c.cibleSecondaireId === memeVoieAutreColonne.id), 'deux cibles peuvent occuper des colonnes différentes de la voie partagée');
  assert.ok(!choix.some(c => c.cibleId === memeColonne.id && c.cibleSecondaireId === autreVoie.id), 'la paire ne traverse pas vers une voie non partagée');
  const r = rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: memeColonne.id, cibleSecondaireId: memeVoieAutreColonne.id });
  assert.equal(r.ok, true, JSON.stringify(r));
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
  assert.doesNotMatch(texteActivation(carte), /case adjacente|zone d’attaque|même colonne/);
  assert.match(texteActivation(rpgMobaCartePourApercu(carte)), /créature ciblée/);
  assert.doesNotMatch(texteActivation(rpgMobaCartePourApercu(carte)), /en face|colonne physique|diagonale/);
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

test('IA classique : une cible distante légale peut être choisie', async () => {
  const { choisirActivationIA } = await import('../src/games/rpgAI.js');
  const d = rpgNouveauDuel(); d.premierTour = false; d.numeroTour = 10;
  const source = ajouter(d, 'sorcier', 'vampire-des-braises', 7);
  const cible = ajouter(d, 'joueur', 'chien-du-guet', 0);
  cible.pv = 1; cible.atk = 6;
  d.tour = 'sorcier'; d.lignes = true;
  const choix = choisirActivationIA(d, 'sorcier');
  assert.equal(choix?.entiteId, source.id);
  assert.equal(choix?.cibleId, cible.id);
});

test('les effets d’arrivée et de mort conservent leur propre géométrie', () => {
  const d = { lignes: true, joueur: { creatures: [] }, sorcier: { creatures: [] } };
  const source = { id: 'source', emplacement: 0 };
  const proche = { id: 'proche', emplacement: 1 };
  const loin = { id: 'loin', emplacement: 6 };
  assert.equal(cibleEffetCreatureAccessible(d, 'joueur', source, 'sorcier', proche), true);
  assert.equal(cibleEffetCreatureAccessible(d, 'joueur', source, 'sorcier', loin), false);
});

test('les effets d’arrivée à cible unique gardent leur portée diagonale', () => {
  const d = rpgNouveauDuel({ lignes: true }); d.numeroTour = 10; d.premierTour = false;
  const cible = ajouter(d, 'sorcier', 'chien-du-guet', 1);
  cible.pv = cible.pvMax = 10;
  d.tour = 'joueur'; d.joueur.or = 10; d.joueur.main = ['tour-de-braise'];
  const r = rpgJouerCreature(d, 'joueur', 'tour-de-braise', cible.id, { emplacement: 0 });
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(cible.pv, 9);
});
