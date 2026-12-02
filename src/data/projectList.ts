/*
  The Projects index behind the second launcher tile.

  "Project" here means a thing that was built and shipped - software, or a
  piece of the lab you can click through. That is a different claim from a
  case study, which is a written account of a decision. Several of these also
  have a case-study write-up; where that is the only page so far, the link
  goes there rather than inventing an empty one.

  Titles and facts are real. Every `summary` is the user's to write - see
  library.ts PLACEHOLDER.
*/

export type Project = {
  slug: string;
  title: string;
  /** Where the tile goes. A real route, never a stub. */
  href: string;
  /** One line under the title, in the user's words. Undefined renders as placeholder. */
  summary?: string;
  /** Two or three facts that are true without any writing. Navigation, not decoration. */
  facts?: string[];
  /** True when the destination is an interactive page rather than a write-up. */
  interactive?: boolean;
};

export const projects: Project[] = [
  {
    slug: 'dns',
    title: 'DNS with home.arpa',
    href: '/projects/dns',
    facts: ['Technitium', 'RFC 8375'],
    interactive: true,
  },
  {
    slug: 'exam-engine',
    title: 'HouTech Exam Engine',
    href: '/blog/case-studies/exam-engine',
    facts: ['12 exams', '5,800+ questions', '5 modes'],
  },
  {
    slug: 'network-appliance',
    title: 'HouTech Network Appliance',
    href: '/blog/case-studies/network-appliance',
    facts: ['Unattended Debian', 'Pi-hole in Docker'],
  },
  {
    slug: 'meridian-marketing-os',
    title: 'Meridian Marketing OS',
    href: '/blog/case-studies/meridian-marketing-os',
  },
  {
    slug: 'resale-os',
    title: 'Resale OS',
    href: '/blog/case-studies/resale-os',
  },
];
