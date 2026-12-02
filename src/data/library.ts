/*
  Content model for the Library (the non-interactive side of houtech.com).

  One Entry shape for every collection, so one card component and one list row
  render all of them. Titles here are real - they come from the vault. Summaries
  and bodies are the user's to write: anything marked `summary: PLACEHOLDER`
  renders in placeholder style and is meant to be replaced, not shipped.

  Publish sanitized copies only: no IPs, MACs, serials or private hostnames.
*/

export const PLACEHOLDER = '__placeholder__';

export type Collection = 'case-study' | 'lesson' | 'documentation' | 'material' | 'post';

export type Entry = {
  slug: string;
  title: string;
  /** One line under the title. PLACEHOLDER until the user writes it. */
  summary?: string;
  collection: Collection;
  /** ISO date, or undefined while unpublished. */
  date?: string;
  /** Short tags. Kept few on purpose - they are navigation, not decoration. */
  tags?: string[];
  /** External/alternate destination (e.g. an interactive page). */
  href?: string;
  /** Lesson number, shown as a quiet ordinal. */
  id?: string;
};

export const tabs = [
  { href: '/blog', label: 'Library' },
  { href: '/blog/case-studies', label: 'Case Studies' },
  { href: '/projects', label: 'Projects' },
  { href: '/diagrams', label: 'Diagrams' },
  { href: '/blog/lessons', label: 'Lessons' },
  { href: '/blog/documentation', label: 'Documentation' },
  { href: '/blog/materials', label: 'Materials' },
  { href: '/blog/posts', label: 'Writing' },
];

/** Case studies: the long-form "what I built and why" pieces. */
export const caseStudies: Entry[] = [
  { slug: 'dns', title: 'DNS with home.arpa', collection: 'case-study', href: '/projects/dns', tags: ['networking'] },
  { slug: 'proxmox-cluster', title: 'Proxmox cluster HouTech', collection: 'case-study', tags: ['virtualisation'] },
  { slug: 'smart-cooling', title: 'Smart cooling: quieting a server rack in a living space', collection: 'case-study', tags: ['hardware'] },
  { slug: 'warden', title: 'Warden: a VPN-isolated family media service on a Dell R740', collection: 'case-study', tags: ['services'] },
  { slug: 'firewall-core-switch', title: 'Virtualised firewall and core switch rebuild', collection: 'case-study', tags: ['networking'] },
  { slug: 'ai-agent-containment', title: 'AI agent containment lab', collection: 'case-study', tags: ['security', 'ai'] },
  { slug: 'router-nuc-mount', title: 'Router and NUC open mount', collection: 'case-study', tags: ['fabrication'] },
  { slug: 'rack-intake-panel', title: 'Rack intake panel', collection: 'case-study', tags: ['fabrication'] },
  { slug: 'exam-engine', title: 'HouTech Exam Engine', collection: 'case-study', tags: ['software'] },
  { slug: 'network-appliance', title: 'HouTech Network Appliance', collection: 'case-study', tags: ['software'] },
  { slug: 'meridian-marketing-os', title: 'Meridian Marketing OS', collection: 'case-study', tags: ['software'] },
  { slug: 'resale-os', title: 'Resale OS', collection: 'case-study', tags: ['software'] },
];

/*
  Lessons: one problem, one root cause, one fix. These are the strongest thing
  in the library because they are specific and they admit what went wrong.
*/
const lessonTitles: { id: string; title: string; slug: string }[] = [
  { id: 'L01', title: "Used switch kept a previous owner's VLANs", slug: 'used-switch-kept-a-previous-owner-s-vlans' },
  { id: 'L02', title: "Switch only had broken SSH, so management went serial-only", slug: 'switch-only-had-broken-ssh-so-management-went-serial-only' },
  { id: 'L03', title: "Firewall rule mistakes order, source port, missing DNS port", slug: 'firewall-rule-mistakes-order-source-port-missing-dns-port' },
  { id: 'L04', title: "Container wouldn't start wrong CPU architecture template", slug: 'container-wouldn-t-start-wrong-cpu-architecture-template' },
  { id: 'L05', title: "Used drives showed 'Foreign' and the iDRAC refused to change them", slug: 'used-drives-showed-foreign-and-the-idrac-refused-to-change-them' },
  { id: 'L06', title: "DNS server crashed after a huge blocklist (out of RAM)", slug: 'dns-server-crashed-after-a-huge-blocklist-out-of-ram' },
  { id: 'L07', title: "A server was living inside the DHCP pool", slug: 'a-server-was-living-inside-the-dhcp-pool' },
  { id: 'L08', title: "Fan script kept failing at logon", slug: 'fan-script-kept-failing-at-logon' },
  { id: 'L09', title: "Restore test caught a setting the restore ignored", slug: 'restore-test-caught-a-setting-the-restore-ignored' },
  { id: 'L10', title: "Tailscale subnet route didn't work until a reboot", slug: 'tailscale-subnet-route-didn-t-work-until-a-reboot' },
  { id: 'L11', title: "Adding a GPU made the server fans louder", slug: 'adding-a-gpu-made-the-server-fans-louder' },
  { id: 'L12', title: "First VLAN test access port, DHCP per VLAN, DNS-only exception", slug: 'first-vlan-test-access-port-dhcp-per-vlan-dns-only-exception' },
  { id: 'L13', title: "Router box SSD died, taking the firewall VM and its backups", slug: 'router-box-ssd-died-taking-the-firewall-vm-and-its-backups' },
  { id: 'L14', title: "Restored an old config rules were missing", slug: 'restored-an-old-config-rules-were-missing' },
  { id: 'L15', title: "Rebuilt firewall got a new WAN IP, so family Jellyfin broke", slug: 'rebuilt-firewall-got-a-new-wan-ip-so-family-jellyfin-broke' },
  { id: 'L16', title: "R720's iDRAC port did nothing (Express licence)", slug: 'r720-s-idrac-port-did-nothing-express-licence' },
  { id: 'L17', title: "Lab bridges had hidden IPv6 addresses", slug: 'lab-bridges-had-hidden-ipv6-addresses' },
  { id: 'L18', title: "Duplicate WAN IP, and proving layer 2 when ping is blocked", slug: 'duplicate-wan-ip-and-proving-layer-2-when-ping-is-blocked' },
  { id: 'L19', title: "Mystery DHCP server on the isolated range link", slug: 'mystery-dhcp-server-on-the-isolated-range-link' },
  { id: 'L20', title: "Power flicker erased unsaved switch changes", slug: 'power-flicker-erased-unsaved-switch-changes' },
  { id: 'L21', title: "'This Firewall' meant every firewall address", slug: 'this-firewall-meant-every-firewall-address' },
  { id: 'L22', title: "Big ISO upload failed; copied it with scp instead", slug: 'big-iso-upload-failed-copied-it-with-scp-instead' },
  { id: 'L23', title: "Windows 11 on Proxmox no disks until VirtIO drivers", slug: 'windows-11-on-proxmox-no-disks-until-virtio-drivers' },
  { id: 'L24', title: "Gateway routed out the wrong interface (longest prefix match)", slug: 'gateway-routed-out-the-wrong-interface-longest-prefix-match' },
  { id: 'L25', title: "Lab VMs got SERVFAIL recursive DNS vs forwarding", slug: 'lab-vms-got-servfail-recursive-dns-vs-forwarding' },
  { id: 'L26', title: "Win11 got a 169.254 address DHCP server was off", slug: 'win11-got-a-169-254-address-dhcp-server-was-off' },
  { id: 'L27', title: "Win11 eval VM kept shutting down licence expired", slug: 'win11-eval-vm-kept-shutting-down-licence-expired' },
  { id: 'L28', title: "Squid whitelist alone does not block anything", slug: 'squid-whitelist-alone-does-not-block-anything' },
  { id: 'L29', title: "VMs could skip the proxy default allow-any LAN rule", slug: 'vms-could-skip-the-proxy-default-allow-any-lan-rule' },
  { id: 'L30', title: "Red couldnt reach Blue across the range missing LAN rule", slug: 'red-couldnt-reach-blue-across-the-range-missing-lan-rule' },
  { id: 'L31', title: "Two containers one SQLite file umask cannot fix 0644", slug: 'two-containers-one-sqlite-file-umask-cannot-fix-0644' },
  { id: 'L32', title: "A test that passes for the wrong reason is worse than no test", slug: 'a-test-that-passes-for-the-wrong-reason-is-worse-than-no-test' },
  { id: 'L33', title: "A pass rule added for logging also authorises", slug: 'a-pass-rule-added-for-logging-also-authorises' },
  { id: 'L34', title: "A container keeps the env it was born with", slug: 'a-container-keeps-the-env-it-was-born-with' },
  { id: 'L35', title: "The agent gave itself a shell on its first run", slug: 'the-agent-gave-itself-a-shell-on-its-first-run' },
  { id: 'L36', title: "A tool is not a control until something calls it", slug: 'a-tool-is-not-a-control-until-something-calls-it' },
  { id: 'L37', title: "The template was five files behind the VM that passed", slug: 'the-template-was-five-files-behind-the-vm-that-passed' },
  { id: 'L38', title: "WinError 2 said the file was missing - the missing file was ssh", slug: 'winerror-2-said-the-file-was-missing-the-missing-file-was-ssh' },
];

export const lessons: Entry[] = lessonTitles.map((l) => ({ ...l, collection: 'lesson' as const }));

/** Documentation: the standing reference pages, not narratives. */
export const documentation: Entry[] = [
  { slug: 'as-built', title: 'Homelab as-built', collection: 'documentation' },
  { slug: 'decisions', title: 'Decisions log', collection: 'documentation' },
  { slug: 'how-we-document', title: 'How I document', collection: 'documentation' },
  { slug: 'runbooks', title: 'Runbooks', collection: 'documentation' },
];

/** Materials: the physical side - printed parts, mounts, panels. */
export const materials: Entry[] = [
  { slug: 'rack-front-panels', title: 'Rack front panels', collection: 'material' },
  { slug: 'fan-medallions', title: 'Fan medallions', collection: 'material' },
  { slug: 'print-settings', title: 'Print settings that actually worked', collection: 'material' },
];

/** Writing: shorter pieces that are not tied to one build. */
export const posts: Entry[] = [];

export const collections: Record<Collection, { label: string; href: string; entries: Entry[]; blurb: string }> = {
  'case-study': { label: 'Case Studies', href: '/blog/case-studies', entries: caseStudies, blurb: PLACEHOLDER },
  lesson: { label: 'Lessons', href: '/blog/lessons', entries: lessons, blurb: PLACEHOLDER },
  documentation: { label: 'Documentation', href: '/blog/documentation', entries: documentation, blurb: PLACEHOLDER },
  material: { label: 'Materials', href: '/blog/materials', entries: materials, blurb: PLACEHOLDER },
  post: { label: 'Writing', href: '/blog/posts', entries: posts, blurb: PLACEHOLDER },
};

const base: Record<Collection, string> = {
  'case-study': '/blog/case-studies',
  lesson: '/blog/lessons',
  documentation: '/blog/documentation',
  material: '/blog/materials',
  post: '/blog/posts',
};

export const entryUrl = (e: Entry) => e.href ?? `${base[e.collection]}/${e.slug}`;

/** The scaffold every case study is written into. */
export const sections = ['The problem', 'How AI helped', 'What I decided', 'How I verified it'];

/** The scaffold every lesson is written into (matches the vault note shape). */
export const lessonSections = ['Think of it like', 'The problem', 'What I saw', 'Root cause', 'What we did', 'Lesson'];

/*
  Kept for the interactive side (scripts/builds, idrac, projects, proxmox, rack),
  which links into the Library from the fake browser chrome by slug.
*/
export const caseUrl = (slug: string) => {
  const c = caseStudies.find((x) => x.slug === slug);
  return c ? entryUrl(c) : `/blog/case-studies/${slug}`;
};

/** The link shown in the address bar of the interactive windows. */
export const caseLink = (href: string, label = 'Read the full case study') =>
  `<a class="ir-case" href="${href}" target="_blank" rel="noopener">${label}</a>`;
