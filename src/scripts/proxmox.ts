/*
  Proxmox-style window for pve and pve-nuc: same quick flash and auto login as iDRAC,
  then a Datacenter tree, a section menu, the page, and a Tasks log.
  Styles: src/styles/proxmox.css.
*/
import { gsap } from 'gsap';
import { cluster, nodes } from '../data/proxmox';
import { caseLink, caseUrl } from '../data/library';
import { CTL, flashCmd, showWindow } from './builds';
import { urlHTML } from './idrac';
import { dnsTraceHTML, dnssecHTML, startDnsTrace } from './dns-trace';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const text = (s: string) => (s.startsWith('[placeholder') ? `<span class="ir-ph">${esc(s)}</span>` : esc(s));
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms: number) => new Promise((r) => setTimeout(r, reduce() ? 0 : ms));
const rows = (r: [string, string][], raw = false) => `<table class="pv-kv">${r.map(([k, v]) => `<tr><td>${esc(k)}</td><td>${raw ? v : esc(v)}</td></tr>`).join('')}</table>`;
const blockList = (name: string, url: string, full: string, blocks: string) => `<span class="pv-src"><a href="${url}" target="_blank" rel="noopener">${name}</a><span class="pv-tip" role="tooltip"><b>${full}</b>${blocks}</span></span>`;
const brand = '<span class="pv-brand"><b><i>X</i>PROXMOX</b> Virtual Environment ' + cluster.version + '</span>';

function loginHTML() {
  return `<div class="pv pv-loginwrap">
    <header class="pv-top">${brand}</header>
    <div class="pv-login">
      <h2>Proxmox VE Login</h2>
      <label>User name<input data-u readonly></label>
      <label>Password<input data-p type="password" readonly></label>
      <label>Realm<select disabled><option>Linux PAM standard authentication</option></select></label>
      <button type="button" data-login>Login</button>
    </div>
  </div>`;
}

const dnsTerms = `<section class="pv-note"><h3>Who does what</h3>${rows([
  ['Stub resolver', 'The small DNS client on your device. It asks Technitium and waits.'],
  ['Recursive resolver', 'Technitium. It walks root, TLD and authoritative for you, then caches the answer.'],
  ['Authoritative server', 'Holds the real records for a zone. Technitium is this for home.arpa.'],
])}</section>`;

const dnsPanels = () => `<div class="pv-cards">
    <section class="pv-note"><h3>Block lists</h3>
      <div class="pv-meter">
        <div><span>Block list memory</span><span>39% (about 600 MB of 1536 MiB)</span></div>
        <i><b style="width:39%"></b></i>
        <small>Estimated at about 300 MB per million domains</small>
      </div>
      ${rows([['Domains blocked', '1,961,099'], ['Lists', `${blockList('HaGeZi TIF', 'https://github.com/hagezi/dns-blocklists', 'HaGeZi Threat Intelligence Feeds', 'Malware, phishing, command-and-control and scam domains.')}, ${blockList('StevenBlack', 'https://github.com/StevenBlack/hosts', 'StevenBlack hosts, fakenews-gambling-porn', 'Ads and malware, plus fake news, gambling and adult sites.')}`], ['Update', 'Every 24 hours'], ['Response', 'NXDOMAIN']], true)}
    </section>
    <section class="pv-note"><h3>Top clients</h3>
      <table class="pv-tbl"><thead><tr><th>Client</th><th>Queries</th><th>Blocked</th></tr></thead>
      <tbody><tr><td>admin-pc.home.arpa</td><td>1,136</td><td>649</td></tr></tbody></table>
    </section>
  </div>
  <div class="pv-cards wide">
    <section class="pv-note"><h3>Cache poisoning and spoofing</h3>
      <p>Cache poisoning slips a forged answer into a resolver’s cache, so everyone using it gets sent to the wrong address. Technitium validates DNSSEC, so a forged answer for a signed domain fails its signature and the client gets SERVFAIL. No DNS server is immune: unsigned domains can’t be checked this way, so those rely on random query IDs and source ports. Recursion only answers private networks, so nobody outside can make it look anything up.</p>
    </section>
    ${dnssecHTML()}
  </div>`;

function page(key: string) {
  const [n, sub] = key.split('/');
  const node = nodes[n];
  const guest = node.guests.find((g) => String(g.id) === sub);
  if (guest) return { title: `${guest.kind === 'VM' ? 'Virtual Machine' : 'Container'} ${guest.id} (${guest.name}) on node '${node.name}'`, body: guest.diagram === 'dns' ? `<div class="pt-split"><div>${rows(guest.rows)}<p class="pv-story">${text(guest.story)}</p>${guest.note ? `<section class="pv-note"><h3>Personal note</h3><p>${esc(guest.note)}</p></section>` : ''}${dnsPanels()}</div><div class="pt-side">${dnsTraceHTML()}${dnsTerms}</div></div>` :`${rows(guest.rows)}<p class="pv-story">${text(guest.story)}</p>`, menu: [] as [string, string][] };
  const menu: [string, string][] = [['Summary', n], ['Hardware', `${n}/hardware`]];
  const title = `Node '${node.name}'`;
  if (sub === 'hardware') return { title, body: rows(node.hardware), menu };
  return { title, menu, body: `${rows([['Node', node.role], ...node.summary])}
    <h3>Guests</h3>
    <table class="pv-tbl"><thead><tr><th>ID</th><th>Type</th><th>Name</th></tr></thead><tbody>${node.guests.map((g) => `<tr data-go="${n}/${g.id}"><td>${g.id}</td><td>${g.kind}</td><td>${esc(g.name)}</td></tr>`).join('')}</tbody></table>
    <p class="pv-story">${text(node.story)}</p>` };
}

function appHTML(key: string) {
  const [n] = key.split('/');
  const p = page(key);
  const dot = '<i class="pv-up"></i>';
  return `<div class="pv">
    <header class="pv-top">${brand}<span class="pv-user">root@pam</span></header>
    <div class="pv-main">
      <nav class="pv-tree" aria-label="Datacenter">
        <div class="pv-dc">Datacenter (${cluster.name})</div>
        ${Object.entries(nodes).map(([id, nd]) => `
          <button type="button" class="${key === id ? 'on' : ''}" data-go="${id}">${dot}${esc(nd.name)}</button>
          ${id === n ? nd.guests.map((g) => `<button type="button" class="pv-guest ${key === `${id}/${g.id}` ? 'on' : ''}" data-go="${id}/${g.id}">${g.id} (${esc(g.name)})</button>`).join('') : ''}`).join('')}
      </nav>
      <nav class="pv-menu" aria-label="Section">${p.menu.map(([l, k]) => `<button type="button" class="${k === key ? 'on' : ''}" data-go="${k}">${l}</button>`).join('')}</nav>
      <main class="pv-page"><h2>${esc(p.title)}</h2>${p.body}</main>
    </div>
    <section class="pv-tasks">
      <div class="pv-tab">Tasks</div>
      <table class="pv-tbl"><thead><tr><th>Date</th><th>Node</th><th>Description</th><th>Status</th></tr></thead>
      <tbody>${nodes[n].tasks.map((t) => `<tr class="${t.ok === false ? 'bad' : ''}"><td>${t.date}</td><td>${esc(n)}</td><td>${esc(t.text)}</td><td>${t.ok === false ? 'Error, fixed' : 'OK'}</td></tr>`).join('')}</tbody></table>
    </section>
  </div>`;
}

const CASE: Record<string, string> = { 'pve/100': 'firewall-core-switch', 'pve-nuc/110': 'dns', warden: 'warden', 'warden/hardware': 'warden', 'warden/130': 'warden' };
let busy = false;

export async function openProxmox(key: string, link?: HTMLElement) {
  if (busy) return;
  busy = true;
  const url = (k: string) => `https://${k.split('/')[0]}.home.arpa:8006/`;
  const from = await flashCmd(url(key).replace('.home.arpa:8006/', '.home.arpa:8006'), link);
  const win = document.createElement('div');
  win.className = 'ir-win';
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', 'Proxmox: ' + key.split('/')[0] + ' (demo)');
  win.innerHTML = `
    <div class="ir-bar"><span class="ir-title">${key.split('/')[0]} - Proxmox Virtual Environment <em>(isolated session)</em></span>${CTL}</div>
    <div class="ir-addr"><span class="ir-ns">⚠ Not secure</span><span class="ir-url" data-url>${urlHTML(url(key))}</span><span data-case></span></div>
    <div class="ir-view" data-view>${loginHTML()}</div>`;
  let stopTrace: (() => void) | undefined;
  await showWindow(win, from, () => stopTrace?.());
  const view = win.querySelector<HTMLElement>('[data-view]')!;
  const u = view.querySelector<HTMLInputElement>('[data-u]')!, pw = view.querySelector<HTMLInputElement>('[data-p]')!, btn = view.querySelector<HTMLElement>('[data-login]')!;
  for (const ch of 'root') { u.value += ch; await wait(55); }
  for (let i = 0; i < 12; i++) { pw.value += '•'; await wait(32); } // a stand-in, not a real password
  btn.classList.add('press'); await wait(130);

  const show = (k: string) => {
    stopTrace?.(); stopTrace = undefined;
    view.innerHTML = appHTML(k);
    if (view.querySelector('.pt-wrap')) stopTrace = startDnsTrace(view);
    win.querySelector<HTMLElement>('.ir-title')!.firstChild!.textContent = `${k.split('/')[0]} - Proxmox Virtual Environment `;
    win.querySelector<HTMLElement>('[data-url]')!.innerHTML = urlHTML(url(k));
    win.querySelector<HTMLElement>('[data-case]')!.innerHTML = caseLink(caseUrl(CASE[k] ?? 'proxmox-cluster'));
    view.querySelectorAll<HTMLElement>('[data-go]').forEach((el) => el.addEventListener('click', () => show(el.dataset.go!)));
  };
  show(key);
  if (!reduce()) gsap.from(view.querySelector('.pv-page'), { opacity: 0, y: 6, duration: 0.2, ease: 'power2.out' });
  busy = false;
}
