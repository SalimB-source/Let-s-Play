/** Rond doré PLEIN et éclatement de l'avatar du perdant.
 *  Aucun PNG transparent : le disque est un laiton opaque dessiné en CSS, et
 *  les éclats sont des tranches du WebP déjà livré, pas un nouvel asset. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

import { BRAISES, DUREE_ECLATEMENT_MAX, DUREE_REPLIQUE, ECLATS_AVATAR, FISSURE, NOMBRE_ECLATS, creerFracture, dessinerDestruction, etatEclat } from '../src/games/rpgAvatarEclats.js';
import { REPLIQUES_DEFAITE, REPLIQUE_DEFAITE_GENERIQUE, repliqueDefaite } from '../src/games/rpgRepliquesDefaite.js';
import { RPG_AVATARS_DUEL_IDS } from '../src/games/rpgDuelAvatars.js';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const plateauCss = lire('rpg-avatars-plateau.css');
const eclatCss = lire('rpg-avatar-eclatement.css');
const composant = lire('RpgAvatarEclatement.jsx');
const generateur = lire('rpgAvatarEclats.js');
const duel = lire('RpgDuelPage.jsx');
const combatCss = lire('rpg-battle.css');
const scriptMobile = readFileSync(new URL('../scripts/rpg-avatars-mobile-check.mjs', import.meta.url), 'utf8');

/** Le bloc CSS complet à partir d'un index (accolades équilibrées). */
const blocCss = (css, depart) => {
  let profondeur = 0;
  for (let i = css.indexOf('{', depart); i < css.length; i += 1) {
    if (css[i] === '{') profondeur += 1;
    else if (css[i] === '}') {
      profondeur -= 1;
      if (profondeur === 0) return css.slice(depart, i + 1);
    }
  }
  return css.slice(depart);
};

/** Le corps d'une règle CSS, sans ses commentaires. */
const corpsDe = (css, marqueur) => {
  const i = css.indexOf(marqueur);
  assert.ok(i >= 0, `${marqueur} existe`);
  return css.slice(i, css.indexOf('}', i));
};

test('le rond doré de l’avatar est rempli complètement, sans PNG transparent', () => {
  const disque = corpsDe(plateauCss, '.rpg-wizard-plate__avatar::before {');
  assert.match(disque, /background-color:\s*#d7ad61;/, 'fond opaque partout');
  assert.match(disque, /background-image:\s*radial-gradient\(/, 'relief de laiton en CSS');
  assert.doesNotMatch(disque, /background:\s*transparent|rgba\(0, ?0, ?0, ?0\)/, 'plus de centre transparent');
  assert.match(disque, /border:\s*3px solid #d7ad61/, 'le cercle doré reste');
  // Aucun fichier image nouveau, et surtout aucun PNG transparent.
  for (const [nom, source] of [
    ['rpg-avatars-plateau.css', plateauCss], ['rpg-avatar-eclatement.css', eclatCss],
    ['RpgAvatarEclatement.jsx', composant], ['rpgAvatarEclats.js', generateur],
    ['RpgDuelPage.jsx', duel],
  ]) {
    assert.doesNotMatch(source, /\.png|data:image\/png|image\/png/i, `${nom} : aucun PNG`);
    assert.doesNotMatch(source, /background:\s*transparent[^;]*!important/i, `${nom} : aucune transparence forcée du disque`);
  }
  // Le WebP détouré déjà livré est réutilisé, pas remplacé.
  assert.match(duel, /avatarDuel\(/, 'le portrait du plateau vient toujours du registre existant');
  assert.equal(readFileSync(new URL('../scripts/rpg-avatars-mobile-check.mjs', import.meta.url), 'utf8').includes('rgb(215, 173, 97)'), true,
    'la vérification navigateur attend désormais le disque rempli');
  assert.doesNotMatch(scriptMobile, /centre transparent/);
});

test('des éclats irréguliers, déterministes, qui partent de l’impact et brûlent avant la fin', () => {
  assert.ok(NOMBRE_ECLATS >= 25 && NOMBRE_ECLATS <= 40, `${NOMBRE_ECLATS} éclats`);
  assert.deepEqual(creerFracture(), creerFracture(), 'aucun hasard non reproductible');
  for (const eclat of ECLATS_AVATAR) {
    assert.ok(eclat.poly.length >= 9, 'chaque bord est cranté');
    for (const p of eclat.poly) assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    assert.ok(eclat.brule > FISSURE && eclat.fin > eclat.brule && eclat.fin < 1, 'l’éclat se consume avant la fin');
    const e = etatEclat(eclat, 0);
    assert.ok([e.x, e.y, e.rotation].every((v) => v === 0), 'immobile à la rupture');
  }
  for (const b of BRAISES) assert.ok(b.naissance + b.vie <= 1.001, 'chaque braise s’éteint avant le démontage');
  assert.doesNotMatch(generateur, /Math\.random/, 'trajectoires reproductibles');
});

test('le dessin couvre les trois temps sans erreur', () => {
  const appels = [];
  const ctx = new Proxy({}, {
    get: (cible, cle) => (cle in cible ? cible[cle] : (...args) => {
      appels.push(cle);
      return cle === 'createRadialGradient' ? { addColorStop() {} } : undefined;
    }),
    set: (cible, cle, valeur) => { cible[cle] = valeur; return true; },
  });
  const image = { complete: true, naturalWidth: 10 };
  for (const u of [0, FISSURE / 2, FISSURE + .01, .5, .8, 1]) dessinerDestruction(ctx, image, 60, u);
  assert.ok(appels.includes('drawImage'), 'le portrait est dessiné');
  assert.ok(appels.includes('clip'), 'chaque éclat est découpé');
});

test('le composant pose la toile de destruction et reste décoratif', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Eclatement } = await vite.ssrLoadModule('/src/games/RpgAvatarEclatement.jsx');
    const html = renderToStaticMarkup(React.createElement(Eclatement, {
      image: '/Let-s-Play/sablier-story/avatars/avatar-salem.webp?v=duel-tetes-1', camp: 'joueur',
    }));
    assert.match(html, /class="rpg-avatar-eclatement\b/);
    assert.match(html, /aria-hidden="true"/, 'purement décoratif');
    assert.match(html, /data-camp="joueur"/);
    assert.match(html, /<canvas class="rpg-avatar-eclatement__toile"/, 'la destruction est dessinée');
    assert.match(html, /rpg-avatar-eclatement__cratere/, 'la trace calcinée');
    assert.equal(renderToStaticMarkup(React.createElement(Eclatement, { image: null })), '',
      'sans portrait, aucun calque');
    const avecReplique = renderToStaticMarkup(React.createElement(Eclatement, {
      image: '/Let-s-Play/sablier-story/avatars/avatar-salem.webp?v=duel-tetes-1',
      camp: 'ennemi',
      replique: repliqueDefaite('ifrit-ergs'),
    }));
    assert.match(avecReplique, /rpg-avatar-eclatement__replique/);
    assert.match(avecReplique, /data-phase="replique"/);
    assert.ok(avecReplique.includes(repliqueDefaite('ifrit-ergs')), 'la phrase du personnage est rendue');
    assert.doesNotMatch(avecReplique, /<canvas/, 'rien ne se brise pendant la réplique');
    assert.doesNotMatch(avecReplique, /__cratere/, 'la trace n’existe pas avant la rupture');
  } finally { await vite.close(); }
});

test('en cas de double chute les éclats sont nettoyés et peuvent être rejoués', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>');
  const anciens = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'].map((cle) => [cle, globalThis[cle]]));
  const ancienSetTimeout = globalThis.setTimeout;
  const ancienClearTimeout = globalThis.clearTimeout;
  const timers = new Map();
  let prochainId = 0;
  let root;
  try {
    const { default: Eclatement } = await vite.ssrLoadModule('/src/games/RpgAvatarEclatement.jsx');
    globalThis.window = dom.window;
    globalThis.document = dom.window.document;
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    globalThis.setTimeout = (callback, delai, ...args) => {
      if (delai !== DUREE_ECLATEMENT_MAX) return ancienSetTimeout(callback, delai, ...args);
      const id = ++prochainId;
      timers.set(id, callback);
      return id;
    };
    globalThis.clearTimeout = (id) => {
      if (timers.has(id)) timers.delete(id);
      else ancienClearTimeout(id);
    };
    const host = document.getElementById('root');
    root = createRoot(host);
    const scene = (cle) => React.createElement(React.Fragment, null,
      ...['joueur', 'ennemi'].map((camp) => React.createElement('span', {
        key: camp, className: 'rpg-wizard-plate__avatar is-eclatant',
      }, React.createElement(Eclatement, { key: cle, image: `/${camp}.webp`, camp }))),
      React.createElement('div', { className: 'rpg-overlay rpg-overlay--apres-eclat' },
        React.createElement('button', null, 'Rejouer')));
    await act(async () => root.render(scene(1)));
    assert.equal(host.querySelectorAll('.rpg-avatar-eclatement__toile').length, 2);
    assert.equal(timers.size, 2);
    await act(async () => {
      for (const rappel of [...timers.values()]) rappel();
    });
    assert.equal(host.querySelectorAll('.rpg-avatar-eclatement__toile').length, 0, 'la toile est démontée');
    assert.equal(host.querySelectorAll('.rpg-avatar-eclatement').length, 2,
      'les calques restent : le cratère est la trace du perdant');
    assert.equal(host.querySelectorAll('.rpg-avatar-eclatement__cratere').length, 2);
    assert.equal(host.querySelectorAll('[data-phase="cratere"]').length, 2);
    assert.equal(host.querySelectorAll('.is-eclatant').length, 2, 'les portraits restent masqués');
    assert.equal(host.querySelector('.rpg-overlay button').textContent, 'Rejouer');
    await act(async () => root.render(scene(2)));
    assert.equal(host.querySelectorAll('.rpg-avatar-eclatement__toile').length, 2);
    assert.equal(timers.size, 2, 'les anciens timers sont annulés au démontage');
    await act(async () => root.unmount());
    root = null;
    assert.equal(timers.size, 0, 'aucun timer restant après démontage');
  } finally {
    if (root) await act(async () => root.unmount());
    globalThis.setTimeout = ancienSetTimeout;
    globalThis.clearTimeout = ancienClearTimeout;
    for (const [cle, valeur] of Object.entries(anciens)) {
      if (valeur === undefined) delete globalThis[cle];
      else globalThis[cle] = valeur;
    }
    dom.window.close();
    await vite.close();
  }
});

test('la destruction suit l’horloge CSS, l’écran de fin attend, le mouvement réduit court-circuite', () => {
  assert.match(eclatCss, /\.rpg-avatar-eclatement__toile \{[^}]*animation: rpg-avatar-destruction-horloge calc\(var\(--rpg-eclat-maxi, 2200ms\) \* var\(--rpg-anim-scale, 1\)\)/s,
    'le dessin suit le réglage de vitesse');
  assert.match(composant, /animationName === 'rpg-avatar-destruction-horloge'/);
  assert.match(eclatCss, /pointer-events:\s*none/, 'le calque n’intercepte aucun clic');
  assert.match(eclatCss, /\.rpg-overlay--apres-eclat \{[^}]*calc\(\(var\(--rpg-replique-delai, 0ms\) \+ var\(--rpg-eclat-maxi, 2200ms\) \+ 380ms\) \* var\(--rpg-anim-scale, 1\)\)/s,
    'l’écran de fin attend la réplique, la fin de la destruction, puis une courte pause');

  // Le minuteur qui démonte les éclats et le style posé par la page parlent de
  // la même durée, tous deux à l'échelle du réglage de vitesse.
  assert.match(composant, /import \{ dureeAnimation \} from '\.\/rpgAnimations\.js';/);
  assert.match(composant, /setTimeout\(\(\) => setEclate\(true\), dureeAnimation\(attente\)\)/,
    'les éclats prennent le relais à la fin de la réplique');
  assert.match(composant, /setTimeout\(\(\) => setTermine\(true\), dureeAnimation\(attente \+ DUREE_ECLATEMENT_MAX\)\)/,
    'le cratère reste après le dernier éclat : seul le vol est démonté');
  assert.match(eclatCss, /prefers-reduced-motion: reduce[\s\S]*?display: none/s);
  assert.match(eclatCss, /prefers-reduced-motion: reduce[\s\S]*?\.rpg-overlay--apres-eclat \{ animation: none; opacity: 1; visibility: visible; \}/);
  assert.match(eclatCss, /\.rpg-battle\.is-reduced \.rpg-avatar-eclatement \{ display: none; \}/);
  assert.match(eclatCss, /\.rpg-battle\.is-reduced \.rpg-overlay--apres-eclat \{ animation: none; opacity: 1; visibility: visible; \}/);
});

test('seul l’avatar du perdant éclate, à la fin du duel', () => {
  assert.match(duel, /import RpgAvatarEclatement from '\.\/RpgAvatarEclatement\.jsx';/);
  assert.match(duel, /const eclatementActif = Boolean\(vainqueur\) && !rpgAnimationsReduites\(animReduite\);/);
  assert.match(duel, /const eclatementPlateauEnnemi = eclatementActif && vainqueur !== 'sorcier';/,
    'victoire du joueur → le sorcier éclate');
  assert.match(duel, /const eclatementPlateauJoueur = eclatementActif && vainqueur !== 'joueur';/,
    'défaite du joueur → son avatar éclate');
  assert.match(duel, /rpg-wizard-plate__avatar--ennemi\$\{eclatementPlateauEnnemi \? ' is-eclatant' : ''\}/);
  assert.match(duel, /rpg-wizard-plate__avatar--joueur\$\{eclatementPlateauJoueur \? ' is-eclatant' : ''\}/);
  assert.match(duel, /eclatementPlateauEnnemi && <RpgAvatarEclatement image=\{avatarPlateauAdverse\} camp="ennemi"/);
  assert.match(duel, /eclatementPlateauJoueur && <RpgAvatarEclatement image=\{avatarPlateauJoueur\} camp="joueur"/);
  assert.match(duel, /\$\{eclatementActif \? ' rpg-overlay--apres-eclat' : ''\}/);
  // Le disque, le portrait et les ornements s'effacent quand les éclats
  // arrivent, jamais pendant la réplique : l'effacement est retardé par
  // `--rpg-replique-delai`.
  assert.match(plateauCss, /avatar\.is-eclatant > img[\s\S]{0,240}?avatar\.is-eclatant::before[\s\S]{0,240}?avatar\.is-eclatant::after \{[^}]*animation: rpg-avatar-efface-coup[^}]*var\(--rpg-replique-delai, 0ms\)/s);
  assert.match(plateauCss, /@keyframes rpg-avatar-efface-coup \{\s*from \{ opacity: 1; \}\s*to \{ opacity: 0; \}/,
    'le portrait s’efface d’un coup sec à l’instant du premier éclat');
  assert.match(plateauCss, /--rpg-eclat-portee:/, 'le disque d’éclatement suit la taille de la plaque');
});

test('la table attend la réplique puis l’éclatement avant de s’étendre', () => {
  // La page publie les deux durées : la phrase, puis le vol des éclats.
  assert.match(duel, /import \{ DUREE_ECLATEMENT_MAX, DUREE_REPLIQUE \} from '\.\/rpgAvatarEclats\.js';/);
  assert.match(duel, /'--rpg-eclat-maxi': `\$\{DUREE_ECLATEMENT_MAX\}ms`/, 'la feuille et le composant partagent la même durée');
  assert.match(duel, /'--rpg-replique-delai': `\$\{DUREE_REPLIQUE\}ms`/, 'la durée de la réplique est publiée à la feuille');
  assert.match(duel, /data-eclat-actif=\{eclatementActif \? 'true' : undefined\}/, 'la table sait qu’un éclatement est en cours');
  // Le territoire du gagnant s'étend après la phrase et l'éclatement, pas pendant.
  assert.match(combatCss, /\.card-table--decoupee\[data-eclat-actif\] \{[^}]*transition-delay: calc\(\(var\(--rpg-replique-delai, 0ms\) \+ var\(--rpg-eclat-maxi, 2200ms\)\) \* var\(--rpg-anim-scale, 1\)\);/s,
    'l’extension du plateau attend le dernier éclat');
  assert.match(combatCss, /\.card-table\[data-eclat-actif\] \.rpg-plateau-lisere \{[^}]*transition-delay: calc\(\(var\(--rpg-replique-delai, 0ms\) \+ var\(--rpg-eclat-maxi, 2200ms\)\) \* var\(--rpg-anim-scale, 1\)\);/s);
  assert.match(combatCss, /\[data-vainqueur="sorcier"\] \.rpg-wizard-plate--joueur \{\s*animation-delay: calc\(\(var\(--rpg-replique-delai, 0ms\) \+ var\(--rpg-eclat-maxi, 2200ms\)\) \* var\(--rpg-anim-scale, 1\)\);/,
    'le camp vaincu ne pâlit qu’une fois ses éclats retombés');
});

test('le perdant dit sa phrase, puis laisse une trace calcinée', () => {
  // La réplique : une bulle par camp, du côté libre du plateau.
  assert.match(eclatCss, /\.rpg-avatar-eclatement__replique \{[^}]*max-width: min\(230px, 46vw\)/s,
    'la bulle reste lisible sans envahir la table');
  assert.match(eclatCss, /\[data-camp="ennemi"\] \.rpg-avatar-eclatement__replique \{ top: calc\(100% \+ 26px\); \}/,
    'camp adverse : la bulle descend sous la jauge de vie');
  assert.match(eclatCss, /\[data-camp="joueur"\] \.rpg-avatar-eclatement__replique \{ bottom: calc\(100% \+ 6px\); \}/,
    'camp du joueur : la bulle monte');
  assert.match(eclatCss, /animation: rpg-avatar-replique-vie calc\(var\(--rpg-replique-delai, 1600ms\) \* var\(--rpg-anim-scale, 1\)\)/,
    'la bulle vit exactement le temps de la phrase');
  // La trace : sous l'avatar, sans propriété de mise en page animée.
  const cratere = corpsDe(eclatCss, '.rpg-avatar-eclatement__cratere {');
  assert.match(cratere, /left: 50%;[\s\S]*width: 150%;/, 'posée sous le disque, un peu plus large que lui');
  assert.doesNotMatch(cratere, /(top|right|margin|padding|font-size):\s*[^v]/, 'aucun déplacement de mise en page');
  assert.match(eclatCss, /@keyframes rpg-avatar-cratere-nait/);
  assert.match(eclatCss, /@keyframes rpg-avatar-replique-vie/);
  // Le composant, lui, garde le cratère après le vol des éclats.
  assert.match(composant, /\{eclate && <span className="rpg-avatar-eclatement__cratere" \/>\}/);
  assert.match(composant, /\{eclate && !termine && <ToileDestruction image=\{image\} \/>\}/);
  assert.match(composant, /data-phase=\{termine \? 'cratere' : eclate \? 'eclats' : 'replique'\}/);
});

test('chaque avatar du plateau a sa dernière phrase, jamais vide', () => {
  assert.equal(DUREE_REPLIQUE, 1600, 'une phrase courte : la fin de duel ne s’éternise pas');
  for (const [id, ligne] of Object.entries(REPLIQUES_DEFAITE)) {
    assert.ok(RPG_AVATARS_DUEL_IDS.includes(id), `${id} est bien un avatar du plateau`);
    assert.ok(ligne.length >= 20 && ligne.length <= 70, `${id} : phrase courte (${ligne.length} caractères)`);
    assert.doesNotMatch(ligne, /^\s|\s$|\s{2}/, `${id} : pas d'espace parasite`);
    assert.equal(repliqueDefaite(id), ligne);
  }
  assert.ok(Object.keys(REPLIQUES_DEFAITE).length >= 30, 'la tour entière a sa réplique');
  assert.match(REPLIQUE_DEFAITE_GENERIQUE, /\S/);
  assert.equal(repliqueDefaite('avatar-inconnu'), REPLIQUE_DEFAITE_GENERIQUE,
    'un avatar sans réplique dédiée ne laisse jamais de bulle vide');
  // La page choisit la réplique du camp qui éclate, jamais celle du gagnant.
  assert.match(duel, /const repliqueAdverse = repliqueDefaite\(personnageSorcier \?\? 'ifrit-ergs'\);/);
  assert.match(duel, /const repliqueJoueur = repliqueDefaite\(avatarDeProfil\(profilJoueur\)\?\.id \?\? 'salem'\);/);
  assert.match(duel, /<RpgAvatarEclatement image=\{avatarPlateauAdverse\} camp="ennemi" replique=\{repliqueAdverse\} \/>/);
  assert.match(duel, /<RpgAvatarEclatement image=\{avatarPlateauJoueur\} camp="joueur" replique=\{repliqueJoueur\} \/>/);
});

test('le médaillon du perdant s’atténue sans quitter sa place', () => {
  // Les plaques sont centrées par `translateX(-50%)` : une animation de
  // transform l'écraserait et le médaillon partirait sur le côté.
  const iKeyframesPlaque = combatCss.indexOf('@keyframes rpg-victoire-plateau-sable');
  assert.ok(iKeyframesPlaque > 0, 'la plaque a sa propre animation');
  const keyframesPlaque = blocCss(combatCss, iKeyframesPlaque);
  assert.doesNotMatch(keyframesPlaque, /transform|translate|scale|rotate/, 'aucun déplacement du médaillon');
  assert.match(keyframesPlaque, /100% \{ opacity: \.22; \}/);
  const reglesPlaques = combatCss.slice(
    combatCss.indexOf('.card-table[data-vainqueur="joueur"] .rpg-wizard-plate--ennemi,'),
    iKeyframesPlaque);
  assert.match(reglesPlaques, /animation: rpg-victoire-plateau-sable calc\(1s \* var\(--rpg-anim-scale, 1\)\)/);
  assert.match(reglesPlaques, /\.card-table\[data-vainqueur="sorcier"\] \.rpg-wizard-plate--joueur \{/);
  // Les rangées, elles, gardent leur affaissement.
  const rangees = combatCss.slice(
    combatCss.indexOf('.card-table[data-vainqueur="joueur"] .card-row--ennemi,'),
    combatCss.indexOf('@keyframes rpg-victoire-sable'));
  assert.match(rangees, /animation: rpg-victoire-sable calc\(1s \* var\(--rpg-anim-scale, 1\)\)/);
  assert.doesNotMatch(rangees, /rpg-wizard-plate/, 'les plaques ne sont plus dans la règle qui se déplace');
});

test('les avatars du plateau ont été agrandis d’un seul cran', () => {
  assert.match(plateauCss, /--rpg-avatar-plateau: clamp\(84px, 10\.4vw, 140px\);/);
  assert.match(plateauCss, /--rpg-eclat-portee: calc\(var\(--rpg-avatar-plateau\) \* \.82\);/,
    'le disque d’éclatement suit le médaillon agrandi');
  assert.match(plateauCss, /--rpg-avatar-height: clamp\(56px, calc\(var\(--duel-card\) \* 1\.2\), 96px\);/);
  assert.match(plateauCss, /--rpg-eclat-portee: calc\(var\(--rpg-avatar-height\) \* \.82\);/);
  assert.doesNotMatch(plateauCss, /9\.5vw, 128px/, 'plus aucune taille d’avatar en dur ailleurs');
});

test('une démonstration autonome permet de revoir l’éclatement', () => {
  const html = readFileSync(new URL('../scripts/rpg-avatar-eclatement.html', import.meta.url), 'utf8');
  const demo = readFileSync(new URL('../scripts/rpg-avatar-eclatement-smoke.jsx', import.meta.url), 'utf8');
  assert.match(html, /rpg-avatar-eclatement-smoke\.jsx/, 'la page charge la démo');
  assert.match(demo, /import RpgAvatarEclatement from '\.\.\/src\/games\/RpgAvatarEclatement\.jsx';/);
  assert.match(demo, /is-eclatant/, 'le disque s’efface quand les éclats arrivent');
  assert.match(demo, /Rejouer/, 'un bouton relance l’animation');
  assert.match(demo, /avatar-salem\.webp/, 'le portrait existant, aucun asset nouveau');
  assert.doesNotMatch(demo, /\.png/i);
});
