/*
  iDRAC-style window for the CS06 "Warden" entries in the Recruiter / Hiring Manager tree.
  Layout copies the user's own iDRAC9 screenshots (Portfolio Media/01 Network build/2026-10-31_idrac9-*).
  SCRUBBED on purpose: service tag, IPs, MACs (never publish). No Dell logo (trademark).
  Facts from the vault (Homelab As-Built, Decisions Log, Network Build, logs). DRAFT wording: user approves.
*/
export type IdracPage = 'dashboard' | 'system' | 'stack';

// tree entry (exact text in takeover.ts) -> page it opens
export const idracLinks: Record<string, IdracPage> = {
  'CS06 Warden Media Server': 'dashboard',
  'Dell R740 racked, Proxmox installed.md': 'system',
  'VPN-isolated container stack.md': 'stack',
};

export const host = {
  name: 'idrac-warden',
  url: 'https://idrac-warden.home.arpa/restgui/start.html',
  model: 'PowerEdge R740',
  license: 'Express',
  user: 'root',
};

export const sysInfo: [string, string][] = [
  ['Power State', 'On'],
  ['Model', 'PowerEdge R740'],
  ['Host Name', 'warden'],
  ['Operating System', 'Proxmox VE (Debian 13)'],
  ['Operating System Version', '9.2'],
  ['Service Tag', '•••••••  (hidden)'],
  ['iDRAC Firmware Version', '7.00.00.181'],
  ['IP Address', 'hidden'],
  ['iDRAC MAC Address', 'hidden'],
  ['License', 'Express'],
];

// Recent Logs = the build story, newest first. sev: 'ok' | 'warn' | 'crit'
export const logs: { sev: 'ok' | 'warn' | 'crit'; text: string; date: string }[] = [
  { sev: 'ok', text: 'GTX 1050 Ti removed: iDRAC fan floor back from 24 % to 13 % (quieter rack).', date: 'Fri Nov 06 2026' },
  { sev: 'ok', text: 'warden joined Proxmox cluster "HouTech" (3 nodes, quorum 2 of 3).', date: 'Tue Nov 03 2026' },
  { sev: 'ok', text: 'Defence in depth: risky file types blocked at download (*.exe *.iso *.lnk *.scr ...), bad source dropped, minimum seeders raised to 5.', date: 'Mon Nov 02 2026' },
  { sev: 'crit', text: 'Security event: fake media release (an .iso hiding a Windows .exe) refused at import, inspected on the server, removed and blocklisted.', date: 'Mon Nov 02 2026' },
  { sev: 'ok', text: 'Power tuned: BIOS Performance Per Watt (OS), CPU governor powersave, custom minimum fan speed.', date: 'Sun Nov 01 2026' },
  { sev: 'ok', text: 'Storage configured: BOSS-S1 mirror for Proxmox, PERC single-drive volumes for media.', date: 'Sat Oct 31 2026' },
  { sev: 'warn', text: 'Foreign config on the 900 GB SAS drives cleared before reuse.', date: 'Sat Oct 31 2026' },
  { sev: 'ok', text: 'Server racked, drives installed, chassis closed.', date: 'Fri Oct 30 2026' },
  { sev: 'ok', text: 'R740 chosen as the main server (newer, DDR4, more efficient, iDRAC9).', date: 'Thu Oct 29 2026' },
];

export const hardware: [string, string][] = [
  ['Processors', '2x Intel Xeon Gold 6240Y (18 cores / 36 threads each)'],
  ['Memory', '128 GB DDR4 ECC'],
  ['Boot', 'BOSS-S1: 2x 480 GB M.2, mirrored (Proxmox lives here)'],
  ['Storage Controller', 'PERC H740P, 8 GB cache'],
  ['Data Drives', '2x 900 GB 10K SAS (media, deliberately not mirrored: re-downloadable)'],
];

export const proxmoxJobs: { name: string; status: string }[] = [
  { name: 'Install Proxmox VE on the BOSS-S1 mirror', status: 'Completed (100%)' },
  { name: 'Create local / local-lvm storage on the mirror', status: 'Completed (100%)' },
  { name: 'PERC single-drive volumes mounted into the media container as /data and /data2', status: 'Completed (100%)' },
  { name: 'Join cluster "HouTech"', status: 'Completed (100%)' },
  { name: '[placeholder: next step, in your words]', status: 'Scheduled' },
];

/* "What is this?" popups in the container table. `text` = the USER's own words (grammar fixes only).
   Keys are the exact word that becomes clickable. `logo` is optional: without one the name shows instead. */
const BIO = '[placeholder: your bio for this one]';
const ARR_STACK = 'Open-source media management applications that work together to completely automate the process of searching, downloading, and organizing digital media.';
export const infos: Record<string, { title: string; logo?: string; logoHeight?: number; url: string; urlLabel: string; text: string; diagram?: string; more?: { url: string; label: string }[]; extra?: { title: string; text: string } }> = {
  gluetun: {
    title: 'Gluetun',
    logo: '/img/gluetun-logo.png',
    // official repo (moved from qdm12; GitHub redirects). NOT gluetun.org: that is a third-party download site.
    url: 'https://github.com/qdm12/gluetun',
    urlLabel: 'github.com/qdm12/gluetun',
    text: 'Gluetun is an open-source VPN client that runs in its own container. My downloader shares Gluetun’s network, so its only way to the internet is through my ProtonVPN WireGuard tunnel. Gluetun’s firewall blocks everything else, so if the VPN drops, the downloader goes offline instead of leaking my real IP. That’s a built-in kill switch.',
  },
  qBittorrent: { title: 'qBittorrent', logo: '/img/qbittorrent-logo.png', url: 'https://www.qbittorrent.org', urlLabel: 'qbittorrent.org', diagram: 'bittorrent',
    text: 'Open-source peer-to-peer (P2P) file-sharing application used to download and distribute data over the BitTorrent protocol.' },
  'ARR Stack': { title: 'ARR Stack', url: 'https://prowlarr.com', urlLabel: 'prowlarr.com',
    more: [{ url: 'https://sonarr.tv', label: 'sonarr.tv' }, { url: 'https://radarr.video', label: 'radarr.video' }],
    text: ARR_STACK },
  Seerr: { title: 'Seerr', url: 'https://github.com/seerr-team/seerr', urlLabel: 'github.com/seerr-team/seerr', text: BIO },
  Jellyfin: { title: 'Jellyfin', logo: '/img/jellyfin-logo.png', url: 'https://jellyfin.org', urlLabel: 'jellyfin.org',
    text: 'An open-source media system. Provides the metadata and transcoding for my home media server. All on my server, not somebody’s corporate cloud server.',
    extra: { title: 'ARR Stack', text: ARR_STACK } },
  Recyclarr: { title: 'Recyclarr', logo: '/img/recyclarr-logo.png', url: 'https://github.com/recyclarr/recyclarr', urlLabel: 'github.com/recyclarr/recyclarr',
    more: [{ url: 'https://trash-guides.info', label: 'trash-guides.info' }],
    text: 'Open-source tool designed to automatically synchronize recommended config settings from TRaSH Guides directly into your Sonarr and Radarr instances.',
    extra: { title: 'TRaSH Guides', text: 'Community-maintained collection of optimal configuration settings for the Arr stack.' } },
  Unpackerr: { title: 'Unpackerr', logo: '/img/unpackerr-logo.png', logoHeight: 76, url: 'https://github.com/Unpackerr/unpackerr', urlLabel: 'github.com/Unpackerr/unpackerr',
    text: 'An automated daemon that monitors your download client queues or watch folders and extracts compressed archives.',
    extra: { title: 'Daemon', text: 'A computer program that runs continuously in the background.' } },
};

export const stack: { name: string; port: string; role: string }[] = [
  { name: 'gluetun', port: '8080', role: 'ProtonVPN WireGuard tunnel with a kill switch. Forwarded port auto-syncs to the downloader.' },
  { name: 'qBittorrent', port: 'via gluetun', role: 'Downloader. network_mode: service:gluetun, so no VPN = no network at all.' },
  { name: 'ARR Stack', port: '9696, 8989, 7878', role: 'Prowlarr finds releases, Sonarr handles TV, Radarr handles movies.' },
  { name: 'Seerr', port: '5055', role: 'Family request page, signed in with Jellyfin logins.' },
  { name: 'Jellyfin', port: '8096', role: 'The media server the family watches on.' },
  { name: 'Recyclarr', port: '—', role: 'Daily sync of quality profiles and custom formats.' },
  { name: 'Unpackerr', port: '—', role: 'Extracts archived releases.' },
];
