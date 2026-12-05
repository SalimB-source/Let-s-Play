/** Vérifie dans Chromium le vrai composant de carte, la rivière et les préférences d’animation. */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import { chromium } from 'playwright';
import serverlessChromium from '@sparticuz/chromium';
const entry = '/__nil-check.jsx';
const server = await createServer({
  configFile: false, base: '/', logLevel: 'error',
  server: { host: '0.0.0.0', port: 0, allowedHosts: true },
  plugins: [react(), {
    name: 'nil-check',
    resolveId(id) { if (id === entry) return '\0nil-check'; },
    load(id) {
      if (id !== '\0nil-check') return;
      return `import React, {useState} from 'react';
        import {createRoot} from 'react-dom/client';
        import '/src/styles.css';
        import '/src/games/rpg-battle.css';
        import {TableCard} from '/src/games/RpgDuelPage.jsx';
        import River from '/src/games/RpgRiviereNil.jsx';
        function Fixture() {
          const [stun, setStun] = useState(1);
          const [reduced, setReduced] = useState(false);
          return React.createElement('main', {className:'rpg-battle'+(reduced?' is-reduced':''),style:{display:'block',minHeight:'100vh',padding:0}},
            React.createElement('div',{id:'board',style:{position:'relative',isolation:'isolate',width:'100%',aspectRatio:'16/9',background:'url(/plateau-necropole-des-dalles-v2.jpg) center / cover'}},
              React.createElement(River,{plateau:'necropole-des-dalles'}),
              React.createElement('div',{style:{position:'absolute',top:'25%',left:'42%',width:'16%',zIndex:2}},React.createElement(TableCard,{entite:{id:'test',carteId:'chien-du-guet',name:'Chien',atk:2,def:2,pv:2,pvMax:2,etourdissementToursRestants:stun},cote:'joueur',onClick:()=>{}}))),
            React.createElement('button',{id:'toggle',onClick:()=>setStun(stun?0:1)},'Étourdissement'),
            React.createElement('button',{id:'reduce',onClick:()=>setReduced(!reduced)},'Mouvement réduit'));
        }
        createRoot(document.getElementById('root')).render(React.createElement(Fixture));`;
    },
    configureServer(vite) {
      vite.middlewares.use(async (req, res, next) => {
        if (!req.url.startsWith('/__nil-check?')) return next();
        const html = await vite.transformIndexHtml(req.url, `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="margin:0"><div id="root"></div><script type="module" src="${entry}"></script></body></html>`);
        res.setHeader('Content-Type','text/html'); res.end(html);
      });
    },
  }],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch({ executablePath: process.env.RPG_TEST_CHROMIUM || await serverlessChromium.executablePath(), args: serverlessChromium.args.filter(a=>a!=='--single-process'), headless:true });
  await mkdir('.cache/nil-etourdissement',{recursive:true});
  for (const [width,height] of [[1280,900],[390,844]]) {
    const page = await browser.newPage({viewport:{width,height}});
    const errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.httpServer.address().port}/__nil-check?test=1`,{waitUntil:'networkidle'});
    await page.locator('.rpg-etourdissement-spirale').waitFor();
    assert.match(await page.locator('[data-etourdie] > img').evaluate(e=>getComputedStyle(e).filter), /grayscale\(1\)/);
    const spiral=page.locator('.rpg-etourdissement-spirale');
    assert.equal(await spiral.evaluate(e=>getComputedStyle(e).animationName),'rpg-etourdissement-tourne');
    const first=await spiral.evaluate(e=>getComputedStyle(e).transform);
    await page.waitForTimeout(200);
    assert.notEqual(await spiral.evaluate(e=>getComputedStyle(e).transform),first);
    // Les captures ciblent la seule eau et un morceau de dalle, pas la carte animée.
    const box=await page.locator('#board').boundingBox();
    const water={x:Math.ceil(box.x),y:Math.ceil(box.y+box.height*.87),width:Math.floor(box.width),height:Math.floor(box.height*.1)};
    const sand={x:Math.ceil(box.x+10),y:Math.ceil(box.y+10),width:100,height:30};
    const svg=page.locator('.rpg-riviere-nil > svg');
    await svg.evaluate(e=>{e.pauseAnimations();e.setCurrentTime(0);});
    await page.waitForTimeout(350);
    const before=await page.screenshot({clip:water}); const stone=await page.screenshot({clip:sand});
    await svg.evaluate(e=>e.setCurrentTime(4));
    await page.waitForTimeout(350);
    const after=await page.screenshot({clip:water});
    assert.ok(!before.equals(after),'la texture de l’eau ondule réellement');
    assert.ok(stone.equals(await page.screenshot({clip:sand})),'les dalles restent immobiles');
    await page.screenshot({path:`.cache/nil-etourdissement/${width}.png`});
    await page.locator('#reduce').click();
    assert.equal(await spiral.evaluate(e=>getComputedStyle(e).animationName),'none');
    assert.equal(await page.locator('.rpg-riviere-nil').evaluate(e=>getComputedStyle(e).display),'none');
    assert.match(await page.locator('[data-etourdie] > img').evaluate(e=>getComputedStyle(e).filter),/grayscale\(1\)/);
    await page.locator('#toggle').click();
    assert.equal(await spiral.count(),0);
    assert.doesNotMatch(await page.locator('.rpg-card > img').evaluate(e=>getComputedStyle(e).filter),/grayscale\(1\)/);
    assert.deepEqual(errors,[]); await page.close();
    console.log(`${width}×${height} : rivière animée, sable fixe, spirale, grisage et mouvement réduit validés.`);
  }
} finally {await browser?.close();await server.close();}
