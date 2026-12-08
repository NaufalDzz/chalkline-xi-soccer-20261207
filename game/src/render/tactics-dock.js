// CHALKLINE XI V3 — Dark-smoked-glass 30% right-docked 65' TOUCHLINE GAMBLE TV card.

import { TOUCHLINE_DILEMMAS } from '../data/cup-dilemmas.js';
import { box, txt } from './draw-utils.js';

export function drawTacticsDock(ctx, match, w, h) {
  const dil = TOUCHLINE_DILEMMAS[0], dW = 374, dX = w - dW - 14, dY = 14, dH = h - 28;
  ctx.save();
  box(ctx, 14, h - 48, dX - 28, 34, 9, 'rgba(9,17,32,0.86)', 'rgba(116,188,255,0.56)', 1.4);
  txt(ctx, '11v11  ·  32 CLUBS  ·  6 STADIUMS  ·  8 FORMATIONS  ·  24 PLAYS  ·  CUP & SEASON', 14 + (dX - 28) * 0.5, h - 30.5, 13.5, '#eef6ff', 'center');

  const bg = ctx.createLinearGradient(dX, dY, dX, dY + dH);
  bg.addColorStop(0, 'rgba(9,17,32,0.90)'); bg.addColorStop(1, 'rgba(6,12,24,0.95)');
  box(ctx, dX, dY, dW, dH, 13, bg, 'rgba(116,190,255,0.62)', 1.8);
  txt(ctx, "65' TOUCHLINE GAMBLE", dX + 16, dY + 15, 19, '#ffd85c', 'left', 'top');
  txt(ctx, 'PICK 1 OF 3  ·  [A / B / C] OR CLICK', dX + 16, dY + 40, 11.5, '#a4d0ff', 'left', 'top', 800);

  const cX = dX + dW - 102;
  box(ctx, cX, dY + 14, 88, 28, 7, 'rgba(217,54,38,0.94)');
  txt(ctx, 'RESUME [P]', cX + 44, dY + 28.5, 11, '#ffffff', 'center');
  match.uiHitboxes.push({ id: 'close-tactics', x: cX, y: dY + 14, w: 88, h: 28 });

  const cardX = dX + 14, cardW = dW - 28, cardH = 196, firstY = dY + 68, glyphs = ['↗','⚡','⛨'];
  dil.choices.forEach((ch, idx) => {
    const cy = firstY + idx * (cardH + 14), sel = match.activeDilemmaChoice && match.activeDilemmaChoice.id === ch.id;
    const acc = idx === 0 ? '#f55846' : idx === 1 ? '#f8c346' : '#38d48b';
    const cBg = ctx.createLinearGradient(cardX, cy, cardX + cardW, cy + cardH);
    cBg.addColorStop(0, sel ? 'rgba(36,52,80,0.98)' : 'rgba(18,32,56,0.94)'); cBg.addColorStop(1, 'rgba(10,19,36,0.96)');
    box(ctx, cardX, cy, cardW, cardH, 10, cBg, sel ? '#ffd85c' : acc, sel ? 2.6 : 1.7);
    box(ctx, cardX + 4, cy + 12, 5, cardH - 24, 3, acc);
    box(ctx, cardX + 16, cy + 14, 42, 42, 8, acc);
    txt(ctx, ch.key, cardX + 37, cy + 35.5, 23, idx === 1 ? '#17140d' : '#ffffff', 'center');
    txt(ctx, `${glyphs[idx]} ${ch.badge}`, cardX + 68, cy + 13, 11.5, acc, 'left', 'top');
    txt(ctx, ch.title, cardX + 68, cy + 29, 18.5, '#ffffff', 'left', 'top');
    wrapWords(ch.summary, 38).slice(0, 2).forEach((ln, li) => txt(ctx, ln, cardX + 18, cy + 68 + li * 17, 12.5, '#cce0f8', 'left', 'top', 700));

    const chipW = (cardW - 44) / 3;
    ch.metrics.forEach((m, mi) => {
      const mx = cardX + 16 + mi * (chipW + 7), my = cy + 122, good = m.tone === 'good';
      box(ctx, mx, my, chipW, 56, 7, good ? 'rgba(18,116,78,0.95)' : 'rgba(146,30,34,0.95)', good ? 'rgba(128,250,194,0.65)' : 'rgba(255,146,138,0.65)', 1.3);
      txt(ctx, m.label, mx + chipW * 0.5, my + 12, 10.5, good ? '#b4ffdc' : '#ffd2cd', 'center');
      txt(ctx, m.val, mx + chipW * 0.5, my + 37, 21, '#ffffff', 'center');
    });
    match.uiHitboxes.push({ id: `dilemma-${idx}`, x: cardX, y: cy, w: cardW, h: cardH });
  });

  const fY = firstY + 3 * (cardH + 14) + 2;
  box(ctx, cardX, fY, cardW, 44, 8, 'rgba(116,188,255,0.16)', 'rgba(116,188,255,0.36)', 1);
  txt(ctx, `WET TURF · PRESS TRAP ACTIVE · STAMINA ${Math.round(match.lineStamina || 52)}%`, cardX + cardW * 0.5, fY + 22, 12, '#e8f4ff', 'center', 'middle', 800);
  ctx.restore();
}

function wrapWords(text, max) {
  const out = []; let ln = '';
  for (const w of text.split(' ')) { if ((ln + ' ' + w).trim().length > max && ln) { out.push(ln); ln = w; } else ln = (ln + ' ' + w).trim(); }
  if (ln) out.push(ln);
  return out;
}
