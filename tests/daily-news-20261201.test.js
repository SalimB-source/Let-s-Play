import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec01 from '../src/news/daily/2026-12-01.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import {resolvePublishedDailyNews} from '../scripts/lib/latest-published-news.mjs';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec01.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 1er décembre : trois articles officiels, SEO, sitemap et médias',()=>{
  assert.equal(dec01.editionDate,'01.12.2026');
  assert.equal(dec01.editionIsoDate,'2026-12-01');
  assert.equal(dec01.dailyNewsListing.length,3);
  assert.equal(dec01.gamingNews.length,1);
  assert.deepEqual(keys,[
    'gears-of-war-e-day-saison-2-legacy-1-decembre',
    'cinema/trinity-netflix-1-decembre',
    'tech/nvidia-nemotron-4-super-1-decembre',
  ]);
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'01.12.2026',key);
    assert.ok(s.sourceDate<='2026-12-01',key);
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec01.dailySeoEntries[`/news/${key}`]);
    assert.equal(s.image,s.thumbnail,key);
    assert.equal(seo[`/news/${key}`].published,'2026-12-01',key);
    assert.ok(fs.existsSync(`public/${s.thumbnail}`),`${key} : visuel local vérifié`);
    assert.ok(fs.statSync(`public/${s.thumbnail}`).size>10000,`${key} : visuel non vide`);
    assert.ok(fs.existsSync(`public/${s.fallbackImage}`),`${key} : visuel de secours`);
    assert.equal(read('public/sitemap.xml').split(`/news/${key}</loc>`).length-1,1,`${key} : une route au sitemap`);
    for(const f of FIELDS) assert.ok(s[f].length>100,`${key} : ${f}`);
    assert.ok(s.title.length<=20,`${key} : titre court`);
    assert.ok(s.accent.length<=24,`${key} : accent court`);
    assert.ok(s.title.length+1+s.accent.length<=40,`${key} : titre complet`);
    const words=FIELDS.map((f)=>s[f]).join(' ').trim().split(/\s+/).length;
    assert.ok(words>=120&&words<=500,`${key} : brève complète (${words} mots)`);
    assert.ok(s.credit&&s.imageAlt&&s.quote&&s.quoteBy&&s.takeText,`${key} : crédit, citation et à retenir`);
    assert.ok(s.sourceUrl.startsWith('https://'),`${key} : source en https`);
    const media=getArticleTrailerEntry(key);
    assert.ok(media?.pending||media?.items?.length,`${key} : bloc média`);
  }
});

test('traductions EN et AR complètes, listées et rattachées aux médias',()=>{
  for(const lang of ['en','ar']){
    const listings=read(`src/news/localized/${lang}/index.js`);
    for(const key of keys){
      assert.ok(fs.existsSync(`src/news/localized/${lang}/${key}.js`),`${lang}/${key} : corps`);
      assert.ok(listings.includes(`/news/${key}`),`${lang}/${key} : listing`);
      assert.ok(fs.existsSync(`src/news/localized/${lang}/media/${key}.js`),`${lang}/${key} : phrases du bloc média`);
      const source=read(`src/news/localized/${lang}/${key}.js`);
      const fields=JSON.parse(source.match(/const fields = (\{[\s\S]*?\});\s*\nexport default/)[1]);
      for(const f of ['title','accent','dek','lead','intro','p1','p2','p3','p4','takeText','credit','imageAlt','source']) assert.ok(fields[f]?.trim(),`${lang}/${key} : ${f}`);
      assert.ok(fields.title.length<=20&&fields.accent.length<=24,`${lang}/${key} : budgets de titre`);
      if(lang==='ar') assert.match(`${fields.title} ${fields.p1}`,/[\u0600-\u06FF]/,'ar : caractères arabes');
      else assert.doesNotMatch(fields.title,/[\u0600-\u06FF]/,'en : pas de caractères arabes');
    }
  }
});

test('édition du 1er en une, archives du 30 conservées',async()=>{
  // Home importe son édition directement ; News suit le registre des éditions
  // publiées. Les deux restent au moins aussi récents que cette archive.
  const home=read('src/pages/Home.jsx').match(/daily\/(\d{4}-\d{2}-\d{2})'/);
  assert.ok(home&&home[1]>='2026-12-01',`Home : édition du 1er ou plus récente (${home?.[1]})`);
  assert.match(read('src/pages/News.jsx'),/from 'virtual:latest-published-news'/);
  const latest=await resolvePublishedDailyNews(process.cwd());
  assert.ok(latest?.isoDate>='2026-12-01',`News : édition du 1er ou plus récente (${latest?.isoDate})`);
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-01'"),`${f} : édition du 1er`);
    assert.ok(text.indexOf("daily/2026-12-01'")<text.indexOf("daily/2026-11-30'"),`${f} : ordre`);
  }
  const checked=read('scripts/daily-news-check.mjs').match(/currentEditionStories[^\n]*daily\/(\d{4}-\d{2}-\d{2})\.js/);
  assert.ok(checked&&checked[1]>='2026-12-01',`contrôle : édition courante (${checked?.[1]})`);
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-01'"),'smoke : clés de l’édition');
});

test('contenus : saison Legacy, Trinity, Nemotron 4 annoncé mais pas disponible',()=>{
  const gears=stories['gears-of-war-e-day-saison-2-legacy-1-decembre'];
  assert.equal(gears.sourceDate,'2026-11-30');
  assert.equal(gears.sourceUrl,'https://www.gearsofwar.com/en-us/news/season-2-legacy-begins/');
  assert.match(gears.dek,/1er décembre/);
  assert.match(gears.dek,/Legacy/);
  assert.match(gears.p2,/Cole Train/);
  assert.match(gears.p2,/Myrrah/);
  assert.match(gears.p3,/Bulwark/);
  assert.match(gears.p3,/Wingman/);
  assert.doesNotMatch(JSON.stringify(gears),/\bla saison a été annoncée ce 1er décembre/i,'annonce datée du 30, pas du 1er');
  const gearsMedia=getArticleTrailerEntry('gears-of-war-e-day-saison-2-legacy-1-decembre');
  assert.equal(gearsMedia.items[0].id,'WpXb1PjTTxA');
  assert.equal(gearsMedia.items[0].channel,'Gears of War');
  assert.ok(gearsMedia.items[0].verified);

  const trinity=stories['cinema/trinity-netflix-1-decembre'];
  assert.equal(trinity.sourceDate,'2026-12-01');
  assert.equal(trinity.sourceUrl,'https://www.netflix.com/title/81696435');
  assert.match(trinity.dek,/sept épisodes/);
  assert.match(trinity.p2,/Jed Mercurio/);
  assert.match(trinity.p2,/Gugu Mbatha-Raw/);
  assert.doesNotMatch(JSON.stringify(trinity),/huit épisodes/i,'sept épisodes sur la fiche officielle');
  const trinityMedia=getArticleTrailerEntry('cinema/trinity-netflix-1-decembre');
  assert.equal(trinityMedia.items[0].id,'oMeVvhr7GZw');
  assert.equal(trinityMedia.items[0].channel,'Netflix');

  const nvidia=stories['tech/nvidia-nemotron-4-super-1-decembre'];
  assert.equal(nvidia.sourceUrl,'https://nvidianews.nvidia.com/news/nvidia-open-models-advance-frontier-for-enterprises-and-industries');
  assert.match(nvidia.dek,/2027/);
  assert.match(nvidia.p1,/cinq fois/);
  // Le communiqué ne rend pas Nemotron 4 Super disponible : seule une partie
  // des modèles de la famille l'est (CodonFM 5B, Alpamayo 2 Edge).
  assert.match(nvidia.dek,/n’est pas disponible/,'Super annoncé, pas disponible');
  assert.doesNotMatch(nvidia.p1,/Super.{0,60}(est|sera) disponible/i,'Super n’est pas donné pour disponible');
  assert.doesNotMatch(JSON.stringify(nvidia),/Intelligence Index|score de 14/i,'aucun chiffre de performance non publié');
  const nvidiaMedia=getArticleTrailerEntry('tech/nvidia-nemotron-4-super-1-decembre');
  assert.equal(nvidiaMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(nvidiaMedia.pending.length>40,'absence de vidéo explicitée');
});
