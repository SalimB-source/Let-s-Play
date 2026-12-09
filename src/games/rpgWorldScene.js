import * as THREE from 'three';
import { createWorldModel, disposeWorldModel, RPG_WORLD_THEMES } from './rpgWorldModels.js';

/** Scène de plateau sans lecture d’image : sol, architecture et accessoires
 * sont de la géométrie. Le JPEG CSS ne sert qu’avant le rendu et en repli. */
export function mountWorldScene({ host, canvas, plateauId, coarse = false, onReady = () => {}, onUnavailable = () => {} }) {
  const theme = RPG_WORLD_THEMES[plateauId];
  if (!theme) { onUnavailable(); return null; }
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(theme.sky);
  const camera = new THREE.OrthographicCamera(-9, 9, 6, -6, .1, 80);
  camera.position.set(0, 0, 24); camera.up.set(0, 1, 0); camera.lookAt(0, 0, 0);
  const ambient = new THREE.AmbientLight('#e4edfa', 1.9);
  const sun = new THREE.DirectionalLight('#fff0d5', 2.5);
  sun.position.set(-5, 5, 12);
  sun.castShadow = !coarse;
  sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0003; sun.shadow.normalBias = .025;
  scene.add(ambient, sun, sun.target);
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let renderer, observer, model, raf = 0, paused = false, disposed = false, failed = false;
  let elapsed = 0, previous = null, painted = 0, width = 0, height = 0, ratio = 1, degraded = false;
  let slowFrames = 0;
  const stop = () => { if (raf) window.cancelAnimationFrame(raf); raf = 0; previous = null; };
  const fail = () => { failed = true; stop(); onUnavailable(); };
  const draw = () => {
    if (!renderer || !model || disposed || failed) return;
    model.update(elapsed);
    renderer.render(scene, camera);
    canvas.dataset.motion = motion?.matches ? 'still' : paused ? 'paused' : document.hidden ? 'hidden' : 'animated';
    canvas.dataset.world = plateauId;
    canvas.dataset.objects = String(model.group.children.length);
    canvas.dataset.photographic = 'false';
  };
  const tick = now => {
    raf = 0;
    if (disposed || failed || paused || document.hidden) return;
    if (motion?.matches) { try { draw(); } catch { fail(); } return; }
    if (previous !== null) elapsed += Math.min(.1, (now - previous) / 1000);
    previous = now;
    if (now - painted >= 1000 / 30) {
      const start = performance.now();
      try { draw(); } catch { fail(); return; }
      if (performance.now() - start > 48) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (!degraded && slowFrames > 12) {
        degraded = true; renderer.shadowMap.enabled = false;
        renderer.setPixelRatio(Math.max(.5, ratio * .7)); renderer.setSize(width, height, false);
      }
      painted = now;
    }
    raf = window.requestAnimationFrame(tick);
  };
  const sync = () => {
    stop(); if (disposed || failed) return;
    try { draw(); } catch { fail(); return; }
    if (!paused && !document.hidden && !motion?.matches) raf = window.requestAnimationFrame(tick);
  };
  const resize = () => {
    if (disposed || failed || !renderer) return;
    const rect = host.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    if (w === width && h === height && model) return;
    width = w; height = h;
    ratio = Math.min(window.devicePixelRatio || 1, coarse ? 1.1 : 1.4, Math.sqrt((coarse ? 360000 : 650000) / (w * h)));
    renderer.setPixelRatio(Math.max(.5, ratio * (degraded ? .7 : 1))); renderer.setSize(w, h, false);
    if (model) { scene.remove(model.group); disposeWorldModel(model.group); }
    model = createWorldModel(plateauId, { aspect: w / h, coarse });
    scene.add(model.group);
    camera.left = -model.width / 2; camera.right = model.width / 2;
    camera.top = model.height / 2; camera.bottom = -model.height / 2; camera.updateProjectionMatrix();
    Object.assign(sun.shadow.camera, { left: -model.width / 2 - 1, right: model.width / 2 + 1, top: 7, bottom: -7, near: .5, far: 35 });
    sun.shadow.camera.updateProjectionMatrix();
    sync();
  };
  const lost = event => { event.preventDefault(); fail(); };
  const restored = () => {
    if (disposed) return;
    failed = false; width = 0;
    try { resize(); if (!failed) onReady(); } catch { fail(); }
  };
  const safeResize = () => { try { resize(); } catch { fail(); } };
  const dispose = () => {
    if (disposed) return;
    disposed = true; stop(); observer?.disconnect();
    window.removeEventListener('resize', safeResize); document.removeEventListener('visibilitychange', sync);
    motion?.removeEventListener?.('change', sync);
    canvas.removeEventListener('webglcontextlost', lost); canvas.removeEventListener('webglcontextrestored', restored);
    if (model) disposeWorldModel(model.group);
    sun.shadow.map?.dispose(); scene.clear();
    if (renderer) { const lost = renderer.getContext().isContextLost(); renderer.dispose(); if (!lost) renderer.forceContextLoss(); }
  };
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = !coarse; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvas.addEventListener('webglcontextlost', lost); canvas.addEventListener('webglcontextrestored', restored);
    document.addEventListener('visibilitychange', sync); motion?.addEventListener?.('change', sync);
    window.addEventListener('resize', safeResize);
    if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(safeResize); observer.observe(host); }
    resize(); if (!failed) onReady();
  } catch { fail(); dispose(); return null; }
  return { setPaused(value) { paused = Boolean(value); sync(); }, dispose };
}
