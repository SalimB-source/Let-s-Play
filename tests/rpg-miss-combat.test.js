import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgNouveauDuel, rpgReglerHasard, rpgLancerAttaque } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaCombatFeedback } from '../src/games/rpgMobaCombatFeedback.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function table(mode, cote) {
  const moba = mode === 'conquete';
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const camp of ['joueur', 'sorcier']) {
    d[camp].mana = { braise: 50, sable: 50, eau: 50, neige: 50, tenebres: 50 }; d[camp].manaChoixEnAttente = null;
  }
  const poser = camp => {
    d.tour = camp; d[camp].main = ['ashigaru-des-braises'];
    const r = moba ? rpgMobaJouerCreature(d, camp, 'ashigaru-des-braises', 'left', 0) : rpgJouerCreature(d, camp, 'ashigaru-des-braises');
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, interditePremierTour: false, atk: 2, pv: 10, def: 10, pvMax: 10, distance: false });
    return r.entite;
  };
  const a = poser(cote), c = poser(autre(cote)); d.tour = cote;
  const declare = () => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, c.id, 'left') : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id }) : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, c.id);
  const resout = () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : mode === 'pvp' ? rpgPvpAppliquer(d, autre(cote), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, cote);
  return { d, a, c, declare, resout };
}

for (const mode of ['classique', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) for (const ciblee of [false, true]) {
  test(`${mode} ${cote} : ${ciblee ? 'attaque ciblée' : 'attaque à distance'} manquée est signalée une seule fois`, () => {
    const t = table(mode, cote); t.a.coupRapide = ciblee; t.a.distance = true;
    rpgReglerHasard(t.d, () => 0);
    assert.ok(t.declare().ok); assert.equal(t.d.combatAnimations?.some(e => e.type === 'attaque-ratee') ?? false, false);
    const r = t.resout(); assert.ok(r.ok, JSON.stringify(r));
    const signaux = t.d.combatAnimations.filter(e => e.type === 'attaque-ratee');
    assert.equal(signaux.length, 1); assert.equal(signaux[0].entiteId, t.a.id);
    assert.equal(t.c.pv, 10);
    if (mode !== 'pvp') {
      assert.deepEqual(r.resume.attaquesRatees.map(e => e.attaquantId), [t.a.id]);
      const retour = rpgMobaCombatFeedback(r.resume, [t.a, t.c], 42);
      assert.deepEqual(retour.miss, { [t.a.id]: { token: 42 } });
      assert.match(retour.annonce, /attaque (?:ciblée )?manquée/);
    } else {
      for (const spectateur of ['joueur', 'sorcier']) {
        const signal = rpgPvpVue(t.d, spectateur).combatAnimations.find(e => e.type === 'attaque-ratee');
        assert.equal(signal.entiteId, t.a.id);
        assert.equal(signal.cote, spectateur === 'joueur' ? cote : autre(cote));
      }
    }
  });
}
for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : aucune indication si le coup touche ou si l'attaque est annulée`, () => {
    const t = table(mode, 'joueur'); t.a.coupRapide = true; rpgReglerHasard(t.d, () => .99);
    assert.ok(t.declare().ok); assert.ok(t.resout().ok);
    assert.equal((t.d.combatAnimations ?? []).some(e => e.type === 'attaque-ratee'), false);
    const u = table(mode, 'joueur'); u.a.coupRapide = true; rpgReglerHasard(u.d, () => 0);
    assert.ok(u.declare().ok); u.c.infiltration = true; assert.ok(u.resout().ok);
    assert.equal((u.d.combatAnimations ?? []).some(e => e.type === 'attaque-ratee'), false);
  });
}
test('le combat historique respecte la probabilité de raté et le feedback distingue une annulation', () => {
  const t = table('classique', 'joueur'); t.a.coupRapide = true;
  rpgReglerHasard(t.d, () => 0);
  assert.ok(rpgLancerAttaque(t.d, 'joueur', [t.a.id], { [t.a.id]: [] }, null, [], { [t.a.id]: t.c.id }).ok);
  assert.equal((t.d.combatAnimations ?? []).filter(e => e.type === 'attaque-ratee').length, 0, 'Attaque ciblée historique est actuellement infaillible');
  assert.deepEqual(rpgMobaCombatFeedback({ coupsRapides: [{ attaquantId: 'a', rate: true, annule: true }] }, [], 1).miss, {});
});
test('le style doré reste en relief et lisible malgré le gris de l’engagement et le mouvement réduit', () => {
  const css = readFileSync(new URL('../src/games/rpg-miss.css', import.meta.url), 'utf8');
  assert.match(css, /color:\s*#ffe238/i); assert.match(css, /text-shadow:/); assert.match(css, /is-attacked\.is-miss[^}]*filter:\s*none\s*!important/s);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /\.rpg-battle\.is-reduced \.rpg-card__miss\s*\{\s*animation:\s*none/);
});
