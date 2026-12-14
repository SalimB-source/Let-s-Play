import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec14 from '../src/news/daily/2026-12-14.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import frostpunkEn from '../src/news/localized/en/frostpunk-2-the-surge-14-decembre.js';
import frostpunkAr from '../src/news/localized/ar/frostpunk-2-the-surge-14-decembre.js';
import mhEn from '../src/news/localized/en/monster-hunter-wilds-ascendance-fin-beta-15-decembre.js';
import mhAr from '../src/news/localized/ar/monster-hunter-wilds-ascendance-fin-beta-15-decembre.js';
import poeEn from '../src/news/localized/en/path-of-exile-2-958-000-joueurs-14-decembre.js';
import poeAr from '../src/news/localized/ar/path-of-exile-2-958-000-joueurs-14-decembre.js';
import glgEn from '../src/news/localized/en/cinema/girls-like-girls-netflix-14-decembre.js';
import glgAr from '../src/news/localized/ar/cinema/girls-like-girls-netflix-14-decembre.js';
import waEn from '../src/news/localized/en/tech/whatsapp-agents-ia-restriction-14-decembre.js';
import waAr from '../src/news/localized/ar/tech/whatsapp-agents-ia-restriction-14-decembre.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec14.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 14 décembre : cinq articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec14.editionDate,'14.12.2026');
  assert.equal(dec14.editionIsoDate,'2026-12-14');
  assert.equal(dec14.dailyNewsListing.length,5);
  assert.equal(dec14.gamingNews.length,3);
  // L'extension sort le jour même : c'est elle qui ouvre l'édition, les autres
  // sujets étant datés (bêta qui se referme le 14, pic relevé le 14, fenêtre
  // Netflix du 14, règle appliquée le 14).
  assert.deepEqual(keys,[
    'frostpunk-2-the-surge-14-decembre',
    'monster-hunter-wilds-ascendance-fin-beta-15-decembre',
    'path-of-exile-2-958-000-joueurs-14-decembre',
    'cinema/girls-like-girls-netflix-14-decembre',
    'tech/whatsapp-agents-ia-restriction-14-decembre',
  ]);
  assert.equal(dec14.dailyNewsListing[0].to,'/news/frostpunk-2-the-surge-14-decembre','la une de l’accueil et du hub');
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'14.12.2026',key);
    assert.equal(s.sourceDate,'2026-12-14',key);
    // Les cinq sources du jour sont officielles : elles sont liées en pied
    // d'article par la MÊME fonction que le rendu.
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec14.dailySeoEntries[`/news/${key}`]);
    assert.equal(seo[`/news/${key}`].published,'2026-12-14',key);
    assert.equal(s.image,s.thumbnail,key);
    // Comme le 13.12, les cinq actus illustrent leur sujet avec la miniature de
    // la vidéo officielle (i.ytimg.com) ; le visuel éditorial local reste le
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

test('édition du 14 en une, archives du 13 conservées',()=>{
  assert.ok(read('src/pages/Home.jsx').includes("from '../news/daily/2026-12-14'"),'Home');
  assert.ok(read('src/pages/News.jsx').includes("from 'virtual:latest-published-news'"),'News : édition publiée sélectionnée automatiquement');
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/pages/TechNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-14'"),`${f} : édition du 14`);
    assert.ok(text.indexOf("daily/2026-12-14'")<text.indexOf("daily/2026-12-13'"),`${f} : ordre`);
  }
  // Les trois clés gaming passent par la route générique /news/:slug ; le cinéma
  // et la tech par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  assert.ok(routes.includes('path="/news/:slug"'),'route générique des actus gaming');
  assert.ok(routes.includes('path="/news/frostpunk-2-the-surge-14-decembre"'),'route explicite de Frostpunk 2');
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-14.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-14'"),'smoke : clés de l’édition');
});

test('contenus : The Surge, bêta d’Ascendance, Path of Exile 2, Girls Like Girls et WhatsApp',()=>{
  const fp=stories['frostpunk-2-the-surge-14-decembre'];
  assert.match(fp.sourceUrl,/store\.steampowered\.com/);
  assert.match(fp.p1,/1899/);
  assert.match(fp.p1,/Titan/);
  assert.match(fp.p2,/Highbrows/);
  assert.match(fp.p2,/Nellie Monrogue/);
  assert.match(fp.p3,/12,99 dollars/);
  assert.match(fp.p4,/pas d’une partie jouée/,'aucun test de jeu inventé');
  const fpMedia=getArticleTrailerEntry('frostpunk-2-the-surge-14-decembre');
  assert.equal(fpMedia.items[0].id,'QW_7oiMLM6o');
  assert.equal(fpMedia.items[0].channel,'11 bit studios');
  assert.equal(fpMedia.items[0].kind,'trailer');
  assert.ok(!fpMedia.pending,'une vidéo vérifiée ne porte pas de mention d’absence');

  const mh=stories['monster-hunter-wilds-ascendance-fin-beta-15-decembre'];
  assert.match(mh.sourceUrl,/monsterhunter\.com/);
  assert.match(mh.p1,/Araketa/);
  assert.match(mh.p1,/Teostra/);
  assert.match(mh.p3,/20 h 59 PST/);
  assert.match(mh.p3,/5 h 59 à Alger/);
  assert.match(mh.p4,/Switch 2 n’est pas incluse/);
  const mhMedia=getArticleTrailerEntry('monster-hunter-wilds-ascendance-fin-beta-15-decembre');
  assert.equal(mhMedia.items[0].id,'BaE1Tcs3xnE');
  assert.equal(mhMedia.items[0].channel,'Monster Hunter');
  assert.equal(mhMedia.items[0].kind,'trailer');

  const poe=stories['path-of-exile-2-958-000-joueurs-14-decembre'];
  assert.equal(poe.sourceUrl,'https://pathofexile2.com/fullrelease');
  assert.match(poe.dek,/958/);
  assert.match(poe.p1,/19 h UTC/);
  assert.match(poe.p2,/Conquerors of Wraeclast/);
  // Le total est déclaré par l'éditeur : la réserve est écrite, pas contournée.
  assert.match(poe.p4,/déclarée par l’éditeur|est déclaré par l’éditeur/);
  const poeMedia=getArticleTrailerEntry('path-of-exile-2-958-000-joueurs-14-decembre');
  assert.equal(poeMedia.items[0].id,'NpK-q2hoazc');
  assert.equal(poeMedia.items[0].channel,'Path of Exile');

  const glg=stories['cinema/girls-like-girls-netflix-14-decembre'];
  assert.match(glg.sourceUrl,/netflix\.com\/title/);
  assert.match(glg.p1,/Hayley Kiyoko/);
  assert.match(glg.p1,/Maya da Costa/);
  assert.match(glg.p2,/95 minutes/);
  // La date vaut pour les États-Unis : la réserve est dite.
  assert.match(glg.p4,/calendrier américain/);
  assert.match(glg.p4,/Algérie/);
  const glgMedia=getArticleTrailerEntry('cinema/girls-like-girls-netflix-14-decembre');
  assert.equal(glgMedia.items[0].id,'ZC1kEknG2ro');
  assert.equal(glgMedia.items[0].channel,'Focus Features');
  assert.equal(glgMedia.items[0].kind,'trailer');

  const wa=stories['tech/whatsapp-agents-ia-restriction-14-decembre'];
  assert.match(wa.sourceUrl,/facebook\.com\/legal\/Meta-Terms-for-WhatsApp-Business-Platform/);
  assert.match(wa.p1,/4\.7/);
  assert.match(wa.p1,/15 janvier 2026/);
  assert.match(wa.p2,/Instinct/);
  assert.match(wa.p2,/Twin/);
  assert.match(wa.p2,/restent autorisées/,'les entreprises servies par l’IA ne sont pas confondues avec les agents');
  assert.match(wa.p3,/Espace économique européen/);
  const waMedia=getArticleTrailerEntry('tech/whatsapp-agents-ia-restriction-14-decembre');
  assert.equal(waMedia.items[0].id,'We8BTITLvb4');
  assert.equal(waMedia.items[0].channel,'Muse');
  assert.equal(waMedia.items[0].kind,'presentation');
  assert.ok(!waMedia.pending,'la présentation de Muse remplace la mention d’absence');
});

test('traductions : les faits du jour ne bougent pas d’une langue à l’autre',()=>{
  assert.match(frostpunkEn.dek,/14 December/);
  assert.match(frostpunkEn.p3,/\$12\.99/);
  assert.match(frostpunkEn.p1,/1899/);
  assert.match(frostpunkAr.p3,/12,99/);
  assert.match(frostpunkAr.p2,/تسلا/);
  assert.match(mhEn.p3,/8:59 PM PST/);
  assert.match(mhEn.p4,/Switch 2/);
  assert.match(mhAr.p3,/20:59/);
  assert.match(poeEn.p1,/11 December 2026/);
  assert.match(poeEn.p3,/958,000/);
  assert.match(poeAr.p1,/1\.0/);
  assert.match(glgEn.p3,/19 June 2026/);
  assert.match(glgEn.p4,/US calendar/);
  assert.match(glgAr.dek,/14 ديسمبر/);
  assert.match(waEn.p1,/4\.7/);
  assert.match(waEn.p3,/European Economic Area/);
  assert.match(waAr.p1,/ChatGPT/);
  // Les noms propres restent en alphabet latin dans la version arabe.
  assert.match(waAr.imageAlt,/Muse/);
  assert.match(glgAr.credit,/Focus Features/);
  assert.match(frostpunkAr.credit,/11 bit studios/);
});
