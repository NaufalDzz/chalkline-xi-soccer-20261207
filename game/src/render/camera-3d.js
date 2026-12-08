// True 3D projective broadcast camera with exact perspective projection,
// ray-ground unprojection, live tracking follow, and 4 cinematic shot presets.

import { PITCH } from '../sim/ball-flight.js';

function norm(x, y, z) {
  const l = Math.hypot(x, y, z) || 1;
  return { x: x / l, y: y / l, z: z / l };
}

function cross(a, b) {
  return { x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x };
}

export function buildCameraBasis(cfg) {
  const eye = { x: cfg.camX, y: cfg.camY, z: cfg.camZ };
  const target = { x: cfg.focusX, y: cfg.focusY, z: cfg.focusZ || 0 };
  const forward = norm(target.x - eye.x, target.y - eye.y, target.z - eye.z);
  const rRaw = cross({ x: 0, y: 0, z: 1 }, forward);
  const right = norm(rRaw.x, rRaw.y, rRaw.z);
  const up = cross(forward, right);
  return { eye, target, forward, right, up, focal: cfg.focal || 1100, centerX: cfg.centerX ?? 640, centerY: cfg.centerY ?? 450 };
}

export function projectPoint(wx, wy, wz, cam) {
  const dx = wx - cam.eye.x;
  const dy = wy - cam.eye.y;
  const dz = wz - cam.eye.z;
  const cz = dx * cam.forward.x + dy * cam.forward.y + dz * cam.forward.z;
  const sc = cam.focal / Math.max(1.2, cz);
  const cx = dx * cam.right.x + dy * cam.right.y + dz * cam.right.z;
  const cy = dx * cam.up.x + dy * cam.up.y + dz * cam.up.z;
  return { x: cam.centerX + cx * sc, y: cam.centerY - cy * sc, scale: sc, depth: cz, visible: cz > 1.2 };
}

export function unprojectGround(sx, sy, cam) {
  const u = (sx - cam.centerX) / cam.focal;
  const v = (cam.centerY - sy) / cam.focal;
  const rx = cam.forward.x + u * cam.right.x + v * cam.up.x;
  const ry = cam.forward.y + u * cam.right.y + v * cam.up.y;
  const rz = cam.forward.z + u * cam.right.z + v * cam.up.z;
  if (Math.abs(rz) < 0.0001) return { x: PITCH.w * 0.5, y: PITCH.h * 0.5 };
  const t = -cam.eye.z / rz;
  return { x: clamp(cam.eye.x + rx * t, 0, PITCH.w), y: clamp(cam.eye.y + ry * t, 0, PITCH.h) };
}

export const CAMERA_PRESETS = {
  // Wide dramatic broadcast cup-final angle showing BOTH 3D goals clearly with minimal bottom apron!
  cover: { camX: 52.5, camY: 118.5, camZ: 28.5, focusX: 52.5, focusY: 32.5, focusZ: 1.0, focal: 1005, centerX: 640, centerY: 472 },
  goal: { camX: 75, camY: 60, camZ: 7.8, focusX: 103.5, focusY: 33, focusZ: 2.9, focal: 1180, centerX: 640, centerY: 456 },
  tactics: { camX: 50, camY: 95, camZ: 20.5, focusX: 51.5, focusY: 34, focusZ: 0.9, focal: 1230, centerX: 430, centerY: 446 },
  fulltime: { camX: 52.5, camY: 66, camZ: 5.5, focusX: 52.5, focusY: 22, focusZ: 6.1, focal: 1120, centerX: 640, centerY: 256 },
};

export function updateBroadcastCamera(match, dt) {
  if (match.isShotPreview && match.shotMode && CAMERA_PRESETS[match.shotMode]) {
    return buildCameraBasis(CAMERA_PRESETS[match.shotMode]);
  }
  let cfg;
  if (match.phase === 'fulltime') {
    cfg = CAMERA_PRESETS.fulltime;
  } else if (match.phase === 'dilemma' || match.phase === 'tactics') {
    cfg = { ...CAMERA_PRESETS.tactics, camX: clamp(match.ball.x, 26, 82), focusX: clamp(match.ball.x + 2, 28, 84) };
  } else if (match.phase === 'goal') {
    const r = match.ball.x > PITCH.w * 0.5;
    cfg = { camX: r ? 75 : 30, camY: 60, camZ: 8.0, focusX: r ? 103 : 2, focusY: 34, focusZ: 2.8, focal: 1160, centerX: 640, centerY: 456 };
  } else {
    const lx = clamp(match.ball.x * 0.55 + PITCH.w * 0.22, 34, 72);
    const ly = clamp(match.ball.y * 0.40 + PITCH.h * 0.30, 26, 42);
    cfg = { camX: lx, camY: 118, camZ: 28.5, focusX: lx, focusY: ly, focusZ: 1.0, focal: 1050, centerX: 640, centerY: 454 };
  }
  const c = match.camera;
  const k = Math.min(1, dt * 4.5);
  for (const key of ['camX', 'camY', 'camZ', 'focusX', 'focusY', 'focusZ', 'focal', 'centerX', 'centerY']) {
    c[key] = (c[key] ?? cfg[key]) + (cfg[key] - (c[key] ?? cfg[key])) * k;
  }
  return buildCameraBasis(c);
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
