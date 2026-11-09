/*
  Taskbar behaviour: live clock, app buttons highlight their window, Start toggles the lab panel,
  search box finds a saved session (Enter connects through the real dialog flow).
*/
let clockTimer: number | undefined;

const WIN: Record<string, string> = {
  ubuntu: '.console.ubuntu', ps: '.console.ps', cmd: '.console.cmd', claude: '.console.claude', putty: '#putty',
};

export function initTaskbar() {
  const bar = document.querySelector<HTMLElement>('.taskbar');
  if (!bar) return;
  window.clearInterval(clockTimer);

  // ---- clock (visitor's local time, Win10 format: 4:30 PM / 11/8/2026)
  const time = bar.querySelector<HTMLElement>('[data-time]')!;
  const date = bar.querySelector<HTMLElement>('[data-date]')!;
  const tick = () => {
    const d = new Date();
    time.textContent = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    date.textContent = d.toLocaleDateString('en-US');
  };
  tick();
  clockTimer = window.setInterval(tick, 15_000);

  // ---- app buttons: focus + highlight that window
  const apps = [...bar.querySelectorAll<HTMLButtonElement>('.app')];
  apps.forEach((b) => b.addEventListener('click', () => {
    apps.forEach((o) => o.classList.toggle('active', o === b));
    const el = document.querySelector(WIN[b.dataset.win!]);
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (el) { el.classList.remove('lab-flash'); void (el as HTMLElement).offsetWidth; el.classList.add('lab-flash'); }
    document.dispatchEvent(new CustomEvent('lab:step', { detail: `win-${b.dataset.win}` }));
  }));

  // ---- Start: show / hide the lab instructions
  bar.querySelector('[data-start]')!.addEventListener('click', () => {
    document.querySelector<HTMLButtonElement>('#lab [data-collapse]')?.click();
  });

  // ---- search: sessions by name
  const input = bar.querySelector<HTMLInputElement>('[data-search]')!;
  const results = bar.querySelector<HTMLUListElement>('[data-results]')!;
  const sessions = [...document.querySelectorAll<HTMLElement>('#sessions li[data-slug]')].map((li) => ({
    slug: li.dataset.slug!, name: li.textContent ?? '', host: li.dataset.host ?? '',
  }));
  let hits: typeof sessions = [];
  let sel = 0;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    hits = q ? sessions.filter((s) => (s.name + ' ' + s.host).toLowerCase().includes(q)) : [];
    sel = 0;
    results.hidden = !q;
    results.innerHTML = '';
    if (q && !hits.length) {
      const li = document.createElement('li'); li.textContent = `No sessions match "${input.value.trim()}"`; results.append(li);
    }
    hits.forEach((h, i) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option'); li.setAttribute('aria-selected', String(i === sel));
      li.innerHTML = `<span></span><span class="kind">Saved session</span>`;
      li.firstElementChild!.textContent = h.name;
      li.addEventListener('mousedown', (e) => { e.preventDefault(); connect(h.slug); });
      results.append(li);
    });
  };
  const connect = (slug: string) => {
    input.value = ''; results.hidden = true; input.blur();
    document.dispatchEvent(new CustomEvent('lab:session', { detail: slug }));
    document.querySelector<HTMLButtonElement>('#putty [data-open]')?.click();
  };
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { input.value = ''; render(); input.blur(); }
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!hits.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % hits.length;
      [...results.children].forEach((li, i) => li.setAttribute('aria-selected', String(i === sel)));
    } else if (e.key === 'Enter' && hits[sel]) { e.preventDefault(); connect(hits[sel].slug); }
  });
  input.addEventListener('blur', () => { results.hidden = true; });
  input.addEventListener('focus', render);
}
