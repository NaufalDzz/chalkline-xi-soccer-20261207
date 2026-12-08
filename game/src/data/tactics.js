// Live 11v11 formation shapes (keys 1 / 2 / 3 / 4) and 18 matchday tactical plays.

function toAnchors(coords) {
  const roles = ['GK', 'DEF', 'DEF', 'DEF', 'DEF', 'MID', 'MID', 'PLAY', 'WING', 'WING', 'FWD'];
  return coords.map(([x, y], i) => ({ role: roles[i], x, y }));
}

export const FORMATIONS = [
  {
    id: 'high-press', key: '1', code: '4-3-3', label: 'HIGH PRESS 4-3-3',
    pressRate: 1.24, staminaDrain: 1.26, curveBonus: 1.10, lineHeight: 0.62,
    anchors: toAnchors([[0.05, 0.50], [0.27, 0.14], [0.23, 0.37], [0.23, 0.63], [0.27, 0.86], [0.48, 0.28], [0.44, 0.50], [0.52, 0.72], [0.76, 0.16], [0.76, 0.84], [0.83, 0.50]]),
  },
  {
    id: 'diamond', key: '2', code: '4-4-2', label: 'DIAMOND 4-4-2',
    pressRate: 1.04, staminaDrain: 1.00, curveBonus: 1.24, lineHeight: 0.54,
    anchors: toAnchors([[0.05, 0.50], [0.25, 0.15], [0.21, 0.38], [0.21, 0.62], [0.25, 0.85], [0.42, 0.50], [0.54, 0.26], [0.66, 0.52], [0.56, 0.76], [0.78, 0.36], [0.80, 0.64]]),
  },
  {
    id: 'counter', key: '3', code: '4-2-3-1', label: 'COUNTER 4-2-3-1',
    pressRate: 0.82, staminaDrain: 0.74, curveBonus: 1.02, lineHeight: 0.42,
    anchors: toAnchors([[0.05, 0.50], [0.22, 0.16], [0.19, 0.39], [0.19, 0.61], [0.22, 0.84], [0.38, 0.37], [0.38, 0.63], [0.60, 0.50], [0.62, 0.18], [0.62, 0.82], [0.80, 0.50]]),
  },
  {
    id: 'wing-overload', key: '4', code: '3-5-2', label: 'OVERLOAD 3-5-2',
    pressRate: 1.12, staminaDrain: 1.14, curveBonus: 1.18, lineHeight: 0.58,
    anchors: toAnchors([[0.05, 0.50], [0.22, 0.27], [0.20, 0.50], [0.22, 0.73], [0.48, 0.12], [0.45, 0.36], [0.45, 0.64], [0.62, 0.50], [0.52, 0.88], [0.78, 0.34], [0.81, 0.62]]),
  },
];

export const ATTACK_PATTERNS = [
  { id: 'third-man', name: 'Third-Man Wall', passBonus: 0.14, curlBonus: 0.12, staminaCost: 0.06 },
  { id: 'half-space', name: 'Half-Space Pocket', passBonus: 0.10, curlBonus: 0.18, staminaCost: 0.08 },
  { id: 'far-post', name: 'Far-Post Whip', passBonus: 0.06, curlBonus: 0.22, staminaCost: 0.07 },
  { id: 'press-trap', name: 'Touchline Press Trap', passBonus: 0.08, curlBonus: 0.08, staminaCost: 0.14 },
  { id: 'false-pivot', name: 'False-Nine Pivot', passBonus: 0.18, curlBonus: 0.14, staminaCost: 0.05 },
];

export const TACTICAL_PLANS = FORMATIONS.flatMap((form) =>
  ATTACK_PATTERNS.map((pat) => ({
    id: `${form.id}:${pat.id}`,
    formationId: form.id,
    patternId: pat.id,
    title: `${form.code} ${pat.name}`,
    passBonus: pat.passBonus,
    curlBonus: form.curveBonus - 1 + pat.curlBonus,
    staminaCost: pat.staminaCost,
  })),
).slice(0, 18);

export function getFormation(indexOrId) {
  if (typeof indexOrId === 'number') {
    return FORMATIONS[((indexOrId % FORMATIONS.length) + FORMATIONS.length) % FORMATIONS.length];
  }
  return FORMATIONS.find((f) => f.id === indexOrId) || FORMATIONS[1];
}

export function getMirroredAnchor(anchor, teamSide) {
  return teamSide === 0 ? { x: anchor.x, y: anchor.y } : { x: 1 - anchor.x, y: 1 - anchor.y };
}
