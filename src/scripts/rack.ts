/*
  Home lab exploded view: a still 3D model (only moves when dragged) with callouts and leader lines.
  It renders on demand, not in a loop. Content lives in src/data/rack.ts.
*/
import { gsap } from 'gsap';
import { rack, parts } from '../data/rack';
import { CTL, flashCmd, showWindow } from './builds';
import { caseLink } from '../data/library';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LABEL_H = 54;
let busy = false;

/** Front panels drawn in code, so no real labels or serials ever reach the page. */
function drawFace(kind: 'dell' | 'switch') {
  const c = document.createElement('canvas');
  const g = c.getContext('2d')!;
  if (kind === 'dell') {
    c.width = 868; c.height = 174;
    g.fillStyle = '#17181b'; g.fillRect(0, 0, 868, 174);
    for (let i = 0; i < 8; i++) { // drive bays
      g.fillStyle = '#2b2d32'; g.fillRect(34 + i * 40, 18, 34, 138);
      g.fillStyle = i < 4 ? '#9aa0a8' : '#34363b'; g.fillRect(40 + i * 40, 28, 22, 10);
      if (i < 4) { g.fillStyle = '#5fd17a'; g.fillRect(44 + i * 40, 22, 4, 3); }
    }
    g.strokeStyle = '#30333a'; g.lineWidth = 1.5; // vent mesh
    for (const [x0, x1] of [[370, 600], [620, 800]]) {
      for (let x = x0; x <= x1; x += 8) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 152); g.stroke(); }
      for (let y = 22; y <= 152; y += 8) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); }
    }
    g.fillStyle = '#4ed06f'; g.beginPath(); g.arc(838, 30, 6, 0, 7); g.fill();
  } else {
    c.width = 880; c.height = 88;
    g.fillStyle = '#c4c6c2'; g.fillRect(0, 0, 880, 88);
    g.fillStyle = '#e8a93a'; g.fillRect(0, 16, 880, 9);
    for (let i = 0; i < 44; i++) { g.fillStyle = '#6d6f6d'; g.fillRect(8 + i * 20, 4, 11, 7); }
    g.fillStyle = '#35373b'; g.fillRect(52, 40, 110, 22); g.fillRect(200, 38, 170, 34); // console + SFP
    for (const x0 of [410, 620]) for (let i = 0; i < 8; i++) { // RJ45 banks
      g.fillStyle = '#26282b'; g.fillRect(x0 + (i % 4) * 44, i < 4 ? 32 : 60, 38, 24);
    }
    g.fillStyle = '#7fe05f'; for (let i = 0; i < 6; i++) g.fillRect(414 + i * 12, 28, 6, 3);
  }
  return c;
}

async function mount(stage: HTMLElement, layer: HTMLElement, lines: SVGSVGElement, slider: HTMLInputElement) {
  const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/controls/OrbitControls.js'),
  ]);
  const size = () => [stage.clientWidth, stage.clientHeight] as const;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(...size());
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.1);
  key.position.set(0.8, 1.4, 2);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(28, size()[0] / size()[1], 10, 30000);
  const centreY = 950;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, centreY, 30);
  controls.enablePan = false;
  controls.enableZoom = false; // still model: dragging is the only control
  controls.minPolarAngle = 0.5;
  controls.maxPolarAngle = 2;
  const fit = () => {
    const halfV = THREE.MathUtils.degToRad(14);
    const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
    const r = 1010, d = (r / Math.sin(Math.min(halfV, halfH * 0.72)));
    const dir = new THREE.Vector3(-0.74, 0.2, 0.64).normalize().multiplyScalar(d);
    camera.position.copy(controls.target).add(dir);
    controls.update();
  };
  fit();

  // ---- static frame: posts stay put, shelves ride with their tier
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.6 });
  const hx = rack.width / 2 - rack.post / 2, hz = rack.depth / 2 - rack.post / 2;
  const maxLift = Math.max(...rack.shelves.map((s) => s.lift));
  const posts = [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]].map(([x, z]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(rack.post / 2, rack.post / 2, 1), dark);
    post.position.set(x, 0, z);
    scene.add(post);
    return post;
  });
  type Mover = { obj: import('three').Object3D; base: import('three').Vector3; lift: number; up: number; px: number; pz: number };
  const movers: Mover[] = [];
  rack.shelves.forEach((s) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(rack.width, 6, rack.depth), new THREE.MeshStandardMaterial({ color: 0x3a3d43, roughness: 0.7, transparent: true, opacity: 0.5 }));
    shelf.position.set(0, s.y - 3, 0);
    scene.add(shelf);
    movers.push({ obj: shelf, base: shelf.position.clone(), lift: s.lift, up: 0, px: 0, pz: 0 });
  });

  // ---- parts
  const loader = new GLTFLoader();
  const byId = new Map<string, { obj: import('three').Object3D; mats: import('three').MeshStandardMaterial[] }>();
  await Promise.all(parts.map(async (p) => {
    let obj: import('three').Object3D;
    if (p.model) {
      obj = (await loader.loadAsync(p.model)).scene;
      obj.traverse((o) => { const m = o as import('three').Mesh; if (m.isMesh) (m.material as import('three').MeshStandardMaterial).flatShading = true; });
    } else {
      const geo = new THREE.BoxGeometry(...p.size!);
      const base = () => new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.65 });
      const mats = [base(), base(), base(), base(), base(), base()];
      if (p.face) {
        const tex = new THREE.CanvasTexture(drawFace(p.face));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        mats[p.face === 'dell' ? 4 : 1] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
      }
      const box = new THREE.Mesh(geo, mats);
      box.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x15171b, transparent: true, opacity: 0.45 })));
      obj = box;
    }
    obj.position.set(...p.pos);
    if (p.rotY) obj.rotation.y = p.rotY;
    scene.add(obj);
    const mats: import('three').MeshStandardMaterial[] = [];
    obj.traverse((o) => { const m = o as import('three').Mesh; if (m.isMesh) mats.push(...([m.material].flat() as import('three').MeshStandardMaterial[])); });
    byId.set(p.id, { obj, mats });
    movers.push({ obj, base: obj.position.clone(), lift: rack.shelves[p.shelf].lift, up: p.up ?? 0, px: p.pop?.[0] ?? 0, pz: p.pop?.[1] ?? 0 });
  }));

  // ---- callouts
  const paths = new Map<string, SVGPathElement>();
  const dots = new Map<string, SVGCircleElement>();
  const NS = 'http://www.w3.org/2000/svg';
  const labels = parts.filter((p) => p.name).map((p) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = `rk-label ${p.side}`;
    el.innerHTML = `<b>${esc(p.name!)}</b><span>${esc(p.role ?? '')}</span>`;
    layer.append(el);
    const path = document.createElementNS(NS, 'path'), dot = document.createElementNS(NS, 'circle');
    dot.setAttribute('r', '3');
    lines.append(path, dot);
    paths.set(p.id, path); dots.set(p.id, dot);
    const glow = (on: boolean) => {
      byId.get(p.id)!.mats.forEach((m) => m.emissive.setHex(on ? 0x2a6fbb : 0));
      path.classList.toggle('on', on);
      draw();
    };
    el.addEventListener('mouseenter', () => glow(true));
    el.addEventListener('mouseleave', () => glow(false));
    el.addEventListener('focus', () => glow(true));
    el.addEventListener('blur', () => glow(false));
    return { p, el };
  });

  const v = new THREE.Vector3();
  const narrow = () => stage.clientWidth < 700;
  function placeLabels() {
    if (narrow()) { lines.style.display = 'none'; return; }
    lines.style.display = '';
    const [w, h2] = size();
    for (const side of ['l', 'r'] as const) {
      const col = labels.filter((l) => l.p.side === side).map((l) => {
        const { obj } = byId.get(l.p.id)!;
        new THREE.Box3().setFromObject(obj).getCenter(v);
        v.project(camera);
        return { ...l, ax: (v.x * 0.5 + 0.5) * w, ay: (-v.y * 0.5 + 0.5) * h2, y: 0 };
      }).sort((a, b) => a.ay - b.ay);
      col.forEach((c, i) => { c.y = Math.max(c.ay - LABEL_H / 2, i ? col[i - 1].y + LABEL_H + 18 : 16); });
      const overflow = col.length ? col[col.length - 1].y + LABEL_H + 16 - h2 : 0;
      if (overflow > 0) { col.forEach((c) => { c.y -= overflow; }); for (let i = col.length - 2; i >= 0; i--) col[i].y = Math.min(col[i].y, col[i + 1].y - LABEL_H - 18); }
      col.forEach((c) => {
        c.el.style.transform = `translateY(${Math.round(c.y)}px)`;
        const lx = side === 'l' ? 232 : w - 232, ly = c.y + LABEL_H / 2;
        const elbow = side === 'l' ? lx + 22 : lx - 22;
        paths.get(c.p.id)!.setAttribute('d', `M${lx} ${ly}H${elbow}L${c.ax} ${c.ay}`);
        const d = dots.get(c.p.id)!; d.setAttribute('cx', String(c.ax)); d.setAttribute('cy', String(c.ay));
      });
    }
  }
  function draw() { renderer.render(scene, camera); placeLabels(); }

  const state = { k: 0 };
  const apply = () => {
    movers.forEach((m) => { m.obj.position.set(m.base.x + m.px * state.k, m.base.y + (m.lift + m.up) * state.k, m.base.z + m.pz * state.k); });
    const h = rack.height + maxLift * state.k;
    posts.forEach((post) => { post.scale.y = h; post.position.y = h / 2; });
    slider.value = String(state.k);
    draw();
  };
  controls.addEventListener('change', draw);
  slider.addEventListener('input', () => { gsap.killTweensOf(state); state.k = +slider.value; apply(); });
  const ro = new ResizeObserver(() => { const [w, hh] = size(); if (!w || !hh) return; camera.aspect = w / hh; camera.updateProjectionMatrix(); renderer.setSize(w, hh); fit(); });
  ro.observe(stage);

  apply();
  if (reduce()) { state.k = 1; apply(); } else gsap.to(state, { k: 1, duration: 0.8, delay: 0.15, ease: 'power2.inOut', onUpdate: apply });

  return () => { gsap.killTweensOf(state); ro.disconnect(); controls.dispose(); renderer.dispose(); };
}

export async function openRack(link?: HTMLElement) {
  if (busy) return;
  busy = true;
  const from = await flashCmd(rack.url, link);
  const win = document.createElement('div');
  win.className = 'ir-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', rack.title);
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">${esc(rack.title)}</span>${CTL}</div>
    <div class="ir-addr"><span class="ir-url">${esc(rack.url)}</span>${caseLink('/blog/home-lab', 'Home Lab details')}</div>
    <div class="ir-view rk" data-stage>
      <svg class="rk-lines" aria-hidden="true"></svg>
      <div class="rk-layer"></div>
      <label class="rk-range"><span>Assembled</span><input type="range" min="0" max="1" step="0.01" value="0" aria-label="Explode the rack"><span>Exploded</span></label>
    </div>`;
  let dispose: (() => void) | undefined, closed = false;
  await showWindow(win, from, () => { closed = true; dispose?.(); });
  busy = false;
  const stop = await mount(win.querySelector<HTMLElement>('[data-stage]')!, win.querySelector<HTMLElement>('.rk-layer')!, win.querySelector<SVGSVGElement>('.rk-lines')!, win.querySelector<HTMLInputElement>('.rk-range input')!);
  if (closed) stop(); else dispose = stop;
}
