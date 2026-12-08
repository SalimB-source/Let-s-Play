/** Exporte le modèle 3D en fond fixe 4K et vignette. Vite doit être lancé.
 * CHROMIUM_EXECUTABLE_PATH, CHROMIUM_ARGS et RPG_URL comme les checks visuels. */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { plateauParId, vignettePlateauRelative } from '../src/games/rpgPlateaux.js';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined,
  args: process.env.CHROMIUM_ARGS?.split(/ +/) || ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage();
  await page.goto(process.env.RPG_URL || 'http://localhost:5173/Let-s-Play/scripts/rpg-galaxy-smoke.html');
  const { jpeg, webp } = await page.evaluate(async () => {
    const base = new URL('../', location.href).pathname;
    const THREE = await import(`${base}node_modules/.vite/deps/three.js`);
    const { createGalaxyModel, disposeGalaxyModel, RPG_GALAXY_PALETTE } = await import(`${base}src/games/rpgGalaxyScene.js`);
    const { seededRandom } = await import(`${base}src/games/rpgTableSceneThemes.js`);
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(3840, 2560);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(RPG_GALAXY_PALETTE.background);
    const { group, material } = createGalaxyModel();
    material.uniforms.pixelRatio.value = 3840 / 1440;
    scene.add(group);
    const random = seededRandom(94), positions = new Float32Array(650 * 3);
    for (let i = 0; i < positions.length; i += 3) positions.set([(random() - .5) * 22, (random() - .5) * 22, -2 - random() * 4], i);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ color: RPG_GALAXY_PALETTE.stars, size: .018, transparent: true, opacity: .6, depthWrite: false })));
    const camera = new THREE.PerspectiveCamera(48, 1.5, .1, 50);
    camera.position.z = 10.8;
    renderer.render(scene, camera);
    const jpeg = renderer.domElement.toDataURL('image/jpeg', .94);
    const thumb = document.createElement('canvas');
    thumb.width = 336; thumb.height = 224;
    thumb.getContext('2d').drawImage(renderer.domElement, 0, 0, 336, 224);
    const webp = thumb.toDataURL('image/webp', .9);
    disposeGalaxyModel(scene);
    renderer.dispose(); renderer.forceContextLoss();
    return { jpeg, webp };
  });
  const plateau = plateauParId('galaxie-des-heures');
  writeFileSync(`public/${plateau.fichier}`, Buffer.from(jpeg.split(',')[1], 'base64'));
  writeFileSync(`public/${vignettePlateauRelative(plateau)}`, Buffer.from(webp.split(',')[1], 'base64'));
  console.log(`Fond 4K et vignette exportés depuis le modèle : ${plateau.fichier}`);
} finally { await browser.close(); }
