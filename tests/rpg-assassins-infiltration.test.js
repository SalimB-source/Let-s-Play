import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';
const NEIGE = 'traqueuse-du-givre-silencieux', BRAISE = 'assassin-des-braises-voilees';
function partie(moba, side, id) {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['neige', 'braise'], sorcierCouleurs: ['neige', 'braise'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  e.rpgReglerHasard(d, () => .99);
  const adv = side === 'joueur' ? 'sorcier' : 'joueur';
  function poser(cote, carte) {
    d.tour = cote; d.phase = 'principale'; d[cote].main = [carte]; d[cote].or = 20; d[cote].manaChoixEnAttente = false;
    const r = moba ? m.rpgMobaJouerCreature(d, cote, carte, 'left', 0) : e.rpgJouerCreature(d, cote, carte);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false });
    return r.entite;
  }
  const source = poser(side, id), cible = poser(adv, 'chien-du-guet');
  Object.assign(cible, { atk: 0, pv: 20, def: 20, pvMax: 20, bouclier: 0 });
  function attaque(cibleId = cible.id) {
    d.tour = side; d.phase = 'principale'; source.attaquee = false; source.ready = true;
    const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
    assert.ok(declarer(d, side, source.id, cibleId, 'left').ok);
    assert.equal(source.infiltration, false, 'Infiltration dépensée à la déclaration');
    const r = resoudre(d, side); assert.ok(r.ok, JSON.stringify(r)); return r;
  }
  return { d, source, cible, adv, attaque };
}
test('catalogue : deux créatures à coût 3 sans critique permanent ou Rapidité', () => {
  for (const [id, couleur, def] of [[NEIGE, 'neige', 3], [BRAISE, 'braise', 1]]) {
    const c = cardById(id);
    assert.deepEqual([c.element, c.cost, c.atk, c.def, c.infiltration], [couleur, 3, 2, def, true]);
    assert.equal(c.coupCritique, undefined); assert.equal(c.rapidite, undefined);
    assert.ok(m.MOBA_CARTES_AUTORISEES.includes(id));
  }
});
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  for (const id of [NEIGE, BRAISE]) {
    const mode = `${moba ? 'Conquête' : 'Duel/PvP'} ${side} ${id}`;
    test(`${mode} : effet de première frappe, puis aucune répétition hors Infiltration`, () => {
      const p = partie(moba, side, id);
      const r = p.attaque();
      assert.equal(p.cible.pv, id === BRAISE ? 12 : 18);
      if (id === NEIGE) assert.ok(p.cible.gelToursRestants > 0);
      else assert.ok(r.resume.critiques.some(c => c.entiteId === p.source.id && c.garanti));
      p.cible.gelToursRestants = 0;
      const avant = p.cible.pv; p.attaque();
      assert.equal(p.cible.pv, avant - 2, 'même sur une cible blessée, aucun critique hors Infiltration');
      assert.equal(p.cible.gelToursRestants, 0);
      p.source.infiltration = true;
      p.attaque();
      assert.equal(p.cible.pv, avant - 2 - (id === BRAISE ? 8 : 2), 'une nouvelle Infiltration réactive la capacité');
      if (id === NEIGE) assert.ok(p.cible.gelToursRestants > 0);
    });
    test(`${mode} : aucun bonus contre le sorcier`, () => {
      const p = partie(moba, side, id); p.d[p.adv].creatures = [];
      if (moba) for (const lane of p.d.moba.lanes) lane.slots[p.adv].fill(null);
      const r = p.attaque(null);
      assert.equal(r.resume.frappeSorcier, 2);
      assert.equal(r.resume.critiques.length, 0);
    });
  }
}
for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : une frappe esquivée ne gèle pas`, () => {
  const p = partie(moba, 'joueur', NEIGE);
  p.cible.esquive = true; p.cible.esquiveChance = 1;
  e.rpgReglerHasard(p.d, () => .99);
  p.attaque();
  assert.equal(p.cible.pv, 20); assert.ok(!(p.cible.gelToursRestants > 0));
});
for (const id of [NEIGE, BRAISE]) test(`entrée historique : ${id} conserve l’Infiltration de la frappe`, () => {
  const p = partie(false, 'joueur', id); p.d.tour = 'joueur';
  assert.ok(e.rpgAttaquerCreature(p.d, 'joueur', p.source.id, p.cible.id).ok);
  assert.equal(p.cible.pv, id === BRAISE ? 12 : 18);
  if (id === NEIGE) assert.ok(p.cible.gelToursRestants > 0);
});
for (const moba of [false, true]) for (const protection of ['bouclierLumiere', 'gel', 'zero']) test(`${moba ? 'Conquête' : 'Duel'} : pas de gel sans blessure (${protection})`, () => {
  const p = partie(moba, 'joueur', NEIGE);
  if (protection === 'bouclierLumiere') p.cible.bouclierLumiere = true;
  if (protection === 'zero') p.source.atk = 0;
  if (protection === 'gel') p.source.gelToursRestants = 1;
  if (protection === 'gel') {
    // Une attaque déjà annoncée n'est pas annulée par un gel en réponse.
    p.source.gelToursRestants = 0;
    p.d.tour = 'joueur'; p.d.phase = 'principale';
    const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
    const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
    assert.ok(declarer(p.d, 'joueur', p.source.id, p.cible.id, 'left').ok);
    p.source.gelToursRestants = 1;
    assert.ok(resoudre(p.d, 'joueur').ok);
  } else p.attaque();
  assert.equal(p.cible.pv, 20); assert.ok(!(p.cible.gelToursRestants > 0));
});
for (const moba of [false, true]) for (const id of [NEIGE, BRAISE]) test(`${moba ? 'Conquête' : 'Duel'} : ${id} coûte exactement trois or`, () => {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['neige', 'braise'], sorcierCouleurs: ['neige', 'braise'] });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: 'joueur', phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d.joueur, { main: [id], or: 2, manaChoixEnAttente: false });
  const jouer = () => moba ? m.rpgMobaJouerCreature(d, 'joueur', id, 'left', 0) : e.rpgJouerCreature(d, 'joueur', id);
  assert.equal(jouer().ok, false); assert.deepEqual(d.joueur.main, [id]); assert.equal(d.joueur.or, 2);
  d.joueur.or = 3; assert.ok(jouer().ok); assert.equal(d.joueur.or, 0);
});
for (const id of [NEIGE, BRAISE]) test(`combat collectif historique : ${id} frappe depuis l’Infiltration`, () => {
  const p = partie(false, 'joueur', id);
  p.d.tour = 'joueur'; p.d.phase = 'principale'; p.cible.clairvoyance = true;
  const r = e.rpgLancerAttaque(p.d, 'joueur', [p.source.id], { [p.source.id]: [p.cible.id] });
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(p.cible.pv, id === BRAISE ? 12 : 18);
  if (id === NEIGE) assert.ok(p.cible.gelToursRestants > 0);
  assert.equal(p.source.infiltration, false);
});
