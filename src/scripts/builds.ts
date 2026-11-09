/*
  Windows opened from the Recruiter tree:
    openBuild    a quick CMD flash, then a browser window with a rotating 3D model, the story and photos
    openContact  a File Explorer window: business card on top, ways to reach the user below
  three.js is loaded only when a model is opened, so the landing page stays light.
  Styles: src/styles/idrac.css (shared window chrome).
*/
import { gsap } from 'gsap';
import { caseLink, caseUrl } from '../data/library';
import { builds, card, channels, type BuildId } from '../data/builds';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const text = (s: string) => (s.startsWith('[placeholder') ? `<span class="ir-ph">${esc(s)}</span>` : esc(s));

const X = '<svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor"><path d="M.5.5l9 9M9.5.5l-9 9"/></svg>';
export const CTL = `<span class="ir-ctl"><span class="min"><svg viewBox="0 0 10 10" width="10" height="10" stroke="currentColor"><path d="M0 5.5h10"/></svg></span><span class="max"><svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="9" height="9"/></svg></span><button type="button" class="x" data-close aria-label="Close">${X}</button></span>`;

const CASE: Record<BuildId, string> = { intake: 'rack-intake-panel', router: 'router-nuc-mount', cooling: 'smart-cooling' };

let busy = false;

/** Shared open / close behaviour. Returns nothing; the window closes itself. */
export async function showWindow(win: HTMLElement, from: { left: number; top: number; width: number; height: number } | undefined, onClose?: () => void) {
  document.body.append(win);
  const w = win.getBoundingClientRect();
  if (!reduce()) {
    if (from) await gsap.fromTo(win, { x: from.left - w.left, y: from.top - w.top, width: from.width, height: from.height, opacity: 0.4 }, { x: 0, y: 0, width: w.width, height: w.height, opacity: 1, duration: 0.34, ease: 'expo.out', clearProps: 'width,height' });
    else await gsap.fromTo(win, { scale: 0.94, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: 'power2.out' });
  }
  const close = async (minimize = false) => {
    document.removeEventListener('keydown', onKey, true);
    if (!reduce()) {
      const r = win.getBoundingClientRect();
      await (minimize
        ? gsap.to(win, { transformOrigin: '0% 100%', x: 20 - r.left, y: innerHeight - r.bottom - 10, scale: 0.1, opacity: 0, duration: 0.25, ease: 'power2.in' })
        : gsap.to(win, { opacity: 0, scale: 0.94, duration: 0.15, ease: 'power1.out' }));
    }
    onClose?.();
    win.remove();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true);
  win.querySelector('[data-close]')!.addEventListener('click', () => close());
  win.querySelector('.ir-ctl .min')!.addEventListener('click', () => close(true));
}

/** The quick CMD flash shared by these windows. Returns where the new window should grow from. */
export async function flashCmd(url: string, link?: HTMLElement) {
  if (reduce()) return undefined;
  const cmd = document.createElement('div');
  cmd.className = 'ir-cmd';
  cmd.innerHTML = `<div class="ir-cmd-bar"><span>Command Prompt</span>${X}</div><pre></pre>`;
  document.body.append(cmd);
  const o = link?.getBoundingClientRect();
  await gsap.fromTo(cmd, { opacity: 0, scale: 0.85, x: o ? o.left + o.width / 2 - innerWidth / 2 : 0, y: o ? o.top - innerHeight / 2 : 0 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.18, ease: 'power3.out' });
  const pre = cmd.querySelector('pre')!;
  const line = `C:\\Users\\houtech>start ${url}`;
  for (let i = 0; i <= line.length; i += 3) { pre.textContent = line.slice(0, i); await new Promise((r) => setTimeout(r, 8)); }
  pre.textContent = line;
  await new Promise((r) => setTimeout(r, 140));
  const from = cmd.getBoundingClientRect();
  gsap.to(cmd, { opacity: 0, duration: 0.2, onComplete: () => cmd.remove() });
  return from;
}

async function mountModel(host: HTMLElement, url: string) {
  const [THREE, { GLTFLoader }, { OrbitControls }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/controls/OrbitControls.js'),
  ]);
  const size = () => [host.clientWidth, host.clientHeight] as const;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(...size());
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8f98, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 1.5, 2);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(32, size()[0] / size()[1], 1, 8000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.enableZoom = false; // the mouse wheel keeps scrolling the page
  controls.autoRotate = !reduce();
  controls.autoRotateSpeed = 2.2;

  const gltf = await new GLTFLoader().loadAsync(url);
  gltf.scene.traverse((o) => {
    const mesh = o as import('three').Mesh;
    if (mesh.isMesh) (mesh.material as import('three').MeshStandardMaterial).flatShading = true;
  });
  scene.add(gltf.scene);
  const radius = new THREE.Box3().setFromObject(gltf.scene).getBoundingSphere(new THREE.Sphere()).radius;
  // fit to whichever field of view is tighter, so narrow phone screens don't crop the model
  const halfV = THREE.MathUtils.degToRad(16);
  const halfH = Math.atan(Math.tan(halfV) * camera.aspect);
  const dist = (radius / Math.sin(Math.min(halfV, halfH))) * 0.86;
  camera.position.set(dist * 0.35, dist * 0.22, dist * 0.91);

  const onResize = () => { const [w, h] = size(); if (!w || !h) return; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h); };
  const ro = new ResizeObserver(onResize);
  ro.observe(host);
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

  return () => { ro.disconnect(); renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); };
}

export async function openBuild(id: BuildId, link?: HTMLElement) {
  if (busy) return;
  busy = true;
  const b = builds[id];

  const from = await flashCmd(`https://houtech.com/builds/${id}`, link);

  const win = document.createElement('div');
  win.className = 'ir-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', b.title);
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">${esc(b.title)}</span>${CTL}</div>
    <div class="ir-addr"><span class="ir-url">https://houtech.com/builds/${id}</span>${caseLink(caseUrl(CASE[id]))}</div>
    <div class="ir-view bw${b.model ? '' : ' bw-nomodel'}">
      ${b.model ? '<div class="bw-stage" data-stage aria-label="3D model. Drag to rotate." role="img"></div>' : ''}
      <article class="bw-text">
        <h2>${esc(b.title)}</h2>
        <p>${text(b.why)}</p>
        <p>${text(b.process)}</p>
        ${b.photos.length ? `<div class="bw-photos">${b.photos.map((p) => `<img src="${esc(p.src)}" alt="${esc(p.alt)}" loading="lazy">`).join('')}</div>` : ''}
      </article>
    </div>`;

  let dispose: (() => void) | undefined;
  let closed = false;
  await showWindow(win, from, () => { closed = true; dispose?.(); });
  busy = false;
  const stage = win.querySelector<HTMLElement>('[data-stage]');
  if (stage && b.model) {
    const stop = await mountModel(stage, b.model);
    if (closed) stop(); else dispose = stop;
  }
}

export async function openContact() {
  if (busy) return;
  busy = true;
  const win = document.createElement('div');
  win.className = 'ir-win ex';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Contact');
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">Contact</span>${CTL}</div>
    <div class="ex-ribbon"><span class="on">File</span><span>Home</span><span>Share</span><span>View</span></div>
    <div class="ex-addr"><span class="ex-path">This PC &rsaquo; Portfolio &rsaquo; Contact</span></div>
    <div class="ir-view ex-body">
      <section class="ex-card">
        <b>${text(card.name)}</b>
        <span>${text(card.role)}</span>
        <span>${esc(card.site)}</span>
      </section>
      <table class="ex-list"><tbody>
        ${channels.map((c) => {
          const v = c.value ? (c.href ? `<a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.value)}</a>` : esc(c.value)) : `<span class="ir-ph">[placeholder]</span>`;
          return `<tr><td>${esc(c.name)}</td><td>${v}</td></tr>`;
        }).join('')}
      </tbody></table>
    </div>`;
  await showWindow(win, undefined);
  busy = false;
}
