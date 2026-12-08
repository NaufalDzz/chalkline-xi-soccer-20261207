// ACTIVE PRESS & LINE STAMINA — Pressing forces high turnovers while draining line stamina.

import { getFormation } from '../data/tactics.js';

export function stepPressAndStamina(match, input, dt) {
  const form = getFormation(match.homeFormationIndex);
  const pressing = Boolean(input.press && match.ball.lastTouchTeam === 1);
  match.activePress = pressing;

  let homeSum = 0;
  let homeCnt = 0;
  let awaySum = 0;
  let awayCnt = 0;

  for (const p of match.players) {
    if (p.role === 'GK') {
      p.stamina = Math.min(100, p.stamina + dt * 5.0);
      p.isPressing = false;
      continue;
    }
    const fast = Math.hypot(p.vx, p.vy) > 6.5;
    if (p.team === 0) {
      p.isPressing = pressing && (p.id === match.controlledId || p.id === match.secondPresserId);
      const delta = p.isPressing ? -11.8 * form.staminaDrain : fast ? -2.4 * form.staminaDrain : 4.6 / Math.max(0.75, form.staminaDrain);
      p.stamina = Math.max(12, Math.min(100, p.stamina + delta * dt));
      homeSum += p.stamina;
      homeCnt += 1;
    } else {
      p.isPressing = p.aiPressing || false;
      p.stamina = Math.max(18, Math.min(100, p.stamina + (p.isPressing ? -8.5 : fast ? -2.0 : 4.2) * dt));
      awaySum += p.stamina;
      awayCnt += 1;
    }
  }

  match.lineStamina = homeCnt > 0 ? homeSum / homeCnt : 100;
  match.awayLineStamina = awayCnt > 0 ? awaySum / awayCnt : 100;
  match.lineExposed = match.lineStamina < 42;
  match.pressHeat = pressing ? Math.min(100, match.pressHeat + dt * 28) : Math.max(0, match.pressHeat - dt * 22);
}

export function getStaminaPaceFactor(stamina) {
  if (stamina >= 60) return 1.0;
  if (stamina >= 30) return 0.84 + ((stamina - 30) / 30) * 0.16;
  return 0.68 + ((stamina - 12) / 18) * 0.16;
}

export function findSecondPresser(match) {
  const ball = match.ball;
  let best = null;
  let bestDist = Infinity;
  for (const p of match.players) {
    if (p.team !== 0 || p.role === 'GK' || p.id === match.controlledId) continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  return best ? best.id : null;
}
