/*
  Proxmox-style windows for the cluster nodes. Layout copies the user's own Proxmox screenshots.
  Facts from Homelab As-Built / Decisions Log. No IPs or MACs. [placeholder] text is the user's to write.
  Page keys: 'pve' = node summary, 'pve/hardware', 'pve/100' = a guest.
*/
const STORY = '[placeholder: in your words]';

export type Guest = { id: number; kind: 'VM' | 'CT'; name: string; rows: [string, string][]; story: string; diagram?: 'dns'; note?: string };
export type Task = { date: string; text: string; ok?: boolean };
export type Node = { name: string; role: string; summary: [string, string][]; hardware: [string, string][]; story: string; guests: Guest[]; tasks: Task[] };

export const cluster = { name: 'HouTech', version: '9.2' };

export const nodes: Record<string, Node> = {
  pve: {
    name: 'pve', role: 'Firewall node', story: STORY,
    summary: [['Role', 'Runs the network firewall'], ['Cluster', 'HouTech, joined 3-node quorum (2 of 3 votes)'], ['High availability', 'Off on purpose, never on for the firewall']],
    hardware: [['Board', 'Advantech AIMB-215D, out of its case on a printed mount'], ['CPU', 'Intel Celeron J1900, 4 cores'], ['Memory', '8 GB'], ['Storage', '2x 32 GB SSD'], ['Network', '2 NICs, bridged'], ['Note', 'No VT-d or AES-NI, so the firewall VM uses the kvm64 CPU type and bridged NICs']],
    guests: [
      { id: 100, kind: 'VM', name: 'OPNsense', story: STORY, rows: [['Role', 'Firewall and router for the lab'], ['Version', 'OPNsense 26.7'], ['Starts at boot', 'Yes'], ['Networks', 'LAN plus VLANs 20, 30, 40, 50 on a VLAN-aware bridge'], ['Recovery', 'Snapshot working-baseline, encrypted config backup']] },
    ],
    tasks: [
      { date: 'Nov 07', text: 'VLAN rule sets finished on OPNsense, IOT VLAN tested' },
      { date: 'Nov 03', text: 'Cluster HouTech created' },
      { date: 'Oct 26', text: 'VM 100 snapshot: working-baseline' },
      { date: 'Oct 21', text: 'Firewall live' },
    ],
  },
  'pve-nuc': {
    name: 'pve-nuc', role: 'Services node', story: STORY,
    summary: [['Role', 'Third cluster vote and light services'], ['Cluster', 'HouTech, joined 3-node quorum (2 of 3 votes)']],
    hardware: [['Board', 'Intel NUC7i3BNB, bare board on the printed mount'], ['CPU', 'Intel Core i3-7100U'], ['Memory', '4 GB DDR4'], ['Storage', '256 GB M.2']],
    guests: [
      { id: 110, kind: 'CT', name: 'Technitium', diagram: 'dns', note: "This process really took my really surface-level understanding of DNS and exploded it. It's extremely fascinating how this whole service works and how it does all of this in the background in like half a second. And I think I saw a video somewhere of the creator of DNS explaining how his system works, how he designed it, and he said something really interesting, and it was like, if you can reach the top, then you can reach the bottom. It was so simple, but it made so much sense.", story: 'I built an authoritative and recursive DNS server for every device on my network. It validates DNSSEC on outside lookups and answers for home.arpa, a domain officially reserved for home networks.', rows: [['Role', 'DNS server for the whole lab'], ['Software', 'Technitium DNS Server v15, on Debian 13'], ['Serves', 'home.arpa zone, reverse zone, blocklists'], ['Memory', '1536 MiB plus 512 MiB swap']] },
      { id: 140, kind: 'VM', name: 'shepherd', story: STORY, rows: [['Role', 'Remote access and monitoring'], ['Software', 'Tailscale subnet router, Uptime Kuma'], ['Monitors', '13'], ['Why a VM', 'So it can live-migrate during NUC maintenance']] },
    ],
    tasks: [
      { date: 'Nov 05', text: 'VM 140 shepherd live: Tailscale and Uptime Kuma' },
      { date: 'Nov 03', text: 'CT 110 ran out of memory on block lists, raised 728 to 1536 MiB', ok: false },
      { date: 'Nov 03', text: 'Technitium serving the whole LAN through DHCP' },
      { date: 'Nov 02', text: 'Proxmox VE 9.2 installed' },
    ],
  },
  warden: {
    name: 'warden', role: 'Media node', story: STORY,
    summary: [['Role', 'Main server and media'], ['Cluster', 'HouTech, joined 3-node quorum (2 of 3 votes)']],
    hardware: [['Server', 'Dell PowerEdge R740'], ['CPU', '2x Intel Xeon Gold 6240Y (36 cores, 72 threads)'], ['Memory', '128 GB DDR4 ECC'], ['Boot', 'BOSS-S1, 2x 480 GB M.2 mirror']],
    guests: [
      { id: 130, kind: 'CT', name: 'MediaServer', story: STORY, rows: [['Role', 'The container stack shown in iDRAC'], ['OS', 'Debian 13'], ['Backup', 'Scheduled nightly at 21:00']] },
    ],
    tasks: [
      { date: 'Nov 03', text: 'Joined cluster HouTech' },
      { date: 'Oct 31', text: 'Proxmox VE installed on the BOSS-S1 mirror' },
    ],
  },
};

// tree entry -> page it opens
export const nodeLinks: Record<string, string> = {
  'pve Firewall Node': 'pve',
  'Advantech AIMB-215D, Proxmox installed.md': 'pve/hardware',
  'VM 100 OPNsense firewall.md': 'pve/100',
  'pve-nuc Services Node': 'pve-nuc',
  'Intel NUC7i3BNB, Proxmox installed.md': 'pve-nuc/hardware',
  'CT 110 Technitium DNS.md': 'pve-nuc/110',
  'VM 140 shepherd, Tailscale + Uptime Kuma.md': 'pve-nuc/140',
};
