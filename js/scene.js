import * as THREE from 'three';

/* ============================================================
   MILKY WAY — a dense band of stars, dust lanes and nebula glow seen
   from inside the galaxy. The mouse drags starlight along; scrolling
   sweeps the band across the sky.
   ============================================================ */

const canvas = document.getElementById('webgl');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 768px)').matches;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
} catch (e) {
  console.warn('WebGL unavailable, keeping CSS background.', e);
  document.body.classList.remove('intro-hold');
  document.getElementById('intro')?.classList.add('done');
}

if (renderer) {
  document.body.classList.add('webgl-on');
  const PX = Math.min(window.devicePixelRatio, 1.75);
  renderer.setPixelRatio(PX);
  renderer.setClearColor(0x01020a, 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 600);
  camera.position.set(0, 0, 14);

  /* ---------- shared star material ---------- */
  const shared = {
    uTime: { value: 0 },
    uPx: { value: PX },
    uRayO: { value: new THREE.Vector3() },
    uFade: { value: 0 },
  };

  function makeMaterial(pushK, alpha) {
    return new THREE.ShaderMaterial({
      uniforms: { ...shared, uPushK: { value: pushK }, uAlpha: { value: alpha } },
      vertexShader: /* glsl */ `
        uniform float uTime, uPx, uPushK, uFade;
        attribute vec3 color; attribute float aSeed; attribute float aSize;
        varying vec3 vCol; varying float vA;
        void main(){
          vec3 pw = (modelMatrix * vec4(position, 1.)).xyz;

          // a few stars flare up now and then (slow, staggered twinkle bursts)
          float flareOn = step(.955, aSeed);
          float push = flareOn * pow(max(sin(uTime * (.35 + aSeed * .9) + aSeed * 97.), 0.), 10.);

          vec4 mv = viewMatrix * vec4(pw, 1.);
          gl_Position = projectionMatrix * mv;
          float tw = .75 + .25 * sin(uTime * (.8 + aSeed * 2.5) + aSeed * 50.);
          gl_PointSize = aSize * uPx * clamp(18. / -mv.z, .7, 3.) * (1. + push * 3.5);
          vCol = color * (1. + push * 3.);
          vA = tw * (1. + push) * uFade;
        }`,
      fragmentShader: /* glsl */ `
        uniform float uAlpha;
        varying vec3 vCol; varying float vA;
        void main(){
          float d = length(gl_PointCoord - .5);
          if (d > .5) discard;
          float f = smoothstep(.5, 0., d);
          gl_FragColor = vec4(vCol, f * f * vA * uAlpha);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }
  const galaxyMat = makeMaterial(1.0, 0.55);
  const dustMat = makeMaterial(0.35, 0.9);

  function toGeometry(pos, col, seed, size) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    g.setAttribute('aSize', new THREE.BufferAttribute(size, 1));
    return g;
  }

  /* ---------- Milky Way: a dense band of stars seen from inside the disk ---------- */
  const k = isMobile ? 0.35 : 1;
  const starSets = [];                    // star clouds whose draw count adapts to the GPU
  const milky = new THREE.Group();        // yaw: scroll sweeps the band across the sky
  const tilt = new THREE.Group();         // diagonal tilt of the whole band
  tilt.rotation.set(0.25, 0, -0.42);
  tilt.add(milky);
  scene.add(tilt);

  const CORE = 0.6;                        // angle of the bright galactic core (rad from -Z)
  const bulgeW = (phi) => {
    let d = Math.abs(((phi - CORE + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI);
    return Math.exp(-(d * d) / (2 * 0.5 * 0.5));
  };
  {
    const N = Math.floor(300000 * k);
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    const seed = new Float32Array(N), size = new Float32Array(N);
    const c = new THREE.Color();
    const warm = new THREE.Color(0xffd69a), cool = new THREE.Color(0xa9c4ff);
    const pink = new THREE.Color(0xff8fc4), teal = new THREE.Color(0x7ef0e0);
    let n = 0;
    while (n < N) {
      const phi = Math.random() * Math.PI * 2;
      const bw = bulgeW(phi);
      if (Math.random() > 0.3 + 0.7 * bw) continue;                // denser toward the core
      const r = 12 + Math.random() * 130;
      const g = (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;   // ~gaussian
      const yr = g * (0.09 + 0.16 * bw);                           // angular thickness
      // dark dust lanes
      const lane = Math.sin(phi * 7.3 + yr * 22) * Math.sin(phi * 3.1 - yr * 31 + 1.7);
      if (lane > 0.45 && Math.random() < 0.75) continue;
      if (Math.abs(yr) < 0.012 && Math.random() < 0.6) continue;   // central rift
      pos.set([r * Math.sin(phi), r * yr, -r * Math.cos(phi)], n * 3);
      const roll = Math.random();
      c.copy(cool).lerp(warm, Math.min(bw * (0.6 + Math.random() * 0.8), 1));
      if (roll < 0.04) c.copy(pink); else if (roll < 0.07) c.copy(teal);
      const b = 0.5 + Math.random() * 0.6;
      col.set([c.r * b, c.g * b, c.b * b], n * 3);
      seed[n] = Math.random();
      size[n] = 0.8 + Math.pow(Math.random(), 5) * 3.4;
      n++;
    }
    const pts = new THREE.Points(toGeometry(pos, col, seed, size), galaxyMat);
    milky.add(pts);
    starSets.push({ pts, n: N });
  }

  // soft nebula glows hugging the band
  {
    const mat = (color, alpha, seedv) => new THREE.ShaderMaterial({
      uniforms: { uC: { value: new THREE.Color(color) }, uA: { value: alpha }, uS: { value: seedv }, uTime: shared.uTime, uFade: shared.uFade },
      vertexShader: `varying vec2 vUv; void main(){ vUv = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uC; uniform float uA, uS, uTime, uFade; varying vec2 vUv;
        void main(){
          float r = length(vUv) * 2.;
          float n = .55 + .25 * sin(vUv.x * 9. + uS) * sin(vUv.y * 7. - uS * 1.7 + uTime * .15)
                        + .2 * sin(vUv.x * 21. - vUv.y * 13. + uS * 3.);
          float a = pow(smoothstep(1., 0., r), 2.2) * n * uA * uFade * (.8 + .2 * sin(uTime * .35 + uS * 2.));
          gl_FragColor = vec4(uC, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const tints = [0x5a3cff, 0x1f7bff, 0xff4fa0, 0x20d0c0, 0x8a4bff, 0xff9a4a];
    const count = isMobile ? 14 : 26;
    for (let i = 0; i < count; i++) {
      const phi = (i / count) * Math.PI * 2 + Math.random() * 0.2;
      const bw = bulgeW(phi);
      const near = bw > 0.5;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        mat(near && Math.random() < 0.6 ? tints[5] : tints[i % 5], 0.16 + bw * 0.16, Math.random() * 10)
      );
      const R = 110, size = 55 + Math.random() * 60;
      m.position.set(R * Math.sin(phi), (Math.random() - 0.5) * 22, -R * Math.cos(phi));
      m.rotation.y = -phi;
      m.rotation.z = Math.random() * Math.PI;
      m.scale.set(size, size * (0.5 + Math.random() * 0.4), 1);
      milky.add(m);
    }
  }

  // faint background star dome (follows the camera)
  const dome = (() => {
    const n = isMobile ? 6000 : 22000;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const seed = new Float32Array(n), size = new Float32Array(n);
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const r = 220 + Math.random() * 120;
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
      c.setHSL(Math.random() < 0.8 ? 0.6 : 0.08, 0.5, 0.75 + Math.random() * 0.25);
      col.set([c.r, c.g, c.b], i * 3);
      seed[i] = Math.random();
      size[i] = 1.2 + Math.pow(Math.random(), 5) * 4;
    }
    const p = new THREE.Points(toGeometry(pos, col, seed, size), dustMat);
    scene.add(p);
    starSets.push({ pts: p, n });
    return p;
  })();

  /* ---------- interaction ---------- */
  const mouse = new THREE.Vector2(0, 0);
  const mouseSm = new THREE.Vector2(0, 0);
  const view = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  let seenMouse = false;
  let scrollTarget = 0, scrollSm = 0, scrollVel = 0, flow = 0;

  addEventListener('pointermove', (e) => {
    mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    if (!seenMouse) { seenMouse = true; mouseSm.copy(mouse); view.copy(mouse); }
  }, { passive: true });
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTarget = max > 0 ? scrollY / max : 0;
  }, { passive: true });

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  /* ---------- intro timeline ---------- */
  const TYPE_AT = 0.5, TYPE_SPEED = 0.075;
  const INTRO_TEXT = 'Hello,\nBrave New World!';
  const BURST_AT = TYPE_AT + INTRO_TEXT.length * TYPE_SPEED + 0.7;
  const WARP_DUR = 3.2, HERO_AT = BURST_AT + 1.2;
  const introEl = document.getElementById('intro');
  const typedEl = document.getElementById('introTyped');
  const flashEl = document.getElementById('introFlash');
  const easeOut = (x) => 1 - Math.pow(1 - x, 4);
  const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
  const skipIntro = reduceMotion || window.__skipIntro || !introEl;
  let introT = skipIntro ? 99 : 0;
  let stage = skipIntro ? 3 : 0;   // 0 typing, 1 burst, 2 hero in, 3 finished
  if (skipIntro) {
    document.body.classList.remove('intro-hold');
    introEl && introEl.classList.add('done');
  }
  const BASE_FOV = 55;

  // starlight burst: sparks fly out from the screen centre when the text pops
  const burstMat = new THREE.ShaderMaterial({
    uniforms: { uB: { value: 0 }, uPx: { value: PX } },
    vertexShader: /* glsl */ `
      uniform float uB, uPx; attribute float aSeed; varying float vA; varying float vH;
      void main(){
        float sp = .3 + aSeed * aSeed;
        float e = 1. - pow(1. - clamp(uB / 1.8, 0., 1.), 3.);
        vec3 p = vec3(0., 0., -6.) + position * sp * e * 75.;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = (1.5 + aSeed * 3.5) * uPx * clamp(25. / -mv.z, .5, 6.) * (1. - e * .4);
        vA = (1. - smoothstep(.2, 1., uB / 2.4)) * step(.001, uB);
        vH = aSeed;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vH;
      void main(){
        float d = length(gl_PointCoord - .5);
        if (d > .5) discard;
        float f = smoothstep(.5, 0., d);
        vec3 tint = mix(vec3(.5, .9, 1.), vec3(1., .5, .8), step(.55, vH));
        gl_FragColor = vec4(mix(vec3(1.), tint, .55), f * f * vA);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const BN = isMobile ? 2500 : 6000;
  const bPos = new Float32Array(BN * 3), bSeed = new Float32Array(BN);
  for (let i = 0; i < BN; i++) {
    const th = Math.random() * Math.PI * 2, z = -0.1 - Math.random() * 0.9, r = Math.sqrt(1 - z * z);
    bPos.set([Math.cos(th) * r, Math.sin(th) * r, z], i * 3);
    bSeed[i] = Math.random();
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bGeo.setAttribute('aSeed', new THREE.BufferAttribute(bSeed, 1));
  const burst = new THREE.Points(bGeo, burstMat);
  burst.frustumCulled = false;
  camera.add(burst);
  scene.add(camera);
  let typedLen = -1;
  let quality = 1, perfAcc = 0, perfN = 0;

  // shooting stars: thin glowing streaks that cross the sky every few seconds
  const streaks = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.07), new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec2 vUv; uniform float uA; void main(){ float a = pow(vUv.x, 3.) * smoothstep(.5, .0, abs(vUv.y - .5)) * 2.; gl_FragColor = vec4(mix(vec3(.75,.88,1.), vec3(1.), vUv.x), a * uA); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    m.visible = false;
    camera.add(m);
    streaks.push({ m, life: 0, dur: 1, vx: 0, vy: 0, wait: 1.5 + i * 2.2 + Math.random() * 3 });
  }
  function fireStreak(st) {
    const ang = -0.3 - Math.random() * 0.5;
    const sp = 38 + Math.random() * 22;
    st.vx = -Math.cos(ang) * sp; st.vy = Math.sin(ang) * sp;
    st.m.position.set(-8 + Math.random() * 40, 6 + Math.random() * 12, -30);
    st.m.rotation.z = Math.atan2(st.vy, st.vx);
    st.m.scale.setScalar(0.7 + Math.random() * 0.9);
    st.dur = 0.9 + Math.random() * 0.6; st.life = st.dur; st.m.visible = true;
  }

  const clock = new THREE.Clock();
  let running = true;
  document.addEventListener('visibilitychange', () => {
    const was = running;
    running = !document.hidden;
    if (running && !was) { clock.getDelta(); requestAnimationFrame(loop); }
  });

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const rawDt = clock.getDelta();
    const dt = Math.min(rawDt, 0.1);
    const t = reduceMotion ? 0 : clock.elapsedTime;

    // --- intro progress ---
    introT += dt;
    const p = clamp01((introT - BURST_AT) / WARP_DUR);
    const e = easeOut(p);
    if (stage < 3) {
      if (stage === 0) {
        const n = Math.min(Math.max(Math.floor((introT - TYPE_AT) / TYPE_SPEED), 0), INTRO_TEXT.length);
        if (n !== typedLen) {
          typedLen = n; typedEl.textContent = INTRO_TEXT.slice(0, n);
        }
      }
      if (stage === 0 && introT >= BURST_AT) {
        stage = 1;
        introEl.classList.add('burst', 'done');
        flashEl.classList.add('go');
      }
      if (stage === 1 && introT >= HERO_AT) { stage = 2; document.body.classList.remove('intro-hold'); }
      if (stage === 2 && introT >= BURST_AT + WARP_DUR) stage = 3;
    }
    burstMat.uniforms.uB.value = Math.max(introT - BURST_AT, 0);
    shared.uFade.value = reduceMotion ? 1 : clamp01((introT - (BURST_AT - 0.2)) / 1.4);
    camera.fov = BASE_FOV + (1 - e) * 55 + Math.abs(scrollVel) * 14;   // slight warp while scrolling
    camera.updateProjectionMatrix();

    // smoothed mouse (used only for the gentle sky parallax)
    mouseSm.lerp(mouse, 1 - Math.pow(0.0015, dt));

    scrollSm += (scrollTarget - scrollSm) * (1 - Math.pow(0.0008, dt));
    scrollVel = THREE.MathUtils.clamp((scrollTarget - scrollSm) * 45, -1, 1);
    const s = scrollSm;

    // camera sits inside the galaxy; the intro dolly pulls it in
    // the whole sky follows the mouse: the camera pans/tilts with a floaty, delayed feel
    view.lerp(mouse, 1 - Math.pow(0.12, dt));
    camera.position.set(view.x * 2.5 + Math.sin(t * 0.17) * 0.8, view.y * 1.5 + s * 4 + Math.sin(t * 0.23) * 0.5, (1 - e) * 110 - s * 40 + Math.sin(t * 0.12) * 1.5);   // glide forward as you scroll
    camera.lookAt(view.x * 9, view.y * 6 - s * 14, camera.position.z - 40);        // and tilt down
    camera.rotateZ(-view.x * 0.05 + scrollVel * 0.05);
    if (!reduceMotion) {
      document.documentElement.style.setProperty('--mx', view.x.toFixed(3));
      document.documentElement.style.setProperty('--my', view.y.toFixed(3));
    }
    camera.updateMatrixWorld();
    dome.position.copy(camera.position);

    shared.uTime.value = t;

    // scrolling sweeps the Milky Way across the sky; it also drifts slowly on its own
    if (!reduceMotion) flow += (0.035 + Math.abs(scrollVel) * 0.5) * dt;   // always flowing, faster while scrolling
    milky.rotation.y = s * 5.0 + flow + (1 - e) * 0.8;
    dome.rotation.y = flow * 0.35;
    dome.rotation.x = Math.sin(t * 0.05) * 0.03;
    tilt.rotation.z = -0.42 + s * 0.5 + view.x * 0.06;
    tilt.rotation.x = 0.25 - view.y * 0.05;

    // adaptive quality: if the GPU can't hold ~40fps, draw fewer stars so motion stays smooth
    if (introT > BURST_AT + 2.5) {
      perfAcc += rawDt; perfN++;
      if (perfAcc > 1.2) {
        if (perfN / perfAcc < 40 && quality > 0.15) {
          quality *= 0.7;
          for (const o of starSets) o.pts.geometry.setDrawRange(0, Math.floor(o.n * quality));
        }
        perfAcc = 0; perfN = 0;
      }
    }

    // shooting stars (start once the intro burst has settled)
    if (introT > BURST_AT + 2) {
      for (const st of streaks) {
        if (st.life > 0) {
          st.life -= dt;
          st.m.position.x += st.vx * dt; st.m.position.y += st.vy * dt;
          st.m.material.uniforms.uA.value = Math.sin(Math.max(st.life / st.dur, 0) * Math.PI);
          if (st.life <= 0) { st.m.visible = false; st.wait = 2.5 + Math.random() * 5; }
        } else if (!reduceMotion && (st.wait -= dt) <= 0) fireStreak(st);
      }
    }

    renderer.render(scene, camera);
  }
  requestAnimationFrame(loop);
}
