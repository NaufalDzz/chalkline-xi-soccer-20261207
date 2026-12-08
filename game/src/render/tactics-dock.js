// Compact right-docked translucent 65' TOUCHLINE GAMBLE panel (right 33% only so left
// 66%+ remains a live rain-slicked floodlit stadium!) + bold bottom-left scale strip.

import { TOUCHLINE_DILEMMAS } from '../data/cup-dilemmas.js';

export function drawTacticsDock(ctx, match, width, height) {
  const dilemma = TOUCHLINE_DILEMMAS[0];
  const dockW = 418;
  const dockX = width - dockW - 18;
  const dockY = 16;
  const dockH = height - 32;

  ctx.save();
  drawScaleStrip(ctx, 18, height - 52, dockX - 36);

  const bg = ctx.createLinearGradient(dockX, dockY, dockX, dockY + dockH);
  bg.addColorStop(0, 'rgba(11, 20, 36, 0.90)');
  bg.addColorStop(1, 'rgba(9, 15, 28, 0.94)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(dockX, dockY, dockW, dockH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(118, 186, 255, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f8c84b';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText("65' TOUCHLINE GAMBLE", dockX + 18, dockY + 18);

  ctx.fillStyle = '#a8d1ff';
  ctx.font = '800 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText('PICK 1 OF 3  ·  PRESS [A / B / C] OR CLICK', dockX + 18, dockY + 44);

  const closeX = dockX + dockW - 114;
  ctx.fillStyle = 'rgba(217, 54, 38, 0.94)';
  ctx.beginPath();
  ctx.roundRect(closeX, dockY + 16, 98, 30, 7);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('RESUME [P]', closeX + 49, dockY + 31.5);
  match.uiHitboxes.push({ id: 'close-tactics', x: closeX, y: dockY + 16, w: 98, h: 30 });

  const cardX = dockX + 16;
  const cardW = dockW - 32;
  const cardH = 192;
  const firstY = dockY + 76;

  dilemma.choices.forEach((choice, idx) => {
    const cy = firstY + idx * (cardH + 16);
    const isSel = match.activeDilemmaChoice && match.activeDilemmaChoice.id === choice.id;
    const accent = idx === 0 ? '#e64735' : idx === 1 ? '#f5b83d' : '#32ba7c';

    ctx.fillStyle = isSel ? 'rgba(250, 240, 215, 0.98)' : 'rgba(247, 242, 230, 0.96)';
    ctx.beginPath();
    ctx.roundRect(cardX, cy, cardW, cardH, 11);
    ctx.fill();
    ctx.strokeStyle = isSel ? '#f8c84b' : accent;
    ctx.lineWidth = isSel ? 3 : 2;
    ctx.stroke();

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(cardX + 12, cy + 14, 44, 44, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(choice.key, cardX + 34, cy + 37);

    ctx.fillStyle = accent;
    ctx.font = '900 11.5px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(choice.badge, cardX + 68, cy + 14);

    ctx.fillStyle = '#141821';
    ctx.font = '900 19px "Trebuchet MS", sans-serif';
    ctx.fillText(choice.title, cardX + 68, cy + 31);

    ctx.fillStyle = '#2d3545';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    wrapWords(choice.summary, 42).slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cardX + 14, cy + 72 + li * 18));

    const chipW = (cardW - 40) / 3;
    choice.metrics.forEach((m, mi) => {
      const mx = cardX + 12 + mi * (chipW + 8);
      const my = cy + 122;
      ctx.fillStyle = m.tone === 'good' ? '#124f38' : '#7d1e1e';
      ctx.beginPath();
      ctx.roundRect(mx, my, chipW, 54, 7);
      ctx.fill();
      ctx.fillStyle = m.tone === 'good' ? '#92f7c8' : '#ffc0bb';
      ctx.font = '800 11px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(m.label, mx + chipW * 0.5, my + 8);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 19px "Trebuchet MS", sans-serif';
      ctx.fillText(m.val, mx + chipW * 0.5, my + 26);
    });

    match.uiHitboxes.push({ id: `dilemma-${idx}`, x: cardX, y: cy, w: cardW, h: cardH });
  });

  const footY = firstY + 3 * (cardH + 16) + 4;
  ctx.fillStyle = 'rgba(120, 186, 255, 0.16)';
  ctx.beginPath();
  ctx.roundRect(cardX, footY, cardW, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#e4f2ff';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WET TURF · HIGH PRESS TURNOVER ZONE · STAMINA 52%', cardX + cardW * 0.5, footY + 24);
  ctx.restore();
}

function wrapWords(text, maxChars) {
  const out = [];
  let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > maxChars && line) {
      out.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) out.push(line);
  return out;
}

function drawScaleStrip(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(10, 18, 34, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 38, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(116, 184, 255, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#f2f8ff';
  ctx.font = '900 15.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('11v11 SQUADS  ·  16 CLUBS  ·  4 STADIUMS  ·  18 PLAYS  ·  CUP & SEASON', x + w * 0.5, y + 19.5);
  ctx.restore();
}
