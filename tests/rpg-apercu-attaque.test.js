import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { rpgJouerCreature, rpgNouveauDuel, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { CIBLE_SORCIER, decrireIssue, prevoirAttaque, prevoirAttaques } from '../src/games/rpgApercuAttaque.js';

function partie({ attaquant = {}, cible = null } = {}) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: true, rng: () => 0.99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  const poser = (camp, emplacement, valeurs) => {
    d.tour = camp;
    Object.assign(d[camp], { or: 100, main: ['chien-du-guet'], manaChoixEnAttente: null, invocationNormaleJouee: false });
    const r = rpgJouerCreature(d, camp, 'chien-du-guet', null, { emplacement });
    assert.ok(r.ok, JSON.stringify(r));
    return Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, atk: 2, pv: 5, pvMax: 5, def: 5 }, valeurs);
  };
  const a = poser('joueur', 0, attaquant);
  const c = cible && poser('sorcier', 0, cible);
  d.tour = 'joueur';
  rpgReglerHasard(d, () => 0.5);
  return { d, a, c };
}

test('l’issue annonce les dégâts et la riposte sans toucher au duel', () => {
  const { d, a, c } = partie({ cible: { atk: 1 } });
  const avant = JSON.stringify(d);
  assert.deepEqual(prevoirAttaque(d, 'joueur', a.id, c.id), { degats: 2, tue: false, riposte: 1, meurt: false, fatal: false,
    cible: { atk: 1, pv: 3, meurt: false }, attaquant: { atk: 2, pv: 4, meurt: false }, incertain: false });
  assert.equal(JSON.stringify(d), avant);
});

test('une mort est annoncée des deux côtés', () => {
  const { d, a, c } = partie({ attaquant: { pv: 1 }, cible: { atk: 3, pv: 2 } });
  const issue = prevoirAttaque(d, 'joueur', a.id, c.id);
  assert.equal(issue.tue, true);
  assert.equal(issue.meurt, true);
  assert.deepEqual([issue.cible.pv, issue.attaquant.pv], [0, 0]);
  assert.match(decrireIssue(issue), /La cible meurt\. Votre créature meurt\./);
});

test('une esquive possible rend l’issue incertaine', () => {
  const { d, a, c } = partie({ cible: { atk: 0, esquive: true, esquiveChance: 0.08 } });
  const issue = prevoirAttaque(d, 'joueur', a.id, c.id);
  assert.equal(issue.degats, 2);
  assert.equal(issue.incertain, true);
});

test('le coup fatal n’est annoncé que s’il gagne le duel', () => {
  const { d, a } = partie();
  d.sorcier.pv = 3;
  assert.equal(prevoirAttaque(d, 'joueur', a.id).fatal, false);
  d.sorcier.pv = 2;
  const issues = prevoirAttaques(d, 'joueur', a.id);
  assert.deepEqual([...issues.keys()], [CIBLE_SORCIER]);
  assert.equal(issues.get(CIBLE_SORCIER).fatal, true);
});

test('une cible interdite n’a pas d’issue', () => {
  const { d, a } = partie();
  assert.equal(prevoirAttaque(d, 'joueur', a.id, 'absente'), null);
});

test('la carte montre l’issue et le signe de l’action terminée', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entite = { id: 'a', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 2, def: 2, pv: 2, pvMax: 2, ready: true };
    const rendre = (props, etat = {}) => renderToStaticMarkup(React.createElement(TableCard, { entite: { ...entite, ...etat }, cote: 'ennemi', ...props }));
    const html = rendre({ issueAttaque: { degats: 2, tue: true, riposte: 1, meurt: false, fatal: false, incertain: false } });
    assert.match(html, /data-issue="tue"/);
    assert.match(html, /Riposte −1/);
    assert.doesNotMatch(rendre({}), /data-issue|data-signal-action|data-glisse-attaque/);
    assert.match(rendre({}, { attaquee: true }), /data-signal-action="agi"/);
    assert.match(rendre({}, { defensePreparee: true }), /data-signal-action="defense"/);
    const chiffres = (h) => [...h.matchAll(/rpg-stat-value">(-?\d+)</g)].map((m) => Number(m[1]));
    const blessee = rendre({ apresCombat: { atk: 3, pv: 1, meurt: false, incertain: false } }, { atk: 3, pv: 3, pvMax: 3 });
    assert.deepEqual(chiffres(blessee), [3, 1], 'une 3/3 qui prend 2 se lit 3/1');
    assert.doesNotMatch(blessee, /rpg-apres-combat/);
    const morte = rendre({ apresCombat: { atk: 2, pv: 0, meurt: true, incertain: false } });
    assert.match(morte, /data-apres-combat="mort"/);
    assert.match(morte, /rpg-apres-combat is-mort"[^>]*><svg class="rpg-issue__crane"/);
    assert.match(rendre({ glisseAttaque: true }), /data-glisse-attaque/);
  } finally { await vite.close(); }
});
