import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('Ounès : trois peintures chargées et niveaux/mots-clés corrects dans les vraies fiches', { timeout: 90000 }, async () => {
 const vite = await createServer({logLevel:'silent',server:{host:'0.0.0.0',port:0},plugins:[{name:'ounes-test',configureServer(server){
  server.middlewares.use(async(req,res,next)=>{
   if(!req.url?.endsWith('/__ounes-test__')) return next();
   try {
    const html=await server.transformIndexHtml(req.url,`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#15121a"><div id="root"></div><script type="module">
     import React from 'react';import{createRoot}from'react-dom/client';import{HoverCardPreview}from'/src/games/RpgDuelPage.jsx';import{cardById}from'/src/games/rpgCards.js';
     const carte=cardById('ounes-le-berger-des-ames');
     createRoot(document.getElementById('root')).render(React.createElement('main',{className:'rpg-battle',style:{display:'flex',flexWrap:'wrap',gap:20}},...[1,2,3].map(n=>React.createElement('section',{'data-niveau':n,style:{width:320}},React.createElement(HoverCardPreview,{carte,variante:'catalogue',style:{position:'relative',width:'100%',maxHeight:'none',gridTemplateColumns:'1fr',boxSizing:'border-box',animation:'none'},entite:{carteId:carte.id,niveauEvolution:n,atk:n+1,pv:n,infiltration:n>1,tribut:n===3?2:1}})))));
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
   await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__ounes-test__`,{waitUntil:'networkidle0'});
   await page.waitForSelector('[data-niveau="3"] .rpg-evolution-niveau');
   const formes=await page.evaluate(()=>[...document.querySelectorAll('section[data-niveau]')].map(el=>{
    const image=el.querySelector('.rpg-hover-card-preview__face > img');
    return {niveau:el.querySelector('.rpg-evolution-niveau')?.textContent??null,src:image.src,chargee:image.complete&&image.naturalWidth===768,mots:[...el.querySelectorAll('.rpg-hover-card-preview__face [data-effet]')].map(e=>e.dataset.effet).sort(),activation:Boolean(el.querySelector('.rpg-hover-card-preview__face .rpg-eclair-activation')),texte:el.textContent};
   }));
   for(let i=0;i<3;i++){
    assert.equal(formes[i].niveau,i?`Niv. ${i+1}`:null);assert.ok(formes[i].chargee,formes[i].src);
    assert.match(formes[i].src,new RegExp(`ounes-le-berger-des-ames${i?'-niveau-'+(i+1):''}\\.jpg`));
   }
   assert.equal(new Set(formes.map(f=>f.src)).size,3);
   assert.deepEqual(formes.map(f=>f.mots),[['tribut'],['infiltration','tribut'],['infiltration','tribut']]);
   assert.deepEqual(formes.map(f=>f.activation),[false,false,true]);
   assert.match(formes[2].texte,/exilez une créature adverse de coût 5 ou plus/i);
   assert.doesNotMatch(formes[2].texte,/dans sa colonne/i);
   // Optional local visual inspection, never required to run the test.
   if(process.env.OUNES_SCREENSHOT && width===1200){
    await page.setViewport({width,height:1400});
    await page.screenshot({path:process.env.OUNES_SCREENSHOT,fullPage:true});
   }
  }
  await page.close();
 }finally{await browser?.close();await vite.close();}
});

test('Ounès sur le plateau : stats, Tribut, Infiltration et activation reflètent le niveau courant',async()=>{
 const {default:React}=await import('react');
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {JSDOM}=await import('jsdom');
 const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'error'});
 try{
  const {TableCard}=await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  for(const niveauEvolution of [1,2,3])for(const cote of ['joueur','ennemi'])for(const moba of [null,{className:'moba__slot'}]){
   const entite={id:'ounes',carteId:'ounes-le-berger-des-ames',name:'Ounès, le Berger des âmes',niveauEvolution,
    atk:niveauEvolution+1,pv:niveauEvolution,pvMax:niveauEvolution,tribut:niveauEvolution===3?2:1,
    ready:true,infiltration:niveauEvolution>1,tourPose:0,malInvocation:false};
   const dom=new JSDOM(renderToStaticMarkup(React.createElement(TableCard,{entite,cote,moba})));
   try{
    const face=dom.window.document.querySelector('.rpg-card');
    assert.match(face.getAttribute('aria-label'),new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
    const actifs=[...face.querySelectorAll('[data-effet]')].map(e=>e.dataset.effet);
    assert.ok(actifs.includes('tribut'));assert.equal(actifs.includes('infiltration'),niveauEvolution>1);
    assert.equal(Boolean(face.querySelector('.rpg-eclair-activation')),niveauEvolution===3);
   }finally{dom.window.close();}
  }
 }finally{await vite.close();}
});
