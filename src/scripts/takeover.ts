/*
  Takeover: a desk console maximizes over the whole screen (VM, toolbar, lab panel), clears,
  and runs that session's script fast, like a real shell. Close / minimize / restore / Esc animate it back.
  FLIP: freeze the window at its current rect (position: fixed), animate to the viewport, reverse on close.
*/
import { gsap } from 'gsap';
import { takeovers } from '../data/takeover';
import { consoles } from '../data/landing';
import { idracLinks, type IdracPage } from '../data/idrac';
import { openIdrac } from './idrac';
import { buildLinks, type BuildId } from '../data/builds';
import { openBuild, openContact } from './builds';
import { openRack } from './rack';
import { openProxmox } from './proxmox';
import { nodeLinks } from '../data/proxmox';

// tree folders that open a tab of the Blog portfolio
const FOLDERS: Record<string, string> = { Documentation: '/blog/documentation', Materials: '/blog/materials' };
import { openProject } from './projects';
import { projects, type ProjectId } from '../data/projects';

const RACK = ['Homelab', 'C:\USERS\HOUTECH\PORTFOLIO\HOMELAB'];

// the Contact folder and the entries inside it all open the same Explorer window
const CONTACT = ['Contact', 'Business Card.png', 'Email.url', 'Phone.vcf', 'LinkedIn.url', 'GitHub.url', 'Credly.url', 'MakerWorld.url'];

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, reduce() ? 0 : ms));

const RESTORE = '<svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1" overflow="visible"><rect x=".5" y="2.5" width="7" height="7" rx="1"/><path d="M2.5 2.5V1.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-1"/></svg>';

let active: { restore: (mode?: 'restore' | 'minimize' | 'close') => void } | undefined;
let runId = 0;

export function hasTakeover(slug: string) { return slug in takeovers; }

export async function takeover(slug: string) {
  const spec = takeovers[slug];
  const con = document.querySelector<HTMLElement>(`.console.${spec.console}`);
  if (!con || active) return;
  const id = ++runId;
  document.dispatchEvent(new Event('lab:finish')); // finish the desk typing so we own this window

  const screen = con.querySelector<HTMLElement>('.screen')!;
  const titleEl = con.querySelector<HTMLElement>('[data-title-el]');
  const maxBtn = con.querySelector<HTMLElement>('.ctl .max');
  const desk = con.closest<HTMLElement>('.desk');
  const saved = { html: screen.innerHTML, title: titleEl?.textContent ?? '', max: maxBtn?.innerHTML ?? '', style: con.getAttribute('style') ?? '' };

  // 1. freeze in place, leave a placeholder so the desk grid doesn't shift
  const r = con.getBoundingClientRect();
  const hole = document.createElement('div');
  hole.style.gridArea = getComputedStyle(con).gridArea;
  con.after(hole);
  if (desk) desk.style.zIndex = '30'; // lift the desk's stacking context above the lab panel
  const W = innerWidth, H = innerHeight;
  Object.assign(con.style, { position: 'fixed', left: '0', top: '0', width: `${W}px`, height: `${H}px`, zIndex: '60', margin: '0', transformOrigin: '0 0' });
  con.classList.add('takeover');
  if (maxBtn) maxBtn.innerHTML = RESTORE;

  // 2. maximize
  // Windows 10 style: the window scales as one picture (transform only), so text doesn't rewrap mid-animation
  await gsap.fromTo(con, { x: r.left, y: r.top, scaleX: r.width / W, scaleY: r.height / H }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: reduce() ? 0 : 0.25, ease: 'power2.out' });

  // 3. run the script
  const line = (text: string, cls = '') => {
    const d = document.createElement('div');
    d.className = `tk-line ${cls}`;
    d.textContent = text || ' ';
    screen.append(d);
    screen.scrollTop = screen.scrollHeight;
    return d;
  };
  const alive = () => id === runId && !!active;
  const prompt = (cwd: string) => `${cwd}>`;
  let cwd = spec.cwd;

  active = {
    restore: async (mode = 'restore') => {
      active = undefined; runId++;
      const fresh = mode !== 'restore';
      if (mode === 'restore') {
        // restore button / Esc: shrink back to its spot with the earlier contents
        const h = hole.getBoundingClientRect();
        await gsap.to(con, { x: h.left, y: h.top, scaleX: h.width / W, scaleY: h.height / H, duration: reduce() ? 0 : 0.22, ease: 'power2.inOut' });
      } else if (mode === 'minimize' && !reduce()) {
        // shrink and fall into the bottom-left corner
        await gsap.to(con, { x: 20, y: H - 60, scaleX: 0.1, scaleY: 0.1, opacity: 0, duration: 0.25, ease: 'power2.in' });
      } else if (mode === 'close' && !reduce()) {
        // brief shrink-and-fade from the window's centre
        gsap.set(con, { transformOrigin: '50% 50%' });
        await gsap.to(con, { scaleX: 0.94, scaleY: 0.94, opacity: 0, duration: 0.15, ease: 'power1.out' });
      }
      gsap.set(con, { clearProps: 'all' }); // also resets GSAP's remembered transform
      con.setAttribute('style', saved.style);
      con.classList.remove('takeover');
      hole.remove();
      if (desk) desk.style.zIndex = '';
      if (titleEl) titleEl.textContent = saved.title;
      if (maxBtn) maxBtn.innerHTML = saved.max;
      if (fresh) {
        // a brand-new shell: startup banner and an empty prompt
        const shell = consoles.find((c) => c.kind === spec.console)!;
        screen.innerHTML = '';
        (shell.banner ?? []).forEach((b) => line(b));
        const cursor = document.createElement('span');
        cursor.className = 'tk-cursor';
        line(shell.prompt).append(cursor);
        if (mode === 'minimize' && !reduce()) gsap.fromTo(con, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 0.18, ease: 'power2.out', clearProps: 'opacity,transform' });
      } else {
        screen.innerHTML = saved.html;
      }
      screen.scrollTop = screen.scrollHeight;
    },
  };

  screen.innerHTML = '';
  line(prompt(cwd) + 'cls');
  await sleep(120);
  screen.innerHTML = '';
  for (const step of spec.script) {
    if (!alive()) return;
    const l = line(prompt(cwd));
    for (const ch of step.cmd) { if (!alive()) return; l.textContent += ch; await sleep(14); }
    if (titleEl) titleEl.textContent = `Command Prompt - ${step.cmd}`;
    await sleep(160);
    if (step.cmd.startsWith('cd ')) cwd = `${cwd}\\${step.cmd.slice(3)}`;
    for (const o of step.out) {
      if (!alive()) return;
      const l = line(o, o.startsWith('[placeholder') ? 'tk-ph' : '');
      // CS06 entries open the iDRAC window
      const key = [...Object.keys(idracLinks), ...Object.keys(buildLinks), ...CONTACT, ...RACK, ...projects.map((x) => x.title), ...Object.keys(FOLDERS), ...Object.keys(nodeLinks)].find((k) => o.endsWith(k));
      if (key) {
        l.textContent = o.slice(0, o.length - key.length);
        const a = document.createElement('button');
        a.type = 'button'; a.className = 'tk-link'; a.textContent = key;
        if (idracLinks[key]) a.dataset.idrac = idracLinks[key];
        else if (buildLinks[key]) a.dataset.build = buildLinks[key];
        else if (RACK.includes(key)) a.dataset.rack = '';
        else if (nodeLinks[key]) a.dataset.pve = nodeLinks[key];
        else if (FOLDERS[key]) a.dataset.href = FOLDERS[key];
        else if (projects.some((x) => x.title === key)) a.dataset.project = projects.find((x) => x.title === key)!.id;
        else a.dataset.contact = '';
        l.append(a);
      }
      await sleep(16);
    }
    if (titleEl) titleEl.textContent = 'Command Prompt';
    if (step.out.at(-1) !== '') line(''); // CMD always leaves one blank line before the next prompt
    await sleep(140);
  }
  if (!alive()) return;
  const end = line(prompt(cwd));
  const cur = document.createElement('span'); cur.className = 'tk-cursor'; end.append(cur);
}

export function restoreTakeover() { active?.restore(); }

// window controls + Esc while maximized (one listener for the page)
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const link = t.closest<HTMLElement>('.tk-link[data-idrac]');
  if (link) { openIdrac(link.dataset.idrac as IdracPage, link); return; }
  const build = t.closest<HTMLElement>('.tk-link[data-build]');
  if (build) { openBuild(build.dataset.build as BuildId, build); return; }
  if (t.closest('.tk-link[data-contact]')) { openContact(); return; }
  const pve = t.closest<HTMLElement>('.tk-link[data-pve]');
  if (pve) { openProxmox(pve.dataset.pve!, pve); return; }
  const folder = t.closest<HTMLElement>('.tk-link[data-href]');
  if (folder) { window.open(folder.dataset.href, '_blank', 'noopener'); return; }
  const pj = t.closest<HTMLElement>('.tk-link[data-project]');
  if (pj) { openProject(pj.dataset.project as ProjectId, pj); return; }
  const rackLink = t.closest<HTMLElement>('.tk-link[data-rack]');
  if (rackLink) { openRack(rackLink); return; }
  if (t.closest('.console.takeover .tab-x, .console.takeover .ctl > .x')) active?.restore('close'); // X: gone instantly
  else if (t.closest('.console.takeover .ctl > .min')) active?.restore('minimize'); // to the corner, then a new CMD pops up
  else if (t.closest('.console.takeover .ctl > span')) active?.restore();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && active) active.restore(); });
