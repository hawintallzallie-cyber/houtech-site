/*
  Content for the front door (src/pages/index.astro), from the 2026-11-19 sketch.

  Everything the user has to write or supply is an empty array or undefined, and
  the card renders a visible placeholder rather than inventing anything. Empty is
  honest; a fake certification or a stock photo is not.
*/

/** About card. All of this is the user's to fill in. */
export const about = {
  /** Path under /public once a photo exists, e.g. '/img/me.jpg'. */
  photo: undefined as string | undefined,
  name: 'Michael Daly' as string | undefined,
  location: 'Richmond, Texas' as string | undefined,
  /*
    The availability line.

    From the 2026-11-24 markup: "im open to work, contract, internship etc".
    That was a brief rather than finished copy, so this is the shortest
    faithful rendering of it - the same three things, in the same order,
    punctuated. Reword it freely; nothing else depends on the wording.
  */
  availability: 'Open to work — full-time, contract, or internship.' as string | undefined,
};

/*
  Contact, as a list rather than a button.

  A single "Contact me" call to action is the shape a product page uses, and a
  portfolio is not selling anything - a recruiter wants to see which channels
  exist and pick one. So: one line per channel, in the order someone is most
  likely to use it.

  Every href is undefined until the user decides to publish that channel.
  An address or a phone number on a public page is a permanent decision, so
  nothing is filled in here on anyone's behalf; an unset row renders as a
  visible placeholder and is not a link.

  `value` is what the row says. When it is set it replaces the label entirely,
  because "Email: mike@..." says Email twice.
*/
export type Contact = {
  kind: 'email' | 'phone' | 'linkedin' | 'facebook';
  /** Shown until `value` exists. */
  label: string;
  /** The address, number or handle, once the user chooses to publish it. */
  value?: string;
  href?: string;
};

export const contacts: Contact[] = [
  { kind: 'email', label: 'Email' },
  { kind: 'phone', label: 'Phone' },
  { kind: 'linkedin', label: 'LinkedIn' },
  { kind: 'facebook', label: 'Facebook' },
];

export type Cert = {
  name: string;
  issuer: string;
  year?: string;
  status?: 'held' | 'scheduled' | 'studying';
  /** Path under /public. */
  badge?: string;
  /** The issuer's own verification page. Only ever rendered for a held cert. */
  verifyHref?: string;
  /** Date of a booked sitting, for status 'scheduled'. */
  sitting?: string;
};

/*
  Certifications. Only what is actually held or booked - "studying" is a claim
  about intent, not a credential, so it reads differently in the card.

  A note on the badges, because it is the sort of thing that is embarrassing to
  get wrong in public: CompTIA's artwork reads CERTIFIED on every badge,
  including one for an exam that has not been sat. The card therefore does not
  trust the image to describe the status - `status` does, and a 'scheduled'
  entry is rendered desaturated and dimmed with the sitting date beside it.
  Change the status to 'held' on the day it is passed and the badge comes up to
  full colour on its own.
*/
export const certs: Cert[] = [
  {
    name: 'CompTIA Network+',
    issuer: 'CompTIA',
    status: 'held',
    badge: '/img/certs/network-plus.webp',
    // Supplied by the user once the Credly/CompTIA link is to hand.
    verifyHref: undefined,
  },
  {
    name: 'CompTIA Server+',
    issuer: 'CompTIA',
    status: 'scheduled',
    sitting: '1 Dec 2026',
    badge: '/img/certs/server-plus.webp',
  },
];

export type Shot = { src: string; alt: string; caption?: string };

/*
  Photo gallery. Source is PRINTER\Portfolio Media, but nothing is wired until
  the user picks which shots are publishable - the scrub rule applies (no MACs,
  IPs, serials, service tags or usernames visible in any frame).
*/
export const gallery: Shot[] = [];

export type Diagram = { slug: string; title: string; summary?: string; tags?: string[] };

/*
  Diagrams. These exist in the vault as Obsidian Excalidraw notes
  (VAULTT\PERSONAL\Diagrams\*.excalidraw.md). They are listed here by their real
  titles; the export to SVG for the web is a separate step.
*/
export const diagrams: Diagram[] = [
  { slug: 'network-map', title: 'HouTech Network Map', tags: ['network'] },
  { slug: 'proxmox-backups', title: 'How Proxmox Backs Up', tags: ['backups'] },
  { slug: 'pbs-garbage-collection', title: 'PBS Garbage Collection', tags: ['backups'] },
  { slug: 'pbs-storage-carve', title: 'PBS Storage Carve', tags: ['storage'] },
  { slug: 'thin-pool-overcommit', title: 'Media2 Thin Pool Overcommit', tags: ['storage'] },
];
