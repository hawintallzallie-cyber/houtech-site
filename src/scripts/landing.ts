/*
  Landing behaviour:
  1. Consoles "type" their commands (output appears instantly, like a real shell), staggered.
  2. PuTTY dialog: pick a Saved Session -> Load fills Host Name; Open (or double-click / Enter)
     plays a short SSH-style connect and navigates to /session/<slug>.
  3. Connection type radios behave like PuTTY (Serial swaps labels to "Serial line" / "Speed").
  Timing comes from the motion tokens; reduced motion = everything shown, no typing, instant connect.
*/
import { gsap } from 'gsap';
import { TextPlugin } from 'gsap/TextPlugin';
import { navigate } from 'astro:transitions/client';
import { hasTakeover, takeover } from './takeover';

gsap.registerPlugin(TextPlugin);

const tok = (n: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n));
const CHAR = 0.035; // seconds per typed character

let tl: gsap.core.Timeline | undefined;

// lab panel <-> dialog. Registered once at module load; `api` points at the current page's handlers.
let api: { pick: (slug: string) => void } | undefined;
const step = (s: string) => document.dispatchEvent(new CustomEvent('lab:step', { detail: s }));
document.addEventListener('lab:session', ((e: CustomEvent<string>) => api?.pick(e.detail)) as EventListener);
document.addEventListener('lab:cad', () => tl?.restart(true));
document.addEventListener('lab:finish', () => tl?.progress(1)); // a takeover needs the desk settled

export function initLanding() {
  const putty = document.getElementById('putty');
  if (!putty) return;
  tl?.kill();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- 1. consoles
  if (!reduce) {
    tl = gsap.timeline({ delay: tok('--dur-fast') });
    tl.from('.console', { opacity: 0, y: tok('--rise'), duration: tok('--dur-base'), ease: 'expo.out', stagger: tok('--stagger') });
    tl.from(putty, { opacity: 0, scale: 0.96, duration: tok('--dur-base'), ease: 'expo.out' }, '<0.3');
    document.querySelectorAll<HTMLElement>('.console').forEach((con, i) => {
      const screen = con.querySelector<HTMLElement>('.screen')!;
      const lines = con.querySelectorAll<HTMLElement>('[data-line]');
      const cursor = con.querySelector<HTMLElement>('.cursor-line'); // ordinary shells
      const ccTyping = con.querySelector<HTMLElement>('.cc-typing'); // Claude Code input box
      const think = con.querySelector<HTMLElement>('.cc-think');
      const titleEl = con.querySelector<HTMLElement>('[data-title-el]');
      const firstTitle = titleEl?.textContent ?? '';
      // real terminals scroll: keep the newest line in view
      const toBottom = () => { screen.scrollTop = screen.scrollHeight; };
      const sub = gsap.timeline();
      gsap.set(lines, { display: 'none' });
      if (cursor) gsap.set(cursor, { display: 'none' });
      if (titleEl) sub.call(() => { titleEl.textContent = firstTitle; });
      sub.call(() => { screen.scrollTop = 0; });

      lines.forEach((ln) => {
        if (ln.dataset.line === 'in') {
          const text = ln.querySelector<HTMLElement>('.typed')?.dataset.text ?? '';
          if (ccTyping && think) {
            // Claude Code: type in the input box, Enter moves it into the history, then "Thinking…"
            sub.set(ccTyping, { text: '' });
            sub.to(ccTyping, { text, duration: text.length * CHAR, ease: 'none' });
            sub.to({}, { duration: tok('--dur-base') * 0.6 });
            sub.set(ccTyping, { text: '' });
            sub.set(ln, { display: 'block' });
            sub.set(think, { display: 'block' });
            sub.call(toBottom);
            sub.to({}, { duration: 1.4 });
            sub.set(think, { display: 'none' });
          } else {
            const typed = ln.querySelector<HTMLElement>('.typed')!;
            sub.set(ln, { display: 'block' });
            sub.set(typed, { text: '' });
            sub.call(toBottom);
            sub.to(typed, { text, duration: text.length * CHAR, ease: 'none' });
            sub.to({}, { duration: tok('--dur-base') }); // "press enter", wait for output
          }
        } else {
          sub.set(ln, { display: 'block' });
          sub.call(toBottom);
          sub.to({}, { duration: 0.04 });
        }
        const t = ln.dataset.title;
        if (t && titleEl) sub.call(() => { titleEl.textContent = t; });
      });
      if (cursor) sub.set(cursor, { display: 'block' });
      sub.call(toBottom);
      tl!.add(sub, 0.6 + i * 0.9);
    });
  } else {
    // reduced motion: everything already shown; just land on the latest lines like a real terminal
    document.querySelectorAll<HTMLElement>('.console').forEach((con) => {
      const screen = con.querySelector<HTMLElement>('.screen')!;
      const titleEl = con.querySelector<HTMLElement>('[data-title-el]');
      const last = [...con.querySelectorAll<HTMLElement>('[data-title]')].pop()?.dataset.title;
      if (titleEl && last) titleEl.textContent = last;
      screen.scrollTop = screen.scrollHeight;
    });
  }

  // ---- 2. sessions
  const list = document.getElementById('sessions')!;
  const host = document.getElementById('host') as HTMLInputElement;
  const name = document.getElementById('sessname') as HTMLInputElement;
  const opts = [...list.querySelectorAll<HTMLElement>('li[data-slug]')];
  let current: HTMLElement | undefined;

  const select = (li: HTMLElement) => {
    opts.forEach((o) => o.setAttribute('aria-selected', String(o === li)));
    current = li;
    name.value = li.textContent ?? '';
    list.setAttribute('aria-activedescendant', li.id || (li.id = `sess-${li.dataset.slug}`));
    li.scrollIntoView({ block: 'nearest' });
    step('select');
  };
  const load = () => { if (current) { host.value = current.dataset.host ?? ''; step('load'); } };
  api = {
    pick: (slug) => {
      const li = opts.find((o) => o.dataset.slug === slug);
      if (li) { select(li); load(); }
    },
  };
  const shake = () => { putty.classList.remove('shake'); void putty.offsetWidth; putty.classList.add('shake'); };

  const open = async () => {
    if (!current) { shake(); list.focus(); return; }
    load();
    step('open');
    const slug = current.dataset.slug!;
    if (hasTakeover(slug)) return takeover(slug); // e.g. Recruiter: CMD maximizes and runs its script
    const user = (current.dataset.host ?? '').split('@')[0];
    const out = document.getElementById('connect-text')!;
    const screen = document.getElementById('connect')!;
    const script = [
      `login as: ${user}`,
      `Authenticating with public key "houtech-visitor"`,
      `Connected to houtech.com (session: ${current.textContent})`,
      '',
    ];
    if (reduce) return navigate(`/session/${slug}`);
    screen.hidden = false;
    out.textContent = '';
    const t = gsap.timeline({ onComplete: () => navigate(`/session/${slug}`) });
    script.forEach((line, i) => {
      const prev = script.slice(0, i).join('\n') + (i ? '\n' : '');
      t.to(out, { text: prev + line, duration: i === 0 ? line.length * CHAR : 0.05, ease: 'none' });
      t.to({}, { duration: tok('--dur-base') * 0.6 });
    });
  };

  opts.forEach((li) => {
    li.addEventListener('click', () => select(li));
    li.addEventListener('dblclick', () => { select(li); open(); });
  });
  list.addEventListener('keydown', (e) => {
    const i = current ? opts.indexOf(current) : -1;
    if (e.key === 'ArrowDown') { e.preventDefault(); select(opts[Math.min(i + 1, opts.length - 1)]); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(opts[Math.max(i - 1, 0)]); }
    else if (e.key === 'Enter') { e.preventDefault(); open(); }
  });
  putty.querySelector('[data-load]')!.addEventListener('click', () => (current ? load() : shake()));
  putty.querySelector('[data-open]')!.addEventListener('click', open);
  putty.querySelectorAll('[data-cancel]').forEach((b) => b.addEventListener('click', shake));

  // ---- 3. connection type (PuTTY behaviour)
  const hostLabel = putty.querySelector<HTMLElement>('[data-host-label]')!;
  const portLabel = putty.querySelector<HTMLElement>('[data-port-label]')!;
  const port = document.getElementById('port') as HTMLInputElement;
  putty.querySelectorAll<HTMLInputElement>('input[name=ct]').forEach((r) =>
    r.addEventListener('change', () => {
      const serial = r.value === 'serial';
      hostLabel.innerHTML = serial ? 'Seria<u>l</u> line' : 'Host <u>N</u>ame (or IP address)';
      portLabel.innerHTML = serial ? 'Spee<u>d</u>' : '<u>P</u>ort';
      port.value = serial ? '9600' : r.value === 'telnet' ? '23' : '22';
      if (serial) host.value = 'COM1';
      else if (host.value === 'COM1') host.value = current?.dataset.host ?? '';
    }),
  );
}
