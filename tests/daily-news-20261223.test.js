import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec23 from '../src/news/daily/2026-12-23.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];
const KEYS = [
  'resident-evil-requiem-echoes-of-spencer-19-mars-2027',
  'avatar-legends-fighting-game-tagah-patch-5-0',
  'cinema/avengers-doomsday-record-box-office-20-decembre',
  'tech/nasa-voyager-1-donnees-scientifiques-22-decembre',
];

test('édition du 23 décembre : quatre actus sourcées, illustrées et indexées', () => {
  assert.equal(dec23.editionDate, '23.12.2026');
  assert.equal(dec23.editionIsoDate, '2026-12-23');
  // Deux actus gaming, une cinéma, une tech.
  assert.deepEqual(Object.keys(dec23.dailyStories), KEYS);
  assert.equal(dec23.dailyNewsListing.length, 4);
  assert.equal(dec23.gamingNews.length, 2);
  assert.equal(KEYS.filter((key) => key.startsWith('cinema/')).length, 1);
  assert.equal(KEYS.filter((key) => key.startsWith('tech/')).length, 1);
  const imageHosts = new Set(['blog.playstation.com', 'thewaltdisneycompany.com', 'assets.science.nasa.gov']);
  for (const [key, story] of Object.entries(dec23.dailyStories)) {
    assert.equal(story.date, dec23.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-12-2[0-2]$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec23.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec23.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`<loc>https://www.letsplay-dz.com/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Le contrôle des chaînes YouTube (oEmbed) n'a pas pu être fait le
  // 23.12.2026 : chaque actu dit l'absence de vidéo, sans identifiant inventé.
  for (const key of KEYS) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry?.pending && entry.pending.length > 40, `${key}: absence de vidéo explicitée`);
    assert.equal(entry.items, undefined, `${key}: pas de vidéo non vérifiée`);
  }
});

test('édition du 23 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-23'"), `${file}: Dec 23 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/resident-evil-requiem-echoes-of-spencer-19-mars-2027"'));
  assert.ok(read('src/main.jsx').includes('path="/news/avatar-legends-fighting-game-tagah-patch-5-0"'));
  assert.ok(!read('public/sitemap.xml').includes('github.io'), 'sitemap : adresse officielle uniquement');
});

test('édition du 23 décembre : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(dec23.dailyStories)) {
      const { default: fields } = await import(`../src/news/localized/${lang}/${key}.js`);
      for (const field of LOCALIZED_FIELDS.filter((k) => typeof story[k] === 'string' && story[k].trim())) {
        assert.ok(typeof fields[field] === 'string' && fields[field].trim(), `${lang}/${key}: ${field}`);
      }
      assert.notEqual(fields.p1, story.p1, `${lang}/${key}: corps non repris du français`);
      for (const field of ['title', 'accent', 'dek', 'imageAlt', 'category', 'readTime']) {
        assert.equal(listings[`/news/${key}`]?.[field], fields[field], `${lang}/${key}: listing à jour (${field})`);
      }
      const { default: media } = await import(`../src/news/localized/${lang}/media/${key}.js`);
      assert.ok(media[key]?.pending && media[key]?.credit, `${lang}/${key}: phrases du bloc média`);
    }
  }
});
