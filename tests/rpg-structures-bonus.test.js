import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById, cardColors } from '../src/games/rpgCards.js';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgEnvoyerCreatureCimetiere, rpgChanceEsquive, rpgCritiqueEffectif } from '../src/games/rpgDuel.js';

const ATTENDU = {
  braise: { atk: 1 }, eau: { pv: 1 }, sable: { esquive: 0.08 }, neige: { gel: 0.08 }, tenebres: { critique: 0.08 },
};
// Une créature simple de chaque élément, sans effet d'arrivée ni présence.
const vanille = (element) => RPG_DUEL_CARDS.find((c) => c.kind === 'creature' && c.cost <= 4
  && cardColors(c).length === 1 && cardColors(c)[0] === element
  && !['arrivee', 'aura', 'resonance', 'malediction', 'banniere', 'furie', 'evolution', 'invocationSpeciale', 'ephemere', 'prixPv'].some((k) => c[k])).id;

function partie(cote) {
  const deck = Array(20).fill('gardienne-des-portes-de-sable');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => 0.99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100 });
  return d;
}
function poser(d, cote, id) {
  d[cote].main.push(id);
  d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, `${id} ${JSON.stringify(r)}`);
  return r.entite;
}
const lire = (d, e) => ({ atk: e.atk, pv: e.pv, pvMax: e.pvMax, esquive: rpgChanceEsquive(e), gel: e.gelCombatChanceSite ?? 0, critique: rpgCritiqueEffectif(d, e)?.chance ?? 0 });
const proche = (a, b, message) => { for (const k of Object.keys(b)) assert.ok(Math.abs(a[k] - b[k]) < 1e-9, `${message} : ${k} ${a[k]} au lieu de ${b[k]}`); };

for (const cote of ['joueur', 'sorcier']) for (const carte of RPG_STRUCTURES) {
  test(`${cote} : ${carte.name} renforce ses seules créatures ${carte.element}, tant qu’elle est en jeu`, () => {
    const d = partie(cote);
    const autre = RPG_STRUCTURES.find((c) => c.element !== carte.element).element;
    const alliee = poser(d, cote, vanille(carte.element));
    const etrangere = poser(d, cote, vanille(autre));
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    d.tour = adverse;
    const ennemie = poser(d, adverse, vanille(carte.element));
    d.tour = cote;
    const avant = [alliee, etrangere, ennemie].map((e) => lire(d, e));
    const structure = poser(d, cote, carte.id);
    const bonus = ATTENDU[carte.element];
    const attendu = { ...avant[0] };
    for (const [k, v] of Object.entries(bonus)) attendu[k] += v;
    if (bonus.pv) attendu.pvMax += bonus.pv;
    proche(lire(d, alliee), attendu, 'alliée du même élément');
    proche(lire(d, etrangere), avant[1], 'alliée d’un autre élément');
    proche(lire(d, ennemie), avant[2], 'créature adverse');
    // Les rafraîchissements d'un tour complet ne cumulent rien.
    rpgFinDeTour(d); rpgFinDeTour(d);
    proche(lire(d, alliee), attendu, 'après un tour complet');
    assert.equal(structure.pv, 5);
    assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, structure.id).ok);
    proche(lire(d, alliee), avant[0], 'après le départ de la structure');
  });
}

test('le texte des cinq structures annonce le bonus réellement appliqué', () => {
  const textes = { braise: /Braise : \+1 ATQ/, eau: /Eau : \+0\/\+1/, sable: /Sable : \+8 % d’Esquive/, neige: /Neige : \+8 % de geler au combat/, tenebres: /Ténèbres : \+8 % de Coup critique/ };
  for (const c of RPG_STRUCTURES) assert.match(cardById(c.id).text, textes[c.element]);
});
