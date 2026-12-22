// Régression des reviews originales de Chaft : cartes, articles, images,
// attribution, recherche et métadonnées, sans perdre les contrôles Ace et MW4.
// npm run check:written-review
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';
import { regenerateLocalizedIndex } from './lib/translate.mjs';
import { youTubeThumbUrl } from '../src/lib/videoThumbnails.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'node_modules', '.cache', 'written-review-smoke');
execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
  'vite', 'build', '--ssr', 'scripts/written-review-smoke.jsx',
  '--outDir', path.relative(root, outDir), '--emptyOutDir', '--logLevel', 'error',
], { cwd: root, stdio: 'inherit' });

const {
  gameTests, getTest, getArticleGallery, searchContent, renderReviewPage, renderReviewContent, reviewImagePositions, ReviewSeo, ReviewsInteractive,
  loadArticleListings, loadArticleBody, hasArticleBody, getListingTranslation,
  getBodyTranslation, searchTextFor, normalizeArticleKey, isCompleteReviewTranslation,
  localizeReview, localizeReviewFeature,
} = await import(path.join(outDir, 'written-review-smoke.js'));
const gtaSlug = 'gta-6-technique';
const gtaRoute = `/reviews/${gtaSlug}`;
const gtaImage = 'reviews/gta-6-jason-lucia.webp';
const gta = getTest(gtaSlug);
const zeldaSlug = 'zelda-ocarina-of-time-remake';
const zeldaRoute = `/reviews/${zeldaSlug}`;
const zelda = getTest(zeldaSlug);
const slug = 'call-of-duty-modern-warfare-4';
const route = `/reviews/${slug}`;
const review = getTest(slug);
const gallery = getArticleGallery(slug);

// La dernière capture GTA doit suivre toute la partie 8 et précéder le titre
// de conclusion, y compris quand la langue ou le nombre de paragraphes change.
const assertVehicleAfterSection8 = (doc, section, conclusion) => {
  const body = doc.querySelector('.article-body') || doc.querySelector('main');
  const image = body.querySelector('img[src$="/screenshots/gta-6-technique/vehicules-vice-city.webp"]');
  assert.ok(image, 'le visuel des véhicules est présent');
  const figure = image.closest('figure.article-gallery-inline');
  assert.ok(figure);
  assert.equal(figure.previousElementSibling?.tagName, 'P');
  assert.equal(figure.previousElementSibling.textContent, section.ps.at(-1));
  assert.equal(figure.nextElementSibling?.tagName, 'H2');
  assert.equal(figure.nextElementSibling.textContent, conclusion.h2);
};
assert.equal(review.route, route);
assert.equal(review.score, 8);
assert.match(review.byline, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(review.testContext, /PC.*9 heures.*difficulté élevée/);
assert.match(review.testContext, /uniquement le mode solo/);
assert.equal(review.imagePosition, 'center 22%', 'le cadrage du visuel MW4 reste conservé');
assert.equal(review.sourceUrl, undefined, 'une review originale ne doit pas être créditée à un autre média');
assert.equal(gallery.items.length, 3);
assert.ok(gallery.items.every((item) => item.alt && item.caption));
assert.match(gallery.credit, /Activision.*Infinity Ward/);
assert.ok(gallery.creditSources.some(({ href }) => new URL(href).hostname === 'www.callofduty.com'));
for (const image of ['reviews/modern-warfare-4.webp', ...gallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}

const listing = new JSDOM(renderReviewPage('/reviews')).window.document;
const cards = [...listing.querySelectorAll('.written-review-link')];
const card = cards.find((link) => link.getAttribute('href') === route);
assert.equal(card?.getAttribute('href'), route);
assert.match(card.textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(card.textContent, /8\s*\/10/);
assert.equal(card.querySelector('.written-review-image img').style.objectPosition, review.imagePosition, 'la carte conserve son cadrage');
assert.ok(listing.querySelector('#short-review'), 'le short review existant reste visible');
assert.ok(listing.querySelector('#dossiers-tests'), 'les dossiers existants restent visibles');
assert.ok(listing.querySelector('#reels-tests'), 'les reels existants restent visibles');

// GTA : la rédaction a confirmé 9/10, mais n’a pas fourni de date.
// La précision explicite les conditions et l’attribution des chiffres.
const gtaGallery = getArticleGallery(gta.galleryKey);
const gtaCard = listing.querySelector('.featured-written-review-link');
assert.equal(gta.route, gtaRoute);
assert.equal(gta.score, 9);
assert.equal(gta.date, undefined);
assert.equal(gta.dateLong, undefined);
assert.equal(gta.readTime, 10);
assert.equal(gta.sections.length, 10, 'introduction, huit parties et conclusion');
assert.deepEqual(gta.sections.map(({ ps }) => ps.length), [3, 4, 4, 4, 4, 3, 3, 3, 2, 5]);
assert.match(gta.byline, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(gta.testContext, /PS5 standard.*OLED de 55 pouces/);
assert.match(gta.testContext, /je m’appuie sur les analyses de Digital Foundry/i);
assert.doesNotMatch(gta.testContext, /date et les modalités d’accès/i);
assert.equal(gta.sections[1].h2, '1. QUE VAUT LA VERSION PS5 STANDARD ?');
assert.equal(gta.cons[0], 'Pas de version 60 FPS');
assert.equal(gta.pros.at(-1), 'Ça tourne sur une PS5 de 2020');
assert.equal(gta.sections[8].id, 'technical-limits');
assert.equal(gta.sections.at(-1).ps.at(-2), '9/10', 'la conclusion ne garde que la note');
assert.equal(gta.verdictTitle, undefined, 'pas de titre supplémentaire sous la note');
assert.equal(gta.sourceUrl, undefined, 'le test est signé Chaft, non attribué à un média tiers');
assert.ok(gtaCard);
assert.equal(gtaCard.getAttribute('href'), gtaRoute, 'GTA est le test à la une');
assert.equal(listing.querySelectorAll(`.written-review-link[href="${gtaRoute}"]`).length, 0, 'pas de doublon dans la grille');
assert.ok(gta.image.endsWith(gtaImage));
assert.match(gta.alt, /Jason et Lucia.*logo.*Rockstar Games/i);
assert.match(gta.imageCredit, /ILLUSTRATION OFFICIELLE.*ROCKSTAR GAMES/);
assert.equal(gtaCard.querySelector('.featured-written-review-image img').getAttribute('src'), gta.image);
assert.equal(gtaCard.querySelector('.featured-written-review-image img').getAttribute('alt'), gta.alt);
assert.equal(gtaCard.querySelector('.featured-written-review-image img').getAttribute('loading'), 'eager');
assert.equal(gtaCard.querySelector('.featured-written-review-accent').textContent, gta.accent);
assert.equal(gtaCard.querySelector('.featured-written-review-score strong').textContent, '9/10');
assert.equal(gtaCard.querySelector('.featured-written-review-score').getAttribute('aria-label'), 'Note du jeu : 9 sur 10');
assert.match(gtaCard.textContent, /CHAFT.*PS5 STANDARD/);
assert.equal(gta.galleryItemCount, 8);
assert.equal(gtaGallery.items.length, 8);
assert.equal(new Set(gtaGallery.items.map(({ src }) => src)).size, 8, 'huit visuels distincts');
assert.equal(gtaGallery.items.at(-1).afterSectionId, 'technical-limits');
assert.equal(gtaGallery.creditSources.length, 1);
assert.match(gtaGallery.credit, /Rockstar Games.*ne proviennent pas de ma partie/i);
assert.ok(gtaGallery.creditSources.every(({ href }) => new URL(href).hostname === 'www.rockstargames.com'));
for (const image of [gtaImage, ...gtaGallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/gta-6-technique/credits.md')));
const gtaArticle = new JSDOM(renderReviewPage(gtaRoute)).window.document;
assert.equal(gtaArticle.querySelector('.article-cover img').getAttribute('src'), gta.image);
assert.equal(gtaArticle.querySelector('.article-cover img').getAttribute('alt'), gta.alt);
assert.equal(gtaArticle.querySelector('.review-hero-image-credit').textContent, gta.imageCredit);
assert.match(gtaArticle.querySelector('h1').textContent, /GTA 6.*LE PLUS BEAU MONDE OUVERT/i);
assert.match(gtaArticle.querySelector('.article-byline').textContent, /CHAFT.*PS5/);
assert.equal(gtaArticle.querySelector('.review-score-card strong').textContent, '9/10');
assert.equal(gtaArticle.querySelector('.review-score-card em'), null);
assert.equal(gtaArticle.querySelector('.aside-card > strong'), null);
assert.equal(gtaArticle.querySelector('.article-aside-test--unscored'), null);
assert.match(gtaArticle.querySelector('.aside-card .aside-kicker').textContent, /9\/10/);
assert.equal(gtaArticle.querySelector('.review-test-context p').textContent, gta.testContext);
assert.equal(gtaArticle.querySelector('.review-test-context a'), null, 'aucune annonce sans rapport avec les conditions de test');
assert.ok(gtaArticle.querySelector('.article-gallery-credit a[href="https://www.rockstargames.com/VI/media/screenshots"]'));
assert.equal(gtaArticle.querySelectorAll('.article-gallery-open').length, 8);
assert.deepEqual([...gtaArticle.querySelectorAll('.pc-pros li')].map((li) => li.textContent), gta.pros);
assertVehicleAfterSection8(gtaArticle, gta.sections[8], gta.sections[9]);
assert.equal(gtaArticle.querySelector('.article-source'), null);
const gtaBody = gtaArticle.querySelector('.article-body').textContent;
for (const subject of [/1440p/, /TAA/, /Digital Foundry/, /PSSR/, /Xbox Series X/, /Leonida Keys/,
  /Grassrivers/, /Port Gellhorn/, /Ambrosia/, /Mount Kalaga/, /PNJ/, /Red Dead Redemption 2/,
  /30 FPS/, /9\/10/, /C’était Chaft pour LetsPlay/]) assert.match(gtaBody, subject);
assert.doesNotMatch(gtaArticle.querySelector('.article-layout-test').textContent, /GOTY/i);
for (const section of gta.sections) {
  assert.ok(gtaBody.includes(section.h2));
  for (const paragraph of section.ps) assert.ok(gtaBody.includes(paragraph), 'chaque paragraphe est affiché');
}
assert.doesNotMatch(gtaArticle.body.textContent, /undefined/i);
for (const query of ['GTA 6', 'Grand Theft Auto VI', 'شافت']) {
  const found = searchContent(query).find((entry) => entry.route === gtaRoute);
  assert.ok(found, `recherche GTA : ${query}`);
  assert.equal(found.meta, '9/10 · PS5', 'la recherche reprend la note confirmée');
}
const gtaSitemapEntry = fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8')
  .match(/<url><loc>[^<]*\/reviews\/gta-6-technique<\/loc>.*?<\/url>/)?.[0];
assert.ok(gtaSitemapEntry, 'la route GTA figure au sitemap');
assert.doesNotMatch(gtaSitemapEntry, /<lastmod>/, 'aucune date de publication inventée dans le sitemap');

// La note demandée est 9/10 ; le document ne donne toujours pas de date.
const zeldaGallery = getArticleGallery(zelda.galleryKey);
const zeldaCard = cards.find((link) => link.getAttribute('href') === zeldaRoute);
assert.equal(zelda.score, 9);
assert.equal(zelda.date, undefined);
assert.match(zelda.byline, /BAKURYUU.*GRAPHIC DESIGNER ET GAMER/);
assert.ok(zeldaCard);
assert.match(zeldaCard.textContent, /BAKURYUU.*GRAPHIC DESIGNER ET GAMER/);
assert.equal(zeldaCard.querySelector('.written-review-score strong').textContent, '9/10');
assert.equal(zeldaCard.querySelector('.written-review-score').getAttribute('aria-label'), 'Note du jeu : 9 sur 10');
assert.doesNotMatch(zeldaCard.textContent, /undefined/i);
assert.equal(zeldaGallery.items.length, 3);
assert.ok(zeldaGallery.items.every(({ alt, caption }) => alt && caption));
assert.match(zeldaGallery.credit, /Nintendo.*ne proviennent pas de ma partie/i);
assert.ok(zeldaGallery.creditSources.every(({ href }) => new URL(href).hostname.endsWith('nintendo.com')));
for (const image of ['reviews/zelda-ocarina-of-time.webp', ...zeldaGallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/zelda-ocarina-remake/credits.md')));
assert.ok(getArticleGallery('zelda-ocarina').items.every(({ src }) => src.startsWith('screenshots/zelda-ocarina/')), 'la galerie de la news 3DS ne change pas');
const zeldaArticle = new JSDOM(renderReviewPage(zeldaRoute)).window.document;
assert.match(zeldaArticle.querySelector('h1').textContent, /ZELDA: OCARINA OF TIME/);
assert.ok(zeldaArticle.querySelector('.article-cover img').getAttribute('src').endsWith('zelda-ocarina-news.jpg'));
assert.equal(zeldaArticle.querySelector('.article-cover img').getAttribute('alt'), zelda.coverAlt);
assert.match(zeldaArticle.querySelector('.article-byline').textContent, /BAKURYUU.*GRAPHIC DESIGNER ET GAMER/);
assert.equal(zeldaArticle.querySelector('.review-score-card-is-hit strong').textContent, '9/10');
assert.match(zeldaArticle.querySelector('.aside-card .aside-kicker').textContent, /9\/10/);
assert.equal(zeldaArticle.querySelector('.article-aside-test--unscored'), null);
assert.equal(zeldaArticle.querySelector('.review-verdict-body p').textContent, zelda.verdictBody);
assert.equal(zeldaArticle.querySelectorAll('.pc-pros li').length, 5);
assert.equal(zeldaArticle.querySelectorAll('.pc-cons li').length, 3);
assert.equal(zeldaArticle.querySelectorAll('.article-gallery-open').length, 3);
assert.ok(zeldaArticle.querySelector('.article-gallery-credit a[href="https://www.nintendo.com/my/games/switch2/aa9ja/index.html"]'));
assert.ok(zeldaArticle.querySelector('.review-test-context a[href="https://www.nintendo.com/au/news-and-articles/you-have-been-summoned-to-watch-the-new-the-legend-of-zelda-ocarina-of-time-overview-trailer/"]'));
assert.match(zeldaArticle.querySelector('.review-test-context').textContent, /réaffronter des boss/i);
for (const subject of [/Kokiri/, /bande-son/i, /Nintendo 64/, /journal/, /facile/, /Epona/]) {
  assert.match(zeldaArticle.querySelector('.article-body').textContent, subject);
}
assert.doesNotMatch(zeldaArticle.body.textContent, /undefined/i);
for (const query of ['Bakuryuu', 'Zelda Ocarina', 'باكوريو']) {
  const result = searchContent(query).find((entry) => entry.route === zeldaRoute);
  assert.ok(result, `recherche Zelda : ${query}`);
  assert.equal(result.meta, '9/10 · NINTENDO SWITCH 2');
}
assert.ok(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').includes(`${zeldaRoute}</loc>`));

const article = new JSDOM(renderReviewPage(route)).window.document;
assert.match(article.querySelector('h1').textContent, /MODERN WARFARE 4/);
assert.equal(article.querySelector('.article-cover img').style.objectPosition, review.imagePosition, 'le héros conserve son cadrage');
assert.match(article.querySelector('.article-byline').textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(article.querySelector('.review-test-context').textContent, /PC.*9 heures/);
assert.match(article.querySelector('.review-score-card').textContent, /8\s*\/10/);
assert.equal(article.querySelectorAll('.article-gallery-open').length, 3);
assert.ok(article.querySelector('.article-gallery-credit a[href^="https://www.callofduty.com/"]'));
assert.equal(article.querySelector('.article-source'), null, 'pas de source ActuGaming pour la review de Chaft');

const previous = new JSDOM(renderReviewPage('/reviews/wolverine')).window.document;
assert.match(previous.querySelector('.review-source-attribution a').href, /^https:\/\/www\.actugaming\.net\//);
assert.match(previous.querySelector('.review-score-card span').textContent, /NOTE DU TEST CITÉ/);
assert.match(previous.querySelector('.aside-kicker').textContent, /D’APRÈS LE TEST CITÉ/);
assert.doesNotMatch(previous.querySelector('.aside-kicker').textContent, /LET’S PLAY.*7\/10/, 'la note d’un média tiers ne devient pas notre verdict');
assert.equal(previous.querySelector('.article-source'), null, 'pas de source tierce dans le pied d’article');
assert.ok(searchContent('Chaft').some((entry) => entry.route === route));
assert.ok(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').includes(`${route}</loc>`));

const aceSlug = 'ace-combat-8-wings-of-theve';
const aceRoute = `/reviews/${aceSlug}`;
const ace = getTest(aceSlug);
const aceGallery = getArticleGallery(aceSlug);
assert.equal(ace.route, aceRoute);
assert.equal(ace.score, 9);
assert.match(ace.byline, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.equal(ace.testContextLabel, 'REPÈRES');
assert.match(ace.testContext, /Sorti le 2 octobre 2026 sur PC, PS5 et Xbox Series X\|S/);
assert.match(ace.testContext, /environ 30 missions.*15 à 25 heures/);
assert.match(ace.testContext, /ONLINE.*progression.*distincte/);
assert.doesNotMatch(ace.testContext, /test[ée].*(?:sur|en)\s+(?:PC|PS5|Xbox|\d)/i, 'ne pas inventer les conditions du test');
assert.equal(ace.sourceUrl, undefined, 'une review originale ne doit pas être créditée à un autre média');
assert.equal(aceGallery.items.length, 3);
assert.ok(aceGallery.items.every((item) => item.alt && item.caption));
assert.match(aceGallery.credit, /promotionnelles officielles.*Bandai Namco/);
assert.match(aceGallery.credit, /ne proviennent pas de ma partie/);
assert.ok(aceGallery.creditSources.some(({ href }) => new URL(href).hostname === 'www.bandainamcoent.com'));
assert.ok(aceGallery.creditSources.some(({ href }) => new URL(href).hostname === 'en.bandainamcoent.eu'));
for (const image of ['reviews/ace-combat-8.webp', ...aceGallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/ace-combat-8/credits.md')));

const aceCard = cards.find((link) => link.getAttribute('href') === aceRoute);
// Tous les tests utilisent exactement le même gabarit de carte, sans variante
// « secondaire » qui réduirait l’image ou la typographie de l’un d’eux.
assert.ok(cards.length >= 3);
for (const link of cards) {
  assert.equal(link.closest('article').className, 'written-review-card');
  for (const selector of [
    '.written-review-image img', '.written-review-image-credit',
    '.written-review-kicker', '.written-review-copy h2', '.written-review-copy > p',
    '.written-review-meta', '.written-review-read',
  ]) assert.equal(link.querySelectorAll(selector).length, 1, `${selector} manquant dans une carte`);
  assert.equal(link.querySelectorAll('.written-review-score').length, 1,
    'la note n’apparaît que si le test en fournit une');
  assert.equal(link.querySelectorAll('.written-review-meta > span').length, 2);
  assert.ok(link.querySelector('.written-review-image img').getAttribute('alt'));
}
assert.match(aceCard.textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(aceCard.textContent, /9\s*\/10/);
assert.match(aceCard.textContent, /BANDAI NAMCO/);
assert.match(aceCard.querySelector('.written-review-score').getAttribute('aria-label'), /Note du jeu/);
assert.match(card.querySelector('.written-review-score').getAttribute('aria-label'), /Note de la campagne/);

const aceArticle = new JSDOM(renderReviewPage(aceRoute)).window.document;
assert.match(aceArticle.querySelector('h1').textContent, /ACE COMBAT 8/);
assert.match(aceArticle.querySelector('.article-byline').textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(aceArticle.querySelector('.review-test-context').textContent, /REPÈRES.*30 missions.*15 à 25 heures/);
assert.match(aceArticle.querySelector('.review-score-card').textContent, /9\s*\/10/);
const aceBody = aceArticle.querySelector('.article-body').textContent;
for (const subject of [/campagne/i, /ACE COMBAT ONLINE/, /MRP/, /cross-play/i, /PSVR2/, /9\/10/]) {
  assert.match(aceBody, subject);
}
assert.equal(aceArticle.querySelectorAll('.article-gallery-open').length, 3);
assert.ok(aceArticle.querySelector('.article-gallery-credit a[href^="https://www.bandainamcoent.com/"]'));
assert.ok(aceArticle.querySelector('.article-gallery-credit a[href^="https://en.bandainamcoent.eu/"]'));
assert.equal(aceArticle.querySelector('.article-source'), null);

const phantomSlug = 'phantom-blade-zero';
const phantomRoute = `/reviews/${phantomSlug}`;
const phantom = getTest(phantomSlug);
const phantomGallery = getArticleGallery(phantomSlug);
assert.equal(phantom.route, phantomRoute);
assert.equal(phantom.score, 8.5);
assert.match(phantom.byline, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.equal(phantom.testContextLabel, 'REPÈRES');
assert.match(phantom.testContext, /PC et PS5.*aventure solo.*j’estime.*environ 40 heures/i);
assert.doesNotMatch(phantom.testContext, /test[ée].*(?:sur|en)\s+(?:PC|PS5|Xbox|\d)/i, 'ne pas inventer les conditions du test');
assert.equal(phantom.sourceUrl, undefined, 'le texte est un test original de Chaft');
assert.equal(phantomGallery.items.length, 3);
assert.ok(phantomGallery.items.every((item) => item.alt && item.caption));
assert.match(phantomGallery.credit, /promotionnelles officielles.*S-GAME/);
assert.match(phantomGallery.credit, /ne proviennent pas de ma partie/);
for (const image of ['reviews/phantom-blade-zero.webp', ...phantomGallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/phantom-blade-zero/credits.md')));
assert.equal(cards.length, 5, 'Rayman et les autres tests restent dans la grille');
assert.equal(cards[0]?.getAttribute('href'), zeldaRoute, 'Zelda reste visible');
assert.equal(cards[1]?.getAttribute('href'), '/reviews/rayman-legends-retold', 'Rayman suit Zelda');
assert.equal(cards[2]?.getAttribute('href'), phantomRoute, 'Phantom reste visible');
assert.equal(cards[3]?.getAttribute('href'), aceRoute, 'Ace reste visible');
assert.equal(cards[4]?.getAttribute('href'), route, 'MW4 reste visible');
const phantomCard = cards[2];
assert.match(phantomCard.textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(phantomCard.textContent, /8,5\s*\/10/);
assert.match(phantomCard.textContent, /S-GAME.*PLAYSTATION/);
assert.match(phantomCard.querySelector('.written-review-score').getAttribute('aria-label'), /Note du jeu/);

const phantomArticle = new JSDOM(renderReviewPage(phantomRoute)).window.document;
assert.match(phantomArticle.querySelector('h1').textContent, /PHANTOM BLADE ZERO/);
assert.match(phantomArticle.querySelector('.article-byline').textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(phantomArticle.querySelector('.review-test-context').textContent, /REPÈRES.*j’estime.*40 heures/i);
assert.match(phantomArticle.querySelector('.review-score-card').textContent, /8,5\s*\/10/);
const phantomBody = phantomArticle.querySelector('.article-body').textContent;
for (const subject of [/66 jours/i, /wuxia/i, /Sha-Chi/i, /parade/i, /esquive/i, /Donnie Yen/i,
  /armes principales/i, /lames spectrales/i, /Metroidvania/i, /New Game Plus/i, /quatre fins/i,
  /verrouillage/i, /infiltration/i, /baisses de fluidité.*PS5|PS5.*baisses de fluidité/i, /8,5\/10/]) {
  assert.match(phantomBody, subject);
}
assert.match(phantomBody, /ne considère pas forcément cela comme un défaut/i, 'la difficulté reste nuancée');
assert.equal(phantomArticle.querySelectorAll('.article-gallery-open').length, 3);
assert.ok(phantomArticle.querySelector('.article-gallery-credit a[href^="https://store.playstation.com/"]'));
assert.ok(phantomArticle.querySelector('.article-gallery-credit a[href^="https://blog.playstation.com/"]'));
assert.ok(phantomArticle.querySelector('.article-gallery-credit a[href="https://store.epicgames.com/p/phantom-blade-zero-e78a35"]'));
assert.equal(phantomArticle.querySelector('.article-source'), null);
assert.ok(searchContent('Phantom Blade Zero').some((entry) => entry.route === phantomRoute));
assert.ok(searchContent('Chaft').some((entry) => entry.route === phantomRoute));
assert.ok(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').includes(`${phantomRoute}</loc>`));

// Rayman : la clé de la review ne doit pas entrer en collision avec la news
// homonyme, dont la galerie montre le jeu original de 2013.
const raymanSlug = 'rayman-legends-retold';
const raymanRoute = `/reviews/${raymanSlug}`;
const rayman = getTest(raymanSlug);
const raymanGallery = getArticleGallery(rayman.galleryKey);
assert.equal(rayman.score, 9);
assert.deepEqual(rayman.reviewVideo, { id: 'TeSl9ltABP8', channel: 'Let’s Play Official' });
assert.match(rayman.byline, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(rayman.testContext, /Ubisoft a fourni une clé.*prévu le 3 décembre 2026/i);
assert.doesNotMatch(rayman.testContext, /test[ée].*(?:sur|en)\s+(?:PC|PS5|Xbox|\d)/i);
assert.equal(rayman.sourceUrl, undefined);
assert.equal(raymanGallery.items.length, rayman.galleryItemCount);
assert.equal(raymanGallery.creditSources.length, rayman.gallerySourceCount);
assert.match(raymanGallery.credit, /promotionnelles officielles.*Ubisoft.*ne proviennent pas de ma partie/i);
assert.ok(raymanGallery.creditSources.every(({ href }) => new URL(href).hostname.endsWith('ubisoft.com')));
for (const image of ['reviews/rayman-legends-retold.webp', ...raymanGallery.items.map(({ src }) => src)]) {
  assert.ok(fs.statSync(path.join(root, 'public', image)).size > 0, `image absente : ${image}`);
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/rayman-legends-retold/credits.md')));
assert.ok(getArticleGallery(raymanSlug).items.every(({ src }) => src.startsWith('screenshots/rayman-legends/')),
  'la galerie de l’ancienne actu n’a pas été remplacée');
assert.ok(raymanGallery.items.every(({ src }) => src.startsWith('screenshots/rayman-legends-retold/')));
assert.equal(normalizeArticleKey(raymanRoute), raymanRoute);
assert.equal(normalizeArticleKey(`/news/${raymanSlug}`), `/news/${raymanSlug}`);
const raymanCard = listing.querySelector(`.written-review-link[href="${raymanRoute}"]`);
assert.ok(raymanCard, 'le test Rayman est accessible par sa carte');
assert.equal(listing.querySelectorAll('.video-review-feature').length, 0, 'aucun second bandeau à la une');
assert.equal(listing.querySelectorAll(`.written-review-link[href="${raymanRoute}"]`).length, 1, 'une seule carte Rayman');
assert.equal(raymanCard.closest('article').className, 'written-review-card', 'même gabarit que les autres tests');
assert.match(raymanCard.textContent, /CHAFT.*RÉDACTEUR EN CHEF/);
assert.match(raymanCard.textContent, /9\s*\/10/);
assert.match(raymanCard.textContent, /UBISOFT/);
assert.equal(raymanCard.querySelector('img').getAttribute('src'), rayman.image);
assert.equal(raymanCard.querySelector('img').getAttribute('alt'), rayman.alt);
const raymanArticle = new JSDOM(renderReviewPage(raymanRoute)).window.document;
assert.match(raymanArticle.querySelector('h1').textContent, /RAYMAN LEGENDS RETOLD/);
assert.match(raymanArticle.querySelector('.review-test-context').textContent, /clé.*3 décembre 2026/i);
assert.match(raymanArticle.querySelector('.review-score-card').textContent, /9\s*\/10/);
assert.match(raymanArticle.querySelector('.review-hero-image-credit').textContent, /UBISOFT/);
assert.equal(raymanArticle.querySelectorAll('.article-gallery-open').length, 3);
assert.ok(raymanArticle.querySelector('.article-gallery-credit a[href="https://www.ubisoft.com/en-us/games/rayman-legends-retold"]'));
for (const subject of [/2013/, /Snowdrop/i, /dragon/i, /boss/i, /musical/i, /coopération locale/i,
  /personnalisation/i, /plus ambitieuse/i, /9\/10/]) {
  assert.match(raymanArticle.querySelector('.article-body').textContent, subject);
}
for (const query of ['Rayman Legends Retold', 'Chaft', 'رايمان']) {
  assert.ok(searchContent(query).some((entry) => entry.route === raymanRoute), `recherche : ${query}`);
}
assert.ok(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').includes(`${raymanRoute}</loc>`));

// Les fichiers et métadonnées doivent être chargés pour de vrai, sans repli
// français dans le corps, les métadonnées, la galerie ni la vidéo.
for (const lang of ['en', 'ar']) {
  assert.equal(hasArticleBody(raymanRoute, lang), true, `${lang} : fichier du test présent`);
  await loadArticleListings(lang);
  const fields = await loadArticleBody(raymanRoute, lang);
  const listingFields = getListingTranslation(raymanRoute, lang);
  assert.ok(listingFields && fields);
  assert.equal(getBodyTranslation(raymanRoute, lang), fields);
  assert.equal(isCompleteReviewTranslation(rayman, fields), true);
  const incomplete = structuredClone(fields);
  incomplete.gallery.items.pop();
  assert.equal(isCompleteReviewTranslation(rayman, incomplete), false, 'une légende manquante bloque la traduction');
  const incompleteBody = structuredClone(fields);
  incompleteBody.sections[0].ps.pop();
  assert.equal(isCompleteReviewTranslation(rayman, incompleteBody), false, 'un paragraphe manquant bloque la traduction');
  const translated = localizeReview(rayman, lang);
  const translatedFeature = localizeReviewFeature({ slug: raymanSlug, credit: 'UBISOFT' }, rayman, lang);
  assert.ok(translated && translatedFeature);
  assert.equal(translated.score, rayman.score);
  assert.equal(translated.video.id, rayman.video.id);
  assert.notEqual(translated.lead, rayman.lead);
  assert.notEqual(translated.verdictText, rayman.verdictText);
  assert.equal(translatedFeature.review.excerpt, listingFields.dek);
  const galleryInLanguage = getArticleGallery(rayman.galleryKey, lang);
  assert.equal(galleryInLanguage.items.length, 3);
  assert.notEqual(galleryInLanguage.credit, raymanGallery.credit);
  for (let i = 0; i < 3; i++) {
    assert.equal(galleryInLanguage.items[i].src, raymanGallery.items[i].src);
    assert.notEqual(galleryInLanguage.items[i].alt, raymanGallery.items[i].alt);
    assert.notEqual(galleryInLanguage.items[i].caption, raymanGallery.items[i].caption);
  }
  const translatedListing = new JSDOM(renderReviewPage('/reviews', lang)).window.document;
  const translatedCards = translatedListing.querySelectorAll(`.written-review-link[href="${raymanRoute}"]`);
  assert.equal(translatedCards.length, 1, `${lang} : une seule carte Rayman`);
  const translatedCard = translatedCards[0];
  assert.equal(translatedListing.querySelector('.video-review-feature'), null, `${lang} : aucun bandeau Rayman`);
  assert.equal(translatedCard.querySelector('h2').textContent, listingFields.title);
  assert.equal(translatedCard.querySelector('.written-review-copy > p').textContent, listingFields.dek);
  assert.equal(translatedCard.querySelector('img').getAttribute('alt'), listingFields.imageAlt);
  assert.equal(translatedCard.querySelector('.written-review-kicker').textContent, listingFields.kicker);
  assert.ok(translatedCard.querySelector('.written-review-meta').textContent.includes(listingFields.byline));
  assert.match(translatedCard.textContent, /9\s*\/10/);
  assert.equal(translatedFeature.review.alt, listingFields.imageAlt);
  const translatedArticle = new JSDOM(renderReviewPage(raymanRoute, lang)).window.document;
  assert.equal(translatedArticle.querySelector('.article-lead').textContent, fields.lead);
  assert.equal(translatedArticle.querySelector('.article-dek').textContent, fields.dek);
  assert.equal(translatedArticle.querySelector('.article-video-sub').textContent, `${fields.videoLabel} · Ubisoft`);
  assert.ok(translatedArticle.querySelector('.article-gallery-credit').textContent.includes(fields.gallery.credit));
  assert.equal(translatedArticle.querySelectorAll('.article-gallery-open').length, 3);
  assert.equal(translatedArticle.querySelector('.review-score-card em').textContent, fields.verdictTitle);
  const searchResult = searchContent('Rayman Legends Retold').find((item) => item.route === raymanRoute);
  assert.equal(searchTextFor(searchResult, lang).description, listingFields.dek);
  if (lang === 'ar') {
    assert.match(translatedArticle.querySelector('.article-lead').textContent, /[\u0600-\u06FF]/);
    assert.match(translatedFeature.review.headingName, /[\u0600-\u06FF]/);
  }
  const frenchWords = /\b(le|la|les|du|des|une|dans|pour|avec|sur|est|sont|qui|que|aux|cette|ces|nous|vous|après|avant)\b|[àâçéèêëîïôûùœ]/i;
  for (const selector of ['.article-hero', '.article-body', '.article-aside-test']) {
    const text = translatedArticle.querySelector(selector).textContent;
    assert.doesNotMatch(text, frenchWords, `${lang} : français résiduel dans ${selector}`);
  }
}

// GTA : vérifier le chargement réel des corrections, des huit images,
// des crédits, de la note confirmée et de la carte dans les deux langues.
const gtaLocalizedCorrections = {
  en: { heading: '1. HOW DOES THE STANDARD PS5 VERSION FARE?', con: 'No 60 FPS version', pro: 'It runs on a 2020 PS5', removedContext: /test date and how the game was accessed/i, removedScore: /GOTY/i },
  ar: { heading: '1. ما مستوى نسخة PS5 القياسية؟', con: 'لا توجد نسخة بسرعة 60 إطارًا في الثانية', pro: 'تعمل على جهاز PS5 من عام 2020', removedContext: /تاريخ الاختبار أو طريقة الحصول/, removedScore: /لعبة العام/ },
};
for (const lang of ['en', 'ar']) {
  assert.equal(hasArticleBody(gtaRoute, lang), true);
  await loadArticleListings(lang);
  const fields = await loadArticleBody(gtaRoute, lang);
  const listingFields = getListingTranslation(gtaRoute, lang);
  assert.ok(fields && listingFields);
  assert.equal(isCompleteReviewTranslation(gta, fields), true, `${lang} : traduction intégrale`);
  const incomplete = structuredClone(fields);
  incomplete.sections[8].ps.pop();
  assert.equal(isCompleteReviewTranslation(gta, incomplete), false, 'une partie manquante bloque la traduction');
  const missingWarning = structuredClone(fields);
  delete missingWarning.testContext;
  assert.equal(isCompleteReviewTranslation(gta, missingWarning), false, 'la réserve doit être traduite');
  const missingPro = structuredClone(fields);
  missingPro.pros.pop();
  assert.equal(isCompleteReviewTranslation(gta, missingPro), false, 'chaque point positif doit être traduit');
  const missingImage = structuredClone(fields);
  missingImage.gallery.items.pop();
  assert.equal(isCompleteReviewTranslation(gta, missingImage), false, 'chaque image doit être traduite');
  const translated = localizeReview(gta, lang);
  assert.equal(translated.translated, true);
  assert.equal(translated.score, 9);
  assert.equal(translated.dateLong, undefined);
  assert.equal(translated.byline, fields.byline);
  assert.notEqual(translated.lead, gta.lead);
  assert.equal(translated.testContext, fields.testContext);
  assert.doesNotMatch(translated.testContext, gtaLocalizedCorrections[lang].removedContext);
  assert.equal(translated.sections[1].h2, gtaLocalizedCorrections[lang].heading);
  assert.equal(translated.sections[8].id, 'technical-limits', 'l’ancre est conservée à la traduction');
  assert.equal(translated.pros.at(-1), gtaLocalizedCorrections[lang].pro);
  assert.equal(translated.cons[0], gtaLocalizedCorrections[lang].con);
  assert.equal(translated.sections.at(-1).ps.at(-2), '9/10');
  assert.equal(translated.verdictTitle, undefined);
  assert.equal(fields.imageAlt, listingFields.imageAlt, 'la miniature et le corps décrivent la même illustration');
  assert.match(fields.imageAlt, lang === 'en' ? /Jason.*Lucia.*logo/i : /جيسون.*لوسيا.*شعار/);
  assert.match(fields.imageCredit, lang === 'en' ? /OFFICIAL ARTWORK.*ROCKSTAR GAMES/ : /رسم رسمي.*ROCKSTAR GAMES/);
  assert.equal(translated.alt, fields.imageAlt);
  assert.equal(translated.imageCredit, fields.imageCredit);
  const localizedGallery = getArticleGallery(gta.galleryKey, lang);
  assert.equal(localizedGallery.credit, fields.gallery.credit);
  assert.equal(localizedGallery.creditSources[0].href, gtaGallery.creditSources[0].href);
  assert.equal(localizedGallery.items.at(-1).afterSectionId, 'technical-limits');
  for (let i = 0; i < gtaGallery.items.length; i++) {
    assert.equal(localizedGallery.items[i].src, gtaGallery.items[i].src);
    assert.equal(localizedGallery.items[i].alt, fields.gallery.items[i].alt);
    assert.equal(localizedGallery.items[i].caption, fields.gallery.items[i].caption);
  }
  const translatedListing = new JSDOM(renderReviewPage('/reviews', lang)).window.document;
  const card = translatedListing.querySelector(`.featured-written-review-link[href="${gtaRoute}"]`);
  assert.ok(card, `${lang} : GTA reste à la une`);
  assert.equal(card.querySelector('h2').textContent, listingFields.title);
  assert.equal(card.querySelector('.featured-written-review-accent').textContent, listingFields.accent);
  assert.equal(card.querySelector('.featured-written-review-excerpt').textContent, listingFields.dek);
  assert.equal(card.querySelector('.featured-written-review-image img').getAttribute('src'), gta.image);
  assert.equal(card.querySelector('.featured-written-review-image img').getAttribute('alt'), listingFields.imageAlt);
  assert.ok(card.textContent.includes(fields.byline));
  assert.ok(card.textContent.includes(listingFields.detail));
  assert.equal(card.querySelector('.featured-written-review-score strong').textContent, '9/10');
  const doc = new JSDOM(renderReviewPage(gtaRoute, lang)).window.document;
  assert.ok(doc.querySelector('.article-lang:not(.article-lang--french)'), `${lang} : aucun repli français`);
  assert.equal(doc.querySelector('.article-lead').textContent, fields.lead);
  assert.equal(doc.querySelector('.article-dek').textContent, fields.dek);
  assert.equal(doc.querySelector('.article-cover img').getAttribute('src'), gta.image);
  assert.equal(doc.querySelector('.article-cover img').getAttribute('alt'), fields.imageAlt);
  assert.equal(doc.querySelector('.review-hero-image-credit').textContent, fields.imageCredit);
  assert.equal(doc.querySelector('.article-byline span').textContent, fields.byline);
  assert.equal(doc.querySelector('.review-test-context p').textContent, fields.testContext);
  assert.equal(doc.querySelector('.review-test-context a'), null);
  assert.deepEqual([...doc.querySelectorAll('.pc-pros li')].map((li) => li.textContent), fields.pros);
  assert.deepEqual([...doc.querySelectorAll('.pc-cons li')].map((li) => li.textContent), fields.cons);
  assert.ok(doc.querySelector('.article-gallery-credit').textContent.includes(fields.gallery.credit));
  assert.equal(doc.querySelector('.review-score-card strong').textContent, '9/10');
  assert.equal(doc.querySelector('.review-score-card em'), null);
  assert.equal(doc.querySelector('.aside-card > strong'), null);
  assert.equal(doc.querySelectorAll('.article-gallery-open').length, 8);
  assertVehicleAfterSection8(doc, translated.sections[8], translated.sections[9]);
  assert.deepEqual([...doc.querySelectorAll('.article-gallery-open img')].map((img) => img.alt), fields.gallery.items.map((item) => item.alt));
  assert.deepEqual([...doc.querySelectorAll('.article-gallery-item figcaption')].map((node) => node.textContent), fields.gallery.items.map((item) => item.caption));
  assert.doesNotMatch(doc.querySelector('.article-layout-test').textContent, gtaLocalizedCorrections[lang].removedScore);
  assert.doesNotMatch(doc.body.textContent, /undefined|C’était Chaft pour LetsPlay/i);
  for (const section of fields.sections) {
    assert.ok(doc.querySelector('.article-body').textContent.includes(section.h2));
    for (const paragraph of section.ps) assert.ok(doc.querySelector('.article-body').textContent.includes(paragraph));
  }
  const result = searchContent('GTA 6').find((item) => item.route === gtaRoute);
  assert.equal(searchTextFor(result, lang).description, listingFields.dek);
}

// Zelda : les textes, la signature, le verdict, la précision éditoriale,
// les légendes et les crédits sont réellement chargés dans les deux langues.
for (const lang of ['en', 'ar']) {
  assert.equal(hasArticleBody(zeldaRoute, lang), true);
  await loadArticleListings(lang);
  const fields = await loadArticleBody(zeldaRoute, lang);
  const listingFields = getListingTranslation(zeldaRoute, lang);
  assert.ok(fields && listingFields);
  assert.equal(isCompleteReviewTranslation(zelda, fields), true);
  const incomplete = structuredClone(fields);
  delete incomplete.testContextSourceLabel;
  assert.equal(isCompleteReviewTranslation(zelda, incomplete), false, 'le lien de précision doit aussi être traduit');
  const missingVerdict = structuredClone(fields);
  delete missingVerdict.verdictBody;
  assert.equal(isCompleteReviewTranslation(zelda, missingVerdict), false, 'le verdict complet doit être traduit');
  const translated = localizeReview(zelda, lang);
  assert.equal(translated.translated, true);
  assert.equal(translated.score, 9);
  assert.equal(translated.dateLong, undefined);
  assert.equal(translated.video.id, zelda.video.id);
  assert.equal(translated.byline, fields.byline);
  assert.notEqual(translated.lead, zelda.lead);
  assert.notEqual(translated.verdictBody, zelda.verdictBody);
  const localizedGallery = getArticleGallery(zelda.galleryKey, lang);
  assert.equal(localizedGallery.items.length, 3);
  for (let i = 0; i < 3; i++) {
    assert.equal(localizedGallery.items[i].src, zeldaGallery.items[i].src);
    assert.equal(localizedGallery.items[i].alt, fields.gallery.items[i].alt);
    assert.equal(localizedGallery.items[i].caption, fields.gallery.items[i].caption);
  }
  assert.equal(localizedGallery.credit, fields.gallery.credit);
  const translatedListing = new JSDOM(renderReviewPage('/reviews', lang)).window.document;
  const translatedCard = translatedListing.querySelector(`.written-review-link[href="${zeldaRoute}"]`);
  assert.equal(translatedCard.querySelector('h2').textContent, listingFields.title);
  assert.ok(translatedCard.textContent.includes(fields.byline));
  assert.equal(translatedCard.querySelector('.written-review-score strong').textContent, '9/10');
  const expectedScoreLabel = lang === 'en' ? 'Game score : 9 out of 10' : 'تقييم اللعبة : 9 من 10';
  assert.equal(translatedCard.querySelector('.written-review-score').getAttribute('aria-label'), expectedScoreLabel);
  const doc = new JSDOM(renderReviewPage(zeldaRoute, lang)).window.document;
  // En SSR, l’effet de chargement n’a pas encore confirmé la traduction ; le
  // contenu est néanmoins traduit et le bandeau n’annonce pas un repli français.
  assert.ok(doc.querySelector('.article-lang:not(.article-lang--french)'), `${lang} : aucun repli français`);
  assert.equal(doc.querySelector('.article-lead').textContent, fields.lead);
  assert.equal(doc.querySelector('.article-dek').textContent, fields.dek);
  assert.equal(doc.querySelector('.article-cover img').getAttribute('alt'), fields.coverAlt);
  assert.equal(doc.querySelector('.article-byline span').textContent, fields.byline);
  assert.equal(doc.querySelector('.review-test-context p').textContent, fields.testContext);
  assert.ok(doc.querySelector('.review-test-context a').textContent.includes(fields.testContextSourceLabel));
  assert.equal(doc.querySelector('.review-verdict-body p').textContent, fields.verdictBody);
  assert.deepEqual([...doc.querySelectorAll('.pc-pros li')].map((li) => li.textContent), fields.pros);
  assert.deepEqual([...doc.querySelectorAll('.pc-cons li')].map((li) => li.textContent), fields.cons);
  assert.equal(doc.querySelector('.article-video-sub').textContent, `${fields.videoLabel} · Nintendo of America`);
  assert.ok(doc.querySelector('.article-gallery-credit').textContent.includes(fields.gallery.credit));
  assert.equal(doc.querySelector('.review-score-card-is-hit strong').textContent, '9/10');
  assert.match(doc.querySelector('.aside-card .aside-kicker').textContent, /9\/10/);
  assert.doesNotMatch(doc.body.textContent, /undefined/i);
  const result = searchContent('Bakuryuu').find((item) => item.route === zeldaRoute);
  assert.equal(searchTextFor(result, lang).description, listingFields.dek);
  for (const [index, section] of fields.sections.entries()) {
    assert.ok(doc.querySelector('.article-body').textContent.includes(section.h2), `${lang} : titre ${index}`);
    for (const paragraph of section.ps) assert.ok(doc.querySelector('.article-body').textContent.includes(paragraph), `${lang} : paragraphe ${index}`);
  }
}

// Les trois autres tests originaux sont eux aussi traduits intégralement,
// y compris les légendes, crédits, cartes, vidéo et conditions de test.
for (const lang of ['en', 'ar']) {
  await loadArticleListings(lang);
  for (const original of [phantom, ace, review]) {
    assert.equal(hasArticleBody(original.route, lang), true, `${lang} / ${original.slug} : fichier présent`);
    const fields = await loadArticleBody(original.route, lang);
    const listFields = getListingTranslation(original.route, lang);
    assert.equal(isCompleteReviewTranslation(original, fields), true, `${lang} / ${original.slug} : traduction intégrale`);
    assert.equal(localizeReview(original, lang).translated, true);
    assert.equal(localizeReview(original, lang).score, original.score);
    assert.equal(localizeReview(original, lang).lead, fields.lead);
    const missingCaption = structuredClone(fields);
    delete missingCaption.gallery.items[0].caption;
    assert.equal(isCompleteReviewTranslation(original, missingCaption), false, 'toutes les légendes sont obligatoires');
    const localizedGallery = getArticleGallery(original.galleryKey, lang);
    const originalGallery = getArticleGallery(original.galleryKey, 'fr');
    assert.equal(localizedGallery.credit, fields.gallery.credit);
    assert.deepEqual(localizedGallery.items.map((item) => item.src), originalGallery.items.map((item) => item.src));
    assert.deepEqual(localizedGallery.items.map((item) => item.alt), fields.gallery.items.map((item) => item.alt));
    assert.deepEqual(localizedGallery.creditSources.map((item) => item.href), originalGallery.creditSources.map((item) => item.href));
    const doc = new JSDOM(renderReviewPage(original.route, lang)).window.document;
    assert.ok(doc.querySelector('.article-lang:not(.article-lang--french)'), `${lang} / ${original.slug} : pas de repli`);
    assert.equal(doc.querySelector('.article-lead').textContent, fields.lead);
    assert.equal(doc.querySelector('.article-dek').textContent, fields.dek);
    assert.equal(doc.querySelector('.article-byline span').textContent, fields.byline);
    assert.equal(doc.querySelector('.review-score-card em').textContent, fields.verdictTitle);
    assert.equal(doc.querySelectorAll('.article-gallery-inline').length, 3);
    assert.ok(doc.querySelector('.article-gallery-credit').textContent.includes(fields.gallery.credit));
    const card = new JSDOM(renderReviewPage('/reviews', lang)).window.document
      .querySelector(`.written-review-link[href="${original.route}"]`);
    assert.ok(card.textContent.includes(listFields.dek));
    assert.ok(card.textContent.includes(listFields.byline));
  }
}

// Les images sont réparties parmi les paragraphes, dans l’ordre, pour toutes
// les reviews (y compris les neuf archives et la route Onimusha dédiée).
// Le texte, les citations, les crédits et les sources ne disparaissent pas.
const imagePositionsIn = (container) => {
  let paragraph = -1;
  const result = [];
  for (const child of container.children) {
    if (child.matches('p:not(.article-lead):not(.review-source-attribution)')) paragraph++;
    if (child.matches('figure.article-gallery-inline')) result.push(paragraph);
  }
  return result;
};
assert.deepEqual(reviewImagePositions(0, 3), []);
assert.deepEqual(reviewImagePositions(1, 3), [0, 0, 0]);
assert.deepEqual(reviewImagePositions(5, 3), [1, 2, 3]);
assert.deepEqual(reviewImagePositions(12, 3), [3, 6, 9]);
for (const original of gameTests.filter((test) => !test.legacy)) {
  const doc = new JSDOM(renderReviewPage(original.route)).window.document;
  const body = doc.querySelector('.article-body');
  const expectedParagraphs = original.sections.flatMap((section) => section.ps || []);
  const paragraphNodes = [...body.querySelectorAll(':scope > p:not(.article-lead):not(.review-source-attribution)')];
  assert.deepEqual(paragraphNodes.map((node) => node.textContent), expectedParagraphs, `${original.slug} : texte conservé`);
  const gallery = getArticleGallery(original.galleryKey || original.slug);
  const expectedImageCount = original.slug === gtaSlug ? 8 : 3;
  assert.equal(gallery.items.length, expectedImageCount, `${original.slug} : nombre d’images`);
  assert.equal(body.querySelectorAll(':scope > figure.article-gallery-inline').length, expectedImageCount);
  const expectedPositions = original.slug === gtaSlug
    ? [3, 7, 11, 15, 18, 22, 26, 29]
    : reviewImagePositions(expectedParagraphs.length, expectedImageCount);
  assert.deepEqual(imagePositionsIn(body), expectedPositions, `${original.slug} : images réparties`);
  assert.deepEqual([...body.querySelectorAll('.article-gallery-open img')].map((img) => img.alt), gallery.items.map((item) => item.alt));
  assert.deepEqual([...body.querySelectorAll('.article-gallery-item figcaption')].map((caption) => caption.textContent), gallery.items.map((item) => item.caption));
  assert.equal(body.querySelectorAll('.article-gallery-credit').length, 1, `${original.slug} : crédit affiché`);
  for (const item of gallery.items) assert.ok(fs.statSync(path.join(root, 'public', item.src)).size > 0);
  if (original.sourceUrl) {
    assert.equal(body.querySelector('.review-source-attribution a').href, original.sourceUrl, 'source éditoriale attribuée');
    assert.match(body.querySelector('.review-source-attribution').textContent, /ne décrivent pas une partie personnelle/);
    const searchItem = searchContent(original.name).find((entry) => entry.route === original.route);
    assert.ok(searchItem.meta.includes('actugaming.net'), `${original.slug} : score attribué dans la recherche`);
    assert.equal(body.querySelectorAll('.article-gallery-credit a').length, gallery.creditSources.length, `${original.slug} : sources officielles`);
    assert.ok(fs.existsSync(path.join(root, `public/screenshots/reviews-${original.slug}/credits.md`)), `${original.slug} : provenance conservée`);
  }
}
// Le 8/10 d’ActuGaming ne doit pas être présenté comme la note de la
// synthèse, dont seule la moyenne OpenCritic datée est affichée sur la page.
const onimusha = getTest('onimusha');
assert.equal(onimusha.score, undefined);
assert.equal(searchContent('Onimusha').find((entry) => entry.route === onimusha.route).meta, onimusha.platforms);
for (const lang of ['fr', 'en', 'ar']) {
  const doc = new JSDOM(renderReviewPage('/reviews/onimusha', lang)).window.document;
  const body = doc.querySelector('.article-body');
  const paragraphs = body.querySelectorAll(':scope > p:not(.article-lead):not(.review-source-attribution)').length;
  assert.equal(paragraphs, 5);
  assert.equal(body.querySelectorAll(':scope > figure.article-gallery-inline').length, 3);
  assert.deepEqual(imagePositionsIn(body), reviewImagePositions(paragraphs, 3));
  assert.equal(body.querySelectorAll('.article-pullquote').length, 1, 'la citation est conservée');
  assert.equal(body.querySelector('.review-source-attribution a').href, onimusha.roundupSourceUrl);
  assert.match(doc.querySelector('.review-score-card span').textContent, /OPENCRITIC/i);
  assert.match(doc.querySelector('.review-score-card strong').textContent, /8[,.]5\s*\/\s*10/);
  assert.doesNotMatch(doc.querySelector('.article-video-frame iframe').title, /officiel|official|رسمي/i);
  assert.match(doc.querySelector('.article-video-sub').textContent, /IGN/);
  const gallery = getArticleGallery('onimusha', lang);
  assert.deepEqual([...body.querySelectorAll('.article-gallery-open img')].map((img) => img.alt), gallery.items.map((item) => item.alt));
  assert.deepEqual([...body.querySelectorAll('.article-gallery-item figcaption')].map((caption) => caption.textContent), gallery.items.map((item) => item.caption));
  assert.equal(body.querySelectorAll('.article-gallery-credit').length, 1);
  assert.ok(body.querySelector('.article-gallery-credit').textContent.includes(gallery.credit));
  assert.equal(body.querySelector('.article-gallery-credit a').href, gallery.creditSources[0].href);
  assert.equal(new URL(gallery.creditSources[0].href).hostname, 'news.xbox.com');
}
assert.ok(fs.existsSync(path.join(root, 'public/screenshots/onimusha/credits.md')), 'Onimusha : provenance conservée');
const shortSections = [{ h2: 'TITRE', ps: ['Premier paragraphe.'] }];
const shortGallery = getArticleGallery(gta.galleryKey);
const shortDoc = new JSDOM(renderReviewContent(shortSections, shortGallery)).window.document;
assert.equal(shortDoc.querySelectorAll('.article-gallery-inline').length, 8, 'aucune image perdue avec un seul paragraphe');
assert.equal(shortDoc.querySelector('p').textContent, 'Premier paragraphe.');
const emptyDoc = new JSDOM(renderReviewContent(shortSections, { ...shortGallery, items: [] })).window.document;
assert.equal(emptyDoc.querySelector('p').textContent, 'Premier paragraphe.', 'une galerie vide ne masque pas le texte');
assert.equal(emptyDoc.querySelectorAll('.article-gallery-inline').length, 0);

// Un ajout de paragraphe ou de section ne déplace pas le visuel ancré.
const changedSections = structuredClone(gta.sections);
changedSections.splice(1, 0, { h2: 'NOUVELLE SECTION', ps: ['Un paragraphe ajouté.'] });
const changedLimits = changedSections.find((section) => section.id === 'technical-limits');
changedLimits.ps.push('Un dernier paragraphe ajouté à la partie 8.');
const changedDoc = new JSDOM(renderReviewContent(changedSections, gtaGallery)).window.document;
assertVehicleAfterSection8(changedDoc, changedLimits, changedSections.at(-1));
assert.deepEqual([...changedDoc.querySelectorAll('.article-gallery-item figcaption')].map((node) => node.textContent),
  gtaGallery.items.map((item) => item.caption), 'ordre de lecture et de visionneuse identique');

// Même si l’ancre n’a pas de paragraphe, les images restent dans l’ordre,
// après la citation de cette section ; une ancre manquante ne perd rien.
const sparseSections = [
  { id: 'early', h2: 'AVANT', pull: { text: 'Citation.', by: 'Auteur' } },
  { h2: 'APRÈS', ps: ['Un paragraphe.'] },
];
const sparseGallery = { ...gtaGallery, items: [
  gtaGallery.items[0],
  { ...gtaGallery.items[1], afterSectionId: 'early' },
  { ...gtaGallery.items[2], afterSectionId: 'early' },
  { ...gtaGallery.items[3], afterSectionId: 'missing' },
] };
const sparseDoc = new JSDOM(renderReviewContent(sparseSections, sparseGallery)).window.document;
const sparseImages = [...sparseDoc.querySelectorAll('.article-gallery-inline')];
assert.equal(sparseImages.length, 4);
assert.ok(sparseImages[0].previousElementSibling.matches('.article-pullquote'));
assert.equal(sparseImages[2].nextElementSibling.textContent, 'APRÈS');
assert.deepEqual([...sparseDoc.querySelectorAll('.article-gallery-item figcaption')].map((node) => node.textContent),
  sparseGallery.items.map((item) => item.caption));

// Un test pas encore traduit ne laisse jamais une page vide : il s’affiche en
// français, avec la mention « Version française », et garde sa carte dans la
// liste. C’est le contrat des actus, appliqué aux tests écrits.
for (const lang of ['en', 'ar']) {
  // Deux cas : un test à la une (carte de la page Tests) et un test qui n’a
  // jamais eu de traduction (aucune carte à la une, mais sa page existe).
  for (const untranslated of ['marvel-tokon', 'wolverine']) {
    const page = new JSDOM(renderReviewPage(`/reviews/${untranslated}`, lang)).window.document;
    const notice = page.querySelector('.article-lang');
    assert.ok(notice, `${lang} / ${untranslated} : bandeau de langue présent`);
    assert.ok(notice.classList.contains('article-lang--french'), `${lang} / ${untranslated} : bandeau « version française »`);
    assert.ok(page.querySelector('.article-hero h1'), `${lang} / ${untranslated} : le test est bien rendu`);
    assert.ok(page.querySelector('.article-body .article-lead'), `${lang} / ${untranslated} : le corps est lisible`);
    assert.equal(page.querySelector('.review-translation-status'), null, `${lang} / ${untranslated} : plus d’écran « traduction indisponible »`);
    const listing = new JSDOM(renderReviewPage('/reviews', lang)).window.document;
    assert.equal(listing.querySelector('.written-review-pending'), null, `${lang} / ${untranslated} : aucune carte en attente`);
  }
}

// La review vidéo Rayman reste dans son article et commence au début.
// Black Flag reste une carte vidéo, après MW4, dans les trois langues.
const videoText = {
  fr: { byline: /PAR CHAFT/, play: /REGARDER LE TEST VIDÉO/, start: /Lecture à partir de/, full: /Voir depuis le début/, fallback: /REPLI/, heading: 'LE TEST À LA UNE.', list: 'TESTS', others: 'AUTRES TESTS', rayman: 'RAYMAN LEGENDS RETOLD', card: /Graphismes, combats navals et exploration/, video: /TEST VIDÉO/, score: '8,5', scoreLabel: /Note du jeu/, youtube: /VOIR SUR YOUTUBE/ },
  en: { byline: /BY CHAFT/, play: /WATCH THE VIDEO REVIEW/, start: /Starts at/, full: /Watch from the beginning/, fallback: /FALLBACK/, heading: 'FEATURED REVIEW.', list: 'REVIEWS', others: 'MORE REVIEWS', rayman: 'RAYMAN LEGENDS RETOLD', card: /Graphics, naval combat and exploration/, video: /VIDEO REVIEW/, score: '8.5', scoreLabel: /Game score/, youtube: /WATCH ON YOUTUBE/ },
  ar: { byline: /بقلم شافت/, play: /شاهد المراجعة بالفيديو/, start: /يبدأ الفيديو عند/, full: /شاهد من البداية/, fallback: /البديل/, heading: 'المراجعة المختارة.', list: 'المراجعات', others: 'مراجعات أخرى', rayman: 'رايمان ليجندز ريتولد', card: /الرسوم والمعارك البحرية والاستكشاف/, video: /مراجعة فيديو/, score: '8,5', scoreLabel: /تقييم اللعبة/, youtube: /شاهد على يوتيوب/ },
};
for (const lang of ['fr', 'en', 'ar']) {
  const expected = videoText[lang];
  const reviews = new JSDOM(renderReviewPage('/reviews', lang)).window.document;
  const hero = reviews.querySelector('.featured-written-review');
  const list = reviews.querySelector('.written-review-list');
  assert.equal(reviews.querySelectorAll('.featured-written-review').length, 1, `${lang} : une seule review à la une`);
  assert.equal(hero.querySelector('a').getAttribute('href'), gtaRoute);
  assert.ok(hero.compareDocumentPosition(list) & 4, 'GTA précède la grille des autres tests');
  assert.equal(reviews.querySelectorAll('.video-review-feature').length, 0, 'aucun bandeau Rayman');
  assert.equal(reviews.querySelector('.written-review-heading h1').textContent, expected.heading, 'titre de la une au singulier');
  assert.equal(reviews.querySelector('.written-review-list-label b').textContent, expected.list);
  assert.ok(reviews.querySelector('.written-review-list-label').textContent.includes(expected.others), 'la grille est distincte de la une');
  assert.deepEqual([...list.children].map((item) => item.querySelector('.written-review-link')?.getAttribute('href') || item.id), [
    zeldaRoute, raymanRoute, phantomRoute, aceRoute, route, 'black-flag-resynced-video',
  ], 'Rayman et les autres tests restent dans la grille, puis vient Black Flag');
  assert.equal(list.querySelectorAll('.written-review-link').length, 5);
  assert.equal(list.querySelectorAll(`.written-review-link[href="${gtaRoute}"]`).length, 0, 'aucune carte GTA en double');
  assert.equal(reviews.querySelectorAll(`.written-review-link[href="${raymanRoute}"]`).length, 1, 'une seule carte Rayman');
  assert.equal(reviews.querySelector('iframe[src*="TeSl9ltABP8"]'), null, 'la vidéo Rayman est dans son article');
  const raymanListing = list.querySelector(`.written-review-link[href="${raymanRoute}"]`);
  assert.equal(raymanListing.closest('article').className, 'written-review-card');
  assert.equal(raymanListing.querySelector('h2').textContent, expected.rayman);
  assert.match(raymanListing.textContent, expected.byline);
  assert.match(raymanListing.textContent, /9\s*\/10/);

  const blackFlag = list.querySelector('#black-flag-resynced-video');
  assert.ok(blackFlag?.previousElementSibling.querySelector(`.written-review-link[href="${route}"]`), 'Black Flag suit immédiatement MW4');
  assert.match(blackFlag.querySelector('h2').textContent, /Assassin’s Creed Black Flag Resynced/);
  assert.match(blackFlag.querySelector('p').textContent, expected.card);
  assert.match(blackFlag.querySelector('.written-review-kicker').textContent, expected.video);
  assert.match(blackFlag.querySelector('.written-review-score').getAttribute('aria-label'), expected.scoreLabel);
  assert.ok(blackFlag.querySelector('.written-review-score').textContent.includes(`${expected.score}/10`));
  assert.match(blackFlag.textContent, /Let’s Play Official/);
  assert.match(blackFlag.textContent, /PS5 · 9:39/);
  assert.equal(blackFlag.querySelector('iframe'), null, 'le lecteur de la carte attend une activation');
  assert.equal(blackFlag.querySelector('img').getAttribute('src'), youTubeThumbUrl('0e5yXxfchLA'));
  assert.equal(blackFlag.querySelector('img').alt, '', 'miniature décorative dans le bouton nommé');
  for (const button of blackFlag.querySelectorAll('button')) {
    assert.equal(button.getAttribute('type'), 'button');
    assert.equal(button.getAttribute('aria-haspopup'), 'dialog');
    assert.match(button.getAttribute('aria-label'), expected.play);
    assert.match(button.getAttribute('aria-label'), /Black Flag Resynced/);
  }
  assert.equal(blackFlag.querySelectorAll('button').length, 2);
  const directLink = blackFlag.querySelector('.video-review-card-youtube');
  assert.equal(directLink.href, 'https://www.youtube.com/watch?v=0e5yXxfchLA');
  assert.match(directLink.textContent, expected.youtube);
  assert.equal(directLink.target, '_blank');
  assert.match(directLink.rel, /noopener/);
  assert.equal(blackFlag.querySelector('a[href^="/reviews/"]'), null, 'aucun article écrit fictif');
  assert.ok(reviews.querySelector('#short-review iframe[src*="WpurJcfnHHs"]'), 'le Short reste distinct');
  assert.ok(reviews.querySelector('#black-flag iframe[src*="0e5yXxfchLA"]'), 'le dossier existant reste présent');
  assert.ok(reviews.querySelector('#tcl-c6k iframe[src*="-kgkZrP5LrI"]'), 'le dossier TCL reste présent');

  const actus = new JSDOM(renderReviewPage('/actus', lang)).window.document;
  assert.equal(actus.querySelector('.video-review-feature'), null, 'le bandeau a quitté Actus');
  assert.deepEqual([...actus.querySelectorAll('.actus-card')].map((link) => link.getAttribute('href')),
    ['/news', '/reviews', '/dossiers', '/dz-dev'], 'les quatre rubriques restent accessibles');

  const articleInLanguage = new JSDOM(renderReviewPage(raymanRoute, lang)).window.document;
  const video = articleInLanguage.querySelector('#review-video');
  assert.ok(video, `${lang} : test vidéo présent`);
  assert.equal(video.querySelector('iframe'), null, 'le lecteur ne se charge qu’après activation');
  const play = video.querySelector('button.review-video-poster');
  assert.equal(play.getAttribute('type'), 'button');
  assert.match(play.getAttribute('aria-label'), expected.play);
  assert.doesNotMatch(play.getAttribute('aria-label'), /1:53/);
  assert.equal(play.querySelector('img').getAttribute('src'), youTubeThumbUrl(rayman.reviewVideo.id), 'miniature de la review, pas celle de la bande-annonce');
  assert.match(play.getAttribute('style'), /reviews\/rayman-legends-retold\.webp/, 'affiche locale en repli');
  assert.equal(play.querySelector('img').alt, '', 'image décorative dans le bouton nommé');
  assert.match(video.textContent, /Let’s Play Official/);
  assert.doesNotMatch(video.textContent, expected.start);
  assert.doesNotMatch(video.textContent, /1:53/);
  assert.match(video.textContent, expected.fallback);
  assert.match(video.textContent, /© UBISOFT/i, 'crédit du visuel de repli');
  const links = [...video.querySelectorAll('.review-video-links a')];
  assert.equal(links.length, 1, 'un seul lien vers la vidéo complète');
  const full = new URL(links[0].href);
  assert.equal(full.origin, 'https://www.youtube.com');
  assert.equal(full.searchParams.get('v'), rayman.reviewVideo.id);
  assert.equal(full.searchParams.has('t'), false);
  assert.equal(full.searchParams.has('start'), false);
  assert.match(links[0].textContent, expected.full);
  assert.ok(links.every((link) => link.target === '_blank' && link.rel.includes('noopener')));
  assert.ok(articleInLanguage.querySelector('.article-video--trailer iframe'), 'la vidéo officielle Ubisoft reste dans le test');
}

// Régénérer l’index des actus ne doit pas effacer ou déplacer les reviews.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'letsplay-review-i18n-'));
try {
  for (const lang of ['en', 'ar']) {
    const dir = path.join(tmp, 'src/news/localized', lang, 'reviews');
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(root, 'src/news/localized', lang, 'reviews/rayman-legends-retold.js'), path.join(dir, 'rayman-legends-retold.js'));
    fs.copyFileSync(path.join(root, 'src/news/localized', lang, `reviews/${zeldaSlug}.js`), path.join(dir, `${zeldaSlug}.js`));
    fs.copyFileSync(path.join(root, 'src/news/localized', lang, `reviews/${gtaSlug}.js`), path.join(dir, `${gtaSlug}.js`));
    const newsFields = { title: 'News title', accent: 'News accent', dek: 'News summary', imageAlt: 'News image', category: 'News', readTime: '2 min' };
    fs.writeFileSync(path.join(dir, '..', `${raymanSlug}.js`), `const fields = ${JSON.stringify(newsFields)};\nexport default fields;\n`);
    assert.equal(regenerateLocalizedIndex(tmp, lang), 4);
    const index = fs.readFileSync(path.join(dir, '..', 'index.js'), 'utf8');
    const rebuilt = JSON.parse(index.match(/export const listings = (\{[\s\S]*\});\s*\nexport default/)[1]);
    assert.deepEqual(rebuilt[raymanRoute], getListingTranslation(raymanRoute, lang));
    assert.deepEqual(rebuilt[zeldaRoute], getListingTranslation(zeldaRoute, lang));
    assert.deepEqual(rebuilt[gtaRoute], getListingTranslation(gtaRoute, lang));
    assert.deepEqual(rebuilt[`/news/${raymanSlug}`], newsFields, 'la news homonyme garde ses métadonnées');
    assert.equal(rebuilt[`/news/reviews/${raymanSlug}`], undefined);
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

// Bandes-annonces publiées par les chaînes officielles, intégrées sans
// lecture automatique et accompagnées d'un lien direct de secours.
for (const [doc, test, id, channel, label] of [
  [zeldaArticle, zelda, '8v8eDMh1o3g', 'Nintendo of America', 'Présentation officielle du remake'],
  [raymanArticle, rayman, 'w3JsAX5cuho', 'Ubisoft', 'Présentation officielle du jeu'],
  [phantomArticle, phantom, 'qgJBFa952mY', 'Phantom Blade Zero · S-GAME', 'Bande-annonce de lancement'],
  [aceArticle, ace, 'F54vGYxj0ts', 'Bandai Namco Entertainment America', 'Bande-annonce de lancement'],
  [article, review, 'yLFRQaQT0qM', 'Call of Duty', 'Bande-annonce de la campagne'],
]) {
  assert.deepEqual(test.video, { id, label, channel });
  const frame = doc.querySelector('.article-video iframe');
  assert.ok(frame, `lecteur vidéo absent : ${test.name}`);
  const embed = new URL(frame.getAttribute('src'));
  assert.equal(embed.origin, 'https://www.youtube.com');
  assert.equal(embed.pathname, `/embed/${id}`);
  assert.equal(embed.searchParams.get('enablejsapi'), '1');
  assert.equal(embed.searchParams.has('autoplay'), false);
  assert.equal(frame.getAttribute('loading'), 'lazy');
  assert.ok(frame.getAttribute('title').includes(label));
  assert.ok(frame.getAttribute('title').includes(channel));
  const caption = doc.querySelector('.article-video figcaption');
  assert.ok(caption.textContent.includes(label));
  assert.ok(caption.textContent.includes(channel));
  assert.equal(caption.querySelector('a').href, `https://www.youtube.com/watch?v=${id}`);
}
assert.ok(searchContent('Ace Combat 8').some((entry) => entry.route === aceRoute));
assert.ok(searchContent('Chaft').some((entry) => entry.route === aceRoute));
assert.ok(fs.readFileSync(path.join(root, 'public/sitemap.xml'), 'utf8').includes(`${aceRoute}</loc>`));

// Vérifier les métadonnées réellement installées par l'effet React, pas
// seulement la présence de chaînes dans le code source.
const seoDom = new JSDOM('<!doctype html><html><head></head><body><div id="seo-root"></div></body></html>', {
  url: 'https://www.letsplay-dz.com/',
});
globalThis.window = seoDom.window;
globalThis.document = seoDom.window.document;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const React = await import('react');
const { createRoot } = await import('react-dom/client');
const seoRoot = createRoot(document.getElementById('seo-root'));
for (const [seoRoute, title, image, date] of [
  [raymanRoute, /Rayman Legends Retold.*Chaft/i, 'reviews/rayman-legends-retold.webp', '2026-10-29'],
  [phantomRoute, /Phantom Blade Zero.*Chaft/i, 'reviews/phantom-blade-zero.webp', '2026-10-29'],
  [aceRoute, /Ace Combat 8.*Chaft/i, 'reviews/ace-combat-8.webp', '2026-11-04'],
  [route, /Modern Warfare 4.*Chaft/i, 'reviews/modern-warfare-4.webp', '2026-10-29'],
]) {
  // Une nouvelle clé remonte MemoryRouter avec la bonne route initiale.
  await React.act(async () => seoRoot.render(React.createElement(ReviewSeo, { path: seoRoute, key: seoRoute })));
  assert.match(document.title, title);
  assert.equal(document.querySelector('meta[property="og:type"]').content, 'article');
  assert.equal(document.querySelector('meta[name="author"]').content, 'Chaft');
  assert.ok(document.querySelector('meta[property="og:image"]').content.endsWith(image));
  assert.ok(document.querySelector('link[rel="canonical"]').href.endsWith(seoRoute));
  const articleData = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'].find((node) => node['@type'] === 'NewsArticle');
  assert.equal(articleData.author.name, 'Chaft');
  assert.equal(articleData.datePublished, date);
}
for (const lang of ['en', 'ar']) {
  const listingFields = getListingTranslation(raymanRoute, lang);
  await React.act(async () => seoRoot.render(React.createElement(ReviewSeo, { path: raymanRoute, lang, key: lang })));
  assert.equal(document.title, listingFields.seoTitle);
  assert.equal(document.querySelector('meta[name="description"]').content, listingFields.seoDescription);
  assert.equal(document.querySelector('meta[property="og:image:alt"]').content, listingFields.imageAlt);
  const articleData = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'].find((node) => node['@type'] === 'NewsArticle');
  assert.equal(articleData.inLanguage, lang);
  assert.equal(articleData.author.name, 'Chaft');
}
for (const lang of ['fr', 'en', 'ar']) {
  await React.act(async () => seoRoot.render(React.createElement(ReviewSeo, { path: gtaRoute, lang, key: `gta-${lang}` })));
  assert.match(document.title, /GTA 6/i);
  assert.equal(document.querySelector('meta[name="author"]').content, 'Chaft');
  assert.ok(document.querySelector('meta[property="og:image"]').content.endsWith(gtaImage));
  assert.ok(document.querySelector('meta[name="twitter:image"]').content.endsWith(gtaImage));
  assert.equal(document.querySelector('meta[property="og:image:alt"]').content,
    lang === 'fr' ? gta.alt : getListingTranslation(gtaRoute, lang).imageAlt);
  assert.ok(document.querySelector('link[rel="canonical"]').href.endsWith(gtaRoute));
  assert.match(document.querySelector('meta[name="description"]').content, /9\s*\/\s*10/);
  const articleData = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'].find((node) => node['@type'] === 'NewsArticle');
  assert.ok(articleData.image[0].endsWith(gtaImage));
  assert.equal(articleData.author.name, 'Chaft');
  assert.equal(articleData.datePublished, undefined, 'pas de date de publication inventée pour GTA');
  assert.equal(articleData.dateModified, undefined, 'pas de date de modification inventée');
  assert.equal(articleData.reviewRating, undefined, 'la note est portée par Review, pas NewsArticle');
  const structuredReview = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'].find((node) => node['@type'] === 'Review');
  assert.equal(structuredReview.reviewRating.ratingValue, 9);
  assert.equal(structuredReview.reviewRating.bestRating, 10);
  assert.equal(structuredReview.author.name, 'Chaft');
  assert.equal(structuredReview.itemReviewed.name, 'Grand Theft Auto VI');
  assert.equal(structuredReview.inLanguage, lang);
  assert.equal(structuredReview.datePublished, undefined);
  assert.equal(articleData.aggregateRating, undefined);
  assert.equal(articleData.inLanguage, lang);
  if (lang !== 'fr') {
    const fields = getListingTranslation(gtaRoute, lang);
    assert.equal(document.title, fields.seoTitle);
    assert.equal(document.querySelector('meta[name="description"]').content, fields.seoDescription);
    assert.equal(document.querySelector('meta[property="og:image:alt"]').content, fields.imageAlt);
  }
}
for (const lang of ['fr', 'en', 'ar']) {
  await React.act(async () => seoRoot.render(React.createElement(ReviewSeo, { path: zeldaRoute, lang, key: `zelda-${lang}` })));
  assert.match(document.title, /Bakuryuu/i);
  assert.equal(document.querySelector('meta[name="author"]').content, 'Bakuryuu');
  assert.match(document.querySelector('meta[name="description"]').content, /9\/10/);
  assert.ok(document.querySelector('meta[property="og:image"]').content.endsWith('reviews/zelda-ocarina-of-time.webp'));
  assert.ok(document.querySelector('link[rel="canonical"]').href.endsWith(zeldaRoute));
  const articleData = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'].find((node) => node['@type'] === 'NewsArticle');
  assert.equal(articleData.author.name, 'Bakuryuu');
  assert.equal(articleData.datePublished, undefined, 'pas de date inventée dans le SEO');
  assert.equal(articleData.inLanguage, lang);
  if (lang !== 'fr') {
    const fields = getListingTranslation(zeldaRoute, lang);
    assert.equal(document.title, fields.seoTitle);
    assert.equal(document.querySelector('meta[name="description"]').content, fields.seoDescription);
    assert.equal(document.querySelector('meta[property="og:image:alt"]').content, fields.imageAlt);
  }
}
await React.act(async () => seoRoot.unmount());

// La modale Black Flag reste accessible depuis la grille, au clavier comme au clic.
const reviewsNode = document.createElement('div');
document.body.append(reviewsNode);
const reviewsRoot = createRoot(reviewsNode);
await React.act(async () => reviewsRoot.render(React.createElement(ReviewsInteractive)));
const blackPoster = reviewsNode.querySelector('#black-flag-resynced-video .video-review-card-poster');
blackPoster.focus();
const previousOverflow = document.body.style.overflow;
await React.act(async () => blackPoster.click());
let modal = reviewsNode.querySelector('.video-modal');
assert.ok(modal);
assert.equal(modal.getAttribute('role'), 'dialog');
assert.equal(modal.getAttribute('aria-modal'), 'true');
assert.match(modal.getAttribute('aria-label'), /TEST VIDÉO.*Black Flag Resynced/);
assert.equal(document.activeElement, modal.querySelector('.video-modal-close'));
assert.equal(document.body.style.overflow, 'hidden');
const blackEmbed = new URL(modal.querySelector('iframe').src);
assert.equal(blackEmbed.pathname, '/embed/0e5yXxfchLA');
assert.equal(blackEmbed.searchParams.get('autoplay'), '1');
assert.equal(blackEmbed.searchParams.get('enablejsapi'), '1');
assert.equal(blackEmbed.searchParams.has('start'), false);
assert.equal(modal.querySelector('a').href, 'https://www.youtube.com/watch?v=0e5yXxfchLA');
modal.querySelector('a').focus();
document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
assert.equal(document.activeElement, modal.querySelector('.video-modal-close'), 'le focus reste dans la modale');
await React.act(async () => document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
assert.equal(reviewsNode.querySelector('.video-modal'), null);
assert.equal(document.body.style.overflow, previousOverflow);
assert.equal(document.activeElement, blackPoster, 'Échap rend le focus au bouton déclencheur');

const blackAction = reviewsNode.querySelector('#black-flag-resynced-video .video-review-card-action');
blackAction.focus();
await React.act(async () => blackAction.click());
modal = reviewsNode.querySelector('.video-modal');
await React.act(async () => modal.querySelector('.video-modal-close').click());
assert.equal(document.activeElement, blackAction, 'le bouton de fermeture rend aussi le focus');
await React.act(async () => blackAction.click());
modal = reviewsNode.querySelector('.video-modal');
await React.act(async () => modal.click());
assert.equal(reviewsNode.querySelector('.video-modal'), null, 'un clic sur le fond ferme la modale');
assert.equal(document.activeElement, blackAction);

// Ouvrir la carte Rayman puis activer le lecteur dans l'article : l'iframe
// n'est créée qu'au clic, commence au début et reçoit le focus.
const openRayman = reviewsNode.querySelector(`.written-review-link[href="${raymanRoute}"]`);
assert.ok(openRayman);
await React.act(async () => openRayman.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, button: 0 })));
const posterButton = reviewsNode.querySelector('#review-video .review-video-poster');
assert.ok(posterButton, 'la carte ouvre le test et sa vidéo');
assert.equal(reviewsNode.querySelector('#review-video iframe'), null);
await React.act(async () => posterButton.click());
const reviewFrame = reviewsNode.querySelector('#review-video iframe');
assert.ok(reviewFrame, 'le clic ouvre le lecteur de la review');
const reviewEmbed = new URL(reviewFrame.src);
assert.equal(reviewEmbed.pathname, '/embed/TeSl9ltABP8');
assert.equal(reviewEmbed.searchParams.has('start'), false);
assert.equal(reviewEmbed.searchParams.get('autoplay'), '1');
assert.equal(reviewEmbed.searchParams.get('enablejsapi'), '1');
assert.match(reviewFrame.title, /TEST VIDÉO.*Let’s Play Official/);
assert.equal(document.activeElement, reviewFrame, 'le focus suit le bouton remplacé par le lecteur');

await React.act(async () => reviewsRoot.unmount());
reviewsNode.remove();
seoDom.window.close();
delete globalThis.window;
delete globalThis.document;
delete globalThis.IS_REACT_ACT_ENVIRONMENT;

console.log('Reviews GTA, Zelda, Rayman, Phantom Blade Zero, Ace Combat 8, MW4 et Black Flag : ordre, traductions, lecteurs, modale, galeries, crédits, SEO et recherche OK.');
