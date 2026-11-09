/*
  Previous Projects windows. Same quick CMD flash and window chrome as the others;
  inside, each project gets a template based on how that project really looks.
  Styles: src/styles/projects.css.
*/
import { appliance, meridian, projects, resale, type ProjectId } from '../data/projects';
import { CTL, flashCmd, showWindow } from './builds';
import { examHTML, wireExam } from './exam-sim';
import { caseLink, caseUrl } from '../data/library';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const text = (s: string) => (s.startsWith('[placeholder') ? `<span class="ir-ph">${esc(s)}</span>` : esc(s));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wording = (p: { why: string; learned: string }) => `<p>${text(p.why)}</p><p>${text(p.learned)}</p>`;
const photos = (p: { photos: { src: string; alt: string }[] }) => p.photos.length
  ? `<div class="pj-photos">${p.photos.map((x) => `<img src="${esc(x.src)}" alt="${esc(x.alt)}" loading="lazy">`).join('')}</div>` : '';

function applianceHTML() {
  return `<div class="di">
    <div class="di-col">
      <section class="di-box">
        <h2>${esc(appliance.title)}</h2>
        <p>${esc(appliance.note)}</p>
        <ol class="di-steps">${appliance.steps.map((s, i) => `<li tabindex="0" data-step="${i}"><span class="di-ok" data-ok>[ .. ]</span> ${esc(s.text)}</li>`).join('')}</ol>
        <div class="di-bar"><i data-bar></i></div>
      </section>
      <aside class="di-box di-pop" data-pop hidden><h2 data-pop-title></h2><p data-pop-text></p></aside>
      <div class="di-grid">${appliance.boxes.map((b) => `<section class="di-box"><h2>${esc(b.title)}</h2><p>${text(b.text)}</p></section>`).join('')}</div>
      <section class="di-box"><h2>What it provides</h2><ul class="di-list">${appliance.provides.map(([k, v]) => `<li><b>${esc(k)}</b>: ${esc(v)}</li>`).join('')}</ul></section>
      <section class="di-box"><h2>Repository structure</h2><table class="di-repo">${appliance.repo.map(([f, d, more], i) => `<tr${more ? ` class="has-more" tabindex="0" data-file="${i}"` : ''}><td>${esc(f)}</td><td>${esc(d)}</td></tr>`).join('')}</table></section>
      ${appliance.photos.length ? `<section class="di-box">${photos(appliance)}</section>` : ''}
    </div>
  </div>`;
}

function meridianHTML() {
  return `<div class="mr">
    <header class="mr-hero">
      <img src="/img/projects/meridian-logo-white.png" alt="Meridian Marketing">
      <h2>${esc(meridian.title)}</h2>
      <p>${esc(meridian.question)}</p>
      <div class="mr-stats">${meridian.stats.map(([v, l]) => `<span><b>${v}</b>${l}</span>`).join('')}</div>
    </header>
    <section class="mr-sheet">
      <div>${wording(meridian)}${photos(meridian)}</div>
      <ul>${meridian.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    </section>
  </div>`;
}

function resaleHTML() {
  const node = (n: string) => `<li>${esc(n)}</li>`;
  return `<div class="rs">
    <section class="rs-flow">
      <h2>${esc(resale.title)}</h2>
      <ol>${resale.before.map(node).join('')}</ol>
      <div class="rs-gate">${esc(resale.gate)}</div>
      <ol>${resale.after.map(node).join('')}</ol>
    </section>
    <section class="rs-side">
      <div class="rs-stats">${resale.stats.map(([v, l]) => `<span><b>${v}</b> ${l}</span>`).join('')}</div>
      ${wording(resale)}${photos(resale)}
      <h3>It will never</h3>
      <ul>${resale.never.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    </section>
  </div>`;
}

const TEMPLATES: Record<ProjectId, () => string> = { exam: examHTML, appliance: applianceHTML, meridian: meridianHTML, resale: resaleHTML };

/** Per-template behaviour once the window is on screen. */
function wire(id: ProjectId, win: HTMLElement) {
  if (id === 'exam') wireExam(win);
  if (id === 'appliance') {
    const oks = [...win.querySelectorAll<HTMLElement>('[data-ok]')];
    const bar = win.querySelector<HTMLElement>('[data-bar]')!;
    const done = (i: number) => { oks[i].textContent = '[ OK ]'; oks[i].classList.add('ok'); bar.style.width = `${((i + 1) / oks.length) * 100}%`; };
    // hover or focus a step or file: its details open in a side box, and hide again on leaving
    const pop = win.querySelector<HTMLElement>('[data-pop]')!;
    const col = win.querySelector<HTMLElement>('.di-col')!;
    const hoverable = (el: HTMLElement, title: string, detail: string) => {
      const open = () => {
        pop.querySelector('[data-pop-title]')!.textContent = title;
        pop.querySelector('[data-pop-text]')!.innerHTML = text(detail);
        pop.hidden = false;
        pop.style.top = `${el.getBoundingClientRect().top - col.getBoundingClientRect().top - 12}px`;
      };
      const close = () => { pop.hidden = true; };
      el.addEventListener('mouseenter', open);
      el.addEventListener('mouseleave', close);
      el.addEventListener('focus', open);
      el.addEventListener('blur', close);
    };
    win.querySelectorAll<HTMLElement>('[data-step]').forEach((li) => { const st = appliance.steps[+li.dataset.step!]; hoverable(li, st.text, st.detail); });
    win.querySelectorAll<HTMLElement>('[data-file]').forEach((tr) => { const f = appliance.repo[+tr.dataset.file!]; hoverable(tr, f[0].replace(/^[├└─ ]+/, ''), f[2]); });
    if (reduce()) oks.forEach((_, i) => done(i));
    else oks.forEach((_, i) => setTimeout(() => { if (win.isConnected) done(i); }, 180 + i * 190));
  }
}

const CASE: Record<ProjectId, string> = { exam: 'exam-engine', appliance: 'network-appliance', meridian: 'meridian-marketing-os', resale: 'resale-os' };

let busy = false;

export async function openProject(id: ProjectId, link?: HTMLElement) {
  if (busy) return;
  busy = true;
  const p = projects.find((x) => x.id === id)!;
  const url = `https://houtech.com/projects/${id}`;
  const from = await flashCmd(url, link);
  const win = document.createElement('div');
  win.className = 'ir-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', p.title);
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">${esc(p.title)}</span>${CTL}</div>
    <div class="ir-addr"><span class="ir-url">${url}</span>${caseLink(caseUrl(CASE[id]))}</div>
    <div class="ir-view">${TEMPLATES[id]()}</div>`;
  await showWindow(win, from);
  busy = false;
  wire(id, win);
}
