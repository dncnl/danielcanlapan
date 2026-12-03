/*
 * The hero's 3D stage: a soft white marshmallow character floating in a grey studio, with a few
 * monochrome props (an orbit ring, wireframe solids and drifting dust). Loaded on demand from
 * HeroStage so three.js never blocks the first paint.
 *
 * Motion: GSAP drives the one-off moments (intro pop, wave, blink, click hop); the render loop
 * handles the continuous ones (float, pointer look, dust). The loop only runs while the stage is
 * on screen and the tab is visible. With reduced motion the scene renders a single still frame.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export interface StageOptions {
  reducedMotion: boolean;
  onReady?: () => void;
}

export interface StageHandle {
  dispose(): void;
}

const BOTTOM = -1.03; // the body's lowest point, used as the squash pivot
const GROUND = -1.8;

/** A rounded, slightly squared-off marshmallow: a superellipsoid that widens toward its base. */
function bodyGeometry(): THREE.BufferGeometry {
  let g: THREE.BufferGeometry = new THREE.SphereGeometry(1, 128, 96);
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g); // weld the UV seam so normals come out smooth
  const pos = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const n = 2.5;
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    v.divideScalar(Math.pow(Math.abs(v.x) ** n + Math.abs(v.y) ** n + Math.abs(v.z) ** n, 1 / n));
    const low = THREE.MathUtils.smoothstep(-v.y, -0.2, 0.9);
    const widen = 1 + 0.07 * low;
    v.x *= widen;
    v.z *= 0.84 * widen;
    v.y *= v.y > 0 ? 1.12 : 1.03;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Soft radial falloff on a canvas, for the contact shadow and the dust sprites. */
function radialTexture(inner: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(inner, 'rgba(255,255,255,0.55)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';

export function createBlobStage(container: HTMLElement, { reducedMotion, onReady }: StageOptions): StageHandle {
  /* ---------- renderer, camera, light ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = 'hero-canvas';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const camBase = new THREE.Vector3(0, 0.25, 8);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb8b8b8, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 1.4);
  rim.position.set(-4, 2, -4);
  scene.add(rim);

  /* ---------- the character ---------- */
  // root (float + intro scale) > squash (pivots at the base) > look (turns toward the pointer)
  const root = new THREE.Group();
  const squash = new THREE.Group();
  const look = new THREE.Group();
  squash.position.y = BOTTOM;
  look.position.y = -BOTTOM;
  root.add(squash);
  squash.add(look);
  scene.add(root);

  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xf2f2f0,
    roughness: 0.58,
    sheen: 0.7,
    sheenRoughness: 0.75,
    sheenColor: new THREE.Color(0xffffff),
    clearcoat: 0.06,
    envMapIntensity: 0.75,
  });
  const ink = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.22, metalness: 0 });

  const body = new THREE.Mesh(bodyGeometry(), skin);
  look.add(body);

  // Eyes and mouth sit on the surface: cast a ray at the body to find where each one lands.
  const ray = new THREE.Raycaster();
  const place = (mesh: THREE.Mesh, x: number, y: number, depth: number) => {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(body)[0];
    if (!hit || !hit.face) return;
    const normal = hit.face.normal.clone();
    mesh.position.copy(hit.point).addScaledVector(normal, -depth);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
    look.add(mesh);
  };
  const eyeGeo = new THREE.SphereGeometry(0.075, 32, 20);
  const eyes = [-0.27, 0.27].map((x) => {
    const eye = new THREE.Mesh(eyeGeo, ink);
    eye.scale.set(1, 1.22, 0.5);
    place(eye, x, 0.12, 0.012);
    return eye;
  });
  // A smile: half a torus turned into a U, with round caps on both ends.
  const SMILE_R = 0.085;
  const SMILE_T = 0.019;
  const mouthWrap = new THREE.Group();
  const smile = new THREE.Mesh(new THREE.TorusGeometry(SMILE_R, SMILE_T, 14, 40, Math.PI), ink);
  smile.rotation.z = Math.PI;
  const capGeo = new THREE.SphereGeometry(SMILE_T, 14, 10);
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(capGeo, ink);
    cap.position.x = SMILE_R * side;
    mouthWrap.add(cap);
  }
  mouthWrap.add(smile);
  mouthWrap.scale.set(1, 0.72, 0.5);
  {
    ray.set(new THREE.Vector3(0, -0.075, 5), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(body)[0];
    if (hit) mouthWrap.position.copy(hit.point).add(new THREE.Vector3(0, SMILE_R * 0.72, -0.004));
    look.add(mouthWrap);
  }

  // Stubby arms on shoulder pivots, so a wave rotates from the body.
  const armGeo = new THREE.SphereGeometry(0.2, 40, 28);
  const makeArm = (side: 1 | -1) => {
    const pivot = new THREE.Group();
    pivot.position.set(0.96 * side, -0.16, 0.02);
    const arm = new THREE.Mesh(armGeo, skin);
    arm.scale.set(1.4, 0.82, 0.86);
    arm.position.x = 0.16 * side;
    pivot.add(arm);
    look.add(pivot);
    return pivot;
  };
  const armR = makeArm(1);
  const armL = makeArm(-1);
  const REST = 0.28;

  /* ---------- props ---------- */
  const shadowTex = radialTexture(0.35);
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x000000, transparent: true, depthWrite: false, toneMapped: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = GROUND;
  shadow.scale.set(1, 0.55, 1);
  scene.add(shadow);

  const lineMat = new THREE.LineBasicMaterial({ color: 0x8c8c8c, transparent: true });
  const ringMat = new THREE.LineBasicMaterial({ color: 0x8c8c8c, transparent: true });
  const ring = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 256 }, (_, i) => new THREE.Vector3(Math.cos((i / 256) * Math.PI * 2) * 1.75, Math.sin((i / 256) * Math.PI * 2) * 1.75, 0)),
    ),
    ringMat,
  );
  const ringTilt = new THREE.Group();
  ringTilt.rotation.set(1.22, 0.18, -0.12);
  ringTilt.position.y = 0.05;
  ringTilt.add(ring);
  scene.add(ringTilt);
  const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), ink);
  ringTilt.add(satellite);

  const ico = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.34, 0)), lineMat);
  ico.position.set(-2.05, 1.15, -1.4);
  const cube = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.42, 0.42, 0.42)), lineMat);
  cube.position.set(2.15, -0.75, -1);
  scene.add(ico, cube);

  const DUST = 150;
  const dustPos = new Float32Array(DUST * 3);
  const dustSpeed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 7;
    dustPos[i * 3 + 1] = GROUND + Math.random() * 4.6;
    dustPos[i * 3 + 2] = -3 + Math.random() * 4;
    dustSpeed[i] = 0.3 + Math.random() * 0.7;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustTex = radialTexture(0.2);
  const dustMat = new THREE.PointsMaterial({ size: 0.06, map: dustTex, transparent: true, depthWrite: false, color: 0x7a7a7a, opacity: 0.75 });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  const applyTheme = () => {
    const dark = isDark();
    shadowMat.opacity = dark ? 0.75 : 0.32;
    const line = dark ? 0x6a6a6a : 0x8c8c8c;
    lineMat.color.setHex(line);
    ringMat.color.setHex(line);
    dustMat.color.setHex(dark ? 0x8a8a8a : 0x6f6f6f);
    renderer.toneMappingExposure = dark ? 0.92 : 1.05;
  };
  applyTheme();

  /* ---------- state ---------- */
  const state = { intro: reducedMotion ? 1 : 0, props: reducedMotion ? 1 : 0, jump: 0, spin: 0, scroll: 0 };
  const pointer = new THREE.Vector2(0, 0); // -1..1 relative to the stage
  const lookAt = new THREE.Vector2(0, 0);
  let scroll = 0;

  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Narrow stages pull the camera back so the ring still fits.
    camBase.z = 8 * Math.max(1, 1.05 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  resize();

  /* ---------- GSAP moments ---------- */
  const tweened: object[] = [state, squash.scale, armR.rotation, armL.rotation, ...eyes.map((e) => e.scale)];
  armR.rotation.z = -REST;
  armL.rotation.z = REST;

  const wave = (delay = 0) =>
    gsap
      .timeline({ delay })
      .to(armR.rotation, { z: 1.7, duration: 0.45, ease: 'back.out(2)' })
      .to(armR.rotation, { z: 1.25, duration: 0.18, ease: 'sine.inOut', repeat: 5, yoyo: true })
      .to(armR.rotation, { z: -REST, duration: 0.6, ease: 'power3.inOut' });

  let disposed = false;
  if (!reducedMotion) {
    gsap.to(state, { intro: 1, duration: 1.6, delay: 0.25, ease: 'elastic.out(1, 0.55)' });
    gsap.to(state, { props: 1, duration: 1.4, delay: 0.5, ease: 'power3.out' });
    wave(1.4);
    const blink = () =>
      !disposed &&
      gsap
        .timeline({ delay: 2 + Math.random() * 3, onComplete: blink })
        .to(eyes.map((e) => e.scale), { y: 0.12, duration: 0.07, ease: 'power2.in' })
        .to(eyes.map((e) => e.scale), { y: 1.22, duration: 0.12, ease: 'power2.out' });
    blink();
  }

  let hopping = false;
  const hop = () => {
    if (hopping || reducedMotion) return;
    hopping = true;
    gsap
      .timeline({ onComplete: () => void (hopping = false) })
      .to(squash.scale, { x: 1.14, y: 0.8, z: 1.14, duration: 0.14, ease: 'power2.out' })
      .to(squash.scale, { x: 0.9, y: 1.14, z: 0.9, duration: 0.16, ease: 'power2.out' })
      .to(state, { jump: 0.8, duration: 0.36, ease: 'power2.out' }, '<')
      .to(armR.rotation, { z: 1.4, duration: 0.3, ease: 'power2.out' }, '<')
      .to(armL.rotation, { z: -1.4, duration: 0.3, ease: 'power2.out' }, '<')
      .to(state, { spin: Math.PI * 2, duration: 0.72, ease: 'power2.inOut' }, '<')
      .to(squash.scale, { x: 1, y: 1, z: 1, duration: 0.2 }, '<0.1')
      .to(state, { jump: 0, duration: 0.36, ease: 'power2.in' }, '>-0.36')
      .to(armR.rotation, { z: -REST, duration: 0.4, ease: 'power2.in' }, '<')
      .to(armL.rotation, { z: REST, duration: 0.4, ease: 'power2.in' }, '<')
      .to(squash.scale, { x: 1.1, y: 0.86, z: 1.1, duration: 0.1, ease: 'power2.out' })
      .to(squash.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' })
      .set(state, { spin: 0 });
  };

  const hero = container.closest('section') ?? container;
  const trigger = reducedMotion
    ? null
    : ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', onUpdate: (self) => void (state.scroll = self.progress) });

  /* ---------- render loop ---------- */
  let t = 0;
  let last = 0;
  const frame = (dt: number) => {
    t += dt;
    const ease = 1 - Math.exp(-dt * 5);
    lookAt.lerp(pointer, ease);
    scroll += (state.scroll - scroll) * ease;

    const float = reducedMotion ? 0 : Math.sin(t * 1.3) * 0.11;
    root.position.y = float + state.jump + scroll * 0.6;
    root.scale.setScalar(Math.max(state.intro, 0.001));
    look.rotation.set(-lookAt.y * 0.28 + scroll * 0.25, lookAt.x * 0.55 + state.spin + scroll * 0.9, -lookAt.x * 0.06);
    mouthWrap.scale.y = 0.72 + state.jump * 0.6; // a bigger grin while airborne

    const lift = float + state.jump + 0.12;
    const s = 1 - lift * 0.35;
    shadow.scale.set(s * state.intro, s * 0.55 * state.intro, 1);
    shadowMat.opacity = (isDark() ? 0.75 : 0.32) * (1 - lift * 0.45) * (1 - scroll);

    ring.rotation.z = t * 0.12 + scroll * 2;
    ringTilt.scale.setScalar(0.6 + 0.4 * state.props);
    ringMat.opacity = state.props * 0.9;
    const a = t * 0.55;
    satellite.position.set(Math.cos(a) * 1.75, Math.sin(a) * 1.75, 0);
    satellite.scale.setScalar(state.props);

    lineMat.opacity = state.props * 0.85;
    ico.rotation.set(t * 0.2, t * 0.3, 0);
    cube.rotation.set(t * -0.15, t * 0.22, t * 0.1);
    ico.position.y = 1.15 + Math.sin(t * 0.9) * 0.08 - scroll * 0.6;
    cube.position.y = -0.75 + Math.cos(t * 0.8) * 0.08 + scroll * 0.4;

    if (!reducedMotion) {
      for (let i = 0; i < DUST; i++) {
        let y = dustPos[i * 3 + 1] + dt * 0.12 * dustSpeed[i];
        if (y > GROUND + 4.6) y = GROUND;
        dustPos[i * 3 + 1] = y;
      }
      dustGeo.attributes.position.needsUpdate = true;
    }
    dust.rotation.y = lookAt.x * 0.12;
    dustMat.opacity = 0.75 * state.props;

    camera.position.set(camBase.x + lookAt.x * 0.25, camBase.y + lookAt.y * 0.15, camBase.z + scroll * 1.5);
    camera.lookAt(0, 0.05 + scroll * 0.3, 0);
    renderer.render(scene, camera);
  };

  let raf = 0;
  let running = false;
  let inView = true;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    frame(Math.min((now - last) / 1000, 0.05));
    last = now;
  };
  const sync = () => {
    const on = !reducedMotion && inView && !document.hidden;
    if (on && !running) {
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!on && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };
  const still = () => {
    if (!running) frame(0);
  };

  /* ---------- events ---------- */
  const ndc = new THREE.Vector2();
  const overBody = (e: PointerEvent) => {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObject(body).length > 0;
  };
  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    pointer.set(
      THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth / 2), -1, 1),
      THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight / 2), -1, 1),
    );
  };
  const onCanvasMove = (e: PointerEvent) => {
    renderer.domElement.classList.toggle('is-hover', !reducedMotion && overBody(e));
  };
  const onClick = (e: PointerEvent) => {
    if (overBody(e)) hop();
  };
  const onLeave = () => pointer.set(0, 0);

  const ro = new ResizeObserver(() => {
    resize();
    still();
  });
  ro.observe(container);
  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  io.observe(container);
  const mo = new MutationObserver(() => {
    applyTheme();
    still();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  if (!reducedMotion) window.addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  renderer.domElement.addEventListener('pointermove', onCanvasMove);
  renderer.domElement.addEventListener('pointerup', onClick);
  document.addEventListener('visibilitychange', sync);

  frame(0);
  sync();
  onReady?.();

  return {
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      trigger?.kill();
      gsap.killTweensOf(tweened);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', sync);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      shadowTex.dispose();
      dustTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
