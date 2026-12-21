import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec17 from '../src/news/daily/2026-12-17.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { dailySeoEntries as generatedSeo } from '../src/news/daily/seo-index.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];

test('édition du 17 décembre : actualités sourcées, illustrées et indexées', () => {
  assert.equal(dec17.editionDate, '17.12.2026');
  assert.equal(dec17.editionIsoDate, '2026-12-17');
  assert.equal(dec17.dailyNewsListing.length, 4);
  assert.equal(dec17.gamingNews.length, 2);
  assert.deepEqual(Object.keys(dec17.dailyStories), [
    'nioh-3-bloody-insurrection-sortie-17-decembre',
    'steam-soldes-hiver-2026-awards-vote',
    'cinema/unaccustomed-earth-netflix-disponible-17-decembre',
    'tech/meta-muse-video-2-audio-synchronise',
  ]);
  const imageHosts = new Set(['i.ytimg.com', 'clan.fastly.steamstatic.com', 'dnm.nflximg.net', 'about.fb.com']);
  for (const [key, story] of Object.entries(dec17.dailyStories)) {
    assert.equal(story.date, dec17.editionDate, key);
    assert.equal(story.image, story.thumbnail, key);
    assert.match(story.sourceDate, /^2026-(?:11-24|12-(?:15|16|17))$/, `${key}: explicit publication date`);
    assert.ok(imageHosts.has(new URL(story.image).hostname), `${key}: official asset host`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: local SVG fallback`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: official source link`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source reviewed as official`);
    assert.equal(generatedSeo[`/news/${key}`]?.published, dec17.editionIsoDate, `${key}: generated SEO route`);
    assert.deepEqual(dec17.dailySeoEntries[`/news/${key}`], generatedSeo[`/news/${key}`]);
    assert.ok(story.source && story.credit && story.imageAlt && story.dek, `${key}: attribution and description`);
    assert.ok(story.title.length <= 20 && story.accent.length <= 24, `${key}: title limits`);
    assert.ok(story.title.length + story.accent.length + 1 <= 48, `${key}: title budget`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    const words = ['dek', ...REQUIRED].map((field) => story[field]).join(' ').trim().split(/\s+/).length;
    assert.ok(words >= 120 && words <= 500, `${key}: article brief word count (${words})`);
    assert.ok(read('public/sitemap.xml').includes(`/news/${key}</loc>`), `${key}: sitemap route`);
  }

  const nioh = getArticleTrailerEntry('nioh-3-bloody-insurrection-sortie-17-decembre');
  assert.equal(nioh.items[0].id, 'ra04S_JrvwY');
  assert.equal(nioh.items[0].channel, 'KOEI TECMO AMERICA');
  assert.equal(nioh.items[0].verified, dec17.editionDate);
  assert.match(nioh.items[0].note, /24 novembre/);
  assert.match(dec17.dailyStories['nioh-3-bloody-insurrection-sortie-17-decembre'].credit, /24 novembre/);

  for (const key of ['steam-soldes-hiver-2026-awards-vote', 'cinema/unaccustomed-earth-netflix-disponible-17-decembre']) {
    const entry = getArticleTrailerEntry(key);
    assert.ok(entry.pending.length > 40, `${key}: absent/unverified YouTube upload stated explicitly`);
    assert.equal(entry.items, undefined, `${key}: do not invent a YouTube video`);
  }
  const meta = getArticleTrailerEntry('tech/meta-muse-video-2-audio-synchronise');
  assert.equal(meta.items[0].src, 'https://about.fb.com/wp-content/uploads/2026/12/Muse_Header.mp4');
  assert.equal(meta.items[0].channel, 'Meta Newsroom');
  assert.equal(meta.items[0].verified, dec17.editionDate);
  assert.match(meta.items[0].src, /\.mp4$/);
});

test('édition du 17 décembre : les pages courantes pointent vers les nouvelles routes', () => {
  for (const file of [
    'src/pages/Home.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx',
    'src/pages/GamingNews.jsx', 'src/pages/CinemaNews.jsx', 'src/pages/TechNews.jsx',
    'src/search/searchIndex.js',
  ]) assert.ok(read(file).includes("daily/2026-12-21'"), `${file}: Dec 21 edition wired`);
  assert.ok(read('src/articleTrailers.js').includes('Muse_Header.mp4'));
  assert.ok(read('src/components/ArticleTrailer.jsx').includes('<video'));
});
