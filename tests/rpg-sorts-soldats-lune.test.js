import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature, rpgJouerArme } from '../src/games/rpgDuel.js';
const ids = ['voile-de-la-lune-noire', 'ressac-de-la-lune-noire', 'sabre-du-croissant-noir', 'lance-de-la-lune-givree'];
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(c => [c, 20]));
  return d;
}
function poser(d, cote, id) { d[cote].main.push(id); return rpgJouerCreature(d, cote, id).entite; }


test('Le départ du sabre ne retire pas le Vol de vie imprimé de la Danseuse', () => {
  const d = duel(); const danseuse = poser(d, 'joueur', 'danseuse-des-ombres-de-dune');
  d.joueur.main.push(ids[2], ids[3]);
  assert.ok(rpgJouerArme(d, 'joueur', ids[2], danseuse.id).ok);
  assert.ok(rpgJouerArme(d, 'joueur', ids[3], danseuse.id).ok);
  assert.equal(danseuse.volDeVie, true);
});
