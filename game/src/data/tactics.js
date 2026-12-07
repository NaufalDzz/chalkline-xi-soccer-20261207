// Live 6v6 formation shapes (keys 1 / 2 / 3) and 18 matchday tactical plans.
// Coordinates are normalized to pitch space: x in [0..1] (left-to-right attack), y in [0..1].

export const FORMATIONS = [
  {
    id: 'high-press',
    key: '1',
    code: '2-2-1',
    label: 'HIGH PRESS 2-2-1',
    tagline: 'Trap high · Fast turnovers · Heavy line burn',
    pressRate: 1.24,
    staminaDrain: 1.28,
    curveBonus: 1.08,
    lineHeight: 0.62,
    anchors: [
      { role: 'GK', x: 0.06, y: 0.50 },
      { role: 'DEF', x: 0.30, y: 0.32 },
      { role: 'MID', x: 0.34, y: 0.68 },
      { role: 'WING', x: 0.63, y: 0.24 },
      { role: 'PLAY', x: 0.65, y: 0.74 },
      { role: 'FWD', x: 0.80, y: 0.50 },
    ],
  },
  {
    id: 'diamond',
    key: '2',
    code: '1-3-1',
    label: 'DIAMOND 1-3-1',
    tagline: 'Max chalk triangles · Peak curl charge · Balanced line',
    pressRate: 1.00,
    staminaDrain: 1.00,
    curveBonus: 1.22,
    lineHeight: 0.52,
    anchors: [
      { role: 'GK', x: 0.06, y: 0.50 },
      { role: 'DEF', x: 0.26, y: 0.50 },
      { role: 'MID', x: 0.49, y: 0.22 },
      { role: 'WING', x: 0.49, y: 0.78 },
      { role: 'PLAY', x: 0.64, y: 0.50 },
      { role: 'FWD', x: 0.80, y: 0.46 },
    ],
  },
  {
    id: 'counter',
    key: '3',
    code: '3-1-1',
    label: 'COUNTER 3-1-1',
    tagline: 'Protect backline · Recover stamina · Direct break',
    pressRate: 0.78,
    staminaDrain: 0.72,
    curveBonus: 0.96,
    lineHeight: 0.38,
    anchors: [
      { role: 'GK', x: 0.06, y: 0.50 },
      { role: 'DEF', x: 0.24, y: 0.26 },
      { role: 'MID', x: 0.22, y: 0.50 },
      { role: 'WING', x: 0.26, y: 0.74 },
      { role: 'PLAY', x: 0.54, y: 0.52 },
      { role: 'FWD', x: 0.76, y: 0.48 },
    ],
  },
];

// 18 Matchday Tactical Plans = 6 Attacking Patterns x 3 Formation Shapes
export const ATTACK_PATTERNS = [
  { id: 'third-man', name: 'Third-Man Wall', passBonus: 0.14, curlBonus: 0.12, staminaCost: 0.06 },
  { id: 'half-space', name: 'Half-Space Pocket', passBonus: 0.10, curlBonus: 0.18, staminaCost: 0.08 },
  { id: 'far-post', name: 'Far-Post Whip', passBonus: 0.06, curlBonus: 0.22, staminaCost: 0.07 },
  { id: 'press-trap', name: 'Touchline Press Trap', passBonus: 0.08, curlBonus: 0.08, staminaCost: 0.14 },
  { id: 'false-pivot', name: 'False-Nine Pivot', passBonus: 0.18, curlBonus: 0.14, staminaCost: 0.05 },
  { id: 'direct-switch', name: 'Diagonal Switch', passBonus: 0.12, curlBonus: 0.10, staminaCost: 0.04 },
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
);

export function getFormation(indexOrId) {
  if (typeof indexOrId === 'number') {
    return FORMATIONS[((indexOrId % FORMATIONS.length) + FORMATIONS.length) % FORMATIONS.length];
  }
  return FORMATIONS.find((f) => f.id === indexOrId) || FORMATIONS[1];
}

export function getMirroredAnchor(anchor, teamSide) {
  if (teamSide === 0) return { x: anchor.x, y: anchor.y };
  return { x: 1 - anchor.x, y: 1 - anchor.y };
}
