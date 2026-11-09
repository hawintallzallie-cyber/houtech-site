/*
  iDRAC window, opened from the CS06 entries in a takeover tree. Quick (~1.8 s) intro:
    1. a small CMD flashes up and runs `start https://idrac-warden...`
    2. it grows into an isolated browser window showing the iDRAC9 login (copied from the user's screenshot)
    3. "root" + a masked password type themselves, Log In presses, the dashboard loads on the chosen page
  Close / Esc shrink it away. Reduced motion: straight to the page.
  Styles: src/styles/idrac.css (global, because this DOM is built here).
*/
import { gsap } from 'gsap';
import { DIAGRAMS } from './diagrams';
import { caseLink, caseUrl } from '../data/library';
import { host, sysInfo, logs, hardware, proxmoxJobs, stack, infos, type IdracPage } from '../data/idrac';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce() ? 0 : ms));
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const ph = (s: string) => (s.startsWith('[placeholder') ? `<span class="ir-ph">${esc(s)}</span>` : esc(s));

const ICON_SERVER = '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4"><rect x="6" y="5" width="30" height="11" rx="1"/><rect x="6" y="18" width="20" height="11" rx="1"/><rect x="6" y="31" width="20" height="11" rx="1"/><path d="M10 10.5h3M10 23.5h3M10 36.5h3"/><rect x="22" y="22" width="22" height="20" rx="1"/><path d="M22 27h22"/></svg>';
const X = '<svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor"><path d="M.5.5l9 9M9.5.5l-9 9"/></svg>';
const SEV = { ok: '<span class="ir-sev ok" title="Normal">✔</span>', warn: '<span class="ir-sev warn" title="Warning">!</span>', crit: '<span class="ir-sev crit" title="Critical">✕</span>' };

// address bar: ".home.arpa" is a quiet link to the DNS project (blue, no underline until hovered)
export const urlHTML = (url: string) => url.replace(/^(https:\/\/[^./]+)(\.home\.arpa)(.*)$/, (_, a, b, c) =>
  `${esc(a)}<a class="ir-suffix" href="/projects/dns" target="_blank" rel="noopener" title="home.arpa: my lab's DNS suffix">${b}</a>${esc(c)}`);

let open: { close: () => Promise<void> } | undefined;
let busy = false; // ignore extra clicks while the intro plays

function loginHTML() {
  return `
  <div class="ir-login">
    <div class="ir-login-ico">${ICON_SERVER}</div>
    <h1>Integrated Dell Remote Access Controller 9</h1>
    <p class="ir-ids"><b>${host.name}</b><i></i><b>${host.model}</b><i></i><b>${host.license}</b></p>
    <hr><p class="ir-hint">Type the User Name and Password and click Log In.</p><hr>
    <div class="ir-form">
      <label>Username:<input data-u readonly></label>
      <label><span>Password: <span class="ir-i">i</span></span><input data-p type="password" readonly></label>
      <label>Domain:<select disabled><option>This iDRAC</option></select></label>
    </div>
    <hr><p class="ir-notice"><svg viewBox="0 0 12 14" width="12" height="14" fill="none" stroke="currentColor"><path d="M6 1l5 2v4c0 3-2.2 5-5 6-2.8-1-5-3-5-6V3z"/></svg> <b>Security Notice</b>: By accessing this computer, you confirm that such access complies with your organization's security policy.</p><hr>
    <button type="button" class="ir-btn" data-login>Log In</button>
    <svg class="ir-mark" viewBox="0 0 200 200" aria-label="Dell" role="img">
      <circle cx="100" cy="100" r="90" fill="none" stroke="#fff" stroke-width="11"/>
      <g fill="#fff" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="58">
        <text x="25" y="121">D</text>
        <text x="64" y="121" transform="rotate(-25 82 100)">E</text>
        <text x="105" y="121" letter-spacing="-2">LL</text>
      </g>
    </svg>
    <p class="ir-links"><u>Help</u><i></i><u>Drivers &amp; Downloads</u><i></i><u>Manuals</u><i></i><u>Dell TechCenter</u><i></i><u>About</u></p>
  </div>`;
}

function pageHTML(p: IdracPage) {
  if (p === 'system') return `
    <h2>System</h2>
    <section class="ir-card"><h3>Hardware Inventory</h3>
      <table class="ir-kv">${hardware.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${SEV.ok} ${esc(v)}</td></tr>`).join('')}</table></section>
    <section class="ir-card"><h3>Job Queue <small>Proxmox install</small></h3>
      <table class="ir-tbl"><thead><tr><th>Job</th><th>Status</th></tr></thead>
      <tbody>${proxmoxJobs.map((j) => `<tr><td>${ph(j.name)}</td><td class="${j.status.startsWith('Completed') ? 'ir-good' : ''}">${esc(j.status)}</td></tr>`).join('')}</tbody></table></section>`;
  if (p === 'stack') return `
    <h2>Configuration <small>Container Stack (CT MediaServer, Docker Compose)</small></h2>
    <div class="ir-banner ok">${SEV.ok} VPN ISOLATION ACTIVE: the downloader has no network unless the tunnel is up</div>
    <section class="ir-card"><table class="ir-tbl"><thead><tr><th>Service</th><th>Port</th><th>Role</th></tr></thead>
      <tbody>${stack.map((s) => {
        // any tool's name (in the name or port column) opens its info popup
        const info = (t: string) => {
          const key = Object.keys(infos).find((k) => t.includes(k));
          return key ? esc(t).replace(key, `<button type="button" class="ir-info" data-info="${key}" aria-haspopup="dialog">${key}</button>`) : esc(t);
        };
        return `<tr><td><b>${info(s.name)}</b></td><td>${info(s.port)}</td><td>${ph(s.role)}</td></tr>`;
      }).join('')}</tbody></table></section>
    <section class="ir-card ir-alert"><h3>${SEV.crit} Security event, Mon Nov 02 2026</h3>
      <p>A fake media release (an .iso hiding a Windows .exe) was refused at import, inspected on the server, removed and blocklisted.</p>
      <p>Fix, in layers: block risky file types at download, drop the bad source, raise minimum seeders to 5. Lesson: treat public sources as untrusted input.</p></section>`;
  return `
    <h2>Dashboard</h2>
    <div class="ir-actions"><span class="ir-act">⏻ Power Off System</span><span class="ir-act">☀ LED On ▾</span><span class="ir-act">More Actions ▾</span><span class="ir-refresh">⟳ Refresh</span></div>
    <div class="ir-grid">
      <section><h3>Health Information</h3><div class="ir-banner ok">${SEV.ok} SYSTEM IS HEALTHY</div>
        <div class="ir-health"><div><b>System Health</b><span class="ir-good">${SEV.ok} Healthy</span></div><div><b>Storage Health</b><span class="ir-good">${SEV.ok} Healthy</span></div></div></section>
      <section><h3>System Information</h3><table class="ir-kv">${sysInfo.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${esc(v)}</td></tr>`).join('')}</table></section>
      <section><h3>Virtual Console</h3><pre class="ir-vc">Welcome to the Proxmox Virtual Environment. Please use your
web browser to configure this server - connect to:

  https://warden:8006/

warden login: <span class="tk-cursor"></span></pre></section>
    </div>
    <section><h3>Recent Logs <a class="ir-more">view all</a></h3>
      <table class="ir-tbl"><thead><tr><th>Severity</th><th>Description</th><th>Date and Time</th></tr></thead>
      <tbody>${logs.map((l) => `<tr class="${l.sev}"><td>${SEV[l.sev]}</td><td>${esc(l.text)}</td><td>${l.date}</td></tr>`).join('')}</tbody></table></section>`;
}

function appHTML(p: IdracPage) {
  const nav: [IdracPage | '', string][] = [['dashboard', '⌂ Dashboard'], ['system', '▤ System ▾'], ['', '⛁ Storage ▾'], ['stack', '⚙ Configuration ▾'], ['', '▣ Maintenance ▾'], ['', '⚙ iDRAC Settings ▾']];
  return `
  <div class="ir-app">
    <header class="ir-top"><span class="ir-brand">${ICON_SERVER}<b>iDRAC9</b><i></i>${host.license}</span><span class="ir-search">Search</span><span class="ir-user">👤 ${host.user}</span></header>
    <nav class="ir-nav">${nav.map(([id, t]) => `<button type="button" ${id ? `data-page="${id}"` : 'disabled'} class="${id === p ? 'on' : ''}">${t}</button>`).join('')}</nav>
    <main class="ir-main" data-main>${pageHTML(p)}</main>
  </div>`;
}

export async function openIdrac(page: IdracPage, from?: HTMLElement) {
  if (open || busy) return;
  busy = true;
  const fast = reduce();

  // ---- 1. a fresh CMD flashes up
  const cmd = document.createElement('div');
  cmd.className = 'ir-cmd';
  cmd.innerHTML = `<div class="ir-cmd-bar"><span>Command Prompt</span>${X}</div><pre></pre>`;
  document.body.append(cmd);
  const pre = cmd.querySelector('pre')!;
  const o = from?.getBoundingClientRect();
  if (!fast) {
    await gsap.fromTo(cmd, { opacity: 0, scale: 0.85, x: o ? o.left + o.width / 2 - innerWidth / 2 : 0, y: o ? o.top - innerHeight / 2 : 0 }, { opacity: 1, scale: 1, x: 0, y: 0, duration: 0.18, ease: 'power3.out' });
    const line = `C:\\Users\\houtech>start ${host.url.replace('/restgui/start.html', '')}`;
    for (let i = 0; i <= line.length; i += 3) { pre.textContent = line.slice(0, i); await wait(8); }
    pre.textContent = line;
    await wait(140);
  }

  // ---- 2. it becomes the isolated browser window with the login
  const win = document.createElement('div');
  win.className = 'ir-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'iDRAC9: warden (demo)');
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">${ICON_SERVER} iDRAC9 - ${host.name} <em>(isolated session)</em></span><span class="ir-ctl"><span class="min"><svg viewBox="0 0 10 10" width="10" height="10" stroke="currentColor"><path d="M0 5.5h10"/></svg></span><span class="max"><svg viewBox="0 0 10 10" width="10" height="10" fill="none" stroke="currentColor"><rect x=".5" y=".5" width="9" height="9"/></svg></span><button type="button" class="x" data-close aria-label="Close">${X}</button></span></div>
    <div class="ir-addr"><span class="ir-ns">⚠ Not secure</span><span class="ir-url" data-url>${urlHTML(host.url)}</span>${caseLink(caseUrl('warden'))}</div>
    <div class="ir-view" data-view>${loginHTML()}</div>`;
  document.body.append(win);
  const view = win.querySelector<HTMLElement>('[data-view]')!;
  const c = cmd.getBoundingClientRect();
  const w = win.getBoundingClientRect();
  if (!fast) {
    gsap.to(cmd, { opacity: 0, duration: 0.2, onComplete: () => cmd.remove() });
    await gsap.fromTo(win, { x: c.left - w.left, y: c.top - w.top, width: c.width, height: c.height, opacity: 0.4 },
      { x: 0, y: 0, width: w.width, height: w.height, opacity: 1, duration: 0.34, ease: 'expo.out', clearProps: 'width,height' });
  } else cmd.remove();

  // ---- 3. auto login
  const u = view.querySelector<HTMLInputElement>('[data-u]')!;
  const pw = view.querySelector<HTMLInputElement>('[data-p]')!;
  const btn = view.querySelector<HTMLButtonElement>('[data-login]')!;
  u.classList.add('focus');
  for (const ch of host.user) { u.value += ch; await wait(55); }
  u.classList.remove('focus'); pw.classList.add('focus');
  for (let i = 0; i < 12; i++) { pw.value += '•'; await wait(32); } // a stand-in, not a real password
  pw.classList.remove('focus');
  btn.classList.add('press'); await wait(130); btn.classList.remove('press');
  view.classList.add('loading'); await wait(260);

  // ---- 4. dashboard on the requested page
  const show = (p: IdracPage) => {
    view.innerHTML = appHTML(p);
    win.querySelector<HTMLElement>('[data-url]')!.innerHTML = urlHTML(`https://${host.name}.home.arpa/restgui/index.html#/${p}`);
    view.querySelectorAll<HTMLButtonElement>('[data-page]').forEach((b) => b.addEventListener('click', () => show(b.dataset.page as IdracPage)));
    view.querySelectorAll<HTMLButtonElement>('[data-info]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); popInfo(b); }));
  };

  // ---- small "what is this?" popup with logo, the user's definition and a credit link
  const popInfo = (b: HTMLElement) => {
    win.querySelector('.ir-pop')?.remove();
    const i = infos[b.dataset.info!];
    if (!i) return;
    const pop = document.createElement('div');
    pop.className = i.diagram ? 'ir-pop wide' : 'ir-pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', i.title);
    pop.innerHTML = `
      <div class="ir-pop-hd">${i.logo ? `<img src="${i.logo}" alt="${esc(i.title)} logo" width="152" height="50"${i.logoHeight ? ` style="height:${i.logoHeight}px"` : ''}>` : `<b class="ir-pop-name">${esc(i.title)}</b>`}<button type="button" class="ir-pop-x" aria-label="Close">${X}</button></div>
      <p>${ph(i.text)}</p>
      ${i.diagram ? DIAGRAMS[i.diagram] : ''}
      ${i.extra ? `<h4 class="ir-pop-sub">${esc(i.extra.title)}</h4><p>${esc(i.extra.text)}</p>` : ''}
      <a href="${i.url}" target="_blank" rel="noopener">${esc(i.urlLabel)} ↗</a>${(i.more ?? []).map((m) => `<a href="${m.url}" target="_blank" rel="noopener">${esc(m.label)} ↗</a>`).join('')}`;
    win.append(pop);
    const r = b.getBoundingClientRect(), wr = win.getBoundingClientRect();
    const left = Math.min(r.left - wr.left, wr.width - pop.offsetWidth - 20);
    pop.style.left = `${Math.max(12, left)}px`;
    const below = r.bottom - wr.top + 8, room = wr.height - pop.offsetHeight - 12;
    if (below > room) pop.classList.add('no-arrow');
    pop.style.top = `${Math.max(12, Math.min(below, room))}px`;
    if (!fast) gsap.from(pop, { opacity: 0, y: -6, duration: 0.18, ease: 'power2.out' });
    const shut = () => { pop.remove(); document.removeEventListener('click', outside, true); };
    const outside = (e: Event) => { if (!pop.contains(e.target as Node)) shut(); };
    pop.querySelector('.ir-pop-x')!.addEventListener('click', shut);
    setTimeout(() => document.addEventListener('click', outside, true));
    pop.querySelector<HTMLElement>('a')!.focus();
  };
  show(page);
  view.classList.remove('loading');
  if (!fast) gsap.from(view.querySelector('.ir-main'), { opacity: 0, y: 8, duration: 0.25, ease: 'power2.out' });

  const close = async (minimize = false) => {
    open = undefined;
    document.removeEventListener('keydown', onKey, true);
    if (!fast) {
      await (minimize
        ? gsap.to(win, { transformOrigin: '0% 100%', x: 20 - win.getBoundingClientRect().left, y: innerHeight - win.getBoundingClientRect().bottom - 10, scale: 0.1, opacity: 0, duration: 0.25, ease: 'power2.in' })
        : gsap.to(win, { opacity: 0, scale: 0.94, duration: 0.15, ease: 'power1.out' }));
    }
    win.remove();
  };
  const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); close(); } };
  document.addEventListener('keydown', onKey, true); // capture: Esc closes this window, not the CMD behind it
  win.querySelector('[data-close]')!.addEventListener('click', () => close());
  win.querySelector('.ir-ctl .min')!.addEventListener('click', () => close(true));
  open = { close };
  busy = false;
}
