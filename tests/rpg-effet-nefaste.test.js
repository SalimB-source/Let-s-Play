import test from 'node:test';
import assert from 'node:assert/strict';
import { ciblesEffetsNefastes, instantaneEffetsNefastes } from '../src/games/rpgEffetNefaste.js';
import { rpgJouerCreature, rpgBlesserCreature, rpgBlessuresDepuis } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';

const etat = () => ({ joueur: { creatures: [{ id: 'a', carteId: 'chien-du-guet', atk: 3, def: 4, pv: 4, pvMax: 4 }] }, sorcier: { creatures: [{ id: 'b', carteId: 'chien-du-guet', atk: 2, def: 5, pv: 5 }, { id: 'site', carteId: 'sanctuaire-du-phoenix' }] } });
test('dégâts, malus, gel et afflictions sont détectés sans confondre soins et combat', () => {
  const d = etat(), avant = instantaneEffetsNefastes(d);
  d.joueur.creatures[0].gelToursRestants = 1;
  d.sorcier.creatures[0].atk = 1;
  assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d)).sort(), ['a', 'b']);
  const autre = etat(), debut = instantaneEffetsNefastes(autre);
  Object.assign(autre.joueur.creatures[0], { pv: 3, def: 3 });
  Object.assign(autre.sorcier.creatures[0], { pv: 6, def: 6 });
  assert.deepEqual(ciblesEffetsNefastes(debut, instantaneEffetsNefastes(autre)), [], 'un combat et un soin ne sont pas un effet néfaste');
  assert.deepEqual(ciblesEffetsNefastes(debut, instantaneEffetsNefastes(autre), [{ entityId: 'a', recus: 1 }]), ['a']);
  assert.deepEqual(ciblesEffetsNefastes(debut, instantaneEffetsNefastes(autre), [{ entityId: 'a', recus: 0 }, { entityId: 'site', recus: 1 }]), []);
  autre.joueur.creatures[0].pvMax = 3;
  assert.deepEqual(ciblesEffetsNefastes(debut, instantaneEffetsNefastes(autre)), ['a'], 'un malus de défense diminue aussi les PV');
  const avance = instantaneEffetsNefastes(autre); autre.joueur.creatures[0].poison = { toursRestants: 2 }; autre.sorcier.creatures[0].brulure = true;
  assert.deepEqual(ciblesEffetsNefastes(avance, instantaneEffetsNefastes(autre)).sort(), ['a', 'b']);
});

for (const pvp of [false, true]) test(`${pvp ? 'PvP' : 'duel local'} : seul un effet qui passe produit un impact`, () => {
  const d = rpgNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'joueur', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d.joueur, { mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: ['chien-du-guet'] });
  const pose = rpgJouerCreature(d, 'joueur', 'chien-du-guet'); assert.ok(pose.ok, JSON.stringify(pose));
  const e = pose.entite, avant = instantaneEffetsNefastes(d);
  e.bouclierLumiere = true;
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, 'eau', null, 'effet-creature', 'source', null, 'sorcier').recus, 0);
  assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d), rpgBlessuresDepuis(d), d.combatAnimations), []);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, 'eau', null, 'effet-creature', 'source', null, 'sorcier').recus, 1);
  assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d), rpgBlessuresDepuis(d), d.combatAnimations), [e.id]);
  if (pvp) {
    const vue = rpgPvpVue(d, 'sorcier');
    const signal = vue.combatAnimations.find(x => x.type === 'impact-effet-nefaste');
    assert.equal(signal.entityId, e.id); assert.equal(signal.cote, 'sorcier');
    assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d), [], vue.combatAnimations), [e.id]);
  }
});

test('Conquête : les blessures mortelles gardent leur cible pour le fantôme', async () => {
  const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await import('../src/games/rpgMobaLocal.js');
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'joueur', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d.joueur, { or: 10, mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: ['chien-du-guet'] });
  const pose = rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 0); assert.ok(pose.ok);
  const avant = instantaneEffetsNefastes(d), position = rpgBlessuresDepuis(d).length;
  rpgBlesserCreature(d, 'joueur', pose.entite.id, 99, 'eau', null, 'effet-creature', 'source', null, 'sorcier');
  assert.equal(d.joueur.creatures.some(e => e.id === pose.entite.id), false);
  assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d), rpgBlessuresDepuis(d, position)), [pose.entite.id]);
});

test('une destruction sans dégâts signale la cible, mais pas une parade', async () => {
  const { rpgActiverCapacite } = await import('../src/games/rpgDuel.js');
  for (const protegee of [true, false]) {
    const deck = Array(30).fill('chien-du-guet');
    const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .99 });
    Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'sorcier', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
    for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false });
    d.sorcier.main = ['chien-du-guet'];
    const { entite: victime, ok } = rpgJouerCreature(d, 'sorcier', 'chien-du-guet'); assert.ok(ok);
    if (protegee) victime.bouclier = 1;
    d.tour = 'joueur'; d.joueur.main = ['chien-du-guet'];
    const source = rpgJouerCreature(d, 'joueur', 'chien-du-guet').entite;
    assert.ok(source); source.carteId = 'valkyrie-des-neuf-nuits'; source.malInvocation = false; source.ready = true;
    const avant = instantaneEffetsNefastes(d), sequence = Number(d.combatAnimationSeq) || 0;
    const res = rpgActiverCapacite(d, 'joueur', source.id, null); assert.ok(res.ok, JSON.stringify(res));
    const nouvelles = (d.combatAnimations ?? []).filter(e => e.id > sequence);
    assert.deepEqual(ciblesEffetsNefastes(avant, instantaneEffetsNefastes(d), [], nouvelles), protegee ? [] : [victime.id]);
    assert.equal(d.sorcier.creatures.some(e => e.id === victime.id), protegee);
  }
});
