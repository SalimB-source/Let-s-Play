import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgPeutAttaquer, rpgPeutActiverCapacite, rpgActiverCapacite, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgFinDeTour, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaDeclarerAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie(mode, cote = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: mode === 'pvp', lignes: mode !== 'moba', rng: () => .99 };
  const d = mode === 'moba' ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: [] });
  return d;
}
function poser(d, cote, id) {
  d[cote].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function passer(d) {
  d.joueur.main = []; d.sorcier.main = [];
  const avant = d.tour;
  rpgFinDeTour(d);
  assert.notEqual(d.tour, avant);
}

for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : attaque possible, activation seulement au prochain tour`, () => {
    const d = partie(mode, cote);
    let source = poser(d, cote, 'scalde-des-runes');
    assert.equal(source.malInvocation, true);
    assert.equal(d[cote].main.includes('chien-du-guet'), true, 'l’effet d’arrivée se résout normalement');
    assert.equal(rpgPeutAttaquer(source), true);
    const simulation = JSON.parse(JSON.stringify(d));
    const attaque = mode === 'moba' ? rpgMobaDeclarerAttaqueIndividuelle(simulation, cote, source.id, null, 'left')
      : mode === 'pvp' ? rpgPvpAppliquer(simulation, cote, { type: 'attaquer', declarer: true, attaquants: [source.id], cibleId: null })
        : rpgDeclarerAttaqueIndividuelleClassique(simulation, cote, source.id, null);
    assert.ok(attaque.ok, JSON.stringify(attaque));
    source.rapidite = true; source.rapiditeAccordee = true;
    assert.equal(rpgPeutActiverCapacite(d, cote, source.id), false, 'Rapidité ne lève pas l’interdiction');
    const avant = JSON.stringify(d);
    const refus = mode === 'moba' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: null, voieSoin: 'left' })
      : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: null })
        : rpgActiverCapacite(d, cote, source.id, null);
    assert.equal(refus.ok, false);
    assert.equal(JSON.stringify(d), avant, 'refus sans dépense ni mutation');
    // Le refus PvP restaure l'état depuis sa copie sérialisée.
    source = d[cote].creatures.find(e => e.id === source.id);
    if (mode === 'moba') assert.deepEqual(rpgMobaChoixActivation(d, cote, source.id), []);
    passer(d);
    assert.equal(source.malInvocation, true, 'le tour adverse ne réinitialise pas la créature');
    passer(d);
    assert.equal(source.malInvocation, false);
    assert.equal(rpgPeutActiverCapacite(d, cote, source.id), true);
    const result = mode === 'moba' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: null, voieSoin: 'left' })
      : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId: null })
        : rpgActiverCapacite(d, cote, source.id, null);
    assert.ok(result.ok, JSON.stringify(result));
    assert.equal(source.activationUtiliseeMatch, true);
  });
}

test('une créature arrivée pendant le tour adverse devient disponible au début du tour de son camp', () => {
  const d = partie('classique', 'joueur');
  const source = poser(d, 'joueur', 'scalde-des-runes');
  d.tour = 'sorcier';
  passer(d);
  assert.equal(d.tour, 'joueur');
  assert.equal(source.malInvocation, false);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
});

test('une réponse activée attend également le prochain tour, sans empêcher les effets automatiques', () => {
  const d = partie('classique');
  const garde = poser(d, 'joueur', 'garde-du-voile');
  d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
  d.annonce = { cote: 'sorcier', carteId: 'chien-du-guet', cibleId: null }; d.fenetreReponse = true;
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur'), []);
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', garde.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
  garde.malInvocation = false;
  garde.contrePrepare = true; // préparée lors d'un tour précédent
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur').map(e => e.id), [garde.id]);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', garde.id).ok, true);
});

test('une ancienne sauvegarde sans marqueur reste activable', () => {
  const d = partie('classique'); const source = poser(d, 'joueur', 'scalde-des-runes');
  delete source.malInvocation;
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
});

for (const mode of ['classique', 'moba']) test(`${mode} : une réanimation constitue une nouvelle présence`, () => {
  const d = partie(mode);
  d.joueur.cimetiere = ['scalde-des-runes'];
  poser(d, 'joueur', 'passeur-au-masque-de-chacal');
  if (d.renfortChoixEnAttente || d.mobaRechercheEnAttente) assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', 0).ok);
  const source = d.joueur.creatures.find(e => e.carteId === 'scalde-des-runes');
  assert.ok(source); assert.equal(source.malInvocation, true);
  assert.equal(rpgPeutAttaquer(source), true);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), false);
});

test('les piles tactiles séparent les éclairs disponibles, en attente et déjà utilisés', async () => {
  const { groupEntitesParCarte } = await import('../src/games/rpgCardStacks.js');
  const source = { carteId: 'scalde-des-runes', ready: true };
  const cartes = [
    { ...source, id: 'pret', malInvocation: false },
    { ...source, id: 'nouveau', malInvocation: true },
    { ...source, id: 'nouveau-rapide', malInvocation: true, rapidite: true },
    { ...source, id: 'depense', activationUtiliseeMatch: true },
  ];
  assert.deepEqual(groupEntitesParCarte(cartes).map(p => p.entites.map(e => e.id)),
    [['pret'], ['nouveau', 'nouveau-rapide'], ['depense']]);
});
