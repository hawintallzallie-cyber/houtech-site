/*
  "Takeover" sessions: on Open, a console window maximizes over everything and runs a script.
  Recruiter + Hiring Manager use Command Prompt (user's call, 2026-11-08).
  DRAFT: folder/file names are facts from the vault case studies (CS01-CS08); every [placeholder]
  is for the user to write. Keep names short: they are the "more information" a visitor scans.
*/
import { projects } from './projects';

export type Dir ={ name: string; files?: string[]; dirs?: Dir[] };

export const portfolio: Dir = {
  name: 'Portfolio',
  files: ['README.txt', 'SKILLS.txt'],
  dirs: [
    { name: 'Resume', files: ['[placeholder] HouTech-Resume.pdf'] },
    { name: 'Certifications', files: ['CompTIA Network+.url', '[placeholder] CCNA - status.txt'] },
    {
      name: 'Homelab',
      dirs: [
        {
          name: 'CS05 Firewall and Core Switch',
          files: ['OPNsense firewall, virtualised on Proxmox.md', 'AT-9924T core switch - VLANs 20 30 40 50.cfg', 'IOT VLAN test - DNS allowed, ping blocked.png'],
        },
        {
          name: 'CS06 Warden Media Server',
          files: ['Dell R740 racked, Proxmox installed.md', 'VPN-isolated container stack.md'],
        },
        {
          name: 'pve Firewall Node',
          files: ['Advantech AIMB-215D, Proxmox installed.md', 'VM 100 OPNsense firewall.md'],
        },
        {
          name: 'pve-nuc Services Node',
          files: ['Intel NUC7i3BNB, Proxmox installed.md', 'CT 110 Technitium DNS.md', 'VM 140 shepherd, Tailscale + Uptime Kuma.md'],
        },
        {
          name: 'CS08 Proxmox Cluster HouTech',
          files: ['3 nodes - pve, pve-nuc, warden.md', 'quorum 2 of 3.txt', 'runbook - pve alone after an outage.md'],
        },
      ],
    },
    {
      name: 'Hardware Builds',
      dirs: [
        { name: 'CS01 Rack Intake Panel', files: ['3x 120mm fans, 3D printed panel.md'] },
        { name: 'CS02 Router and NUC Mount', files: ['Advantech AIMB-215D out of its case.md'] },
        { name: 'CS07 Smart Cooling', files: ['R740 power tuning + software fan control.md'] },
      ],
    },
    { name: 'Previous Projects', files: projects.map((p) => p.title) },
    { name: 'Documentation' },
    { name: 'Materials' },
    { name: 'AI Workflow', files: ['how I use AI - it explains, I decide and verify.md'] },
    { name: 'Contact', files: ['Business Card.png', 'Email.url', 'Phone.vcf', 'LinkedIn.url', 'GitHub.url', 'Credly.url', 'MakerWorld.url'] },
  ],
};

/*
  Produce Windows `tree /f` output for a folder (box-drawing characters, files before subfolders,
  a "│" spacer line after each folder's files), matching the real command.
*/
export function treeLines(root: Dir, rootLabel: string): string[] {
  const out = ['Folder PATH listing for volume HouTech', 'Volume serial number is 4854-0001', rootLabel];
  const walk = (d: Dir, prefix: string) => {
    const subs = d.dirs ?? [];
    const files = d.files ?? [];
    files.forEach((f) => out.push(prefix + (subs.length ? '│   ' : '    ') + f));
    if (files.length) out.push((prefix + (subs.length ? '│' : '')).trimEnd() || '');
    subs.forEach((s, i) => {
      const last = i === subs.length - 1;
      out.push(prefix + (last ? '└───' : '├───') + s.name);
      walk(s, prefix + (last ? '    ' : '│   '));
    });
  };
  walk(root, '');
  return out;
}

const homelab = portfolio.dirs!.find((d) => d.name === 'Homelab')!;

export type Cmd = { cmd: string; out: string[] };
export const takeovers: Record<string, { console: 'cmd'; cwd: string; script: Cmd[] }> = {
  recruiter: {
    console: 'cmd',
    cwd: 'C:\\Users\\houtech',
    script: [
      { cmd: 'cd Portfolio', out: [] },
      {
        cmd: 'type README.txt',
        out: [
          '[placeholder: 2-3 lines, who you are and the job you want, in your words]',
          '[placeholder: e.g. where you are based / available from]',
        ],
      },
      { cmd: 'tree /f', out: treeLines(portfolio, 'C:.') },
    ],
  },
  'hiring-manager': {
    console: 'cmd',
    cwd: 'C:\\Users\\houtech',
    script: [
      { cmd: 'cd Portfolio', out: [] },
      {
        cmd: 'type SKILLS.txt',
        out: [
          '[placeholder: your skills list, in your words]',
          '[placeholder: e.g. networking / virtualisation / Linux / hardware]',
        ],
      },
      { cmd: 'tree /f Homelab', out: treeLines(homelab, 'C:\\USERS\\HOUTECH\\PORTFOLIO\\HOMELAB') },
    ],
  },
};
