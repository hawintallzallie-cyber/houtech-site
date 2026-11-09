/*
  Home lab exploded view, laid out from the user's six rack photos (2026-11-08).
  Units: mm. x = right, y = up, z = toward the intake (the rack's front); x/z 0 is the middle of the rack.

  Measured: width 457, R740/R720 size, printed parts (real CAD), router shelf to the next shelf 7.0 in,
    router shelf to top shelf 25.7 in.
  ESTIMATED from photos: rack depth 762 (30 in), bottom shelf + router shelf height above the floor,
    switch depth, OMEN body size.

  lift (per shelf)  how far that shelf rises when exploded
  up / pop          extra movement for one part when exploded: up, and [x, z]
  name              parts with a name get a callout; the rest are just geometry
  face              procedurally drawn front panel (no photos, so no serials or labels)
*/
export type RackPart = {
  id: string;
  name?: string;
  role?: string;
  size?: [number, number, number];
  model?: string;
  rotY?: number;
  pos: [number, number, number];
  color?: number;
  shelf: number;
  up?: number;
  pop?: [number, number];
  face?: 'dell' | 'switch';
  side?: 'l' | 'r';
};

export const rack = {
  title: 'HouTech home lab',
  url: 'https://houtech.com/lab',
  width: 457,
  depth: 762,
  post: 25.4,
  height: 1500,
  shelves: [
    { y: 150, lift: 0 },
    { y: 530, lift: 0 },
    { y: 708, lift: 260 },
    { y: 1183, lift: 410 },
  ],
};

const ROUTER = rack.shelves[1].y, SERVER = rack.shelves[2].y, TOP = rack.shelves[3].y;
const QUARTER = Math.PI / 2;

export const parts: RackPart[] = [
  // top shelf
  { id: 'r720', name: 'R720', role: 'Dell PowerEdge: Proxmox node', size: [434, 87, 715], pos: [0, TOP + 43.5, 15], color: 0xa9adb3, face: 'dell', shelf: 3, side: 'r' },

  // server shelf: the switch sits on top of the R740, ports facing the left side
  { id: 'switch', name: 'core-sw1', role: 'Allied Telesis AT-9924T, 4 VLANs', size: [405, 44, 440], pos: [0, SERVER + 87 + 22, 131], color: 0xc4c6c2, face: 'switch', shelf: 2, up: 130, side: 'l' },
  { id: 'lidfan', size: [120, 25, 120], pos: [0, SERVER + 87 + 44 + 20, 131], color: 0x1b1c20, shelf: 2, up: 215 },
  { id: 'warden', name: 'warden', role: 'Dell R740: Proxmox, media server', size: [434, 87, 715], pos: [0, SERVER + 43.5, 20], color: 0xa9adb3, face: 'dell', shelf: 2, side: 'r' },
  { id: 'r740skin', model: '/models/r740-skin.glb', rotY: -QUARTER, pos: [-221, SERVER + 44, 20], shelf: 2, pop: [-210, 0] },

  // router shelf: OMEN toward the rear, router and NUC toward the front
  { id: 'omen', name: 'HP OMEN', role: 'Desktop behind the printed cover', size: [300, 150, 420], pos: [-70, ROUTER + 75, -141], color: 0x1c1e22, shelf: 1, side: 'l' },
  { id: 'omencover', model: '/models/omen-cover.glb', rotY: -QUARTER, pos: [-226, ROUTER + 82.5, -141], shelf: 1, pop: [-230, 0] },
  { id: 'case', size: [206, 44, 254], pos: [-80, ROUTER + 22, 190], color: 0xd2d3cf, shelf: 1 },
  { id: 'mount', model: '/models/router.glb', rotY: QUARTER, pos: [-80, ROUTER + 84, 190], shelf: 1, up: 70 },
  { id: 'board', name: 'pve', role: 'Router board: OPNsense firewall', size: [170, 6, 170], pos: [-85.5, ROUTER + 58, 222], color: 0x2d6a4f, shelf: 1, up: 130, side: 'r' },
  { id: 'heatsink', size: [55, 22, 55], pos: [-85.5, ROUTER + 72, 222], color: 0xb9bcc2, shelf: 1, up: 130 },
  { id: 'nuc', name: 'pve-nuc', role: 'NUC: DNS and shepherd', size: [102, 102, 6], pos: [-104.5, ROUTER + 99, 121], color: 0x2d6a4f, shelf: 1, up: 95, pop: [0, -130], side: 'l' },

  // hangs off the front of the rack
  { id: 'intake', name: 'Fan intake', role: '3x 120 mm, printed panel', model: '/models/intake.glb', pos: [0, ROUTER + 89, 396], shelf: 1, pop: [0, 170], side: 'r' },
];
