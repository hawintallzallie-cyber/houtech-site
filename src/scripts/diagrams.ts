/*
  Small explainer diagrams shown inside the iDRAC info popups.
  Each piece of the file comes from whichever peer has it: the colours show where it came from.
  Motion is CSS only (idrac.css) and switches off for reduced motion.
*/
const A = '#2f6fd0', B = '#8a5cd6', C = '#149a7a', UP = '#d9822b';
const FROM = [A, B, C, A, B, C, A, B];

function pieces(x: number, y: number, size: number, has: (i: number) => boolean, animate = false) {
  return FROM.map((color, i) => {
    const px = x + i * (size + 3);
    return `<rect x="${px}" y="${y}" width="${size}" height="${size}" fill="#e4e6ea"/>` +
      (has(i) ? `<rect x="${px}" y="${y}" width="${size}" height="${size}" fill="${color}"${animate ? ` class="bt-p" style="--i:${i}"` : ''}/>` : '');
  }).join('');
}

function node(x: number, y: number, title: string, sub = '', color = '#333') {
  return `<rect x="${x}" y="${y}" width="136" height="54" rx="4" fill="#fff" stroke="#c9ccd2"/>
    <text x="${x + 68}" y="${y + (sub ? 20 : 31)}" text-anchor="middle" font-size="13" font-weight="600" fill="${color}">${title}</text>
    ${sub ? `<text x="${x + 68}" y="${y + 38}" text-anchor="middle" font-size="11" fill="#666">${sub}</text>` : ''}`;
}

function peer(x: number, y: number, title: string, color: string) {
  return `${node(x, y, '', '', color)}
    <text x="${x + 68}" y="${y + 20}" text-anchor="middle" font-size="13" font-weight="600" fill="${color}">${title}</text>
    ${pieces(x + 18, y + 31, 9, (i) => FROM[i] === color)}`;
}

export const BITTORRENT = `
<svg class="bt" viewBox="0 0 560 290" role="img" aria-label="Diagram: qBittorrent finds peers through a tracker or DHT, downloads different pieces of a file from several peers at once, and uploads pieces to another peer.">
  <path d="M410 56 L356 128" stroke="#9aa0a8" stroke-dasharray="3 4" fill="none"/>
  <path class="bt-flow" d="M150 56 L212 128" stroke="${A}" fill="none"/>
  <path class="bt-flow" d="M150 145 H212" stroke="${B}" fill="none"/>
  <path class="bt-flow" d="M150 234 L212 162" stroke="${C}" fill="none"/>
  <path class="bt-flow" d="M352 162 L410 234" stroke="${UP}" fill="none"/>
  ${peer(14, 22, 'Peer A', A)}
  ${peer(14, 118, 'Peer B', B)}
  ${peer(14, 214, 'Peer C', C)}
  <rect x="212" y="110" width="140" height="72" rx="4" fill="#fff" stroke="#333"/>
  <text x="282" y="134" text-anchor="middle" font-size="14" font-weight="700" fill="#222">qBittorrent</text>
  ${pieces(224, 150, 10.5, () => true, true)}
  ${node(410, 22, 'Tracker / DHT', 'Who has this file?')}
  ${node(410, 214, 'Another peer', 'You upload too', UP)}
</svg>
<ol class="bt-steps">
  <li>Ask a tracker or the DHT which peers have the file.</li>
  <li>Download different pieces from many peers at once.</li>
  <li>Check every piece against its hash, so bad data is thrown out.</li>
  <li>Upload the pieces you have to other peers.</li>
</ol>`;

export const DIAGRAMS: Record<string, string> = { bittorrent: BITTORRENT };
