import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as dec08 from '../src/news/daily/2026-12-08.js';
import {dailySeoEntries as seo} from '../src/news/daily/seo-index.js';
import {articleFooterSource,officialSourceUrl} from '../src/lib/articleSources.js';
import {getArticleTrailerEntry} from '../src/articleTrailers.js';
import dragonwildsEn from '../src/news/localized/en/dragonwilds-luminance-8-decembre.js';
import dragonwildsAr from '../src/news/localized/ar/dragonwilds-luminance-8-decembre.js';
const read=(f)=>fs.readFileSync(f,'utf8');
const stories=dec08.dailyStories;
const keys=Object.keys(stories);
const FIELDS=['lead','intro','p1','p2','p3','p4','takeText'];

test('édition du 8 décembre : cinq articles sourcés, SEO, sitemap et médias',()=>{
  assert.equal(dec08.editionDate,'08.12.2026');
  assert.equal(dec08.editionIsoDate,'2026-12-08');
  assert.equal(dec08.dailyNewsListing.length,5);
  assert.equal(dec08.gamingNews.length,3);
  assert.deepEqual(keys,[
    'dragonwilds-luminance-8-decembre',
    'minecraft-deep-freeze-8-decembre',
    'vr-games-showcase-hiver-2026',
    'cinema/only-murders-in-london-saison-6-8-decembre',
    'tech/contexte-interoperable-agents-7-decembre',
  ]);
  for(const [key,s] of Object.entries(stories)){
    assert.equal(s.date,'08.12.2026',key);
    assert.ok(s.sourceDate<='2026-12-08',key);
    // Les cinq sources du jour sont officielles : elles sont donc liées en
    // pied d'article, via la MÊME fonction que le rendu.
    assert.equal(articleFooterSource(s)?.href,s.sourceUrl,`${key} : source officielle liée`);
    assert.equal(officialSourceUrl(s.sourceUrl),s.sourceUrl,`${key} : domaine relu`);
    assert.deepEqual(seo[`/news/${key}`],dec08.dailySeoEntries[`/news/${key}`]);
    assert.equal(s.image,s.thumbnail,key);
    assert.equal(seo[`/news/${key}`].published,'2026-12-08',key);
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

test('édition du 8 en une, archives du 7 conservées',()=>{
  assert.ok(read('src/pages/Home.jsx').includes("from '../news/daily/2026-12-08'"),'Home');
  assert.ok(read('src/pages/News.jsx').includes("from 'virtual:latest-published-news'"),'News : édition publiée sélectionnée automatiquement');
  for(const f of ['src/pages/CurrentNews.jsx','src/pages/AllNews.jsx','src/pages/GamingNews.jsx','src/pages/CinemaNews.jsx','src/search/searchIndex.js']){
    const text=read(f);
    assert.ok(text.includes("daily/2026-12-08'"),`${f} : édition du 8`);
    assert.ok(text.indexOf("daily/2026-12-08'")<text.indexOf("daily/2026-12-07'"),`${f} : ordre`);
  }
  // Le hub tech garde la dernière édition qui publie une actu tech (le 02) en
  // tête de son « Mis à jour le », mais liste l'actu du 08 en premier.
  const tech=read('src/pages/TechNews.jsx');
  assert.ok(tech.includes("daily/2026-12-08'"),'TechNews : édition du 8 listée');
  assert.ok(tech.indexOf("daily/2026-12-08'")<tech.indexOf("daily/2026-12-02'"),'TechNews : actu du 8 en tête');
  // Les trois clés gaming reçoivent une route explicite ; le cinéma et la tech
  // passent par /news/cinema/:slug et /news/tech/:slug.
  const routes=read('src/main.jsx');
  for(const key of ['dragonwilds-luminance-8-decembre','minecraft-deep-freeze-8-decembre','vr-games-showcase-hiver-2026']){
    assert.ok(routes.includes(`path="/news/${key}"`),`route explicite : ${key}`);
  }
  assert.ok(read('scripts/daily-news-check.mjs').includes("'../src/news/daily/2026-12-08.js'"),'contrôle : édition courante');
  assert.ok(read('scripts/daily-news-smoke.jsx').includes("'2026-12-08'"),'smoke : clés de l’édition');
});

test('Dragonwilds : description du visuel et référence aux elfes dans les trois langues',()=>{
  const dw=stories['dragonwilds-luminance-8-decembre'];
  assert.match(dw.imageAlt,/aventuriers.*dragons/);
  assert.match(dragonwildsEn.imageAlt,/adventurers.*dragons/);
  assert.match(dragonwildsAr.imageAlt,/مغامرون.*تنانين/);
  assert.match(dragonwildsAr.accent,/الإلف/);
  assert.match(dragonwildsAr.p1,/للإلف/);
  assert.doesNotMatch(`${dragonwildsAr.accent} ${dragonwildsAr.p1}`,/الآلاف/);
});

test('contenus : Luminance, Deep Freeze, showcase, Only Murders et la lettre du 7',()=>{
  const dw=stories['dragonwilds-luminance-8-decembre'];
  assert.equal(dw.sourceUrl,'https://dragonwilds.runescape.com/news/luminance-preview');
  assert.match(dw.dek,/gratuite/);
  assert.match(dw.dek,/Disgleiried/);
  assert.match(dw.p1,/Elowyn/);
  assert.match(dw.p3,/songstones/);
  assert.match(dw.p4,/Prayer/);
  // La mise à jour est présentée comme gratuite et accessible tôt : pas de
  // conditionnement à la fin du contenu.
  assert.match(dw.p4,/enterrant des os/);
  const dwMedia=getArticleTrailerEntry('dragonwilds-luminance-8-decembre');
  assert.equal(dwMedia.items[0].id,'ROqApD00Zak');
  assert.equal(dwMedia.items[0].channel,'RuneScape: Dragonwilds');
  assert.ok(dwMedia.items[0].verified);

  const mc=stories['minecraft-deep-freeze-8-decembre'];
  assert.equal(mc.sourceUrl,'https://www.minecraft.net/en-us/article/deep-freeze-official-release-date');
  assert.match(mc.p1,/frostbite/);
  assert.match(mc.p2,/glace fragile/);
  assert.match(mc.p3,/calcite/);
  assert.match(mc.p4,/Hyper Potions/);
  // Mojang ne donne ni heure ni numéro de version : rien ne doit les inventer.
  assert.doesNotMatch(JSON.stringify(mc),/26\.70|26\.4\b/,'aucun numéro de version inventé');
  // Pas de bande-annonce officielle vérifiée : mention d'absence, pas d'ID.
  const mcMedia=getArticleTrailerEntry('minecraft-deep-freeze-8-decembre');
  assert.equal(mcMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(mcMedia.pending.length>40,'absence de vidéo explicitée');

  const vr=stories['vr-games-showcase-hiver-2026'];
  assert.equal(vr.sourceUrl,'https://vrgamesshowcase.com/news/vr-games-showcase-winter-2027/');
  assert.match(vr.p1,/Into the Dead/);
  assert.match(vr.p2,/pré-show/);
  assert.match(vr.p3,/20 h à Paris/);
  // Les « sorties surprises » ne sont pas nommées d'avance.
  assert.match(vr.p4,/surprises/);
  assert.doesNotMatch(vr.p1,/annonce surprise : /,'aucune surprise devinée');
  const vrMedia=getArticleTrailerEntry('vr-games-showcase-hiver-2026');
  assert.equal(vrMedia.items[0].id,'14EU2QlDNPs');
  assert.equal(vrMedia.items[0].channel,'VR Games Showcase');

  const om=stories['cinema/only-murders-in-london-saison-6-8-decembre'];
  assert.match(om.sourceUrl,/^https:\/\/press\.disney\.co\.uk\//);
  assert.match(om.p1,/26 janvier 2027/);
  assert.match(om.p2,/Cinda Canning/);
  assert.match(om.p3,/Olivia Colman/);
  // Le communiqué ne dit rien du catalogue algérien : l'article doit le dire.
  assert.match(om.p4,/catalogue algérien/);
  const omMedia=getArticleTrailerEntry('cinema/only-murders-in-london-saison-6-8-decembre');
  assert.equal(omMedia.items[0].id,'Pqb80zv19V4');
  assert.equal(omMedia.items[0].channel,'Hulu');
  assert.equal(omMedia.items[1].channel,'Disney Plus UK');

  const tech=stories['tech/contexte-interoperable-agents-7-decembre'];
  assert.equal(tech.sourceUrl,'https://interoperable-context.org/letter');
  assert.match(tech.p1,/contexte/);
  assert.match(tech.p3,/Anthropic/);
  assert.match(tech.p3,/Vercel/);
  // La lettre ne fixe ni calendrier ni gouvernance : l'article ne doit pas
  // annoncer de protocole livré.
  assert.match(tech.p3,/ni calendrier/);
  assert.doesNotMatch(JSON.stringify(tech),/protocole (est |a été )?(livré|publié)/i,'engagement, pas protocole livré');
  const techMedia=getArticleTrailerEntry('tech/contexte-interoperable-agents-7-decembre');
  assert.equal(techMedia.items.length,0,'aucune vidéo non vérifiée');
  assert.ok(techMedia.pending.length>40,'absence de vidéo explicitée');
});
