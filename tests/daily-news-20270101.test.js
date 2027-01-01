import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as jan1 from '../src/news/daily/2027-01-01.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];
const KEYS = [
  'ps-plus-janvier-2027-ghost-of-yotei-legends-30-decembre',
  'esports/pain-n1ssim-capitaine-cs2-30-decembre',
  'cinema/ahsoka-saison-2-bande-annonce-finale-31-decembre',
  'tech/lg-onspire-ces-2027-31-decembre',
];
// Aucune vidéo contrôlée par oEmbed pour cette édition : chaque entrée média
// garde une note interne, sans identifiant non vérifié.
const VERIFIED_VIDEOS = {};

test('édition du 1er janvier : quatre actus sourcées, illustrées et indexées', () => {
  assert.equal(jan1.editionDate, '01.01.2027');
  assert.equal(jan1.editionIsoDate, '2027-01-01');
  // Une actu gaming, une esports, une cinéma, une tech.
  assert.deepEqual(Object.keys(jan1.dailyStories), KEYS);
  assert.equal(jan1.dailyNewsListing.length, 4);
  assert.equal(jan1.gamingNews.length, 1);
  assert.equal(KEYS.filter((key) => key.startsWith('esports/')).length, 1);
  assert.equal(jan1.dailySeoEntries['/news/esports/pain-n1ssim-capitaine-cs2-30-decembre'].section, 'Actualités esports');
  assert.equal(KEYS.filter((key) => key.startsWith('cinema/')).length, 1);
  assert.equal(KEYS.filter((key) => key.startsWith('tech/')).length, 1);
  const imageHosts = new Set(['blog.playstation.com', 'www.pain.gg', 'lumiere-a.akamaihd.net', 'mmx.prnewswire.com']);
  for (const [key, story] of Object.entries(jan1.dailyStories)) {
    assert.equal(story.date, jan1.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^(2026-12|2027-01)-\d{2}$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, jan1.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(jan1.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`<loc>https://www.letsplay-dz.com/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Notes internes explicites (aucun identifiant non vérifié) pour les quatre
  // actus : aucune vidéo contrôlable par oEmbed ce jour.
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
        jan1.dailyStories[key].thumbnail, `${key}: thumbnail from official video`);
    } else {
      assert.ok(entry.pending && entry.pending.length > 40, `${key}: absence de vidéo explicitée`);
      assert.equal(entry.items, undefined, `${key}: pas de vidéo non vérifiée`);
    }
  }
});

test('édition du 1er janvier : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx', 'src/pages/EsportsNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2027-01-01'"), `${file}: Jan 1 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/ps-plus-janvier-2027-ghost-of-yotei-legends-30-decembre"'));
  assert.ok(read('src/main.jsx').includes('path="/news/esports/:slug"'), 'route esports générique');
  assert.ok(!read('public/sitemap.xml').includes('github.io'), 'sitemap : adresse officielle uniquement');
});

test('édition du 1er janvier : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(jan1.dailyStories)) {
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
