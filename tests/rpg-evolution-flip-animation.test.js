import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgTransitionEvolutionAnimee } from '../src/games/rpgEvolution.js';
import { DUREE_EVOLUTION_MS, FRONT } from '../src/games/rpgEvolutionCanvas.js';


test('la montée se joue sur place : une ligne de lumière révèle la nouvelle illustration', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const ancienneEntite = { id: 'salem-evolution-test', carteId: 'salem', name: 'Salem', niveauEvolution: 1, atk: 1, pv: 3, pvMax: 3 };
    const nouvelleEntite = { ...ancienneEntite, niveauEvolution: 2, atk: 2, pv: 4, pvMax: 4 };
    const artAvant = cardArtEntite(ancienneEntite);
    const artApres = cardArtEntite(nouvelleEntite);
    assert.notEqual(artAvant, artApres, 'Salem possède une peinture distincte au niveau 2');
    assert.match(artAvant, /\.webp\?v=evolutions-4k-2026-12$/);
    assert.match(artApres, /\.webp\?v=evolutions-4k-2026-12$/);

    const html = renderToStaticMarkup(React.createElement(TableCard, {
      entite: nouvelleEntite,
      cote: 'joueur',
      actionFx: {
        type: 'evolution', token: 7,
        niveauAvant: 1, niveauApres: 2,
        artAvant, artApres,
      },
    }));
    const dom = new JSDOM(html);
    try {
      const carte = dom.window.document.querySelector('.rpg-card.fx-evolution');
      const fx = carte.querySelector('.rpg-card__evolution-fx');
      assert.equal(fx.dataset.niveauAvant, '1');
      assert.equal(fx.dataset.niveauApres, '2');
      assert.equal(fx.querySelector('[data-face="recto"] img').getAttribute('src'), artAvant);
      assert.equal(fx.querySelector('[data-face="verso"] img').getAttribute('src'), artApres);
      assert.match(fx.textContent, /NIVEAU 2/);

      const css = await readFile(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
      // La carte monte de niveau sur place : aucune profondeur, une levée de
      // quelques pixels et un agrandissement à peine visible.
      const levee = css.match(/@keyframes rpg-evolution-levee \{([\s\S]*?)\n\}/)[1];
      assert.match(levee, /translate: 0 -3px;/);
      for (const [, , y, z] of levee.matchAll(/translate: (-?[\d.]+px|0) (-?[\d.]+)(?:px)?( -?[\d.]+px)?;/g)) {
        assert.equal(z, undefined, 'aucune translation vers l’écran');
        assert.ok(Math.abs(Number(y)) <= 6, `levée de ${y}px`);
      }
      for (const [, echelle] of levee.matchAll(/scale: ([\d.]+);/g)) {
        assert.ok(Number(echelle) <= 1.06 && Number(echelle) >= .95, `échelle ${echelle}`);
      }
      assert.match(css, /@keyframes rpg-evolution-face-ancienne[\s\S]*?opacity: 0/);
      assert.match(css, /@keyframes rpg-evolution-face-nouvelle[\s\S]*?opacity: 1/);
      assert.match(css, /\.rpg-card__evolution-face--verso[\s\S]*?animation: rpg-evolution-face-nouvelle/);
      assert.match(css, /\.rpg-card__evolution-face--recto[\s\S]*?animation: rpg-evolution-face-ancienne/);
      assert.doesNotMatch(css, /rpg-evolution-rotation|rotateY\(180deg\)/);
      assert.doesNotMatch(css, /backdrop-filter: blur\(2\.2px\)/, 'la table reste nette');
      assert.match(css, /\.rpg-card\.fx-evolution[\s\S]*?background: #09080a !important/);
      assert.match(css, /\.rpg-card\.fx-evolution[\s\S]*?opacity: 1 !important/);
      assert.doesNotMatch(css, /rpg-evolution-plateau-impact/, 'le plateau ne tremble pas');
      // Le dessin, le masque et le minuteur partagent la même durée et la même ligne.
      const durees = [...css.matchAll(/animation: rpg-evolution-[\w-]+ calc\(([\d.]+)s/g)].map(([, s]) => Number(s) * 1000);
      assert.equal(durees.length, 5);
      assert.ok(durees.every((d) => d === DUREE_EVOLUTION_MS), `durées : ${durees}`);
      const ancienne = css.match(/@keyframes rpg-evolution-face-ancienne \{([\s\S]*?)\n\}/)[1];
      assert.ok(ancienne.includes(`0%, ${FRONT.debut * 100}% {`) && ancienne.includes(`\n  ${FRONT.fin * 100}% {`));
      assert.doesNotMatch(css, /@keyframes rpg-evolution-retournement/);
      assert.match(css, /\.rpg-card\.fx-evolution \{\n  will-change: auto;\n  filter: none !important;/);
      assert.match(css, /will-change: auto/);
      assert.match(css, /image-rendering: auto/);

      const scene = await readFile(new URL('../src/games/rpgTableScene.js', import.meta.url), 'utf8');
      const themes = await readFile(new URL('../src/games/rpgTableSceneThemes.js', import.meta.url), 'utf8');
      assert.match(scene, /export function buildTipazaPavingGeometry/);
      assert.match(scene, /export function buildTipazaEdgeMasonry/);
      assert.match(themes, /'ruines-de-tipaza': theme\([\s\S]*?plateau-ruines-de-tipaza-relief\.png/);
      const page = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
      // Les deux camps : chaque créature évolue au début du tour de son camp.
      assert.match(page, /autoriserEvolution && duel\.tour === entite\.camp/);
      assert.match(page, /later\(commencerSorcier, Math\.max\(700, delaiReflexionSorcier\(\), attenteEvolutions\)\)/);
      assert.match(page, /champAvantFinDeTour, \[\], debutJournalDestructions, \[\], \[\], false, null, true/);
      assert.match(page, /new Image\(\)/);
      assert.match(page, /image\.decode\(\)/);
      assert.match(page, /RpgCadreCarte carte=\{carte\} entite=\{entite\} afficherActivation=\{false\} table/);
      assert.match(page, /niveauEvolution: Number\(entite\.niveauEvolution\) \|\| 1/);
      // L'instantané du champ nomme la carte `cardId` : l'ancienne peinture doit
      // tout de même être retrouvée (sinon la face d'avant reste noire).
      assert.match(page, /artAvant: cardArtEntite\(\{ \.\.\.entite, carteId: entite\.carteId \?\? entite\.cardId/);
      assert.match(page, /dureeAnimation\(DUREE_EVOLUTION_MS\)/);
      assert.match(page, /RpgEvolutionToile key=\{`arriere-/);
      assert.match(css, /\.rpg-card__evolution-face--recto[\s\S]*?mask-size: 100% 250%/);
      assert.match(page, /RpgCadreCarte carte=\{carte\} entite=\{entite\} afficherActivation=\{false\} table/);
    } finally {
      dom.window.close();
    }
  } finally {
    await vite.close();
  }
});

test('le rituel est réservé aux passages vers les niveaux 2 et 3', () => {
  assert.equal(rpgTransitionEvolutionAnimee(1, 2), true);
  assert.equal(rpgTransitionEvolutionAnimee(2, 3), true);
  assert.equal(rpgTransitionEvolutionAnimee(3, 3), false);
  assert.equal(rpgTransitionEvolutionAnimee(3, 4), false);
  assert.equal(rpgTransitionEvolutionAnimee(1, 4), false);
  assert.equal(rpgTransitionEvolutionAnimee(2, 2), false);
});

test('plusieurs montées se jouent individuellement, de gauche à droite', async () => {
  const page = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(page, /const ordreEvolution = \[\.\.\.evoluees\]\.sort/);
  assert.match(page, /getBoundingClientRect\(\)\.left/);
  assert.match(page, /ordreEvolution\.forEach\(\(evolution, index\) =>/);
  assert.match(page, /index \* intervalle/);
  assert.match(page, /animerEntites\(\s*\[evolution\.entityId\]/);
});
