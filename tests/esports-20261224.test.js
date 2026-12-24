import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as batch from '../src/news/esports/2026-12-24-rattrapage.js';
import { getArticleTrailerEntry } from '../src/articleTrailers.js';
import { articleFooterSource, officialSourceUrl } from '../src/lib/articleSources.js';
import { isEsportsRoute } from '../src/news/esports.js';

const read = (file) => fs.readFileSync(file, 'utf8');
const REQUIRED = ['lead', 'intro', 'p1', 'p2', 'p3', 'p4', 'takeText'];
const KEYS = [
  'esports/valorant-vct-bilan-saison-2026-18-decembre',
  'esports/iem-beijing-2027-counter-strike-15-decembre',
  'esports/vct-americas-kickoff-2027-14-decembre',
  'esports/rlcs-club-kick-off-gentle-mates-13-decembre',
];

test('rubrique esports : quatre actus officielles datées, sourcées et indexées', () => {
  assert.deepEqual(Object.keys(batch.dailyStories), KEYS);
  for (const [key, story] of Object.entries(batch.dailyStories)) {
    assert.ok(isEsportsRoute(`/news/${key}`), `${key}: route esports`);
    assert.match(story.sourceDate, /^2026-12-1[3-8]$/, `${key}: date d'annonce explicite`);
    assert.equal(story.date, story.sourceDate.split('-').reverse().join('.'), `${key}: date affichée = date de l'annonce`);
    assert.ok(fs.existsSync(`public/${story.fallbackImage}`), `${key}: carte SVG de repli`);
    assert.equal(articleFooterSource(story)?.href, officialSourceUrl(story.sourceUrl), `${key}: lien de source officiel`);
    assert.ok(officialSourceUrl(story.sourceUrl), `${key}: source relue comme officielle`);
    assert.equal(batch.dailySeoEntries[`/news/${key}`].section, 'Actualités esports');
    assert.ok(story.title.length <= 20 && story.accent.length <= 24 && story.title.length + story.accent.length + 1 <= 48, `${key}: titre`);
    for (const field of REQUIRED) assert.ok(story[field].length > 90, `${key}: ${field}`);
    for (const field of ['credit', 'p1', 'p2', 'p3', 'p4']) {
      assert.doesNotMatch(story[field], /aucune vidéo|aucun lecteur|pas de vidéo/i, `${key}: ${field} sans mention d'absence de vidéo`);
    }
    assert.ok(read('public/sitemap.xml').includes(`<loc>https://www.letsplay-dz.com/news/${key}</loc>`), `${key}: sitemap`);
    assert.equal(getArticleTrailerEntry(key)?.items, undefined, `${key}: pas de vidéo non vérifiée`);
  }
  for (const file of ['src/pages/EsportsNews.jsx', 'src/pages/CurrentNews.jsx', 'src/pages/AllNews.jsx', 'src/search/searchIndex.js', 'src/components/SEO.jsx']) {
    assert.ok(read(file).includes("news/esports/2026-12-24-rattrapage'"), `${file}: actus esports branchées`);
  }
});

test('rubrique esports : traductions complètes en anglais et en arabe', async () => {
  const { LOCALIZED_FIELDS } = await import('../src/news/localized/index.js');
  for (const lang of ['en', 'ar']) {
    const { listings } = await import(`../src/news/localized/${lang}/index.js`);
    for (const [key, story] of Object.entries(batch.dailyStories)) {
      const { default: fields } = await import(`../src/news/localized/${lang}/${key}.js`);
      for (const field of LOCALIZED_FIELDS.filter((k) => typeof story[k] === 'string' && story[k].trim())) {
        assert.ok(typeof fields[field] === 'string' && fields[field].trim(), `${lang}/${key}: ${field}`);
      }
      assert.notEqual(fields.p1, story.p1, `${lang}/${key}: corps traduit`);
      for (const field of ['title', 'accent', 'dek', 'imageAlt', 'category', 'readTime']) {
        assert.equal(listings[`/news/${key}`]?.[field], fields[field], `${lang}/${key}: listing (${field})`);
      }
      const { default: media } = await import(`../src/news/localized/${lang}/media/${key}.js`);
      assert.ok(media[key]?.credit, `${lang}/${key}: bloc média`);
    }
  }
});
