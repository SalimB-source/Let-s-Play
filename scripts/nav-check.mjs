import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';

const styles = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8');
const themeStyles = readFileSync(new URL('../src/theme.css', import.meta.url), 'utf8');
assert.match(styles, /\.brand-logo\{\s*height:50px;width:auto;aspect-ratio:1248\/905;object-fit:contain;\s*flex:none;/, 'logo desktop à taille renforcée, ratio natif et sans flex-shrink');
assert.match(styles, /\.nav\.scrolled \.brand-logo\{height:44px\}/, 'logo encore lisible après défilement');
assert.match(styles, /\.nav-primary \.nav-submenu a\{\s*display:flex;align-items:center;justify-content:center;text-align:center/, 'liens du dropdown centrés');
assert.match(themeStyles, /\.nav \.nav-primary \.nav-submenu a,[\s\S]{0,160}color:var\(--ink\) !important/, 'liens dropdown lisibles sur le panneau clair');
assert.match(themeStyles, /\[data-theme='light'\] \.actus-card\{[\s\S]{0,120}background:#4f3494/, 'cartes Actus violettes en thème clair');
assert.match(themeStyles, /\[data-theme='light'\] \.actus-card-copy p\{color:rgba\(255,255,255,\.9\)\}/, 'descriptions des cartes Actus lisibles en thème clair');
assert.match(themeStyles, /\[data-theme='light'\] \.nav,\n\[data-theme='light'\] \.nav\.scrolled,[\s\S]{0,220}background:rgba\(79,52,148,\.84\);/,
  'île claire : violet de marque translucide (verre), pas un aplat opaque');
assert.match(themeStyles, /background:rgba\(79,52,148,\.84\);\n  backdrop-filter:blur\(18px\) saturate\(1\.35\);/,
  'île claire : le flou du verre accompagne le voile translucide');
assert.doesNotMatch(themeStyles, /\[data-theme='light'\] \.nav\{[\s\S]{0,80}background:#4f3494;/,
  'île claire : le violet reste translucide (aucun retour à l\'aplat opaque)');
execFileSync('npx', ['vite', 'build', '--ssr', 'scripts/nav-smoke.jsx', '--outDir', 'node_modules/.cache/nav', '--emptyOutDir', '--logLevel', 'error'], { stdio: 'inherit' });
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { checkNav } = await import('../node_modules/.cache/nav/nav-smoke.js');
try {
  await checkNav(assert);
  console.log('OK — logo visible, menu « Actus » et lien « Jeux » conformes.\n');
} finally {
  dom.window.close();
}
