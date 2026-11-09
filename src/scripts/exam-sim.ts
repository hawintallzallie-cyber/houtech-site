/*
  HouTech Exam Engine window: a rebuild of the real start and exam screens
  (OneDrive\Desktop\PastProjects\Prac Exam). The sample questions are written for this page;
  none come from the real question banks. Story captions are the user's own words.
  Styles: src/styles/exam.css.
*/
import { exam } from '../data/projects';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const L = 'ABCD';

type Domain = { name: string; count: number; pct: number; tag: string };
const DOMAINS: Domain[] = [
  { name: 'Networking Concepts', count: 21, pct: 23, tag: 'concepts' },
  { name: 'Network Implementation', count: 18, pct: 20, tag: 'implementation' },
  { name: 'Network Operations', count: 17, pct: 19, tag: 'operations' },
  { name: 'Network Security', count: 13, pct: 14, tag: 'security' },
  { name: 'Network Troubleshooting', count: 21, pct: 23, tag: 'troubleshooting' },
];

const QUESTIONS = [
  { d: 0, q: 'Which OSI layer is responsible for routing packets between networks?', o: ['Data Link', 'Network', 'Transport', 'Session'], a: 1, why: 'Routers work at Layer 3, the Network layer, and forward packets using IP addresses.' },
  { d: 1, q: 'A switch port must carry traffic for several VLANs to another switch. How should it be configured?', o: ['As an access port', 'As a mirror port', 'As a trunk port', 'As a loopback port'], a: 2, why: 'A trunk carries multiple VLANs over one link, using 802.1Q tags to keep them apart.' },
  { d: 2, q: 'Which DNS record type maps a hostname to an IPv4 address?', o: ['A', 'AAAA', 'PTR', 'MX'], a: 0, why: 'A records hold IPv4 addresses. AAAA is IPv6, PTR is the reverse lookup and MX is mail.' },
  { d: 3, q: 'A resolver returns SERVFAIL because a domain’s signatures cannot be verified. Which feature caused this?', o: ['DHCP snooping', 'Port security', 'NAT', 'DNSSEC validation'], a: 3, why: 'DNSSEC validation refuses an answer that fails its chain of trust rather than risk returning a forged one.' },
  { d: 4, q: 'A host has an address in the 169.254.0.0/16 range. What is the most likely cause?', o: ['It could not reach a DHCP server', 'Its DNS server is down', 'Its default gateway is wrong', 'Its cable is on the wrong VLAN trunk'], a: 0, why: 'A 169.254 address is APIPA: the host assigned itself one after getting no reply from DHCP.' },
];

const SCHEMES: Record<string, Record<string, string>> = {
  dark: {
    '--bg':'#0d0f12','--surface':'#151820','--surface2':'#1c2030','--surface3':'#232840',
    '--border':'#2a3045','--border2':'#3a4560',
    '--text':'#e8eaf0','--text2':'#8b92a8','--text3':'#5a6280',
    '--accent':'#4f8ef7','--accent-dim':'#1a2d55',
    '--green':'#34c77b','--green-dim':'#0d2e1d',
    '--red':'#f7524f','--red-dim':'#2e0d0d',
    '--amber':'#f7a83a','--amber-dim':'#2e1f0a',
    '--purple':'#a78bfa','--purple-dim':'#1e1640',
    '--teal':'#2dd4bf','--teal-dim':'#0a2e2a'
  },
  light: {
    '--bg':'#f0f2f5','--surface':'#ffffff','--surface2':'#e8ecf2','--surface3':'#d8dde8',
    '--border':'#c8cdd8','--border2':'#a0a8bc',
    '--text':'#1a1e2e','--text2':'#4a5270','--text3':'#8890a8',
    '--accent':'#1a6fd4','--accent-dim':'#cce0ff',
    '--green':'#1a9e5c','--green-dim':'#d0f5e4',
    '--red':'#d43030','--red-dim':'#ffe0e0',
    '--amber':'#c87800','--amber-dim':'#fff0cc',
    '--purple':'#6d44c8','--purple-dim':'#eae0ff',
    '--teal':'#1a9e9e','--teal-dim':'#ccf5f5'
  },
  highcontrast: {
    '--bg':'#000000','--surface':'#111111','--surface2':'#1a1a1a','--surface3':'#222222',
    '--border':'#555555','--border2':'#888888',
    '--text':'#ffffff','--text2':'#dddddd','--text3':'#aaaaaa',
    '--accent':'#ffff00','--accent-dim':'#333300',
    '--green':'#00ff88','--green-dim':'#003322',
    '--red':'#ff4444','--red-dim':'#330000',
    '--amber':'#ffaa00','--amber-dim':'#332200',
    '--purple':'#cc88ff','--purple-dim':'#220033',
    '--teal':'#00ffff','--teal-dim':'#003333'
  },
  sepia: {
    '--bg':'#0d0a14','--surface':'#130e1f','--surface2':'#1a1229','--surface3':'#221833',
    '--border':'#2e1f45','--border2':'#4a2e6e',
    '--text':'#f0eaf8','--text2':'#b89fd4','--text3':'#7a5fa0',
    '--accent':'#a855c8','--accent-dim':'#2a1040',
    '--green':'#34c77b','--green-dim':'#0d2e1d',
    '--red':'#f7524f','--red-dim':'#2e0d0d',
    '--amber':'#e07de0','--amber-dim':'#2a0d2a',
    '--purple':'#c084e8','--purple-dim':'#1e1040',
    '--teal':'#d8aaff','--teal-dim':'#1a0a30'
  },
  deuteranopia: {
    '--bg':'#0d0f12','--surface':'#141824','--surface2':'#1c2030','--surface3':'#242840',
    '--border':'#2a3045','--border2':'#3a4560',
    '--text':'#e8eaf0','--text2':'#8892b0','--text3':'#5a6280',
    '--accent':'#6b9fff','--accent-dim':'#1a2850',
    '--green':'#e8c040','--green-dim':'#302808',
    '--red':'#9999ff','--red-dim':'#1a1a40',
    '--amber':'#e8c040','--amber-dim':'#302808',
    '--purple':'#aaaaff','--purple-dim':'#1a1a40',
    '--teal':'#c0c0c0','--teal-dim':'#303030'
  },
  protanopia: {
    '--bg':'#0d0f12','--surface':'#141824','--surface2':'#1c2030','--surface3':'#242840',
    '--border':'#2a3045','--border2':'#3a4560',
    '--text':'#e8eaf0','--text2':'#8892b0','--text3':'#5a6280',
    '--accent':'#5599ff','--accent-dim':'#0a1e50',
    '--green':'#ffcc00','--green-dim':'#302800',
    '--red':'#8888ff','--red-dim':'#18183a',
    '--amber':'#ffcc00','--amber-dim':'#302800',
    '--purple':'#aaaaff','--purple-dim':'#1a1a40',
    '--teal':'#aaaaaa','--teal-dim':'#2a2a2a'
  }
};
const SCHEME_LABELS: [string, string][] = [['dark', 'Dark (default)'], ['light', 'Light'], ['highcontrast', 'High contrast'], ['sepia', 'Sepia'], ['deuteranopia', 'Deuteranopia'], ['protanopia', 'Protanopia']];

/* ---- build history ---- */
type Stage = { tab: string; caption: string; scene: string; steps: number };
const at = (n: number, html: string) => html.replace(/^<(\w+)/, `<$1 data-at="${n}"`);
const prompt = (s: string) => `<div class="hs-prompt">${s}</div>`;
const fileChip = (n: number) => at(n, '<div class="hs-file"><i></i>network_plus_exam.html</div>');
const CERTS = ['ITF+', 'A+', 'Linux+', 'Server+', 'Cloud+', 'Data+', 'Project+', 'CySA+', 'PenTest+', 'CASP+'];

const STAGES: Stage[] = [
  {
    tab: 'ChatGPT', steps: 4,
    caption: 'This is when I first started tinkering with generative AI. I was using ChatGPT to make basic questions, and I would respond in the prompt box.',
    scene: `<div class="hs-chat">${at(1, '<p class="ai">What port does HTTPS use?</p>')}${at(2, '<p class="me">443</p>')}${at(3, '<p class="ai">Correct. What port does SSH use?</p>')}${at(4, '<p class="me">22</p>')}</div>${prompt('Message ChatGPT')}`,
  },
  {
    tab: 'Gemini', steps: 3,
    caption: 'Later, I realized Gemini would generate practice quizzes inside of the AI, and I thought that was fascinating.',
    scene: `<div class="hs-chat">${at(1, '<p class="me">Quiz me on ports</p>')}${at(2, '<div class="hs-quiz"><b>Which port does DNS use?</b><span>22</span><span data-pick>53</span><span>80</span></div>')}</div>${prompt('Ask Gemini')}`,
  },
  {
    tab: 'Claude', steps: 4,
    caption: 'Then I went to Claude, and Claude’s approach was a lot different. It built a whole practice exam in an HTML file. This would later bring up a lot of issues in sharing and transferring the file over the internet, but I did not know that at the time.',
    scene: `<div class="hs-chat">${at(1, '<p class="me">Make me a practice exam</p>')}${at(2, '<p class="ai">Here is a full exam you can open in your browser.</p>')}${fileChip(3)}${at(4, '<div class="hs-mini"><div class="hs-mini-top"><i></i><b>89:54</b></div><div class="hs-mini-body"><div class="hs-mini-map">' + '<i></i>'.repeat(15) + '</div><div class="hs-mini-q"><i></i><i></i><i></i><i></i></div></div></div>')}</div>`,
  },
  {
    tab: 'Network+', steps: 13,
    caption: 'Later, I refined it for the Network+ because I was in my senior year of high school taking the CompTIA Network+ exam. I made this, shared it with the class, and showed it off. It was pretty impressive at the time, in my opinion.',
    scene: `<div class="hs-class">${fileChip(1)}<div class="hs-desks">${Array.from({ length: 12 }, (_, i) => at(i + 2, '<i></i>')).join('')}</div></div>`,
  },
  {
    tab: 'Free tiers', steps: 5,
    caption: 'I wanted to expand and sell them for every single one. So I made prompts that I would send to other AIs, because I kept hitting my Claude usage. I would have it make prompts, send them to all the free tier models, and copy their outputs. Their context limits were something I would have to account for, or else I would get repetitive or gibberish hallucinations.',
    scene: `<div class="hs-pipe">${at(1, '<div class="hs-node">Claude<small>writes the prompt</small></div>')}<div class="hs-models">${['Free tier model', 'Free tier model', 'Free tier model'].map((m) => at(2, `<div class="hs-node">${m}<small>context</small><span class="hs-meter"><i data-fill></i></span></div>`)).join('')}</div><div class="hs-out">${at(3, '<p>Question 1 ✓</p>')}${at(3, '<p>Question 2 ✓</p>')}${at(4, '<p>Question 3 ✓</p>')}${at(5, '<p class="bad">Question 2, again</p>')}${at(5, '<p class="bad">Whch prot dose the swtich</p>')}</div></div>`,
  },
  {
    tab: 'Every cert', steps: 3,
    caption: 'Then I made one for almost every single CompTIA certification. I only really ended up using the Network+, Security+, and I did make one for the CCNA.',
    scene: `<div class="hs-certs">${CERTS.map((c) => at(1, `<span>${c}</span>`)).join('')}${['Network+', 'Security+', 'CCNA'].map((c) => at(2, `<span class="used">${c}</span>`)).join('')}</div>${at(3, `<p class="hs-total">${exam.stats[0][0]} exams · ${exam.stats[1][0]} questions</p>`)}`,
  },
];

function runStory(root: HTMLElement) {
  const box = root.querySelector<HTMLElement>('[data-scene]')!;
  const cap = root.querySelector<HTMLElement>('[data-caption]')!;
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-stage]')];
  let timers: number[] = [], auto = !reduce(), cur = 0;
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
  const paint = (step: number) => {
    box.querySelectorAll<HTMLElement>('[data-at]').forEach((e) => e.classList.toggle('in', +e.dataset.at! <= step));
    if (STAGES[cur].tab === 'Free tiers') {
      const pct = step >= 5 ? 100 : step >= 4 ? 78 : step >= 3 ? 52 : 18;
      box.querySelectorAll<HTMLElement>('[data-fill]').forEach((m) => { m.style.width = `${pct}%`; m.classList.toggle('full', pct === 100); });
    }
    box.querySelector<HTMLElement>('[data-pick]')?.classList.toggle('picked', step >= 3);
  };
  const show = (i: number) => {
    clear();
    cur = i;
    const s = STAGES[i];
    tabs.forEach((t, k) => t.classList.toggle('on', k === i));
    box.innerHTML = s.scene;
    cap.textContent = s.caption;
    if (reduce()) return paint(s.steps);
    paint(0);
    const gap = s.steps > 6 ? 170 : 850;
    for (let n = 1; n <= s.steps; n++) later(() => paint(n), 350 + n * gap);
    // long captions stay up longer
    if (auto) later(() => show((i + 1) % STAGES.length), 350 + s.steps * gap + Math.max(3500, s.caption.length * 42));
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => { auto = false; show(i); }));
  show(0);
  return clear;
}

/* ---- screens ---- */
type Marks = { cross: Set<number>; hl: Set<number> };
type Run = { practice: boolean; i: number; picks: (number | null)[]; flags: Set<number>; marks: Marks[]; left: number; annot: '' | 'cross' | 'hl'; scratch: boolean };
type Scores = { strong: string[]; weak: string[] };

function startHTML(scores: Scores | null) {
  const area = (list: string[] | undefined, kind: string) => list?.length
    ? list.map((n) => `<p class="hx-area">${esc(n)}</p>`).join('')
    : `<p class="hx-empty">Complete practice sessions or exams to see your ${kind} areas here.</p>`;
  return `<div class="hx-start">
    <header class="hx-brand">
      <div class="hx-cert"><img src="/img/projects/exam-h.png" alt="HouTech" width="38" height="39"><div><small>COMPTIA CERTIFICATION</small><b>Network+</b></div></div>
      <span class="hx-made">Made by Michael Daily</span>
      <button type="button" class="hx-ghost" data-a11y>⚙ Accessibility</button>
    </header>
    <section class="hx-date">
      <div><b data-days>—</b><small data-days-label>SET EXAM DATE →</small></div>
      <label><span>Exam date:</span><input type="date" data-date></label>
    </section>
    <section class="hx-meta">${[['Passing score', '720 / 900'], ['Questions', '90'], ['Duration', '90 min'], ['Exam code', 'N10-009']].map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</section>
    <div class="hx-grid">
      <section class="hx-panel"><h3 class="good">✦ Strong areas</h3>${area(scores?.strong, 'strong')}</section>
      <div class="hx-center">
        <section class="hx-domains"><h3>Domain breakdown</h3>${DOMAINS.map((d) => `<div><span>${d.name}</span><b>${d.count} (${d.pct}%)</b></div>`).join('')}</section>
        <section class="hx-story" aria-label="How it got built">
          <nav>${STAGES.map((s, i) => `<button type="button" data-stage="${i}">${s.tab}</button>`).join('')}</nav>
          <div class="hs-scene" data-scene></div>
          <p class="hs-cap" data-caption></p>
        </section>
      </div>
      <section class="hx-panel"><h3 class="bad">⚠ Weak areas</h3>${area(scores?.weak, 'weak')}</section>
    </div>
    <p class="hx-warn">⚠ This exam is timed. Once started, the 90-minute countdown begins. You may flag questions and return to them before submitting.</p>
    <footer class="hx-actions">
      <button type="button" class="hx-practice" data-go="practice">✦ Practice Mode</button>
      <button type="button" class="hx-begin" data-go="exam">Begin Exam →</button>
      <button type="button" class="hx-ghost" data-custom>⚙ Customize</button>
    </footer>
  </div>`;
}

const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

function examShell(r: Run) {
  return `<div class="hx-exam">
    <header class="hx-head">
      <div class="hx-side"><span class="hx-code">COMPTIA NETWORK+ N10-009</span><span class="hx-counter" data-counter></span></div>
      <strong class="hx-logo"><i>HOU</i>TECH</strong>
      <div class="hx-side end">
        <button type="button" class="hx-tool" data-scratch>✏ Scratch</button>
        <button type="button" class="hx-tool" disabled>⊞ Calc</button>
        <button type="button" class="hx-tool" disabled>⊟ Subnet</button>
        ${r.practice ? '<span class="hx-pill">Practice</span>' : `<span class="hx-timer" data-timer>${clock(r.left)}</span>`}
        <button type="button" class="hx-flag" data-flag>⚑ Flag</button>
      </div>
    </header>
    <div class="hx-body">
      <aside class="hx-nav">
        <h4>Question map</h4>
        <div class="hx-map" data-map></div>
        <ul><li><i></i>Not answered</li><li><i class="a"></i>Answered</li><li><i class="f"></i>Flagged</li></ul>
      </aside>
      <main class="hx-q" data-q></main>
      <aside class="hx-scratch" data-pad hidden><canvas width="320" height="640"></canvas></aside>
    </div>
    <div class="hx-kbd"><kbd>A</kbd><kbd>B</kbd><kbd>C</kbd><kbd>D</kbd> select · <kbd>Enter</kbd> next · <kbd>F</kbd> flag · <kbd>←</kbd><kbd>→</kbd> navigate</div>
    <footer class="hx-foot">
      <button type="button" class="hx-nb" data-prev>← Prev</button>
      <button type="button" class="hx-skip" data-skip>Skip</button>
      <div class="hx-track"><i data-progress></i></div>
      <button type="button" class="hx-nb" data-next>Next →</button>
      <button type="button" class="hx-submit" data-submit>Submit Exam</button>
    </footer>
  </div>`;
}

export function examHTML() { return `<div class="hx" data-hx></div>`; }

export function wireExam(win: HTMLElement) {
  const root = win.querySelector<HTMLElement>('[data-hx]')!;
  let stopStory: (() => void) | undefined, tick = 0, run: Run | null = null, scores: Scores | null = null, scheme = 'dark', fontPx = 16;
  const keys = new AbortController();
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;

  const leave = () => { stopStory?.(); stopStory = undefined; clearInterval(tick); };
  const applyLook = () => { root.setAttribute('style', Object.entries(SCHEMES[scheme] ?? {}).map(([k, v]) => `${k}:${v}`).join(';')); root.style.setProperty('--hx-size', `${fontPx}px`); };

  function modal(title: string, body: string) {
    root.querySelector('.hx-modal')?.remove();
    root.insertAdjacentHTML('beforeend', `<div class="hx-modal"><section role="dialog" aria-label="${esc(title)}"><header><b>${esc(title)}</b><button type="button" data-close aria-label="Close">×</button></header>${body}</section></div>`);
    const m = $('.hx-modal');
    m.addEventListener('click', (e) => { if (e.target === m || (e.target as HTMLElement).closest('[data-close]')) m.remove(); });
    return m;
  }

  function accessibility() {
    const m = modal('Accessibility', `<div class="hx-schemes">${SCHEME_LABELS.map(([k, l]) => `<button type="button" data-scheme="${k}" class="${k === scheme ? 'on' : ''}">${l}</button>`).join('')}</div>
      <div class="hx-size"><span>Font size</span><button type="button" data-font="-1">−</button><b data-px>${fontPx}px</b><button type="button" data-font="1">+</button></div>`);
    m.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.dataset.scheme) { scheme = t.dataset.scheme; applyLook(); m.querySelectorAll('[data-scheme]').forEach((b) => b.classList.toggle('on', b === t)); }
      if (t.dataset.font) { fontPx = Math.min(20, Math.max(13, fontPx + +t.dataset.font)); applyLook(); m.querySelector('[data-px]')!.textContent = `${fontPx}px`; }
    });
  }

  function showStart() {
    leave(); run = null;
    root.innerHTML = startHTML(scores);
    stopStory = runStory(root);
    root.querySelectorAll<HTMLElement>('[data-go]').forEach((b) => b.addEventListener('click', () => showExam(b.dataset.go === 'practice')));
    $('[data-a11y]').addEventListener('click', accessibility);
    $('[data-custom]').addEventListener('click', () => modal('Inside every exam', `<dl class="hx-dl">${exam.modes.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}${exam.tools.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`));
    const date = $<HTMLInputElement>('[data-date]');
    date.addEventListener('change', () => {
      const d = date.valueAsDate;
      const days = d ? Math.ceil((d.getTime() - Date.now()) / 86400000) : null;
      $('[data-days]').textContent = days === null ? '—' : String(days);
      $('[data-days-label]').textContent = days === null ? 'SET EXAM DATE →' : days === 1 ? 'DAY UNTIL YOUR EXAM' : 'DAYS UNTIL YOUR EXAM';
    });
  }

  function paintQuestion() {
    const r = run!;
    const q = QUESTIONS[r.i], d = DOMAINS[q.d], pick = r.picks[r.i], mk = r.marks[r.i];
    const reveal = r.practice && pick !== null;
    $('[data-counter]').textContent = `Question ${r.i + 1} of ${QUESTIONS.length}`;
    $('[data-q]').innerHTML = `<div class="hx-qin">
      <span class="hx-tag ${d.tag}">${d.name}</span>
      <p class="hx-num">Question ${r.i + 1}</p>
      <h2>${esc(q.q)}</h2>
      <div class="hx-opts">${q.o.map((o, i) => {
        const c = [i === pick ? 'sel' : '', mk.cross.has(i) ? 'crossed' : '', mk.hl.has(i) ? 'hl' : '', reveal && i === q.a ? 'right' : '', reveal && i === pick && i !== q.a ? 'wrong' : ''].join(' ');
        return `<button type="button" class="hx-opt ${c}" data-opt="${i}"><b>${L[i]}</b><span>${esc(o)}</span></button>`;
      }).join('')}</div>
      ${reveal ? `<p class="hx-why ${pick === q.a ? 'good' : 'bad'}"><b>${pick === q.a ? 'Correct.' : `The answer is ${L[q.a]}.`}</b> ${esc(q.why)}</p>` : ''}
      <div class="hx-annot"><span>Mark:</span>
        <button type="button" data-annot="cross" class="${r.annot === 'cross' ? 'cross' : ''}">✕ Cross out</button>
        <button type="button" data-annot="hl" class="${r.annot === 'hl' ? 'hl' : ''}">◈ Highlight</button>
        <i></i><em>Select a mode then click an answer</em>
        <button type="button" data-clear>Clear all</button>
      </div>
    </div>`;
    const flagged = r.flags.has(r.i);
    $('[data-flag]').classList.toggle('on', flagged);
    $('[data-flag]').textContent = flagged ? '⚑ Flagged' : '⚑ Flag';
    $('[data-map]').innerHTML = QUESTIONS.map((_, i) => `<button type="button" data-jump="${i}" class="${[i === r.i ? 'cur' : '', r.picks[i] !== null ? 'ans' : '', r.flags.has(i) ? 'flg' : ''].join(' ')}">${i + 1}</button>`).join('');
    $('[data-progress]').style.width = `${(r.picks.filter((p) => p !== null).length / QUESTIONS.length) * 100}%`;
    $('[data-prev]').toggleAttribute('disabled', r.i === 0);
    $('[data-next]').toggleAttribute('disabled', r.i === QUESTIONS.length - 1);
  }

  const go = (i: number) => { if (!run) return; run.i = Math.max(0, Math.min(QUESTIONS.length - 1, i)); paintQuestion(); };
  const choose = (i: number) => {
    const r = run!;
    if (r.annot) {
      const set = r.annot === 'cross' ? r.marks[r.i].cross : r.marks[r.i].hl;
      if (set.has(i)) set.delete(i); else set.add(i);
    } else if (!(r.practice && r.picks[r.i] !== null)) r.picks[r.i] = i;
    paintQuestion();
  };
  const flag = () => { const r = run!; if (r.flags.has(r.i)) r.flags.delete(r.i); else r.flags.add(r.i); paintQuestion(); };

  function pad() {
    const c = $<HTMLCanvasElement>('[data-pad] canvas'), g = c.getContext('2d')!;
    g.strokeStyle = '#4f8ef7'; g.lineWidth = 2; g.lineCap = 'round';
    let down = false;
    const pos = (e: PointerEvent) => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * (c.width / b.width), (e.clientY - b.top) * (c.height / b.height)] as const; };
    c.addEventListener('pointerdown', (e) => { down = true; c.setPointerCapture(e.pointerId); g.beginPath(); g.moveTo(...pos(e)); });
    c.addEventListener('pointermove', (e) => { if (down) { g.lineTo(...pos(e)); g.stroke(); } });
    c.addEventListener('pointerup', () => { down = false; });
  }

  function showExam(practice: boolean) {
    leave();
    run = { practice, i: 0, picks: QUESTIONS.map(() => null), flags: new Set(), marks: QUESTIONS.map(() => ({ cross: new Set(), hl: new Set() })), left: 90 * 60, annot: '', scratch: false };
    root.innerHTML = examShell(run);
    paintQuestion();
    pad();
    if (!practice) tick = window.setInterval(() => {
      if (!win.isConnected) return clearInterval(tick);
      const r = run!; r.left -= 1;
      const t = $('[data-timer]');
      t.textContent = clock(r.left);
      t.classList.toggle('warn', r.left <= 600 && r.left > 120);
      t.classList.toggle('danger', r.left <= 120);
      if (r.left <= 0) showResults();
    }, 1000);
    root.querySelector('.hx-exam')!.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!t || !run) return;
      const r = run;
      if (t.dataset.opt) choose(+t.dataset.opt);
      else if (t.dataset.jump) go(+t.dataset.jump);
      else if (t.dataset.annot) { const a = t.dataset.annot as 'cross' | 'hl'; r.annot = r.annot === a ? '' : a; paintQuestion(); }
      else if ('clear' in t.dataset) { r.marks[r.i] = { cross: new Set(), hl: new Set() }; paintQuestion(); }
      else if ('flag' in t.dataset) flag();
      else if ('prev' in t.dataset) go(r.i - 1);
      else if ('next' in t.dataset || 'skip' in t.dataset) go(r.i + 1);
      else if ('submit' in t.dataset) showResults();
      else if ('scratch' in t.dataset) { r.scratch = !r.scratch; $('[data-pad]').hidden = !r.scratch; t.classList.toggle('on', r.scratch); }
    });
  }

  function showResults() {
    const r = run!;
    leave(); run = null;
    const right = QUESTIONS.filter((q, i) => r.picks[i] === q.a).length;
    const score = Math.round(100 + (800 * right) / QUESTIONS.length);
    const pass = score >= 720;
    scores = { strong: QUESTIONS.filter((q, i) => r.picks[i] === q.a).map((q) => DOMAINS[q.d].name), weak: QUESTIONS.filter((q, i) => r.picks[i] !== q.a).map((q) => DOMAINS[q.d].name) };
    root.innerHTML = `<div class="hx-results">
      <div class="hx-score"><b class="${pass ? 'good' : 'bad'}">${score}</b><span>/ 900</span></div>
      <p class="hx-sub">${pass ? 'Pass' : 'Below the 720 passing score'} · ${right} of ${QUESTIONS.length} correct</p>
      <section class="hx-review">${QUESTIONS.map((q, i) => {
        const ok = r.picks[i] === q.a;
        return `<article><span class="hx-tag ${DOMAINS[q.d].tag}">${DOMAINS[q.d].name}</span><h3>${esc(q.q)}</h3><p class="${ok ? 'good' : 'bad'}">${r.picks[i] === null ? 'Not answered' : `Your answer: ${esc(q.o[r.picks[i]!])}`}</p>${ok ? '' : `<p class="good">Correct: ${esc(q.o[q.a])}</p>`}<p>${esc(q.why)}</p></article>`;
      }).join('')}</section>
      <button type="button" class="hx-begin" data-home>Back to start</button>
    </div>`;
    $('[data-home]').addEventListener('click', showStart);
  }

  document.addEventListener('keydown', (e) => {
    if (!win.isConnected) { leave(); keys.abort(); return; }
    if (!run || root.querySelector('.hx-modal') || (e.target as HTMLElement).matches?.('input, textarea')) return;
    const k = e.key.toLowerCase(), n = L.toLowerCase().indexOf(k);
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (k.length === 1 && n >= 0) { e.preventDefault(); choose(n); }
    else if (k === 'f') flag();
    else if (k === 'enter' || k === 'arrowright') { e.preventDefault(); go(run.i + 1); }
    else if (k === 'arrowleft') { e.preventDefault(); go(run.i - 1); }
  }, { signal: keys.signal });

  showStart();
}
