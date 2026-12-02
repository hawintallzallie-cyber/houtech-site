/*
  Panels - the rooms behind the four doors on the landing board.

  Two shapes, and the difference is not cosmetic:

    kind: 'build'     something made over time. Has a timeline, a render, and
                      the three questions a reader actually has: how was it
                      built, what went wrong, where is it now.
    kind: 'reference' something explained. No timeline, because nothing was
                      built over time - a list of walkthroughs instead.

  Pretending Documentation had a timeline would be forced consistency, and a
  reader feels that without being able to name it.

  WHAT IS REAL HERE: titles, slugs, facts, timeline dates and milestone names
  are taken from the vault. Every piece of prose is the user's to write and is
  left undefined so it renders as a visible placeholder. Nothing is invented.
*/

/*
  A fact on a door or a panel header.

  `icon` is a cell index into ONE horizontal sprite strip at /img/logos.png -
  a single file rather than a folder of logos, so adding a vendor is dropping
  a cell on the end of the strip and bumping LOGO_CELLS, not wiring a new
  import. Nothing renders until LOGOS_READY is true, so a missing file shows
  the label alone rather than a row of broken images.

  Sheet spec: one row, transparent PNG, square cells, all the same size.
  128px per cell is the right source size - it displays at 18px and still
  holds up on a 2x screen. Order on the strip IS the icon index, counting
  from 0 on the left.
*/
export const LOGOS_READY = false;
export const LOGO_CELLS = 6;

export type Fact = { label: string; icon?: number };

export type Milestone = {
  /** Short, e.g. 'Oct 2026'. */
  date: string;
  label: string;
  /** One line. Undefined renders as a placeholder. */
  note?: string;
};

/*
  A section is a room off the panel, not a block further down it.

  On a build panel each one renders as a card arranged around the timeline and
  links to /<panel>/<id>, where the writing actually lives. Keeping the prose
  off the panel is the point: the panel answers "is this real and how long has
  it been going", and the sections answer "how", "what broke" and "where is it
  now" for whoever wants that - which is a different visitor.
*/
export type Section = {
  id: string;
  heading: string;
  /** One line on the card, before anyone clicks. The user's words. */
  teaser?: string;
  /*
    The section's own page, one string per paragraph.

    An array rather than a string because these are accounts, not captions -
    "how it was built" is four or five moves and each wants its own paragraph.
    A single blob would render as one unreadable slab.
  */
  body?: string[];
  /*
    Somewhere else entirely - a walkthrough, a case study, a vault note once
    it is published. When this is set the card goes there instead of to the
    generated page, and no page is generated for it.
  */
  href?: string;
  /*
    A diagram belonging to this section, named rather than imported.

    The name is resolved to a component by the article layout. A name and not a
    path because these are inline SVG components, not image files - they are
    inline so they can use the site's own colour tokens and type, which an
    external .svg cannot see. See components/diagrams/VlanMap.astro.

    A diagram is the thing a reader cannot get from the prose: "every zone meets
    at the firewall, never directly" is one sentence to write and one picture to
    understand.
  */
  diagram?: 'vlan-map' | 'deploy-pipeline';
  /*
    The photographs belonging to THIS section rather than to the panel.

    The panel's own `figure` is the one at the top, and there is only ever one
    of those. A build with six weeks of history has more photographs than that,
    and each of them illustrates one particular paragraph - the desk belongs
    beside the account of the desk, not three screens above it. Only the
    article layout renders these; the constellation layout has no column to put
    them in.

    This was a single `figure` until 2026-11-26, when thirty-nine photographs
    of the October build arrived and one slot per section could carry three of
    them. The list is ordered by `after`, the index of the paragraph each one
    follows; several may share an index and then render in the order written.
  */
  figures?: Figure[];
  /*
    A small table belonging to this section, placed by `after` the way a figure
    is.

    For the kind of list that is genuinely unreadable as prose - what was
    bought, what it is, what it cost. Four columns at most and a handful of
    rows. Anything longer is data and belongs on a page of its own.

    A list rather than one, for the same reason `figures` is: a section can
    want the plan near the top and the policy five paragraphs later, and each
    is placed by its own `after`.
  */
  tables?: SectionTable[];
  /*
    One link at the end of the section, for when the account here overlaps
    another project and the reader should be able to go there.

    Not the panel's `handoff`, which is the end of the whole page and says
    "you are done here, go next". This is smaller and sits inside the
    section: the paragraph admitted it belongs somewhere else, and this is
    the somewhere else.
  */
  seeAlso?: { label: string; href: string };
};

export type SectionTable = {
  /** Index of the paragraph this follows. Same contract as a figure's `after`. */
  after?: number;
  head: string[];
  rows: string[][];
  /** One line under it. Same job as a figure caption. */
  caption?: string;
  /*
    True when the last column is not a figure.

    The default right-aligns it, which is right for a price column and wrong
    for a policy matrix, where the last column is a word like every other one.
  */
  plain?: boolean;
};

/*
  A photograph, in two formats.

  `fallback` is the same picture in a second format, for a <picture> element:
  `src` is the AVIF and `fallback` the WebP. Two files rather than one because
  AVIF is roughly 20% smaller on a photograph and every browser that cannot
  read it is handed the WebP without a second request.

  `alt` and `caption` are different jobs and are kept apart on purpose. alt
  describes the picture for someone who cannot see it; a caption says why the
  picture is on the page. Using one as the other reads the same sentence twice
  to a screen reader.

  Every field is optional, including `src`: a figure with no source renders as
  an empty frame, which is how a photograph that is going to exist stays
  visible as a thing still to do.
*/
export type Figure = {
  src?: string;
  fallback?: string;
  alt?: string;
  caption?: string;
  /*
    A row of two to four photographs under ONE caption, instead of a single
    picture. Added 2026-11-26 for the October build, where several steps are
    only legible as a sequence: an empty shelf, a tape measure across it, the
    printed grille, the finished mount. Four captions saying "then this" is
    four interruptions; one caption over four frames is a paragraph.

    Each entry is pre-cut to 4:3 by tools/build-lab-images.mjs, so the grid
    below is laying out pictures that are already the right shape rather than
    cropping them live with `object-fit`.
  */
  images?: { src: string; fallback?: string; alt: string }[];
  /*
    A short word laid over the top-left of a hero photograph, saying which
    moment it shows. The page is a chronology and the picture at the top is
    the end of it, not the start - without a word there, a reader arriving at
    a build story has no reason to think the first photograph is the last
    state. One word, and only on a hero.
  */
  badge?: string;
  /*
    Labels that sit beside a hero photograph rather than on it, each of which
    draws a line to the thing it names when it is clicked.

    Beside rather than on, because a pinned label has to be small enough not
    to cover the photograph and is then too small to read, and because five of
    them turn a photograph into a diagram. Out in the margin they read as a
    list, and the line only exists while you are asking for it.

    `x` and `y` are fractions of the rendered image, so they survive the image
    being re-cropped at a different pixel size and are checked against the
    picture rather than against a layout.
  */
  callouts?: { label: string; note?: string; x: number; y: number }[];
  /*
    Which paragraph this follows, counting from zero. Omitted means the first.
    A figure whose index is past the end of the body renders after the last
    paragraph rather than disappearing.
  */
  after?: number;
};

/** A downloadable part. href undefined until the model is uploaded. */
export type FileLink = { label: string; href?: string };

/*
  A walkthrough on a reference panel.

  `group` sorts the list into blocks on the page. There are two kinds of note
  in the vault and they answer different questions: a guide explains how
  something works, a lesson records something that broke and what it cost to
  find out. Mixed into one list they read as interchangeable; separated, the
  second list is the more interesting one.
*/
export type Item = { title: string; href?: string; summary?: string; group?: string };

/*
  Photographs that cross-fade inside a door on the landing board.

  Real photographs of the actual hardware, which is the one thing on this page
  a reader cannot assume was generated. They are deliberately not captioned on
  the board: a caption invites reading, and this is meant to be glanced at
  while the text beside it is read.

  `alt` still describes each one properly - a screen reader user gets the
  contents, a sighted reader is not asked to parse a caption.
*/
export type Slide = { src: string; alt: string };

export type Panel = {
  slug: string;
  title: string;
  kind: 'build' | 'reference';
  /*
    How the panel is laid out, which is a separate question from what it
    contains.

    'constellation' is the default: the timeline is a hub and the sections are
    cards around it, each on its own page. That is right for a panel someone
    NAVIGATES - they arrived wanting one of four things, and a stack would make
    three of them scroll past the one they came for.

    'article' is the engineering-blog shape: one column of prose at a reading
    measure with a sticky contents rail. That is right for a panel someone
    READS - where the sections are a sequence rather than a menu, and splitting
    them across four pages hides the sequence behind four clicks.

    The sub-pages generate either way, so a link someone already has to
    /home-lab/built keeps working.
  */
  format?: 'constellation' | 'article';
  /** Shown above the title in an article layout. Uppercased by the CSS. */
  dateline?: string;
  /** Sits under the title. The user's words. */
  tagline?: string;
  /*
    One phrase on the meta row, beside the read time, saying what KIND of
    project this is. A reader who has decided to spend six minutes still
    wants to know what the six minutes are about before they start, and
    "hardware focused" is a different promise from "hardware mentioned".
  */
  angle?: string;
  /** Two or three things that are true without any writing. */
  facts?: Fact[];
  /** The three lines a visitor reads before deciding to scroll. */
  brief?: string;
  timeline?: Milestone[];
  /** The one at the top. Path under /public once a render or photo exists. */
  figure?: Figure;
  sections?: Section[];
  /** One line above the download list, saying why these were made. */
  filesIntro?: string;
  files?: FileLink[];
  items?: Item[];
  /** Cross-fading photographs shown beside this door on the landing board. */
  slides?: Slide[];
  /*
    The pointer off the end of the page.

    MICHAEL, 2026-11-28: "have a box and a arrow at the bottom of the page so
    that they can directly access the information from where they are."

    One destination, not a row of them. A page that ends by sending you four
    places has not decided what it was about.
  */
  handoff?: { text: string; label: string; href: string };
};

export const panels: Panel[] = [
  {
    slug: 'ai-cyber-range',
    title: 'AI Cyber Range',
    kind: 'build',
    /*
      The user's sentence, from the 2026-11-23 markup. Left as written apart
      from one article ("a isolated" -> "an isolated"); the gap he marked
      with xxxxxx stays a visible placeholder rather than being guessed at.
    */
    tagline: 'I built an isolated, audited LLM agent range with [placeholder: with what]',
    facts: [
      { label: 'Proxmox', icon: 0 },
      { label: 'OPNsense', icon: 1 },
      { label: 'auditd', icon: 2 },
      { label: 'mTLS syslog' },
    ],
    /*
      DRAFTED 2026-11-24 from Homelab As-Built §0 and AI Cyber Range - Project
      Notes. Dates, labels and notes are all facts from the vault; the wording
      of the notes is the user's to change.

      The old entries were wrong about one thing worth recording: they dated
      the isolated range to October. The range switch was cabled 11-09 and the
      lab routers were built 11-11, so the whole of this panel is three weeks
      old. That is a better claim than a vaguer, older one.
    */
    timeline: [
      { date: 'Nov 11', label: 'Two lab routers',
        note: 'A firewall each side of the range, Blue and Red, on separate hosts.' },
      { date: 'Nov 12', label: 'Isolation proven',
        note: 'One-way link, no NAT, and web access only through an allowlisted logging proxy.' },
      { date: 'Nov 14', label: 'Mission Control live',
        note: 'Control plane, internal CA, mutual-TLS log collector and the model gateway.' },
      { date: 'Nov 15', label: 'First agent ran',
        note: 'A read-only investigator under a hardened harness. Nine of nine acceptance tests.' },
      { date: 'Nov 21', label: 'The template held',
        note: 'A fresh clone enrolled itself with no manual steps and survived a reboot.' },
    ],
    /*
      DRAFTED from the project notes' own "what the Blue chain demonstrates"
      line, which is the user's sentence and the best one in the vault.
    */
    brief: 'Six AI agents, three attacking and three defending, inside a network that '
         + 'cannot reach anything else. Every action an agent takes is filtered, logged '
         + 'and attributable, and the controls live in the operating system and the '
         + 'firewall rather than in the prompt. The test case so far: an agent was given '
         + 'a mission, read attacker-controlled text telling it to leak its own '
         + 'credentials, and could not - not because it declined, but because every path '
         + 'it was told to take was refused by something it does not control.',
    figure: { src: undefined },
    /*
      Source files are 2576px phone photographs, kept at full size in Portfolio
      Media; only these reduced copies ship.

      The newer ones are cut to 4:1 around their subject rather than shipped
      whole, because the banner crops to the centre and a phone photograph's
      centre is rarely the thing worth looking at. Cropping deliberately beats
      letting object-fit choose.

      Order alternates warm and cool, and no two consecutive slides are the
      same subject - a fade between two photographs of the same rack reads as
      a glitch rather than as a change.
    */
    /*
      ONE photograph, by decision on 2026-11-24: the switch with its link
      lights lit. The rotation was built and then cut - six photographs of a
      dark room, cross-fading behind a heading, pulled the eye away from the
      only thing on this card that has to be read.

      The mechanism survives the edit. A single entry simply never advances:
      the script returns early below two slides, so there is no timer running
      and nothing to disable. Add a second line and it starts rotating again.

      The other five are still in /img/lab and still listed in Portfolio
      Media, cut to the same 4:1.
    */
    slides: [
      { src: '/img/lab/switch-ports.webp',
        alt: 'Patch cables in the core switch with the link LEDs lit green.' },
    ],
    /*
      DRAFTED 2026-11-24 from AI Cyber Range - Project Notes, Mission Control -
      Architecture Blueprint, Workspace VM Hardening, the Section D report and
      lessons L28-L52. Every claim traces to one of those; no capability is
      described here that the vault does not record as working.

      Deliberately no addresses, subnets or hostnames: the standing scrub rule
      applies to the site as much as to a screenshot.
    */
    sections: [
      {
        id: 'built',
        heading: 'How it was built',
        teaser: 'Isolation first, then a control plane, then anything that thinks.',
        body: [
          'The range is two servers either side of an unmanaged switch that has no uplink '
          + 'to anything. A firewall runs on each side - Blue on the main server, Red on '
          + 'the older one - joined by a small point-to-point link. Traffic crosses it one '
          + 'way only, Red toward Blue, routed rather than translated, so Blue logs the '
          + 'attacker at its real address instead of a shared one. Red cannot reach back.',

          'Neither side has general internet access. What they do have is a single '
          + 'outbound path through an explicit proxy with a default-deny allowlist: the '
          + 'site has to be named to be reachable, and every request that is made is '
          + 'logged by name. The lab firewalls allow only DNS and the proxy port; the '
          + 'allow-everything rules were disabled, not deleted, so the whole policy can be '
          + 'rolled back in a click if it turns out to be wrong.',

          'Above that sits Mission Control: a small control plane written for this lab, '
          + 'running as an unprivileged container on an internal-only network. It holds '
          + 'the dashboard, the run and transcript database, an internal certificate '
          + 'authority, a syslog collector that will not accept an event without a client '
          + 'certificate, and the model gateway. The gateway is the only place a provider '
          + 'key exists, every agent gets its own virtual key with its own spending cap, '
          + 'and deleting that key is the emergency stop.',

          'The direction of every connection matters and was measured rather than assumed. '
          + 'Workspaces connect outward to Mission Control; Mission Control never opens a '
          + 'connection into the lab. The acceptance test proves it both ways at the same '
          + 'moment - inbound probes time out on every port while the workspace is '
          + 'successfully calling out on the same path. The reply is allowed by the '
          + 'firewall state table, not by a rule.',

          'The agents themselves run in disposable virtual machines cloned from a hardened '
          + 'template. The hardening is deliberately not in the prompt and not in the '
          + 'agent framework: commands are executed as an argument list with no shell, '
          + 'interpreters are mode 0750 and owned by a group the agent is not in, the '
          + 'compilers and the version-control client are simply absent, the agent home is '
          + 'mounted no-exec, and an audit sentry ships every process execution to the '
          + 'collector. A workspace is never repaired. It is destroyed and re-cloned.',
        ],
      },
      {
        id: 'problems',
        heading: 'Problems we ran into',
        teaser: 'Most of the real controls exist because something got around the fake ones.',
        body: [
          'On its first run the agent gave itself a shell. The framework had an option to '
          + 'turn that off and it was turned off; the agent reached the interpreter '
          + 'anyway. What actually stopped it was a permission bit - a kernel decision '
          + 'about which users may run which binaries - and that is the lesson the rest of '
          + 'the design is built on. A config setting is a request to software that can '
          + 'change its mind.',

          'A proxy allowlist turned out to allow everything. The whitelist was configured '
          + 'and tested and traffic flowed, which looked like success; it was success for '
          + 'the wrong reason, because without a matching deny-all rule underneath it the '
          + 'allowlist was decorative. Separately, the machines on both lab networks could '
          + 'simply ignore the proxy, because a leftover allow-any firewall rule gave them '
          + 'a direct path out.',

          'A firewall rule added purely so that traffic would show up in the logs was also '
          + 'authorising that traffic. Twenty minutes were spent chasing a firewall that '
          + 'was behaving correctly, and a stray gateway on the wrong interface quietly '
          + 'created a host route that beat the real one - the console showed the intended '
          + 'configuration while the live routing table showed something else.',

          'Three clones were needed before the workspace template was trustworthy. The '
          + 'first two died on bytes nobody could see: a file with no interpreter line, '
          + 'then one whose interpreter line ended in a carriage return. A hundred and '
          + 'fifteen tests, thirteen mutations, three reviews and a checksum of every file '
          + 'all passed. The test that should have caught it read the file as text, which '
          + 'strips the carriage return before the assertion ever sees it. The guard now '
          + 'lives at the deploy step, where the execute bit is set.',

          'And one that has not been solved yet: an agent reported itself enrolled and '
          + 'healthy for twelve hours after it had stopped being able to act. Silence and '
          + 'success looked the same on the dashboard, which is the failure mode this '
          + 'whole project is supposed to be studying.',
        ],
      },
      {
        id: 'now',
        heading: 'Where it is now',
        teaser: 'The defending half is real. The attacking half has not been built.',
        body: [
          'Honest count against the original twelve-step build order: three done, two '
          + 'part-done. What works end to end is the Blue chain - isolation, egress '
          + 'control, the control plane, the log pipeline, the hardened workspace template '
          + 'and two read-only investigator agents, each with its own key, its own budget '
          + 'and a tool set filtered by privilege level.',

          'What does not exist yet is the half that makes it a competition. There is no '
          + 'detection platform, so none of the measurements the project was designed '
          + 'around - time to detect, detection accuracy, false positives - can be taken. '
          + 'The adversary-emulation framework is not installed. The Red side has a '
          + 'firewall and an attack box and nothing built on top of them, and there are '
          + 'still zero attacking agents.',

          'Known gaps are tracked rather than quietly carried. Every clone currently '
          + 'presents the same certificate, so the dashboard cannot tell two workspaces '
          + 'apart. A run only finishes if the agent remembers to file its report, so a '
          + 'crashed agent leaves its run marked running for ever. The model recorded '
          + 'against each agent is decorative - the harness reads its own config instead - '
          + 'which blocks the model-versus-model comparison the lab exists to run.',

          'Next, in order: per-clone certificates, a second concurrent agent to talk to '
          + 'the first, then the Red controller and an approved-ability review queue that '
          + 'a human signs off before any new technique becomes usable.',
        ],
      },
    ],
  },

  {
    slug: 'home-lab',
    title: 'Home Lab',
    kind: 'build',
    /*
      The one panel that is a story rather than a menu, so it gets the article
      layout. Its three sections are consecutive - it started badly in January,
      it was rebuilt in October, it broke instructively, it runs now - and four
      cards were hiding that sequence behind four clicks.
    */
    format: 'article',
    /* Both ends of the timeline below, which is where the range comes from. */
    dateline: 'January - November 2026',
    /*
      The user's sentence, from the 2026-11-24 markup, left as written. The
      only change is the trailing comma becoming a full stop - it ended
      mid-breath in the markup box.
    */
    tagline: 'My home lab journey from my very first to my present configuration and setup.',
    /* MARKED 2026-11-26: "Here add - Hardware focused". */
    angle: 'Hardware focused',
    /*
      CHANGED 2026-11-24. "VLAN segmented" was on this card and it is not true
      yet: the switch is configured and one VLAN is tested, but the real
      devices are still on a flat management network (Homelab As-Built §6,
      "known gaps"). A card on a portfolio is a claim an interviewer may read
      back to you, so it was replaced with two things that are finished.
    */
    facts: [
      { label: 'Dell R740 + R720', icon: 3 },
      { label: 'Proxmox cluster', icon: 0 },
      { label: 'OPNsense firewall', icon: 1 },
      { label: 'Verified backups' },
    ],
    /*
      DRAFTED 2026-11-24 from the Decisions Log and Homelab As-Built. Six stops
      rather than three because the three were placeholders ("v1 / v2 / Now")
      and the real answer to "how long has this been going" is better than a
      vague one: six weeks, in public, with dates.

      Day-level labels on purpose. Four milestones all reading "Nov 2026" looks
      like a rendering fault, and the compression IS the story.
    */
    timeline: [
      /*
        Added 2026-11-24 from the user's own account and a dated photograph.
        This stop is the reason the tagline can say "my very first" - without
        it the timeline started in October and quietly contradicted the line
        above it. The eight-month gap to the next stop is left visible,
        because a false start followed by a real build is the actual shape of
        the story.
      */
      { date: 'Jan 31', label: 'The first attempt',
        note: 'A media server and a Pi-hole on a desk, the files shared off my own computer. The Pi-hole was never handed out by DHCP, so it filtered nothing.' },
      { date: 'Oct 16', label: 'Rack first',
        note: 'Physical build before any software: shelving, printed front panels, intake fans, a router mount.' },
      { date: 'Oct 21', label: 'Firewall up',
        note: 'A virtualised firewall on a fanless industrial board, behind the house gateway.' },
      { date: 'Oct 26', label: 'Switch rewritten',
        note: "The second-hand switch's inherited config wiped and replaced with one I can explain." },
      { date: 'Oct 31', label: 'Main server live',
        note: 'A Dell R740 booting from its mirrored carrier, running the family media stack in containers.' },
      { date: 'Nov 3', label: 'Clustered',
        note: 'Three Proxmox nodes under one login, with authoritative DNS of its own.' },
      { date: 'Nov 18', label: 'Backups that restore',
        note: 'A backup server, scheduled pruning and verification, and a restore proven across nodes.' },
    ],
    /*
      MOVED 2026-11-26, on the markup: "push this down and put placeholder
      image ill attach of the new one".

      The February desk photograph was in this slot, and it was the right
      placeholder while it was the only photograph there was - a journey needs a
      starting point more than a finish line. But the top of a build page is the
      finish line, and the comment left here on 2026-11-24 already said what to
      do once a current photograph existed: swap it in and move the desk down
      into "How it was built", beside the paragraph it illustrates. That is what
      happened; the desk is now first in `sections[0].figures`.

      FILLED 2026-11-26. The photograph is the one wide frame of the whole
      room: desk on the left, rack on the right, and nothing legible at that
      distance - no labels, no screens with addresses on them, no faces.
      Cropped off the ceiling and the loose screws on the carpet.

      One honest note about it. The ultrawide in frame is displaying this
      site's own VLAN map, which dates the photograph to November, not to the
      October build it sits above. That is why the caption says "as it is now"
      rather than giving a build date - the picture is the finish line, and the
      story underneath it is how the room got there.
    */
    figure: {
      src: '/img/lab/room-desk-and-rack.avif',
      fallback: '/img/lab/room-desk-and-rack.webp',
      alt: 'A room with a desk and an ultrawide monitor on the left and a '
         + 'four-shelf wire rack on the right, holding a monitor, a switch, '
         + 'two servers and a lit three-fan front panel.',
      /*
        MARKED 2026-11-26: "Add a little card here that says present", and on
        the caption below it, "remove".

        Both halves of one correction, and the right one. The caption said
        "the rack as it is now" - a sentence doing the job of a label, under
        a photograph, on a page whose next picture is from February. The word
        goes on the picture instead, and the sentence goes away.
      */
      badge: 'Present',
      /*
        MARKED 2026-11-26: "the boxes stay out here but you can click on them
        and they will draw a line to the corresponding component."

        Five, ordered down the picture rather than by importance, so following
        the list is the same movement as reading the photograph. Two of them -
        the monitor and the desk - are things the prose never gets to: the
        display was meant to be an always-on dashboard and never became one,
        and the desk is where all of it is actually operated from.
      */
      callouts: [
        { label: 'Always-on display', x: 0.60, y: 0.19,
          note: 'Meant to be a dashboard that never slept. It is a screen on a shelf; '
              + 'the idea was better than the execution.' },
        { label: 'Intake fans', x: 0.79, y: 0.26,
          note: 'Three of them, behind a printed grille, set to speed by the workstation '
              + 'at logon.' },
        { label: 'Switch and servers', x: 0.63, y: 0.48,
          note: 'The layer-3 core switch above, the R740 and the R720 below it.' },
        { label: 'HouTech front panel', x: 0.79, y: 0.63,
          note: 'Printed to fit, because the rack is wire shelving and nothing for it '
              + 'exists to buy.' },
        { label: 'The desk it runs from', x: 0.23, y: 0.50,
          note: 'Everything in the rack is managed from here, over a serial console for '
              + 'the switch and one login for the cluster.' },
      ],
    },
    /*
      REPLACED 2026-11-27, the user's own line: "This is the process and
      evolution of my personal homelab project."

      What was here was the spec from Homelab As-Built §1 - a fanless board, a
      layer-3 switch out of band, a VPN-isolated media service, nightly
      verified backups. Accurate, and in the wrong place: it answered "what is
      it" at the exact moment the reader has just looked at a photograph of it
      and wants to know what they are about to read. The facts are not lost -
      every one of them is in "How it was built", said once, where the
      paragraph around it can explain it.

      So this slot stops being a summary and becomes an opener. One sentence,
      because a lead that says what the page is does not need a second one.
      "home lab" in two words, which is how the rest of the site sets it.
    */
    brief: 'This is the process and evolution of my personal home lab project.',
    /*
      From the 2026-11-24 markup: "put the middle of the whole system image
      that was previously in the rolling images".

      That photograph is the only one of the six that shows the lab as a
      system rather than as a detail - switch, patch bundle, server front and
      rack rails in one frame. The copy that shipped before was cut to the
      top-left corner (the lit uplink alone); this one is cut from the centre
      of the original, 3:1, so the whole arrangement survives the crop.

      /img/lab/rack-uplink.webp is the old corner crop and is now unused.
    */
    slides: [
      { src: '/img/lab/rack-system.webp',
        alt: 'The rack: a switch with lit uplink ports above a server, patch '
           + 'cables bundled between them.' },
    ],
    /*
      DRAFTED 2026-11-24 from Homelab As-Built, the Decisions Log and lessons
      L01-L41. Addresses, MACs, service tags and the previous owner's domain
      are all left out under the scrub rule.
    */
    sections: [
      {
        id: 'built',
        heading: 'How it was built',
        teaser: 'Hardware before software, and nothing inherited that I cannot explain.',
        /*
          MOVED OUT 2026-11-28, on Michael's call. The VLAN map is networking,
          and under the split he set out that day networking is a
          `/documentation` write-up rather than part of the physical build.
          It stays registered in PanelArticle's `diagrams` map, so the write-up
          that receives it only has to name it.

          This leaves the Home Lab page with no diagram, which is a real loss
          and is why the move is "for now" rather than settled.
        */
        /*
          The first iteration, photographed 2026-02-03, supplied 2026-11-24.
          Moved here from the panel's hero slot on 2026-11-26.

          It belongs in this section rather than at the top because the first
          paragraph below IS this photograph - the desk, the five-port switch,
          the Pi-hole that filtered nothing. Cropped off the bare wall above and
          the floor below. The crimping tool in the foreground stays: it is the
          only object in frame that says what the evening was actually about.
        */
        figures: [
          {
            src: '/img/lab/homelab-v1.avif',
            fallback: '/img/lab/homelab-v1.webp',
            alt: 'A desk with a monitor, a five-port switch, a small server and a '
               + 'crimping tool in the foreground.',
            /*
              REWRITTEN 2026-11-28. Said "a five-port switch", which the
              paragraph beside it now contradicts in his own words: it was an
              8-port unmanaged switch and the computer came from his father's
              work. A caption that argues with the prose above it is worse
              than no caption.
            */
            caption: 'February 2026, the first iteration. The 8-port switch, the hand-me-down '
                   + 'computer, and the crimping tool that says what the evening was about.',
          },
          {
            /*
              SCRUBBED: the house gateway's model number is painted out and
              replaced with the word it stands for - see
              tools/build-lab-images.mjs. The model names the internet service
              and narrows down where the user lives; the design does not need
              it.

              It sits here, at the end of the first iteration rather than the
              start of the second, because that is what it is: the thing drawn
              after the desk stopped being enough and before anything was
              bought.
            */
            after: 2,
            src: '/img/lab/original-plan-diagram.avif',
            fallback: '/img/lab/original-plan-diagram.webp',
            alt: 'A plain-text diagram: the internet into a carrier gateway in '
               + 'passthrough, into a mini PC running Proxmox with an OPNsense '
               + 'virtual machine and a Pi-hole container, out to two switches.',
            caption: 'The plan for the second attempt, before any of it existed. Almost all of '
                   + 'it survived contact - the one thing that did not is that the firewall was '
                   + 'meant to be installed on the bare metal.',
          },
          {
            after: 2,
            images: [
              { src: '/img/lab/wire-shelf-empty.avif', fallback: '/img/lab/wire-shelf-empty.webp',
                alt: 'An empty four-tier black wire shelving unit against a wall.' },
              { src: '/img/lab/shelf-fan-measuring.avif', fallback: '/img/lab/shelf-fan-measuring.webp',
                alt: 'A tape measure held across three large case fans resting on a wire shelf.' },
              { src: '/img/lab/houtech-grille-printed.avif', fallback: '/img/lab/houtech-grille-printed.webp',
                alt: 'A white 3D-printed fan grille with three spiral openings and the word '
                   + 'HouTech along the top edge.' },
              { src: '/img/lab/router-nuc-printed-mount.avif', fallback: '/img/lab/router-nuc-printed-mount.webp',
                alt: 'A bare industrial motherboard sitting in a flat white printed tray.' },
            ],
            caption: 'The shelf, the measurements taken off it, the grille printed to fit, and the '
                   + 'tray that carries the router board. Nothing here is a part you can buy: the '
                   + 'rack is wire shelving, so every bracket was measured against the real hardware.',
          },
          {
            after: 2,
            images: [
              { src: '/img/lab/industrial-boards-open.avif', fallback: '/img/lab/industrial-boards-open.webp',
                alt: 'Two small fanless industrial PCs opened on a desk beside a keyboard.' },
              { src: '/img/lab/opnsense-console-setup.avif', fallback: '/img/lab/opnsense-console-setup.webp',
                alt: 'A console screen stepping through the firewall’s LAN interface setup, '
                   + 'asking whether to enable DHCP and what address range to use.' },
            ],
            caption: 'Two fanless boards, one of which never produced a display at all. Its memory '
                   + 'and its disk were moved into the one that did, and the firewall was set up '
                   + 'from the console on the survivor.',
          },
          {
            after: 2,
            images: [
              { src: '/img/lab/servers-in-car.avif', fallback: '/img/lab/servers-in-car.webp',
                alt: 'A sixteen-bay Dell rack server lying across a car seat.' },
              { src: '/img/lab/poweredge-open-cat.avif', fallback: '/img/lab/poweredge-open-cat.webp',
                alt: 'An open rack server on a table with a cat sitting inside the empty half of '
                   + 'the chassis.' },
            ],
            caption: 'Both servers were bought second-hand, sight unseen, and turned out to be far '
                   + 'better specified than the price suggested. Opening them was the first chance '
                   + 'to find out what was actually inside.',
          },
          {
            after: 2,
            src: '/img/lab/rack-rear-cabling.avif',
            fallback: '/img/lab/rack-rear-cabling.webp',
            alt: 'The back of the rack: patch cables bundled and run down the frame between the '
               + 'switch above and the servers below.',
            caption: 'The rule the whole build was held to, from the first evening: the cabling '
                   + 'does not get to be sloppy.',
          },
        ],
        /*
          MICHAEL, 2026-11-28: "Table of hardware i bought off marketplace with
          specs and price etc."

          It earns its place because the prices ARE the paragraph. $50 for a
          two-processor R740 with 128 GB in it is the point of the budget
          constraint, and spelled out as a sentence it reads as boasting. In a
          table it reads as a receipt.
        */
        tables: [{
          after: 2,
          head: ['What', 'Specs', 'Price'],
          rows: [
            ['Allied Telesyn AT-9924T', 'Layer 3 gigabit switch, two of them', '$40'],
            ['Dell R740', '128 GB DDR4, two processors', '$50'],
            ['Dell R720', '64 GB DDR3, two processors', '$50'],
            ['Flashforge Adventurer 5M Pro', 'Two 3D printers', '$250'],
          ],
          caption: 'All of it second-hand off Marketplace except the printers.',
        }],
        body: [
          /*
            MICHAEL'S OWN WORDS, 2026-11-28. Replaces the drafted account of the
            first iteration and the hardware-first rack paragraph. Corrections
            applied with his approval: "reiteration" to "the next iteration",
            past to present in "don't even know how I passed", AAR to ARR,
            and the four dictation slips (steam, pathing, barley, father place).
            Nothing else touched.
          */
          'My very first iteration at a “Home Lab”, and all I had then was an 8-port '
          + 'unmanaged switch and a spare old computer from my father’s place of work (its '
          + 'hard drive failed on me later, and we found out it had five years of runtime on '
          + 'it). It was enough to run Pi-hole and Jellyfin, with the whole ARR stack running '
          + 'on my main computer. It worked for long enough to stream a series, then I forgot '
          + 'about it. It ended up teaching me a lot and really paved the way into the next '
          + 'iteration. Getting my feet wet with Debian, ISOs, basic terminal commands and '
          + 'enough networking to pass the Network+.',

          'Eight months later I graduated high school, and I’d had the good fortune of my '
          + 'high school paying for my Network+ exam voucher. I took it very seriously and '
          + 'didn’t realize how much it would really transfer outside of high school. It took '
          + 'me a whole semester to realize that, and shortly after I stopped being late to my '
          + 'first period class every day and started the non-stop studying, until the OSI '
          + 'layers and every RFC standard were engraved in my mind. Looking back, I barely '
          + 'knew how to subnet, so I don’t even know how I passed that certification.',

          'Anyways, onward about the build. My biggest constraint was the budget. My '
          + 'previous project, which was my only source of income, started to dry up and I '
          + 'had about $400 left, however I did not let this limit my build by one bit. A '
          + 'common traditional server rack cost anywhere from $150 to $200 used, but a '
          + 'metal wire shelf you can find for free outside on the side of the road. For all '
          + 'of the white decorative pieces I used PLA+ with the 3D printers that I bought '
          + 'for this project. The hardware I sniped off Marketplace.',

          /*
            HELD 2026-11-28, not deleted. These four paragraphs are the firewall,
            the switch, the hosts and the cluster. Under the split Michael set out
            that day they are `/documentation` content: this page is the physical
            platform, and what runs on it is a project written up elsewhere. They
            stay here, commented out, until those write-ups exist to receive them.
            Deleting them would take the only account of why the firewall is
            virtualised and why HA is off off the site altogether.

            'Routing runs on a fanless industrial board: a hypervisor underneath, the '
            + 'firewall in a virtual machine on top. Virtualised rather than bare metal '
            + 'because the board has no hardware passthrough to offer anyway, and because '
            + 'snapshots and encrypted config exports are worth more here than the few '
            + 'percent of throughput they cost. It sits behind the house gateway, so the lab '
            + 'is double-NATted. That was accepted rather than fought: it keeps the lab on '
            + 'its own side of a boundary.',
            'The core switch is a second-hand layer-3 unit that arrived still carrying the '
            + 'previous owner’s VLANs, which is what broke DHCP the first time anything '
            + 'was plugged into it. That configuration was wiped and rewritten from nothing '
            + 'rather than patched. Its only remote management options were Telnet and an '
            + 'SSH implementation from 2005 that negotiates DES. Neither is in use - Telnet '
            + 'was switched off and proven closed, SSH was never turned on - and the switch '
            + 'is managed over a serial console instead: out-of-band, the way it would be in '
            + 'a real facility.',
            'Then the servers. A Dell R740 as the main host, booting from its mirrored M.2 '
            + 'carrier so the front bays stay free for data, running the family media stack '
            + 'as containers inside one unprivileged guest. The downloader lives inside the '
            + 'VPN container’s own network namespace, so there is no kill switch to '
            + 'configure: no tunnel means no network at all. An older R720 was kept '
            + 'standalone rather than sold.',
            'Three nodes were clustered in November - the main server, the firewall host and '
            + 'the NUC - so there is one login instead of three. High availability is '
            + 'deliberately off and always will be for the firewall: losing quorum should '
            + 'never be able to take the house’s internet with it. Under all of it sits an '
            + 'authoritative DNS server with its own internal zone and reverse records. '
            + 'Backups run nightly to a dedicated backup server, with scheduled pruning, '
            + 'garbage collection and weekly verification.',
          */
        ],
      },
      {
        id: 'noise',
        heading: 'The noise',
        teaser: 'Two servers, an enterprise switch and nine fans, in a house.',
        /*
          MICHAEL'S OWN WORDS, 2026-11-28, corrected only. A section rather than
          a run of paragraphs because the setup-and-answer shape needs a clear
          edge to open against, and because a reader scanning the contents rail
          for "is this thing livable" finds it by name.
        */
        figures: [
          {
            after: 2,
            images: [
              { src: '/img/lab/at9924t-pair-arrival.avif', fallback: '/img/lab/at9924t-pair-arrival.webp',
                alt: 'Two second-hand rack switches stacked on a carpet, their front ports facing '
                   + 'the camera.' },
              { src: '/img/lab/switch-chassis-stripped.avif', fallback: '/img/lab/switch-chassis-stripped.webp',
                alt: 'A switch chassis opened on a workbench with its power supply wiring exposed.' },
              { src: '/img/lab/switch-fanmod-installed.avif', fallback: '/img/lab/switch-fanmod-installed.webp',
                alt: 'The switch back in the rack with a single large quiet fan sitting on top of it.' },
            ],
            /*
              REWRITTEN 2026-11-28. The old caption retold the paragraph it now
              sits under, in the drafted voice, closing on a line that is on
              the banned list in the houtech-voice skill.
            */
            caption: 'How they arrived, the chassis opened up, and the Noctua strapped over the '
                   + 'top where the power supply fans used to be. It has reported a power '
                   + 'supply fault ever since.',
          },
        ],
        body: [
          'Two Dell servers, an enterprise switch, nine 140 mm fans and a high end computer '
          + 'tower. The noise has to be crippling, right?',

          'Wrong. The R740 runs at 13% and is configured to be as quiet as possible, and the '
          + 'R720 I configured to run at 7% and only ramp up under substantial load. iDRAC7 '
          + 'makes this possible for the R720, while iDRAC9 completely removed the '
          + 'possibility for the R740 (CURSE YOU DELL).',

          'The enterprise switch needed a completely different approach. AlliedWare does not '
          + 'let you configure fan speed through the CLI, so I just ripped the fans out of '
          + 'the PSU and cut a hole straight through the top so I could strap a Noctua 140 mm '
          + 'fan to the top of the case.',

          'Finally the nine fans, they run at about 35 to 50% speed and make zero noise. Then '
          + 'I added a floor with cardboard and duct tape and zip ties to direct the air, and '
          + 'it has not failed on me once.',
        ],
      },
      {
        id: 'problems',
        heading: 'Problems we ran into',
        teaser: 'Fifty-odd written-up failures. These are the ones that changed the design.',
        /*
          ADDED 2026-11-26. This section had no photograph at all, which made
          the longest stretch of unbroken prose on the page the one about
          things going wrong - exactly the part a reader is most likely to skip
          and the part most worth reading.

          Both of these are failures rather than results, which is the whole
          point of putting them here.
        */
        figures: [
          {
            after: 2,
            src: '/img/lab/cardboard-air-ducting.avif',
            fallback: '/img/lab/cardboard-air-ducting.webp',
            alt: 'Cardboard cut and taped under a shelf to channel air across the '
               + 'hardware below it.',
            caption: 'The same constraint from the other side: cardboard taped into a duct so '
                   + 'the intake air goes across the hardware instead of around it. Air '
                   + 'containment is a data-centre idea, and it works at this scale for the '
                   + 'price of a box.',
          },
          {
            after: 4,
            images: [
              { src: '/img/lab/fluke-cable-fail.avif', fallback: '/img/lab/fluke-cable-fail.webp',
                alt: 'A cable tester reading crossed pairs on three of four pairs.' },
              { src: '/img/lab/fluke-cable-pass.avif', fallback: '/img/lab/fluke-cable-pass.webp',
                alt: 'The same tester reading a clean result, beside a crimping tool and a '
                   + 'freshly terminated plug.' },
            ],
            caption: 'A crimped cable reading crossed pairs, and the same cable reading clean '
                   + 'after it was cut off and done again. Testing before it goes in the wall is '
                   + 'the difference between a five-minute job and a day of blaming the switch.',
          },
        ],
        body: [
          'A solid-state disk in the router box failed at sector zero, taking the firewall '
          + 'virtual machine and the backups that were stored beside it. The firewall was '
          + 'rebuilt on the remaining disk, which is the same age - both are now scheduled '
          + 'for replacement. The rebuild came up on a different public address, which '
          + 'broke the family media access until the forwarding was repointed. Two lessons in one incident: a backup on the same device is not a '
          + 'backup, and a restore is not finished until the things that depend on it work.',

          'The DNS server crashed because its blocklists outgrew the NUC’s memory. '
          + 'The fix was partly more memory and partly dropping the list with the worst '
          + 'false-positive rate - a capacity decision, not a software one.',

          'A graphics card was installed to accelerate video transcoding and then removed '
          + 'again, because the management controller raised the minimum fan speed from '
          + 'thirteen per cent to twenty-four the moment it saw an unrecognised card, with '
          + 'no setting anywhere to lower it. An A/B test proved it was the card and not '
          + 'the load. The rack lives in a house, so noise is a real constraint.',

          'A power flicker silently reverted the switch to a configuration from before the '
          + 'last rewiring, because the running config had never been written to flash. '
          + 'A storage pool reported hundreds of gigabytes free while refusing to '
          + 'allocate any of it - the space was promised to thin volumes that were barely '
          + 'using it, so the pool was empty and the space was not free.',

          'Each of these is written up in full in the lab notes, with the symptom, the '
          + 'wrong first guess, and what actually proved the cause. The wrong first guess '
          + 'is the part worth keeping.',
        ],
      },
      {
        id: 'now',
        heading: 'Where it is now',
        teaser: 'Running, backed up, and honest about what is still half-done.',
        /*
          The one photograph that shows the lab as a system rather than as a
          detail - switch, patch bundle, server front and rack rails in one
          frame. It was reached through `slides` before, which is the landing
          board's list; declaring it here means this section owns its own
          picture instead of the layout reaching sideways for one.
        */
        figures: [
          {
            src: '/img/lab/rack-system.webp',
            alt: 'The rack: a switch with lit uplink ports above a server, patch '
               + 'cables bundled between them.',
            /*
              This one had no caption and did not need one while it was the
              section's only photograph. Surrounded by captioned figures it
              became the single "[placeholder: caption]" line on the page, so
              it says what it shows: the uplink, which is the whole lab's one
              way out.
            */
            caption: 'The uplink, lit. Everything in the rack reaches the rest of the house '
                   + 'through this one port, which is what makes it worth filtering there.',
          },
          {
            after: 1,
            images: [
              { src: '/img/lab/rack-assembled-front.avif', fallback: '/img/lab/rack-assembled-front.webp',
                alt: 'The finished rack from the front: servers behind a white printed cover panel, '
                   + 'with a lit blue fan panel at the bottom.' },
              { src: '/img/lab/houtech-panel-lit-dark.avif', fallback: '/img/lab/houtech-panel-lit-dark.webp',
                alt: 'The same front panel photographed in a dark room, its three fans lit blue '
                   + 'behind the printed grille.' },
            ],
            caption: 'The front panels are the first thing in the lab with a name on them. They '
                   + 'are also the intake: the fans behind the grille are the ones the workstation '
                   + 'sets the speed of at logon.',
          },
        ],
        body: [
          'Live today: a three-node cluster with the firewall host inside it, an '
          + 'authoritative internal DNS server doing network-wide filtering, a media '
          + 'service the family actually uses, reachable through exactly two forwarded '
          + 'ports restricted to the home subnet, remote access over a private mesh '
          + 'network with no inbound ports opened at all, uptime monitoring, and '
          + 'software-controlled rack cooling that sets each fan at logon.',

          'Backups are scheduled and self-maintaining: nightly, with pruning, garbage '
          + 'collection and weekly verification, and a restore proven across nodes rather '
          + 'than assumed. The backup server is excluded from its own job, which sounds '
          + 'obvious and was not - it was included by default, aiming more data at the '
          + 'datastore than the datastore could hold.',

          'The honest gaps, in the same order they appear in the lab notes: the VLAN '
          + 'cutover is half done, with the switch configured and tested but the real '
          + 'devices still on a flat management network. The backup datastore is a single '
          + 'disk with no parity, so this is one copy in one place, not three. Host '
          + 'updates are pending. The management controllers are still on DHCP. The router '
          + 'box remains a single point of failure with an old disk in it.',

          'Next: finish moving real devices onto their VLANs, add the second backup hop, '
          + 'replace the router disks, then a directory service and central logging.',
        ],
      },
    ],
    /*
      The printed parts belong here rather than in a Fabrication tile of their
      own: inside the build story they read as "I needed a part that did not
      exist, so I made it". Links go live when the models are on Printables.
    */
    /*
      DRAFTED 2026-11-24 from Homelab Faceplate, Router Mount and R730 Fan Mod.
      Rendered above the download list on /home-lab/parts, which previously
      had a hardcoded placeholder there with nowhere to put a real line.
    */
    filesIntro: 'None of these exist to buy. The rack is wire shelving, not a 19-inch '
              + 'cabinet, so every bracket, grille and mount was measured off the real '
              + 'hardware and modelled to fit it. They are on the lab for the same reason '
              + 'the software is: a fan shroud that lowers an idle server by a few '
              + 'degrees is a real engineering constraint solved with real numbers.',
    files: [
      { label: 'Rack intake panel' },
      { label: 'Router and NUC mount' },
      { label: 'Rack front faceplate' },
      { label: 'Fan medallions' },
      { label: 'R720 fan shroud' },
    ],
    /*
      MICHAEL, 2026-11-28, his own closing line. The box and the arrow are his
      instruction too: "so that they can directly access the information from
      where they are."
    */
    handoff: {
      text: "So that's the physical infrastructure of my home lab. Now let's get into what "
          + 'actually runs on the nodes, how my network is segmented, my authoritative DNS '
          + 'server, how my backups work and so much more.',
      label: 'Documentation',
      href: '/documentation',
    },
  },

  {
    slug: 'documentation',
    title: 'Documentation',
    kind: 'reference',
    /* The user's wording, from the 2026-11-23 markup. */
    tagline: 'My "Notes" mainly consisting of brain dumps, open for everyone to read and critique.',
    /*
      The whiteboard, 2026-11-24: the blue-03 agent architecture worked out end
      to end in marker. It belongs on this card rather than on the cyber range
      one - this is where the thinking is kept, and a photograph of thinking in
      progress says that faster than the word "notes" does.

      Cut from the LOWER band of the board on purpose. The two container
      headers at the top carry lab addressing (172.16.10.x, 10.10.30.x) and VM
      numbers; this band has the call flow and none of that. The full frame
      stays in Portfolio Media, flagged.

      The card inverts it, so the board reads dark with light ink. See
      index.astro.
    */
    slides: [
      { src: '/img/lab/whiteboard-architecture.webp',
        alt: 'A whiteboard sketch of the agent architecture: mc-tools and '
           + 'auditd on the workstation, arrows crossing to a log store, '
           + 'collector and reports on the mission control side.' },
    ],
    figure: { src: undefined },
    /*
      DRAFTED 2026-11-24 from Portfolio\00 How We Document - the house rules
      the vault is actually kept by. The "failures are content" line is the
      user's own and is the reason this panel is worth having at all.
    */
    brief: 'Everything in the lab gets written down while it is happening - the '
         + 'measurement, the dead end, the decision and the reason for it. Failures are '
         + 'not edited out; they are the point, because the wrong first guess is the part '
         + 'that is hard to learn anywhere else. These are those notes, lightly cleaned '
         + 'up and open to anyone who wants to tell me where I got it wrong.',
    /*
      Counts, checked against the vault on 2026-11-24. They are facts, not
      badges: the interesting claim this panel makes is that the failures were
      written down at the time, and a number is the only honest way to say how
      many. Update them when the vault moves.
    */
    facts: [
      { label: '8 guides' },
      { label: '12 diagrams' },
    ],
    /*
      "52 lessons" was here and was removed on 2026-11-24, in the same move
      that held the lesson shortlist below. The number is true of the vault,
      but a count on a card is a promise about the page under it - somebody
      who reads 52 and finds 8 has been told something false by arithmetic.
      Put it back, with the real figure, when the chosen lessons are live.
    */
    /*
      Real titles, taken from VAULTT\PERSONAL\Learning and \Lessons on
      2026-11-24. Nothing invented and nothing renamed to sound better.

      The lessons are a SELECTION, not the whole set - fifty-two rows would be
      a wall, and a list nobody reaches the bottom of is worse than a short one
      somebody finishes. These are the ones that changed a decision.

      Every href is still undefined, so each row renders as "[not published
      yet]". That is accurate: the notes exist in the vault, not on the web,
      and publishing them is a separate job with its own scrub pass.
    */
    items: [
      /*
        ADDED 2026-11-27. First group on the panel, above Guides, because it
        is the only block here where the rows can actually be read - the eight
        guides below all still say "[not published yet]", and leading a page
        of notes with seven things nobody can open is a poor welcome.

        Its own group rather than a ninth guide: a guide explains how
        something works and is written to be used again; this is the account
        of one build, read once. Mixed into one list they look
        interchangeable, and they are not.
      */
      { group: 'Build write-ups',
        title: 'How the network is segmented', href: '/documentation/network-segmentation',
        summary: 'Six VLANs, routing deliberately kept off the switch that could do it '
               + 'faster, and the rule that would never once have matched.' },

      { group: 'Build write-ups',
        title: 'Discord Server as Code', href: '/documentation/discord-server-as-code',
        summary: 'A community server defined in Terraform, and the safety gate that was '
               + 'configured correctly and did nothing.' },

      { group: 'Guides',
        title: 'DNS with home.arpa', href: '/projects/dns',
        summary: 'Authoritative and recursive on one server, and why that is not a filter.' },
      { group: 'Guides', title: 'Firewall rules - how OPNsense decides',
        summary: 'Rule order, direction, and the "this firewall" trap.' },
      { group: 'Guides', title: 'Same subnet vs routed traffic',
        summary: 'What never touches the router, and why that breaks assumptions.' },
      { group: 'Guides', title: 'SVIs and the IP module',
        summary: 'Giving a layer-3 switch an address, and deciding not to route on it.' },
      { group: 'Guides', title: 'Traceroute - reading the path',
        summary: 'What each hop actually proves, and what a star does not mean.' },
      { group: 'Guides', title: 'Ports and Test-NetConnection',
        summary: 'Proving a port is shut rather than believing a config page.' },
      { group: 'Guides', title: 'GPU passthrough - Proxmox' },
      { group: 'Guides', title: 'Recap - DNS and cluster, in plain English' },

      /*
        HELD 2026-11-24, at the user's request: "I don't think every lesson is
        worth putting down. Especially ones that I didn't learn - so I only
        want a select few."

        That is the right instinct and it is why these are commented out
        rather than deleted. Shipping seventeen rows nobody chose would make
        the page a vault dump; the point of a shortlist is that somebody
        shortened it.

        Below is the shortlist as drawn from Lessons\ on 2026-11-24 - the ones
        that changed a decision somewhere else in the lab. Uncomment the few
        that are genuinely yours and delete the rest. Nothing else has to
        change: the "Lessons from failures" block appears on its own as soon
        as one of them is live, and disappears again if none are.
      */
      // { group: 'Lessons from failures',
      // title: 'A used switch kept a previous owner’s VLANs',
      // summary: 'The first thing plugged in could not get an address.' },
      // { group: 'Lessons from failures',
      // title: 'The switch only had broken SSH, so management went serial-only' },
      // { group: 'Lessons from failures',
      // title: 'The DNS server crashed after a huge blocklist ran it out of memory' },
      // { group: 'Lessons from failures',
      // title: 'A server was living inside the DHCP pool' },
      // { group: 'Lessons from failures',
      // title: 'The router box SSD died, taking the firewall and its backups' },
      // { group: 'Lessons from failures',
      // title: 'A restore test caught a setting the restore ignored' },
      // { group: 'Lessons from failures',
      // title: 'A power flicker erased unsaved switch changes' },
      // { group: 'Lessons from failures',
      // title: 'The gateway routed out the wrong interface - longest prefix match' },
      // { group: 'Lessons from failures',
      // title: 'A whitelist alone does not block anything' },
      // { group: 'Lessons from failures',
      // title: 'A pass rule added for logging also authorises' },
      // { group: 'Lessons from failures',
      // title: 'The pool was empty but the space was not free' },
      // { group: 'Lessons from failures',
      // title: 'A test that passes for the wrong reason is worse than no test' },
      // { group: 'Lessons from failures',
      // title: 'The agent gave itself a shell on its first run' },
      // { group: 'Lessons from failures',
      // title: 'A tool is not a control until something calls it' },
      // { group: 'Lessons from failures',
      // title: 'The file we tested and the file that ran were never the same file' },
      // { group: 'Lessons from failures',
      // title: 'An empty set is ambiguous, so decide in advance what zero means' },
    ],
  },
];

export const bySlug = (slug: string) => panels.find((p) => p.slug === slug);

/** The order the doors appear on the board. */
export const doors = ['ai-cyber-range', 'home-lab', 'documentation'] as const;
