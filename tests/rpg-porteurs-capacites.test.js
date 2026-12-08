import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteEffetActivation } from '../src/games/rpgActivationTexte.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgCiblesActivationLegales,
  rpgPeutActiverCapacite, rpgReprendreActivationApresFlash } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite,
  rpgMobaChoixActivation, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';

const CHACAL = 'chacal-de-la-garde-d-amayas', LOUP = 'loup-briseur-de-banquise', REPTILE = 'chevalier-reptile-du-sel';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true,
    joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  return d;
}
function poser(d, side, id, slot = 0) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot, {}) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); d.tour = tour;
  return r.entite;
}
function pret(e) { e.malInvocation = false; e.ready = true; }
function activer(d, mode, side, e, cibleId = null, options = {}) {
  return mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, e.id, { cibleId }, options)
    : mode === 'PvP' && !options.differerResolution ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: e.id, cibleId })
      : rpgActiverCapacite(d, side, e.id, cibleId, options);
}
function equiper(d, side, e, id = 'hache-du-faucheur') {
  const tour = d.tour; d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerArme(d, side, id, e.id) : rpgJouerArme(d, side, id, e.id);
  assert.ok(r.ok, JSON.stringify(r)); d.tour = tour;
}

test('profils demandés et textes activés complets', () => {
  const orc = cardById('orc-des-cendres'), chacal = cardById(CHACAL), loup = cardById(LOUP), lionne = cardById('lionne-des-pistes-royales'), corbeau = cardById('guetteur-corbeau'), reptile = cardById(REPTILE);
  assert.deepEqual([orc.cost, orc.defenseur, orc.contreAttaque], [4, true, true]);
  assert.deepEqual([chacal.atk, chacal.def, Boolean(chacal.contreAttaque), chacal.infiltration, chacal.bouclierInitial], [3, 2, false, true, true]);
  assert.deepEqual([loup.cost, loup.atk, loup.def], [4, 3, 3]);
  assert.deepEqual([lionne.cost, lionne.rapidite, corbeau.cost, corbeau.envol], [5, true, 4, true]);
  assert.deepEqual([reptile.cost, reptile.atk, reptile.def, reptile.defenseur], [4, 4, 4, true]);
  assert.match(texteEffetActivation(chacal.activation.effet), /égaux à son attaque.*À distance/);
  assert.match(texteEffetActivation(loup.activation.effet), /arme.*4 dégâts/);
  assert.match(texteEffetActivation(reptile.activation.effet), /2 PV/);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : le chacal utilise son attaque actuelle et sort d’Infiltration`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, CHACAL), c = poser(d, adv, 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 15;
    pret(s); s.atk = 5;
    assert.ok(rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    const r = activer(d, mode, side, s, c.id); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(c.pv, 10); assert.equal(s.infiltration, false);
    assert.equal(s.bouclier, 1); assert.equal(s.contreAttaque, false);
    assert.equal(activer(d, mode, side, s, c.id).ok, false, 'une fois par présence');
  });
  test(`${mode} ${side} : ni mêlée, ni Infiltration, ni Site visables par le chacal`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, CHACAL), c = poser(d, adv, 'guetteur-corbeau'); pret(s);
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    c.infiltration = false; c.distance = false;
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    assert.ok(!s.activationUtiliseeMatch && s.infiltration, 'le refus ne consomme rien');
  });
  test(`${mode} ${side} : le loup brise l’arme puis inflige 4 dégâts`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, LOUP), c = poser(d, adv, 'ours-du-tonnerre');
    equiper(d, adv, c); pret(s);
    const pv = c.pv, atk = c.atk;
    assert.ok(rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    const r = activer(d, mode, side, s, c.id); assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!c.arme); assert.ok(d[adv].cimetiere.includes('hache-du-faucheur'));
    assert.equal(c.pv, pv - 4); assert.ok(c.atk < atk, 'bonus d’arme retiré');
  });
  test(`${mode} ${side} : pas d’impact sur une créature sans arme ou infiltrée`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, LOUP);
    let c = poser(d, adv, 'ours-du-tonnerre'); pret(s);
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    // Une intention PvP refusée restaure les entités depuis sa copie.
    c = d[adv].creatures.find(e => e.id === c.id);
    equiper(d, adv, c); c.infiltration = true;
    assert.equal(activer(d, mode, side, s, c.id).ok, false); assert.ok(c.arme);
  });
  test(`${mode} ${side} : le reptile ne soigne que lui-même, maximum 4 PV`, () => {
    const d = partie(mode, side), s = poser(d, side, REPTILE), allie = poser(d, side, 'ours-du-tonnerre', 1);
    pret(s); s.pv = s.def = 3; allie.pv = allie.def = 2;
    const pvJoueur = d[side].pv;
    const r = activer(d, mode, side, s); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(s.pv, 4); assert.equal(s.pvMax, 4); assert.equal(allie.pv, 2); assert.equal(d[side].pv, pvJoueur);
    assert.equal(activer(d, mode, side, s).ok, false);
  });
  test(`${mode} ${side} : le soin rend bien 2 PV et la brûlure le bloque`, () => {
    for (const brulure of [false, true]) {
      const d = partie(mode, side), s = poser(d, side, REPTILE); pret(s); s.pv = s.def = 1; s.brulure = brulure;
      assert.ok(activer(d, mode, side, s).ok); assert.equal(s.pv, brulure ? 1 : 3);
    }
  });
  test(`${mode} ${side} : arrivée et étourdissement interdisent les trois activations`, () => {
    for (const id of [CHACAL, LOUP, REPTILE]) {
      const d = partie(mode, side), s = poser(d, side, id);
      assert.equal(rpgPeutActiverCapacite(d, side, s.id), false);
      pret(s); s.etourdissementToursRestants = 1;
      assert.equal(rpgPeutActiverCapacite(d, side, s.id), false);
      assert.equal(activer(d, mode, side, s).ok, false);
    }
  });
}

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} : le chacal relit l’attaque après le flash et une sérialisation`, () => {
    let d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 20; pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    d = JSON.parse(JSON.stringify(d)); s = d.joueur.creatures[0]; c = d.sorcier.creatures[0]; s.atk = 7;
    assert.ok((d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d)).ok);
    assert.equal(c.pv, 13);
  });
  test(`${mode} : le loup ne frappe pas si l’arme disparaît pendant le flash`, () => {
    const d = partie(mode), s = poser(d, 'joueur', LOUP), c = poser(d, 'sorcier', 'ours-du-tonnerre'); equiper(d, 'sorcier', c); pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    c.arme = null; const pv = c.pv;
    assert.ok((d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d)).ok);
    assert.equal(c.pv, pv);
  });
  test(`${mode} : l’IA réserve le soin du reptile à ses propres blessures`, () => {
    const d = partie(mode), s = poser(d, 'joueur', REPTILE), a = poser(d, 'joueur', 'ours-du-tonnerre', 1); pret(s); a.pv = 1;
    const choisir = () => mode === 'Conquête' ? rpgMobaChoisirActivationIA(d, 'joueur') : choisirActivationIA(d, 'joueur');
    assert.equal(choisir(), null); s.pv = s.def = 2; assert.ok(choisir());
  });
}

for (const mode of ['Duel', 'Conquête']) {
  for (const id of [CHACAL, LOUP]) test(`${mode} ${id} : protection et Bouclier bloquent l’effet entier`, () => {
    for (const protection of [false, true]) {
      const d = partie(mode), s = poser(d, 'joueur', id), c = poser(d, 'sorcier', 'ours-du-tonnerre');
      equiper(d, 'sorcier', c); pret(s); c.distance = true;
      if (protection) c.protectionSorts = true;
      else c.bouclier = 1;
      const pv = c.pv;
      const r = activer(d, mode, 'joueur', s, c.id);
      if (protection) assert.equal(r.ok, false);
      else assert.ok(r.ok);
      assert.equal(c.pv, pv); assert.ok(c.arme);
    }
  });
  test(`${mode} : l’IA propose les nouvelles capacités offensives`, () => {
    for (const id of [CHACAL, LOUP]) {
      const d = partie(mode), s = poser(d, 'joueur', id), c = poser(d, 'sorcier', 'ours-du-tonnerre'); pret(s);
      if (id === CHACAL) { c.distance = true; c.pv = c.def = 2; s.atk = 5; }
      else equiper(d, 'sorcier', c);
      const choix = mode === 'Conquête' ? rpgMobaChoisirActivationIA(d, 'joueur') : choisirActivationIA(d, 'joueur');
      assert.ok(choix, id);
      assert.equal(choix.choix?.cibleId ?? choix.cibleId, c.id);
    }
  });
  test(`${mode} : le chacal perd sa cible si elle perd À distance pendant le flash`, () => {
    const d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau'); c.infiltration = false; pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    c.distance = false; const pv = c.pv;
    const r = d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
    assert.ok(r.ok && r.dissipe); assert.equal(c.pv, pv);
  });
  test(`${mode} : retirer la source du chacal conserve l’attaque annoncée`, () => {
    const d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 20; pret(s); s.atk = 6;
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    if (d.moba) for (const lane of d.moba.lanes) lane.slots.joueur = lane.slots.joueur.map(e => e === s.id ? null : e);
    d.joueur.creatures = [];
    const r = d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(c.pv, 14);
  });
  test(`${mode} : les quatre dégâts du loup peuvent tuer le porteur`, () => {
    const d = partie(mode), s = poser(d, 'joueur', LOUP), c = poser(d, 'sorcier', 'ours-du-tonnerre'); equiper(d, 'sorcier', c); pret(s); c.pv = c.def = 4;
    assert.ok(activer(d, mode, 'joueur', s, c.id).ok);
    assert.ok(!d.sorcier.creatures.some(e => e.id === c.id));
    assert.ok(d.sorcier.cimetiere.includes('ours-du-tonnerre'));
    assert.equal(d.sorcier.cimetiere.filter(id => id === 'hache-du-faucheur').length, 1);
  });
}
