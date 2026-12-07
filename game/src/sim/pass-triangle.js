// CHALK PASSING TRIANGLES & BALL CONTROL — Core physical hook of CHALKLINE XI.
// Chaining one-touch passes sketches glowing chalk triangles on turf to charge Curve,
// while handling pass launch, loose-ball reception, and active-press tackles.

import { PITCH } from './ball-flight.js';
import { getFormation } from '../data/tactics.js';

export function createTriangleState() {
  return {
    team: 0,
    nodes: [],
    chainCount: 0,
    curveCharge: 0,
    windowTimer: 0,
    areaMeters: 0,
    completedTriangles: 0,
    fadeTimer: 0,
    links: [],
  };
}

export function giveBallToPlayer(match, player) {
  if (!player) return;
  match.ball.ownerId = player.id;
  match.ball.lastTouchTeam = player.team;
  match.ball.lastTouchPlayerId = player.id;
  match.ball.z = 0;
  match.ball.vz = 0;
  match.ball.spin = 0;
  match.ball.kind = 'dribble';
  match.ball.passTargetId = null;
}

export function launchPass(match, passer, target, events) {
  const ball = match.ball;
  const leadX = Math.max(4, Math.min(PITCH.w - 4, target.x + target.vx * 0.34));
  const leadY = Math.max(3, Math.min(PITCH.h - 3, target.y + target.vy * 0.34));
  const dx = leadX - passer.x;
  const dy = leadY - passer.y;
  const dist = Math.max(3, Math.hypot(dx, dy));
  const speed = Math.min(34, 18 + dist * 0.48);

  ball.ownerId = null;
  ball.kind = 'pass';
  ball.passTargetId = target.id;
  ball.passOrigin = { x: passer.x, y: passer.y };
  ball.lastTouchTeam = passer.team;
  ball.lastTouchPlayerId = passer.id;
  ball.z = 0.08;
  ball.vx = (dx / dist) * speed;
  ball.vy = (dy / dist) * speed;
  ball.vz = dist > 26 ? 3.2 : 0.8;
  ball.spin = 0;
  ball.trail = [{ x: ball.x, y: ball.y, z: 0.08, kind: 'pass', spin: 0 }];

  passer.kickCooldown = 0.38;
  passer.kickAnim = 0.22;
  if (passer.team === 0) match.stats.homePasses += 1;
  else match.stats.awayPasses += 1;

  registerPassLaunch(match.triangle, passer, target, match.clockMinutes);
  events.push({ type: 'pass', team: passer.team, chain: match.triangle.chainCount });
}

export function resolveBallControlAndTackles(match, dt, events) {
  const ball = match.ball;
  for (const p of match.players) {
    if (p.kickCooldown > 0) p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    if (p.kickAnim > 0) p.kickAnim = Math.max(0, p.kickAnim - dt);
  }
  if (ball.inGoalSide) return;

  if (ball.ownerId === null && ball.z < 1.35) {
    for (const p of match.players) {
      if (p.kickCooldown > 0) continue;
      const dist = Math.hypot(p.x - ball.x, p.y - ball.y);
      if (dist < (ball.passTargetId === p.id ? 2.2 : 1.55)) {
        const wasPass = ball.kind === 'pass' && ball.lastTouchTeam === p.team;
        giveBallToPlayer(match, p);
        if (wasPass) {
          const form = getFormation(match.homeFormationIndex);
          const res = registerPassReception(match.triangle, p, form.curveBonus, match.clockMinutes);
          if (res.leveled) events.push({ type: 'triangle', chain: res.chain, completed: res.completed });
        } else if (p.team === 0 && ball.lastTouchTeam === 1) {
          match.stats.homeTurnovers += 1;
        }
        return;
      }
    }
  }

  if (ball.ownerId !== null) {
    const owner = match.players.find((p) => p.id === ball.ownerId);
    if (!owner) return;
    for (const p of match.players) {
      if (p.team === owner.team || p.role === 'GK' || p.kickCooldown > 0) continue;
      const dist = Math.hypot(p.x - owner.x, p.y - owner.y);
      if (dist < (p.isPressing ? 2.15 : 1.45)) {
        owner.kickCooldown = 0.65;
        giveBallToPlayer(match, p);
        if (p.team === 0) match.stats.homeTurnovers += 1;
        events.push({ type: 'tackle', team: p.team });
        return;
      }
    }
  }
}

export function registerPassLaunch(tri, passer, target, matchTime) {
  if (passer.team !== 0) {
    tri.curveCharge = Math.max(0, tri.curveCharge - 18);
    return;
  }
  const node = { playerId: passer.id, num: passer.num, x: passer.x, y: passer.y, time: matchTime };
  if (tri.nodes.length === 0 || tri.nodes[tri.nodes.length - 1].playerId !== passer.id) {
    tri.nodes.push(node);
  } else {
    tri.nodes[tri.nodes.length - 1] = node;
  }
  if (tri.nodes.length > 3) tri.nodes.shift();
  tri.fadeTimer = 6.5;

  if (target) {
    tri.links.push({
      fromNum: passer.num,
      toNum: target.num,
      ax: passer.x,
      ay: passer.y,
      bx: target.x,
      by: target.y,
      oneTouch: tri.windowTimer > 0,
    });
    if (tri.links.length > 48) tri.links.shift();
  }
}

export function registerPassReception(tri, receiver, formationCurveBonus, matchTime) {
  if (receiver.team !== 0) {
    resetTriangleChain(tri);
    return { leveled: false, chain: 0 };
  }
  const isOneTouch = tri.windowTimer > 0 || tri.nodes.length >= 1;
  const distinctIds = new Set(tri.nodes.map((n) => n.playerId));
  distinctIds.add(receiver.id);

  tri.nodes.push({ playerId: receiver.id, num: receiver.num, x: receiver.x, y: receiver.y, time: matchTime });
  if (tri.nodes.length > 3) tri.nodes.shift();

  tri.chainCount = Math.min(3, tri.chainCount + 1);
  tri.windowTimer = 4.2;
  tri.fadeTimer = 7.0;
  tri.areaMeters = computeTriangleArea(tri.nodes);

  const geoBonus = Math.min(24, tri.areaMeters * 0.12);
  const gain = ((isOneTouch ? 30 : 18) + geoBonus) * (formationCurveBonus || 1.0);
  tri.curveCharge = Math.min(100, tri.curveCharge + gain);

  let completed = false;
  if (tri.nodes.length === 3 && distinctIds.size >= 3 && tri.areaMeters >= 22) {
    tri.completedTriangles += 1;
    completed = true;
  }
  return { leveled: true, completed, chain: tri.chainCount, curveCharge: tri.curveCharge };
}

export function stepTriangleDecay(tri, dt) {
  if (tri.windowTimer > 0) {
    tri.windowTimer = Math.max(0, tri.windowTimer - dt);
  } else if (tri.curveCharge > 0) {
    tri.curveCharge = Math.max(0, tri.curveCharge - dt * 6.5);
    if (tri.curveCharge < 12) tri.chainCount = 0;
  }
  if (tri.fadeTimer > 0) {
    tri.fadeTimer = Math.max(0, tri.fadeTimer - dt);
    if (tri.fadeTimer === 0) tri.nodes = [];
  }
}

export function consumeCurveForShot(tri) {
  const out = { charge: tri.curveCharge, chain: tri.chainCount, areaMeters: tri.areaMeters };
  tri.curveCharge = Math.max(0, tri.curveCharge * 0.25);
  tri.windowTimer = 0;
  return out;
}

export function resetTriangleChain(tri) {
  tri.chainCount = 0;
  tri.curveCharge = Math.max(0, tri.curveCharge * 0.35);
  tri.windowTimer = 0;
  tri.nodes = [];
  tri.areaMeters = 0;
}

export function computeTriangleArea(nodes) {
  if (nodes.length < 3) return 0;
  const [a, b, c] = nodes;
  return Math.abs(a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y)) * 0.5;
}
