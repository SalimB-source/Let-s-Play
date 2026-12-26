import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createServer } from 'vite';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';

const feuille = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('niveau ancré au coût dès le niveau 2, absence au niveau 1 et sur les cartes ordinaires', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { ManaCost } = await vite.ssrLoadModule('/src/games/RpgOr.jsx');
    const evolutions = RPG_DUEL_CARDS.filter(c => c.evolution);
    assert.ok(evolutions.length >= 4);
    for (const carte of evolutions) {
      for (const compact of [false, true]) for (const niveau of [null, 1, 2, 3]) {
        const avant = JSON.stringify(carte);
        const html = renderToStaticMarkup(React.createElement(ManaCost, { carte, compact, entite: niveau ? { niveauEvolution: niveau } : null }));
        const dom = new JSDOM(html);
        const cout = dom.window.document.querySelector('.rpg-mana-cost');
        // Le niveau 1 ne s'écrit pas sur la carte ; il reste dans le libellé lu à voix haute.
        const badges = [...dom.window.document.querySelectorAll('.rpg-card__niveau-evolution')];
        assert.deepEqual(badges.map(b => b.textContent), niveau > 1 ? [`Niv. ${niveau}`] : []);
        assert.ok(badges.every(b => b.parentElement === cout));
        assert.equal(Number(cout.querySelector('b').textContent), carte.cost + (niveau ?? 1) - 1);
        assert.match(cout.getAttribute('aria-label'), new RegExp(`niveau ${niveau ?? 1} sur ${carte.evolution.niveaux.length}`));
        assert.equal(JSON.stringify(carte), avant, 'aucune mutation de la fiche');
        dom.window.close();
      }
    }
    const ordinaire = renderToStaticMarkup(React.createElement(ManaCost, { carte: cardById('chien-du-guet') }));
    assert.ok(!ordinaire.includes('niveau-evolution'));
    assert.ok(ordinaire.includes('rpg-mana-cost__piece'));
  } finally { await vite.close(); }
});

test('vraies faces Duel/Conquête et aperçus : un seul niveau sous le coût, jamais sur le titre', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { TableCard, HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const carte = cardById('aksil-le-rempart-des-ergs');
    for (const niveau of [1, 2, 3]) {
      const entite = { id: 'aksil', carteId: carte.id, niveauEvolution: niveau, atk: 3, def: 5, pv: 5, pvMax: 5 };
      const cas = [
        [TableCard, { entite, cote: 'joueur' }],
        [TableCard, { entite, cote: 'sorcier', moba: {} }],
        [HoverCardPreview, { carte, entite, variante: 'catalogue' }],
        [HoverCardPreview, { carte, entite, variante: 'appui-long' }],
        [HoverCardPreview, { carte, entite }],
        [HoverCardPreview, { carte, entite, faceSeulement: true }],
      ];
      for (const [Composant, props] of cas) {
        const dom = new JSDOM(renderToStaticMarkup(React.createElement(Composant, props)));
        const doc = dom.window.document;
        const texteSeul = Composant === HoverCardPreview && !props.variante && !props.faceSeulement;
        assert.equal(doc.querySelectorAll('.rpg-card__niveau-evolution').length, texteSeul || niveau === 1 ? 0 : 1);
        const badge = doc.querySelector('.rpg-mana-cost > .rpg-card__niveau-evolution');
        if (badge) {
          assert.equal(badge.textContent, `Niv. ${niveau}`);
          assert.equal(Number(badge.parentElement.querySelector('b').textContent), carte.cost + niveau - 1);
        }
        const chiffres = doc.querySelector('.rpg-hover-card-preview__chiffres');
        if (chiffres) assert.match(chiffres.textContent, new RegExp(`Coût ${carte.cost + niveau - 1}`));
        const apercu = doc.querySelector('.rpg-hover-card-preview');
        if (apercu) assert.match(apercu.getAttribute('aria-label'), new RegExp(`coût ${carte.cost + niveau - 1} pièces d’or`));
        assert.equal(doc.querySelector('.rpg-hover-card-preview__name .rpg-evolution-niveau'), null);
        dom.window.close();
      }
    }
  } finally { await vite.close(); }
});

test('CSS : niveau sous la pièce et colonne de main remontée, sans changer la table', () => {
  const css = ['rpg-battle.css', 'rpg-mobile.css', 'rpg-mana-essai.css', 'rpg-moba.css', 'effet-icons.css', 'rpg-or.css'].map(feuille).join('\n');
  for (const touch of [false, true]) for (const moba of [false, true]) {
    const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle${touch ? ' rpg-battle--touch' : ''}${moba ? ' rpg-battle--moba' : ''}"><div class="${moba ? 'moba' : 'card-table'}"><div class="rpg-hand__card rpg-hand__card--img"><span class="rpg-mana-cost rpg-mana-cost--or"><b>2</b><span class="rpg-card__niveau-evolution rpg-evolution-niveau">Niv. 2</span></span><span class="rpg-card-icones rpg-card-icones--colonne rpg-card-icones--main"></span></div></div></div>`, { virtualConsole: new VirtualConsole() });
    const { document, getComputedStyle } = dom.window;
    const niveau = getComputedStyle(document.querySelector('.rpg-card__niveau-evolution'));
    assert.equal(niveau.position, 'absolute');
    assert.equal(niveau.top, 'calc(100% + 3px)');
    assert.equal(niveau.left, '50%');
    assert.equal(niveau.pointerEvents, 'none');
    const colonne = getComputedStyle(document.querySelector('.rpg-card-icones'));
    assert.equal(colonne.top, 'var(--rpg-hand-effects-top, 2%)');
    assert.equal(colonne.bottom, 'auto');
    dom.window.close();
  }
  const mobile = feuille('rpg-mobile.css');
  assert.ok(!mobile.includes('top: calc(5% + var(--rpg-card-marker-size, 22px) + 2px)'));
  assert.match(feuille('effet-icons.css'), /rpg-card-icones--apercu\s*\{[^}]*top: var\(--rpg-card-element-marker-top, 5%\)/);
});


test('aperçu : surcharge d’arme, fiche évoluée seule et coût imprimé de la main restent cohérents', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { ManaCost, rpgCoutCarteAffiche } = await vite.ssrLoadModule('/src/games/RpgOr.jsx');
    const { HoverCardPreview, TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgCarteEvolution } = await vite.ssrLoadModule('/src/games/rpgEvolution.js');
    const { actualiserStatsApercu } = await vite.ssrLoadModule('/src/games/rpgApercuStatistiques.js');
    const { rpgCoutEntite } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const carte = cardById('salem');
    const entite = { id: 'salem-en-jeu', carteId: carte.id, niveauEvolution: 3, coutBonusArme: 1, atk: 3, pv: 4, pvMax: 4 };
    const attendu = carte.cost + 3;
    const avant = JSON.stringify([carte, entite]);
    assert.equal(rpgCoutCarteAffiche(carte, entite), rpgCoutEntite(entite));
    for (const variante of ['', 'appui-long', 'catalogue', 'annonce']) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { carte, entite, variante })));
      const doc = dom.window.document;
      if (variante) assert.equal(doc.querySelector('.rpg-mana-cost b').textContent, String(attendu));
      assert.match(doc.querySelector('.rpg-hover-card-preview').getAttribute('aria-label'), new RegExp(`coût ${attendu} pièces d’or`));
      if (!variante) assert.match(doc.querySelector('.rpg-hover-card-preview__chiffres').textContent, new RegExp(`Coût ${attendu}`));
      dom.window.close();
    }
    // La fiche seule porte déjà le niveau, mais pas une surcharge de porteur.
    const fiche = rpgCarteEvolution(carte, entite);
    const detache = new JSDOM(renderToStaticMarkup(React.createElement(ManaCost, { carte: fiche })));
    assert.equal(detache.window.document.querySelector('b').textContent, String(carte.cost + 2)); detache.window.close();
    const main = new JSDOM(renderToStaticMarkup(React.createElement(ManaCost, { carte })));
    assert.equal(main.window.document.querySelector('b').textContent, String(carte.cost)); main.window.close();
    const table = new JSDOM(renderToStaticMarkup(React.createElement(TableCard, { entite, cote: 'joueur' })));
    const visuel = JSON.parse(table.window.document.querySelector('[data-apercu-entite]').dataset.apercuEntite);
    assert.equal(visuel.coutBonusArme, 1); table.window.close();
    // L’aperçu déjà ouvert relit le niveau et l’équipement de son exemplaire.
    const live = { ...entite, niveauEvolution: 2, coutBonusArme: 0 };
    const duel = { joueur: { creatures: [live] }, sorcier: { creatures: [] } };
    const actualise = actualiserStatsApercu(visuel, duel);
    assert.equal(rpgCoutCarteAffiche(carte, actualise), carte.cost + 1);
    delete live.coutBonusArme;
    assert.equal(actualiserStatsApercu(visuel, duel).coutBonusArme, undefined, 'ancienne surcharge effacée');
    assert.equal(JSON.stringify([carte, entite]), avant, 'aucune modification du catalogue ni du coût d’invocation');
  } finally { await vite.close(); }
});
