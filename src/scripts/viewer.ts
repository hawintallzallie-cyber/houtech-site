/*
  VM viewer toolbar: lightning (send keys) and display menus, like the lab's remote console.
*/
export function initViewer() {
  const bar = document.querySelector<HTMLElement>('.vbar');
  if (!bar) return;
  const screen = document.querySelector<HTMLElement>('[data-vscreen]')!;
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>('[data-vmenu]')];

  const close = () => buttons.forEach((b) => {
    b.setAttribute('aria-expanded', 'false');
    bar.querySelector<HTMLElement>(`[data-menu=${b.dataset.vmenu}]`)!.hidden = true;
  });
  buttons.forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = b.getAttribute('aria-expanded') !== 'true';
    close();
    if (open) {
      b.setAttribute('aria-expanded', 'true');
      const m = bar.querySelector<HTMLElement>(`[data-menu=${b.dataset.vmenu}]`)!;
      m.hidden = false;
      m.querySelector<HTMLButtonElement>('button')?.focus();
    }
  }));
  document.addEventListener('click', close);
  bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  bar.querySelectorAll<HTMLButtonElement>('[data-act]').forEach((item) => item.addEventListener('click', () => {
    const act = item.dataset.act;
    if (act === 'cad') {
      document.dispatchEvent(new Event('lab:cad'));
      document.dispatchEvent(new CustomEvent('lab:step', { detail: 'cad' }));
    } else if (act === 'start') {
      document.querySelector<HTMLButtonElement>('[data-start]')?.click();
    } else if (act === 'full') {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    } else if (act === 'fit') {
      const on = screen.classList.toggle('fit');
      item.setAttribute('aria-checked', String(on));
    } else if (act === 'refresh') {
      location.reload();
    }
    close();
  }));
}
