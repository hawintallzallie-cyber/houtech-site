/*
  Hardware build windows + the Contact folder, opened from the Recruiter tree.
  [placeholder] text is for the user to write. Add photos as { src: '/img/builds/x.jpg', alt: '...' }
  (scrub MACs, IPs, serials first). An empty list shows nothing.
*/
export type BuildId = 'intake' | 'router' | 'cooling';
export type Photo = { src: string; alt: string };

export const buildLinks: Record<string, BuildId> = {
  'CS01 Rack Intake Panel': 'intake',
  'CS02 Router and NUC Mount': 'router',
  'CS07 Smart Cooling': 'cooling',
};

export const builds: Record<BuildId, { title: string; model?: string; why: string; process: string; photos: Photo[] }> = {
  intake: {
    title: 'Rack Intake Panel',
    model: '/models/intake.glb',
    why: '[placeholder: why you made it, in your words]',
    process: '[placeholder: the process, in your words]',
    photos: [],
  },
  router: {
    title: 'Router and NUC Mount',
    model: '/models/router.glb',
    why: '[placeholder: why you made it, in your words]',
    process: '[placeholder: the process, in your words]',
    photos: [],
  },
  cooling: {
    title: 'Smart Cooling',
    why: '[placeholder: why you made it, in your words]',
    process: '[placeholder: the process, in your words]',
    photos: [],
  },
};

/* Contact folder. Leave a value '' until the user supplies it. Nothing here is filled from account data. */
export const card = {
  name: '[placeholder: your name]',
  role: '[placeholder: your title]',
  site: 'houtech.com',
};

export const channels: { name: string; value: string; href?: string }[] = [
  { name: 'Email', value: '' },
  { name: 'Phone', value: '' },
  { name: 'LinkedIn', value: '' },
  { name: 'GitHub', value: '' },
  { name: 'Credly', value: '' },
  { name: 'MakerWorld', value: '' },
];
