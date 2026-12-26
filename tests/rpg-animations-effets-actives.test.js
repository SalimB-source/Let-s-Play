import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgActiverCapacite, rpgRenvoisEnMain } from '../src/games/rpgDuel.js';
import { rpgMobaProjectiles, rpgMobaSignatures } from '../src/games/rpgMobaCinematiques.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel } from './helpers/rpg-duel-or.js';

function scene() { return rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .99 }); }
function poser(d, cote, carteId, emplacement = 0) {
  const carte = cardById(carteId);
  const entite = { id: `${cote}-${carteId}`, carteId, name: carte.name, atk: carte.atk, def: 10, pv: 10, pvMax: 10,
    ready: true, malInvocation: false, attaquee: false, emplacement };
  d[cote].creatures.push(entite);
  return entite;
}
const nouveaux = (d, type) => (d.combatAnimations ?? []).filter((e) => e.type === type);

test('renvoi en main : un tourbillon et une sortie sérialisable, sans fausse mort', () => {
  const d = scene(), source = poser(d, 'joueur', 'sonneur-fele'), cible = poser(d, 'sorcier', 'chien-du-guet');
  assert.equal(rpgActiverCapacite(d, 'joueur', source.id, cible.id).ok, true);
  assert.ok(d.sorcier.main.includes(cible.carteId)); assert.ok(!d.sorcier.cimetiere.includes(cible.carteId));
  assert.ok(nouveaux(d, 'projectile-combat').some(e => e.variante === 'renvoi' && e.cible.entiteId === cible.id));
  assert.equal(rpgRenvoisEnMain(d)[0].entityId, cible.id);
  assert.equal(JSON.parse(JSON.stringify(d)).combatAnimations.find(e => e.type === 'renvoi-main').entiteId, cible.id);
});

test('en Conquête les tirs ciblent les PV de voie et les éclairs utilisent les positions avant résolution', () => {
  const rect = (left, top) => ({ left, top, width: 20, height: 20 });
  const avant = { animationSeq: 0, cartes: [{ entityId: 'source', laneId: 'left', side: 'joueur', slot: 0 }, { entityId: 'cible', laneId: 'left', side: 'sorcier', slot: 0 }],
    positions: { cases: { 'left:joueur:0': rect(0, 100), 'left:sorcier:0': rect(0, 0) }, voies: { '@moba:left:joueur': rect(100, 100) } } };
  const d = { moba: { lanes: [{ id: 'left', active: true, slots: { joueur: ['source'], sorcier: [] } }] }, combatAnimations: [
    { id: 1, type: 'projectile-combat', variante: 'plume', source: { entiteId: 'source' }, cible: { type: 'sorcier', cote: 'joueur' } },
    { id: 2, type: 'foudre-activation', cibles: ['cible'] },
  ] };
  const [tir] = rpgMobaProjectiles(avant, d); assert.equal(tir.dx, 100); assert.equal(tir.dy, 0);
  const [foudre] = rpgMobaSignatures(avant, d, []); assert.equal(foudre.type, 'foudre'); assert.equal(foudre.entityId, 'cible');
});

test('le passage d’une réponse en duel relève le champ avant la résolution', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const passage = page.slice(page.indexOf('const passerEffetCreature = () =>'), page.indexOf('const contrerEffetCreature = (id) =>'));
  assert.match(passage, /prendreInstantaneChamp\(\)/); assert.match(passage, /animerModificationsChamp\(champAvantAction/);
});
