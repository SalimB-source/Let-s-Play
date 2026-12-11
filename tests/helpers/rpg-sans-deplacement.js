import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgMulligan, rpgDemarrerManaEssai } from '../../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel } from '../../src/games/rpgMobaLocal.js';
import { RPG_MODE_MANA_ESSAI } from '../../src/games/rpgManaEssai.js';
import { rpgPeutBouger, deplacementsLegaux, creaturesMouvantes, rpgDeplacerCreature, rpgCheminLibre } from '../../src/games/rpgMouvement.js';

export const modes = ['duel', 'sans-lignes', 'moba', 'pvp'];
export const camps = ['joueur', 'sorcier'];
export function partie(mode = 'duel') {
  const deck = Array(30).fill('chien-du-guet');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable', 'neige'],
    sorcierCouleurs: ['sable', 'neige'],
    modeMana: RPG_MODE_MANA_ESSAI, lignes: mode !== 'sans-lignes', pvp: mode === 'pvp', rng: () => .5,
  });
  assert.ok(rpgMulligan(d, 'joueur', []).ok);
  assert.ok(rpgMulligan(d, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(d).ok);
  Object.assign(d, { premierTour: false, numeroTour: 10, phase: 'principale' });
  for (const cote of camps) { d[cote].or = 100; for (const e of Object.keys(d[cote].mana)) d[cote].mana[e] = 100; }
  return d;
}
export function ancien(d, cote, champs = {}) {
  const e = { id: `${cote}-ancien`, carteId: 'chien-du-guet', name: 'Ancienne créature',
    emplacement: 0, ready: true, attaquee: false, malInvocation: false, atk: 2, def: 3, pv: 3, pvMax: 3,
    deplacement: 99, deplacementLateralUtilise: false, deplacementUtilise: 0, bouge: false,
    activationUtiliseeCeTour: false, ...champs };
  d[cote].creatures.push(e); d.tour = cote;
  return e;
}
export function verifierImmobile(d, cote, e) {
  const avant = structuredClone(d);
  assert.equal(rpgPeutBouger(d, cote, e), false);
  assert.deepEqual(deplacementsLegaux(d, cote, e.id), []);
  assert.deepEqual(creaturesMouvantes(d, cote), []);
  for (const camp of camps) for (let index = 0; index < 8; index++) {
    assert.deepEqual(rpgDeplacerCreature(d, cote, e.id, { camp, index }), { ok: false, raison: 'deplacements-retires' });
  }
  assert.equal(rpgCheminLibre(d, { rangee: 2, colonne: 0 }, { rangee: 1, colonne: 0 }, e), false);
  assert.deepEqual(d, avant, 'aucune position, ressource, activation ou entrée du journal ne change');
}
