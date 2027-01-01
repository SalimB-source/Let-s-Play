import * as archive20261115 from '../src/news/daily/2026-11-15.js';
import * as archive20261114 from '../src/news/daily/2026-11-14.js';
import * as archive20261110 from '../src/news/daily/2026-11-10.js';
import * as archive20261111 from '../src/news/daily/2026-11-11.js';
import * as archive20261112 from '../src/news/daily/2026-11-12.js';
import * as archive20261113 from '../src/news/daily/2026-11-13.js';
import { dailyStories as catchup09, dailySeoEntries as seo09, editionDate as date09, editionIsoDate as iso09 } from '../src/news/daily/2026-11-09.js';
// Contrôle éditorial des éditions quotidiennes : le contenu actuel, les pages
// historiques ajoutées en plusieurs fournées, leurs routes, cartes, vidéos,
// recherches, SEO, archives et versions traduites. Les contrôles du sélecteur et
// de la mention d’absence rejouent aussi les entrées historiques (11.10.2026).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { isEsportsRoute } from '../src/news/esports.js';
import { dailyStories, dailyNewsListing, dailySeoEntries, editionDate, editionIsoDate } from '../src/news/daily/2026-10-18.js';
import { dailyStories as cultureTechStories20261029, dailyNewsListing as cultureTechListing20261029, dailySeoEntries as cultureTechSeo20261029 } from '../src/news/daily/2026-10-29-cinema-tech.js';
import { dailyStories as gamingStories20261029, dailyNewsListing as gamingListing20261029, dailySeoEntries as gamingSeo20261029, editionDate as gamingDate20261029 } from '../src/news/daily/2026-10-29-gaming.js';
import { dailyStories as currentEditionStories, dailyNewsListing as currentEditionListing, dailySeoEntries as currentEditionSeoEntries, editionDate as currentEditionDate, editionIsoDate as currentEditionIsoDate } from '../src/news/daily/2027-01-01.js';
import { dailyStories as previousEditionStories, dailySeoEntries as previousEditionSeoEntries, editionDate as previousEditionDate, editionIsoDate as previousEditionIsoDate } from '../src/news/daily/2026-12-31.js';
import { dailyStories as thirdEditionStories } from '../src/news/daily/2026-11-27.js';
import { dailySeoEntries as generatedDailySeoEntries } from '../src/news/daily/seo-index.js';
import { dailyStories as dailyStories20261011, dailyNewsListing as dailyNewsListing20261011, dailySeoEntries as dailySeoEntries20261011, editionDate as editionDate20261011, editionIsoDate as editionIsoDate20261011 } from '../src/news/daily/2026-10-11.js';
import { dailyStories as dailyStories20261014, dailyNewsListing as dailyNewsListing20261014, dailySeoEntries as dailySeoEntries20261014, editionDate as editionDate20261014, editionIsoDate as editionIsoDate20261014 } from '../src/news/daily/2026-10-14.js';
import { dailyStories as dailyStories20261015, dailyNewsListing as dailyNewsListing20261015, dailySeoEntries as dailySeoEntries20261015, editionDate as editionDate20261015, editionIsoDate as editionIsoDate20261015 } from '../src/news/daily/2026-10-15.js';
import { dailyStories as dailyStories20261016, dailyNewsListing as dailyNewsListing20261016, dailySeoEntries as dailySeoEntries20261016, editionDate as editionDate20261016, editionIsoDate as editionIsoDate20261016 } from '../src/news/daily/2026-10-16.js';
import { dailyStories as dailyStories20261017, dailyNewsListing as dailyNewsListing20261017, dailySeoEntries as dailySeoEntries20261017, editionDate as editionDate20261017, editionIsoDate as editionIsoDate20261017 } from '../src/news/daily/2026-10-17.js';
import { getArticleTrailerEntry, trailerFlagLabel, trailerWatchUrl } from '../src/articleTrailers.js';
import { articleFooterSource } from '../src/lib/articleSources.js';
import { youTubeEmbedUrl } from '../src/lib/videoPlayback.js';
import { youTubeThumbUrl } from '../src/lib/videoThumbnails.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dailyDataDir = path.join(root, 'src', 'news', 'daily');
const expectedDailySeoEntries = {};
for (const file of fs.readdirSync(dailyDataDir).filter((name) => /^\d{4}-\d{2}-\d{2}(?:-[a-z-]+)?\.js$/.test(name)).sort()) {
  const { dailySeoEntries: editionSeo = {} } = await import(pathToFileURL(path.join(dailyDataDir, file)).href);
  Object.assign(expectedDailySeoEntries, editionSeo);
}
assert.deepEqual(
  Object.keys(generatedDailySeoEntries).sort().map((key) => [key, generatedDailySeoEntries[key]]),
  Object.keys(expectedDailySeoEntries).sort().map((key) => [key, expectedDailySeoEntries[key]]),
  'l’index SEO léger doit rester synchronisé avec toutes les éditions quotidiennes (npm run news:seo-index)',
);
const outDir = path.join(root, 'node_modules', '.cache', 'daily-news-smoke');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const keys = Object.keys(dailyStories);
const youtubeThumbHost = new URL(youTubeThumbUrl('abc123defgh')).hostname;
// Clé d'un univers : les actus cinéma et tech sont préfixées, le gaming ne l'est
// pas. Les hubs et la une de l'accueil se servent par préfixe, pas par position —
// chaque édition compte deux actus gaming.
const universeOf = (key) => (key.startsWith('cinema/') ? 'cinema' : key.startsWith('tech/') ? 'tech' : key.startsWith('esports/') ? 'esports' : 'gaming');
const keyOf = (universe) => keys.find((key) => universeOf(key) === universe);
// Pastille de vidéo : « BANDE-ANNONCE »/« TEASER » quand l'article a une vidéo
// officielle, pas de pastille quand il n'en a pas (l'article le dit alors dans
// son corps, via la mention d'absence de son lecteur).
const assertTrailerFlag = (card, route) => {
  const label = trailerFlagLabel(route);
  const flag = card.querySelector('.news-trailer-flag');
  if (label) {
    assert.ok(flag, `${route} : pastille de vidéo`);
    assert.equal(flag.textContent.trim(), label, `${route} : nature de la vidéo`);
  } else {
    assert.equal(flag, null, `${route} : aucune pastille sans vidéo officielle`);
  }
};

assert.equal(keys.length, 3, 'deux actus gaming et une actu cinéma');
assert.equal(dailyNewsListing.length, 3);
assert.deepEqual(keys.map(universeOf), ['gaming', 'gaming', 'cinema'], 'les univers de l’édition, dans l’ordre');
// La première entrée ouvre la une de l'accueil et le hub gaming : c'est la
// présentation des options d'affichage d'Ocarina of Time sur Switch 2.
assert.equal(keys[0], 'zelda-ocarina-of-time-switch-2-affichages-hud', 'l’actu gaming du jour ouvre l’édition');
const opener = dailyStories[keys[0]];
assert.ok(opener.title.length <= 20, 'ouverture : titre dans le budget de 20 caractères');
assert.ok(opener.accent.length <= 24, 'ouverture : accent dans le budget de 24 caractères');
assert.ok(opener.title.length + 1 + opener.accent.length <= 40, 'ouverture : titre complet dans le budget de 40 caractères');
const openerWordCount = ['dek', 'lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText']
  .map((field) => opener[field] || '').join(' ').trim().split(/\s+/).filter(Boolean).length;
assert.ok(openerWordCount >= 120 && openerWordCount <= 500, `ouverture : brève complète entre 120 et 500 mots (${openerWordCount})`);
// Les trois nouvelles éditions (16, 17 et 18.10.2026) partagent les budgets de
// titres et la brève complète (dek + chapô + intro + corps + à retenir).
const newEditions = [
  { date: editionDate20261016, iso: editionIsoDate20261016, stories: dailyStories20261016 },
  { date: editionDate20261017, iso: editionIsoDate20261017, stories: dailyStories20261017 },
  { date: editionDate, iso: editionIsoDate, stories: dailyStories },
];
for (const { date, stories } of newEditions) {
  // Ici, `editionDate` est celle du 18.10.2026 (édition d'ouverture de cette
  // liste) : c'est la seule des trois à ne pas publier d'actu tech.
  const expectedUniverses = date === editionDate ? ['gaming', 'gaming', 'cinema'] : ['gaming', 'gaming', 'cinema', 'tech'];
  assert.deepEqual(Object.keys(stories).map(universeOf), expectedUniverses, `${date} : les univers, dans l’ordre`);
  for (const [key, story] of Object.entries(stories)) {
    assert.ok(story.title.length <= 20, `${key} : titre dans le budget de 20 caractères`);
    assert.ok(story.accent.length <= 24, `${key} : accent dans le budget de 24 caractères`);
    assert.ok(story.title.length + 1 + story.accent.length <= 40, `${key} : titre complet dans le budget de 40 caractères`);
    const wordCount = ['dek', 'lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText']
      .map((field) => story[field] || '').join(' ').trim().split(/\s+/).filter(Boolean).length;
    assert.ok(wordCount >= 120 && wordCount <= 500, `${key} : brève complète entre 120 et 500 mots (${wordCount})`);
    assert.ok(story.quote && story.quoteBy && story.take && story.takeText, `${key} : éditorial au gabarit (citation, à retenir)`);
    assert.ok(story.keywords && story.readTime, `${key} : mots-clés et temps de lecture`);
  }
}
assert.equal(editionDate, '18.10.2026');
assert.equal(editionIsoDate, '2026-10-18');
assert.doesNotMatch(JSON.stringify(dailyStories), /minami/i, 'le sujet écarté faute de vidéo officielle n’est pas publié');
assert.ok(!keys.includes('gta-6-trailer-de-lancement'), 'GTA VI, déjà couvert le 15.10.2026, n’est pas republié');

// Vidéo officielle attendue par article de l'édition du jour : identifiant
// YouTube et chaîne qui l'a publiée, contrôlés le 18.10.2026.
const EXPECTED_VIDEOS = {
  'zelda-ocarina-of-time-switch-2-affichages-hud': { id: '8v8eDMh1o3g', channel: 'Nintendo of America' },
  'peak-console-edition-crossplay-22-octobre': { id: 'OsO0Dpt9OPs', channel: 'Aggro Crab' },
  'cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce': { id: 'AYkPRN874m8', channel: 'Sony Pictures Entertainment' },
  // Édition du 9 décembre 2026 : deux actus avec vidéo officielle vérifiée sur
  // oEmbed le jour de la publication (titre exact + chaîne du studio ou du
  // diffuseur). Arkheron et Anthropic n'en ont pas — leurs entrées portent une
  // mention d'absence explicite.
  'riders-republic-switch-2-9-decembre': { id: 'jVJoNF8RRqE', channel: 'Ubisoft' },
  'cinema/maxton-hall-saison-3-final-9-decembre': { id: 'DT_0VPfvDko', channel: 'Prime Video' },
  // Édition du 10 décembre 2026 : trois actus avec vidéo officielle vérifiée
  // sur oEmbed le jour de la publication. Stage Tour et l'agent Gemini n'en
  // ont pas — leurs entrées portent une mention d'absence explicite.
  'professor-layton-new-world-of-steam-10-decembre': { id: 'wgEG0yOmbLw', channel: 'LEVEL5ch【公式】' },
  'the-game-awards-2026-10-decembre': { id: '2BzzL39yxYU', channel: 'The Game Awards' },
  'cinema/murder-jonbenet-ramsey-netflix-10-decembre': { id: '3cSNBmJxHhg', channel: 'Netflix' },
  // Édition du 13 décembre 2026 : cinq vidéos officielles, toutes vérifiées
  // sur YouTube (titre et chaîne, oEmbed) le jour de la publication — le flux
  // du troisième jour de finale du PGC, celui des Game Awards, la présentation
  // de lancement de Silver Palace, la bande-annonce Tantara et le film de
  // lancement de GPT-6.3 Astra. Aucune entrée du 13 ne porte donc de mention
  // d'absence.
  'pgc-2026-finale-istanbul-13-decembre': { id: 'cIMFXMK4NLk', channel: 'PUBG: BATTLEGROUNDS' },
  'the-game-awards-2026-palmares-11-decembre': { id: '2BzzL39yxYU', channel: 'The Game Awards' },
  'silver-palace-lancement-mondial-14-decembre': { id: 'HzGn6Ywz0Sk', channel: 'Silver Palace' },
  'cinema/tantara-netflix-trois-parties-13-decembre': { id: 'jotnnMcKTBU', channel: 'Netflix K-Content' },
  'tech/gpt-6-3-astra-openai-11-decembre': { id: 'DqJv5m-Tr6s', channel: 'OpenAI' },
  // Édition du 15 décembre 2026 : quatre vidéos officielles vérifiées le jour
  // de la publication ; le départ du catalogue Game Pass n’a pas de vidéo dédiée.
  'yooka-laylee-impossible-lair-definitive-edition-15-decembre': { id: 'bMUMhk3fP4g', channel: 'Playtonic' },
  'palworld-epic-games-store-v1-1-15-decembre': { id: '3VTO804zopM', channel: 'Pocketpair Palworld' },
  'cinema/king-bande-annonce-srk-15-decembre': { id: 'ICA0FzFn1eE', channel: 'Red Chillies Entertainment' },
  // Édition du 14 décembre 2026 : cinq vidéos officielles, toutes vérifiées sur
  // YouTube (titre exact et chaîne, oEmbed) le jour de la publication — la
  // bande-annonce de date de The Surge (11 bit studios), celle du test ouvert
  // d'Ascendance (Monster Hunter) et celle de la version 1.0 de Path of Exile 2
  // (Path of Exile), la bande-annonce de « Sonic the Hedgehog 4 » (Paramount
  // Pictures) et la présentation de Muse, l'agent de Meta (Muse). La restriction des
  // agents tiers n'a pas de vidéo propre : l'actu tech s'illustre avec la
  // présentation de l'agent qui reste autorisé, et le dit dans sa note.
  'frostpunk-2-the-surge-14-decembre': { id: 'QW_7oiMLM6o', channel: '11 bit studios' },
  'monster-hunter-wilds-ascendance-fin-beta-15-decembre': { id: 'BaE1Tcs3xnE', channel: 'Monster Hunter' },
  'path-of-exile-2-958-000-joueurs-14-decembre': { id: 'NpK-q2hoazc', channel: 'Path of Exile' },
  'cinema/sonic-4-record-bande-annonce-14-decembre': { id: 'lbnbHkpQRPw', channel: 'Paramount Pictures' },
  'tech/whatsapp-agents-ia-restriction-14-decembre': { id: 'We8BTITLvb4', channel: 'Muse' },
};

// Miniatures : vidéos officielles (i.ytimg.com, via la fabrique du site),
// portail Free pour les visuels officiels, ou fichiers locaux de public/.
const imageUrl = (image) => (/^https?:\/\//.test(image) ? image : `/Let-s-Play/${image}`);
for (const [key, story] of Object.entries(dailyStories)) {
  assert.equal(story.date, editionDate);
  assert.equal(story.image, story.thumbnail);
  if (/^https?:\/\//.test(story.image)) {
    assert.ok([youtubeThumbHost, 'portail.free.fr'].includes(new URL(story.image).hostname));
  } else {
    assert.ok(fs.statSync(path.join(root, 'public', story.image)).size > 10000);
  }
  assert.ok(story.source && story.credit && story.imageAlt && story.dek);
  const sourceUrl = new URL(story.sourceUrl);
  assert.equal(sourceUrl.protocol, 'https:', `${key} : source officielle en https`);
  assert.ok(sourceUrl.hostname.includes('.'), `${key} : hébergeur de la source`);
  const entry = getArticleTrailerEntry(key);
  assert.ok(entry, `${key} : entrée du lecteur (vidéo ou mention)`);
  const entryItems = entry.items || [];
  if (!entryItems.length && key.startsWith('tech/')) {
    // Une actu tech sans vidéo officielle le dit : mention explicite, jamais
    // d'identifiant inventé. Une actu tech qui a sa vidéo vérifiée suit le
    // chemin commun (identifiant, chaîne et miniature contrôlés plus bas).
    assert.ok(entry.pending, 'absence de vidéo officielle explicitée');
  } else if (!entryItems.length) {
    // Une actu gaming sans vidéo officielle (Minecraft, 8 décembre) le dit :
    // mention explicite, jamais d'identifiant inventé.
    assert.ok(entry.pending && entry.pending.length > 40, `${key} : absence de vidéo explicitée`);
    assert.ok(!/^https?:\/\//.test(story.image), `${key} : visuel local sans vidéo`);
  } else {
    const { id: expectedId, channel: expectedChannel } = EXPECTED_VIDEOS[key];
    assert.equal(entryItems[0].id, expectedId, `${key} : vidéo officielle`);
    assert.equal(entryItems[0].channel, expectedChannel, `${key} : chaîne officielle`);
    assert.equal(entryItems[0].verified, editionDate);
    // La miniature YouTube n'est exigée que si l'article l'a choisie comme
    // visuel : une actu qui illustre son sujet avec un visuel officiel local
    // garde ce visuel, et son repli reste alors le SVG de la charte.
    if (/^https?:\/\//.test(story.image)) {
      assert.ok(story.image.includes(`/vi/${expectedId}/`), `${key} : miniature de la vidéo`);
      assert.ok(story.fallbackImage.endsWith('/hqdefault.jpg'), `${key} : repli de miniature`);
    } else {
      assert.ok(story.fallbackImage.endsWith('.svg'), `${key} : repli SVG`);
    }
    assert.ok(!entry.pending);
  }
  assert.equal(dailySeoEntries[`/news/${key}`].published, editionIsoDate);
  assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`));
}
// Les éditions des 16 et 17.10.2026 suivent les mêmes règles de structure :
// image = miniature, visuel référencé ou local vérifié, entrée de lecteur pour
// chaque article (vidéo officielle ou mention d'absence), route au sitemap.
for (const edition of newEditions.slice(0, 2)) {
  const { date, iso, stories } = edition;
  const listing = date === editionDate20261016 ? dailyNewsListing20261016 : dailyNewsListing20261017;
  const seoEntries = date === editionDate20261016 ? dailySeoEntries20261016 : dailySeoEntries20261017;
  assert.equal(listing.length, 4, `${date} : quatre cartes`);
  for (const [key, story] of Object.entries(stories)) {
    assert.equal(story.date, date);
    assert.equal(story.image, story.thumbnail);
    if (/^https?:\/\//.test(story.image)) {
      assert.ok([youtubeThumbHost, 'portail.free.fr'].includes(new URL(story.image).hostname), `${key} : hébergeur d’image officiel`);
    } else {
      assert.ok(fs.statSync(path.join(root, 'public', story.image)).size > 10000, `${key} : fichier local de public/`);
    }
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key} : source, crédit et légende`);
    const sourceUrl = new URL(story.sourceUrl);
    assert.equal(sourceUrl.protocol, 'https:', `${key} : source officielle en https`);
    const entry = getArticleTrailerEntry(key);
    const items = (entry && entry.items) || [];
    if (items.length) {
      assert.ok(items[0].id && items[0].channel, `${key} : vidéo officielle identifiée`);
      assert.ok(items[0].verified, `${key} : contrôle de la vidéo tracé`);
      if (!/^https?:\/\//.test(story.image)) assert.ok(story.image.includes(`/vi/${items[0].id}/`), `${key} : miniature de la vidéo officielle`);
    } else {
      assert.ok(entry && entry.pending && entry.pending.length > 40, `${key} : mention d’absence explicite`);
    }
    assert.equal(seoEntries[`/news/${key}`].published, iso);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key} : route au sitemap`);
  }
}
// Les éditions antérieures (11, 14 et 15.10.2026) gardent leurs contrôles de
// structure : image = miniature, visuel référencé ou local, source en https.
for (const [date, stories, iso, seoEntries] of [
  [editionDate20261011, dailyStories20261011, editionIsoDate20261011, dailySeoEntries20261011],
  [editionDate20261014, dailyStories20261014, editionIsoDate20261014, dailySeoEntries20261014],
  [editionDate20261015, dailyStories20261015, editionIsoDate20261015, dailySeoEntries20261015],
]) {
  for (const [key, story] of Object.entries(stories)) {
    assert.equal(story.date, date);
    assert.equal(story.image, story.thumbnail);
    if (/^https?:\/\//.test(story.image)) {
      assert.ok([youtubeThumbHost, 'portail.free.fr'].includes(new URL(story.image).hostname), `${key} : hébergeur d’image officiel`);
    } else {
      assert.ok(fs.statSync(path.join(root, 'public', story.image)).size > 10000, `${key} : fichier local de public/`);
    }
    assert.ok(story.source && story.credit && story.imageAlt && story.dek);
    assert.equal(new URL(story.sourceUrl).protocol, 'https:');
    const entry = getArticleTrailerEntry(key);
    const items = (entry && entry.items) || [];
    if (items.length) {
      assert.ok(story.image.includes(`/vi/${items[0].id}/`) || !/^https?:\/\//.test(story.image), `${key} : miniature de la vidéo officielle`);
    }
    assert.equal(seoEntries[`/news/${key}`].published, iso, `${key} : date de publication au SEO`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key} : route au sitemap`);
  }
}
assert.ok(read('src/components/SEO.jsx').includes('...dailyEditionSeo'));
for (const key of keys) {
  if (!key.includes('/')) assert.ok(read('src/main.jsx').includes(`path="/news/${key}"`), `${key} : route gaming explicite`);
}
assert.ok(read('src/main.jsx').includes('path="/news/gta-6-trailer-de-lancement"'));
assert.ok(read('src/main.jsx').includes('path="/news/sonic-racing-crossworlds-annee-2"'));
assert.ok(read('src/main.jsx').includes('path="/news/tekken-8-roger-jr-ace-combat-8-million"'));
assert.ok(read('src/main.jsx').includes('path="/news/ghost-tsushima-legends-anime-2028"'));
assert.ok(read('src/main.jsx').includes('slugPrefix="cinema/"'));
assert.ok(read('src/main.jsx').includes('slugPrefix="tech/"'));

execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', [
  'vite', 'build', '--ssr', 'scripts/daily-news-smoke.jsx',
  '--outDir', path.relative(root, outDir), '--emptyOutDir', '--logLevel', 'error',
], { cwd: root, stdio: 'inherit' });

const { React, ArticleTrailer, LanguageProvider, renderPages, searchContent, searchIndex, NewsArchiveFlow } = await import(path.join(outDir, 'daily-news-smoke.js'));
const pages = new Map(renderPages().map(({ route, html }) => [route, new JSDOM(html).window.document]));

const hub = pages.get('/news').querySelector('#actus-du-jour');
const cards = [...hub.querySelectorAll('.news-carousel-card')];
const todayListing = currentEditionListing;
const featured = hub.querySelector('.latest-news-feature-link');
const featuredStory = todayListing[0];
const remainingListing = todayListing.filter((story) => story.to !== featuredStory.to).slice(0, 3);
// La première actu ouvre le hub en horizontal, suivie d'au plus trois cartes.
// Toute l'édition reste accessible dans l'archive.
assert.ok(featured, 'la dernière actu ouvre le hub en bandeau');
assert.equal(featured.getAttribute('href'), featuredStory.to);
assert.equal(featured.querySelector('h2').textContent, featuredStory.title);
assert.equal(featured.querySelector('img').getAttribute('src'), imageUrl(featuredStory.image));
assert.equal(featured.querySelector('img').getAttribute('alt'), featuredStory.alt);
assert.equal(featured.querySelector('time').getAttribute('datetime'), currentEditionIsoDate);
assert.equal(cards.length + 1, Math.min(4, todayListing.length), 'une actu en bandeau et au plus trois cartes');
assert.match(read('src/news-carousel.css'), /\.news-hub-section\s+\.news-hub-headlines\s+\.news-carousel\.is-grid\{[^}]*grid-template-columns:repeat\(3,minmax\(0,1fr\)\)/, 'la grille des actus du jour garde 3 colonnes');
const archiveLink = hub.querySelector('.news-headlines-head .news-headlines-all');
assert.ok(archiveLink, 'bouton dans l’en-tête des actualités du jour');
assert.equal(archiveLink.textContent.replace('↗', '').trim(), 'Voir tous les articles');
assert.equal(archiveLink.getAttribute('href'), '/news/articles');
assert.ok(read('src/main.jsx').includes('path="/news/articles" element={<AllNews />}'));
assert.ok(read('src/components/SEO.jsx').includes("'/news/articles':"));
assert.ok(read('public/sitemap.xml').includes('/news/articles</loc>'));
const archive = pages.get('/news/articles');
const archiveCards = [...archive.querySelectorAll('.news-carousel-card')];
const expectedRoutes = [...new Set(searchIndex.filter((item) => item.type === 'news').map((item) => item.route))];
assert.deepEqual(archiveCards.map((card) => card.getAttribute('href')), expectedRoutes, 'toutes les actus, sans doublons ni tests/dossiers');
assert.ok(archive.querySelector('.news-carousel.is-grid'), 'même grille que les autres pages Actus');
assert.equal(archive.querySelectorAll('.news-grid-cell').length, expectedRoutes.length);
assert.equal(archive.querySelectorAll('.search-result-card').length, 0, 'aucune carte de recherche dans l’archive');
for (const card of archiveCards) {
  for (const selector of ['.news-carousel-image img', '.news-feature-badge', '.news-feature-arrow', '.news-sentiment', '.news-carousel-copy', '.news-kicker', 'h2', 'p', '.read-link']) {
    assert.ok(card.querySelector(selector), `${card.getAttribute('href')} : ${selector}`);
  }
  assert.equal(card.querySelector('img').getAttribute('loading'), 'lazy');
  assert.doesNotMatch(card.querySelector('img').getAttribute('src'), /\/Let-s-Play\/\/\/Let-s-Play\//, 'pas de double préfixe de miniature');
}
for (const [index, story] of todayListing.entries()) {
  const archiveCard = archive.querySelector(`.news-carousel-card[href="${story.to}"]`);
  assert.ok(archiveCard, `${story.to} : présente dans l’archive`);
  // Même carte que dans le hub — l’archive en affiche davantage (toutes les
  // actus), donc on compare au contenu des champs, pas au HTML brut.
  const hubCard = cards.find((card) => card.getAttribute('href') === story.to);
  if (hubCard) {
    assert.equal(archiveCard.querySelector('h2').textContent, hubCard.querySelector('h2').textContent, `${story.to} : même titre`);
    assert.equal(archiveCard.querySelector('img').getAttribute('src'), hubCard.querySelector('img').getAttribute('src'), `${story.to} : même miniature`);
    assert.equal(archiveCard.querySelector('.news-kicker').textContent, hubCard.querySelector('.news-kicker').textContent, `${story.to} : même source`);
  }
}
assert.ok(expectedRoutes.some((route) => route.startsWith('/news/cinema/')));
assert.ok(expectedRoutes.some((route) => route.startsWith('/news/tech/')));
// Le retour au hub a quitté l'en-tête de l'archive (le fil d'Ariane du site et
// le menu Actus le portent déjà) : on vérifie simplement qu'aucun lien mort
// n'est généré sur la grille.
assert.equal(archive.querySelectorAll('.arrow-link[href=""]').length, 0);
assert.ok(hub.querySelector('.section-label').textContent.includes(currentEditionDate));
assert.deepEqual(cards.map((card) => card.getAttribute('href')), remainingListing.map((story) => story.to));
for (const [index, card] of cards.entries()) {
  const story = remainingListing[index];
  assert.equal(card.querySelector('img').getAttribute('src'), imageUrl(story.image));
  assert.equal(card.querySelector('img').getAttribute('alt'), story.alt);
  assertTrailerFlag(card, story.to);
}

// Le pied de page ne cite que les sources OFFICIELLES (`src/lib/articleSources.js`) :
// une source de presse reste dans les métadonnées de recherche, sans lien. Le
// contrôle interroge la MÊME fonction que le rendu — pas une copie de la règle,
// qui pourrait diverger (c'est exactement ce qui a fait rougir ce test).
function assertLink(doc, story, key) {
  const expected = articleFooterSource(story);
  const link = doc.querySelector('.article-source a');
  if (expected) {
    assert.ok(link, `${key} : source officielle cliquable`);
    assert.equal(link.getAttribute('href'), expected.href, `${key} : lien vers la source officielle`);
  } else {
    assert.equal(doc.querySelector(`a[href="${story.sourceUrl}"]`), null, `${key} : source non officielle jamais liée`);
  }
}

for (const [key, story] of Object.entries(dailyStories)) {
  const doc = pages.get(`/news/${key}`);
  assert.equal(doc.querySelector('h1').textContent, `${story.title}${story.accent}`, `${key} : vrai article, pas une 404`);
  assert.equal(doc.querySelector('.article-byline').children[1].textContent, story.readTime || '4 MIN DE LECTURE', `${key} : temps de lecture`);
  assert.equal(doc.querySelector('.article-cover img').getAttribute('src'), imageUrl(story.thumbnail));
  const entry = getArticleTrailerEntry(key);
  if (entry.pending) {
    // Une actu sans vidéo officielle n'affiche aucun bloc vidéo ni mention
    // d'absence (choix éditorial du 24.12.2026).
    assert.equal(doc.querySelectorAll('.article-trailer').length, 0, `${key} : aucun bloc vidéo sans vidéo`);
    assert.equal(doc.querySelector('.article-trailer-pending'), null, `${key} : aucune mention d’absence affichée`);
  } else {
    const first = entry.items[0];
    const players = doc.querySelectorAll('.article-trailer iframe');
    assert.equal(players.length, 1, `${key} : un seul lecteur`);
    assert.equal(players[0].getAttribute('src'), youTubeEmbedUrl(first.id));
    assert.ok(doc.querySelector(`a[href="${trailerWatchUrl(first.id)}"]`));
  }
  assertLink(doc, story, key);
  assert.ok(searchContent(story.cover.split(' · ')[0]).some((result) => result.route === `/news/${key}`), `${key} : recherche`);
}
const zeldaDoc = pages.get('/news/zelda-ocarina-of-time-switch-2-affichages-hud');
assert.equal(getArticleTrailerEntry('zelda-ocarina-of-time-switch-2-affichages-hud').items.length, 1, 'Ocarina of Time : seule la présentation officielle est intégrée');
assert.equal(zeldaDoc.querySelectorAll('.article-gallery-item').length, 3, 'Ocarina of Time : trois photogrammes de la présentation');
const ramayanaDoc = pages.get('/news/cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce');
assert.equal(getArticleTrailerEntry('cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce').items.length, 3, 'Ramayana : nouvelle bande-annonce et deux vidéos de contexte');
assert.equal(ramayanaDoc.querySelectorAll('.article-gallery-item').length, 3, 'Ramayana : trois photogrammes de la nouvelle bande-annonce');

// Les hubs cinéma et tech ouvrent sur les actus de l’édition actuelle quand
// elle en compte ; l’édition du 03.12.2026 n’a qu’un volet cinéma, et le hub
// tech garde alors la dernière édition qui en publie une (celle du 02.12.2026).
for (const category of currentEditionListing.some((item) => item.to.startsWith('/news/tech/')) ? ['cinema', 'tech'] : ['cinema']) {
  const story = currentEditionListing.find((item) => item.to.startsWith(`/news/${category}/`));
  const doc = pages.get(`/news/${category}`);
  const featured = doc.querySelector('.news-featured-story');
  assert.equal(featured.querySelector('.daily-news-copy').getAttribute('href'), story.to);
  assert.equal(featured.querySelector('img').getAttribute('src'), imageUrl(story.image));
  assert.ok(featured.querySelector('.news-kicker').textContent.includes(currentEditionDate));
  assertTrailerFlag(featured, story.to);
  assert.ok(doc.querySelector('.section-label').textContent.includes(currentEditionDate));
}
// Le hub esports (créé le 24.12.2026) existe, porte la date de l'édition
// actuelle et ne liste que des actus esport : la finale du PGC 2026 y figure.
{
  const doc = pages.get('/news/esports');
  assert.ok(doc, 'hub esports rendu');
  assert.ok(doc.querySelector('.section-label').textContent.includes(currentEditionDate));
  const links = [...doc.querySelectorAll('a[href^="/news/"]')].map((a) => a.getAttribute('href'))
    .filter((href) => href !== '/news' && href !== '/news/esports');
  // Le hub n'affiche que ses 12 actus les plus récentes avant « tout voir » :
  // depuis l'édition du 01.01.2027, la finale du PGC 2026 (13.12.2026) passe
  // derrière ce bouton. On vérifie donc que l'actu esport de l'édition
  // précédente reste visible, et que la finale du PGC reste classée esport.
  const previousEsportsKey = Object.keys(previousEditionStories).find((key) => key.startsWith('esports/'));
  if (previousEsportsKey) assert.ok(links.includes(`/news/${previousEsportsKey}`), 'hub esports : actu esport de l’édition précédente');
  assert.ok(isEsportsRoute('/news/pgc-2026-finale-istanbul-13-decembre'), 'hub esports : finale du PGC 2026 classée esport');
  for (const href of links) assert.ok(isEsportsRoute(href), `hub esports : ${href} est une actu esport`);
  const esportsStory = currentEditionListing.find((item) => item.to.startsWith('/news/esports/'));
  if (esportsStory) assert.equal(doc.querySelector('.news-featured-story .daily-news-copy').getAttribute('href'), esportsStory.to);
  assert.ok(pages.get('/news').querySelector('a[href="/news/esports"]'), 'hub /news : carte esports');
}
for (const { stories, date, isoDate, seo } of [
  ...[archive20261110, archive20261111, archive20261112, archive20261113, archive20261114, archive20261115].map(edition => ({ stories: edition.dailyStories, date: edition.editionDate, isoDate: edition.editionIsoDate, seo: edition.dailySeoEntries })),
  { stories: catchup09, date: date09, isoDate: iso09, seo: seo09 },
  { stories: currentEditionStories, date: currentEditionDate, isoDate: currentEditionIsoDate, seo: currentEditionSeoEntries },
  { stories: previousEditionStories, date: previousEditionDate, isoDate: previousEditionIsoDate, seo: previousEditionSeoEntries },
]) {
  for (const [key, story] of Object.entries(stories)) {
    const route = `/news/${key}`;
    const doc = pages.get(route);
    assert.equal(doc.querySelector('h1').textContent, `${story.title}${story.accent}`, `${key} : article d’édition rendu`);
    assert.equal(doc.querySelector('.article-cover img').getAttribute('src'), imageUrl(story.thumbnail));
    assertLink(doc, story, key);
    assert.ok(archive.querySelector(`.news-carousel-card[href="${route}"]`));
    assert.ok(searchContent(story.cover.split(' · ')[0]).some((result) => result.route === route));
    assert.equal(read('public/sitemap.xml').includes(`${route}</loc>`), true);
    assert.equal(seo[route].published, isoDate);
    assert.equal(story.date, date);
  }
}

for (const [key, story] of Object.entries(cultureTechStories20261029)) {
  const route = `/news/${key}`;
  const doc = pages.get(route);
  assert.equal(doc.querySelector('h1').textContent, `${story.title}${story.accent}`);
  assert.equal(doc.querySelector('.article-cover img').getAttribute('src'), story.thumbnail);
  assertLink(doc, story, key);
  const entry = getArticleTrailerEntry(key);
  assert.ok(entry?.items?.length);
  assert.equal(doc.querySelector('.article-trailer iframe').getAttribute('src'), youTubeEmbedUrl(entry.items[0].id));
  assert.ok(doc.querySelector(`a[href="${trailerWatchUrl(entry.items[0].id)}"]`));
  assert.ok(archive.querySelector(`.news-carousel-card[href="${route}"]`));
  assert.ok(searchContent(story.cover.split(' · ')[0]).some((result) => result.route === route));
  assert.equal(cultureTechSeo20261029[route].published, '2026-10-29');
  assert.ok(read('public/sitemap.xml').includes(`${route}</loc>`));
  assert.equal(story.date, gamingDate20261029);
}

// Les autres actus gaming de l'édition restent publiées dans le hub : la une
// (`news-featured-story`) d'abord, puis la grille — qui s'arrête aux 12 cartes
// les plus récentes tant que « Voir toutes les actus » n'est pas déplié. Une
// actu plus ancienne est donc dans l'archive, pas forcément dans la grille :
// les deux emplacements sont vérifiés selon ce que le hub affiche vraiment.
const gamingHub = pages.get('/news/gaming');
for (const key of keys.filter((candidate) => universeOf(candidate) === 'gaming').slice(1)) {
  const route = `/news/${key}`;
  const card = gamingHub.querySelector(`.news-carousel-card[href="${route}"]`);
  assert.ok(
    card || archive.querySelector(`.news-carousel-card[href="${route}"]`),
    `${key} : actu publiée, dans la grille du hub gaming ou dans l’archive`,
  );
  if (!card) continue;
  assert.equal(card.querySelector('h2').textContent, `${dailyStories[key].title} ${dailyStories[key].accent}`);
  assertTrailerFlag(card, route);
}
// La sélection gaming du 29 est accessible dans le hub, l'accueil et l'archive.
const newKeys = Object.keys(gamingStories20261029);
assert.equal(newKeys.length, 4);
const currentGamingStory = Object.entries(currentEditionStories).find(([key]) => !key.startsWith('cinema/') && !key.startsWith('tech/') && !key.startsWith('esports/'));
assert.ok(currentGamingStory, 'une actu gaming figure dans l’édition actuelle');
assert.equal(gamingHub.querySelector('.news-featured-story .daily-news-copy').getAttribute('href'), `/news/${currentGamingStory[0]}`);
for (const [key, story] of Object.entries(gamingStories20261029)) {
  const route = `/news/${key}`;
  const doc = pages.get(route);
  assert.equal(doc.querySelector('h1').textContent, `${story.title}${story.accent}`);
  assertLink(doc, story, key);
  assert.ok(archive.querySelector(`.news-carousel-card[href="${route}"]`));
  assert.ok(searchContent(story.cover.split(' · ')[0]).some((result) => result.route === route));
  assert.equal(gamingSeo20261029[route].published, '2026-10-29');
  assert.ok(read('public/sitemap.xml').includes(`${route}</loc>`));
  assert.match(story.thumbnail, /^https:\/\//, `${key} : visuel officiel distant`);
  assert.equal(story.image, story.thumbnail);
  assert.ok(story.imageCredit.includes('OFFICIEL'));
  if (story.fallbackImage && !/^https?:\/\//.test(story.fallbackImage)) assert.ok(fs.existsSync(path.join(root, 'public', story.fallbackImage)));
  assert.equal(doc.querySelector('.article-cover img').getAttribute('src'), story.thumbnail);
  const entry = getArticleTrailerEntry(key);
  assert.ok(entry?.items?.length, `${key} : vidéo officielle déclarée`);
  const player = doc.querySelector('.article-trailer iframe');
  assert.ok(player, `${key} : lecteur vidéo intégré`);
  assert.equal(player.getAttribute('src'), youTubeEmbedUrl(entry.items[0].id));
  assert.ok(doc.querySelector(`a[href="${trailerWatchUrl(entry.items[0].id)}"]`));
  assertTrailerFlag(archive.querySelector(`.news-carousel-card[href="${route}"]`), route);
  assert.equal(story.date, gamingDate20261029);
}
const home = pages.get('/').querySelector('.home-news-card');
const featuredTodayStory = currentEditionStories[Object.keys(currentEditionStories)[0]];
assert.ok(featuredTodayStory, 'une actualité ouvre l’édition actuelle');
assert.equal(home.querySelector('.daily-news-copy').getAttribute('href'), `/news/${Object.keys(currentEditionStories)[0]}`);
assert.equal(home.querySelector('img').getAttribute('src'), imageUrl(featuredTodayStory.poster || featuredTodayStory.thumbnail));
assert.ok(home.querySelector('.news-kicker').textContent.includes(currentEditionDate));

// EN et AR conservent la date et les mêmes trois cartes au maximum.
for (const lang of ['en', 'ar']) {
  const html = renderPages(lang).find((page) => page.route === '/news').html;
  const doc = new JSDOM(html).window.document;
  const localizedCards = [...doc.querySelectorAll('#actus-du-jour .news-carousel-card')];
  assert.deepEqual(localizedCards.map((card) => card.getAttribute('href')), remainingListing.map((story) => story.to));
  assert.equal(doc.querySelector('#actus-du-jour .latest-news-feature-link').getAttribute('href'), featuredStory.to);
  assert.ok(doc.querySelector('#actus-du-jour .section-label').textContent.includes(currentEditionDate));
  const button = doc.querySelector('#actus-du-jour .news-headlines-all');
  assert.equal(button.getAttribute('href'), '/news/articles');
  assert.ok(button.textContent.includes(lang === 'en' ? 'View all articles' : 'عرض كل المقالات'));
}

// Le sélecteur bascule vraiment d'une vidéo officielle à l'autre.
const dom = new JSDOM('<!doctype html><html><body><div id="video"></div></body></html>', { url: 'https://letsplay.test/Let-s-Play/' });
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { createRoot } = await import('react-dom/client');
// `ArticleTrailer` lit le dictionnaire (libellés traduits) : on le monte sous
// un fournisseur de langue, comme dans la page article.
const withLang = (props) => React.createElement(LanguageProvider, { lang: 'fr' }, React.createElement(ArticleTrailer, props));
const { act } = React;
const renderer = createRoot(document.querySelector('#video'));
const ramayana = getArticleTrailerEntry('cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce');
await act(async () => renderer.render(withLang(ramayana)));
assert.equal(document.querySelector('iframe').getAttribute('src'), youTubeEmbedUrl(ramayana.items[0].id));
const choices = document.querySelectorAll('.article-trailer-choice');
assert.equal(choices.length, 3);
await act(async () => choices[1].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));
assert.equal(document.querySelectorAll('iframe').length, 1);
assert.equal(document.querySelector('iframe').getAttribute('src'), youTubeEmbedUrl(ramayana.items[1].id));
assert.equal(choices[1].getAttribute('aria-pressed'), 'true');
assert.equal(choices[0].getAttribute('aria-pressed'), 'false');
assert.ok(document.querySelector('.article-trailer-note').textContent.includes('Première bande-annonce'));
await act(async () => renderer.unmount());

// Le sélecteur de l’anime historique bascule lui aussi (deux teasers : version
// anglaise et japonaise du même teaser officiel).
const legendsRoot = createRoot(document.querySelector('#video'));
const legends = getArticleTrailerEntry('ghost-tsushima-legends-anime-2028');
await act(async () => legendsRoot.render(withLang(legends)));
assert.equal(document.querySelector('iframe').getAttribute('src'), youTubeEmbedUrl(legends.items[0].id));
const legendsChoices = document.querySelectorAll('.article-trailer-choice');
assert.equal(legendsChoices.length, 2);
await act(async () => legendsChoices[1].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true })));
assert.equal(document.querySelectorAll('iframe').length, 1);
assert.equal(document.querySelector('iframe').getAttribute('src'), youTubeEmbedUrl(legends.items[1].id));
assert.equal(legendsChoices[1].getAttribute('aria-pressed'), 'true');
assert.equal(legendsChoices[0].getAttribute('aria-pressed'), 'false');
assert.ok(document.querySelector('.article-trailer-note').textContent.includes('version japonaise'));
await act(async () => legendsRoot.unmount());

// Une actu sans vidéo officielle ne rend rien, pas même la mention d'absence.
const anthropic = getArticleTrailerEntry('tech/anthropic-claude-faux-indice-philadelphie');
const anthropicRoot = createRoot(document.querySelector('#video'));
await act(async () => anthropicRoot.render(withLang(anthropic)));
assert.equal(document.querySelectorAll('iframe').length, 0);
assert.equal(document.querySelector('.article-trailer'), null);
await act(async () => anthropicRoot.unmount());

console.log(`Édition du ${currentEditionDate} et archives quotidiennes : OK — articles, hubs, accueil, sitemap, archives, recherche, SEO et lecteurs.`);

// Current-edition EN/AR must actually load through Vite's globs and render,
// not just exist on disk or report a listing-only `translated` flag.
const localizedSmoke = await import(path.join(outDir, 'daily-news-smoke.js'));
for (const lang of ['en', 'ar']) {
  assert.equal(await localizedSmoke.loadArticleListings(lang), true);
  const fieldsByKey = {};
  const originalByKey = { ...previousEditionStories, ...currentEditionStories };
  for (const key of Object.keys(originalByKey)) {
    const fields = await localizedSmoke.loadArticleBody(`/news/${key}`, lang);
    fieldsByKey[key] = fields || null;
    if (fields) {
      assert.ok(fields.p1 && fields.p4, `${lang}/${key}: full translated body loaded`);
      assert.ok(localizedSmoke.getTrailerTranslation(key, lang), `${lang}/${key}: translated media loaded`);
    }
  }
  const rendered = new Map(renderPages(lang).map(({route, html}) => [route, new JSDOM(html).window.document]));
  const expectedFeature = localizedSmoke.localizeListing(featuredStory, lang);
  const translatedFeature = rendered.get('/news').querySelector('.latest-news-feature');
  assert.equal(translatedFeature.querySelector('h2').textContent, expectedFeature.title);
  assert.equal(translatedFeature.querySelector('img').getAttribute('alt'), expectedFeature.alt);
  assert.ok(translatedFeature.querySelector('p').textContent.includes(expectedFeature.excerpt));
  for (const [key, translation] of Object.entries(fieldsByKey)) {
    const doc = rendered.get(`/news/${key}`);
    assert.ok(doc, `${lang}/${key}: route rendered`);
    if (translation) {
      assert.ok(doc.querySelector('.article-body').textContent.includes(translation.p1), `${lang}/${key}: translated paragraph rendered`);
      assert.ok(doc.querySelector('.article-dek').textContent.includes(translation.dek), `${lang}/${key}: translated header rendered`);
    } else {
      // Sans traduction éditoriale, l'application doit annoncer franchement
      // que le contenu reste en français (et ne jamais faire croire au contraire).
      assert.ok(
        doc.querySelector('.article-lang--french') || doc.querySelector('.article-lang--pending'),
        `${lang}/${key}: French fallback or its brief loading state is disclosed`,
      );
      const original = originalByKey[key];
      const listing = localizedSmoke.localizeListing({
        to: `/news/${key}`,
        title: `${original.title} ${original.accent}`,
        excerpt: original.dek,
        alt: original.imageAlt,
        badge: original.category,
      }, lang);
      assert.ok(doc.querySelector('.article-dek').textContent.includes(listing.excerpt), `${lang}/${key}: localized list metadata remains visible`);
      assert.ok(doc.querySelector('.article-body').textContent.includes(original.p1), `${lang}/${key}: untranslated French body remains intact`);
    }
  }
}
console.log('Édition actuelle : corps EN/AR chargés quand disponibles, sinon repli français signalé explicitement.');
