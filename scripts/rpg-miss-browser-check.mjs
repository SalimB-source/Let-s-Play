import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium as browserType } from 'playwright';

const styles = await Promise.all(['rpg-battle.css', 'rpg-etats-cartes.css', 'rpg-moba.css', 'rpg-miss.css']
  .map((file) => readFile(new URL(`../src/games/${file}`, import.meta.url), 'utf8')));
const browser = await browserType.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage', '--single-process', '--no-zygote', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], headless: true });
try {
  const page = await browser.newPage();
  for (const width of [390, 1200]) for (const reduit of [false, true]) {
    await page.setViewportSize({ width, height: 800 });
    await page.emulateMedia({ reducedMotion: reduit ? 'reduce' : 'no-preference' });
    await page.setContent(`<style>${styles.join('\n')}</style><div class="rpg-battle${reduit ? ' is-reduced' : ''}"><div style="position:absolute;left:30%;top:180px"><button class="rpg-card is-attacked is-miss" style="width:100px;height:130px"><span class="rpg-card__miss">MISS</span></button></div></div><div class="rpg-battle--moba"><div class="moba"><div class="moba__real-slot" style="position:absolute;left:60%;top:180px"><button class="rpg-card moba__slot is-attacked is-miss" disabled><span class="rpg-card__miss">MISS</span></button></div></div></div>`);
    // Figer l'animation sur son plateau opaque, sans attendre une temporisation.
    const resultat = await page.evaluate(() => [...document.querySelectorAll('.rpg-card__miss')].map((miss) => {
      miss.getAnimations().forEach((animation) => { animation.pause(); animation.currentTime = 500; });
      const card = miss.parentElement, style = getComputedStyle(miss), rect = miss.getBoundingClientRect(), parent = card.getBoundingClientRect();
      return { color: style.color, opacity: Number(style.opacity), shadow: style.textShadow, filtre: getComputedStyle(card).filter, overflow: getComputedStyle(card).overflow, y: rect.bottom, top: parent.top, width: rect.width };
    }));
    for (const r of resultat) {
      assert.equal(r.color, 'rgb(255, 226, 56)'); assert.equal(r.filtre, 'none');
      assert.equal(r.overflow, 'visible'); assert.ok(r.opacity > .9); assert.ok(r.y < r.top); assert.ok(r.width > 20); assert.notEqual(r.shadow, 'none');
    }
  }
  console.log('MISS jaune en relief, hors de la carte et non désaturé : duel et Conquête, mobile et grand écran, mouvements normal et réduit.');
} finally { await browser.close(); }
