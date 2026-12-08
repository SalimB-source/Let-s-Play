import * as THREE from 'three';
import { seededRandom, tableSceneBudget } from './rpgTableSceneThemes.js';

/** Palette commune à la vue animée et à l’export du fond fixe. */
export const RPG_GALAXY_PALETTE = Object.freeze({
  background: '#242957',
  core: '#e1f6ff',
  spiral: '#8bd4ff',
  stars: '#bceaff',
});

/** Un tour en trois minutes : seul le ciel tourne, jamais les cartes. */
export function galaxyAngle(seconds) {
  return ((Math.max(0, Number.isFinite(seconds) ? seconds : 0) / 180) % 1) * Math.PI * 2;
}

/** Quatre bras, un bulbe dense et une épaisseur réelle, sans textures distantes. */
export function galaxyLayout(count = 6500, seed = 8123) {
  const random = seededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const core = new THREE.Color(RPG_GALAXY_PALETTE.core);
  const blue = new THREE.Color(RPG_GALAXY_PALETTE.spiral);
  const pale = new THREE.Color(RPG_GALAXY_PALETTE.stars);
  for (let i = 0; i < count; i++) {
    const radius = Math.pow(random(), 1.55) * 4.7;
    const angle = (i % 4) * Math.PI / 2 + radius * 1.18 + (random() - .5) * (.22 + radius * .13);
    const spread = .035 + radius * .045;
    positions.set([
      Math.cos(angle) * radius + (random() - .5) * spread,
      Math.sin(angle) * radius + (random() - .5) * spread,
      (random() - .5) * (.12 + .35 * (1 - radius / 4.7)),
    ], i * 3);
    const color = core.clone().lerp(i % 3 ? blue : pale, Math.min(1, radius / 2.3));
    colors.set([color.r, color.g, color.b], i * 3);
    sizes[i] = .45 + random() * 1.7;
    phases[i] = random() * Math.PI * 2;
  }
  return { positions, colors, sizes, phases };
}

/** Deux nuages de points et un halo : trois draw calls, sans post-traitement. */
export function createGalaxyModel({ coarse = false } = {}) {
  const group = new THREE.Group();
  group.name = 'galaxie-des-heures';
  const layout = galaxyLayout(coarse ? 3800 : 7600);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(layout.positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(layout.colors, 3));
  geometry.setAttribute('starSize', new THREE.BufferAttribute(layout.sizes, 1));
  geometry.setAttribute('phase', new THREE.BufferAttribute(layout.phases, 1));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { time: { value: 0 }, pixelRatio: { value: 1 } },
    vertexShader: `attribute float starSize;
      attribute float phase;
      uniform float time;
      uniform float pixelRatio;
      varying vec3 tint;
      varying float shimmer;
      void main() {
        tint = color;
        shimmer = .72 + .28 * sin(time * .65 + phase);
        vec4 view = modelViewMatrix * vec4(position, 1.);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(starSize * pixelRatio * 23. / -view.z, 1., 12.);
      }`,
    fragmentShader: `varying vec3 tint;
      varying float shimmer;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.;
        if (d > 1.) discard;
        float glow = pow(1. - d, 2.);
        gl_FragColor = vec4(tint, glow * shimmer * .9);
        #include <colorspace_fragment>
      }`,
  });
  group.add(new THREE.Points(geometry, material));
  const haloMaterial = new THREE.ShaderMaterial({
    uniforms: {
      armTint: { value: new THREE.Color(RPG_GALAXY_PALETTE.spiral) },
      coreTint: { value: new THREE.Color(RPG_GALAXY_PALETTE.core) },
    },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 uvAt; void main(){uvAt=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 uvAt;
      uniform vec3 armTint;
      uniform vec3 coreTint;
      void main(){
        vec2 p=(uvAt-.5)*10.5;
        float r=length(p);
        float angle=atan(p.y,p.x);
        float arms=pow(.5+.5*cos(4.*(angle-r*1.18)),9.);
        float cloud=.78+.22*sin(p.x*13.+sin(p.y*9.))*sin(p.y*17.);
        float core=exp(-r*r*5.);
        float fog=arms*exp(-r*.6)*(1.-smoothstep(3.5,5.1,r))*cloud;
        vec3 tint=mix(coreTint,armTint,clamp(r/4.,0.,1.));
        vec3 light=tint*fog*.42+coreTint*core*.44;
        float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
        gl_FragColor=vec4(light+grain/512.,.85);
        #include <colorspace_fragment>
      }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 10.5), haloMaterial);
  halo.position.z = -.15;
  group.add(halo);
  group.rotation.x = -.32;
  group.rotation.y = .12;
  return { group, material };
}

export function disposeGalaxyModel(group) {
  group.traverse((object) => {
    object.geometry?.dispose();
    for (const material of [].concat(object.material ?? [])) material.dispose();
  });
}

/** Décor autonome ; pause réelle, onglet masqué, mouvement réduit et perte WebGL. */
export function mountGalaxyScene({ host, canvas, coarse = false, onReady = () => {}, onUnavailable = () => {} }) {
  let renderer, observer, raf = 0, disposed = false, failed = false, paused = false;
  let elapsed = 0, previous = null, painted = 0, width = 1, height = 1;
  const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(RPG_GALAXY_PALETTE.background);
  const camera = new THREE.PerspectiveCamera(48, 1, .1, 50);
  camera.position.set(0, 0, 10.8);
  const { group, material } = createGalaxyModel({ coarse });
  scene.add(group);
  const starsGeometry = new THREE.BufferGeometry();
  const random = seededRandom(94), sky = new Float32Array((coarse ? 300 : 650) * 3);
  for (let i = 0; i < sky.length; i += 3) sky.set([(random() - .5) * 22, (random() - .5) * 22, -2 - random() * 4], i);
  starsGeometry.setAttribute('position', new THREE.BufferAttribute(sky, 3));
  scene.add(new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: RPG_GALAXY_PALETTE.stars, size: .018, transparent: true, opacity: .6, depthWrite: false })));
  const stop = () => { if (raf) window.cancelAnimationFrame(raf); raf = 0; previous = null; };
  const draw = () => {
    if (!renderer || disposed || failed) return;
    group.rotation.z = galaxyAngle(elapsed);
    material.uniforms.time.value = elapsed;
    renderer.render(scene, camera);
    canvas.dataset.objects = '0';
    canvas.dataset.motion = motion?.matches ? 'still' : paused ? 'paused' : document.hidden ? 'hidden' : 'animated';
  };
  const fail = () => { failed = true; stop(); onUnavailable(); };
  const tick = (now) => {
    raf = 0;
    if (disposed || failed || paused || document.hidden) return;
    // Le changement média peut être visible avant son événement « change ».
    // Peindre une dernière image fixe évite de laisser l’état « animated »
    // sur un canvas dont la boucle vient de s’arrêter.
    if (motion?.matches) {
      try { draw(); } catch { fail(); }
      return;
    }
    if (previous !== null) elapsed += Math.min(.1, (now - previous) / 1000);
    previous = now;
    if (now - painted >= 1000 / 30) {
      try { draw(); } catch { fail(); return; }
      painted = now;
    }
    raf = window.requestAnimationFrame(tick);
  };
  const sync = () => {
    stop();
    if (disposed || failed) return;
    try { draw(); } catch { fail(); return; }
    if (!paused && !document.hidden && !motion?.matches) raf = window.requestAnimationFrame(tick);
  };
  const resize = () => {
    if (disposed || failed || !renderer) return;
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    const budget = tableSceneBudget({ width, height, coarse, devicePixelRatio: window.devicePixelRatio || 1 });
    renderer.setPixelRatio(budget.pixelRatio);
    renderer.setSize(width, height, false);
    material.uniforms.pixelRatio.value = budget.pixelRatio;
    camera.aspect = width / height;
    // Vue portrait : reculer pour conserver les quatre bras au lieu de zoomer dedans.
    camera.position.z = camera.aspect < 1 ? 10.8 / Math.sqrt(camera.aspect) : 10.8;
    camera.updateProjectionMatrix();
    sync();
  };
  const lost = (event) => { event.preventDefault(); fail(); };
  const restored = () => { if (!disposed) { failed = false; resize(); if (!failed) onReady(); } };
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    stop(); observer?.disconnect();
    document.removeEventListener('visibilitychange', sync);
    motion?.removeEventListener?.('change', sync);
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
    disposeGalaxyModel(scene);
    scene.clear();
    if (renderer) {
      const alreadyLost = renderer.getContext().isContextLost();
      renderer.dispose();
      if (!alreadyLost) renderer.forceContextLoss();
    }
  };
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'low-power' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', restored);
    document.addEventListener('visibilitychange', sync);
    motion?.addEventListener?.('change', sync);
    window.addEventListener('resize', resize);
    if (typeof ResizeObserver !== 'undefined') { observer = new ResizeObserver(resize); observer.observe(host); }
    resize();
    if (!failed) onReady();
  } catch { fail(); dispose(); return null; }
  return { setPaused(value) { paused = Boolean(value); sync(); }, dispose };
}
