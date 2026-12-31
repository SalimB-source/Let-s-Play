import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_NATURE_CARTES, RPG_TOUR_SAUVAGE_DECKS } from '../src/games/rpgToursMondeSauvage.js';
import { effetsDetailles, EFFET_ICONE, iconePourLigne } from '../src/games/effetIcons.js';
import { plaqueEffet, teinteEffet, pierreEffet, PLAQUE_PIERRES } from '../src/games/effetPlaques.js';
import { rpgAfflictionsVisuelles } from '../src/games/rpgAfflictionsVisuelles.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import * as duel from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';

const PORTEUSES = ['herboriste-des-marais', 'cueilletteuse-de-lichens', 'gardienne-des-marais'];
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(conquete, cote = 'joueur') {
  const deck = Array(20).fill('chien-du-guet');
  const d = (conquete ? moba.rpgMobaNouveauDuel : duel.rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, tour: cote, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id, slot = 0) {
  const tour = d.tour; d.tour = cote;
  d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? moba.rpgMobaJouerCreature(d, cote, id, 'left', slot) : duel.rpgJouerCreature(d, cote, id);
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  return r.entite;
}
function attaque(d, cote, a, c) {
  Object.assign(a, { ready: true, attaquee: false, malInvocation: false, interditePremierTour: false });
  if (d.moba) {
    assert.ok(moba.rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, c?.id ?? null).ok);
    const r = moba.rpgMobaResoudreAttaqueIndividuelle(d, cote);
    assert.ok(r.ok, JSON.stringify(r));
  } else assert.ok(duel.rpgLancerAttaque(d, cote, [a.id], c ? { [a.id]: [c.id] } : {}).ok);
}
function scene(conquete, cote = 'joueur', cibleId = 'chien-du-guet') {
  const d = partie(conquete, cote);
  const a = poser(d, cote, 'cueilletteuse-de-lichens');
  const c = poser(d, autre(cote), cibleId);
  Object.assign(c, { atk: 4, def: 10, pv: 10, pvMax: 10 });
  Object.assign(a, { def: 20, pv: 20, pvMax: 20 });
  return { d, a, c };
}
function finTour(d) {
  if (!d.moba) { duel.rpgFinDeTour(d); return; }
  const cote = d.tour;
  const r = moba.rpgMobaTerminerTour(d, cote);
  assert.ok(r.ok, JSON.stringify(r));
  const fin = moba.rpgMobaPasserFinDeTour(d, autre(cote));
  assert.ok(fin.ok, JSON.stringify(fin));
}
const stats = e => [e.atk, e.def, e.pv, e.pvMax];

test('Dégradation est ajoutée à trois créatures de la Sylve, sans remplacer leurs autres capacités', () => {
  assert.deepEqual(RPG_NATURE_CARTES.filter(c => c.degradation).map(c => c.id), PORTEUSES);
  assert.deepEqual(PORTEUSES.map(id => { const c = cardById(id); return [c.cost, c.atk, c.def]; }), [[2, 1, 3], [3, 2, 2], [5, 3, 5]]);
  assert.equal(cardById(PORTEUSES[0]).arrivee.type, 'debuff');
  assert.equal(cardById(PORTEUSES[1]).natureSauvage, true);
  assert.equal(cardById(PORTEUSES[2]).bouclierInitial, true);
  for (const id of PORTEUSES) {
    assert.equal(cardById(id).aiOnly, true);
    const p = effetsDetailles(cardById(id)).pastilles.find(p => p.cle === 'degradation');
    assert.match(p.description, /blesse une créature.*-1\/-1.*début.*deux prochains tours/);
    assert.match(p.description, /renouvelle.*sans cumuler/);
    assert.match(p.description, /sans descendre sous 1 PV ni 1 de défense/);
  }
  for (const id of ['sylve-eclaireuse', 'sylve-gardiennes', 'sylve-ancien']) {
    assert.ok(RPG_TOUR_SAUVAGE_DECKS[id].some(id => PORTEUSES.includes(id)), id);
  }
});

test('même symbole que Poison, mais pierre rouge pour le mot-clé et l’affliction', () => {
  for (const cle of ['degradation', 'degradationActive']) {
    assert.equal(EFFET_ICONE[cle], EFFET_ICONE.poison);
    assert.equal(plaqueEffet(cle).pierre, 'braise');
    assert.deepEqual(teinteEffet(cle), PLAQUE_PIERRES.braise);
    assert.match(pierreEffet(cle), /fill="#a8282d"/);
  }
  assert.equal(plaqueEffet('poison').pierre, 'venin');
  assert.equal(plaqueEffet('poisonActif').pierre, 'venin');
  assert.equal(iconePourLigne(cardById(PORTEUSES[0]), 'Dégradation.'), 'degradation');
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const nom = `${conquete ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${nom} : -1/-1 à chacun des deux débuts de tour de la victime, et pas de troisième dose`, () => {
    const { d, a, c } = scene(conquete, cote);
    attaque(d, cote, a, c);
    assert.deepEqual(c.degradation, { toursRestants: 2, sourceCarteId: a.carteId, sourceCote: cote, sourceCreatureId: a.id });
    assert.deepEqual(stats(c), [4, 8, 8, 10], 'la blessure n’applique pas le malus immédiatement');
    finTour(d);
    assert.equal(d.tour, autre(cote));
    assert.deepEqual(stats(c), [3, 7, 7, 9]);
    assert.equal(c.degradation.toursRestants, 1);
    finTour(d);
    assert.deepEqual(stats(c), [3, 7, 7, 9], 'aucun tic au tour de la source');
    finTour(d);
    assert.deepEqual(stats(c), [2, 6, 6, 8]);
    assert.equal(c.degradation, null);
    finTour(d); finTour(d);
    assert.deepEqual(stats(c), [2, 6, 6, 8], 'les pertes restent, mais le compte à rebours est terminé');
    if (conquete) assert.ok(moba.rpgMobaPlacementCoherent(d));
  });

  test(`${nom} : une nouvelle blessure renouvelle la durée sans doubler le malus`, () => {
    const { d, a, c } = scene(conquete, cote);
    attaque(d, cote, a, c);
    finTour(d); finTour(d);
    const seconde = poser(d, cote, PORTEUSES[2], 1);
    Object.assign(seconde, { def: 20, pv: 20, pvMax: 20 });
    attaque(d, cote, seconde, c);
    assert.equal(c.degradation.toursRestants, 2);
    assert.equal(c.degradation.sourceCreatureId, seconde.id, 'la dernière source signe les futures doses');
    const avant = stats(c);
    finTour(d);
    assert.deepEqual(stats(c), avant.map(n => n - 1));
  });

  test(`${nom} : Dégradation laisse la victime à 1 PV sans déclencher Nature sauvage`, () => {
    const { d, a, c } = scene(conquete, cote);
    Object.assign(c, { atk: 0, pv: 4, def: 4, pvMax: 4 });
    attaque(d, cote, a, c);
    const avant = stats(a);
    finTour(d);
    assert.equal(c.pv, 1);
    assert.deepEqual(stats(a), avant);
    finTour(d); finTour(d);
    assert.ok(d[autre(cote)].creatures.includes(c));
    assert.deepEqual(stats(c), [0, 1, 1, 2]);
    assert.equal(c.degradation, null, 'la durée expire aussi quand le plancher empêche de perdre des PV');
    assert.equal(d[autre(cote)].cimetiere.filter(id => id === c.carteId).length, 0);
    assert.deepEqual(stats(a), avant, 'pas de mise à mort, donc aucun bonus Nature sauvage');
    if (conquete) assert.ok(moba.rpgMobaPlacementCoherent(d));
  });

  test(`${nom} : la mort de la source n’efface pas les doses, et le Silence ne les soigne pas`, () => {
    const { d, a, c } = scene(conquete, cote);
    Object.assign(a, { def: 1, pv: 1, pvMax: 1 });
    attaque(d, cote, a, c);
    assert.ok(!d[cote].creatures.includes(a));
    c.silence = true;
    c.bouclier = 1; c.esquiveChanceSite = 1; c.esquiveChance = 1;
    finTour(d);
    assert.deepEqual(stats(c), [3, 7, 7, 9]);
    assert.equal(c.bouclier, 1, 'une dose installée n’est pas un nouvel effet ciblé');
  });

  test(`${nom} : une attaque esquivée n’inocule pas Dégradation`, () => {
    const { d, a, c } = scene(conquete, cote, 'onna-musha-des-cendres');
    duel.rpgReglerHasard(d, () => 0);
    attaque(d, cote, a, c);
    assert.equal(c.degradation, null);
  });

  test(`${nom} : le Silence de la porteuse empêche l’inoculation`, () => {
    const { d, a, c } = scene(conquete, cote);
    a.silence = true;
    assert.equal(rpgCarteEvolution(cardById(a.carteId), a).degradation, null);
    attaque(d, cote, a, c);
    assert.equal(c.degradation, null);
  });
}

test('Poison et Dégradation coexistent, chacun avec son compte à rebours', () => {
  const { d, a, c } = scene(false);
  attaque(d, 'joueur', a, c);
  c.poison = { degats: 1, toursRestants: 2, sourceCarteId: 'scorpion-du-seuil', sourceCote: 'joueur' };
  assert.deepEqual(rpgAfflictionsVisuelles(c), ['poison', 'degradation']);
  finTour(d);
  assert.deepEqual(stats(c), [3, 6, 6, 9]);
  assert.equal(c.poison.toursRestants, 1);
  assert.equal(c.degradation.toursRestants, 1);
  finTour(d); finTour(d);
  assert.deepEqual(stats(c), [2, 4, 4, 8]);
  assert.deepEqual(rpgAfflictionsVisuelles(c), []);
});

test('une attaque sans blessure et une blessure mortelle ne laissent pas de dose', () => {
  for (const atk of [0, 20]) {
    const { d, a, c } = scene(false);
    a.atk = atk;
    attaque(d, 'joueur', a, c);
    assert.equal(c.degradation, null);
  }
});

test('le retour en main puis une nouvelle invocation effacent doses et malus acquis', () => {
  const { d, a, c } = scene(false);
  attaque(d, 'joueur', a, c);
  finTour(d); finTour(d);
  const sonneur = poser(d, 'joueur', 'sonneur-fele', 1);
  const r = duel.rpgActiverCapacite(d, 'joueur', sonneur.id, c.id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.ok(!d.sorcier.creatures.includes(c));
  assert.ok(d.sorcier.main.includes(c.carteId));
  finTour(d);
  const nouvelle = poser(d, 'sorcier', c.carteId);
  assert.notEqual(nouvelle.id, c.id);
  assert.equal(nouvelle.degradation, null);
  assert.deepEqual(nouvelle.degradationMalus, { atk: 0, def: 0 });
  assert.deepEqual(stats(nouvelle), [2, 2, 2, 2]);
});

test('l’attaque ne descend jamais sous 0 pendant les deux doses', () => {
  const { d, a, c } = scene(false);
  c.atk = 0;
  attaque(d, 'joueur', a, c);
  finTour(d); finTour(d); finTour(d);
  assert.equal(c.atk, 0);
  assert.equal(c.degradationMalus.atk, 0, 'le carnet conserve uniquement les pertes réellement appliquées');
});

test('Dégradation s’inocule aussi en ripostant, mais pas en frappant le sorcier', () => {
  const { d, a, c } = scene(false);
  d.tour = 'sorcier';
  attaque(d, 'sorcier', c, a);
  assert.equal(c.degradation.sourceCreatureId, a.id, 'la défenseuse dégrade son attaquante');
  assert.equal(a.degradation, null);
  const vide = partie(false), porteuse = poser(vide, 'joueur', 'cueilletteuse-de-lichens');
  attaque(vide, 'joueur', porteuse, null);
  assert.equal(vide.sorcier.degradation, undefined);
});

test('une parade de lumière bloque l’inoculation', () => {
  const { d, a, c } = scene(false);
  c.bouclierLumiere = true;
  attaque(d, 'joueur', a, c);
  assert.equal(c.degradation, null);
  assert.equal(c.pv, 10);
});

test('l’Herboriste conserve son arrivée ciblée en Conquête avec Dégradation', () => {
  const d = partie(true), cible = poser(d, 'sorcier', 'dune-marchante');
  poser(d, 'joueur', 'herboriste-des-marais');
  assert.equal(d.arriveeEnAttente.carteId, 'herboriste-des-marais');
  assert.ok(moba.rpgMobaResoudreArrivee(d, 'joueur', cible.id).ok);
  if (d.effetCreatureEnAttente) assert.ok(moba.rpgMobaPasserEffetCreature(d, 'sorcier').ok);
  assert.deepEqual(stats(cible), [1, 3, 3, 3]);
  assert.equal(cible.degradation, null, 'son arrivée ne devient pas une attaque');
});

test('un vrai Silence ne restaure pas le -1/-1 déjà perdu et ne retire pas la dose suivante', () => {
  const d = partie(false), a = poser(d, 'joueur', 'cueilletteuse-de-lichens'), c = poser(d, 'sorcier', 'dune-marchante');
  a.atk = 1;
  attaque(d, 'joueur', a, c);
  finTour(d); finTour(d);
  const avant = stats(c);
  d.joueur.main.push('professeure-du-temps');
  assert.ok(duel.rpgJouerCreature(d, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true }).ok);
  assert.ok(duel.rpgResoudreArriveeCiblee(d, 'joueur', c.id).ok);
  assert.equal(c.silence, true);
  assert.deepEqual(stats(c), avant);
  assert.equal(c.degradation.toursRestants, 1);
  finTour(d);
  assert.deepEqual(stats(c), avant.map(n => Math.max(0, n - 1)));
  assert.equal(c.degradation, null);
});

test('la vue inversée conserve la source de Dégradation du bon côté', async () => {
  const { retournerPartie } = await import('../src/games/rpgPvp.js');
  const { d, a, c } = scene(false);
  attaque(d, 'joueur', a, c);
  const vue = structuredClone(d);
  retournerPartie(vue);
  assert.equal(vue.joueur.creatures[0].degradation.sourceCote, 'sorcier');
  assert.equal(vue.joueur.creatures[0].degradation.sourceCreatureId, a.id);
  retournerPartie(vue);
  assert.deepEqual(vue.sorcier.creatures[0].degradation, c.degradation);
});

test('la prévision du combat annonce Dégradation sans muter la vraie partie', async () => {
  const { prevoirAttaque, nommerEtats } = await import('../src/games/rpgApercuAttaque.js');
  const { d, a, c } = scene(false);
  const avant = JSON.stringify(d);
  const issue = prevoirAttaque(d, 'joueur', a.id, c.id);
  assert.ok(issue);
  assert.ok(issue.cible.gagnes.includes('degradation'));
  assert.deepEqual(nommerEtats(['degradation']), ['Dégradation']);
  assert.equal(JSON.stringify(d), avant);
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${conquete ? 'Conquête' : 'Duel'} ${cote} : une victime déjà à 1 PV survit aux deux doses sans être soignée`, () => {
    for (const maximum of [1, 8]) {
      const { d, a, c } = scene(conquete, cote);
      attaque(d, cote, a, c);
      Object.assign(c, { atk: 1, def: 1, pv: 1, pvMax: maximum });
      const porteuseAvant = stats(a);
      finTour(d);
      assert.deepEqual(stats(c), [0, 1, 1, Math.max(1, maximum - 1)]);
      assert.equal(c.degradation.toursRestants, 1);
      finTour(d); finTour(d);
      assert.deepEqual(stats(c), [0, 1, 1, Math.max(1, maximum - 2)]);
      assert.equal(c.degradation, null);
      assert.ok(d[autre(cote)].creatures.includes(c));
      assert.deepEqual(stats(a), porteuseAvant);
      if (conquete) assert.ok(moba.rpgMobaPlacementCoherent(d));
    }
  });
}

test('la protection non mortelle de Dégradation ne rend pas Poison non mortel', () => {
  const { d, a, c } = scene(false);
  attaque(d, 'joueur', a, c);
  c.def = c.pv = 1;
  c.poison = { degats: 1, toursRestants: 2, sourceCarteId: 'scorpion-du-seuil', sourceCote: 'joueur' };
  finTour(d);
  assert.ok(!d.sorcier.creatures.includes(c));
  assert.ok(d.sorcier.cimetiere.includes(c.carteId));
});
