import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec16 from '../src/news/daily/2026-12-16.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 16 décembre : actualités sourcées, publiées et indexées', () => {
  assert.equal(dec16.editionDate, '16.12.2026');
  assert.equal(dec16.editionIsoDate, '2026-12-16');
  assert.equal(dec16.dailyNewsListing.length, 4);
  assert.equal(dec16.gamingNews.length, 2);
  assert.deepEqual(Object.keys(dec16.dailyStories), [
    'haul-yeah-sortie-16-decembre',
    'xbox-sorties-16-decembre-dancin-divas-roll-in-paradise',
    'cinema/give-me-some-sugah-sortie-netflix-16-decembre',
    'cinema/dune-part-three-sortie-internationale-16-decembre',
  ]);
  for (const [key, story] of Object.entries(dec16.dailyStories)) {
    assert.equal(story.date, dec16.editionDate, key);
    assert.equal(story.sourceDate, dec16.editionIsoDate, key);
    assert.equal(story.image, story.thumbnail, key);
    if (key === 'haul-yeah-sortie-16-decembre') {
      assert.equal(story.poster, 'news/2026-12-16/gaming-haul-yeah.svg');
      assert.equal(dec16.dailyNewsListing.find((item) => item.to === `/news/${key}`).poster, story.poster);
    }
    assert.equal(articleFooterSource(story)?.href, story.sourceUrl, `${key}: linked source`);
    assert.equal(officialSourceUrl(story.sourceUrl), story.sourceUrl, `${key}: reviewed official source`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec16.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec16.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: original SVG artwork`);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: editorial attribution`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: card title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const wordCount = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(wordCount >= 120 && wordCount <= 500, `${key}: 120–500 words (${wordCount})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);
    const media = getArticleTrailerEntry(key);
    const expectedVideos = {
      'haul-yeah-sortie-16-decembre': { id: 'OED7YBF5Qa4', channel: 'Moonjump' },
      'cinema/give-me-some-sugah-sortie-netflix-16-decembre': { id: 'tLdpJLVaVRQ', channel: 'Netflix' },
      'cinema/dune-part-three-sortie-internationale-16-decembre': { id: 'NdvqHc56lE0', channel: 'Warner Bros.' },
    };
    if (expectedVideos[key]) {
      assert.equal(media?.items?.[0]?.id, expectedVideos[key].id, `${key}: official video verified`);
      assert.equal(media.items[0].channel, expectedVideos[key].channel);
      assert.equal(media.items[0].verified, dec16.editionDate);
      if (key === 'cinema/dune-part-three-sortie-internationale-16-decembre') {
        assert.equal(story.image, 'news/2026-12-16/cinema-dune-part-three-feature.jpeg');
        assert.ok(fs.existsSync(`public/${story.image}`), `${key}: supplied feature image exists`);
        assert.match(story.imageCredit, /IMAGE FOURNIE/);
      } else {
        assert.match(story.image, new RegExp(`/vi/${expectedVideos[key].id}/`), `${key}: YouTube thumbnail used`);
      }
      assert.ok(media.credit && !media.pending, `${key}: video credited`);
    } else {
      assert.ok(media?.pending?.length > 40, `${key}: no unverified clip integrated`);
      assert.ok(!/^https?:\/\//.test(story.image), `${key}: keep editorial illustration without official video`);
    }
  }
});

test('édition du 16 décembre : pages courantes et index SEO à jour', () => {
  assert.ok(read('src/pages/Home.jsx').includes("daily/2026-12-24'"));
  for (const file of ['src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx', 'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx', 'src/search/searchIndex.js']) {
    assert.ok(read(file).includes("daily/2026-12-17'"), `${file}: latest edition imported`);
  }
  assert.ok(read('src/pages/News.jsx').includes('virtual:latest-published-news'));
});
