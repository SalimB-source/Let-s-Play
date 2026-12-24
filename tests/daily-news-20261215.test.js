import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec15 from '../src/news/daily/2026-12-15.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const keys = Object.keys(dec15.dailyStories);
const stories = dec15.dailyStories;
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 15 décembre : cinq actus, sources, vidéos, visuels et SEO', () => {
  assert.equal(dec15.editionDate, '15.12.2026');
  assert.equal(dec15.editionIsoDate, '2026-12-15');
  assert.equal(dec15.dailyNewsListing.length, 5);
  assert.equal(dec15.gamingNews.length, 3);
  assert.deepEqual(keys, [
    'yooka-laylee-impossible-lair-definitive-edition-15-decembre',
    'palworld-epic-games-store-v1-1-15-decembre',
    'game-pass-deux-jeux-arrivent-15-decembre',
    'cinema/king-bande-annonce-srk-15-decembre',
    'tech/coree-sud-ai-for-all-lancement-15-decembre',
  ]);

  for (const [key, story] of Object.entries(stories)) {
    assert.equal(story.date, dec15.editionDate, key);
    assert.equal(story.sourceDate, '2026-12-15', key);
    assert.equal(story.image, story.thumbnail, key);
    assert.equal(articleFooterSource(story)?.href, story.sourceUrl, `${key}: linked official source`);
    assert.equal(officialSourceUrl(story.sourceUrl), story.sourceUrl, `${key}: reviewed source domain`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, '2026-12-15', `${key}: generated SEO route`);
    assert.deepEqual(dec15.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: SVG fallback`);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: editorial source and credit`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: short card title`);
    assert.ok(story.title.length + story.accent.length + 1 <= 40, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 100, `${key}: ${field}`);
    const wordCount = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(wordCount >= 120 && wordCount <= 500, `${key}: 120–500 words (${wordCount})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);

    const media = getArticleTrailerEntry(key);
    assert.ok(media, `${key}: media block registered`);
    if (media.pending) {
      assert.ok(media.pending.length > 40, `${key}: no dedicated official video stated`);
      assert.ok(!story.image.startsWith('https://'), `${key}: original editorial image, not a borrowed trailer`);
    } else {
      assert.equal(media.items?.[0]?.verified, dec15.editionDate, `${key}: video verified on publication date`);
      assert.match(story.thumbnail, /^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/maxresdefault\.jpg$/);
    }
  }
});

test('traductions EN et AR : articles complets, indexés et médias localisés', () => {
  for (const lang of ['en', 'ar']) {
    const listing = read(`src/news/localized/${lang}/index.js`);
    for (const key of keys) {
      const file = `src/news/localized/${lang}/${key}.js`;
      const mediaFile = `src/news/localized/${lang}/media/${key}.js`;
      assert.ok(fs.existsSync(file), `${lang}/${key}: translated article`);
      assert.ok(fs.existsSync(mediaFile), `${lang}/${key}: translated media copy`);
      assert.ok(listing.includes(`/news/${key}`), `${lang}/${key}: localized listing`);
      const source = read(file);
      const fields = JSON.parse(source.match(/const fields = (\{[\s\S]*?\});\s*\nexport default/)[1]);
      for (const field of ['title', 'accent', 'dek', 'lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText', 'credit', 'imageAlt', 'source']) {
        assert.ok(fields[field]?.trim(), `${lang}/${key}: ${field}`);
      }
      assert.ok(fields.title.length <= 20 && fields.accent.length <= 24, `${lang}/${key}: title budget`);
      if (lang === 'ar') assert.match(`${fields.title} ${fields.p1}`, /[\u0600-\u06FF]/, `${key}: Arabic script`);
      else assert.doesNotMatch(fields.title, /[\u0600-\u06FF]/, `${key}: English title`);
    }
  }
});

test('les nouvelles pages restent dans le rendu, les hubs, la recherche et l’accueil', () => {
  assert.ok(read('src/pages/Home.jsx').includes("daily/2026-12-24'"));
  for (const file of ['src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx', 'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx', 'src/search/searchIndex.js']) {
    assert.ok(read(file).includes("daily/2026-12-15'"), `${file}: edition imported`);
  }
  assert.ok(read('src/pages/News.jsx').includes('virtual:latest-published-news'), 'latest published edition is selected automatically');
});
