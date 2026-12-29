import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { ciblesFauchage, cibleDerriereOverkill } from '../src/games/rpgFauchageCombat.js';

const creature = (id, carteId, emplacement, atk = 0, pv = 10) => ({ id, carteId, name: id, emplacement, atk, def: pv, pv, pvMax: pv, ready: true, malInvocation: false, armes: [] });
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .9, lignes: true });
  d.lignes = true; d.tour = 'joueur'; d.phase = 'blocage'; d.fenetreReponse = true;
  return d;
}
function combat(d, a, cible) {
  d.combatDeclare = { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: cible.id, ciblee: false } };
  return rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, cible.id, false);
}

test('Overkill touche aussi la créature derrière sans retirer les dégâts au sorcier', () => {
  const d = duel();
  const a = creature('attaquant', 'chien-du-guet', 1, 5);
  const cible = creature('cible', 'chien-du-guet', 1, 0, 2);
  const derriere = creature('derriere', 'chien-du-guet', 5, 0, 10);
  const autre = creature('autre', 'chien-du-guet', 4, 0, 10);
  a.overkill = true; d.joueur.creatures = [a]; d.sorcier.creatures = [cible, derriere, autre];
  const avant = d.sorcier.pv;
  assert.ok(combat(d, a, cible).ok);
  assert.equal(derriere.pv, 7); assert.equal(autre.pv, 10); assert.equal(d.sorcier.pv, avant - 3);
});

test('Fauchage des Jarls et des nouveaux porteurs ne blesse que les voisins adverses de la même rangée', () => {
  for (const carteId of ['jarl-au-marteau-de-guerre', 'jarl-du-dernier-rempart', 'berserk-des-trois-hivers', 'oni-de-la-fournaise', 'kraken']) {
    const d = duel(); const a = creature('jarl', carteId, 1, 5, 20);
    const cible = creature('cible', 'chien-du-guet', 1, 0, 10);
    const gauche = creature('gauche', 'chien-du-guet', 0, 0, 10);
    const diagonale = creature('diagonale', 'chien-du-guet', 6, 0, 10);
    const loin = creature('loin', 'chien-du-guet', 3, 0, 10);
    const allie = creature('allie', 'chien-du-guet', 0, 0, 10);
    d.joueur.creatures = [a, allie]; d.sorcier.creatures = [cible, gauche, diagonale, loin];
    assert.ok(combat(d, a, cible).ok);
    assert.equal(cible.pv, 5); assert.equal(gauche.pv, 8); assert.equal(diagonale.pv, 10);
    assert.equal(loin.pv, 10); assert.equal(allie.pv, 10);
  }
});

test('Fauchage en riposte et géométrie symétrique, pas de débordement MOBA', () => {
  const d = duel(); const a = creature('attaquant', 'chien-du-guet', 1, 0, 10);
  const voisin = creature('voisin', 'chien-du-guet', 5, 0, 10);
  const cible = creature('jarl', 'jarl-au-marteau-de-guerre', 1, 3, 10);
  d.joueur.creatures = [a, voisin]; d.sorcier.creatures = [cible];
  assert.equal(cibleDerriereOverkill(d, 'joueur', a)?.id, 'voisin');
  assert.deepEqual(ciblesFauchage(d, 'joueur', a), []);
  assert.ok(combat(d, a, cible).ok); assert.equal(voisin.pv, 10);
  d.moba = {}; assert.deepEqual(ciblesFauchage(d, 'joueur', a), []);
  assert.equal(cibleDerriereOverkill(d, 'joueur', a), null);
});

test('un coup esquivé ou arrêté par la lumière ne provoque pas les dégâts secondaires', () => {
  for (const variante of ['esquive', 'lumiere']) {
    const d = duel();
    const a = creature('jarl', 'jarl-au-marteau-de-guerre', 1, 5);
    const cible = creature('cible', 'chien-du-guet', 1, 0, 2);
    const derriere = creature('derriere', 'chien-du-guet', 5, 0, 10);
    a.overkill = true;
    if (variante === 'esquive') { cible.esquive = true; cible.esquiveChance = 1; cible.esquiveSansBase = true; }
    else cible.bouclierLumiere = true;
    d.joueur.creatures = [a]; d.sorcier.creatures = [cible, derriere];
    const pv = d.sorcier.pv;
    assert.ok(combat(d, a, cible).ok);
    assert.equal(derriere.pv, 10, variante);
    assert.equal(d.sorcier.pv, pv, variante);
  }
});

test('la riposte d’une créature Overkill peut toucher la créature derrière l’attaquant', () => {
  const d = duel();
  const a = creature('attaquant', 'chien-du-guet', 1, 0, 2);
  const derriere = creature('derriere', 'chien-du-guet', 5, 0, 10);
  const garde = creature('garde', 'chien-du-guet', 1, 5, 10);
  garde.overkill = true;
  d.joueur.creatures = [a, derriere]; d.sorcier.creatures = [garde];
  assert.ok(combat(d, a, garde).ok);
  assert.equal(derriere.pv, 7);
});

test('les deux Jarls affichent Fauchage et la différence du mode Conquête', async () => {
  const { cardById } = await import('../src/games/rpgCards.js');
  const { pastillesPourCarte, EFFET_DEFINITIONS } = await import('../src/games/effetIcons.js');
  const { rpgMobaNotesCarte } = await import('../src/games/rpgMobaPresentation.js');
  for (const id of ['jarl-au-marteau-de-guerre', 'jarl-du-dernier-rempart']) {
    const carte = cardById(id);
    assert.ok(carte.fauchage);
    assert.ok(pastillesPourCarte(carte).some((p) => p.cle === 'fauchage'));
    assert.match(rpgMobaNotesCarte(carte).join(' '), /Fauchage.*ne s’applique pas/);
  }
  assert.match(EFFET_DEFINITIONS.fauchage, /moitié.*même rangée uniquement.*sans toucher les diagonales/);
  assert.match(EFFET_DEFINITIONS.overkill, /créature juste derrière/);
});

test('Fauchage et Overkill du Jarl se cumulent sans frapper le sorcier une seconde fois', () => {
  const d = duel();
  const jarl = creature('jarl', 'jarl-au-marteau-de-guerre', 1, 5);
  const cible = creature('cible', 'chien-du-guet', 1, 0, 2);
  const derriere = creature('derriere', 'chien-du-guet', 5, 0, 10);
  jarl.overkill = true; d.joueur.creatures = [jarl]; d.sorcier.creatures = [cible, derriere];
  const pv = d.sorcier.pv;
  assert.ok(combat(d, jarl, cible).ok);
  assert.equal(derriere.pv, 7, '3 d’Overkill uniquement : Fauchage ne change pas de rangée');
  assert.equal(d.sorcier.pv, pv - 3);
});
