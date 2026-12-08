// CHALKLINE XI V3 — 11v11 tactical movement AI, off-ball runs, & smart switching.

import { PITCH } from './ball-flight.js';
import { getFormation, getMirroredAnchor } from '../data/tactics.js';
import { getStaminaPaceFactor } from './press-stamina.js';

export function findBestPassTarget(match, passer, ax, ay) {
  let best = null;
  let bestScore = -Infinity;
  for (const m of match.players) {
    if (m.team !== passer.team || m.id === passer.id) continue;
    const dx = m.x - passer.x;
    const dy = m.y - passer.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 4.5 || dist > 54) continue;
    const s = ((dx * ax + dy * ay) / dist) * 2.3 + (passer.team === 0 ? dx : -dx) * 0.016 - Math.abs(dist - 19) * 0.018;
    if (s > bestScore) { bestScore = s; best = m; }
  }
  return best;
}

export function cycleControlledPlayer(match) {
  const b = match.ball;
  const list = match.players.filter((p) => p.team === 0 && p.role !== 'GK' && p.id !== match.controlledId)
    .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y));
  if (list.length > 0) match.controlledId = list[0].id;
}

export function stepTeammateAndOpponentAI(match, dt, actions) {
  const ball = match.ball;
  const homeForm = getFormation(match.homeFormationIndex);
  const awayForm = getFormation(match.awayFormationIndex);
  const bFrac = Math.max(0.08, Math.min(0.92, ball.x / PITCH.w));

  for (const p of match.players) {
    if (p.role === 'GK' || p.id === match.controlledId) continue;
    const form = p.team === 0 ? homeForm : awayForm;
    const a = getMirroredAnchor(form.anchors[p.slotIndex] || form.anchors[5], p.team);
    let tx = Math.max(6, Math.min(PITCH.w - 6, (a.x + (bFrac - 0.5) * 0.25) * PITCH.w));
    let ty = Math.max(4, Math.min(PITCH.h - 4, a.y * PITCH.h));

    if (p.team === 0 && ball.lastTouchTeam === 0 && ['WING', 'FWD', 'PLAY'].includes(p.role)) {
      tx = Math.min(PITCH.w - 8, tx + 4.8);
      ty = Math.max(6, Math.min(PITCH.h - 6, ty + Math.sin(match.time * 1.4 + p.slotIndex) * 4.2));
    }

    p.aiPressing = false;
    if (p.team === 0 && match.activePress && p.id === match.secondPresserId) { tx = ball.x - 1.2; ty = ball.y; }
    else if (p.team === 0 && ball.passTargetId === p.id) { tx = ball.x + ball.vx * 0.28; ty = ball.y + ball.vy * 0.28; }
    else if (p.team === 1) {
      stepAwayDecision(match, p, dt, actions);
      if (ball.ownerId === p.id) { tx = Math.max(15, p.x - 16); ty = PITCH.h * 0.5 + (p.y < PITCH.h * 0.5 ? -8 : 8); }
      else if (isClosestTeamPlayer(match, p)) { tx = ball.x; ty = ball.y; p.aiPressing = true; }
    }

    const drag = p.team === 0 && match.lineExposed && p.role === 'DEF' ? 0.82 : 1.0;
    const maxSpd = (8.8 + (p.pace - 75) * 0.14) * getStaminaPaceFactor(p.stamina) * drag;
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 0.4) {
      const spd = Math.min(maxSpd, d * 3.1);
      p.vx += ((dx / d) * spd - p.vx) * Math.min(1, dt * 7.5);
      p.vy += ((dy / d) * spd - p.vy) * Math.min(1, dt * 7.5);
      p.facing = Math.atan2(p.vy, p.vx);
    } else { p.vx *= Math.exp(-8 * dt); p.vy *= Math.exp(-8 * dt); }
    p.x = Math.max(3, Math.min(PITCH.w - 3, p.x + p.vx * dt));
    p.y = Math.max(2.5, Math.min(PITCH.h - 2.5, p.y + p.vy * dt));
    p.stridePhase += Math.hypot(p.vx, p.vy) * dt * 1.45;
  }
}

function stepAwayDecision(match, p, dt, actions) {
  if (match.ball.ownerId !== p.id) return;
  p.aiHoldTimer = (p.aiHoldTimer || 0) + dt;
  if (p.x < 32 && p.aiHoldTimer > 0.55) {
    actions.push({ type: 'shoot', player: p, charge: 0.74, aimX: 0, aimY: PITCH.goalMinY + 1.5 + ((p.num * 3.7) % 8.0) });
    p.aiHoldTimer = 0;
    return;
  }
  if (p.aiHoldTimer > 1.1) {
    const t = findBestPassTarget(match, p, -1, 0);
    if (t) { actions.push({ type: 'pass', player: p, target: t }); p.aiHoldTimer = 0; }
  }
}

function isClosestTeamPlayer(match, pl) {
  const b = match.ball;
  let id = null;
  let best = Infinity;
  for (const p of match.players) {
    if (p.team !== pl.team || p.role === 'GK') continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < best) { best = d; id = p.id; }
  }
  return id === pl.id;
}

export function autoSelectControlledPlayer(match) {
  const b = match.ball;
  for (const candId of [b.ownerId, b.passTargetId]) {
    if (candId === null) continue;
    const pl = match.players.find((p) => p.id === candId);
    if (pl && pl.team === 0 && pl.role !== 'GK') { match.controlledId = pl.id; return; }
  }
  let bestId = match.controlledId;
  let bestD = Infinity;
  for (const p of match.players) {
    if (p.team !== 0 || p.role === 'GK') continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bestD) { bestD = d; bestId = p.id; }
  }
  match.controlledId = bestId;
}
