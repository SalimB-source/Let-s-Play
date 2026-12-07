/**
 * Contrôle de la visionneuse des captures d'article — `npm run check:gallery`.
 *
 * Les galeries intégrées au corps des articles (actus, dossiers, tests) sont
 * cliquables : une capture ouvre la visionneuse, qui l'affiche en grand, sans
 * recadrage. Ce comportement est invisible pour un contrôle de rendu statique —
 * il faut vraiment cliquer. Le script monte donc la galerie dans jsdom avec la
 * vraie pile React et déroule les gestes du lecteur :
 *
 *   1. la grille : une capture = un bouton, avec son texte alternatif ;
 *   2. l'ouverture : clic sur la deuxième capture, visionneuse posée sur
 *      <body> (portail), visuel et légende attendus, page verrouillée ;
 *   3. la navigation : flèches du clavier et boutons, avec bouclage ;
 *   4. la fermeture : Échap, bouton, clic sur le fond — et pas sur le cadre —
 *      avec restitution du défilement et du focus à la vignette d'origine ;
 *   5. les cas limites : une seule capture (aucune flèche), `full` servi à la
 *      place de `src` dans la visionneuse ;
 *   6. le rendu serveur : aucune visionneuse dans le HTML initial ;
 *   7. les données : chaque visuel du catalogue porte un texte alternatif.
 */
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import fs from 'node:fs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'node_modules', '.cache', 'gallery-lightbox-smoke');

execFileSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', 'build', '--ssr', 'scripts/gallery-lightbox-smoke.jsx', '--outDir',
   path.relative(root, outDir), '--emptyOutDir', '--logLevel', 'error'],
  { cwd: root, stdio: 'inherit' },
);

/* ------------------------------------------------------------ environnement */

const dom = new JSDOM('<!doctype html><html><body><div id="page"></div></body></html>', {
  url: 'https://letsplay.test/Let-s-Play/',
  pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.localStorage = dom.window.localStorage;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { React, ArticleGallery, articleGalleries, renderGallery, dossierSlugs, getDossier, gameTests } = await import(
  path.join(outDir, 'gallery-lightbox-smoke.js')
);
const { createRoot } = await import('react-dom/client');
const act = React.act || React.default?.act;

let failures = 0;
function check(label, actual, expected) {
  const ok = Object.is(actual, expected);
  if (!ok) failures += 1;
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${label}${ok ? ` → ${actual}` : ` → ${actual} (attendu : ${expected})`}`);
}
const ok = (label, condition) => check(label, Boolean(condition), true);

const { document: doc } = dom.window;
const q = (selector) => doc.querySelector(selector);
const qa = (selector) => [...doc.querySelectorAll(selector)];
const lightbox = () => q('.article-lightbox');

async function click(element) {
  await act(async () => {
    element.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true, cancelable: true }));
  });
}
async function press(key) {
  await act(async () => {
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

/* ------------------------------------------------------------------ fixture */

const GALLERY = {
  label: 'GOD OF WAR LAUFEY',
  meta: 'SANTA MONICA STUDIO · PS BLOG',
  items: [
    { src: 'screenshots/demo/01.jpg', alt: 'Faye face à Begtse', caption: '01 / Faye face à Begtse' },
    { src: 'screenshots/demo/02.jpg', full: 'screenshots/demo/02-large.jpg', alt: 'L’arc-serpent de Faye', caption: '02 / L’arc-serpent' },
    { src: 'https://cdn.test/03.jpg', alt: 'L’édition numérique Deluxe', caption: '03 / L’édition Deluxe' },
  ],
  credit: 'Visuels officiels — Santa Monica Studio.',
};

const container = q('#page');
const root2 = createRoot(container);
await act(async () => { root2.render(React.createElement(ArticleGallery, GALLERY)); });

/* -------------------------------------------------- 1. la grille est cliquable */

console.log('\n[1/7] La grille : une capture = un bouton\n');

const triggers = qa('.article-gallery-open');
check('trois captures, trois boutons', triggers.length, 3);
check('chaque bouton est un <button type="button">', triggers.every((b) => b.tagName === 'BUTTON' && b.type === 'button'), true);
check('chaque bouton annonce la capture qu’il agrandit', triggers.every((b, i) => b.getAttribute('aria-label')?.includes(GALLERY.items[i].alt)), true);
check('chaque bouton annonce sa position', triggers[1].getAttribute('aria-label').includes('2 sur 3'), true);
check('chaque bouton ouvre un dialogue', triggers.every((b) => b.getAttribute('aria-haspopup') === 'dialog'), true);
check('le texte alternatif reste sur l’image', qa('.article-gallery-open img').map((i) => i.getAttribute('alt')).join(' | '), GALLERY.items.map((i) => i.alt).join(' | '));
check('les chemins locaux prennent le préfixe du site', q('.article-gallery-open img').getAttribute('src'), '/Let-s-Play/screenshots/demo/01.jpg');
check('les URL officielles passent telles quelles', qa('.article-gallery-open img')[2].getAttribute('src'), 'https://cdn.test/03.jpg');
check('les légendes restent sous la grille', qa('.article-gallery-item figcaption').length, 3);
ok('aucune visionneuse tant qu’on n’a pas cliqué', !lightbox());

/* ------------------------------------------------------------ 2. l’ouverture */

console.log('\n[2/7] L’ouverture : clic sur la deuxième capture\n');

await click(triggers[1]);

check('la visionneuse s’ouvre', Boolean(lightbox()), true);
check('elle est posée sur <body>, hors du corps de l’article', lightbox().parentElement, doc.body);
check('c’est bien un dialogue modal', `${lightbox().getAttribute('role')}/${lightbox().getAttribute('aria-modal')}`, 'dialog/true');
check('le dialogue annonce le visuel affiché', lightbox().getAttribute('aria-label'), 'GOD OF WAR LAUFEY — visuel 2 sur 3');
check('la visionneuse sert la version large quand elle existe', q('.article-lightbox-stage img').getAttribute('src'), '/Let-s-Play/screenshots/demo/02-large.jpg');
check('le visuel garde son texte alternatif', q('.article-lightbox-stage img').getAttribute('alt'), GALLERY.items[1].alt);
check('la légende suit le visuel', q('.article-lightbox-caption').textContent, '02 / L’arc-serpent');
check('le compteur suit le visuel', q('.article-lightbox-count').textContent, '02 / 03');
check('le compteur reste dans le bon ordre en arabe', q('.article-lightbox-count').getAttribute('dir'), 'ltr');
check('l’en-tête rappelle le sujet', q('.article-lightbox-kicker').textContent, 'CAPTURES / GOD OF WAR LAUFEY');
check('la page ne défile plus derrière la visionneuse', doc.body.style.overflow, 'hidden');
check('le focus part sur le bouton de fermeture', doc.activeElement, q('.article-lightbox-close'));
check('les deux flèches sont là', qa('.article-lightbox-nav').length, 2);

/* ----------------------------------------------------------- 3. la navigation */

console.log('\n[3/7] La navigation : clavier et flèches, avec bouclage\n');

await press('ArrowRight');
check('flèche droite → visuel suivant', q('.article-lightbox-count').textContent, '03 / 03');
await press('ArrowRight');
check('au dernier visuel, on revient au premier', q('.article-lightbox-count').textContent, '01 / 03');
await press('ArrowLeft');
check('flèche gauche → on reboucle sur le dernier', q('.article-lightbox-count').textContent, '03 / 03');
await press('Home');
check('Début → premier visuel', q('.article-lightbox-count').textContent, '01 / 03');
await press('End');
check('Fin → dernier visuel', q('.article-lightbox-count').textContent, '03 / 03');
await click(q('.article-lightbox-next'));
check('bouton suivant → bouclage vers le premier', q('.article-lightbox-count').textContent, '01 / 03');
await click(q('.article-lightbox-prev'));
check('bouton précédent → dernier visuel', q('.article-lightbox-count').textContent, '03 / 03');
check('le visuel affiché suit le compteur', q('.article-lightbox-stage img').getAttribute('src'), 'https://cdn.test/03.jpg');
check('le texte alternatif suit lui aussi', q('.article-lightbox-stage img').getAttribute('alt'), GALLERY.items[2].alt);

/* ------------------------------------------------------------ 4. la fermeture */

console.log('\n[4/7] La fermeture : Échap, bouton, clic sur le fond\n');

await click(q('.article-lightbox-box'));
ok('un clic dans le cadre ne ferme pas', lightbox());

await press('Escape');
ok('Échap ferme la visionneuse', !lightbox());
check('le défilement de la page est rendu', doc.body.style.overflow, '');
check('le focus revient à la vignette cliquée', doc.activeElement, triggers[1]);

await click(triggers[0]);
ok('réouverture par une autre vignette', lightbox());
check('la visionneuse ouvre bien sur cette vignette', q('.article-lightbox-count').textContent, '01 / 03');
await click(q('.article-lightbox-close'));
ok('le bouton ✕ ferme', !lightbox());
check('le focus revient sur la première vignette', doc.activeElement, triggers[0]);

await click(triggers[2]);
ok('réouverture par la troisième vignette', lightbox());
await click(lightbox());
ok('un clic sur le fond ferme', !lightbox());
check('le défilement est rendu une fois de plus', doc.body.style.overflow, '');

/* ------------------------------------------ 4 bis. repli de qualité d'image */

console.log('\n[4 bis] Une qualité absente : on descend la chaîne, jamais de trou\n');

const CHAINED = {
  label: 'S85F OLED',
  items: [{
    src: 'https://i.ytimg.com/vi/xMb0k-M425s/maxres1.jpg',
    sources: [
      'https://i.ytimg.com/vi/xMb0k-M425s/maxres1.jpg',
      'https://i.ytimg.com/vi/xMb0k-M425s/sd1.jpg',
      'https://i.ytimg.com/vi/xMb0k-M425s/hq1.jpg',
    ],
    alt: 'Photogramme de l’épisode au showroom Samsung',
    caption: '01 / Le S85F OLED 77 pouces',
  }],
};
// Le banc d'essai ne charge aucune image réseau : on simule ce que le
// navigateur rapporte, image par image. Une source n'est « chargée » qu'après
// son propre événement — c'est exactement comme en vrai, et cela évite qu'une
// taille de 120 px reste collée à une source suivante jamais chargée.
const loadedWidths = new Map();
Object.defineProperty(dom.window.HTMLImageElement.prototype, 'naturalWidth', {
  get() { return loadedWidths.get(this.getAttribute('src')) ?? 0; }, configurable: true,
});
Object.defineProperty(dom.window.HTMLImageElement.prototype, 'complete', {
  get() { return loadedWidths.has(this.getAttribute('src')); }, configurable: true,
});
const galleryImg = () => q('.article-gallery-open img');
const fire = async (type, width) => {
  await act(async () => {
    const img = galleryImg();
    if (!img) return;
    if (type === 'load') loadedWidths.set(img.getAttribute('src'), width);
    img.dispatchEvent(new dom.window.Event(type, { bubbles: false }));
  });
  await act(async () => { await Promise.resolve(); });
};

await act(async () => { root2.render(React.createElement(ArticleGallery, CHAINED)); });
check('la meilleure qualité est demandée d’abord', galleryImg().getAttribute('src'), CHAINED.items[0].sources[0]);
// Une image bien chargée (1280 px) ne déclenche aucune descente.
await fire('load', 1280);
check('une capture nette ne change pas de source', galleryImg().getAttribute('src'), CHAINED.items[0].sources[0]);
// 404 de YouTube : `error` → on descend d'un cran.
await fire('error', 0);
check('un 404 fait descendre d’un cran', galleryImg()?.getAttribute('src'), CHAINED.items[0].sources[1]);
// 200 avec un placeholder gris 120×90 : aucun `error`, seule la taille le dit.
await fire('load', 120);
check('un placeholder 120 px fait aussi descendre', galleryImg()?.getAttribute('src'), CHAINED.items[0].sources[2]);
// Dernière source en échec : le cadre de repli remplace l'image, sans boucle.
await fire('error', 0);
const fallbackFrame = q('.article-gallery-fallback');
ok('chaîne épuisée : cadre de repli nommé par son texte alternatif', fallbackFrame
  && fallbackFrame.getAttribute('role') === 'img'
  && fallbackFrame.getAttribute('aria-label') === CHAINED.items[0].alt);
check('plus aucune requête d’image en boucle', qa('.article-gallery-open img').length, 0);
// La racine reste montée : la section suivante s'en sert pour ses cas limites.

/* ------------------------------------------------------------ 5. cas limites */

console.log('\n[5/7] Cas limites : une seule capture, galerie vide\n');

await act(async () => {
  root2.render(React.createElement(ArticleGallery, { label: 'SOLO', items: [GALLERY.items[0]] }));
});
await click(q('.article-gallery-open'));
ok('une capture seule s’ouvre quand même', lightbox());
check('aucune flèche quand il n’y a rien à parcourir', qa('.article-lightbox-nav').length, 0);
check('le compteur reste juste', q('.article-lightbox-count').textContent, '01 / 01');
await press('Escape');

await act(async () => { root2.render(React.createElement(ArticleGallery, { label: 'VIDE', items: [] })); });
check('une galerie sans visuel ne rend rien', q('.article-gallery'), null);

await act(async () => { root2.unmount(); });
check('le défilement n’est pas laissé bloqué après démontage', doc.body.style.overflow, '');

/* ----------------------------------------------------------- 6. rendu serveur */

console.log('\n[6/7] Rendu serveur : aucune visionneuse dans le HTML initial\n');

const html = renderGallery(GALLERY);
ok('la grille est rendue côté serveur', html.includes('article-gallery-grid'));
ok('les captures y sont déjà des boutons', html.includes('article-gallery-open'));
ok('aucune visionneuse dans le HTML initial', !html.includes('article-lightbox'));
ok('le crédit est rendu', html.includes('Santa Monica Studio.'));

// Largeur d'une image, sans dépendance : en-tête WebP ou segment SOF du JPEG.
function imageWidth(buffer) {
  if (buffer.slice(0, 4).toString() === 'RIFF') {
    const chunk = buffer.slice(12, 16).toString();
    if (chunk === 'VP8X') return buffer.readUIntLE(24, 3) + 1;
    if (chunk === 'VP8 ') return buffer.readUInt16LE(26) & 0x3fff;
    if (chunk === 'VP8L') return 1 + (((buffer[22] & 0x3f) << 8) | buffer[21]);
    return null;
  }
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let i = 2;
    while (i < buffer.length - 9) {
      if (buffer[i] !== 0xff) { i += 1; continue; }
      const marker = buffer[i + 1];
      if (marker >= 0xc0 && marker <= 0xc3) return buffer.readUInt16BE(i + 7);
      i += 2 + buffer.readUInt16BE(i + 2);
    }
  }
  return null;
}

/* --------------------------------------------------------------- 7. données */

console.log('\n[7/7] Catalogue : chaque visuel porte un texte alternatif\n');

const entries = Object.entries(articleGalleries);
const missingAlt = entries.flatMap(([key, gallery]) => (gallery.items || [])
  .map((item, index) => (item.alt && item.alt.trim() ? null : `${key} #${index + 1}`))
  .filter(Boolean));
const missingSrc = entries.flatMap(([key, gallery]) => (gallery.items || [])
  .map((item, index) => (item.src ? null : `${key} #${index + 1}`))
  .filter(Boolean));
check('galeries au catalogue', entries.length > 0, true);
check('aucun visuel sans texte alternatif', missingAlt.join(', ') || 'aucun', 'aucun');
check('aucun visuel sans source', missingSrc.join(', ') || 'aucun', 'aucun');

// ------------------------------------------------- 8. qualité des captures
//
// Une capture de dossier est un photogramme YouTube : elle doit être demandée
// dans la meilleure qualité publiée (`maxres<n>.jpg`, 1280×720), pas en
// `hq<n>.jpg` (480×360) — agrandie dans un cadre 16/9, cette dernière donnait
// une image molle. Et quand une qualité manque, la chaîne de repli doit
// exister, sinon la grille laisse un trou à la place de la capture.
console.log('\n[8/8] Qualité des captures : photogrammes et fichiers locaux\n');

const frameItems = entries.flatMap(([key, gallery]) => (gallery.items || [])
  .filter((item) => /i\.ytimg\.com\/vi\//.test(item.src || ''))
  .map((item) => ({ key, item })));
check('des photogrammes YouTube dans les galeries', frameItems.length > 0, true);
const notMaxres = frameItems.filter(({ item }) => !/\/maxres[123]\.jpg$/.test(item.src)).map(({ key, item }) => `${key} → ${item.src}`);
check('photogrammes demandés en meilleure qualité (maxres)', notMaxres.slice(0, 3).join(' | ') || 'aucun', 'aucun');
const withoutChain = frameItems.filter(({ item }) => !Array.isArray(item.sources) || item.sources.length < 2
  || item.sources[0] !== item.src || !/\/hq[123]\.jpg$/.test(item.sources[item.sources.length - 1]));
check('chaîne de repli complète (maxres → sd → hq)', withoutChain.slice(0, 3).map(({ key }) => key).join(', ') || 'aucun', 'aucun');

// Taille réelle des fichiers locaux : une capture de galerie s'affiche au plus
// sur la moitié du contenu (≈ 800 px de large sur grand écran) et jusqu'à
// ~1800 px dans la visionneuse. En dessous de 1 280 px de large, elle est
// agrandie et se voit ; le seuil est donc une largeur, pas un poids.
// Périmètre : les DOSSIERS et les TESTS — les deux formats éditoriaux dont les
// captures sont des visuels de jeu montrés en grand. Les tests n'ont pas tous
// de clé `reviews/…` : leurs galeries portent le slug du test (`phantom-blade-zero`,
// `ace-combat-8-wings-of-theve`…), d'où la lecture de `reviewsData`. Les
// galeries d'actus gardent leurs sources d'origine (souvent des visuels presse
// déjà compressés par l'éditeur) et ne sont pas concernées par cette règle.
const PHANTOM_WIDE_OK = new Set([
  'screenshots/phantom-blade-zero/wulin.webp',
  'screenshots/phantom-blade-zero/lame.webp',
]);
const dossierGalleryKeys = new Set(dossierSlugs.map((slug) => getDossier(slug)?.galleryKey).filter(Boolean));
const reviewGalleryKeys = new Set(gameTests.map((test) => test.galleryKey || test.slug));
const editorialKeys = new Set([...dossierGalleryKeys, ...reviewGalleryKeys]);
const localItems = entries.flatMap(([key, gallery]) => (!editorialKeys.has(key) || gallery.layout === 'portrait' ? [] : (gallery.items || [])
  .map((item) => ({ key, src: item.src || '' }))
  .filter(({ src }) => /^(screenshots|reviews)\//.test(src) && /\.(webp|jpe?g|png)$/i.test(src))));
const tooSmall = [];
for (const { key, src } of localItems) {
  const file = path.join(root, 'public', src);
  if (!fs.existsSync(file)) { tooSmall.push(`${key} → ${src} (absent)`); continue; }
  const width = imageWidth(fs.readFileSync(file));
  // Exception documentée : PlayStation Blog ne sert ses visuels Phantom Blade
  // Zero qu'en 1088 px de large (`?resize=1088,612`, la taille de la page
  // source). Aucune version plus grande n'est publiée, et la capture ne doit
  // pas être agrandie artificiellement. Voir
  // `public/screenshots/phantom-blade-zero/credits.md`.
  const documented = PHANTOM_WIDE_OK.has(src);
  if (width && width < 1280 && !documented) tooSmall.push(`${key} → ${src} (${width} px)`);
}
check('captures des dossiers et tests au moins 1 280 px de large', tooSmall.slice(0, 6).join(' | ') || 'aucune', 'aucune');

console.log(failures === 0
  ? '\n  OK — les captures des articles s’ouvrent en grand, se parcourent et se referment.\n'
  : `\n  ÉCHEC — ${failures} contrôle(s) en défaut.\n`);
process.exit(failures === 0 ? 0 : 1);
