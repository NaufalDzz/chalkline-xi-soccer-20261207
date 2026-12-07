// Interactive Chalk Formation Shape Board (2-2-1 / 1-3-1 / 3-1-1)
// and bright thumbnail-legible 8-Club Chalkline Cup Knockout Bracket + 6-Match Ladder.

import { FORMATIONS } from '../data/tactics.js';

export function drawFormationBoard(ctx, match, x, y, w, h) {
  ctx.fillStyle = 'rgba(13, 24, 19, 0.88)';
  ctx.strokeStyle = 'rgba(232, 196, 116, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe896';
  ctx.fillText('LIVE FORMATION SHAPE · CLICK OR PRESS 1 / 2 / 3', x + 16, y + 22);

  const tabW = Math.floor((w - 44) / 3);
  FORMATIONS.forEach((f, idx) => {
    const tx = x + 16 + idx * (tabW + 6);
    const active = idx === match.homeFormationIndex;
    ctx.fillStyle = active ? '#d93829' : '#263830';
    ctx.strokeStyle = active ? '#ffe58f' : 'rgba(246, 235, 212, 0.28)';
    ctx.lineWidth = active ? 2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(tx, y + 40, tabW, 29, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#fffaf0' : '#d2e0d7';
    ctx.fillText(`[${f.key}] ${f.label}`, tx + tabW * 0.5, y + 55);
    match.uiHitboxes.push({ id: `form-${idx}`, x: tx, y: y + 40, w: tabW, h: 29 });
  });

  const px = x + 22;
  const py = y + 80;
  const pw = w - 44;
  const ph = h - 100;
  ctx.fillStyle = '#286437';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = 'rgba(248, 242, 224, 0.88)';
  ctx.lineWidth = 2;
  ctx.strokeRect(px, py, pw, ph);
  ctx.beginPath();
  ctx.moveTo(px + pw * 0.5, py);
  ctx.lineTo(px + pw * 0.5, py + ph);
  ctx.stroke();

  const form = FORMATIONS[match.homeFormationIndex] || FORMATIONS[1];
  const pts = form.anchors.map((a) => ({ x: px + a.x * pw, y: py + a.y * ph }));

  ctx.strokeStyle = '#ffdf6b';
  ctx.lineWidth = 2.8;
  ctx.setLineDash([7, 4]);
  ctx.beginPath();
  ctx.moveTo(pts[2].x, pts[2].y);
  ctx.lineTo(pts[4].x, pts[4].y);
  ctx.lineTo(pts[5].x, pts[5].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.lineTo(pts[4].x, pts[4].y);
  ctx.stroke();
  ctx.setLineDash([]);

  pts.forEach((pt, idx) => {
    const num = match.homeClub.squad[idx]?.num ?? idx + 1;
    ctx.fillStyle = idx === 0 ? '#e8a832' : '#d93829';
    ctx.strokeStyle = '#fff9e6';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(String(num), pt.x, pt.y + 0.5);
  });
}

export function drawCupAndLadder(ctx, match, x, y, w, h) {
  ctx.fillStyle = 'rgba(13, 24, 19, 0.88)';
  ctx.strokeStyle = 'rgba(232, 196, 116, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = '800 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe896';
  ctx.fillText('8-CLUB CHALKLINE CUP KNOCKOUT BRACKET', x + 16, y + 22);

  const colW = 148;
  const qx = x + 16;
  const sx = qx + colW + 26;
  const fx = sx + colW + 26;
  const fw = w - (fx - x) - 16;

  // Bright gold bracket connector lines readable at 256x160!
  ctx.strokeStyle = '#ffe285';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 2; i++) {
    const y1 = y + 67 + i * 108;
    const y2 = y1 + 54;
    const ym = (y1 + y2) * 0.5;
    ctx.beginPath();
    ctx.moveTo(qx + colW, y1);
    ctx.lineTo(qx + colW + 13, y1);
    ctx.lineTo(qx + colW + 13, y2);
    ctx.lineTo(qx + colW, y2);
    ctx.moveTo(qx + colW + 13, ym);
    ctx.lineTo(sx, ym);
    ctx.stroke();
  }
  const s1y = y + 97;
  const s2y = y + 205;
  const fm = (s1y + s2y) * 0.5;
  ctx.beginPath();
  ctx.moveTo(sx + colW, s1y);
  ctx.lineTo(sx + colW + 13, s1y);
  ctx.lineTo(sx + colW + 13, s2y);
  ctx.lineTo(sx + colW, s2y);
  ctx.moveTo(sx + colW + 13, fm);
  ctx.lineTo(fx, fm);
  ctx.stroke();

  match.cup.quarters.forEach((m, i) => {
    drawBracketMatch(ctx, qx, y + 45 + i * 54, colW, 44, m, false);
  });
  match.cup.semis.forEach((m, i) => {
    drawBracketMatch(ctx, sx, y + 73 + i * 108, colW, 48, m, false);
  });
  drawBracketMatch(ctx, fx, y + 114, fw, 74, {
    ...match.cup.finalMatch,
    hScore: match.scoreHome,
    aScore: match.scoreAway,
  }, true);

  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#fff2d0';
  ctx.textAlign = 'left';
  const top3 = match.ladder.rows
    .slice(0, 3)
    .map((r, i) => `${i + 1}. ${r.code} ${r.pts}pt (${r.gd})`)
    .join('  ·  ');
  ctx.fillText(`6-MATCH LADDER:  ${top3}`, x + 16, y + h - 17);
}

function drawBracketMatch(ctx, x, y, w, h, m, isFinal) {
  ctx.fillStyle = isFinal ? '#422a19' : '#243a31';
  ctx.strokeStyle = isFinal ? '#ffe58f' : 'rgba(246, 235, 212, 0.45)';
  ctx.lineWidth = isFinal ? 2.8 : 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();

  if (isFinal) {
    ctx.font = '800 10px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe58f';
    ctx.fillText('CUP FINAL', x + w * 0.5, y + 12);
  }

  ctx.font = isFinal ? '900 15px "Trebuchet MS", sans-serif' : '800 13px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const r1 = isFinal ? y + h * 0.46 : y + h * 0.32;
  const r2 = isFinal ? y + h * 0.78 : y + h * 0.72;
  ctx.fillStyle = m.winner === m.home || isFinal ? '#ffeb99' : '#e6efe9';
  ctx.fillText(m.home, x + 10, r1);
  ctx.fillStyle = m.winner === m.away ? '#ffeb99' : '#d5e2da';
  ctx.fillText(m.away, x + 10, r2);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(m.hScore), x + w - 10, r1);
  ctx.fillText(String(m.aScore), x + w - 10, r2);
}
