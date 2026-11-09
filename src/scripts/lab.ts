/*
  Lab panel behaviour.
  - Tabs (Instructions / Resources / Help), zoom slider, pages with Previous / Next.
  - Steps tick themselves: landing.ts fires `lab:step` (select / load / open); this file fires the rest
    (resources tab opened, a window link clicked, a key chip pressed). Boxes can also be ticked by hand.
  - Inline chips (one delegated handler): window links flash that window, key chips press the dialog's
    button, T chips select + load a session, tab links switch tabs.
  - Ctrl+Alt+Delete replays the desk; the timer counts down real minutes.
*/
let timer: number | undefined;
let ctrl: AbortController | undefined;

const WIN: Record<string, string> = {
  ubuntu: '.console.ubuntu', ps: '.console.ps', cmd: '.console.cmd', claude: '.console.claude', putty: '#putty',
};

export function initLab() {
  const root = document.getElementById('lab');
  if (!root) return;
  window.clearInterval(timer);
  ctrl?.abort(); ctrl = new AbortController();
  const signal = ctrl.signal;
  const emit = (s: string) => document.dispatchEvent(new CustomEvent('lab:step', { detail: s }));
  const scroller = root.querySelector<HTMLElement>('.lab-scroll')!;

  // ---- tabs
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const panels = [...root.querySelectorAll<HTMLElement>('[data-panel]')];
  const show = (name: string) => {
    tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
    panels.forEach((p) => (p.hidden = p.dataset.panel !== name));
    scroller.scrollTop = 0;
    if (name === 'resources') emit('resources');
  };
  tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab!)));
  root.querySelector('[role=tablist]')!.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key;
    if (k !== 'ArrowRight' && k !== 'ArrowLeft') return;
    const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    const n = tabs[(i + (k === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    n.focus(); show(n.dataset.tab!);
  });

  // ---- zoom
  const zoom = root.querySelector<HTMLInputElement>('[data-zoom]')!;
  const zoomOut = root.querySelector<HTMLElement>('[data-zoom-out]')!;
  zoom.addEventListener('input', () => {
    root.style.setProperty('--zoom', String(+zoom.value / 100));
    zoomOut.textContent = `${zoom.value}%`;
  });

  // ---- pages
  const pages = [...root.querySelectorAll<HTMLElement>('[data-page]')];
  const heads = pages.map((p) => p.querySelector('.page-hd')?.textContent ?? '');
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const nextLabel = root.querySelector<HTMLElement>('[data-next-label]')!;
  let page = 0;
  const goPage = (i: number) => {
    page = Math.max(0, Math.min(pages.length - 1, i));
    pages.forEach((p, j) => (p.hidden = j !== page));
    prev.disabled = page === 0;
    nextLabel.textContent = page < pages.length - 1 ? `Next: ${heads[page + 1]}` : 'Finish: Connect';
    show('instructions');
  };

  // ---- steps + progress
  const checks = [...root.querySelectorAll<HTMLInputElement>('[data-check]')];
  const fill = root.querySelector<HTMLElement>('[data-fill]')!;
  const pct = root.querySelector<HTMLElement>('[data-pct]')!;
  const bar = root.querySelector<HTMLElement>('[role=progressbar]')!;
  const update = () => {
    const p = Math.round((checks.filter((c) => c.checked).length / checks.length) * 100);
    fill.style.width = `${p}%`; pct.textContent = String(p); bar.setAttribute('aria-valuenow', String(p));
  };
  const tick = (step: string) => {
    const c = checks.find((x) => x.dataset.check === step);
    if (c && !c.checked) { c.checked = true; update(); }
  };
  checks.forEach((c) => c.addEventListener('change', update));
  document.addEventListener('lab:step', ((e: CustomEvent<string>) => tick(e.detail)) as EventListener, { signal });
  update();

  const flash = (el: Element | null | undefined) => {
    if (!el) return;
    el.classList.remove('lab-flash'); void (el as HTMLElement).offsetWidth; el.classList.add('lab-flash');
  };

  prev.addEventListener('click', () => goPage(page - 1));
  root.querySelector('[data-next]')!.addEventListener('click', () => {
    if (page < pages.length - 1) return goPage(page + 1);
    // last page: send them to the session list
    const list = document.getElementById('sessions');
    flash(document.getElementById('putty')); list?.focus();
  });

  // ---- inline chips + resources buttons (one delegated handler)
  root.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const win = t.closest<HTMLElement>('[data-win]');
    if (win) {
      e.preventDefault();
      const el = document.querySelector(WIN[win.dataset.win!]);
      el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      flash(el); emit(`win-${win.dataset.win}`);
      return;
    }
    const tab = t.closest<HTMLElement>('[data-goto-tab]');
    if (tab) { e.preventDefault(); show(tab.dataset.gotoTab!); return; }
    const key = t.closest<HTMLElement>('[data-key]');
    if (key) {
      const k = key.dataset.key!;
      if (k === 'cad') { document.dispatchEvent(new Event('lab:cad')); emit('cad'); }
      else document.querySelector<HTMLButtonElement>(`#putty [data-${k}]`)?.click();
      return;
    }
    const type = t.closest<HTMLElement>('[data-type]');
    if (type) {
      type.nextElementSibling?.classList.add('typed');
      document.dispatchEvent(new CustomEvent('lab:session', { detail: type.dataset.type }));
      flash(document.getElementById('putty'));
    }
  }, { signal });

  // ---- resources cards expand like VM cards
  root.querySelectorAll<HTMLElement>('[data-vm]').forEach((vm) => {
    vm.querySelector('[data-vm-toggle]')!.addEventListener('click', () => {
      const open = !vm.hasAttribute('data-open-card');
      root.querySelectorAll<HTMLElement>('[data-vm]').forEach((o) => {
        o.toggleAttribute('data-open-card', o === vm && open);
        o.querySelector('[data-vm-toggle]')!.setAttribute('aria-expanded', String(o === vm && open));
      });
    });
  });

  // ---- collapse (hamburger)
  const burger = root.querySelector<HTMLButtonElement>('[data-collapse]')!;
  burger.addEventListener('click', () => {
    const collapsed = root.classList.toggle('collapsed');
    burger.setAttribute('aria-expanded', String(!collapsed));
    burger.setAttribute('aria-label', collapsed ? 'Show instructions' : 'Hide instructions');
  });

  // ---- countdown (real minutes; stops at 1, this lab never ends)
  const mins = root.querySelector<HTMLElement>('[data-minutes]')!;
  let left = +mins.textContent!;
  timer = window.setInterval(() => { if (left > 1) mins.textContent = String(--left); }, 60_000);
}
