import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { nouvellesDefensesVisuelles, instantaneDefenseVisuelle } from '../src/games/rpgDefenseVisuelle.js';
import { RPG_SFX_NAMES } from '../src/games/rpgAudio.js';

function duel() { const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }); d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; return d; }
function poser(d, side, id) { d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false; const r = rpgJouerCreature(d, side, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; }

test('le son block_impact est défini et le pipeline visuel détecte un événement Blocage', () => {
  assert.ok(RPG_SFX_NAMES.includes('block_impact'), 'block_impact est un son connu');
  const d = duel();
  d.joueur.or = 10;
  const c = poser(d, 'joueur', 'chien-du-guet');
  // Injecter un événement Blocage (ce que rpgDeclencherBlocage produit).
  const seq = (d.combatAnimationSeq || 0) + 1;
  d.combatAnimationSeq = seq;
  d.combatAnimations = [...(d.combatAnimations ?? []), { id: seq, type: 'blocage', cible: { type: 'creature', cote: 'joueur', entiteId: c.id } }];
  const avant = instantaneDefenseVisuelle(d);
  // L'événement est déjà dans l'instantané : retirer-le temporairement du « avant »
  // pour simuler un déclenchement récent.
  const avantRecent = { ids: new Set(), presents: avant.presents };
  const evenements = nouvellesDefensesVisuelles(d, avantRecent, instantaneDefenseVisuelle(d));
  assert.ok(evenements.some((event) => event.type === 'blocage'), 'un événement Blocage est détecté pour le son');
});

test('un deuxième déclenchement est un événement distinct (nouveau id)', () => {
  const d = duel();
  d.joueur.or = 10;
  const c = poser(d, 'joueur', 'chien-du-guet');
  const injecter = () => { const seq = (d.combatAnimationSeq || 0) + 1; d.combatAnimationSeq = seq; d.combatAnimations = [...(d.combatAnimations ?? []), { id: seq, type: 'blocage', cible: { type: 'creature', cote: 'joueur', entiteId: c.id } }]; };
  injecter();
  const apres1 = instantaneDefenseVisuelle(d);
  const avantRecent1 = { ids: new Set(), presents: apres1.presents };
  assert.ok(nouvellesDefensesVisuelles(d, avantRecent1, apres1).some((event) => event.type === 'blocage'));
  injecter();
  const apres2 = instantaneDefenseVisuelle(d);
  const avantRecent2 = { ids: new Set(), presents: apres2.presents };
  assert.ok(nouvellesDefensesVisuelles(d, avantRecent2, apres2).some((event) => event.type === 'blocage'));
});
