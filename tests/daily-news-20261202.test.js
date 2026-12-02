import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec02 from '../src/news/daily/2026-12-02.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec02.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 2 décembre : cinq articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec02.editionDate,'02.12.2026');
  assert.equal(dec02.editionIsoDate,'2026-12-02');
  assert.equal(dec02.dailyNewsListing.length,5);
  assert.equal(dec02.gamingNews.length,3);
  assert.deepEqual(keys,[
    'gta-6-time-meilleur-jeu-2026-2-decembre',
    'game-awards-players-voice-ps-blog-votes-2-decembre',
    'rayman-legends-retold-horaires-3-decembre',
    'cinema/in-a-holidaze-netflix-2-decembre',
    'tech/cellgemma-deepmind-1-decembre',
  ]);
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'02.12.2026',key);
    assert.ok(s.sourceDate<='2026-12-02',key);
    // TIME est un média : sa source reste dans les métadonnées, sans lien de
    // pied de page — seules les sources officielles y sont liées.
    if(key==='gta-6-time-meilleur-jeu-2026-2-decembre'){
      assert.equal(articleFooterSource(s),null,`${key} : média non lié en pied de page`);
      assert.equal(officialSourceUrl(s.sourceUrl),null,`${key} : média hors liste officielle`);
    } else {
      assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
      assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    }
    assert.deepEqual(seo[`/news/${key}`],dec02.dailySeoEntries[`/news/${key}`]);
    assert.equal(s.image,s.thumbnail,key);
    assert.equal(seo[`/news/${key}`].published,'2026-12-02',key);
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

test('édition du 2 en une, archives du 1er conservées',()=>{
  for(const p of ['Home','News']) assert.ok(read(`src/pages/${p}.jsx`).includes("from '../news/daily/2026-12-02'"),p);
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-02'"),`${f} : édition du 2`);
    assert.ok(text.indexOf("daily/2026-12-02'")<text.indexOf("daily/2026-12-01'"),`${f} : ordre`);
  }
  // Les trois clés gaming reçoivent une route explicite, comme aux éditions
  // précédentes ; le cinéma et la tech passent par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  for(const key of ['gta-6-time-meilleur-jeu-2026-2-decembre','game-awards-players-voice-ps-blog-votes-2-decembre','rayman-legends-retold-horaires-3-decembre']){
    assert.ok(routes.includes(`path="/news/${key}"`),`route explicite : ${key}`);
  }
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-02.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-02'"),'smoke : clés de l’édition');
});

test('contenus : classement TIME, deux votes, horaires Rayman',()=>{
  const time=stories['gta-6-time-meilleur-jeu-2026-2-decembre'];
  assert.equal(time.sourceDate,'2026-12-01');
  assert.equal(time.sourceUrl,'https://time.com/article/2026/12/01/the-10-best-video-games-of-2026/');
  assert.match(time.dek,/TIME/);
  assert.match(time.p1,/007 First Light/);
  assert.match(time.p1,/Cairn/);
  assert.match(time.p1,/Lego Batman/);
  // TIME signe un classement, pas un prix : rien ne doit le présenter comme un palmarès.
  assert.doesNotMatch(time.dek,/a (été )?(élu|primé)|remporte le prix/i,'classement, pas un prix');
  const timeMedia=getArticleTrailerEntry('gta-6-time-meilleur-jeu-2026-2-decembre');
  assert.equal(timeMedia.items[0].id,'rz1B4B2yBZY');
  assert.equal(timeMedia.items[0].channel,'Rockstar Games');
  assert.ok(timeMedia.items[0].verified);

  const awards=stories['game-awards-players-voice-ps-blog-votes-2-decembre'];
  assert.equal(awards.sourceUrl,'https://www.thegameawards.com/brackets/players-voice');
  assert.match(awards.dek,/3 décembre/);
  assert.match(awards.dek,/9 décembre/);
  assert.match(awards.p2,/dix-neuf catégories/);
  assert.match(awards.p3,/Wuthering Waves/);
  // Le premier tour est fermé ; le deuxième ouvre le 3 : aucune formulation ne doit annoncer un résultat.
  assert.doesNotMatch(JSON.stringify(awards),/a (remporté|gagné) le Players/i,'aucun résultat annoncé');
  const awardsMedia=getArticleTrailerEntry('game-awards-players-voice-ps-blog-votes-2-decembre');
  assert.equal(awardsMedia.items[0].id,'AT65e1odLKU');
  assert.equal(awardsMedia.items[0].channel,'The Game Awards');

  const rayman=stories['rayman-legends-retold-horaires-3-decembre'];
  assert.equal(rayman.sourceUrl,'https://www.ubisoft.com/en-us/games/rayman-legends-retold');
  assert.match(rayman.dek,/3 décembre/);
  assert.match(rayman.dek,/16 h UTC/);
  assert.match(rayman.p1,/Switch 2/);
  assert.match(rayman.p2,/39,99/);
  assert.match(rayman.p2,/Rayman Origins/);
  // Le slug voisin /news/rayman-legends-retold existe déjà : pas de collision de route.
  assert.doesNotMatch(JSON.stringify(keys),/^"rayman-legends-retold"$/);
  const raymanMedia=getArticleTrailerEntry('rayman-legends-retold-horaires-3-decembre');
  assert.equal(raymanMedia.items[0].id,'hXLrSLQVv9w');
  assert.equal(raymanMedia.items[0].channel,'Ubisoft');

  const film=stories['cinema/in-a-holidaze-netflix-2-decembre'];
  assert.equal(film.sourceUrl,'https://www.netflix.com/title/81901411');
  assert.match(film.dek,/2 décembre/);
  assert.match(film.p1,/Maddie Ziegler/);
  assert.match(film.p2,/Tiffany Paulsen/);
  const filmMedia=getArticleTrailerEntry('cinema/in-a-holidaze-netflix-2-decembre');
  assert.equal(filmMedia.items[0].id,'5f1H5Rk9l4o');
  assert.equal(filmMedia.items[0].channel,'Netflix');

  const cell=stories['tech/cellgemma-deepmind-1-decembre'];
  assert.equal(cell.sourceUrl,'https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/');
  assert.match(cell.dek,/Apache 2.0/);
  assert.match(cell.p1,/564 millions/);
  // Le résultat est in vitro : pas de traitement présenté comme disponible.
  assert.match(cell.p4,/in vitro/);
  assert.doesNotMatch(JSON.stringify(cell),/guér|traitement approuvé|essai clinique réussi/i,'preuve de concept, pas un traitement');
  const cellMedia=getArticleTrailerEntry('tech/cellgemma-deepmind-1-decembre');
  assert.equal(cellMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(cellMedia.pending.length>40,'absence de vidéo explicitée');
});
