// 6v6 tactical movement AI, highlighted pass run-lanes, opponent build-up & shooting,
// and smart teammate switching.

import { PITCH } from './ball-flight.js';
import { getFormation, getMirroredAnchor } from '../data/tactics.js';
import { getStaminaPaceFactor } from './press-stamina.js';

export function findBestPassTarget(match, passer, aimDirX, aimDirY) {
  let best = null;
  let bestScore = -Infinity;

  for (const mate of match.players) {
    if (mate.team !== passer.team || mate.id === passer.id) continue;
    const dx = mate.x - passer.x;
    const dy = mate.y - passer.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4.5 || dist > 56) continue;

    const align = (dx * aimDirX + dy * aimDirY) / dist;
    const forwardBonus = passer.team === 0 ? dx * 0.015 : -dx * 0.015;
    const distPenalty = Math.abs(dist - 20) * 0.018;
    const score = align * 2.2 + forwardBonus - distPenalty;

    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

export function stepTeammateAndOpponentAI(match, dt, actions) {
  const ball = match.ball;
  const homeForm = getFormation(match.homeFormationIndex);
  const awayForm = getFormation(match.awayFormationIndex);
  const ballFracX = Math.max(0.08, Math.min(0.92, ball.x / PITCH.w));

  for (const p of match.players) {
    if (p.role === 'GK') continue;
    if (p.id === match.controlledId) continue;

    const form = p.team === 0 ? homeForm : awayForm;
    const base = form.anchors[p.slotIndex] || form.anchors[2];
    const anchor = getMirroredAnchor(base, p.team);

    // Shift team shape smoothly with ball progression
    const pushShift = (ballFracX - 0.5) * 0.24;
    let targetX = Math.max(7, Math.min(PITCH.w - 7, (anchor.x + pushShift) * PITCH.w));
    let targetY = Math.max(5, Math.min(PITCH.h - 5, anchor.y * PITCH.h));

    p.aiPressing = false;

    // Second-man press for home team when player holds Press
    if (p.team === 0 && match.activePress && p.id === match.secondPresserId) {
      targetX = ball.x - 1.2;
      targetY = ball.y;
    } else if (p.team === 0 && ball.passTargetId === p.id) {
      // Sprint onto incoming pass lead spot
      targetX = ball.x + ball.vx * 0.28;
      targetY = ball.y + ball.vy * 0.28;
    } else if (p.team === 1) {
      stepAwayDecision(match, p, dt, actions);
      if (ball.ownerId === p.id) {
        // Carry ball toward Vale goal with slight diagonal drift
        targetX = Math.max(15, p.x - 16);
        targetY = PITCH.h * 0.5 + (p.y < PITCH.h * 0.5 ? -8 : 8);
      } else if (isClosestTeamPlayer(match, p)) {
        targetX = ball.x;
        targetY = ball.y;
        p.aiPressing = true;
      }
    }

    // If home line is fatigued/exposed, home defenders lag slightly behind runs
    const fatigueDrag = p.team === 0 && match.lineExposed && p.role === 'DEF' ? 0.82 : 1.0;
    const maxSpeed = (8.8 + (p.pace - 75) * 0.14) * getStaminaPaceFactor(p.stamina) * fatigueDrag;
    const dx = targetX - p.x;
    const dy = targetY - p.y;
    const d = Math.hypot(dx, dy);

    if (d > 0.4) {
      const desiredSpeed = Math.min(maxSpeed, d * 3.2);
      p.vx += ((dx / d) * desiredSpeed - p.vx) * Math.min(1, dt * 7.5);
      p.vy += ((dy / d) * desiredSpeed - p.vy) * Math.min(1, dt * 7.5);
      p.facing = Math.atan2(p.vy, p.vx);
    } else {
      p.vx *= Math.exp(-8 * dt);
      p.vy *= Math.exp(-8 * dt);
    }

    p.x = Math.max(3, Math.min(PITCH.w - 3, p.x + p.vx * dt));
    p.y = Math.max(2.5, Math.min(PITCH.h - 2.5, p.y + p.vy * dt));
    p.stridePhase += Math.hypot(p.vx, p.vy) * dt * 1.45;
  }
}

function stepAwayDecision(match, p, dt, actions) {
  if (match.ball.ownerId !== p.id) return;
  p.aiHoldTimer = (p.aiHoldTimer || 0) + dt;

  // Shoot if inside attacking zone
  if (p.x < 32 && p.aiHoldTimer > 0.55) {
    const aimY = PITCH.goalMinY + 1.5 + ((p.num * 3.7) % 8.0);
    actions.push({ type: 'shoot', player: p, charge: 0.74, aimX: 0, aimY });
    p.aiHoldTimer = 0;
    return;
  }

  // Pass forward to open teammate
  if (p.aiHoldTimer > 1.15) {
    const target = findBestPassTarget(match, p, -1, 0);
    if (target) {
      actions.push({ type: 'pass', player: p, target });
      p.aiHoldTimer = 0;
    }
  }
}

function isClosestTeamPlayer(match, player) {
  const ball = match.ball;
  let closestId = null;
  let best = Infinity;
  for (const p of match.players) {
    if (p.team !== player.team || p.role === 'GK') continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < best) {
      best = d;
      closestId = p.id;
    }
  }
  return closestId === player.id;
}

export function autoSelectControlledPlayer(match) {
  const ball = match.ball;
  if (ball.ownerId !== null) {
    const owner = match.players.find((p) => p.id === ball.ownerId);
    if (owner && owner.team === 0 && owner.role !== 'GK') {
      match.controlledId = owner.id;
      return;
    }
  }
  if (ball.passTargetId !== null) {
    const recv = match.players.find((p) => p.id === ball.passTargetId);
    if (recv && recv.team === 0 && recv.role !== 'GK') {
      match.controlledId = recv.id;
      return;
    }
  }
  let bestId = match.controlledId;
  let bestDist = Infinity;
  for (const p of match.players) {
    if (p.team !== 0 || p.role === 'GK') continue;
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < bestDist) {
      bestDist = d;
      bestId = p.id;
    }
  }
  match.controlledId = bestId;
}
