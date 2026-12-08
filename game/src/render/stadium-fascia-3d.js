// CHALKLINE XI V3 — Upper LED ribbon scoreboard, supporter tifos, & pitchside boards.

import { PITCH } from '../sim/ball-flight.js';
import { projectPoint } from './camera-3d.js';
import { poly, txt } from './draw-utils.js';

export function drawIntegratedRibbonLED(ctx, match, cam, corners, lerpQuad) {
  const pts = [lerpQuad(corners,0,0.46),lerpQuad(corners,1,0.46),lerpQuad(corners,1,0.545),lerpQuad(corners,0,0.545)].map((pt) => projectPoint(pt.x, pt.y, pt.z, cam));
  const isGoal = match.phase === 'goal', isRain = match.stadium.weather === 'rain', isFull = match.phase === 'fulltime';
  const bg = ctx.createLinearGradient(pts[0].x, pts[0].y, pts[1].x, pts[1].y);
  const [c0, c1] = isGoal ? ['#781512','#c92a1e'] : isFull ? ['#4f370c','#9e6f18'] : isRain ? ['#0a1c36','#12335e'] : ['#131726','#242236'];
  bg.addColorStop(0, c0); bg.addColorStop(0.5, c1); bg.addColorStop(1, c0);
  poly(ctx, pts, bg, isGoal || isFull ? '#ffd85c' : isRain ? 'rgba(116,198,255,0.72)' : 'rgba(248,206,98,0.65)', 1.6);

  const mid = projectPoint(...Object.values(lerpQuad(corners, 0.5, 0.503)), cam);
  const segW = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
  if (segW > 180 && mid.x > 120 && mid.x < 1160) {
    const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
    const sz = Math.max(9.5, Math.min(13.5, Math.round(mid.scale * 0.72)));
    if (isFull) {
      for (const [uPos, text] of [[0.24, '★ CONTINENTAL CUP CHAMPIONS ★'], [0.76, `★ ${match.homeClub.name} ${match.scoreHome}–${match.scoreAway} ★`]]) {
        const sp = projectPoint(...Object.values(lerpQuad(corners, uPos, 0.503)), cam);
        ctx.save(); ctx.translate(sp.x, sp.y); ctx.rotate(ang); txt(ctx, text, 0, 0, sz, '#fff4be', 'center'); ctx.restore();
      }
    } else {
      const label = isGoal
        ? `★ GOAL!!  ${match.homeClub.short} ${match.scoreHome}–${match.scoreAway} ${match.awayClub.short}  ·  #10 FENWICK 84' ★`
        : isRain ? `${match.stadium.name}  ·  65' FLOODLIT DERBY  ·  ${match.homeClub.short} ${match.scoreHome}–${match.scoreAway} ${match.awayClub.short}`
        : `${match.stadium.name}  ·  ${match.homeClub.short} ${match.scoreHome}–${match.scoreAway} ${match.awayClub.short}  ·  CHALKLINE CUP FINAL`;
      ctx.save(); ctx.translate(mid.x, mid.y); ctx.rotate(ang); txt(ctx, label, 0, 0, sz, isGoal ? '#fff4be' : isRain ? '#cfeaff' : '#ffe394', 'center'); ctx.restore();
    }
  }
}

export function drawBalustradeBanners(ctx, cam, corners, side, lerpQuad) {
  const labels = side === 'north' ? ['VALE 1898','NORTH END','CHALKLINE XI','CUP FINAL','HARBOR UTD'] : ['VALE XI','EST. 1898','ULTRAS'];
  for (let b = 0; b < labels.length; b++) {
    const u0 = 0.05 + (b / labels.length) * 0.90, u1 = u0 + (0.70 / labels.length);
    const pts = [lerpQuad(corners,u0,0.90),lerpQuad(corners,u1,0.90),lerpQuad(corners,u1,0.99),lerpQuad(corners,u0,0.99)].map((pt) => projectPoint(pt.x, pt.y, pt.z, cam));
    poly(ctx, pts, b % 2 === 0 ? 'rgba(186,38,28,0.90)' : 'rgba(22,56,124,0.90)', 'rgba(255,224,122,0.62)', 1.1);
    const segW = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const mid = projectPoint(...Object.values(lerpQuad(corners, (u0 + u1) * 0.5, 0.945)), cam);
    if (segW > 70 && mid.x > 40 && mid.x < 1240 && !(side === 'east' && labels[b] === 'EST. 1898')) {
      txt(ctx, labels[b], mid.x, mid.y, Math.max(7.5, Math.min(10.5, Math.round(mid.scale * 0.55))), '#fff4d4', 'center', 'middle', 800);
    }
  }
}

export function drawFasciaBoards3D(ctx, match, cam) {
  const st = match.stadium, segs = st.banners, segW = PITCH.w / segs.length;
  ctx.save();
  for (let i = 0; i < segs.length; i++) {
    const x0 = i * segW, x1 = (i + 1) * segW, zT = match.trophyLift ? 2.0 : 1.45, zB = match.trophyLift ? 0.5 : 0;
    const pts = [projectPoint(x0,-4.2,zT,cam),projectPoint(x1,-4.2,zT,cam),projectPoint(x1,-4.2,zB,cam),projectPoint(x0,-4.2,zB,cam)];
    if (!pts[0].visible || !pts[1].visible) continue;
    poly(ctx, pts, match.phase === 'goal' ? '#131722' : i === 1 || i === 4 ? '#8c221a' : i === 3 ? '#163873' : st.fasciaBg, st.weather === 'rain' ? 'rgba(116,198,255,0.6)' : 'rgba(248,206,98,0.45)', 1.2);
    const segLen = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    const mid = projectPoint((x0 + x1) * 0.5, -4.2, (zT + zB) * 0.5, cam);
    if (match.phase !== 'goal' && segLen > 84 && pts[0].x >= 8 && pts[1].x <= 1272) txt(ctx, segs[i], mid.x, mid.y, Math.max(8, Math.min(12.5, Math.round(mid.scale * 0.72))), '#fff3d6', 'center', 'middle', 800);
  }
  const ePts = [projectPoint(PITCH.w+5.6,-4.5,1.35,cam),projectPoint(PITCH.w+5.6,PITCH.h+5,1.35,cam),projectPoint(PITCH.w+5.6,PITCH.h+5,0,cam),projectPoint(PITCH.w+5.6,-4.5,0,cam)];
  if (ePts.every((pt) => pt.visible)) poly(ctx, ePts, '#7c1e18', 'rgba(248,204,96,0.55)', 1.4);
  ctx.restore();
}
