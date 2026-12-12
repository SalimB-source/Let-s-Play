import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById, cardCopyLimit, carteEstArme, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEffetsReponseDisponibles, rpgCiblesReponseAttaque, rpgActiverEffetReponse,
  rpgActiverCapacite, rpgPeutAttaquer, rpgSorcierMagieRapide, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverEffetReponse, rpgMobaPlacementCoherent,
  rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaPeutRepondreAttaque } from '../src/games/rpgMobaReponseAttaque.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { estDefenseur, cibleAttaquePermiseDefenseur } from '../src/games/rpgDefenseur.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
const ARCHONTE = 'archonte-du-sablier-noir';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true,
    joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: autre(side), phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  return d;
}
function poser(d, side, id, slot = 0, lane = 'left') {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot, {}) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); d.tour = tour;
  return r.entite;
}
function scene(mode, side = 'joueur') {
  const d = partie(mode, side), adv = autre(side);
  const s = poser(d, side, ARCHONTE);
  const a = poser(d, adv, 'chien-du-guet');
  const c = poser(d, adv, 'chien-du-guet', mode === 'Conquête' ? 0 : 3, 'right');
  a.ready = true; a.malInvocation = false;
  const r = d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, adv, a.id, s.id)
    : rpgDeclarerAttaqueIndividuelleClassique(d, adv, a.id, s.id);
  assert.ok(r.ok, JSON.stringify(r));
  return { d, s, a, c, adv };
}
function activer(d, mode, side, s, id) {
  return mode === 'Conquête' ? rpgMobaActiverEffetReponse(d, side, s.id, { cibleId: id })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer-reponse', entiteId: s.id, cibleId: id })
      : rpgActiverEffetReponse(d, side, s.id, { cibleId: id });
}

test('chaque arme est singleton, pas les créatures communes', () => {
  const armes = RPG_DUEL_CARDS.filter(carteEstArme);
  assert.ok(armes.length > 10);
  for (const c of armes) assert.equal(cardCopyLimit(c), 1, c.id);
  assert.equal(cardCopyLimit(cardById('chien-du-guet')), 2);
});
test('Archonte : plus d’arrivée, texte de réponse sans restriction de colonne', () => {
  const carte = cardById(ARCHONTE);
  assert.equal(carte.arrivee, undefined);
  assert.equal(carte.activation.effet.amount, 3);
  assert.match(texteActivation(carte), /déclaration.*attaque.*3 dégâts.*sans limite de portée/);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : réponse dès l’arrivée sur une autre créature, hors voie/portée`, () => {
    const { d, s, a, c } = scene(mode, side);
    assert.ok(s.malInvocation || !s.ready);
    assert.deepEqual(rpgEffetsReponseDisponibles(d, side).map(e => e.id), [s.id]);
    assert.ok(rpgCiblesReponseAttaque(d, side, s.id).includes(c.id));
    if (d.moba) assert.equal(rpgMobaPeutRepondreAttaque(d, side), true, 'ne pas résoudre automatiquement');
    c.pv = c.def = c.pvMax = 10;
    const combat = JSON.stringify(d.combatDeclare), pv = a.pv;
    const r = activer(d, mode, side, s, c.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(c.pv, 7); assert.equal(a.pv, pv);
    const orbes = d.combatAnimations.filter(e => e.type === 'projectile-combat' && e.variante === 'orbe-chaos');
    assert.equal(orbes.length, 1, 'un orbe par réponse réussie, y compris IA et PvP');
    assert.equal(orbes[0].source.entiteId, s.id); assert.equal(orbes[0].cible.entiteId, c.id);
    assert.equal(JSON.stringify(d.combatDeclare), combat);
    assert.equal(rpgEffetsReponseDisponibles(d, side).length, 0);
    assert.equal(activer(d, mode, side, s, a.id).ok, false);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : éliminer l’attaquant annule sa frappe sans dégâts au sorcier`, () => {
    const { d, s, a, adv } = scene(mode, side), pv = s.pv;
    const hp = JSON.stringify(d.moba?.lanes.map(l => l.hp) ?? [d.joueur.pv, d.sorcier.pv]);
    assert.ok(activer(d, mode, side, s, a.id).ok);
    assert.ok(!d[adv].creatures.some(e => e.id === a.id));
    const r = d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, adv) : rpgResoudreAttaqueIndividuelleClassique(d, adv);
    assert.ok(r.ok, JSON.stringify(r)); assert.ok(r.annule);
    assert.equal(s.pv, pv); assert.equal(d.combatDeclare, null);
    assert.equal(JSON.stringify(d.moba?.lanes.map(l => l.hp) ?? [d.joueur.pv, d.sorcier.pv]), hp);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : cibles falsifiées/infiltrées refusées sans consommation`, () => {
    const { d, s, a, c } = scene(mode, side); c.infiltration = true;
    for (const id of [null, 'inconnu', s.id, c.id]) assert.equal(activer(d, mode, side, s, id).ok, false);
    assert.equal((d.combatAnimations ?? []).filter(e => e.variante === 'orbe-chaos').length, 0, 'pas de tir sur un refus');
    assert.ok(!d[side].creatures.find(e => e.id === s.id).activationUtiliseeMatch);
    assert.ok(activer(d, mode, side, s, a.id).ok);
  });
  test(`${mode} ${side} : Défenseur ne peut attaquer aucune cible`, () => {
    const d = partie(mode, side); d.tour = side;
    const s = poser(d, side, 'chevalier-reptile-du-sel'), cible = poser(d, autre(side), 'chien-du-guet');
    s.ready = true; s.malInvocation = false;
    assert.ok(estDefenseur(s)); assert.equal(rpgPeutAttaquer(s), false);
    for (const c of [null, cible, { ...cible, distance: true }]) assert.equal(cibleAttaquePermiseDefenseur(s, c), false);
    const r = d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, s.id, cible.id)
      : rpgDeclarerAttaqueIndividuelleClassique(d, side, s.id, cible.id);
    assert.equal(r.ok, false);
  });
}
test('pas de réponse pendant une phase ordinaire ni via une activation normale', () => {
  const { d, s, a } = scene('Duel');
  d.fenetreReponse = false; d.combatDeclare = null; d.phase = 'principale'; d.tour = 'joueur';
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur'), []);
  assert.equal(rpgActiverCapacite(d, 'joueur', s.id, a.id).ok, false);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', s.id, { cibleId: a.id }).ok, false);
});
test('étourdissement interdit la réponse, pas le mal d’invocation', () => {
  const { d, s } = scene('Duel');
  s.etourdissementToursRestants = 1;
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur'), []);
});
test('l’IA répond à la déclaration en éliminant l’attaquant', () => {
  const { d, a } = scene('Duel', 'sorcier');
  a.atk = 8; // Menace réelle : sans réponse, l'Archonte serait détruit.
  rpgReglerHasard(d, () => .99);
  assert.ok(rpgSorcierMagieRapide(d)?.reponseAttaque);
  assert.ok(!d.joueur.creatures.some(e => e.id === a.id));
});
test('les deux plateaux affichent la même annonce et le sélecteur, sans saut automatique', () => {
  const component = readFileSync(new URL('../src/games/RpgReponseAttaque.jsx', import.meta.url), 'utf8');
  assert.match(component, /La créature.*déclare une attaque/);
  assert.match(component, /rpgCiblesReponseAttaque/);
  for (const page of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) {
    const code = readFileSync(new URL(`../src/games/${page}`, import.meta.url), 'utf8');
    assert.equal((code.match(/<RpgReponseAttaque/g) ?? []).length, 1);
  }
});

test('une cible protégée est refusée ; un bouclier absorbe la réponse et la consomme', () => {
  const { d, s, c } = scene('Duel');
  c.protectionSorts = true;
  assert.equal(rpgActiverEffetReponse(d, 'joueur', s.id, { cibleId: c.id }).ok, false);
  assert.ok(!s.activationUtiliseeMatch);
  c.protectionSorts = false; c.bouclier = 1;
  const pv = c.pv;
  assert.ok(rpgActiverEffetReponse(d, 'joueur', s.id, { cibleId: c.id }).ok);
  assert.equal(c.pv, pv); assert.ok(!c.bouclier); assert.ok(s.activationUtiliseeMatch);
});
test('sans réponse utilisée, la déclaration suit sa résolution normale', () => {
  const { d, s, a } = scene('Duel');
  a.atk = 1; s.esquive = false; s.esquiveChance = 0;
  const pv = s.pv;
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'sorcier').ok);
  assert.equal(s.pv, pv - 1); assert.ok(!s.activationUtiliseeMatch);
});
test('la suspension de Défenseur permet toujours au chevalier d’attaquer', () => {
  const d = partie('Duel');
  const s = poser(d, 'joueur', 'chevalier-reptile-du-sel');
  s.ready = true; s.malInvocation = false; s.defenseurSuspendu = true;
  assert.equal(rpgPeutAttaquer(s), true);
  delete s.defenseurSuspendu;
  assert.equal(rpgPeutAttaquer(s), false);
});
test('l’atelier refuse la deuxième même arme mais autorise une arme distincte', async () => {
  const { peutAjouterCarte } = await import('../src/games/rpgDeckBuilder.js');
  const [a, b] = RPG_DUEL_CARDS.filter(carteEstArme);
  assert.equal(peutAjouterCarte(a.id, [a.id]).ok, false);
  assert.match(peutAjouterCarte(a.id, [a.id]).raison, /chaque arme/);
  assert.equal(peutAjouterCarte(b.id, [a.id]).ok, true);
});

test('le panneau rendu réunit annonce, cible non attaquante et refus explicite', async () => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Panel } = await vite.ssrLoadModule('/src/games/RpgReponseAttaque.jsx');
    const { d, s, a, c } = scene('Duel');
    c.name = 'Autre cible éloignée';
    const html = renderToStaticMarkup(createElement(Panel, { duel: d, sources: [s], onActiver() {}, onPasser() {} }));
    assert.ok(html.includes(`La créature ${a.name} déclare une attaque.`));
    assert.match(html, /Orbe du chaos/);
    assert.match(html, /Autre cible éloignée/);
    assert.match(html, /Ne pas utiliser et résoudre l’attaque/);
    assert.equal((html.match(/<button/g) ?? []).length, 3, 'deux cibles distinctes et passer');
  } finally { await vite.close(); }
});
