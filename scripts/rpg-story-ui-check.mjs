import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'vite';
import { JSDOM } from 'jsdom';

// Smoke de l’interface active : chronique intégrée, Atlas, détail d’étage et
// lancement de duel. L’ancienne galerie de maquettes n’est plus une destination.
const environmentBeforeBuild = process.env.NODE_ENV;
await build({
  logLevel: 'error',
  build: { ssr: 'scripts/rpg-story-smoke.jsx', outDir: 'node_modules/.cache/rpg-story', emptyOutDir: true },
});
if (environmentBeforeBuild === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = environmentBeforeBuild;

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/jeu/sablier-de-bab-el',
  pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { checkRpgStory } = await import('../node_modules/.cache/rpg-story/rpg-story-smoke.js');
try {
  await checkRpgStory(assert);
} finally {
  dom.window.close();
}

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const pageSource = read('../src/games/RpgDuelPage.jsx');
const storyHook = read('../src/games/useRpgStory.js');
const atlasSource = read('../src/games/RpgConqueteCarte.jsx');
const chronicleSource = read('../src/games/RpgConqueteRecit.jsx');

assert.match(pageSource, /<RpgConqueteRecit progression=\{progressionHistoire\} onLireScene=\{onLireSceneConquete\}/,
  'la chronique est branchée dans l’écran Conquête');
assert.match(pageSource, /<RpgConqueteCarte[\s\S]*?bilan=\{bilanConquete\}/,
  'la carte active utilise le bilan de progression de Conquête');
assert.match(pageSource, /onLireSceneConquete=\{enregistrerFragmentConquete\}/,
  'la lecture du récit passe au gestionnaire de fragments');
assert.doesNotMatch(pageSource, /RpgStoryScene|screen\s*===\s*['"]histoire['"]|onLireSceneHistoire/,
  'aucun lecteur ni écran autonome de l’ancienne campagne n’est branché');
assert.match(storyHook, /marquerEtageVaincu\(etat, etageId\)/,
  'la victoire ne modifie que la progression des étages');
assert.match(storyHook, /marquerSceneConqueteLue\(etat, sceneId, choixFin\)/,
  'la lecture ne modifie que la chronique Conquête');
assert.match(pageSource, /nouvellePartie\(\{ etageId \}\)/,
  'un lancement d’étage crée une nouvelle partie avec son identifiant');
assert.ok(atlasSource.includes("'Afficher la liste des tours'"),
  'la carte garde un parcours alternatif accessible par liste');
assert.match(atlasSource, /aria-label="Explorer la carte"/,
  'la carte expose une région de navigation clavier');
assert.match(chronicleSource, /data-conquete-chronique/,
  'la chronique intégrée expose son point d’ancrage de vérification');

// Règles CSS ciblées sur les interfaces encore jouables.
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');
const cssRules = (path) => [...stripComments(read(path)).matchAll(/([^{}]+)\{([^{}]*)\}/g)]
  .map(([, selector, body]) => ({ selectors: selector.split(',').map((part) => part.trim().replace(/\s+/g, ' ')), body }));
const rulesFor = (rules, selector) => rules.filter((rule) => rule.selectors.includes(selector));
const declared = (rules, selector, property) => rulesFor(rules, selector)
  .flatMap((rule) => [...rule.body.matchAll(new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*([^;]+)`, 'g'))]
    .map((match) => match[1].trim()));
const customProps = (rules, selector) => rulesFor(rules, selector)
  .flatMap((rule) => [...rule.body.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]));
const customValues = (rules, selector) => Object.fromEntries(rulesFor(rules, selector)
  .flatMap((rule) => [...rule.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)]
    .map((match) => [match[1], match[2].toLowerCase().replace(/\s+/g, '')])));

const storyCss = cssRules('../src/games/rpg-story.css');
const battleCss = cssRules('../src/games/rpg-battle.css');
const atlasCss = cssRules('../src/games/rpg-conquete-carte.css');
const chronicleCss = cssRules('../src/games/rpg-conquete-recit.css');
const lightBattle = ":root[data-theme='light'] .rpg-battle";

const floorNotes = storyCss.filter((rule) => rule.selectors.some((selector) =>
  /\.rpg-story-floor__copy small(?:$|:not\()/.test(selector)));
assert.ok(floorNotes.length > 0, 'la note de chaque étage a une règle de style');
for (const rule of floorNotes) {
  assert.doesNotMatch(rule.body, /text-overflow|white-space\s*:\s*nowrap/,
    'la description d’étage passe à la ligne et reste lisible en entier');
}
for (const rule of storyCss.filter((rule) => rule.selectors.some((selector) =>
  /\.rpg-story-floor:disabled(?:\s|$)/.test(selector)))) {
  assert.doesNotMatch(rule.body, /(?:^|[;\s])opacity\s*:/,
    'un étage verrouillé reste lisible au lieu d’être estompé par opacity');
}

const overlayLayers = declared(battleCss, '.rpg-overlay', 'z-index').map(Number);
assert.ok(overlayLayers.length > 0 && overlayLayers.every((layer) => layer > 40),
  'la fin de duel reste au-dessus de la main de cartes');
assert.ok(declared(battleCss, '.rpg-btn', 'justify-content').includes('center'),
  'les libellés des boutons de duel restent centrés');
for (const [property, value] of [['flex-direction', 'row'], ['align-items', 'center'], ['justify-content', 'center']]) {
  assert.ok(declared(storyCss, '.rpg-overlay__actions .rpg-btn', property).includes(value),
    `les boutons de fin de duel déclarent ${property}: ${value}`);
}
assert.ok(declared(storyCss, '.rpg-overlay__actions .rpg-btn', 'min-height').length > 0,
  'les boutons de fin de duel gardent une cible tactile minimale');
assert.ok(declared(battleCss, '.rpg-mode-menu__content', 'grid-template-columns')
  .some((value) => /minmax\(\s*0\s*,\s*1fr\s*\)/.test(value)),
'la colonne du menu reste bornée sur téléphone');
assert.match(pageSource, /rpg-duel-nav__story-mode/,
  'la navigation du duel isole le libellé Conquête');
assert.match(pageSource, /rpg-duel-nav__story-floor/,
  'la navigation du duel isole le nom de l’étage');
assert.ok(declared(storyCss, '.rpg-duel-nav__story', 'white-space').includes('nowrap'),
  'le libellé de Conquête reste sur une seule ligne');
assert.deepEqual(declared(storyCss, '.rpg-battle--touch .rpg-duel-nav__story-floor', 'display'), ['none'],
  'le nom long de l’étage se replie sur téléphone sans couper Conquête');

assert.ok(declared(atlasCss, '.rpg-atlas button:focus-visible', 'outline').some((value) => value.includes('2px solid')),
  'les commandes de l’Atlas ont un indicateur de focus visible');
assert.ok(declared(atlasCss, '.rpg-atlas__viewport', 'touch-action').includes('none'),
  'les gestes tactiles de la carte sont maîtrisés par son viewport');
assert.ok(declared(atlasCss, '.rpg-atlas-fiche__jouer', 'min-height').some((value) => parseFloat(value) >= 44),
  'le bouton d’entrée dans une tour respecte une hauteur tactile confortable');
assert.ok(declared(atlasCss, '.rpg-atlas--plein-ecran .rpg-atlas__liste', 'position').includes('absolute'),
  'la liste des tours se superpose à la carte en plein écran sans la remplacer');
assert.ok(declared(chronicleCss, '.rpg-conquete-chronique__prochain', 'flex-direction').includes('column'),
  'le prochain fragment se réorganise en colonne sur écran étroit');
assert.ok(declared(chronicleCss, '.rpg-conquete-lecture__choix > div', 'grid-template-columns').includes('1fr'),
  'les deux choix finaux du lecteur plein écran s’empilent sur téléphone');
assert.ok(declared(chronicleCss, '.rpg-conquete-chronique__barre i', 'transition').includes('none'),
  'la progression narrative respecte la réduction des animations');

// L’écran du duel reste sombre dans les deux thèmes. Les jetons du site lus par
// le jeu sont réancrés sur le conteneur de combat, jamais inversés en encre sombre.
const darkValues = customValues(cssRules('../src/styles.css'), ':root');
const lightValues = customValues(cssRules('../src/theme.css'), ":root[data-theme='light']");
const lightTokens = Object.keys(lightValues).filter((token) => lightValues[token] !== darkValues[token]);
const rpgSheets = ['rpg-battle.css', 'rpg-mobile.css', 'rpg-story.css', 'rpg-deckbox.css',
  'rpg-conquete-carte.css', 'rpg-conquete-recit.css'].map((file) => stripComments(read(`../src/games/${file}`)));
const usedTokens = [...new Set(rpgSheets.flatMap((css) => [...css.matchAll(/var\(\s*(--[\w-]+)/g)]
  .map((match) => match[1])))]
  .filter((token) => lightTokens.includes(token));
const pinnedTokens = customProps(battleCss, lightBattle);
assert.ok(usedTokens.length > 0, 'le contrôle de thème trouve les jetons réellement utilisés');
assert.deepEqual(usedTokens.filter((token) => !pinnedTokens.includes(token)), [],
  `chaque jeton clair lu par le jeu est réancré sur « ${lightBattle} »`);
assert.ok(declared(battleCss, lightBattle, 'color-scheme').includes('dark'),
  'les contrôles natifs du duel restent sombres');
assert.doesNotMatch(read('../src/theme.css'), /\[data-theme='light'\][^{,]*rpg-/,
  'le thème clair du site ne force pas une encre sombre sur les composants RPG');
assert.match(read('./theme-ink-sweep.mjs'), /'\\\\\.rpg-'/,
  'le balayage automatique du thème exclut toujours les composants RPG');

console.log('✓ Conquête : chronique intégrée, lecture séparée des victoires, Atlas et détail des 12 tours');
console.log('✓ Conquête : verrous d’étage, démarrage d’un duel neuf et relecture de la progression v3');
console.log('✓ Interface : commandes de carte et de chronique accessibles, mise en page mobile et fin de duel lisible');
console.log('✓ Duel : textes et jetons de thème protégés contre les régressions de contraste');
