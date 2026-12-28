import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const css = lire('../src/games/rpg-navigation-icones.css');
const page = lire('../src/games/RpgDuelPage.jsx');
const nav = page.slice(page.indexOf('<nav className="rpg-mode-menu__switch"'), page.indexOf('</nav>'));

test('les icônes modernes passent après l’habillage de la barre', () => {
  const relief = page.indexOf("import './rpg-navigation-relief.css'");
  assert.ok(relief > 0 && page.indexOf("import './rpg-navigation-icones.css'") > relief);
});

test('le Souk montre son coffret, son solde et annonce les boosters offerts', () => {
  assert.ok(existsSync(new URL('../src/games/navigation/coffret-souk.webp', import.meta.url)));
  assert.match(nav, /<img className="rpg-mode-menu__souk-piece" src=\{coffretSouk\} alt=""/);
  assert.match(nav, /offreActive && <span className="rpg-mode-menu__souk-offert" aria-hidden="true">/);
  assert.match(nav, /boosters offerts/, 'le ruban est décoratif : le nom accessible le dit aussi');
});

test('la barre n’anime que transform et opacity', () => {
  for (const [, etapes] of css.matchAll(/@keyframes [\w-]+ \{((?:[^{}]*\{[^{}]*\})+)\s*\}/g)) {
    for (const [, propriete] of etapes.matchAll(/([a-z-]+)\s*:/g)) assert.ok(['transform', 'opacity'].includes(propriete), propriete);
  }
});

test('fiche de deck : la suppression se confirme et peut s’annuler', () => {
  const fiche = page.slice(page.indexOf('id="rpg-deck-detail"'), page.indexOf('<RpgDeckLecture'));
  assert.match(fiche, /if \(!suppressionEnCours\) \{ setSuppressionEnCours\(true\); return; \}/);
  assert.match(fiche, /setSuppressionEnCours\(false\); \}\}>\s*Garder le deck/);
  for (const nom of ['jouer', 'modifier', 'dupliquer', 'supprimer', 'retour']) assert.match(fiche, new RegExp(`<RpgIconeAction nom="${nom}" />`));
});
