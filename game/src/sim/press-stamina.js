// ACTIVE PRESS & LINE STAMINA — The risk side of CHALKLINE XI's core tension.
// Pressing forces high turnovers, but over-pressing drains per-player stamina rings
// and Team Line Stamina, exposing red-chalk counter gaps behind your backline.

import { getFormation } from '../data/tactics.js';

export function stepPressAndStamina(match, input, dt) {
  const form = getFormation(match.homeFormationIndex);
  const pressing = Boolean(input.press && match.ball.lastTouchTeam === 1);
  match.activePress = pressing;

  let homeOutfieldSum = 0;
  let homeOutfieldCount = 0;
  let awayOutfieldSum = 0;
  let awayOutfieldCount = 0;

  for (const p of match.players) {
    if (p.role === 'GK') {
      p.stamina = Math.min(100, p.stamina + dt * 5.0);
      p.isPressing = false;
      continue;
    }

    const speed = Math.hypot(p.vx, p.vy);
    const isMovingFast = speed > 6.5;

    if (p.team === 0) {
      const isSecondPresser = pressing && p.id === match.secondPresserId;
      p.isPressing = pressing && (p.id === match.controlledId || isSecondPresser);

      let delta = 0;
      if (p.isPressing) {
        delta = -11.8 * form.staminaDrain;
      } else if (isMovingFast) {
        delta = -2.4 * form.staminaDrain;
      } else {
        delta = 4.6 / Math.max(0.75, form.staminaDrain);
      }

      p.stamina = Math.max(12, Math.min(100, p.stamina + delta * dt));
      homeOutfieldSum += p.stamina;
      homeOutfieldCount += 1;
    } else {
      p.isPressing = p.aiPressing || false;
      const delta = p.isPressing ? -8.5 : isMovingFast ? -2.0 : 4.2;
      p.stamina = Math.max(18, Math.min(100, p.stamina + delta * dt));
      awayOutfieldSum += p.stamina;
      awayOutfieldCount += 1;
    }
  }

  match.lineStamina = homeOutfieldCount > 0 ? homeOutfieldSum / homeOutfieldCount : 100;
  match.awayLineStamina = awayOutfieldCount > 0 ? awayOutfieldSum / awayOutfieldCount : 100;

  // Exposed counter gap triggers when home Line Stamina drops below 42%
  match.lineExposed = match.lineStamina < 42;
  match.pressHeat = pressing
    ? Math.min(100, match.pressHeat + dt * 28)
    : Math.max(0, match.pressHeat - dt * 22);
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
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best ? best.id : null;
}
