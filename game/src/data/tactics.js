// CHALKLINE XI V3 — 8 live playable 11v11 formations (keys 1-8) and 24 named tactical plays.

const ROLES = ['GK','DEF','DEF','DEF','DEF','MID','MID','PLAY','WING','WING','FWD'];
const toA = (c) => c.map(([x, y], i) => ({ role: ROLES[i], x, y }));

export const FORMATIONS = [
  { id: 'high-press', key: '1', code: '4-3-3', label: 'HIGH PRESS', pressRate: 1.26, staminaDrain: 1.26, curveBonus: 1.12, lineHeight: 0.63, anchors: toA([[0.05,0.50],[0.27,0.14],[0.23,0.37],[0.23,0.63],[0.27,0.86],[0.48,0.28],[0.44,0.50],[0.52,0.72],[0.76,0.16],[0.76,0.84],[0.83,0.50]]) },
  { id: 'diamond', key: '2', code: '4-4-2', label: 'DIAMOND', pressRate: 1.05, staminaDrain: 1.00, curveBonus: 1.26, lineHeight: 0.55, anchors: toA([[0.05,0.50],[0.25,0.15],[0.21,0.38],[0.21,0.62],[0.25,0.85],[0.42,0.50],[0.54,0.26],[0.66,0.52],[0.56,0.76],[0.78,0.36],[0.80,0.64]]) },
  { id: 'counter', key: '3', code: '4-2-3-1', label: 'COUNTER', pressRate: 0.84, staminaDrain: 0.74, curveBonus: 1.04, lineHeight: 0.42, anchors: toA([[0.05,0.50],[0.22,0.16],[0.19,0.39],[0.19,0.61],[0.22,0.84],[0.38,0.37],[0.38,0.63],[0.60,0.50],[0.62,0.18],[0.62,0.82],[0.80,0.50]]) },
  { id: 'wing-overload', key: '4', code: '3-5-2', label: 'OVERLOAD', pressRate: 1.14, staminaDrain: 1.14, curveBonus: 1.20, lineHeight: 0.58, anchors: toA([[0.05,0.50],[0.22,0.27],[0.20,0.50],[0.22,0.73],[0.48,0.12],[0.45,0.36],[0.45,0.64],[0.62,0.50],[0.52,0.88],[0.78,0.34],[0.81,0.62]]) },
  { id: 'low-block', key: '5', code: '4-1-4-1', label: 'LOW BLOCK', pressRate: 0.76, staminaDrain: 0.68, curveBonus: 1.02, lineHeight: 0.36, anchors: toA([[0.05,0.50],[0.19,0.16],[0.17,0.38],[0.17,0.62],[0.19,0.84],[0.31,0.50],[0.46,0.35],[0.46,0.65],[0.50,0.14],[0.50,0.86],[0.74,0.50]]) },
  { id: 'total-press', key: '6', code: '3-4-3', label: 'TOTAL PRESS', pressRate: 1.34, staminaDrain: 1.36, curveBonus: 1.22, lineHeight: 0.68, anchors: toA([[0.05,0.50],[0.28,0.26],[0.25,0.50],[0.28,0.74],[0.52,0.14],[0.49,0.38],[0.49,0.62],[0.54,0.86],[0.77,0.20],[0.77,0.80],[0.85,0.50]]) },
  { id: 'christmas-tree', key: '7', code: '4-3-2-1', label: 'NARROW TREE', pressRate: 1.02, staminaDrain: 0.94, curveBonus: 1.28, lineHeight: 0.52, anchors: toA([[0.05,0.50],[0.24,0.15],[0.20,0.38],[0.20,0.62],[0.24,0.85],[0.44,0.28],[0.42,0.50],[0.44,0.72],[0.64,0.34],[0.64,0.66],[0.82,0.50]]) },
  { id: 'fortress', key: '8', code: '5-3-2', label: 'FORTRESS', pressRate: 0.80, staminaDrain: 0.72, curveBonus: 1.06, lineHeight: 0.38, anchors: toA([[0.05,0.50],[0.22,0.12],[0.18,0.31],[0.17,0.50],[0.18,0.69],[0.22,0.88],[0.44,0.32],[0.42,0.50],[0.44,0.68],[0.74,0.36],[0.76,0.64]]) },
];

export const ATTACK_PATTERNS = [
  { id: 'third-man', name: 'Third-Man Wall', passBonus: 0.14, curlBonus: 0.14, staminaCost: 0.06 },
  { id: 'half-space', name: 'Half-Space Pocket', passBonus: 0.11, curlBonus: 0.20, staminaCost: 0.08 },
  { id: 'far-post', name: 'Far-Post Whip', passBonus: 0.07, curlBonus: 0.24, staminaCost: 0.07 },
];

export const TACTICAL_PLANS = FORMATIONS.flatMap((f) => ATTACK_PATTERNS.map((p) => ({
  id: `${f.id}:${p.id}`, formationId: f.id, patternId: p.id, title: `${f.code} ${p.name}`,
  passBonus: p.passBonus, curlBonus: f.curveBonus - 1 + p.curlBonus, staminaCost: p.staminaCost,
})));

export function getFormation(i) {
  if (typeof i === 'number') return FORMATIONS[((i % FORMATIONS.length) + FORMATIONS.length) % FORMATIONS.length];
  return FORMATIONS.find((f) => f.id === i) || FORMATIONS[1];
}

export function getMirroredAnchor(a, team) {
  return team === 0 ? { x: a.x, y: a.y } : { x: 1 - a.x, y: 1 - a.y };
}
