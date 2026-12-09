import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec09 from '../src/news/daily/2026-12-09.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import ridersEn from '../src/news/localized/en/riders-republic-switch-2-9-decembre.js';
import ridersAr from '../src/news/localized/ar/riders-republic-switch-2-9-decembre.js';
import arkheronEn from '../src/news/localized/en/arkheron-bonfire-fermeture-9-decembre.js';
import maxtonAr from '../src/news/localized/ar/cinema/maxton-hall-saison-3-final-9-decembre.js';
import anthropicEn from '../src/news/localized/en/tech/anthropic-usage-policy-cryptanalyse-8-decembre.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec09.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 9 décembre : quatre articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec09.editionDate,'09.12.2026');
  assert.equal(dec09.editionIsoDate,'2026-12-09');
  assert.equal(dec09.dailyNewsListing.length,4);
  assert.equal(dec09.gamingNews.length,2);
  assert.deepEqual(keys,[
    'riders-republic-switch-2-9-decembre',
    'arkheron-bonfire-fermeture-9-decembre',
    'cinema/maxton-hall-saison-3-final-9-decembre',
    'tech/anthropic-usage-policy-cryptanalyse-8-decembre',
  ]);
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'09.12.2026',key);
    assert.equal(s.sourceDate,'2026-12-09',key);
    // Les quatre sources du jour sont officielles : elles sont liées en pied
    // d'article par la MÊME fonction que le rendu.
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec09.dailySeoEntries[`/news/${key}`]);
    assert.equal(seo[`/news/${key}`].published,'2026-12-09',key);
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
      // La carte des hubs reprend `accent` : elle doit tenir, elle aussi.
      assert.ok(fields.title.length+1+fields.accent.length<=40,`${lang}/${key} : titre complet`);
      if(lang==='ar') assert.match(`${fields.title} ${fields.p1}`,/[\u0600-\u06FF]/,'ar : caractères arabes');
      else assert.doesNotMatch(fields.title,/[\u0600-\u06FF]/,'en : pas de caractères arabes');
    }
  }
});

test('édition du 9 en une, archives du 8 conservées',()=>{
  assert.ok(read('src/pages/Home.jsx').includes("from '../news/daily/2026-12-09'"),'Home');
  assert.ok(read('src/pages/News.jsx').includes("from 'virtual:latest-published-news'"),'News : édition publiée sélectionnée automatiquement');
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-09'"),`${f} : édition du 9`);
    assert.ok(text.indexOf("daily/2026-12-09'")<text.indexOf("daily/2026-12-08'"),`${f} : ordre`);
  }
  // Les deux clés gaming reçoivent une route explicite ; le cinéma et la tech
  // passent par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  for(const key of ['riders-republic-switch-2-9-decembre','arkheron-bonfire-fermeture-9-decembre']){
    assert.ok(routes.includes(`path="/news/${key}"`),`route explicite : ${key}`);
  }
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-09.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-09'"),'smoke : clés de l’édition');
});

test('contenus : Riders Republic, Arkheron, Maxton Hall et la politique d’Anthropic',()=>{
  const rr=stories['riders-republic-switch-2-9-decembre'];
  assert.equal(rr.sourceUrl,'https://news.ubisoft.com/en-us/article/7g0kbRirX5WXZFJrDHx186/riders-republic-coming-to-nintendo-switch-2-hosts-free-weekend-premieres-henri-pfr-ingame-concert-and-more-to-celebrate-5th-anniversary');
  assert.match(rr.dek,/Switch 2/);
  assert.match(rr.p1,/Nomad/);
  assert.match(rr.p2,/saisonnière/);
  // Le prix n'est pas annoncé : rien ne doit le fabriquer.
  assert.doesNotMatch(JSON.stringify(rr),/39,99|39\.99/,'aucun prix inventé');
  const rrMedia=getArticleTrailerEntry('riders-republic-switch-2-9-decembre');
  assert.equal(rrMedia.items[0].id,'jVJoNF8RRqE');
  assert.equal(rrMedia.items[0].channel,'Ubisoft');
  assert.ok(rrMedia.items[0].verified);
  assert.equal(rrMedia.items[1].id,'CnmosNYLipI','saison 21 : seconde vidéo officielle');

  const ak=stories['arkheron-bonfire-fermeture-9-decembre'];
  assert.equal(ak.sourceUrl,'https://www.arkheron.com/en_US/news/a-farewell-to-the-arkheron-community/');
  assert.match(ak.lead,/27 novembre/);
  assert.match(ak.p1,/rembourser/);
  assert.match(ak.p3,/Derus/);
  assert.match(ak.p4,/Spires/);
  // Aucun processus de remboursement n'est ouvert : la date de fermeture n'est
  // pas présentée comme une échéance de demande.
  assert.match(ak.p4,/aucun processus de remboursement/);
  const akMedia=getArticleTrailerEntry('arkheron-bonfire-fermeture-9-decembre');
  assert.equal(akMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(akMedia.pending.length>40,'absence de vidéo explicitée');

  const mh=stories['cinema/maxton-hall-saison-3-final-9-decembre'];
  assert.equal(mh.sourceUrl,'https://www.aboutamazon.com/news/entertainment/maxton-hall-prime-video');
  assert.match(mh.dek,/23 décembre/);
  assert.match(mh.p3,/Harriet Herbig-Matten/);
  // Amazon ne donne pas d'heure de mise en ligne : le texte le dit.
  assert.match(mh.p4,/pas d’heure/);
  const mhMedia=getArticleTrailerEntry('cinema/maxton-hall-saison-3-final-9-decembre');
  assert.equal(mhMedia.items[0].id,'DT_0VPfvDko');
  assert.equal(mhMedia.items[0].channel,'Prime Video');
  assert.ok(mhMedia.items[0].verified);

  const an=stories['tech/anthropic-usage-policy-cryptanalyse-8-decembre'];
  assert.equal(an.sourceUrl,'https://claude.com/changelog/cyber-safeguards-cryptanalysis');
  assert.match(an.p1,/post-quantiques/);
  assert.match(an.p2,/0,006/);
  assert.match(an.p2,/tous les clients/);
  // L'actu est datée du 8, publiée le 9 : la nuance est dite.
  assert.match(an.lead,/8 décembre/);
  const anMedia=getArticleTrailerEntry('tech/anthropic-usage-policy-cryptanalyse-8-decembre');
  assert.equal(anMedia.items.length,0);
  assert.ok(anMedia.pending.length>40,'absence de vidéo explicitée pour la tech');
});

test('traductions : les faits du jour ne bougent pas d’une langue à l’autre',()=>{
  assert.match(ridersEn.dek,/Nintendo Switch 2/);
  assert.match(ridersEn.p1,/Nomad/);
  assert.match(ridersAr.dek,/Switch 2/);
  assert.match(ridersAr.p1,/Nomad/);
  assert.match(arkheronEn.quoteBy,/7 DECEMBER 2026/);
  assert.match(arkheronEn.p1,/Supporter Edition/);
  assert.match(maxtonAr.dek,/23 ديسمبر/);
  assert.match(maxtonAr.p3,/Harriet Herbig-Matten/);
  assert.match(anthropicEn.p2,/0\.006%/);
  assert.match(anthropicEn.p1,/post-quantum/);
  // Les noms propres restent en alphabet latin dans la version arabe.
  assert.match(maxtonAr.imageAlt,/Marienburg/);
  assert.match(ridersAr.credit,/Ubisoft/);
});
