import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import postcss from 'postcss';

const css = readFileSync(new URL('../src/games/rpg-avatars-plateau.css', import.meta.url), 'utf8');
const sheet = postcss.parse(css);
const rules = [];
sheet.walkRules(rule => rules.push(rule));
const decl = (rule, name) => rule.nodes.find(node => node.type === 'decl' && node.prop === name)?.value;
const ruleWith = (prop, value) => rules.find(rule => decl(rule, prop) === value);

test('perspective des cases et des cartes réellement posées, sans transformer le calque de ciblage', () => {
  const perspective = ruleWith('perspective', '900px');
  assert.ok(perspective);
  assert.match(perspective.selector, /\.card-row/);
  assert.match(perspective.selector, /\.rpg-creature-slot/);
  assert.equal(decl(perspective, 'transform'), undefined);
  assert.equal(decl(perspective, 'pointer-events'), undefined);
});

test('élévation limitée aux pointeurs fins et respect des préférences de mouvement', () => {
  const elevation = ruleWith('translate', '0 -6px');
  assert.ok(elevation);
  assert.match(elevation.selector, /:hover/);
  assert.match(elevation.selector, /:focus-within/);
  assert.match(elevation.selector, /:not\(\.is-reduced\)/);
  assert.match(elevation.parent.params, /hover:\s*hover/);
  assert.match(elevation.parent.params, /pointer:\s*fine/);
  assert.match(elevation.parent.params, /prefers-reduced-motion:\s*no-preference/);
  assert.equal(decl(elevation, 'z-index'), '20');
});

const mobaCss = readFileSync(new URL('../src/games/rpg-moba.css', import.meta.url), 'utf8');
const mobaRules = [];
postcss.parse(mobaCss).walkRules(rule => mobaRules.push(rule));
const mobaRuleWith = (prop, value) => mobaRules.find(rule => decl(rule, prop) === value);

test('au repos, une carte posée reste à plat, au format 4:5 de la main', () => {
  for (const [nom, liste] of [['duel', rules], ['Conquête', mobaRules]]) for (const rule of liste) {
    if (!/\.card-row|\.rpg-creature-slot|\.moba__(?:real|plain|ghost)-slot/.test(rule.selector)) continue;
    for (const prop of ['rotate', 'transform']) assert.doesNotMatch(decl(rule, prop) ?? '', /^x |rotateX/, `${nom} : ${rule.selector}`);
  }
});

test('mobile : ombre visible au repos, sans ajouter de mouvement', () => {
  const ombreDuel = rules.find(rule => rule.selector.includes('rpg-battle--touch') && rule.selector.includes('rpg-relief-ombre'));
  const ombreMoba = mobaRules.find(rule => rule.selector.includes('rpg-relief-ombre') && decl(rule, 'opacity') === '.8');
  assert.equal(decl(ombreDuel, 'transition'), 'none');
  assert.equal(decl(ombreMoba, 'transition'), 'none');
});

test('survol Conquête des armes désactivé en mouvement réduit et pendant les combats', () => {
  const elevation = mobaRuleWith('translate', '0 -6px');
  assert.ok(elevation);
  assert.match(elevation.parent.params, /prefers-reduced-motion:\s*no-preference/);
  assert.match(elevation.selector, /is-reduced/);
  assert.match(elevation.selector, /focus-within/);
  for (const etat of ['is-attacking', 'is-blocking', 'data-combat-tilted', 'fx-enter', 'fx-lunge', 'fx-hit']) assert.ok(elevation.selector.includes(etat), etat);
});
