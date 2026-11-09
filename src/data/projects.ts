/*
  "Previous Projects" folder in the Recruiter directory tree; each title becomes a clickable file.
  Facts come from each project's own docs in OneDrive\Desktop\PastProjects. why / learned are the user's to write.
  Left out on purpose: default passwords and IPs (Network Appliance README), Meridian client files and
  handbooks, personal resale inventory, buyer licences, and exam question text.
*/
export type ProjectId = 'exam' | 'appliance' | 'meridian' | 'resale';
export type Photo = { src: string; alt: string };

type Base = { id: ProjectId; title: string; why: string; learned: string; photos: Photo[] };
const WHY = '[placeholder: why you built it, in your words]';
const LEARNED = '[placeholder: what you learned, in your words]';

export const exam = {
  id: 'exam', title: 'HouTech Exam Engine', why: WHY, learned: LEARNED, photos: [],
  stats: [['12', 'Exams'], ['5,800+', 'Questions'], ['5', 'Modes']],
  modes: [
    ['Exam', 'Timed simulation with configurable length, domain weighting and scoring on a 100-900 scale.'],
    ['Practice', 'Untimed study with instant feedback, hints and detailed explanations.'],
    ['Adaptive', 'Tracks accuracy per topic across sessions, serves 4x more questions on weak areas, and recalibrates every 5 questions.'],
    ['Hard Mode', '30 trick questions with no hints.'],
    ['Ratio Drill', 'Port and protocol flashcards with progressive difficulty.'],
  ],
  tools: [
    ['Delivery', 'One offline HTML file per exam. No server or login.'],
    ['Tools', 'Scratch pad, calculator, subnet table'],
    ['Accessibility', '6 color schemes, font and zoom controls, keyboard shortcuts'],
    ['Tracking', 'Domain-level history, weak-area insights, missed-question drills'],
    ['Question types', 'Multiple choice, multi-select, scenario'],
  ],
} satisfies Base & Record<string, unknown>;

export const appliance = {
  id: 'appliance', title: 'HouTech Network Appliance', why: WHY, learned: LEARNED, photos: [],
  // detail = what shows in the side popup when a step is hovered
  steps: [
    { text: 'Install Debian 13, fully unattended', detail: 'preseed.cfg answers the Debian installer and ventoy.json handles the USB boot, then setup.sh takes over.' },
    { text: 'Power resilience', detail: 'Auto-login, disable sleep, GRUB timeout=0, systemd watchdog, journald to RAM, fsck auto-repair.' },
    { text: 'Static IP', detail: 'Auto-detects the router gateway via 4 methods and assigns [subnet].77 as the static IP.' },
    { text: 'Security: UFW firewall, Fail2Ban, SSH hardening', detail: 'UFW firewall (ports 53, 80, 8080, 3389 open), Fail2Ban (15 attempts = 1 hour ban), SSH hardening.' },
    { text: 'Install Docker', detail: 'Installs Docker Engine and enables it on boot.' },
    { text: 'Install XRDP for remote desktop', detail: 'Installs remote desktop and enables it on port 3389.' },
    { text: 'Deploy Pi-hole in Docker with the HouTech theme', detail: 'Deploys in Docker, sets the password, injects the HouTech theme, logo and JS, and patches the login page.' },
    { text: 'Watchdog', detail: 'A systemd service checks Pi-hole every 60 seconds and restarts it if it is down.' },
  ],
  repo: [
    ['/houtech/', ''],
    ['├── setup.sh', 'Main provisioning script'],
    ['├── preseed.cfg', 'Debian unattended installer config', 'Debian 13 (Trixie) unattended installer configuration. Answers every installer prompt automatically so the OS installs with zero interaction. Full-disk wipe with atomic partitioning, XFCE minimal desktop, and core packages (curl, wget, git, sudo, ufw, xrdp, openssh-server, ca-certificates). late_command downloads setup.sh from GitHub and creates a houtech-firstboot systemd service that runs it on first boot.'],
    ['├── ventoy.json', 'Ventoy USB boot config', 'Points Ventoy at HouTech_Setup.iso and passes all required kernel boot parameters inline, so the installer never prompts for language, hostname, domain, or user credentials. Key boot args: auto=true, priority=critical, preseed/url= (loads preseed directly from GitHub), locale, keyboard, hostname, domain, DEBIAN_FRONTEND=noninteractive.'],
    ['└── custom-theme/', ''],
    ['    ├── houtech.css', 'Pi-hole UI theme stylesheet'],
    ['    ├── houtech.js', 'Pi-hole UI rebranding script'],
    ['    ├── transparent-logo.png', 'HouTech H logo (login page)'],
    ['    └── patch_login.sh', 'Login page patch script'],
  ],
  provides: [
    ['Network-wide ad blocking', 'via Pi-hole DNS filtering'],
    ['Whole-home coverage', 'blocks ads on every device, no per-device setup'],
    ['DNS privacy', 'upstream queries routed through Cloudflare and Google'],
    ['Remote management', 'via RDP and the Pi-hole web UI'],
    ['Hardened security', 'UFW firewall, Fail2Ban intrusion protection, SSH hardening'],
    ['Power resilience', 'auto-boots after outages, auto-restarts services if they crash'],
    ['HouTech branded UI', 'Pi-hole admin rebranded with custom logo, colors, and links'],
  ],
  boxes: [
    { title: 'Why I built it', text: 'I built HouTech as a small device to sell to families: blocking adult and graphic content for parents of young children, scams and trackers for elders, and trackers and ads for younger couples. The blocking alone is nothing special. What sets it apart is the automation: a repository and scripts that build each device and apply its hardening and security automatically.' },
    { title: 'How it works', text: 'A technician plugs a Ventoy USB into any mini PC, boots from it, and walks away. The system installs Debian 13, configures the full HouTech network stack automatically, and is ready to deploy to a customer\'s home network within 15–25 minutes. Zero manual steps required.' },
    { title: 'What went wrong', text: '[placeholder: problems you hit, in your words]' },
    { title: 'What I learned', text: LEARNED },
    { title: 'What I would do differently', text: '[placeholder: what you would change, in your words]' },
  ],
  note: 'Plug in the USB, power on, walk away. 15 to 25 minutes, no keyboard or mouse.',
} satisfies Base & Record<string, unknown>;

export const meridian = {
  id: 'meridian', title: 'Meridian Marketing OS', why: WHY, learned: LEARNED, photos: [],
  question: 'What is actually preventing this business from being understood, trusted, chosen, retained, or referred right now?',
  stats: [['18', 'Volumes'], ['468', 'Chapters'], ['468', 'Frameworks']],
  rules: [
    'Nothing is drafted ahead of its research sweep.',
    'No metric, case study, or source is invented.',
    'Verified fact, inference, recommendation and open question stay separated.',
    'One concept, one canonical note.',
    'Structural changes go through the change and decision logs.',
  ],
} satisfies Base & Record<string, unknown>;

export const resale = {
  id: 'resale', title: 'Resale OS', why: WHY, learned: LEARNED, photos: [],
  before: ['resale-orchestrator', 'product-identifier', 'comps-researcher', 'valuation-analyst', 'risk-reviewer'],
  gate: 'Stops here. A human approves every commitment.',
  after: ['negotiation-drafter', 'listing-writer', 'outcome-analyst'],
  stats: [['8', 'Agents'], ['15', 'Skills']],
  never: ['Scrape marketplaces', 'Imitate human behavior to evade controls', 'Send bulk messages', 'Make purchases', 'Publish listings'],
} satisfies Base & Record<string, unknown>;

export const projects = [exam, appliance, meridian, resale];
