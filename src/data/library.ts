/*
  The Blog portfolio side: five tabs, and one case study per project.
  Titles come from the vault case studies and PastProjects docs. Bodies are the user's to write.
  Publish sanitized copies only: no IPs, MACs, serials or private hostnames.
*/
export const tabs = [
  { href: '/blog', label: 'Case Studies' },
  { href: '/blog/home-lab', label: 'Home Lab' },
  { href: '/blog/documentation', label: 'Documentation' },
  { href: '/blog/materials', label: 'Materials' },
  { href: '/blog/posts', label: 'Blog' },
];

export type CaseStudy = { slug: string; title: string; href?: string };

export const caseStudies: CaseStudy[] = [
  { slug: 'dns', title: 'DNS with home.arpa', href: '/projects/dns' },
  { slug: 'proxmox-cluster', title: 'Proxmox cluster HouTech' },
  { slug: 'smart-cooling', title: 'Smart cooling: quieting a server rack in a living space' },
  { slug: 'warden', title: 'Warden: a VPN-isolated family media service on a Dell R740' },
  { slug: 'firewall-core-switch', title: 'Virtualised firewall and core switch rebuild' },
  { slug: 'router-nuc-mount', title: 'Router and NUC open mount' },
  { slug: 'rack-intake-panel', title: 'Rack intake panel' },
  { slug: 'exam-engine', title: 'HouTech Exam Engine' },
  { slug: 'network-appliance', title: 'HouTech Network Appliance' },
  { slug: 'meridian-marketing-os', title: 'Meridian Marketing OS' },
  { slug: 'resale-os', title: 'Resale OS' },
];

export const caseUrl = (slug: string) => {
  const c = caseStudies.find((x) => x.slug === slug);
  return c?.href ?? `/blog/case-studies/${slug}`;
};

/** The link shown in the address bar of the interactive windows. */
export const caseLink = (href: string, label = 'Read the full case study') =>
  `<a class="ir-case" href="${href}" target="_blank" rel="noopener">${label}</a>`;

export const sections = ['The problem', 'How AI helped', 'What I decided', 'How I verified it'];
