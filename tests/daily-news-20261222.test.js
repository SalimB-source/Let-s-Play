import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec22 from '../src/news/daily/2026-12-22.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 22 décembre : actualités sourcées, illustrées et indexées', () => {
  assert.equal(dec22.editionDate, '22.12.2026');
  assert.equal(dec22.editionIsoDate, '2026-12-22');
  assert.equal(dec22.dailyNewsListing.length, 5);
  assert.equal(dec22.gamingNews.length, 2);
  // La une ajoutée l'après-midi : le premier trailer du film Zelda.
  assert.deepEqual(Object.keys(dec22.dailyStories), [
    'cinema/the-legend-of-zelda-film-premier-trailer-22-decembre',
    'stalker-2-mods-ps5-mise-a-jour-2-1-5',
    'xbox-bilan-2026-experience-console-21-decembre',
    'cinema/one-piece-film-god-valley-6-aout-2027',
    'tech/windows-11-insider-build-28120-braille-21-decembre',
  ]);
  const imageHosts = new Set([
    'blog.playstation.com', 'xboxwire.thesourcemediaassets.com',
    'www.toei.co.jp', 'winblogs.thesourcemediaassets.com', 'i.ytimg.com',
  ]);
  for (const [key, story] of Object.entries(dec22.dailyStories)) {
    assert.equal(story.date, dec22.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-12-2[12]$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec22.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec22.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Trois actus ont une vidéo publiée par une chaîne officielle (PlayStation,
  // XBOX, ONE PIECE), contrôlée le 22.12.2026. Le billet Windows Insider n'en
  // a pas : l'absence est dite, sans identifiant inventé.
  const withVideo = [
    'cinema/the-legend-of-zelda-film-premier-trailer-22-decembre',
    'stalker-2-mods-ps5-mise-a-jour-2-1-5',
    'xbox-bilan-2026-experience-console-21-decembre',
    'cinema/one-piece-film-god-valley-6-aout-2027',
  ];
  for (const key of withVideo) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry?.items?.length, `${key}: vidéos officielles`);
    assert.equal(entry.pending, undefined, `${key}: pas de mention d'absence`);
    for (const item of entry.items) {
      assert.match(item.id, /^[A-Za-z0-9_-]{11}$/, `${key}: identifiant YouTube`);
      assert.ok(item.title && item.channel && item.note?.length > 40, `${key}: traçabilité`);
      assert.equal(item.verified, '22.12.2026', `${key}: date de contrôle`);
    }
  }
  const windows = getArticleTrailerEntry('tech/windows-11-insider-build-28120-braille-21-decembre');
  assert.ok(windows?.pending && windows.pending.length > 40, 'Windows : absence de vidéo explicitée');
  assert.equal(windows.items, undefined, 'Windows : pas de vidéo inventée');
});

test('édition du 22 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-25'"), `${file}: Dec 25 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/stalker-2-mods-ps5-mise-a-jour-2-1-5"'));
  assert.ok(read('src/main.jsx').includes('path="/news/xbox-bilan-2026-experience-console-21-decembre"'));
  assert.ok(read('src/articleTrailers.js').includes('WINDOWS 11 · BUILD 28120'));
});

test('édition du 22 décembre : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(dec22.dailyStories)) {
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
