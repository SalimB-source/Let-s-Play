import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec30 from '../src/news/daily/2026-12-30.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];
const KEYS = [
  'iron-man-trailer-direct-20-janvier-30-decembre',
  'esports/kpl-spring-2027-30-decembre',
  'cinema/lodyssee-trailer-retour-imax-28-decembre',
  'tech/lg-gram-pro-ces-2027-29-decembre',
];
// Vidéos officielles contrôlées par oEmbed le 30.12.2026 : la chaîne et
// l'identifiant du registre doivent correspondre à la page du jour.
const VERIFIED_VIDEOS = {
  'iron-man-trailer-direct-20-janvier-30-decembre': { id: 'qb2ngsLuFd8', channel: 'Marvel Entertainment' },
  'cinema/lodyssee-trailer-retour-imax-28-decembre': { id: 'f_bKjZeJBBI', channel: 'Universal Pictures' },
};

test('édition du 30 décembre : quatre actus sourcées, illustrées et indexées', () => {
  assert.equal(dec30.editionDate, '30.12.2026');
  assert.equal(dec30.editionIsoDate, '2026-12-30');
  // Une actu gaming, une esports, une cinéma, une tech.
  assert.deepEqual(Object.keys(dec30.dailyStories), KEYS);
  assert.equal(dec30.dailyNewsListing.length, 4);
  assert.equal(dec30.gamingNews.length, 1);
  assert.equal(KEYS.filter((key) => key.startsWith('esports/')).length, 1);
  assert.equal(dec30.dailySeoEntries['/news/esports/kpl-spring-2027-30-decembre'].section, 'Actualités esports');
  assert.equal(KEYS.filter((key) => key.startsWith('cinema/')).length, 1);
  assert.equal(KEYS.filter((key) => key.startsWith('tech/')).length, 1);
  const imageHosts = new Set(['i.ytimg.com', 'liquipedia.net', 'mmx.prnewswire.com']);
  for (const [key, story] of Object.entries(dec30.dailyStories)) {
    assert.equal(story.date, dec30.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-12-\d{2}$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec30.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec30.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`<loc>https://www.letsplay-dz.com/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Vidéos officielles vérifiées pour le gaming et le cinéma ; notes
  // internes explicites (aucun identifiant non vérifié) pour l'esport et
  // la tech, sans vidéo de chaîne officielle contrôlable ce jour.
  for (const key of KEYS) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry, `${key}: media entry`);
    const expected = VERIFIED_VIDEOS[key];
    if (expected) {
      assert.equal(entry.items?.length, 1, `${key}: one verified video`);
      assert.equal(entry.items[0].id, expected.id, `${key}: verified video id`);
      assert.equal(entry.items[0].channel, expected.channel, `${key}: official channel`);
      assert.ok(entry.items[0].verified, `${key}: verification date`);
      assert.equal(`https://i.ytimg.com/vi/${expected.id}/maxresdefault.jpg`,
        dec30.dailyStories[key].thumbnail, `${key}: thumbnail from official video`);
    } else {
      assert.ok(entry.pending && entry.pending.length > 40, `${key}: absence de vidéo explicitée`);
      assert.equal(entry.items, undefined, `${key}: pas de vidéo non vérifiée`);
    }
  }
});

test('édition du 30 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx', 'src/pages/EsportsNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-30'"), `${file}: Dec 30 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/iron-man-trailer-direct-20-janvier-30-decembre"'));
  assert.ok(read('src/main.jsx').includes('path="/news/esports/:slug"'), 'route esports générique');
  assert.ok(!read('public/sitemap.xml').includes('github.io'), 'sitemap : adresse officielle uniquement');
});

test('édition du 30 décembre : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(dec30.dailyStories)) {
      const { default: fields } = await import(`../src/news/localized/${lang}/${key}.js`);
      for (const field of LOCALIZED_FIELDS.filter((k) => typeof story[k] === 'string' && story[k].trim())) {
        assert.ok(typeof fields[field] === 'string' && fields[field].trim(), `${lang}/${key}: ${field}`);
      }
      assert.notEqual(fields.p1, story.p1, `${lang}/${key}: corps non repris du français`);
      for (const field of ['title', 'accent', 'dek', 'imageAlt', 'category', 'readTime']) {
        assert.equal(listings[`/news/${key}`]?.[field], fields[field], `${lang}/${key}: listing à jour (${field})`);
      }
      const { default: media } = await import(`../src/news/localized/${lang}/media/${key}.js`);
      const mediaEntry = media[key];
      assert.ok(mediaEntry?.credit, `${lang}/${key}: crédit média`);
      assert.ok(
        (mediaEntry.pending && mediaEntry.pending.length > 40) ||
        (mediaEntry.items?.length >= 1 && mediaEntry.items[0].note),
        `${lang}/${key}: bloc média (vidéo vérifiée ou note d’absence)`);
    }
  }
});
