import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById, cardCopyLimit } from '../src/games/rpgCards.js';
import { RPG_REVELATIONS_PAR_ETAGE } from '../src/games/rpgCollection.js';
import { rpgNouveauDuel, rpgLancerAttaque } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

function creer(rng = () => 0.9) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = { sable: 30, eau: 30, braise: 30, neige: 30, tenebres: 30 };
  return d;
}
function poser(d, cote, carte) {
  d[cote].main.push(carte);
  const r = rpgJouerCreature(d, cote, carte);
  assert.equal(r.ok, true, JSON.stringify(r));
  return r.entite;
}
function scenario(cote = 'joueur', rng = () => 0.9, attaquantCarte = 'chien-du-guet', bloqueurCarte = 'fennec-des-decombres') {
  const d = creer(rng); const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  d.tour = cote;
  const a = poser(d, cote, attaquantCarte); a.ready = true;
  const rapide = poser(d, cote, 'feriel'); rapide.ready = true;
  const bloc = poser(d, adv, bloqueurCarte);
  return { d, cote, adv, a, rapide, bloc };
}
test('une capacité de combat létale sans Attaque ciblée ne libère pas', () => {
  const s = scenario('joueur', () => 0.9, 'sahir-des-braises');
  const pv = s.d[s.adv].pv;
  const r = rpgLancerAttaque(s.d, s.cote, [s.a.id], { [s.a.id]: [s.bloc.id] });
  assert.equal(r.ok, true); assert.equal(s.d[s.adv].pv, pv); assert.equal(s.d[s.adv].creatures.includes(s.bloc), false);
});
test('un bloqueur déjà disparu avant le combat ne libère pas', () => {
  const s = scenario(); s.d[s.adv].creatures = []; const pv = s.d[s.adv].pv;
  const r = rpgLancerAttaque(s.d, s.cote, [s.a.id, s.rapide.id], {}, null, [s.a.id], { [s.rapide.id]: s.bloc.id }, { attaqueDeclaree: true });
  assert.equal(r.ok, true); assert.equal(s.d[s.adv].pv, pv); assert.deepEqual(r.resume.attaquantsLiberes, []);
});
test('Rempart mythique légendaire : commence N1, protection collective réservée au N3', () => {
  const c = cardById('rempart-des-sables-eternels');
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.rarity, c.defenseur], ['sable', 4, 3, 5, 'mythique', true]);
  assert.match(c.typeLine, /légendaire.*Géant.*Gardien/); assert.equal(cardCopyLimit(c), 1);
  assert.ok(RPG_REVELATIONS_PAR_ETAGE['sables-3'].includes(c.id)); assert.ok(existsSync('public/cards/rempart-des-sables-eternels.jpg'));
  const d = creer(); const allie = poser(d, 'joueur', 'chien-du-guet'); const ennemi = poser(d, 'sorcier', 'chien-du-guet');
  const rempart = poser(d, 'joueur', c.id);
  assert.equal(allie.bouclier, 0); assert.equal(rempart.bouclier, 0); assert.ok(!ennemi.bouclier);
  assert.equal(rempart.niveauEvolution, 1);
});
