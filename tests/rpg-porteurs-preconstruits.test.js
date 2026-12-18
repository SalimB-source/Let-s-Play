import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { RPG_PORTEURS_EQUIPEMENTS } from '../src/games/rpgPorteursEquipements.js';
import { cardById, cardColors, rpgValiderDeck } from '../src/games/rpgCards.js';
import { rpgMobaValiderDeck, rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme,
  rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

for (const c of RPG_PORTEURS_EQUIPEMENTS) test(`${c.id} : disponible dans un départ et un préconstruit thématique`, () => {
  for (const listes of [RPG_DECKS_DEBUTANTS, RPG_DECKS_THEMATIQUES]) {
    assert.ok(listes.some(d => d.cardIds.includes(c.id)), c.id);
  }
});

for (const d of [...RPG_DECKS_DEBUTANTS, ...RPG_DECKS_THEMATIQUES]) test(`${d.id} : l’intégration conserve l’armée, l’économie et les couleurs`, () => {
  const cartes = d.cardIds.map(cardById);
  assert.equal(cartes.length, 20);
  assert.ok(cartes.every(c => c && cardColors(c).every(e => d.elements.includes(e))));
  assert.ok(cartes.filter(c => ['creature', 'hero'].includes(c.kind)).length >= 12);
  assert.ok(cartes.filter(c => ['creature', 'hero'].includes(c.kind) && c.cost <= 3).length >= 6);
  assert.equal(cartes.filter(c => c.structure).length, 2);
  assert.equal(cartes.filter(c => c.kind === 'site' && !c.structure).length, RPG_DECKS_DEBUTANTS.includes(d) ? 0 : 2);
  assert.equal(rpgValiderDeck(d.cardIds).ok, true);
  assert.deepEqual(rpgMobaValiderDeck(d), { ok: true });
});

test('les armes accompagnent des porteurs adaptés sans forcer les identités tribales', () => {
  const contient = (id, ...cartes) => {
    const d = [...RPG_DECKS_DEBUTANTS, ...RPG_DECKS_THEMATIQUES].find(d => d.id === id);
    for (const c of cartes) assert.ok(d.cardIds.includes(c), `${id} / ${c}`);
  };
  contient('preconstruit-depart-braise', 'orc-des-cendres', 'armure-de-cendres');
  contient('preconstruit-depart-sable', 'chacal-de-la-garde-d-amayas', 'jitte-d-amayas', 'lionne-des-pistes-royales', 'takouba-de-tin-hinan', 'vieille-tortue-des-salines');
  contient('sable', 'guetteur-du-beffroi');
  contient('preconstruit-depart-eau', 'veilleur-des-citernes', 'baton-des-citernes');
  contient('sources', 'ours-du-tonnerre', 'marteau-du-tonnerre');
  contient('ascension-rempart', 'gardien-du-croissant-givre', 'lance-de-la-lune-givree');
  contient('ascension-eclipse', 'guetteur-corbeau', 'arbalete-de-precision');
  for (const id of ['vikings', 'vampires', 'corsaires', 'lionne']) {
    const d = RPG_DECKS_THEMATIQUES.find(d => d.id === id);
    assert.ok(!d.cardIds.some(id => RPG_PORTEURS_EQUIPEMENTS.some(c => c.id === id)), 'les listes tribales ne sont pas remplies artificiellement');
  }
});

for (const equipe of [false, true]) test(`Conquête : l’Arbalète est jouable et supprime le raté à distance (${equipe ? 'équipé' : 'témoin sans arme'})`, () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai',
    joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['neige'], rng: () => 0 });
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false,
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  function poser(side, id) {
    d.tour = side; d[side].main.push(id);
    const r = rpgMobaJouerCreature(d, side, id, 'left', 0, {});
    assert.ok(r.ok, JSON.stringify(r));
    return r.entite;
  }
  const a = poser('joueur', 'guetteur-corbeau'), cible = poser('sorcier', 'viking-des-neiges');
  d.tour = 'joueur';
  a.infiltration = false; a.malInvocation = false; a.ready = true;
  cible.pv = cible.pvMax = cible.def = 100;
  cible.etourdissementToursRestants = 1; // Isole le raté du tireur, sans Esquive ni Blocage de la cible.
  if (equipe) {
    const atk = a.atk, def = a.def;
    d.joueur.main.push('arbalete-de-precision');
    const r = rpgMobaJouerArme(d, 'joueur', 'arbalete-de-precision', a.id);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(a.atk, atk + 2); assert.equal(a.def, def + 1);
    assert.equal(a.arme.carteId, 'arbalete-de-precision');
  }
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, cible.id).ok);
  const r = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(r.ok, JSON.stringify(r));
  if (equipe) assert.ok(cible.pv < 100, 'la frappe touche même avec un tirage qui provoquerait un raté');
  else assert.equal(cible.pv, 100, 'le témoin confirme le raté avec le même tirage');
});
