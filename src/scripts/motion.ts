/*
  One motion system for the whole site. Every animation reads its timing from the CSS tokens
  (tokens.css), so changing a token changes the feel everywhere at once.
  Markup hooks:
    data-split    headline that reveals line by line
    data-reveal   element that rises in when scrolled into view (siblings stagger)
    data-rise     same, but with a short blur as it settles - used across the Library
    data-progress a bar whose scaleX tracks reading position in <article>
    data-draw     SVG path that draws itself on scroll
    data-packet   element that travels along the SVG path named in its value
*/
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';

gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin, MotionPathPlugin);

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}
const seconds = (name: string) => parseFloat(token(name));
const px = (name: string) => parseFloat(token(name));
// CSS cubic-bezier tokens -> GSAP: use GSAP's closest built-ins so both stay in sync by name.
const EASE = { out: 'expo.out', inOut: 'power3.inOut' };

let ctx: gsap.Context | undefined;

export function initMotion() {
  ctx?.revert();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-motion'); // page swaps can drop it

  const base = seconds('--dur-base');
  const slow = seconds('--dur-slow');
  const stagger = seconds('--stagger');
  const rise = px('--rise');

  ctx = gsap.context(() => {
    document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true,
        onSplit: (self) => gsap.from(self.lines, { yPercent: 110, duration: slow, ease: EASE.out, stagger }),
      });
    });

    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%',
      once: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: rise },
        { opacity: 1, y: 0, duration: base, ease: EASE.out, stagger }),
    });

    // The Library's reveal: rise + un-blur. Same timing tokens as data-reveal,
    // so the two never drift apart; the blur is the only thing added.
    ScrollTrigger.batch('[data-rise]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) => gsap.fromTo(els,
        { opacity: 0, y: rise * 0.6, filter: 'blur(6px)' },
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: base, ease: EASE.out, stagger }),
    });

    // Reading progress. One bar, scaled on the GPU, no layout work per frame.
    const bar = document.querySelector<HTMLElement>('[data-progress]');
    const article = document.querySelector('article');
    if (bar && article) {
      gsap.fromTo(bar, { scaleX: 0 }, {
        scaleX: 1, ease: 'none', transformOrigin: 'left center',
        scrollTrigger: { trigger: article, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
      });
    }

    document.querySelectorAll<SVGPathElement>('[data-draw]').forEach((path) => {
      gsap.from(path, {
        drawSVG: 0, duration: slow, ease: EASE.inOut,
        scrollTrigger: { trigger: path.closest('svg'), start: 'top 75%', once: true },
      });
    });

    document.querySelectorAll<SVGElement>('[data-packet]').forEach((dot) => {
      const route = document.getElementById(dot.dataset.packet!);
      if (!route) return;
      gsap.to(dot, {
        motionPath: { path: route as unknown as SVGPathElement, align: route as unknown as SVGPathElement, alignOrigin: [0.5, 0.5] },
        duration: slow * 2.5, ease: EASE.inOut, repeat: -1, repeatDelay: base, delay: slow,
        scrollTrigger: { trigger: route.closest('svg'), start: 'top 75%', toggleActions: 'play pause resume pause' },
      });
    });
  });
}
