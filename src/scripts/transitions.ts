/*
  One fix, for one bug: the black slabs that slide over the page when you open
  a section from a panel and come back.

  WHY IT HAPPENS

  `.panel` carries `view-transition-name: door-<slug>`. That name is what makes
  the tile on the board expand into the panel, and it is worth keeping.

  But a name only does something useful when BOTH pages have it. A section page
  (/home-lab/built) has no element with that name, so the browser has an old
  group with no new counterpart - and the default for that is to fade the whole
  group out as its own composited layer, on top of the root cross-fade.

  That layer is the entire panel: five opaque near-black cards. Fading a stack
  of black rectangles over a page that is also nearly black does not read as a
  cross-fade. It reads as black boxes moving across the screen, which is
  exactly what it is.

  THE FIX

  Take the name off for navigations that stay inside the same room, and only
  those. With no named group, the browser does the ordinary root cross-fade -
  one image dissolving into another, no separate layer, nothing to slide.

  Both directions need handling, and they need different hooks:

    leaving the panel   the panel is in the CURRENT document, so strip it
                        before the old snapshot is taken
                        (astro:before-preparation)
    returning to it     the panel is in the document being swapped in, so
                        strip it there instead (astro:before-swap, which hands
                        over the parsed newDocument)

  Then put it back on astro:page-load - after the transition has finished - so
  the next trip out to the board still expands the tile.

  Elements opt in by carrying data-vt with the name they want back. Nothing
  here knows about panels specifically; it would work the same for any element
  whose name only has a counterpart on some of its neighbours.
*/

const segments = (pathname: string) =>
  pathname.replace(/\/+$/, '').split('/').filter(Boolean);

/*
  True for /x <-> /x/y and nothing else. A move between two different rooms,
  or out to the board, is a real change of place and keeps its morph.
*/
function sameRoom(from: URL, to: URL): boolean {
  const a = segments(from.pathname);
  const b = segments(to.pathname);
  if (!a.length || !b.length) return false;
  if (a[0] !== b[0]) return false;
  return (a.length === 1 && b.length === 2) || (a.length === 2 && b.length === 1);
}

function strip(doc: Document) {
  doc.querySelectorAll<HTMLElement>('[data-vt]').forEach((el) => {
    el.style.setProperty('view-transition-name', 'none');
  });
}

function restore() {
  document.querySelectorAll<HTMLElement>('[data-vt]').forEach((el) => {
    const name = el.dataset.vt;
    if (name) el.style.setProperty('view-transition-name', name);
  });
}

export function initTransitions() {
  document.addEventListener('astro:before-preparation', (event) => {
    const e = event as unknown as { from: URL; to: URL };
    if (sameRoom(e.from, e.to)) strip(document);
  });

  document.addEventListener('astro:before-swap', (event) => {
    const e = event as unknown as { from: URL; to: URL; newDocument: Document };
    if (sameRoom(e.from, e.to)) strip(e.newDocument);
  });

  // After the transition has finished, not during it.
  document.addEventListener('astro:page-load', restore);
}
