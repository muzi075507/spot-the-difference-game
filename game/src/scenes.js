// Scene definitions for Double Take. Every picture is drawn live on canvas
// from a list of objects; the right-hand picture is the same list with a few
// objects mutated (recoloured, removed, moved, resized or duplicated).
// A seeded RNG keeps each level reproducible and lets restarts reshuffle.

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const PANEL_W = 540;
export const PANEL_H = 520;

// Each theme: sky gradient, ground colour, and the kinds of props that
// populate it. `band` is the y-range (0..1 of panel height) a prop may sit in.
export const THEMES = [
  {
    name: 'Sunny Garden', sky: ['#8ec9ee', '#dff3ff'], ground: '#7dbb5a', groundY: 0.72,
    props: [
      { kind: 'sun', band: [0.04, 0.2], count: 1 },
      { kind: 'cloud', band: [0.05, 0.3], count: 4 },
      { kind: 'tree', band: [0.42, 0.68], count: 4 },
      { kind: 'house', band: [0.5, 0.66], count: 1 },
      { kind: 'flower', band: [0.74, 0.95], count: 14 },
      { kind: 'butterfly', band: [0.3, 0.62], count: 4 },
      { kind: 'bird', band: [0.12, 0.4], count: 4 },
      { kind: 'mushroom', band: [0.78, 0.94], count: 4 },
    ],
  },
  {
    name: 'Harbour at Dusk', sky: ['#f7b267', '#f4845f'], ground: '#2e6f8e', groundY: 0.62,
    props: [
      { kind: 'sun', band: [0.3, 0.52], count: 1 },
      { kind: 'cloud', band: [0.05, 0.3], count: 4 },
      { kind: 'boat', band: [0.64, 0.84], count: 4 },
      { kind: 'lighthouse', band: [0.34, 0.58], count: 1 },
      { kind: 'bird', band: [0.1, 0.4], count: 6 },
      { kind: 'wave', band: [0.66, 0.96], count: 10 },
      { kind: 'star', band: [0.04, 0.25], count: 6 },
    ],
  },
  {
    name: 'Midnight City', sky: ['#141b3d', '#2c3a6e'], ground: '#232946', groundY: 0.82,
    props: [
      { kind: 'moon', band: [0.05, 0.22], count: 1 },
      { kind: 'star', band: [0.04, 0.45], count: 16 },
      { kind: 'building', band: [0.45, 0.78], count: 6 },
      { kind: 'lamp', band: [0.68, 0.8], count: 4 },
      { kind: 'car', band: [0.84, 0.92], count: 3 },
      { kind: 'cloud', band: [0.08, 0.3], count: 3 },
    ],
  },
  {
    name: 'Deep Forest', sky: ['#bfe3c0', '#eaf7e2'], ground: '#4c7a45', groundY: 0.7,
    props: [
      { kind: 'pine', band: [0.3, 0.66], count: 8 },
      { kind: 'tree', band: [0.4, 0.66], count: 4 },
      { kind: 'mushroom', band: [0.74, 0.94], count: 7 },
      { kind: 'flower', band: [0.76, 0.96], count: 10 },
      { kind: 'butterfly', band: [0.35, 0.65], count: 5 },
      { kind: 'bird', band: [0.1, 0.35], count: 4 },
      { kind: 'sun', band: [0.04, 0.16], count: 1 },
    ],
  },
  {
    name: 'Outer Space', sky: ['#0b0620', '#241447'], ground: '#3d2c63', groundY: 0.86,
    props: [
      { kind: 'planet', band: [0.08, 0.35], count: 3 },
      { kind: 'star', band: [0.04, 0.8], count: 22 },
      { kind: 'rocket', band: [0.35, 0.7], count: 1 },
      { kind: 'moon', band: [0.06, 0.2], count: 1 },
      { kind: 'crater', band: [0.87, 0.96], count: 5 },
      { kind: 'comet', band: [0.1, 0.5], count: 3 },
    ],
  },
  {
    name: 'Winter Village', sky: ['#a8c8ec', '#eef6ff'], ground: '#f4f8ff', groundY: 0.7,
    props: [
      { kind: 'moon', band: [0.05, 0.18], count: 1 },
      { kind: 'house', band: [0.48, 0.66], count: 3 },
      { kind: 'pine', band: [0.38, 0.66], count: 6 },
      { kind: 'snowman', band: [0.7, 0.84], count: 2 },
      { kind: 'lamp', band: [0.66, 0.8], count: 3 },
      { kind: 'flake', band: [0.05, 0.9], count: 18 },
      { kind: 'star', band: [0.04, 0.3], count: 8 },
    ],
  },
];

const PALETTES = {
  flower: ['#e75480', '#f6c453', '#9b5de5', '#ef476f', '#ffffff'],
  butterfly: ['#f15bb5', '#00bbf9', '#fee440', '#9b5de5'],
  boat: ['#c0392b', '#2471a3', '#229954', '#b7950b'],
  building: ['#3a4668', '#4a3a5e', '#2e4a5e', '#5e3a4a'],
  car: ['#d64545', '#3f7fbf', '#e0a32e', '#4caf7d'],
  planet: ['#e07a5f', '#81b29a', '#f2cc8f', '#7d6bb5'],
  house: ['#e8d8b0', '#d9a05b', '#b7c9a8', '#e0b4a4'],
  mushroom: ['#c0392b', '#8e44ad', '#d35400'],
  tree: ['#3e8e4f', '#57a75a', '#2f7a45'],
  pine: ['#1f5c3d', '#276b47', '#17452e'],
};

const SIZES = {
  sun: 46, moon: 34, cloud: 44, tree: 62, pine: 70, house: 84, flower: 20,
  butterfly: 22, bird: 24, mushroom: 26, boat: 64, lighthouse: 92, wave: 40,
  star: 14, building: 78, lamp: 52, car: 62, planet: 52, rocket: 84,
  crater: 34, comet: 40, snowman: 58, flake: 12,
};

// Build the object list for one level. Objects carry a stable id so the
// mutated copy can be diffed against the original for click detection.
export function buildScene(theme, seed) {
  const rng = makeRng(seed);
  const objects = [];
  let id = 0;
  for (const prop of theme.props) {
    for (let i = 0; i < prop.count; i++) {
      const palette = PALETTES[prop.kind];
      objects.push({
        id: id++,
        kind: prop.kind,
        x: 36 + rng() * (PANEL_W - 72),
        y: (prop.band[0] + rng() * (prop.band[1] - prop.band[0])) * PANEL_H,
        size: SIZES[prop.kind] * (0.8 + rng() * 0.45),
        color: palette ? palette[Math.floor(rng() * palette.length)] : null,
        flip: rng() < 0.5 ? -1 : 1,
        phase: rng() * Math.PI * 2,
      });
    }
  }
  return objects;
}

// Choose `count` differences and return { mutated, diffs } where each diff
// records where to click (panel-relative) and what changed, for hints.
export function makeDifferences(objects, count, seed) {
  const rng = makeRng(seed * 7919 + 13);
  const mutated = objects.map((o) => ({ ...o }));
  const candidates = mutated.filter((o) => o.kind !== 'flake');
  // Shuffle candidates, prefer a spread of kinds.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const diffs = [];
  const usedKinds = new Map();
  for (const obj of candidates) {
    if (diffs.length >= count) break;
    if ((usedKinds.get(obj.kind) || 0) >= 2) continue;
    // Keep differences apart so click targets never overlap.
    if (diffs.some((d) => Math.hypot(d.x - obj.x, d.y - obj.y) < 78)) continue;
    usedKinds.set(obj.kind, (usedKinds.get(obj.kind) || 0) + 1);
    const roll = rng();
    let what;
    if (roll < 0.34 && PALETTES[obj.kind]) {
      const palette = PALETTES[obj.kind].filter((c) => c !== obj.color);
      obj.color = palette[Math.floor(rng() * palette.length)];
      what = `the ${obj.kind} changed colour`;
    } else if (roll < 0.58) {
      obj.hidden = true;
      what = `a ${obj.kind} vanished`;
    } else if (roll < 0.78) {
      obj.x = Math.min(PANEL_W - 30, Math.max(30, obj.x + (rng() < 0.5 ? -1 : 1) * (46 + rng() * 30)));
      obj.y = Math.min(PANEL_H - 24, Math.max(24, obj.y + (rng() - 0.5) * 44));
      what = `the ${obj.kind} moved`;
    } else {
      obj.size *= rng() < 0.5 ? 0.55 : 1.6;
      what = `the ${obj.kind} changed size`;
    }
    diffs.push({ id: obj.id, x: obj.x, y: obj.y, origX: objects[obj.id].x, origY: objects[obj.id].y, what, found: false });
  }
  return { mutated, diffs };
}
