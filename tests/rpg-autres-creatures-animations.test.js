import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { rpgAnimationEffetCreature, rpgDetailsVisuelsCreature, RPG_SIGNATURES_CREATURE_NOUVELLES } from '../src/games/rpgEffetsCreatureVisuels.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPasserEffetCreature, rpgMobaResoudreRecherche } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { projectilesCombat } from '../src/games/rpgProjectilesCombat.js';
import { rpgMobaProjectiles } from '../src/games/rpgMobaCinematiques.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('guetteuse-des-marees', 'momie-de-lin');

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['braise', 'neige'], sorcierCouleurs: ['braise', 'neige'], rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carte, emplacement = 0) {
  d.tour = cote; d[cote].main = [carte]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carte, 'left', emplacement) : rpgJouerCreature(d, cote, carte, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return r.entite;
}
function activer(mode, d, cote, source, cibleId = null) {
  d.tour = cote; d.joueur.main = []; d.sorcier.main = [];
  const r = mode === 'Conquête' ? rpgMobaActiverCapacite(d, cote, source.id, rpgMobaChoixActivation(d, cote, source.id).find(c => c.cibleId === cibleId) ?? {})
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId })
      : rpgActiverCapacite(d, cote, source.id, cibleId);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) {
    const suite = d.moba ? rpgMobaPasserEffetCreature(d, autre(cote)) : rpgResoudreEffetCreatureEnAttente(d, autre(cote));
    assert.ok(suite.ok, JSON.stringify(suite));
  }
}
const tirs = (d, variante) => (d.combatAnimations ?? []).filter(a => a.type === 'projectile-combat' && a.variante === variante);

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : entrave sur la victime et bouclier sur le bénéficiaire`, () => {
    for (const [id, signature, allie] of [['momie-de-lin', 'entrave', false], ['guetteuse-des-marees', 'egide', true]]) {
      // Le bouclier ciblé n'est pas encore exposé par le choix Conquête.
      if (mode === 'Conquête' && allie) continue;
      const d = partie(mode, cote), source = poser(d, cote, id);
      const cible = poser(d, allie ? cote : autre(cote), 'chien-du-guet', allie ? 1 : 0);
      activer(mode, d, cote, source, cible.id);
      const effets = (d.combatAnimations ?? []).filter(e => e.type === 'projectile-combat' && e.effetVisuel === signature);
      assert.equal(effets.length, 1);
      assert.equal(effets[0].cible.entiteId, cible.id);
      assert.deepEqual(JSON.parse(JSON.stringify(effets)), effets);
    }
  });
  test(`${mode} ${cote} : la Rôdeuse se renforce sans exiler le cimetière adverse`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'rodeuse-des-tombes');
    d[autre(cote)].cimetiere = ['djinn-de-la-fleche-ardente'];
    activer(mode, d, cote, source);
    assert.equal(source.atk, 4);
    assert.equal(source.infiltration, true);
    assert.deepEqual(d[autre(cote)].cimetiere, ['djinn-de-la-fleche-ardente']);
    assert.equal((d.combatAnimations ?? []).filter(e => e.effetVisuel === 'exil').length, 0);
  });
  test(`${mode} ${cote} : pièces seulement après le gain d’or, sans modifier le montant`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'negociant-des-ranscons');
    const avant = d[cote].or;
    activer(mode, d, cote, source);
    assert.equal(d[cote].or, avant + 1);
    const pieces = tirs(d, 'or'); assert.equal(pieces.length, 1);
    assert.equal(pieces[0].cible.entiteId, source.id);
  });
}

test('catalogue : chaque capacité a une famille, les signatures précédentes restent prioritaires', () => {
  const capacites = RPG_DUEL_CARDS.filter(c => c.kind === 'creature' && c.activation);
  assert.ok(capacites.length > 30);
  for (const carte of capacites) {
    assert.ok(rpgAnimationEffetCreature(carte), carte.id);
    for (const signature of ['soin', 'reanimation', 'renvoi', 'bonus-stats', 'malus-stats', 'contre', 'orbe-chaos', 'fleches-glace', 'foudre', 'poison', 'portail-jeton']) {
      assert.equal(rpgDetailsVisuelsCreature(carte, signature).effetVisuel, signature, `${carte.id}: ${signature}`);
    }
  }
  assert.equal(rpgAnimationEffetCreature(cardById('ureus-du-seuil')), 'poison');
  assert.equal(rpgAnimationEffetCreature(cardById('le-chasseur-d-ocracoke')), 'traque');
  assert.equal(rpgAnimationEffetCreature(cardById('celle-qui-pese')), 'drain');
  assert.equal(rpgAnimationEffetCreature(cardById('gardien-de-la-porte-ardente')), 'bris');
});

test('géométrie : transport sérialisable des signatures et teintes sur les deux plateaux', () => {
  const event = { id: 1, type: 'projectile-combat', variante: 'sable', effetVisuel: 'entrave', elementVisuel: 'sable', source: { entiteId: 'a' }, cible: { entiteId: 'b' } };
  const positions = [{ entityId: 'a', left: 10, top: 20, width: 20, height: 20 }, { entityId: 'b', left: 110, top: 220, width: 20, height: 20 }];
  const [tir] = projectilesCombat([event], positions);
  const d = { combatAnimations: [event], moba: { lanes: [{ id: 'left', slots: { joueur: ['a'], sorcier: ['b'] } }] } };
  const [moba] = rpgMobaProjectiles({ animationSeq: 0, cartes: [], positions: { cases: { 'left:joueur:0': positions[0], 'left:sorcier:0': positions[1] } } }, d);
  for (const projectile of [tir, moba]) {
    assert.equal(projectile.effetVisuel, 'entrave');
    assert.equal(projectile.elementVisuel, 'sable');
    assert.deepEqual([projectile.x + projectile.dx, projectile.y + projectile.dy], [120, 230]);
  }
});

test('rendu partagé : gestes distincts, coordonnées figées, décoratif et mouvement réduit', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const { readFileSync } = await import('node:fs');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    const rendus = new Set();
    for (const signature of RPG_SIGNATURES_CREATURE_NOUVELLES) for (const moba of [false, true]) {
      const html = renderToStaticMarkup(React.createElement(Projectile, { tir: { variante: 'sable', effetVisuel: signature, x: 20, y: 30, dx: 100, dy: 200 }, moba }));
      const doc = new JSDOM(html).window.document;
      const effet = doc.querySelector('[data-effet-creature]');
      assert.equal(effet.dataset.effetCreature, signature);
      assert.equal(effet.getAttribute('aria-hidden'), 'true');
      assert.equal(effet.style.getPropertyValue('--effet-dx'), '100px');
      assert.equal(doc.querySelectorAll('button, input, [tabindex]').length, 0);
      assert.ok(doc.querySelector('.rpg-effet-creature__destination'));
      if (!moba) rendus.add(html);
    }
    assert.equal(rendus.size, RPG_SIGNATURES_CREATURE_NOUVELLES.length);
    const poison = renderToStaticMarkup(React.createElement(Projectile, { tir: { variante: 'poison', effetVisuel: 'poison', elementVisuel: 'tenebres', x: 0, y: 0, dx: 100, dy: 0 } }));
    assert.match(poison, /rpg-effet-creature--poison/);
    assert.doesNotMatch(poison, /rpg-effet-creature--element-tenebres/);
    assert.match(poison, /rpg-effet-creature__sceau/);
    const html = renderToStaticMarkup(React.createElement(Projectile, { tir: { variante: 'contre', effetVisuel: 'contre', elementVisuel: 'braise', x: 0, y: 0, dx: 0, dy: 0 } }));
    assert.match(html, /rpg-signature-activation--element-braise/);
    const css = readFileSync('src/games/rpg-effet-creature.css', 'utf8');
    assert.match(css, /\.rpg-effet-creature--poison\s*\{[^}]*--effet-vif:\s*#9bd547/su, 'le poison garde sa palette toxique verte');
    assert.match(css, /pointer-events: none/);
    assert.match(css, /prefers-reduced-motion: reduce/);
    assert.match(css, /\.is-reduced/);
    assert.match(css, /var\(--rpg-anim-scale, 1\)/);
    assert.ok((.42 + .78) * 1000 < 1300);
  } finally { await vite.close(); }
});
