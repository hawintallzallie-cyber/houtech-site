/*
  Landing page content. DRAFT: every visible word here is for the user to approve or rewrite.
  Hostnames only, no IP or MAC addresses (scrub list).

  Line fields:
    t      'in' = typed command, 'out' = output (appears instantly, like a real shell)
    s      the text
    p      (in only) prompt for this and every later line, e.g. after ssh the prompt changes
    c      style hint (Claude window): 'say' = Claude text, 'tool' = tool call, 'result' = ⎿ result
    title  window title changes to this when the line appears (shells set the title on login)
*/
export type Line = { t: 'in' | 'out'; s: string; p?: string; c?: 'say' | 'tool' | 'result'; title?: string };

export interface ConsoleSpec {
  kind: 'cmd' | 'ps' | 'ubuntu' | 'claude';
  title: string;
  prompt: string;
  area: string;
  /** what the shell prints the moment it opens, before any command */
  banner?: string[];
  lines: Line[];
}

/* TODO(verify): kernel string on pve. User: run `uname -a` on pve and paste it here. */
const PVE_KERNEL = 'Linux pve 6.17.2-1-pve #1 SMP PREEMPT_DYNAMIC x86_64';

export const consoles: ConsoleSpec[] = [
  {
    // Ubuntu desktop terminal, SSHing into the Proxmox host (Proxmox VE 9 = Debian 13, so the login banner is Debian's)
    kind: 'ubuntu', title: 'houtech@ubuntu: ~', prompt: 'houtech@ubuntu:~$ ', area: 'a',
    lines: [
      { t: 'in', s: 'ssh root@pve' },
      { t: 'out', s: PVE_KERNEL, title: 'root@pve: ~' },
      { t: 'out', s: '' },
      { t: 'out', s: 'The programs included with the Debian GNU/Linux system are free software;' },
      { t: 'out', s: 'the exact distribution terms for each program are described in the' },
      { t: 'out', s: 'individual files in /usr/share/doc/*/copyright.' },
      { t: 'out', s: '' },
      { t: 'out', s: 'Debian GNU/Linux comes with ABSOLUTELY NO WARRANTY, to the extent' },
      { t: 'out', s: 'permitted by applicable law.' },
      { t: 'out', s: 'Last login: Sat Nov  7 21:14:03 2026 from admin-pc.home.arpa' },
      { t: 'in', s: 'pvecm status | grep -E "Nodes|Quorate"', p: 'root@pve:~# ' },
      { t: 'out', s: 'Nodes:            3' },
      { t: 'out', s: 'Quorate:          Yes' },
      { t: 'in', s: 'pvecm nodes' },
      { t: 'out', s: '' },
      { t: 'out', s: 'Membership information' },
      { t: 'out', s: '----------------------' },
      { t: 'out', s: '    Nodeid      Votes Name' },
      { t: 'out', s: '         1          1 pve (local)' },
      { t: 'out', s: '         2          1 pve-nuc' },
      { t: 'out', s: '         3          1 warden' },
    ],
  },
  {
    // Windows Terminal, "Windows PowerShell" profile (5.1)
    kind: 'ps', title: 'Windows PowerShell', prompt: 'PS C:\\Users\\houtech> ', area: 'b',
    banner: [
      'Windows PowerShell',
      'Copyright (C) Microsoft Corporation. All rights reserved.',
      '',
      'Install the latest PowerShell for new features and improvements! https://aka.ms/PSWindows',
      '',
    ],
    lines: [
      { t: 'in', s: 'Test-NetConnection dns.home.arpa -Port 53 -InformationLevel Quiet' },
      { t: 'out', s: 'True' },
      { t: 'in', s: "Get-Content .\\core-sw1.cfg | Select-String '^create vlan|frame=tagged'" },
      { t: 'out', s: '' },
      { t: 'out', s: 'create vlan="TRUSTED" vid=20' },
      { t: 'out', s: 'create vlan="LAB" vid=30' },
      { t: 'out', s: 'create vlan="IOT" vid=40' },
      { t: 'out', s: 'create vlan="GUEST" vid=50' },
      { t: 'out', s: 'add vlan="20" port=21 frame=tagged' },
      { t: 'out', s: 'add vlan="30" port=21 frame=tagged' },
      { t: 'out', s: 'add vlan="40" port=21 frame=tagged' },
      { t: 'out', s: 'add vlan="50" port=21 frame=tagged' },
      { t: 'out', s: '' },
    ],
  },
  {
    // Windows Terminal, "Command Prompt" profile. Banner matches the user's own Windows 11 build.
    kind: 'cmd', title: 'Command Prompt', prompt: 'C:\\Users\\houtech>', area: 'c',
    banner: [
      'Microsoft Windows [Version 10.0.26200.9711]',
      '(c) Microsoft Corporation. All rights reserved.',
      '',
    ],
    lines: [
      { t: 'in', s: 'ping -n 2 dns.home.arpa' },
      { t: 'out', s: '' },
      { t: 'out', s: 'Pinging dns.home.arpa with 32 bytes of data:' },
      { t: 'out', s: 'Request timed out.' },
      { t: 'out', s: 'Request timed out.' },
      { t: 'out', s: '' },
      { t: 'in', s: 'nslookup houtech.com dns.home.arpa' },
      { t: 'out', s: 'Server:  dns.home.arpa' },
      { t: 'out', s: '' },
      { t: 'out', s: 'Non-authoritative answer:' },
      { t: 'out', s: 'Name:    houtech.com' },
      { t: 'out', s: '' },
    ],
  },
  {
    // Claude Code running in Windows Terminal (it sets the tab title to "✳ Claude Code")
    kind: 'claude', title: '✳ Claude Code', prompt: '❯ ', area: 'd',
    lines: [
      { t: 'in', s: 'why did the control plate print fail twice?' },
      { t: 'out', c: 'tool', s: '● Search(pattern: "filament_settings_id", path: "Production")' },
      { t: 'out', c: 'result', s: '  ⎿  Found 2 files' },
      { t: 'out', s: '' },
      { t: 'out', c: 'say', s: '● Both failed files were sliced with the PLA+ profile' },
      { t: 'out', c: 'say', s: '  (220 °C), but the spool loaded is ABS (260–280 °C).' },
      { t: 'out', c: 'say', s: '  Root cause: wrong filament profile, not bed adhesion.' },
      { t: 'out', s: '' },
      { t: 'in', s: 'make ABS the default so this never happens again' },
      { t: 'out', c: 'tool', s: '● Update(tools/slice.py)' },
      { t: 'out', c: 'result', s: '  ⎿  FILAMENT = "High Speed ABS @5M Pro"' },
      { t: 'out', s: '' },
      { t: 'out', c: 'say', s: '● Default is now High Speed ABS @5M Pro. Re-sliced all' },
      { t: 'out', c: 'say', s: '  4 plates and diffed them against the side panels that' },
      { t: 'out', c: 'say', s: '  printed perfectly: only the ears and top layers differ.' },
    ],
  },
];

/* Claude Code header (compact form, as Claude Code shows it on launch). */
export const claudeHeader = {
  version: 'v2.1.217', // matches `claude --version` on the user's PC, 2026-11-08
  model: 'Opus 5.5',
  cwd: 'C:\\Users\\houtech\\PRINTER',
};

/* Saved sessions = visitor types. slug -> page /session/<slug>. host shows in "Host Name" on Load. */
export const sessions = [
  { slug: 'recruiter', name: 'Recruiter', host: 'recruiter@houtech.com' },
  { slug: 'hiring-manager', name: 'Hiring Manager', host: 'manager@houtech.com' },
  { slug: 'student', name: 'Student', host: 'student@houtech.com' },
  { slug: 'homelabber', name: 'Fellow Homelabber', host: 'homelab@houtech.com' },
  { slug: 'guest', name: 'Guest', host: 'guest@houtech.com' },
];
