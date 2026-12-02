/*
  Builds every /img/lab/* photograph the Home Lab article uses, from the
  originals in Portfolio Media. Run it again whenever a source or a crop
  changes:

      node tools/build-lab-images.mjs

  It is a script rather than a set of one-off commands because the crops and
  the scrub boxes below ARE the editorial decisions. A blur applied by hand in
  a terminal is lost the moment the file is regenerated; here it is reviewable,
  and re-running cannot accidentally ship an unscrubbed frame.

  Three kinds of edit, in this order:

    blur    A box in ORIGINAL pixel coordinates, pixelated beyond recovery.
            Used only for identifiers the scrub rule names - service tags,
            MAC barcodes, serial labels.
    mask    A box painted over, optionally with replacement text. Used once,
            on the planning diagram, where the house gateway's exact model
            number is a detail about the user's address rather than about the
            design.
    crop    A box kept. Used where the frame contains something that should
            not be published at all - a whiteboard, faces - and where moving
            the edge in is better than blurring half the picture.

  Then the output. `plate` images are the ones that appear in a row of two to
  four, so they are cut to a common 4:3 and a smaller width; everything else
  keeps its own shape. AVIF first with a WebP beside it, because Figure.astro
  serves AVIF through <source> and falls back.
*/
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'C:/Users/micha/PRINTER/Portfolio Media/00 Unsorted originals';
const OUT = path.resolve(process.cwd(), 'public/img/lab');

/* Widths. The reading column is 44rem - about 704px - so 1400 is a 2x plate
   for the full-width figures, and a 4:3 plate cell is half that at most. */
const W_HERO = 1600;
const W_FULL = 1400;
const W_PLATE = 900;

const jobs = [
  {
    /*
      THE HERO. The only frame that shows the lab as a room rather than as
      equipment: desk and rack in one shot, with nothing legible at this
      distance. Cropped off the ceiling above and the loose screws on the
      carpet below, which leaves the rack from its top shelf to the floor and
      the whole desk - the two halves the page is about.

      NOTE: the ultrawide is displaying this site's own VLAN map, which dates
      the photograph to November rather than to the October build. That is
      why its caption says "as it is now" and not a build date.
    */
    src: 'v2-room-desk-and-rack.jpg', out: 'room-desk-and-rack',
    crop: { left: 0, top: 340, width: 1512, height: 1375 },
    width: W_HERO,
  },
  {
    /*
      SCRUBBED: the house gateway's model number is painted out and replaced
      with the word it stands for. The model identifies the user's internet
      service and, with it, roughly where they live; the diagram's point - a
      carrier box in passthrough, then everything else - survives without it.
    */
    src: 'v2-original-plan-diagram.jpg', out: 'original-plan-diagram',
    /*
      The box is measured, not estimated: a column scan of the row band found
      the glyph runs at x 104-113 "[", 145-233 "AT&T", 247-397 "BGW320" and
      430-439 "]", and the background sampled as #202020. So the model number
      is covered exactly and both brackets survive, which is what keeps the
      line reading as a line instead of as a redaction.
    */
    mask: [{ left: 243, top: 102, width: 162, height: 62, fill: '#202020',
             text: 'gateway', size: 36, baseline: 44, fillText: '#e9e9e4' }],
    width: W_FULL,
  },
  {
    /* SCRUBBED: four label and barcode patches on the two switch faces.
       They carry the serial and the MAC, both named in the scrub rule. */
    src: 'v2-at9924t-pair-arrival.jpg', out: 'at9924t-pair-arrival',
    blur: [
      { left: 45, top: 1000, width: 170, height: 145 },
      { left: 330, top: 1185, width: 185, height: 120 },
      { left: 1735, top: 1280, width: 130, height: 100 },
      { left: 1390, top: 1655, width: 140, height: 125 },
    ],
    plate: true,
  },
  {
    /*
      CROPPED AND SCRUBBED. The right third of this frame is the whiteboard
      and a strip of photo-booth pictures with faces in them, so the edge is
      moved in rather than blurred; the serial label on the switch's left end
      survives the crop and is blurred. What is left is the subject: the
      modified fan sitting on top of the switch it now cools.
    */
    src: 'v2-switch-fanmod-installed.jpg', out: 'switch-fanmod-installed',
    blur: [{ left: 0, top: 770, width: 95, height: 80 }],
    /*
      Cut to 4:3 here rather than by the plate's smart crop. Left to itself,
      `attention` went for the port block - the highest-contrast thing in the
      frame - and cut the modified fan off the top, which is the entire reason
      this photograph is on the page. A crop that is already the right shape is
      passed through untouched.
    */
    crop: { left: 0, top: 600, width: 980, height: 735 },
    plate: 'keep',
  },
  {
    /* CROPPED off the room above, which includes a whiteboard. What is left
       is the open server and the cat sitting in it. */
    src: 'v2-poweredge-open-cat.jpg', out: 'poweredge-open-cat',
    crop: { left: 0, top: 600, width: 1766, height: 1800 },
    plate: true,
  },

  /* ---- no edits needed: nothing identifying in frame ---- */
  { src: 'v2-wire-shelf-empty.jpg',          out: 'wire-shelf-empty',          plate: true },
  { src: 'v2-shelf-fan-measuring.jpg',       out: 'shelf-fan-measuring',       plate: true },
  { src: 'v2-houtech-grille-printed.jpg',    out: 'houtech-grille-printed',    plate: true },
  { src: 'v2-router-nuc-printed-mount.jpg',  out: 'router-nuc-printed-mount',  plate: true },
  { src: 'v2-industrial-boards-open.jpg',    out: 'industrial-boards-open',    plate: true },
  { src: 'v2-opnsense-console-setup.jpg',    out: 'opnsense-console-setup',    plate: true },
  { src: 'v2-fanmod-04-chassis-stripped.jpg',out: 'switch-chassis-stripped',   plate: true },
  { src: 'v2-servers-in-car.jpg',            out: 'servers-in-car',            plate: true },
  { src: 'v2-fluke650-cable-fail.jpg',       out: 'fluke-cable-fail',          plate: true },
  { src: 'v2-fluke650-cable-pass.jpg',       out: 'fluke-cable-pass',          plate: true },
  { src: 'v2-rack-assembled-front.jpg',      out: 'rack-assembled-front',      plate: true },
  { src: 'v2-houtech-panel-lit-dark.jpg',    out: 'houtech-panel-lit-dark',    plate: true },
  { src: 'v2-rack-rear-cabling.jpg',         out: 'rack-rear-cabling',         width: W_FULL },
  { src: 'v2-cardboard-air-ducting.jpg',     out: 'cardboard-air-ducting',     width: W_FULL },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

await mkdir(OUT, { recursive: true });

for (const job of jobs) {
  let img = sharp(path.join(SRC, job.src));
  const { width: w, height: h } = await img.metadata();

  /*
    Blur and mask both composite onto the FULL frame, before any crop, so the
    boxes above stay written in the coordinates of the original file. A box
    measured against the original does not have to be re-measured every time
    a crop moves.
  */
  const layers = [];

  for (const b of job.blur ?? []) {
    /* Pixelated rather than Gaussian-blurred: a Gaussian blur of a barcode is
       reversible enough to be a bad habit. Down to 6px wide and back up is
       not. */
    const patch = await sharp(path.join(SRC, job.src))
      .extract(b)
      .resize(6, 6, { fit: 'fill' })
      .resize(b.width, b.height, { kernel: 'nearest' })
      .png().toBuffer();
    layers.push({ input: patch, left: b.left, top: b.top });
  }

  for (const m of job.mask ?? []) {
    const label = m.text
      ? `<text x="4" y="${m.baseline ?? m.height * 0.72}" font-family="monospace" `
        + `font-size="${m.size}" fill="${m.fillText}">${esc(m.text)}</text>`
      : '';
    const svg = `<svg width="${m.width}" height="${m.height}">`
      + `<rect width="100%" height="100%" fill="${m.fill}"/>${label}</svg>`;
    layers.push({ input: Buffer.from(svg), left: m.left, top: m.top });
  }

  if (layers.length) {
    img = sharp(await img.composite(layers).png().toBuffer());
  }

  if (job.crop) img = img.extract(job.crop);

  /*
    Plate images are cut to 4:3 here rather than by `object-fit` in CSS, so the
    file on disk is the picture that ships. `attention` lets sharp pick the
    centre of the crop from the image itself, which on a portrait phone shot of
    one object is reliably better than the geometric middle.
  */
  img = job.plate === 'keep'
    ? img.resize({ width: W_PLATE, withoutEnlargement: true })
    : job.plate
      ? img.resize(W_PLATE, Math.round((W_PLATE * 3) / 4),
                   { fit: 'cover', position: sharp.strategy.attention })
      : img.resize({ width: job.width, withoutEnlargement: true });

  const base = path.join(OUT, job.out);
  const [a, wbp] = await Promise.all([
    img.clone().avif({ quality: 52 }).toFile(`${base}.avif`),
    img.clone().webp({ quality: 78 }).toFile(`${base}.webp`),
  ]);

  const kb = (n) => `${Math.round(n / 1024)}k`;
  console.log(
    `${job.out.padEnd(28)} ${String(w).padStart(5)}x${h}`.padEnd(44)
    + `-> ${a.width}x${a.height}  avif ${kb(a.size).padStart(5)}  webp ${kb(wbp.size).padStart(5)}`
    + (job.blur ? `  [${job.blur.length} blurred]` : '')
    + (job.mask ? '  [masked]' : '')
    + (job.crop ? '  [cropped]' : ''),
  );
}
