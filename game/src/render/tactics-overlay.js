// Warm chalkboard & parchment Touchline Tactical Decision Card (65' PICK 1 OF 3)
// paired with the Interactive Formation Shape Board and 8-Club Cup Bracket.

import { TACTICAL_PLANS } from '../data/tactics.js';
import { TOUCHLINE_DILEMMAS } from '../data/cup-dilemmas.js';
import { drawCupAndLadder, drawFormationBoard } from './cup-board.js';

export function drawTacticsOverlay(ctx, match, W, H) {
  match.uiHitboxes = [];

  ctx.fillStyle = 'rgba(18, 22, 20, 0.88)';
  ctx.fillRect(0, 0, W, H);

  const bx = 36;
  const by = 28;
  const bw = W - 72;
  const bh = H - 56;

  const boardGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
  boardGrad.addColorStop(0, '#1e2c26');
  boardGrad.addColorStop(1, '#16211d');
  ctx.fillStyle = boardGrad;
  ctx.strokeStyle = '#e8c474';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  const dilemma = TOUCHLINE_DILEMMAS[0];
  ctx.font = '900 30px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe896';
  ctx.fillText(dilemma.header, bx + 28, by + 38);

  ctx.font = '700 14.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#dce8df';
  ctx.fillText(
    `${dilemma.subhead}  ·  ${TACTICAL_PLANS.length} TACTICAL PLANS · 8-CLUB CUP · 6-MATCH LADDER`,
    bx + 28,
    by + 68,
  );

  const rx = bx + bw - 182;
  const ry = by + 20;
  ctx.fillStyle = '#d93829';
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rx, ry, 154, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.font = '800 14.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.fillText('RESUME MATCH [P]', rx + 77, ry + 20.5);
  match.uiHitboxes.push({ id: 'close-tactics', x: rx, y: ry, w: 154, h: 40 });

  drawDecisionCards(ctx, match, dilemma, bx + 26, by + 98, 594, bh - 122);
  drawFormationBoard(ctx, match, bx + 644, by + 98, bw - 670, 276);
  drawCupAndLadder(ctx, match, bx + 644, by + 392, bw - 670, bh - 416);
}

function drawDecisionCards(ctx, match, dilemma, x, y, w, h) {
  const gap = 16;
  const cardH = Math.floor((h - gap * 2) / 3);

  dilemma.choices.forEach((choice, idx) => {
    const cy = y + idx * (cardH + gap);
    const chosen = match.activeDilemmaChoice && match.activeDilemmaChoice.id === choice.id;
    const accent = idx === 0 ? '#d93829' : idx === 1 ? '#d97a1e' : '#23785a';

    ctx.fillStyle = chosen ? '#fff8e4' : '#f6eedb';
    ctx.strokeStyle = chosen ? '#ffcf54' : '#3a332b';
    ctx.lineWidth = chosen ? 3.8 : 2;
    ctx.beginPath();
    ctx.roundRect(x, cy, w, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(x + 12, cy + 12, 56, cardH - 24, 8);
    ctx.fill();

    ctx.font = '900 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(choice.key, x + 40, cy + cardH * 0.5 - 10);
    ctx.font = '800 11px "Trebuchet MS", sans-serif';
    ctx.fillText('PICK', x + 40, cy + cardH * 0.5 + 19);

    const tx = x + 82;
    ctx.fillStyle = accent;
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(choice.badge, tx, cy + 23);

    if (chosen) {
      ctx.fillStyle = '#d93829';
      ctx.strokeStyle = '#ffdf6b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(x + w - 122, cy + 12, 108, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff9e6';
      ctx.fillText(`ACTIVE · [${choice.key}]`, x + w - 68, cy + 24.5);
      ctx.textAlign = 'left';
    }

    ctx.fillStyle = '#181412';
    ctx.font = '900 24px Georgia, serif';
    ctx.fillText(choice.title, tx, cy + 51);

    ctx.fillStyle = '#382f28';
    ctx.font = '700 13.5px "Trebuchet MS", sans-serif';
    ctx.fillText(choice.summary, tx, cy + 78);

    const pillW = Math.floor((w - 104) / 3);
    choice.metrics.forEach((m, mi) => {
      const px = tx + mi * (pillW + 8);
      const py = cy + cardH - 58;
      const isGood = m.tone === 'good';
      ctx.fillStyle = isGood ? '#194a34' : '#7d2018';
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, 44, 8);
      ctx.fill();

      ctx.font = '800 11px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#ede4d2';
      ctx.textAlign = 'center';
      ctx.fillText(m.label, px + pillW * 0.5, py + 13);

      ctx.font = '900 19px "Trebuchet MS", sans-serif';
      ctx.fillStyle = isGood ? '#96fcb9' : '#ffb8ac';
      ctx.fillText(m.val, px + pillW * 0.5, py + 31);
    });

    match.uiHitboxes.push({ id: `dilemma-${idx}`, x, y: cy, w, h: cardH });
  });
}
