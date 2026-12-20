export const PAPER_TOKENS = {
  fps: 60,
  width: 1920,
  height: 1080,
  groundHeight: 230,
  safeTop: 112,
  safeBottom: 825,
  fontFamily:
    '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif',
  monoFamily:
    '"SF Mono", "JetBrains Mono", Menlo, Monaco, Consolas, monospace',

  // Subtle chapter sky tones extracted from reference_videos Paper Collage family
  skyTones: [
    '#EFEAE0', // warm cream
    '#DFE6E9', // cool paper blue-gray
    '#E5EBE2', // soft sage paper
    '#EFE4DA', // warm peach-sand
    '#E6E3EC', // soft lavender-gray
    '#ECE8DC', // classic parchment
  ],

  ground: {
    fill: '#B0845A',
    roadDash: '#EDE7DB',
    shadow: 'rgba(65, 44, 24, 0.18)',
  },

  ink: {
    primary: '#1E232A',
    secondary: '#525A65',
    muted: '#868E99',
    onColor: '#FFFFFF',
  },

  cards: {
    paper: {bg: '#F6F2E8', fg: '#1E232A', sub: '#565E69'},
    mustard: {bg: '#E3B146', fg: '#1E232A', sub: '#3C3216'},
    coral: {bg: '#DD7348', fg: '#FFFFFF', sub: '#FCE8DF'},
    sky: {bg: '#6CA5D4', fg: '#FFFFFF', sub: '#E5F2FC'},
    teal: {bg: '#3B9B8C', fg: '#FFFFFF', sub: '#DCF5F0'},
    ochre: {bg: '#C99E44', fg: '#FFFFFF', sub: '#FBF3DE'},
    charcoal: {bg: '#23262B', fg: '#F7F5F0', sub: '#C4C9D0'},
  },

  tape: 'rgba(222, 206, 150, 0.72)',
  accent: {
    green: '#4E9A67',
    red: '#C84B31',
    folderBody: '#C99654',
    folderTab: '#B27E3E',
    arc: '#9F805E',
  },
} as const;

export type CardVariant = keyof typeof PAPER_TOKENS.cards;

/** Deterministic organic hand-torn rectangle polygon CSS clip-path */
export function tornPolygon(seed = 1, roughness = 0.75): string {
  const rand = (n: number) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const pts: string[] = [];
  const topSteps = 14;
  const sideSteps = 6;

  // Top edge (0% -> 100%, y around 0..1.4%)
  for (let i = 0; i <= topSteps; i++) {
    const x = (i / topSteps) * 100;
    const y = rand(i + 1) * 1.4 * roughness;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Right edge
  for (let i = 1; i <= sideSteps; i++) {
    const y = (i / sideSteps) * 100;
    const x = 100 - rand(i + 30) * 1.1 * roughness;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Bottom edge (100% -> 0%)
  for (let i = topSteps - 1; i >= 0; i--) {
    const x = (i / topSteps) * 100;
    const y = 100 - rand(i + 60) * 1.6 * roughness;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  // Left edge
  for (let i = sideSteps - 1; i >= 1; i--) {
    const y = (i / sideSteps) * 100;
    const x = rand(i + 90) * 1.1 * roughness;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(', ')})`;
}
