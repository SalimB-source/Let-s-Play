import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('Ninja : trois peintures chargées et niveaux/mots-clés corrects dans les vraies fiches', { timeout: 90000 }, async () => {
 const vite = await createServer({logLevel:'silent',server:{host:'0.0.0.0',port:0},plugins:[{name:'ninja-test',configureServer(server){
  server.middlewares.use(async(req,res,next)=>{
   if(!req.url?.endsWith('/__ninja-test__')) return next();
   try {
    const html=await server.transformIndexHtml(req.url,`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#15121a"><div id="root"></div><script type="module">
     import React from 'react';import{createRoot}from'react-dom/client';import{HoverCardPreview}from'/src/games/RpgDuelPage.jsx';import{cardById}from'/src/games/rpgCards.js';
     const carte=cardById('le-ninja-de-la-vengeance');
     createRoot(document.getElementById('root')).render(React.createElement('main',{className:'rpg-battle',style:{display:'flex',flexWrap:'wrap',gap:20}},...[1,2,3].map(n=>React.createElement('section',{'data-niveau':n,style:{width:320}},React.createElement(HoverCardPreview,{carte,variante:'catalogue',style:{position:'relative',width:'100%',maxHeight:'none',gridTemplateColumns:'1fr',boxSizing:'border-box',animation:'none'},entite:{carteId:carte.id,niveauEvolution:n,atk:n+1,pv:n===3?4:3,infiltration:n>1,volDeVie:n===3,coupCritique:n===3?{chance:.08,fois:2}:null}})))));
    </script></body></html>`);
    res.setHeader('content-type','text/html');res.end(html);
   }catch(err){next(err);}
  });
 }}]});
 let browser;
 try {
  await vite.listen();
  browser=await puppeteer.launch({executablePath:await chromium.executablePath(),args:chromium.args,headless:true});
  const page=await browser.newPage();
  for(const width of [390,1200]){
   await page.setViewport({width,height:1000});
   await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__ninja-test__`,{waitUntil:'networkidle0'});
   await page.waitForSelector('[data-niveau="3"] .rpg-evolution-niveau');
   const formes=await page.evaluate(()=>[...document.querySelectorAll('section[data-niveau]')].map(el=>{
    const image=el.querySelector('.rpg-hover-card-preview__face > img');
    return {niveau:el.querySelector('.rpg-evolution-niveau')?.textContent??null,src:image.src,chargee:image.complete&&image.naturalWidth===768,mots:[...el.querySelectorAll('.rpg-hover-card-preview__face [data-effet]')].map(e=>e.dataset.effet).sort(),texte:el.textContent};
   }));
   for(let i=0;i<3;i++){
    assert.equal(formes[i].niveau,i?`Niv. ${i+1}`:null);assert.ok(formes[i].chargee,formes[i].src);
    assert.match(formes[i].src,new RegExp(`le-ninja-de-la-vengeance${i?'-niveau-'+(i+1):''}\\.jpg`));
   }
   assert.equal(new Set(formes.map(f=>f.src)).size,3);
   assert.deepEqual(formes.map(f=>f.mots),[[],['infiltration'],['coupCritique','infiltration','volDeVie']]);
   assert.match(formes[2].texte,/Vol de vie/); assert.match(formes[2].texte,/Coup critique/);
   // Optional local visual inspection, never required to run the test.
   if(process.env.NINJA_SCREENSHOT && width===1200) await page.screenshot({path:process.env.NINJA_SCREENSHOT,fullPage:true});
  }
  await page.close();
 }finally{await browser?.close();await vite.close();}
});
