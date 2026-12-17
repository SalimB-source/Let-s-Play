import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgAttaquerCreature, rpgLancerAttaque, rpgBlesserCreature, rpgLancerMagie, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { armureArme, defenseSansArmure } from '../src/games/rpgArmure.js';

const ARMURE = 'armure-de-cendres';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function scene(mode, defenseur = 'sorcier', cartePorteur = 'chien-du-guet') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['braise', 'sable'], sorcierCouleurs: ['braise', 'sable'], rng: () => .99 });
  Object.assign(d, { phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], manaChoixEnAttente: false, deck: Array(20).fill('chien-du-guet') });
  const poser = (c, id, slot = 0) => {
    d.tour = c; d[c].main = [id]; d[c].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[c] = false;
    const r = d.moba ? rpgMobaJouerCreature(d, c, id, 'left', slot) : rpgJouerCreature(d, c, id, null, { emplacement: slot });
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, pv: 12, def: 12, pvMax: 12, atk: 2, esquive: false, esquiveChance: 0 });
    return r.entite;
  };
  const b = poser(defenseur, cartePorteur);
  d[defenseur].main = [ARMURE];
  const equiper = d.moba ? rpgMobaJouerArme(d, defenseur, ARMURE, b.id) : rpgJouerArme(d, defenseur, ARMURE, b.id);
  assert.ok(equiper.ok, JSON.stringify(equiper));
  const cote = autre(defenseur), a = poser(cote, 'chien-du-guet');
  d.tour = cote;
  d.joueur.main = []; d.sorcier.main = [];
  return { d, a, b, cote, defenseur, poser };
}
function attaquer(s, mode) {
  const { d, a, b, cote } = s;
  if (mode === 'Direct') return rpgAttaquerCreature(d, cote, a.id, b.id);
  if (mode === 'Collectif') return rpgLancerAttaque(d, cote, [a.id], a.coupRapide ? {} : { [a.id]: [b.id] }, null, null, a.coupRapide ? { [a.id]: b.id } : null);
  const declarer = mode === 'Conquête' ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, b.id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: b.id })
      : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, b.id);
  assert.ok(declarer.ok, JSON.stringify(declarer));
  assert.ok(d[autre(cote)].creatures.find(e => e.id === b.id).arme, 'la fenêtre de réponse ne consomme pas le piège');
  return mode === 'Conquête' ? rpgMobaResoudreAttaqueIndividuelle(d, cote)
    : mode === 'PvP' ? rpgPvpAppliquer(d, autre(cote), { type: 'bloquer', blocages: {} })
      : rpgResoudreAttaqueIndividuelleClassique(d, cote);
}
const bris = d => (d.combatAnimations ?? []).filter(e => e.type === 'projectile-combat' && e.variante === 'bris');

for (const mode of ['Duel', 'PvP', 'Conquête', 'Direct', 'Collectif']) for (const defenseur of ['joueur', 'sorcier']) {
  test(`${mode} ${defenseur} : bris unique et 4 dégâts avant le combat, sans Contre-attaque`, () => {
    const s = scene(mode, defenseur), { d, a, b, cote } = s;
    const sorciers = [d.joueur.pv, d.sorcier.pv];
    assert.equal(b.contreAttaque, false);
    assert.deepEqual(armureArme(b), { max: 2, restant: 2 });
    a.pv = a.pvMax = a.def = 4;
    const pvPorteur = defenseSansArmure(b);
    const r = attaquer(s, mode); assert.ok(r.ok, JSON.stringify(r));
    const porteur = d[defenseur].creatures.find(e => e.id === b.id);
    assert.equal(porteur.arme, null);
    assert.equal(porteur.pv, pvPorteur, 'attaquant mort avant de blesser le porteur');
    assert.ok(!d[cote].creatures.some(e => e.id === a.id));
    assert.equal(d[defenseur].cimetiere.filter(id => id === ARMURE).length, 1);
    assert.equal(bris(d).length, 1);
    assert.deepEqual([d.joueur.pv, d.sorcier.pv], sorciers);
    assert.deepEqual(JSON.parse(JSON.stringify(bris(d))), bris(d));
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
    const vue = rpgPvpVue(d, defenseur);
    assert.equal(vue.joueur.creatures.find(e => e.id === b.id).arme, null);
  });
  test(`${mode} ${defenseur} : une créature survivante continue le combat, sans absorber avec l’armure brisée`, () => {
    const s = scene(mode, defenseur), { d, a, b } = s;
    const r = attaquer(s, mode); assert.ok(r.ok, JSON.stringify(r));
    const apresA = d[s.cote].creatures.find(e => e.id === a.id);
    const apresB = d[defenseur].creatures.find(e => e.id === b.id);
    assert.equal(apresA.pv, 6, '4 de l’armure et 2 de riposte normale');
    assert.equal(apresB.pv, 10, 'la réserve de 2 a disparu avant les 2 dégâts de combat');
    assert.equal(bris(d).length, 1);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) {
  test(`${mode} : même un tir raté fait éclater l’armure, sans déclencher la Contre-attaque`, () => {
    const s = scene(mode);
    s.a.distance = true;
    rpgReglerHasard(s.d, () => 0);
    const r = attaquer(s, mode); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(s.d.sorcier.creatures.find(e => e.id === s.b.id).pv, 12);
    assert.equal(s.d.joueur.creatures.find(e => e.id === s.a.id).pv, 8);
    assert.equal(bris(s.d).length, 1);
  });
}

test('aucun bris pour un sort, des dégâts de capacité ou une déclaration refusée', () => {
  const s = scene('Duel'); const { d, a, b } = s;
  rpgBlesserCreature(d, 'sorcier', b.id, 1, 'braise', null, 'effet-creature', a.carteId, { cote: 'joueur', id: a.id }, 'joueur');
  assert.ok(b.arme); assert.equal(bris(d).length, 0);
  const pvSorcier = d.joueur.pv;
  d.joueur.main = ['feux-de-kitsune'];
  const magie = rpgLancerMagie(d, 'joueur', 'feux-de-kitsune', b.id);
  assert.ok(magie.ok, JSON.stringify(magie));
  assert.ok(b.arme); assert.equal(d.joueur.pv, pvSorcier);
  a.ready = false;
  const avant = JSON.stringify(d);
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, b.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});

test('le porteur attaquant ne brise pas sa propre armure ; une Contre-attaque native est conservée', () => {
  const s = scene('Direct', 'joueur');
  assert.ok(rpgAttaquerCreature(s.d, 'joueur', s.b.id, s.a.id).ok);
  assert.ok(s.b.arme); assert.equal(bris(s.d).length, 0);
  const c = cardById(ARMURE);
  assert.equal(c.donne?.contreAttaque, undefined);
  assert.deepEqual(c.reactionAttaque, { type: 'bris-degats', amount: 4 });
  assert.deepEqual(c.bonus, { atk: 0, def: 2 });
  assert.doesNotMatch(c.text, /Contre-attaque/);
  assert.match(c.text, /se brise.*4 dégâts/);
});

test('nouvelle armure de feu sans casque et révision de cache dédiées, identité conservée', () => {
  assert.ok(readFileSync('public/cards/armure-de-cendres.jpg').length > 10000);
  assert.match(readFileSync('src/games/rpgCardArt.js', 'utf8'), /'armure-de-cendres': 'armure-sans-casque-v3'/);
  assert.equal(cardById(ARMURE).name, 'Armure de cendres');
  assert.equal(cardById(ARMURE).cost, 2);
});

test('la Contre-attaque imprimée de l’Orc reste après le bris de son armure', () => {
  const s = scene('Duel', 'sorcier', 'orc-des-cendres');
  assert.equal(s.b.contreAttaque, true);
  assert.ok(attaquer(s, 'Duel').ok);
  assert.equal(s.b.arme, null);
  assert.equal(s.b.contreAttaque, true);
});

test('piège automatique sur porteur étourdi et attaquant infiltré : aucun second bris', () => {
  const s = scene('Duel');
  s.b.etourdissementToursRestants = 1;
  s.a.infiltration = true;
  const r = attaquer(s, 'Duel'); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(s.b.arme, null);
  assert.equal(s.a.pv, 8);
  assert.equal(bris(s.d).length, 1);
});

test('les protections préviennent les dégâts mais ne réparent pas l’armure consommée', () => {
  for (const protection of ['bouclier', 'bouclierLumiere']) {
    const s = scene('Duel');
    s.a[protection] = 1;
    s.a.distance = true;
    assert.ok(attaquer(s, 'Duel').ok);
    assert.equal(s.a.pv, 12);
    assert.equal(s.b.arme, null);
    assert.equal(bris(s.d).length, 1);
  }
});

test('le remplacement ne déclenche pas le piège et ne guérit aucune blessure', () => {
  const s = scene('Duel');
  rpgBlesserCreature(s.d, 'sorcier', s.b.id, 3);
  const propre = defenseSansArmure(s.b);
  s.d.tour = 'sorcier'; s.d.sorcier.main = ['takouba-des-pistes'];
  const r = rpgJouerArme(s.d, 'sorcier', 'takouba-des-pistes', s.b.id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(defenseSansArmure(s.b), propre);
  assert.equal(s.a.pv, 12);
  assert.equal(bris(s.d).length, 0);
  assert.equal(s.d.sorcier.cimetiere.filter(id => id === ARMURE).length, 1);
});

test('collectif : une répartition invalide ne brise pas le piège et une armure n’explose qu’une fois', () => {
  const s = scene('Collectif');
  const c = s.poser('sorcier', 'chien-du-guet', 1);
  s.d.tour = 'joueur';
  const avant = JSON.stringify(s.d);
  const invalide = rpgLancerAttaque(s.d, 'joueur', [s.a.id], { [s.a.id]: [s.b.id, c.id] }, { [s.a.id]: { [s.b.id]: 99 } });
  assert.equal(invalide.ok, false); assert.equal(invalide.raison, 'repartition');
  assert.equal(JSON.stringify(s.d), avant);
  const a2 = s.poser('joueur', 'chien-du-guet', 1);
  s.d.tour = 'joueur';
  const valide = rpgLancerAttaque(s.d, 'joueur', [s.a.id, a2.id], { [s.a.id]: [s.b.id] });
  assert.ok(valide.ok, JSON.stringify(valide));
  assert.equal(bris(s.d).length, 1);
});

test('aperçu : nouvelle illustration, règle de bris lisible et aucune icône Contre-attaque', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte: cardById(ARMURE), variante: 'catalogue' })));
    const doc = dom.window.document;
    assert.match(doc.querySelector('.rpg-hover-card-preview__face > img').getAttribute('src'), /armure-de-cendres\.jpg.*armure-sans-casque-v3/);
    assert.match(doc.body.textContent, /se brise.*4 dégâts/);
    assert.doesNotMatch(doc.body.textContent, /Contre-attaque/);
    assert.equal(doc.querySelector('[data-effet="contreAttaque"]'), null);
    dom.window.close();
  } finally { await vite.close(); }
});
