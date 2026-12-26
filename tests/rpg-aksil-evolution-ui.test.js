import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import puppeteer from 'puppeteer-core';
import chromium from '@sparticuz/chromium';

test('Aksil : trois peintures chargées et niveaux/mots-clés corrects dans les vraies fiches', { timeout: 90000 }, async () => {
 const vite = await createServer({logLevel:'silent',server:{host:'0.0.0.0',port:0},plugins:[{name:'aksil-test',configureServer(server){
  server.middlewares.use(async(req,res,next)=>{
   if(!req.url?.endsWith('/__aksil-test__')) return next();
   try {
    const html=await server.transformIndexHtml(req.url,`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="background:#15121a"><div id="root"></div><script type="module">
     import React from 'react';import{createRoot}from'react-dom/client';import{HoverCardPreview}from'/src/games/RpgDuelPage.jsx';import{cardById}from'/src/games/rpgCards.js';
     const carte=cardById('aksil-le-rempart-des-ergs');
     createRoot(document.getElementById('root')).render(React.createElement('main',{className:'rpg-battle',style:{display:'flex',flexWrap:'wrap',gap:20}},...[1,2,3].map(n=>React.createElement('section',{'data-niveau':n,style:{width:320}},React.createElement(HoverCardPreview,{carte,variante:'catalogue',style:{position:'relative',width:'100%',maxHeight:'none',gridTemplateColumns:'1fr',boxSizing:'border-box',animation:'none'},entite:{carteId:carte.id,niveauEvolution:n,atk:[1,2,4][n-1],pv:n===1?4:5,defenseur:n<3,contreAttaque:n>1,overkill:n===3}})))));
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
   await page.goto(`http://localhost:${vite.httpServer.address().port}/Let-s-Play/__aksil-test__`,{waitUntil:'networkidle0'});
   await page.waitForSelector('[data-niveau="3"] .rpg-evolution-niveau');
   const formes=await page.evaluate(()=>[...document.querySelectorAll('section[data-niveau]')].map(el=>{
    const image=el.querySelector('.rpg-hover-card-preview__face > img');
    return {niveau:el.querySelector('.rpg-evolution-niveau')?.textContent??null,src:image.src,chargee:image.complete&&image.naturalWidth===768,mots:[...el.querySelectorAll('.rpg-hover-card-preview__face [data-effet]')].map(e=>e.dataset.effet).sort(),texte:el.textContent};
   }));
   for(let i=0;i<3;i++){
    assert.equal(formes[i].niveau,i?`Niv. ${i+1}`:null);assert.ok(formes[i].chargee,formes[i].src);
    assert.match(formes[i].src,new RegExp(`aksil-le-rempart-des-ergs${i?'-niveau-'+(i+1):''}\\.jpg`));
   }
   assert.equal(new Set(formes.map(f=>f.src)).size,3);
   assert.deepEqual(formes.map(f=>f.mots),[['defenseur'],['contreAttaque','defenseur'],['contreAttaque','overkill']]);
   assert.match(formes[2].texte,/soigne entièrement.*une seule fois/); assert.match(formes[2].texte,/Overkill/);
   // Optional local visual inspection, never required to run the test.
   if(process.env.AKSIL_SCREENSHOT && width===1200) await page.screenshot({path:process.env.AKSIL_SCREENSHOT,fullPage:true});
  }
  await page.close();
 }finally{await browser?.close();await vite.close();}
});

test('Aksil sur le plateau : Défenseur et son halo disparaissent au N3, trois images/stats exactes', async()=>{
 const {default:React}=await import('react');
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {JSDOM}=await import('jsdom');
 const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom',logLevel:'error'});
 try{
  const {TableCard}=await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  for(const niveauEvolution of [1,2,3]) for(const cote of ['joueur','ennemi']) for(const moba of [null,{className:'moba__slot'}]){
   const entite={id:'aksil',carteId:'aksil-le-rempart-des-ergs',name:'Aksil, le Rempart des ergs',niveauEvolution,
    atk:[1,2,4][niveauEvolution-1],pv:niveauEvolution===1?4:5,pvMax:niveauEvolution===1?4:5,
    ready:true,defenseur:niveauEvolution<3,contreAttaque:niveauEvolution>1,overkill:niveauEvolution===3};
   const dom=new JSDOM(renderToStaticMarkup(React.createElement(TableCard,{entite,cote,moba})));
   try{
    const face=dom.window.document.querySelector('.rpg-card');
    assert.equal(face.classList.contains('rpg-carte-bouclier'),niveauEvolution<3);
    assert.equal(Boolean(face.querySelector('.rpg-card__resonance--garde')),niveauEvolution<3);
    assert.match(face.getAttribute('aria-label'),new RegExp(`attaque ${entite.atk}, défense ${entite.pv}`));
    const actifs=[...face.querySelectorAll('[data-effet]')].map(e=>e.dataset.effet);
    assert.equal(actifs.includes('defenseur'),niveauEvolution<3);
    assert.equal(actifs.includes('contreAttaque'),niveauEvolution>1);
    assert.equal(actifs.includes('overkill'),niveauEvolution===3);
    assert.equal(actifs.includes('bouclier'),false);
   }finally{dom.window.close();}
  }
 }finally{await vite.close();}
});
