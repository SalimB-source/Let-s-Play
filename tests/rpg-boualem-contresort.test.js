import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

test('la page ne fait plus choisir la nouvelle cible au lanceur du sort', () => {
  const page = lire('../src/games/RpgDuelPage.jsx');
  assert.doesNotMatch(page, /boualemProtege/, 'le vieux détour qui faisait cliquer le lanceur a disparu');
  assert.doesNotMatch(page, /choisissez une nouvelle cible légale pour le relancer/,
    'l’invite du lanceur a disparu');
  assert.match(page, /duel\.boualemEnAttente\?\.cote === 'joueur'/,
    'la page affiche l’attente du camp qui joue Boualem');
  assert.match(page, /rpgResoudreContresortBoualem\(duel, 'joueur', entite\.id\)/,
    'le clic du contrôleur résout l’attente');
  assert.match(page, /type: 'resoudre-boualem'/, 'le clic est transmis au serveur en PvP');
  assert.match(page, /la vôtre ou celle du lanceur/, 'le bandeau dit qui choisit et quelles créatures sont visées');
  assert.match(page, /const resoudreBoualemClic = \(entite\)/, 'un seul chemin de clic pour les deux camps');
  assert.match(page, /const cliquerCreatureEnnemie = \(entite\) => \{[\s\S]{0,400}?resoudreBoualemClic\(entite\)/,
    'une créature du lanceur peut aussi être cliquée');
});
