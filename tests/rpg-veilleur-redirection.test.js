import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverEffetReponse, rpgEffetsReponseDisponibles, rpgCiblesReponseAttaque,
  rpgChoisirCibleReponseAttaque, rpgSorcierMagieRapide, rpgFinDeTour, rpgActiverCapacite, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle,
  rpgMobaActiverEffetReponse, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaPeutRepondreAttaque } from '../src/games/rpgMobaReponseAttaque.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
const ID = 'veilleur-du-dernier-crepuscule';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function poser(d, side, id, slot, lane) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, JSON.stringify(r)); d.tour = tour;
  return r.entite;
}
function scene(mode, side) {
  const adv = autre(side);
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true,
    modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], rng: () => .99 });
  Object.assign(d, { tour: adv, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  const v = poser(d, side, ID, mode === 'Conquête' ? 0 : 3, 'right');
  const cible = poser(d, side, 'chien-du-guet', 0, 'left');
  const a = poser(d, adv, 'ashigaru-des-braises', 0, 'left');
  Object.assign(a, { ready: true, malInvocation: false, atk: 3, pv: 20, pvMax: 20, def: 20 });
  for (const e of [v, cible, a]) { e.esquive = false; e.esquiveChance = 0; }
  const r = d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, adv, a.id, cible.id)
    : rpgDeclarerAttaqueIndividuelleClassique(d, adv, a.id, cible.id);
  assert.ok(r.ok, JSON.stringify(r));
  return { d, v, a, cible, adv };
}
function activer(d, mode, side, id, cibleId = undefined) {
  return mode === 'Conquête' ? rpgMobaActiverEffetReponse(d, side, id, { cibleId })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer-reponse', entiteId: id, cibleId })
      : rpgActiverEffetReponse(d, side, id, { cibleId });
}
function resoudre(d, adv) {
  return d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, adv) : rpgResoudreAttaqueIndividuelleClassique(d, adv);
}
test('profil du Veilleur inchangé, contre-effet remplacé et texte complet', () => {
  const c = cardById(ID);
  assert.deepEqual([c.cost, c.atk, c.def, c.defenseur, c.contreAttaque], [4, 3, 3, true, true]);
  assert.equal(c.activation.effet.type, 'redirection-attaque');
  assert.match(texteActivation(c), /À distance.*autre de vos créatures.*redirigez.*\+0\/\+2.*avant le combat/);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : interception hors portée et +0/+2 AVANT les blessures, riposte conservée`, () => {
    const { d, v, a, cible, adv } = scene(mode, side);
    const pvCible = cible.pv, attaque = v.atk, position = v.emplacement, voie = v.mobaLane;
    assert.ok(v.malInvocation, 'réponse possible dès la pose');
    assert.deepEqual(rpgCiblesReponseAttaque(d, side, v.id), [v.id]);
    assert.ok(rpgEffetsReponseDisponibles(d, side).some(e => e.id === v.id));
    if (d.moba) assert.equal(rpgMobaPeutRepondreAttaque(d, side), true);
    assert.ok(activer(d, mode, side, v.id).ok);
    const visuel = d.combatAnimations.filter(e => e.type === 'projectile-combat' && e.effetVisuel === 'interception');
    assert.equal(visuel.length, 1);
    assert.equal(visuel[0].cible.entiteId, v.id);
    assert.deepEqual(JSON.parse(JSON.stringify(visuel)), visuel);
    assert.deepEqual([v.atk, v.def, v.pv, v.pvMax], [attaque, 5, 5, 5]);
    assert.equal(d.combatDeclare.cibleIndividuelle.cibleId, v.id);
    assert.equal(d.combatDeclare.ciblesAttaque[a.id], v.id);
    assert.equal(v.emplacement, position); assert.equal(v.mobaLane, voie);
    assert.equal(activer(d, mode, side, v.id).ok, false, 'une fois par présence');
    // Le protocole restaure ses entités après une intention refusée.
    const vivant = d[side].creatures.find(e => e.id === v.id);
    const r = resoudre(d, adv); assert.ok(r.ok, JSON.stringify(r)); assert.ok(!r.annule);
    assert.equal(d[side].creatures.find(e => e.id === cible.id).pv, pvCible);
    assert.equal(vivant.pv, 2, 'le renfort permet de survivre au tir de 3');
    assert.equal(d[adv].creatures.find(e => e.id === a.id).pv, 17, 'Contre-attaque fonctionne après la réponse');
    assert.equal(d.combatDeclare, null);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : pas de réponse à la mêlée, au tir direct ou à un tir sur lui-même`, () => {
    for (const cas of ['melee', 'direct', 'soi']) {
      const { d, v, a } = scene(mode, side);
      if (cas === 'melee') a.distance = false;
      else d.combatDeclare.cibleIndividuelle.cibleId = cas === 'soi' ? v.id : null;
      assert.ok(!rpgEffetsReponseDisponibles(d, side).some(e => e.id === v.id), cas);
      assert.equal(activer(d, mode, side, v.id).ok, false, cas);
      assert.ok(!d[side].creatures.find(e => e.id === v.id).activationUtiliseeMatch);
    }
  });
  test(`${mode} ${side} : cible falsifiée et étourdissement refusés, sans bonus gratuit`, () => {
    const { d, v, a } = scene(mode, side);
    assert.equal(activer(d, mode, side, v.id, a.id).ok, false);
    const source = d[side].creatures.find(e => e.id === v.id);
    source.etourdissementToursRestants = 1;
    assert.equal(activer(d, mode, side, v.id).ok, false);
    assert.equal(d[side].creatures.find(e => e.id === v.id).pvMax, 3);
    assert.ok(!d[side].creatures.find(e => e.id === v.id).activationUtiliseeMatch);
  });
  test(`${mode} ${side} : disparition du Veilleur après interception annule sans frapper la cible initiale`, () => {
    const { d, v, cible, adv } = scene(mode, side), pv = cible.pv;
    assert.ok(activer(d, mode, side, v.id).ok);
    const visuel = d.combatAnimations.filter(e => e.type === 'projectile-combat' && e.effetVisuel === 'interception');
    assert.equal(visuel.length, 1);
    assert.equal(visuel[0].cible.entiteId, v.id);
    assert.deepEqual(JSON.parse(JSON.stringify(visuel)), visuel);
    d[side].creatures = d[side].creatures.filter(e => e.id !== v.id);
    if (d.moba) for (const l of d.moba.lanes) l.slots[side] = l.slots[side].map(id => id === v.id ? null : id);
    const r = resoudre(d, adv); assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.annule, true);
    assert.equal(cible.pv, pv);
  });
}
test('le renfort est retiré à la fin du tour, sans bonus permanent', () => {
  const { d, v } = scene('Duel', 'joueur');
  assert.ok(rpgActiverEffetReponse(d, 'joueur', v.id).ok);
  assert.equal(v.pvMax, 5);
  d.combatDeclare = null; d.fenetreReponse = false; d.phase = 'principale';
  rpgFinDeTour(d);
  assert.equal(v.pvMax, 3); assert.equal(v.pv, 3); assert.equal(v.def, 3);
});
test('l’IA intercepte et sa réponse ne peut plus contrer un effet de créature', () => {
  const { d, v } = scene('Duel', 'sorcier');
  assert.equal(rpgChoisirCibleReponseAttaque(d, 'sorcier', v.id), v.id);
  assert.ok(rpgSorcierMagieRapide(d)?.redirection);
  const autreScene = scene('Duel', 'joueur');
  autreScene.d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'ashigaru-des-braises', type: 'arrivee' };
  assert.deepEqual(rpgEffetsReponseDisponibles(autreScene.d, 'joueur'), []);
  assert.equal(rpgActiverCapacite(autreScene.d, 'joueur', autreScene.v.id).ok, false);
});
test('redirection sérialisée résolue sans appliquer de nouveau la portée normale', () => {
  const { d, v, adv } = scene('Duel', 'joueur');
  assert.ok(rpgActiverEffetReponse(d, 'joueur', v.id).ok);
  const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
  assert.equal(resoudre(copie, adv).annule, false);
});

test('le panneau rendu propose l’interception, pas un choix de dégâts', async () => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Panel } = await vite.ssrLoadModule('/src/games/RpgReponseAttaque.jsx');
    const { d, v, a } = scene('Duel', 'joueur');
    const html = renderToStaticMarkup(createElement(Panel, { duel: d, sources: [v], onActiver() {}, onPasser() {} }));
    assert.ok(html.includes(`La créature ${a.name} déclare une attaque.`));
    assert.match(html, /Rediriger l’attaque sur Veilleur du dernier crépuscule/);
    assert.match(html, /\+0\/\+2/);
    assert.match(html, /Ne pas utiliser et résoudre l’attaque/);
    assert.doesNotMatch(html, /infliger 3 dégâts/);
    assert.equal((html.match(/<button/g) ?? []).length, 2);
  } finally { await vite.close(); }
});

test('passer n’accorde aucun bonus et laisse le tir toucher la cible annoncée', () => {
  const { d, v, cible, adv } = scene('Duel', 'joueur');
  assert.ok(resoudre(d, adv).ok);
  assert.ok(!d.joueur.creatures.some(e => e.id === cible.id));
  assert.deepEqual([v.pv, v.pvMax, v.def], [3, 3, 3]);
  assert.ok(!v.activationUtiliseeMatch);
});
