// CHALKLINE XI V3 — Painterly cel-shaded 2.5D footballers (11v11), depth-sorted.
// Strict clipped jersey patterns (ZERO sash overflow), rim sheen, & gap callout.

import { projectPoint } from './camera-3d.js';
import { box, dot, shadeHex, txt } from './draw-utils.js';
import { drawFlowingScarf, drawHingedArm, drawHingedLeg, drawKeeperDive, drawSculptedHead, drawSlideOrKneelLegs } from './player-poses-3d.js';

export function drawPlayers3D(ctx, match, cam) {
  const list = match.players
    .map((p) => { const z0 = p.zOffset || 0; return { p, foot: projectPoint(p.x, p.y, z0, cam), head: projectPoint(p.x, p.y, z0 + 3.72, cam) }; })
    .filter((i) => i.foot.visible && i.foot.x > -95 && i.foot.x < 1375 && i.foot.y > -50 && i.foot.y < 860)
    .sort((a, b) => b.foot.depth - a.foot.depth);
  for (const item of list) drawPlayer(ctx, match, item.p, item.foot, item.head);
}

function drawPlayer(ctx, match, p, foot, head) {
  const club = p.team === 0 ? match.homeClub : match.awayClub;
  const h = Math.max(36, Math.min(152, foot.y - head.y)), w = h * 0.50;
  const isCtrl = p.id === match.controlledId, speed = Math.hypot(p.vx || 0, p.vy || 0);
  const faceDir = Math.cos(p.facing || 0) >= 0 ? 1 : -1;
  const pose = p.pose || (p.kickAnim > 0 ? 'strike' : p.celebrating ? 'roar' : 'run');

  ctx.save();
  const shA = (match.stadium.shadowAlpha || 0.36) + 0.05;
  ctx.fillStyle = `rgba(5,13,8,${shA * 0.52})`;
  ctx.beginPath(); ctx.ellipse(foot.x + h * 0.16, foot.y + h * 0.03, w * 0.94, w * 0.32, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(4,10,6,${shA * 0.95})`;
  ctx.beginPath(); ctx.ellipse(foot.x + h * 0.03, foot.y + h * 0.015, w * 0.54, w * 0.20, 0, 0, Math.PI * 2); ctx.fill();

  if (speed > 4.2 && !p.celebrating && p.role !== 'GK') {
    const col = match.stadium.weather === 'rain' ? 'rgba(210,240,255,0.62)' : 'rgba(130,206,114,0.44)';
    for (let k = 0; k < 3; k++) dot(ctx, foot.x - faceDir * (w * 0.35 + k * 4.5), foot.y - 2 - k * 2.2, 1.8 - k * 0.3, col);
  }
  if (isCtrl || p.id === match.highlightedTargetId || p.isPressing) drawTacticalRing(ctx, foot.x, foot.y, w, p, isCtrl);
  if (p.role === 'GK' && (p.diveTimer > 0 || p.slumped)) { drawKeeperDive(ctx, foot.x, foot.y, h * (p.slumped ? 1.08 : 1.36), club, p); ctx.restore(); return; }

  const stride = speed > 0.6 ? Math.sin(p.stridePhase || 0) : 0;
  const lean = pose === 'slide' ? -0.18 : pose === 'knees' ? 0.24 : pose === 'despair' ? 0.12 : pose === 'strike' ? faceDir * 0.20 : speed > 1.8 ? faceDir * 0.11 : 0;
  ctx.translate(foot.x, foot.y - Math.abs(stride) * h * 0.035 - (pose === 'jump' ? h * 0.17 : 0) + (pose === 'kneel' || pose === 'slide' ? h * 0.16 : 0));

  const hipY = -h * 0.41;
  if (pose === 'kneel' || pose === 'slide') drawSlideOrKneelLegs(ctx, w, hipY, h, p, club, pose);
  else if (pose === 'jump') {
    drawHingedLeg(ctx, -w * 0.15, hipY, -h * 0.14, 1.1, h, p.skin, club.socks || club.primary, club.shorts, true);
    drawHingedLeg(ctx, w * 0.15, hipY, h * 0.15, 1.3, h, p.skin, club.socks || club.primary, club.shorts, false);
  } else {
    drawHingedLeg(ctx, -w * 0.15, hipY, -stride * h * 0.23, speed > 2 ? 0.35 : 0, h, p.skin, club.socks || club.primary, club.shorts, true);
    drawHingedLeg(ctx, w * 0.15, hipY, pose === 'strike' ? faceDir * h * 0.31 : stride * h * 0.24, pose === 'strike' ? 0.85 : speed > 2 ? 0.35 : 0, h, p.skin, club.socks || club.primary, club.shorts, false);
  }

  const shCol = p.role === 'GK' ? club.gkSecondary : club.shorts;
  const shG = ctx.createLinearGradient(-w * 0.35, hipY, w * 0.35, hipY + h * 0.16);
  shG.addColorStop(0, shadeHex(shCol, 1.15)); shG.addColorStop(1, shadeHex(shCol, 0.78));
  box(ctx, -w * 0.34, hipY - h * 0.05, w * 0.68, h * 0.17, Math.max(2.5, w * 0.14), shG);

  ctx.save();
  ctx.translate(0, hipY - h * 0.03);
  ctx.rotate(lean);

  const tw = w * 0.78, th = h * 0.37;
  const pri = p.role === 'GK' ? (p.team === 1 ? '#a8e828' : club.gkPrimary) : club.primary;
  const sec = p.role === 'GK' ? '#132418' : club.secondary;
  drawHingedArm(ctx, -tw * 0.46, -th * 0.78, h, p, pri, faceDir, true, pose);

  const tg = ctx.createLinearGradient(-tw * 0.55, -th, tw * 0.55, 0);
  tg.addColorStop(0, shadeHex(pri, 1.20)); tg.addColorStop(0.48, pri); tg.addColorStop(1, shadeHex(pri, 0.70));
  traceTorso(ctx, tw, th);
  ctx.fillStyle = tg;
  ctx.fill();

  ctx.save();
  traceTorso(ctx, tw, th);
  ctx.clip();
  if (p.role !== 'GK') {
    ctx.fillStyle = sec;
    if (club.pattern === 'hoops') { ctx.fillRect(-tw, -th * 0.76, tw * 2, th * 0.24); ctx.fillRect(-tw, -th * 0.32, tw * 2, th * 0.22); }
    else if (club.pattern === 'sash') { ctx.beginPath(); ctx.moveTo(-tw * 0.62, -th * 1.05); ctx.lineTo(-tw * 0.24, -th * 1.05); ctx.lineTo(tw * 0.66, th * 0.08); ctx.lineTo(tw * 0.26, th * 0.08); ctx.closePath(); ctx.fill(); }
    else if (club.pattern === 'chevron') { ctx.beginPath(); ctx.moveTo(-tw * 0.65, -th * 0.82); ctx.lineTo(0, -th * 0.44); ctx.lineTo(tw * 0.65, -th * 0.82); ctx.lineTo(tw * 0.65, -th * 0.56); ctx.lineTo(0, -th * 0.18); ctx.lineTo(-tw * 0.65, -th * 0.56); ctx.closePath(); ctx.fill(); }
    else ctx.fillRect(-tw * 0.16, -th, tw * 0.32, th * 1.1);
  }
  const volG = ctx.createLinearGradient(-tw * 0.4, 0, tw * 0.55, 0);
  volG.addColorStop(0, 'rgba(255,248,224,0.16)'); volG.addColorStop(0.55, 'rgba(0,0,0,0)'); volG.addColorStop(1, 'rgba(8,12,20,0.26)');
  ctx.fillStyle = volG; ctx.fillRect(-tw, -th * 1.1, tw * 2, th * 1.2);
  ctx.restore();

  traceTorso(ctx, tw, th);
  ctx.strokeStyle = 'rgba(12,16,24,0.38)'; ctx.lineWidth = Math.max(0.95, h * 0.018); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,212,0.56)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(-tw * 0.48, -th * 0.86); ctx.quadraticCurveTo(0, -th * 1.06, tw * 0.48, -th * 0.86); ctx.stroke();

  if (h >= 32) {
    const ns = Math.max(9.5, Math.min(20, Math.round(h * 0.22)));
    ctx.font = `900 ${ns}px "Trebuchet MS", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(2.2, ns * 0.23); ctx.strokeStyle = 'rgba(12,14,20,0.85)';
    ctx.strokeText(String(p.num), 0, -th * 0.46);
    ctx.fillStyle = '#fffaf0'; ctx.fillText(String(p.num), 0, -th * 0.46);
  }

  drawHingedArm(ctx, tw * 0.46, -th * 0.78, h, p, pri, faceDir, false, pose);
  if (pose === 'scarf') drawFlowingScarf(ctx, 0, -th * 0.78 - h * 0.37, tw * 0.46 + h * 0.15, h);
  drawSculptedHead(ctx, -th - h * 0.112, h * 0.114, p, faceDir, pose);
  ctx.restore();
  ctx.restore();
}

function traceTorso(ctx, tw, th) {
  ctx.beginPath();
  ctx.moveTo(-tw * 0.40, 0); ctx.lineTo(-tw * 0.57, -th * 0.86);
  ctx.quadraticCurveTo(0, -th * 1.06, tw * 0.57, -th * 0.86); ctx.lineTo(tw * 0.40, 0);
  ctx.closePath();
}

function drawTacticalRing(ctx, fx, fy, w, p, isCtrl) {
  ctx.save();
  ctx.strokeStyle = p.isPressing ? 'rgba(255,86,68,0.96)' : isCtrl ? 'rgba(255,224,96,0.98)' : 'rgba(122,245,174,0.86)';
  ctx.lineWidth = isCtrl ? 2.8 : 2.1;
  ctx.beginPath(); ctx.ellipse(fx, fy + 1, w * 0.86, w * 0.34, 0, 0, Math.PI * 2); ctx.stroke();

  const f = Math.max(0.08, Math.min(1, (p.stamina || 80) / 100));
  ctx.strokeStyle = f < 0.35 ? '#ff4a40' : f < 0.62 ? '#f5be48' : '#4be388';
  ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.ellipse(fx, fy + 1, w * 0.86 + 3.6, w * 0.34 + 1.6, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * f); ctx.stroke();

  if (p.showGapTag || (p.isPressing && p.team === 1 && (p.stamina || 80) < 30)) {
    const tag = `PRESS ${Math.round(p.stamina)}% · GAP OPEN`;
    ctx.font = '900 10.5px "Trebuchet MS", sans-serif';
    const bw = ctx.measureText(tag).width + 14, tx = fx - 14, by = fy + w * 0.46 + 4;
    box(ctx, tx - bw * 0.5, by, bw, 19, 9.5, 'rgba(28,12,14,0.90)', '#ff5a4c', 1.4);
    txt(ctx, tag, tx, by + 10, 10.5, '#ffd4cf', 'center');
  }
  ctx.restore();
}
