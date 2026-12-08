// ACTIVE PRESS TRAP & LINE STAMINA — 2-player press traps force turnovers while
// draining line stamina and opening exploit gaps when defenders drop below 35%.

import { getFormation } from '../data/tactics.js';

export function stepPressAndStamina(match, input, dt) {
  const form = getFormation(match.homeFormationIndex);
  const pressing = Boolean(input.press && match.ball.lastTouchTeam === 1);
  match.activePress = pressing;
  let hSum = 0, hCnt = 0, aSum = 0, aCnt = 0, near = 0, tiredDef = 0;

  for (const p of match.players) {
    if (p.role === 'GK') { p.stamina = Math.min(100, p.stamina + dt * 5.0); p.isPressing = false; continue; }
    const fast = Math.hypot(p.vx, p.vy) > 6.5;
    if (p.team === 0) {
      p.isPressing = pressing && (p.id === match.controlledId || p.id === match.secondPresserId);
      if (p.isPressing && Math.hypot(p.x - match.ball.x, p.y - match.ball.y) < 14) near++;
      const d = p.isPressing ? -11.6 * form.staminaDrain : fast ? -2.3 * form.staminaDrain : 4.7 / Math.max(0.75, form.staminaDrain);
      p.stamina = Math.max(12, Math.min(100, p.stamina + d * dt));
      hSum += p.stamina; hCnt++;
    } else {
      p.isPressing = p.aiPressing || false;
      p.stamina = Math.max(14, Math.min(100, p.stamina + (p.isPressing ? -8.8 : fast ? -2.1 : 4.1) * dt));
      if (p.stamina < 35 && (p.role === 'DEF' || p.role === 'MID')) tiredDef++;
      aSum += p.stamina; aCnt++;
    }
  }
  match.lineStamina = hCnt > 0 ? hSum / hCnt : 100;
  match.awayLineStamina = aCnt > 0 ? aSum / aCnt : 100;
  match.lineExposed = match.lineStamina < 42;
  match.awayGapOpen = tiredDef > 0 || match.awayLineStamina < 44;
  match.pressTrapActive = pressing && near >= 2;
  match.pressHeat = pressing ? Math.min(100, match.pressHeat + dt * (match.pressTrapActive ? 36 : 26)) : Math.max(0, match.pressHeat - dt * 22);
}

export function getStaminaPaceFactor(s) {
  return s >= 60 ? 1.0 : s >= 30 ? 0.84 + ((s - 30) / 30) * 0.16 : 0.66 + ((s - 12) / 18) * 0.18;
}

export function findSecondPresser(match) {
  const b = match.ball;
  let best = null, bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== 0 || p.role === 'GK' || p.id === match.controlledId) continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bestD) { bestD = d; best = p; }
  }
  return best ? best.id : null;
}
