import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const css = readFileSync(new URL('../src/games/rpg-element-carte.css', import.meta.url), 'utf8');

/** Les gemmes d'une carte rendue, dans l'ordre du DOM. */
const gemmes = (html) => [...html.matchAll(/rpg-card__element-gemme--([a-z]+)/g)].map(([, element]) => element);

test('sur le plateau, une créature porte son élément en haut à droite', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { TableCard, HoverCardPreview } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById, RPG_ELEMENTS } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const { elementsDeCarte } = await server.ssrLoadModule('/src/games/RpgElementCarte.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await server.ssrLoadModule('/src/games/rpgDuel.js');

    const poser = (id) => {
      const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], lignes: true, pvp: true, rng: () => .99 });
      Object.assign(duel, { numeroTour: 8, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true }, tour: 'joueur', phase: 'principale' });
      Object.assign(duel.joueur, { or: 100, manaChoixEnAttente: null, main: [id] });
      const resultat = rpgJouerCreature(duel, 'joueur', id, null, { emplacement: 0 });
      assert.ok(resultat.ok, `${id} : ${JSON.stringify(resultat)}`);
      return duel.joueur.creatures.at(-1);
    };
    const rendre = (entite) => renderToStaticMarkup(React.createElement(TableCard, { entite, cote: 'joueur' }));

    // Une gemme par élément, pour les cinq couleurs du jeu.
    const mono = { braise: 'vampire-des-braises', eau: 'ombre-des-hauts-fonds', sable: 'convoi-des-dunes', neige: 'dragon-du-givre', tenebres: 'ba-du-dernier-souffle' };
    assert.deepEqual(Object.keys(mono), RPG_ELEMENTS, 'les cinq éléments sont couverts');
    for (const [element, id] of Object.entries(mono)) {
      assert.equal(cardById(id).element, element, id);
      const html = rendre(poser(id));
      assert.deepEqual(gemmes(html), [element], id);
      assert.match(html, new RegExp(`rpg-card__element[^>]*data-elements="${element}"`), id);
      assert.match(html, new RegExp(`rpg-emblem--${element}`), `${id} : l'emblème partagé de l'élément`);
    }

    // Une hybride porte ses deux gemmes, dans l'ordre canonique du cadre.
    assert.deepEqual(gemmes(rendre(poser('galion-de-la-flotte'))), ['eau', 'sable']);
    assert.deepEqual(gemmes(rendre(poser('le-cavalier-de-vapeur'))), ['braise', 'eau']);
    assert.deepEqual(elementsDeCarte({ colors: ['tenebres', 'neige'] }), ['neige', 'tenebres']);
    assert.deepEqual(elementsDeCarte({ element: 'inconnu' }), []);
    assert.deepEqual(elementsDeCarte(null), []);

    // Le repère est décoratif : le libellé de la carte annonce déjà sa couleur.
    assert.match(rendre(poser('vampire-des-braises')), /class="rpg-card__element"[^>]*aria-hidden="true"/);

    // Le même repère partout : aperçu, mulligan, vignettes, quelle que soit la famille de carte.
    const { RPG_RENDU_MOBA } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: RpgFaceCarte } = await server.ssrLoadModule('/src/games/RpgFaceCarte.jsx');
    for (const id of ['vampire-des-braises', 'galion-de-la-flotte', 'trait-de-braise', 'javelot-du-beffroi']) {
      const carte = cardById(id);
      const attendues = elementsDeCarte(carte);
      for (const [Composant, props] of [
        [HoverCardPreview, { variante: 'annonce' }],
        [HoverCardPreview, { faceSeulement: true }],
        [RPG_RENDU_MOBA.CarteMulligan, { onBasculer() {} }],
        [RpgFaceCarte, {}],
      ]) {
        assert.deepEqual(gemmes(renderToStaticMarkup(React.createElement(Composant, { carte, ...props }))), attendues, `${id} : ${Composant.name}`);
      }
    }
  } finally { await server.close(); }
});

test('la gemme se pose dans le coin haut droit sans gêner les gestes ni ses voisins', () => {
  const regle = (selecteur) => {
    const debut = css.indexOf(`${selecteur} {`);
    assert.notEqual(debut, -1, selecteur);
    return css.slice(debut, css.indexOf('}', debut));
  };
  const base = regle('.rpg-card__element');
  assert.match(base, /position:\s*absolute/);
  assert.match(base, /pointer-events:\s*none/, 'la gemme ne capte ni clic ni survol');
  // En face de la pièce du coût (`top: 1cqw; left: 1cqw` dans rpg-carte-moderne.css), à la même taille.
  const moderne = regle(':is(body, #carte-moderne) :has(> .rpg-face-moderne) > .rpg-card__element');
  assert.match(moderne, /top:\s*1cqw/);
  assert.match(moderne, /right:\s*1cqw/);
  assert.match(moderne, /--gemme:\s*max\(17px, 20cqw\)/);
  assert.doesNotMatch(moderne, /\bleft:/);
  // Le médaillon d'une arme équipée et le sceau du Silence gardent leur place lisible.
  assert.match(css, /\.rpg-card\.has-arme:has\(> \.rpg-face-moderne\) > \.rpg-card__element \{ right: 30cqw; \}/);
  assert.match(css, /\.rpg-card:not\(\.has-arme\):has\(> \.rpg-card__element\) > \.rpg-affliction--silence > svg \{ top:/);
  for (const element of ['braise', 'eau', 'sable', 'neige', 'tenebres']) {
    assert.match(css, new RegExp(`\\.rpg-card__element-gemme--${element} \\{`), element);
  }
});

test('toute carte à face « Sablier » porte sa pièce d’or, création de deck comprise', () => {
  const moderne = readFileSync(new URL('../src/games/rpg-carte-moderne.css', import.meta.url), 'utf8');
  const debut = moderne.indexOf(':is(body, #carte-moderne) :has(> .rpg-face-moderne) .rpg-mana-cost.rpg-mana-cost--or {');
  assert.notEqual(debut, -1, 'la pièce ne dépend plus d’une liste de surfaces');
  assert.match(moderne.slice(debut, moderne.indexOf('}', debut)), /background: radial-gradient\([^;]*#eeb435/);
  // La face de la collection et celle de l'atelier montrent le coût et l'élément.
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const face = page.slice(page.indexOf('function CatalogueCardFace('), page.indexOf('function CombatActionIcon('));
  assert.match(face, /<ManaCost carte=\{carte\}/);
  assert.match(face, /<RpgElementCarte carte=\{carte\} \/>/);
});
