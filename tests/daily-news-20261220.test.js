import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec20 from '../src/news/daily/2026-12-20.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 20 décembre : actualités sourcées, illustrées et indexées', () => {
  assert.equal(dec20.editionDate, '20.12.2026');
  assert.equal(dec20.editionIsoDate, '2026-12-20');
  assert.equal(dec20.dailyNewsListing.length, 4);
  assert.equal(dec20.gamingNews.length, 2);
  assert.deepEqual(Object.keys(dec20.dailyStories), [
    'xbox-sorties-21-25-decembre-neuf-jeux',
    'game-pass-bethesda-dlc-17-decembre',
    'cinema/ray-gunn-netflix-disponible-18-decembre',
    'tech/meta-muse-glimmer-1-5-18-decembre',
  ]);
  const imageHosts = new Set(['xboxwire.thesourcemediaassets.com', 'dnm.nflximg.net', 'research.meta.ai']);
  for (const [key, story] of Object.entries(dec20.dailyStories)) {
    assert.equal(story.date, dec20.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-12-(?:17|18|19)$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec20.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec20.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Aucune des quatre actus n'a de vidéo officielle vérifiée sur une chaîne
  // YouTube officielle : chaque entrée porte une mention d'absence explicite,
  // sans identifiant inventé.
  for (const key of Object.keys(dec20.dailyStories)) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry, `${key}: entrée du bloc média`);
    assert.ok(entry.pending && entry.pending.length > 40, `${key}: absence de vidéo explicitée`);
    assert.equal(entry.items, undefined, `${key}: pas de vidéo inventée`);
  }
});

test('édition du 20 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-23'"), `${file}: Dec 23 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/xbox-sorties-21-25-decembre-neuf-jeux"'));
  assert.ok(read('src/main.jsx').includes('path="/news/game-pass-bethesda-dlc-17-decembre"'));
  assert.ok(read('src/articleTrailers.js').includes('Muse Glimmer 1.5') || read('src/articleTrailers.js').includes('MUSE GLIMMER 1.5'));
});

test('édition du 20 décembre : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(dec20.dailyStories)) {
      const { default: fields } = await import(`../src/news/localized/${lang}/${key}.js`);
      for (const field of LOCALIZED_FIELDS.filter((k) => typeof story[k] === 'string' && story[k].trim())) {
        assert.ok(typeof fields[field] === 'string' && fields[field].trim(), `${lang}/${key}: ${field}`);
      }
      assert.notEqual(fields.p1, story.p1, `${lang}/${key}: corps non repris du français`);
      for (const field of ['title', 'accent', 'dek', 'imageAlt', 'category', 'readTime']) {
        assert.equal(listings[`/news/${key}`]?.[field], fields[field], `${lang}/${key}: listing à jour (${field})`);
      }
      const { default: media } = await import(`../src/news/localized/${lang}/media/${key}.js`);
      assert.ok(media[key], `${lang}/${key}: phrases du bloc média`);
    }
  }
});
