/*
  Before / after DNS diagrams on the Technitium page, drawn like a network simulator:
  a logical workspace with devices and cables, an envelope that walks the path, and an event list.
  Before: a public resolver does the lookup. After: the lab's own resolver does.
*/
import { gsap } from 'gsap';

type Kind = 'pc' | 'router' | 'switch' | 'server' | 'cloud' | 'firewall';
type Dev = { x: number; y: number; kind: Kind; label: string; sub?: string };
type Ev = { path: string[]; info: string };
type Scene = { id: string; title: string; devs: Record<string, Dev>; links: [string, string][]; runs: { label: string; events: Ev[] }[] };

const WALK = (resolver: string, up: string[]) => {
  const out = (t: string) => [resolver, ...up, t];
  const back = (t: string) => [...out(t)].reverse();
  return [
    { path: out('ROOT'), info: 'Asks a root server about houtech.com' },
    { path: back('ROOT'), info: 'Referral: ask the .com servers' },
    { path: out('TLD'), info: 'Asks the .com TLD server' },
    { path: back('TLD'), info: 'Referral: ask the domain’s name server' },
    { path: out('AUTH'), info: 'Asks the authoritative server' },
    { path: back('AUTH'), info: 'Answer: the address for houtech.com' },
  ];
};

const world = (x: number) => ({ ROOT: { x, y: 34, kind: 'server', label: 'Root server' }, TLD: { x: x + 46, y: 98, kind: 'server', label: '.com TLD' }, AUTH: { x, y: 162, kind: 'server', label: 'Authoritative' } }) as const;
const WORLD_LINKS: [string, string][] = [['NET', 'ROOT'], ['NET', 'TLD'], ['NET', 'AUTH']];

const SCENES: Scene[] = [
  {
    id: 'before', title: 'Before: a public DNS server',
    devs: { PC: { x: 36, y: 98, kind: 'pc', label: 'Your device' }, RTR: { x: 130, y: 98, kind: 'router', label: 'Home router' }, NET: { x: 245, y: 98, kind: 'cloud', label: 'Internet' }, PUB: { x: 245, y: 34, kind: 'server', label: 'Public DNS', sub: 'someone else’s server' }, ...world(450) },
    links: [['PC', 'RTR'], ['RTR', 'NET'], ['NET', 'PUB'], ...WORLD_LINKS],
    runs: [{ label: 'Outside lookup', events: [
      { path: ['PC', 'RTR', 'NET', 'PUB'], info: 'Query leaves your network: houtech.com?' },
      ...WALK('PUB', ['NET']),
      { path: ['PUB', 'NET', 'RTR', 'PC'], info: 'Answer comes back to your device' },
    ] }],
  },
  {
    id: 'after', title: 'After: my own DNS server',
    devs: { PC: { x: 37, y: 98, kind: 'pc', label: 'Your device' }, SW: { x: 112, y: 98, kind: 'switch', label: 'core-sw1' }, DNS: { x: 112, y: 34, kind: 'server', label: 'Technitium', sub: 'CT 110 on pve-nuc' }, OPN: { x: 200, y: 98, kind: 'firewall', label: 'OPNsense' }, GW: { x: 288, y: 98, kind: 'router', label: 'ISP gateway' }, NET: { x: 382, y: 98, kind: 'cloud', label: 'Internet' }, ...world(475) },
    links: [['PC', 'SW'], ['SW', 'DNS'], ['SW', 'OPN'], ['OPN', 'GW'], ['GW', 'NET'], ...WORLD_LINKS],
    runs: [
      { label: 'Outside lookup', events: [
        { path: ['PC', 'SW', 'DNS'], info: 'Query stays on the LAN: houtech.com?' },
        { path: ['DNS'], info: 'Blocklists and home.arpa checked: no match' },
        ...WALK('DNS', ['SW', 'OPN', 'GW', 'NET']),
        { path: ['DNS'], info: 'Validates DNSSEC, then caches the answer' },
        { path: ['DNS', 'SW', 'PC'], info: 'Answer back to your device' },
      ] },
      { label: 'warden.home.arpa', events: [
        { path: ['PC', 'SW', 'DNS'], info: 'Query: warden.home.arpa?' },
        { path: ['DNS'], info: 'Authoritative for home.arpa: nothing leaves' },
        { path: ['DNS', 'SW', 'PC'], info: 'Answer from the local zone' },
      ] },
      { label: 'Blocked domain', events: [
        { path: ['PC', 'SW', 'DNS'], info: 'Query for a domain on a blocklist' },
        { path: ['DNS'], info: 'Matches a blocklist: nothing leaves' },
        { path: ['DNS', 'SW', 'PC'], info: 'NXDOMAIN: that domain does not exist' },
      ] },
    ],
  },
  {
    id: 'dnssec', title: 'How DNSSEC works on my network',
    devs: { PC: { x: 36, y: 98, kind: 'pc', label: 'Your device' }, DNS: { x: 150, y: 98, kind: 'server', label: 'Technitium' }, NET: { x: 270, y: 98, kind: 'cloud', label: 'Internet' }, ROOT: { x: 385, y: 34, kind: 'server', label: 'Root zone', sub: 'DS for the TLD' }, TLD: { x: 415, y: 98, kind: 'server', label: 'TLD zone', sub: 'DS for the domain' }, AUTH: { x: 385, y: 162, kind: 'server', label: 'Domain', sub: 'DNSKEY and RRSIG' } },
    links: [['PC', 'DNS'], ['DNS', 'NET'], ...WORLD_LINKS],
    runs: [
      { label: 'cloudflare.com', events: [
        { path: ['PC', 'DNS'], info: 'Query: cloudflare.com?' },
        { path: ['DNS'], info: 'Starts from the root key, its built-in trust anchor' },
        { path: ['DNS', 'NET', 'ROOT'], info: 'Asks with the DO bit: send the signatures too' },
        { path: ['ROOT', 'NET', 'DNS'], info: 'Signed DS: a hash of the .com key' },
        { path: ['DNS', 'NET', 'TLD'], info: 'Asks .com, checks its key against that DS' },
        { path: ['TLD', 'NET', 'DNS'], info: 'Signed DS: a hash of the domain’s key' },
        { path: ['DNS', 'NET', 'AUTH'], info: 'Asks the domain’s authoritative server' },
        { path: ['AUTH', 'NET', 'DNS'], info: 'A record, its RRSIG and the DNSKEY' },
        { path: ['DNS'], info: 'Every link verifies: Secure' },
        { path: ['DNS', 'PC'], info: 'Answer with AD = true' },
      ] },
      { label: 'dnssec-failed.org', events: [
        { path: ['PC', 'DNS'], info: 'Query: dnssec-failed.org?' },
        { path: ['DNS', 'NET', 'TLD'], info: 'Gets the DS for the domain from .org' },
        { path: ['TLD', 'NET', 'DNS'], info: 'DS: the fingerprint the domain’s key must match' },
        { path: ['DNS', 'NET', 'AUTH'], info: 'Fetches the domain’s DNSKEY' },
        { path: ['AUTH', 'NET', 'DNS'], info: 'Keys come back' },
        { path: ['DNS'], info: 'No key matches the DS: chain of trust broken' },
        { path: ['DNS', 'PC'], info: 'SERVFAIL: no answer beats a fake answer' },
      ] },
    ],
  },
];

function icon(d: Dev) {
  const { x, y } = d;
  const blue = '#3f7fbf', dark = '#2c5a8a';
  switch (d.kind) {
    case 'pc': return `<rect x="${x - 20}" y="${y - 20}" width="40" height="28" rx="2" fill="#dfe3e8" stroke="#555"/><rect x="${x - 16}" y="${y - 16}" width="32" height="20" fill="${blue}"/><path d="M${x - 8} ${y + 16}h16M${x} ${y + 8}v8" stroke="#555" stroke-width="2"/>`;
    case 'server': return `<rect x="${x - 14}" y="${y - 22}" width="28" height="44" rx="2" fill="#dfe3e8" stroke="#555"/><path d="M${x - 9} ${y - 13}h18M${x - 9} ${y - 5}h18M${x - 9} ${y + 3}h18" stroke="${dark}" stroke-width="2"/><circle cx="${x + 7}" cy="${y + 14}" r="2" fill="#3fae49"/>`;
    case 'switch': return `<rect x="${x - 26}" y="${y - 13}" width="52" height="26" rx="3" fill="${blue}" stroke="${dark}"/><path d="M${x - 15} ${y - 4}h26l-5-4M${x + 15} ${y + 4}h-26l5 4" fill="none" stroke="#fff" stroke-width="1.8"/>`;
    case 'router': return `<ellipse cx="${x}" cy="${y + 9}" rx="25" ry="10" fill="${dark}"/><rect x="${x - 25}" y="${y - 9}" width="50" height="18" fill="${dark}"/><ellipse cx="${x}" cy="${y - 9}" rx="25" ry="10" fill="${blue}"/><path d="M${x - 12} ${y - 9}h24M${x} ${y - 15}v12" stroke="#fff" stroke-width="1.8"/>`;
    case 'firewall': return `<rect x="${x - 24}" y="${y - 18}" width="48" height="36" fill="#c4553f" stroke="#7d3024"/><path d="M${x - 24} ${y - 6}h48M${x - 24} ${y + 6}h48M${x - 8} ${y - 18}v12M${x + 10} ${y - 18}v12M${x - 14} ${y - 6}v12M${x + 4} ${y - 6}v12M${x - 8} ${y + 6}v12M${x + 10} ${y + 6}v12" stroke="#f1d6cf"/>`;
    case 'cloud': return `<path d="M${x - 34} ${y + 16}a15 15 0 0 1 3-30a22 22 0 0 1 41-6a17 17 0 0 1 26 15a12 12 0 0 1-5 21z" transform="translate(-3 -3)" fill="#d9e6f2" stroke="#6d8aa8"/>`;
  }
}

function sceneHTML(s: Scene) {
  const links = s.links.map(([a, b]) => {
    const A = s.devs[a], B = s.devs[b];
    const lights = [0.36, 0.64].map((t) => `<circle cx="${A.x + (B.x - A.x) * t}" cy="${A.y + (B.y - A.y) * t}" r="3.2" fill="#2fbf4a"/>`).join('');
    return `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="#222" stroke-width="1.5"/>${lights}`;
  }).join('');
  const devs = Object.values(s.devs).map((d) => {
    // devices with a cable below them carry their label beside the icon, so the cable can't cross it
    const side = !!d.sub;
    const lx = side ? d.x + 24 : d.x, ly = side ? d.y - 2 : d.y + 36, anchor = side ? 'start' : 'middle';
    return `${icon(d)}<text x="${lx}" y="${ly}" text-anchor="${anchor}" font-size="12" font-weight="600" fill="#222">${d.label}</text>${d.sub ? `<text x="${lx}" y="${ly + 13}" text-anchor="${anchor}" font-size="10" fill="#555">${d.sub}</text>` : ''}`;
  }).join('');
  return `<section class="pt" data-scene="${s.id}" aria-label="${s.title}">
    <header class="pt-bar"><b>${s.title}</b>
      <span class="pt-ctl">${s.runs.length > 1 ? s.runs.map((r, i) => `<button type="button" data-run="${i}" class="${i ? '' : 'on'}">${r.label}</button>`).join('') : ''}<button type="button" data-play>Pause</button></span>
    </header>
    <div class="pt-body">
      <svg viewBox="0 0 560 208" role="img" aria-label="${s.title}. Network diagram with a packet moving along the path.">${links}${devs}
        <g data-pdu><rect x="-12" y="-8" width="24" height="16" rx="1.5" fill="#f5d33f" stroke="#8a7410"/><path d="M-12 -8l12 9 12-9" fill="none" stroke="#8a7410"/></g>
      </svg>
      <aside class="pt-events" aria-label="Event list"><ol data-events></ol></aside>
    </div>
  </section>`;
}

export const dnsTraceHTML = () => `<div class="pt-wrap">${SCENES.slice(0, 2).map(sceneHTML).join('')}</div>`;
export const dnssecHTML = () => sceneHTML(SCENES[2]);

/** Starts the animations and returns a function that stops them. */
export function startDnsTrace(root: HTMLElement) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stops = SCENES.map((s) => {
    const el = root.querySelector<HTMLElement>(`[data-scene=${s.id}]`)!;
    const pdu = el.querySelector<SVGGElement>('[data-pdu]')!;
    const list = el.querySelector<HTMLElement>('[data-events]')!;
    const playBtn = el.querySelector<HTMLButtonElement>('[data-play]')!;
    let tl: gsap.core.Timeline | undefined;

    const run = (i: number) => {
      tl?.kill();
      const r = s.runs[i];
      list.innerHTML = r.events.map((e) => `<li><span>${e.path[0] === e.path.at(-1) ? s.devs[e.path[0]].label : `${s.devs[e.path[0]].label} → ${s.devs[e.path.at(-1)!].label}`}</span>${e.info}</li>`).join('');
      const rows = [...list.children] as HTMLElement[];
      el.querySelectorAll<HTMLElement>('[data-run]').forEach((b) => b.classList.toggle('on', +b.dataset.run! === i));
      if (reduce) { pdu.style.display = 'none'; playBtn.hidden = true; rows.forEach((x) => x.classList.add('done')); return; }
      tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
      const start = s.devs[r.events[0].path[0]];
      tl.set(pdu, { attr: { transform: `translate(${start.x} ${start.y})` } });
      tl.call(() => rows.forEach((x) => x.classList.remove('on', 'done')));
      r.events.forEach((e, n) => {
        tl!.call(() => { rows.forEach((x, k) => { x.classList.toggle('on', k === n); x.classList.toggle('done', k < n); }); list.scrollTop = rows[n].offsetTop; });
        if (e.path.length === 1) tl!.to({}, { duration: 1.0 });
        e.path.slice(1).forEach((id) => {
          const d = s.devs[id];
          tl!.to(pdu, { attr: { transform: `translate(${d.x} ${d.y})` }, duration: 0.42, ease: 'none' });
        });
        tl!.to({}, { duration: 0.35 });
      });
      playBtn.textContent = 'Pause';
    };

    el.querySelectorAll<HTMLElement>('[data-run]').forEach((b) => b.addEventListener('click', () => run(+b.dataset.run!)));
    playBtn.addEventListener('click', () => { if (!tl) return; tl.paused(!tl.paused()); playBtn.textContent = tl.paused() ? 'Play' : 'Pause'; });
    run(0);
    return () => tl?.kill();
  });
  return () => stops.forEach((f) => f());
}
