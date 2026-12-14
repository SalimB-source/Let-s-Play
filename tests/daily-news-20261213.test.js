import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec13 from '../src/news/daily/2026-12-13.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import pgcEn from '../src/news/localized/en/pgc-2026-finale-istanbul-13-decembre.js';
import pgcAr from '../src/news/localized/ar/pgc-2026-finale-istanbul-13-decembre.js';
import tgaEn from '../src/news/localized/en/the-game-awards-2026-palmares-11-decembre.js';
import tgaAr from '../src/news/localized/ar/the-game-awards-2026-palmares-11-decembre.js';
import silverEn from '../src/news/localized/en/silver-palace-lancement-mondial-14-decembre.js';
import silverAr from '../src/news/localized/ar/silver-palace-lancement-mondial-14-decembre.js';
import tantaraEn from '../src/news/localized/en/cinema/tantara-netflix-trois-parties-13-decembre.js';
import tantaraAr from '../src/news/localized/ar/cinema/tantara-netflix-trois-parties-13-decembre.js';
import astraEn from '../src/news/localized/en/tech/gpt-6-3-astra-openai-11-decembre.js';
import astraAr from '../src/news/localized/ar/tech/gpt-6-3-astra-openai-11-decembre.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec13.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 13 décembre : cinq articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec13.editionDate,'13.12.2026');
  assert.equal(dec13.editionIsoDate,'2026-12-13');
  assert.equal(dec13.dailyNewsListing.length,5);
  assert.equal(dec13.gamingNews.length,3);
  // La finale du PGC se joue le jour même : c'est elle qui ouvre l'édition,
  // les autres sujets étant datés (palmarès de la nuit du 10, sortie du 14,
  // mise en ligne du 11, publication du 11).
  assert.deepEqual(keys,[
    'pgc-2026-finale-istanbul-13-decembre',
    'the-game-awards-2026-palmares-11-decembre',
    'silver-palace-lancement-mondial-14-decembre',
    'cinema/tantara-netflix-trois-parties-13-decembre',
    'tech/gpt-6-3-astra-openai-11-decembre',
  ]);
  assert.equal(dec13.dailyNewsListing[0].to,'/news/pgc-2026-finale-istanbul-13-decembre','la une de l’accueil et du hub');
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'13.12.2026',key);
    assert.equal(s.sourceDate,'2026-12-13',key);
    // Les cinq sources du jour sont officielles : elles sont liées en pied
    // d'article par la MÊME fonction que le rendu.
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec13.dailySeoEntries[`/news/${key}`]);
    assert.equal(seo[`/news/${key}`].published,'2026-12-13',key);
    assert.equal(s.image,s.thumbnail,key);
    // Depuis le 13.12, les cinq actus illustrent leur sujet avec la miniature
    // de la vidéo officielle (i.ytimg.com) ; le visuel éditorial local reste le
    // repli, servi si YouTube ne répond pas.
    assert.match(s.thumbnail,/^https:\/\/i\.ytimg\.com\/vi\/[\w-]{11}\/maxresdefault\.jpg$/,`${key} : miniature officielle`);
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
      // Aucune translittération d'un nom latin collée à un mot arabe : le
      // séparateur « · » reste la règle des visuels comme des corps.
      if(lang==='ar') assert.doesNotMatch(fields.p1,/[a-z]·|·[a-z]/i,'ar : pas de ligature latine collée');
    }
  }
});

test('édition du 13 en une, archives du 10 conservées',()=>{
  // L'accueil bascule sur l'édition suivante le jour d'après : on vérifie donc
  // qu'il pointe une édition datée, et que l'archive du 13 reste branchée
  // partout ailleurs (pages, recherche, contrôle et smoke).
  assert.match(read('src/pages/Home.jsx'),/news\/daily\/2026-12-\d{2}'/,'Home : édition datée');
  assert.ok(read('src/pages/News.jsx').includes("from 'virtual:latest-published-news'"),'News : édition publiée sélectionnée automatiquement');
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-13'"),`${f} : édition du 13`);
    assert.ok(text.indexOf("daily/2026-12-13'")<text.indexOf("daily/2026-12-10'"),`${f} : ordre`);
  }
  // Les trois clés gaming passent par la route générique /news/:slug ; le cinéma
  // et la tech par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  assert.ok(routes.includes('path="/news/:slug"'),'route générique des actus gaming');
  assert.ok(routes.includes('path="/news/pgc-2026-finale-istanbul-13-decembre"'),'route explicite du PGC');
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-13.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-13'"),'smoke : clés de l’édition');
});

test('contenus : PGC, palmarès des Game Awards, Silver Palace, Tantara et Astra',()=>{
  const pgc=stories['pgc-2026-finale-istanbul-13-decembre'];
  assert.equal(pgc.sourceUrl,'https://pubgesports.com/en/news/10109');
  assert.match(pgc.dek,/13 décembre/);
  assert.match(pgc.p1,/Huit équipes/);
  assert.match(pgc.p2,/S2G/);
  assert.match(pgc.p3,/1,31 million/);
  // L'horaire officiel est en UTC : la conversion vers Alger est dite.
  assert.match(pgc.p4,/9 h UTC/);
  assert.match(pgc.p4,/vainqueur n’est pas connu/,'aucun résultat inventé');
  const pgcMedia=getArticleTrailerEntry('pgc-2026-finale-istanbul-13-decembre');
  assert.equal(pgcMedia.items[0].id,'cIMFXMK4NLk');
  assert.equal(pgcMedia.items[0].channel,'PUBG: BATTLEGROUNDS');
  assert.equal(pgcMedia.items[0].kind,'replay','diffusion, pas une bande-annonce');
  assert.ok(!pgcMedia.pending,'une vidéo vérifiée ne porte pas de mention d’absence');

  const tga=stories['the-game-awards-2026-palmares-11-decembre'];
  assert.equal(tga.sourceUrl,'https://thegameawards.com/winners');
  assert.match(tga.dek,/huit trophées/);
  assert.match(tga.p1,/Manni L\. Perez/);
  assert.match(tga.p2,/Ocarina of Time/);
  assert.match(tga.p4,/trente et quelques/,'périmètre du contrôle dit');
  const tgaMedia=getArticleTrailerEntry('the-game-awards-2026-palmares-11-decembre');
  assert.equal(tgaMedia.items[0].id,'2BzzL39yxYU');
  assert.equal(tgaMedia.items[0].channel,'The Game Awards');
  assert.equal(tgaMedia.items[0].kind,'replay','diffusion, pas une bande-annonce');

  const sp=stories['silver-palace-lancement-mondial-14-decembre'];
  assert.match(sp.sourceUrl,/silverpalace\.elementagames\.com/);
  assert.match(sp.p3,/35 millions/);
  assert.match(sp.p3,/3 h UTC/);
  assert.match(sp.p2,/douze langues/);
  // Le jeu n'est pas localisé en arabe : la réserve est écrite, pas contournée.
  assert.match(sp.p2,/pas l’arabe/);
  const spMedia=getArticleTrailerEntry('silver-palace-lancement-mondial-14-decembre');
  assert.equal(spMedia.items[0].id,'HzGn6Ywz0Sk');
  assert.equal(spMedia.items[0].channel,'Silver Palace');
  assert.equal(spMedia.items[0].kind,'presentation');

  const ta=stories['cinema/tantara-netflix-trois-parties-13-decembre'];
  assert.match(ta.sourceUrl,/about\.netflix\.com/);
  assert.match(ta.p3,/9 h à Alger/);
  assert.match(ta.p3,/19\+/);
  // Le découpage en trois parties est une déduction : elle est annoncée.
  assert.match(ta.p4,/nous les déduisons/);
  const taMedia=getArticleTrailerEntry('cinema/tantara-netflix-trois-parties-13-decembre');
  assert.equal(taMedia.items[0].id,'jotnnMcKTBU');
  assert.equal(taMedia.items[0].channel,'Netflix K-Content');

  const as=stories['tech/gpt-6-3-astra-openai-11-decembre'];
  assert.match(as.sourceUrl,/openai\.com/);
  assert.match(as.p1,/67,3/);
  assert.match(as.p1,/Terminal-Bench 4\.1/);
  assert.match(as.p3,/90 %/);
  assert.match(as.p4,/propres bancs/);
  const asMedia=getArticleTrailerEntry('tech/gpt-6-3-astra-openai-11-decembre');
  assert.equal(asMedia.items[0].id,'DqJv5m-Tr6s');
  assert.equal(asMedia.items[0].channel,'OpenAI');
  assert.equal(asMedia.items[0].kind,'presentation');
  assert.ok(!asMedia.pending,'le film de lancement remplace la mention d’absence');
});

test('traductions : les faits du jour ne bougent pas d’une langue à l’autre',()=>{
  assert.match(pgcEn.dek,/13 December/);
  assert.match(pgcEn.p3,/\$1\.5 million/);
  assert.match(pgcEn.p4,/09:00 UTC/);
  assert.match(pgcAr.p2,/S2G/);
  assert.match(pgcAr.p3,/1,31/);
  assert.match(tgaEn.p1,/Manni L\. Perez/);
  assert.match(tgaEn.p2,/Ocarina of Time/);
  assert.match(tgaAr.dek,/Ocarina of Time/);
  assert.match(tgaAr.p1,/ثماني جوائز/);
  assert.match(silverEn.p3,/35 million/);
  assert.match(silverEn.p2,/not Arabic/);
  assert.match(silverAr.p3,/35 مليون/);
  assert.match(tantaraEn.p3,/19\+/);
  assert.match(tantaraAr.dek,/22/);
  assert.match(astraEn.p1,/67\.3%/);
  assert.match(astraEn.p3,/90%/);
  assert.match(astraAr.p2,/gpt-6\.3-astra/);
  // Les noms propres restent en alphabet latin dans la version arabe.
  assert.match(pgcAr.imageAlt,/PUBG Global Championship 2026/);
  assert.match(astraAr.credit,/OpenAI/);
});
