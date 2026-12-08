import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as nov30 from '../src/news/daily/2026-11-30.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import {resolvePublishedDailyNews} from '../scripts/lib/latest-published-news.mjs';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=nov30.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 30 novembre : trois articles officiels, SEO, sitemap et médias',()=>{
  assert.equal(nov30.editionDate,'30.11.2026');
  assert.equal(nov30.editionIsoDate,'2026-11-30');
  assert.equal(nov30.dailyNewsListing.length,3);
  assert.equal(nov30.gamingNews.length,1);
  assert.deepEqual(keys,[
    'dawn-of-war-4-acces-anticipe-30-novembre',
    'cinema/super-mario-galaxy-movie-netflix-30-novembre',
    'tech/cirg-cryptography-incident-review-group-30-novembre',
  ]);
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'30.11.2026',key);
    assert.ok(s.sourceDate<='2026-11-30',key);
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],nov30.dailySeoEntries[`/news/${key}`]);
    assert.equal(s.image,s.thumbnail,key);
    assert.equal(seo[`/news/${key}`].published,'2026-11-30',key);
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

test('édition du 30 en une, archives du 29 conservées',async()=>{
  // Home importe son édition directement ; News suit le registre des éditions
  // publiées. Les deux restent au moins aussi récents que cette archive.
  const home=read('src/pages/Home.jsx').match(/daily\/(\d{4}-\d{2}-\d{2})'/);
  assert.ok(home&&home[1]>='2026-11-30',`Home : édition du 30 ou plus récente (${home?.[1]})`);
  assert.match(read('src/pages/News.jsx'),/from 'virtual:latest-published-news'/);
  const latest=await resolvePublishedDailyNews(process.cwd());
  assert.ok(latest?.isoDate>='2026-11-30',`News : édition du 30 ou plus récente (${latest?.isoDate})`);
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-11-30'"),`${f} : édition du 30`);
    assert.ok(text.indexOf("daily/2026-11-30'")<text.indexOf("daily/2026-11-29'"),`${f} : ordre`);
  }
  // Le contrôle est repointé sur l'édition du jour à chaque parution : on
  // vérifie qu'il charge une édition au moins aussi récente que le 30.
  const checked=read('scripts/daily-news-check.mjs').match(/currentEditionStories[^\n]*daily\/(\d{4}-\d{2}-\d{2})\.js/);
  assert.ok(checked&&checked[1]>='2026-11-30',`contrôle : édition courante (${checked?.[1]})`);
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-11-30'"),'smoke : clés de l’édition');
});

test('contenus : déblocage de Dawn of War IV, Mario sur Netflix, groupe CIRG',()=>{
  const dow=stories['dawn-of-war-4-acces-anticipe-30-novembre'];
  assert.equal(dow.sourceDate,'2026-11-24');
  assert.equal(dow.sourceUrl,'https://www.deepsilver.com/games/dawn-of-war-iv/news/global-release-times');
  assert.match(dow.dek,/30 novembre/);
  assert.match(dow.dek,/3 décembre/);
  assert.match(dow.p1,/préchargement/);
  assert.match(dow.p3,/Aftermath/);
  assert.match(dow.p2,/Steam/);
  assert.doesNotMatch(JSON.stringify(dow),/PlayStation|Xbox/,'aucune version console annoncée');

  const mario=stories['cinema/super-mario-galaxy-movie-netflix-30-novembre'];
  assert.equal(mario.sourceDate,'2026-11-30');
  assert.equal(mario.sourceUrl,'https://www.netflix.com/title/82647444');
  assert.match(mario.dek,/30 novembre/);
  assert.match(mario.p1,/Anya Taylor-Joy/);
  assert.match(mario.p4,/Algérie/,'la disponibilité locale n’est pas promise');
  assert.match(mario.credit,/Nintendo/);

  const cirg=stories['tech/cirg-cryptography-incident-review-group-30-novembre'];
  assert.equal(cirg.sourceUrl,'https://cirg.org/');
  assert.match(cirg.dek,/Vingt et un/);
  assert.match(cirg.p3,/Steve Weis/);
  assert.match(cirg.p3,/indépendant/);
  assert.doesNotMatch(JSON.stringify(cirg),/cassé par|vulnérabilité confirmée|RSA cassé/i,'aucune casse présentée comme un fait');
  const cirgMedia=getArticleTrailerEntry('tech/cirg-cryptography-incident-review-group-30-novembre');
  assert.equal(cirgMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(cirgMedia.pending.length>40,'absence de vidéo explicitée');
});
