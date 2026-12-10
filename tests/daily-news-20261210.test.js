import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec10 from '../src/news/daily/2026-12-10.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import laytonEn from '../src/news/localized/en/professor-layton-new-world-of-steam-10-decembre.js';
import laytonAr from '../src/news/localized/ar/professor-layton-new-world-of-steam-10-decembre.js';
import stageTourEn from '../src/news/localized/en/stage-tour-redoctane-10-decembre.js';
import jonbenetAr from '../src/news/localized/ar/cinema/murder-jonbenet-ramsey-netflix-10-decembre.js';
import geminiEn from '../src/news/localized/en/tech/gemini-agent-minis-9-decembre.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec10.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 10 décembre : cinq articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec10.editionDate,'10.12.2026');
  assert.equal(dec10.editionIsoDate,'2026-12-10');
  assert.equal(dec10.dailyNewsListing.length,5);
  assert.equal(dec10.gamingNews.length,3);
  // La cérémonie ouvre l'édition : c'est l'actualité du jour, les autres
  // sujets sont des sorties ou des mises en ligne datées.
  assert.deepEqual(keys,[
    'the-game-awards-2026-10-decembre',
    'professor-layton-new-world-of-steam-10-decembre',
    'stage-tour-redoctane-10-decembre',
    'cinema/murder-jonbenet-ramsey-netflix-10-decembre',
    'tech/gemini-agent-minis-9-decembre',
  ]);
  assert.equal(dec10.dailyNewsListing[0].to,'/news/the-game-awards-2026-10-decembre','la une de l’accueil et du hub');
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'10.12.2026',key);
    assert.equal(s.sourceDate,'2026-12-10',key);
    // Les cinq sources du jour sont officielles : elles sont liées en pied
    // d'article par la MÊME fonction que le rendu.
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec10.dailySeoEntries[`/news/${key}`]);
    assert.equal(seo[`/news/${key}`].published,'2026-12-10',key);
    assert.equal(s.image,s.thumbnail,key);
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
      assert.ok(fields.title.length+1+fields.accent.length<=40,`${lang}/${key} : titre complet`);
      if(lang==='ar') assert.match(`${fields.title} ${fields.p1}`,/[\u0600-\u06FF]/,'ar : caractères arabes');
      else assert.doesNotMatch(fields.title,/[\u0600-\u06FF]/,'en : pas de caractères arabes');
    }
  }
});

test('édition du 10 en une, archives du 9 conservées',()=>{
  assert.ok(read('src/pages/Home.jsx').includes("from '../news/daily/2026-12-10'"),'Home');
  assert.ok(read('src/pages/News.jsx').includes("from 'virtual:latest-published-news'"),'News : édition publiée sélectionnée automatiquement');
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-10'"),`${f} : édition du 10`);
    assert.ok(text.indexOf("daily/2026-12-10'")<text.indexOf("daily/2026-12-09'"),`${f} : ordre`);
  }
  // Les trois clés gaming passent par la route générique /news/:slug ; le cinéma
  // et la tech par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  assert.ok(routes.includes('path="/news/:slug"'),'route générique des actus gaming');
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-10.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-10'"),'smoke : clés de l’édition');
});

test('contenus : Layton, Stage Tour, Game Awards, JonBenét et l’agent Gemini',()=>{
  const la=stories['professor-layton-new-world-of-steam-10-decembre'];
  assert.equal(la.sourceUrl,'https://www.layton.jp/jouki/');
  assert.match(la.dek,/10 décembre/);
  assert.match(la.p1,/Steam Bison/);
  assert.match(la.p3,/7 920/);
  // Level-5 date en heure japonaise : l'écart avec les fiches du 9 est dit.
  assert.match(la.p4,/9 décembre/);
  const laMedia=getArticleTrailerEntry('professor-layton-new-world-of-steam-10-decembre');
  assert.equal(laMedia.items[0].id,'wgEG0yOmbLw');
  assert.equal(laMedia.items[0].channel,'LEVEL5ch【公式】');
  assert.ok(laMedia.items[0].verified);

  const st=stories['stage-tour-redoctane-10-decembre'];
  assert.equal(st.sourceUrl,'https://stagetour.com/blogs/newsroom/stage-tour-launch-date-gamescom-2026');
  assert.match(st.p1,/manette/);
  assert.match(st.dek,/95 morceaux/);
  // Le prix relevé est américain : rien ne le convertit en euros.
  assert.match(st.p4,/marché américain/);
  assert.doesNotMatch(JSON.stringify(st),/euros/,'aucune conversion inventée');
  const stMedia=getArticleTrailerEntry('stage-tour-redoctane-10-decembre');
  assert.equal(stMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(stMedia.pending.length>40,'absence de vidéo explicitée');

  const tga=stories['the-game-awards-2026-10-decembre'];
  assert.equal(tga.sourceUrl,'https://thegameawards.com/');
  assert.match(tga.dek,/huit nominations/);
  assert.match(tga.p1,/171 millions/);
  assert.match(tga.p4,/1 h 30/,'conversion horaire dite');
  const tgaMedia=getArticleTrailerEntry('the-game-awards-2026-10-decembre');
  assert.equal(tgaMedia.items[0].id,'2BzzL39yxYU');
  assert.equal(tgaMedia.items[0].channel,'The Game Awards');
  assert.equal(tgaMedia.items[0].kind,'replay','diffusion, pas une bande-annonce');

  const jb=stories['cinema/murder-jonbenet-ramsey-netflix-10-decembre'];
  assert.equal(jb.sourceUrl,'https://www.netflix.com/title/82925778');
  assert.match(jb.p1,/26 décembre 1996/);
  assert.match(jb.p3,/TV-MA/);
  assert.match(jb.p3,/9 h à Alger/);
  // Le nombre d'épisodes diverge dans la presse : la réserve est écrite.
  assert.match(jb.p4,/huit/);
  assert.match(jb.p4,/preuve judiciaire/);
  const jbMedia=getArticleTrailerEntry('cinema/murder-jonbenet-ramsey-netflix-10-decembre');
  assert.equal(jbMedia.items[0].id,'3cSNBmJxHhg');
  assert.equal(jbMedia.items[0].channel,'Netflix');
  assert.ok(jbMedia.items[0].verified);

  const ge=stories['tech/gemini-agent-minis-9-decembre'];
  assert.match(ge.sourceUrl,/workspace\.google\.com/);
  assert.match(ge.p1,/agents\.entreprise\.com/);
  assert.match(ge.p2,/Opus 5\.5/);
  assert.match(ge.p3,/Team Standard/);
  assert.match(ge.p4,/Enterprise Starter/);
  const geMedia=getArticleTrailerEntry('tech/gemini-agent-minis-9-decembre');
  assert.equal(geMedia.items.length,0);
  assert.ok(geMedia.pending.length>40,'absence de vidéo explicitée pour la tech');
});

test('traductions : les faits du jour ne bougent pas d’une langue à l’autre',()=>{
  assert.match(laytonEn.dek,/Switch 2, PS5 and Steam/);
  assert.match(laytonEn.p1,/Steam Bison/);
  assert.match(laytonAr.dek,/Switch 2/);
  assert.match(laytonAr.p1,/ستيم بايسون/);
  assert.match(laytonAr.p3,/7 920/);
  assert.match(stageTourEn.quoteBy,/25 AUGUST 2026/);
  assert.match(stageTourEn.p1,/Arcade/);
  assert.match(jonbenetAr.dek,/10 ديسمبر/);
  assert.match(jonbenetAr.p3,/101 Studios/);
  assert.match(geminiEn.p2,/Sonnet 5\.5/);
  assert.match(geminiEn.p1,/agents\.company\.com/);
  // Les noms propres restent en alphabet latin dans la version arabe.
  assert.match(jonbenetAr.imageAlt,/December 10/);
  assert.match(laytonAr.credit,/LEVEL-5/);
});
