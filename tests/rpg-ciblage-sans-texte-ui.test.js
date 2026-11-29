import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('le choix d’une cible reste annoncé sans bandeau visible au milieu du plateau', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { AnnonceActionJoueur } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const rendre = invite => new JSDOM(renderToStaticMarkup(React.createElement(AnnonceActionJoueur, { invite }))).window.document;
    const cible = rendre({ cle: 'attaque:1', texte: 'Choisissez une cible', ciblageVisuel: true });
    assert.equal(cible.querySelector('.rpg-annonce-action__bandeau'), null);
    const annonce = cible.querySelector('[role="status"][aria-live="polite"] .sr-only');
    assert.equal(annonce?.textContent, 'Choisissez une cible');
    const pose = rendre({ cle: 'pose:rodeuse', texte: 'Choisissez l’emplacement de Rôdeuse des tombes', ciblageVisuel: true });
    assert.equal(pose.querySelector('.rpg-annonce-action__bandeau'), null);
    assert.equal(pose.querySelector('[role="status"][aria-live="polite"] .sr-only')?.textContent, 'Choisissez l’emplacement de Rôdeuse des tombes');
    // Le texte de défausse ou d'une autre action reste affiché.
    const defausse = rendre({ cle: 'defausse:1', texte: 'Choisissez une carte à défausser' });
    assert.equal(defausse.querySelector('.rpg-annonce-action__bandeau strong')?.textContent, 'Choisissez une carte à défausser');
    const autre = rendre({ cle: 'autre', texte: 'Une autre action', action: { label: 'Valider', onClick() {} } });
    assert.equal(autre.querySelector('button')?.textContent, 'Valider');
    const soin = rendre({ cle: 'soin', texte: 'Choisissez une créature ou votre sorcier', ciblageVisuel: true, action: { label: 'Me soigner', onClick() {} } });
    assert.equal(soin.querySelector('.rpg-annonce-action__bandeau'), null);
    assert.equal(soin.querySelector('button'), null, 'le bouton est désormais sur la plaque du joueur');
  } finally { await vite.close(); }
});

test('attaques, effets, armes, arrivées et redirections utilisent toujours leurs signaux visuels', () => {
  const page = lire('RpgDuelPage.jsx');
  for (const cle of ['boualem:', 'destruction:', 'cible:', 'arme:', 'activation:']) {
    assert.match(page, new RegExp('cle: `'+cle+'[^]*?ciblageVisuel: true,'), cle);
  }
  assert.match(page, /ciblageVisuel: Boolean\(combatCollectif \? cibleAttaqueEnCours : attaquants\.length && \(choixIndividuel\.directe \|\| choixIndividuel\.cibles\.length\)\)/);
  assert.match(page, /ciblageVisuel: Boolean\(combatCollectif && bloqueurSelectionne/);
  assert.match(page, /<RpgGuideCibles/);
  assert.match(page, /choixIndividuel\.directe\) \|\| porteeSurvol\?\.directe \? ' is-ciblable'/);
  assert.match(page, /rpg-wizard-plate__cible-soin[^]*?aria-label=\{inviteActionJoueur\.action\.label\}[^]*?onClick=\{inviteActionJoueur\.action\.onClick\}/);
  const css = lire('rpg-battle.css');
  assert.match(css, /\.rpg-card\.is-ciblable\s*\{/);
  assert.match(css, /\.rpg-wizard-plate__cible-soin:focus-visible/);
  assert.match(lire('RpgMobaBoard.jsx'), /className="moba__hint moba__sr-only"/);
});

test('la pose utilise les cases visuelles sans supprimer la sélection ni l’annulation', () => {
  const page = lire('RpgDuelPage.jsx');
  const debut = page.indexOf('      : poseEnCours\n        ? {', page.indexOf('const inviteActionJoueur'));
  const fin = page.indexOf('      : defausseOuverte', debut);
  assert.ok(debut !== -1 && fin > debut);
  const invite = page.slice(debut, fin);
  assert.match(invite, /cle: `pose:/);
  assert.match(invite, /ciblageVisuel: true/);
  assert.match(invite, /Choisissez l’emplacement/);
  assert.match(page, /choixEmplacement=\{Boolean\(poseEnCours\)\}/);
  assert.match(page, /onChoisirEmplacement=\{[^}]+\}/);
  const debutClavier = page.indexOf("if (event.key !== 'Escape') return;", page.indexOf('const [poseEnCours'));
  const clavier = page.slice(debutClavier, page.indexOf("window.addEventListener('keydown', onKey)", debutClavier));
  assert.match(clavier, /setPoseEnCours\(null\)/);
  const css = lire('rpg-mana-essai.css');
  assert.match(css, /\.rpg-creature-slot--choix\s*\{[^}]*pointer-events:\s*auto/s);
  assert.match(css, /\.rpg-creature-slot--choix\s*\{[^}]*background:/s);
});
