import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DUREE_POIDS, directionDuCoup, forceDuCoup, reculDuCoup, tremblementVoisin } from '../src/games/rpgPoidsCoups.js';
import { ATTENTE_COUP_FINAL, CONTACT_FINAL, DUREE_COUP_FINAL, PAS_RALENTI, PAS_ZOOM, campDuCoupFinal } from '../src/games/rpgCoupFinal.js';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');
const ampleur = (pas) => Math.max(...pas.map(({ translate }) => Math.hypot(...translate.split(' ').map(parseFloat))));

test('la force suit les dégâts réellement infligés', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 20].map(forceDuCoup), [0, 0, 1, 1, 2, 2, 3, 3]);
});

test('la carte recule à l’opposé de celui qui frappe, plus loin sous un gros coup, et revient', () => {
  const impact = { source: { x: 100, y: 300 }, destination: { x: 100, y: 100 } };
  const versLeHaut = directionDuCoup({ point: { ...impact.destination } }, impact);
  assert.ok(versLeHaut.y < 0);
  assert.ok(directionDuCoup({ point: { ...impact.source } }, impact).y > 0);
  const ampleurs = [0, 1, 2, 3].map((force) => ampleur(reculDuCoup(force, versLeHaut)));
  assert.ok(ampleurs.every((a, i) => !i || a > ampleurs[i - 1] * 1.4));
  assert.equal(parseFloat(reculDuCoup(3, versLeHaut).at(-1).translate), 0);
});

test('seuls les gros coups font trembler les voisines, de moins en moins loin', () => {
  assert.equal(tremblementVoisin(1, 100, 100, 'a'), null);
  const pres = tremblementVoisin(3, 100, 100, 'a'), loin = tremblementVoisin(3, 220, 100, 'a');
  assert.ok(ampleur(pres.pas) > ampleur(loin.pas));
  assert.ok(loin.retard > pres.retard);
  assert.equal(tremblementVoisin(3, 900, 100, 'a'), null);
});

test('le coup final demande une frappe au sorcier et un seul vaincu', () => {
  assert.equal(campDuCoupFinal('joueur', 4), 'ennemi');
  assert.equal(campDuCoupFinal('sorcier', 2), 'joueur');
  assert.equal(campDuCoupFinal('joueur', 0), null);
  assert.equal(campDuCoupFinal('egalite', 3), null);
  assert.equal(campDuCoupFinal(null, 3), null);
});

test('le ralenti rend sa vitesse au jeu avant la dernière phrase, et la vue revient en place', () => {
  assert.equal(PAS_RALENTI.at(-1)[1], 1);
  assert.ok(PAS_RALENTI.at(-1)[0] < ATTENTE_COUP_FINAL && CONTACT_FINAL < ATTENTE_COUP_FINAL);
  assert.deepEqual([PAS_ZOOM[0].scale, PAS_ZOOM.at(-1).scale], [1, 1]);
  assert.ok(PAS_ZOOM.every((p, i) => !i || p.offset > PAS_ZOOM[i - 1].offset));
});

test('les horloges des feuilles suivent les durées du dessin', () => {
  assert.match(lire('rpg-poids-coups.css'), new RegExp(`${DUREE_POIDS / 1000}s \\*`));
  assert.match(lire('rpg-coup-final.css'), new RegExp(`${DUREE_COUP_FINAL / 1000}s \\*`));
});

test('le duel et la Conquête partagent le poids des coups, jamais en mouvement réduit', () => {
  const duel = lire('RpgDuelPage.jsx');
  assert.match(duel, /impact\.impacts\.length && !animationsReduites\(\)/);
  assert.match(duel, /const vaincu = animationsReduites\(\) \? null : campDuCoupFinal/);
  assert.match(lire('RpgMobaBoard.jsx'), /impact\.impacts\.length && !rpgAnimationsReduites\(\)\) ajouterPoids/);
  for (const feuille of ['rpg-poids-coups.css', 'rpg-coup-final.css']) assert.match(lire(feuille), /prefers-reduced-motion: reduce\) \{[^}]*display: none/);
});

test('le coup final ne déplace plus la créature vers l’avatar, mais conserve la scène de fin', () => {
  const composant = lire('RpgCoupFinal.jsx');
  assert.doesNotMatch(composant, /pasDeCharge|sourceId|attaquant\.animate|style\.zIndex/);
  assert.doesNotMatch(lire('rpgCoupFinal.js'), /pasDeCharge/);
  assert.match(composant, /surface\.animate\(PAS_ZOOM/);
  assert.match(composant, /PAS_RALENTI/);
  assert.match(composant, /vue\?\.cancel\(\)/);
  const duel = lire('RpgDuelPage.jsx');
  assert.match(duel, /setCoupFinal\(\{ token: `pvp-/);
  assert.match(duel, /setCoupFinal\(\{ token: `final-/);
  assert.match(duel, /<RpgAvatarEclatement/);
});
