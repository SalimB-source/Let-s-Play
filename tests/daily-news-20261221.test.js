import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec21 from '../src/news/daily/2026-12-21.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 21 décembre : actualités sourcées, illustrées et indexées', () => {
  assert.equal(dec21.editionDate, '21.12.2026');
  assert.equal(dec21.editionIsoDate, '2026-12-21');
  assert.equal(dec21.dailyNewsListing.length, 4);
  assert.equal(dec21.gamingNews.length, 2);
  assert.deepEqual(Object.keys(dec21.dailyStories), [
    'wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre',
    'raft-the-deep-expansion-2027',
    'cinema/untold-one-giant-upset-netflix-21-decembre',
    'tech/anthropic-blocage-pretraining-ia-18-decembre',
  ]);
  const imageHosts = new Set([
    'hw-media-cdn-mingchao.kurogame.com', 'shared.fastly.steamstatic.com',
    'dnm.nflximg.net', 'assets.claude.com',
  ]);
  for (const [key, story] of Object.entries(dec21.dailyStories)) {
    assert.equal(story.date, dec21.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-12-(?:03|18)$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec21.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec21.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);
  }

  // Trois des quatre actus ont une vidéo publiée par leur chaîne officielle
  // (Kuro Games, Redbeet Interactive, Netflix), contrôlée sur YouTube le
  // 21.12.2026. Le billet d'Anthropic n'en a pas : l'absence est dite, sans
  // identifiant inventé.
  const withVideo = [
    'wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre',
    'raft-the-deep-expansion-2027',
    'cinema/untold-one-giant-upset-netflix-21-decembre',
  ];
  for (const key of withVideo) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry, `${key}: entrée du bloc média`);
    assert.ok(entry.items?.length, `${key}: vidéos officielles`);
    assert.equal(entry.pending, undefined, `${key}: pas de mention d'absence`);
    for (const item of entry.items) {
      assert.match(item.id, /^[A-Za-z0-9_-]{11}$/, `${key}: identifiant YouTube`);
      assert.ok(item.title && item.channel && item.note?.length > 40, `${key}: traçabilité`);
      assert.match(item.verified, /^\d{2}\.\d{2}\.\d{4}$/, `${key}: date de contrôle`);
    }
  }
  const anthropic = getArticleTrailerEntry('tech/anthropic-blocage-pretraining-ia-18-decembre');
  assert.ok(anthropic, 'Anthropic : entrée du bloc média');
  assert.ok(anthropic.pending && anthropic.pending.length > 40, 'Anthropic : absence de vidéo explicitée');
  assert.equal(anthropic.items, undefined, 'Anthropic : pas de vidéo inventée');
});

test('édition du 21 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-23'"), `${file}: Dec 23 edition wired`);
  assert.ok(read('src/main.jsx').includes('path="/news/wuthering-waves-4-0-homebound-into-twilight-scars-and-all-22-decembre"'));
  assert.ok(read('src/main.jsx').includes('path="/news/raft-the-deep-expansion-2027"'));
  assert.ok(read('src/articleTrailers.js').includes('Anthropic') || read('src/articleTrailers.js').includes('ANTHROPIC'));
});

test('édition du 21 décembre : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(dec21.dailyStories)) {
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
