// Bold +40% scaled athletic 6v6 player silhouettes with high-contrast kits
// (Vermilion & Cream Hoops vs Cobalt & Gold Sash), kicking follow-through,
// outstretched diving keepers, stamina rings, and red-amber active press traps.

export function drawAllPlayers(ctx, match, vp) {
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) {
    drawPlayer(ctx, match, vp, p);
  }
}

function drawPlayer(ctx, match, vp, p) {
  const club = p.team === 0 ? match.homeClub : match.awayClub;
  const pos = vp.toScreen(p.x, p.y, 0);
  const isControlled = p.id === match.controlledId && match.phase === 'play';
  const isTarget = p.id === match.highlightedTargetId && match.phase === 'play';
  const isDiving = p.role === 'GK' && p.diveTimer > 0.04;

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 22, 14, 0.46)';
  ctx.beginPath();
  ctx.ellipse(pos.x, pos.y + 11, isDiving ? 32 : 18.5, isDiving ? 10 : 8.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Per-player stamina ring under boots (bold emerald -> amber -> crimson drain!)
  if (p.role !== 'GK') {
    const frac = Math.max(0.08, p.stamina / 100);
    const ringCol =
      p.stamina > 58 ? '#68eb8c' : p.stamina > 36 ? '#f8c448' : '#ff4d3b';
    ctx.strokeStyle = 'rgba(12, 18, 14, 0.65)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 10, 23, 12.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = ringCol;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 10, 23, 12.2, 0, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * frac);
    ctx.stroke();
  }

  // Controlled player golden halo
  if (isControlled) {
    ctx.strokeStyle = '#ffdf6b';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 10, 28, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Active Press pulsing red-amber trap ring + low-stamina press tag
  if (p.isPressing) {
    ctx.save();
    ctx.strokeStyle = '#ff5b42';
    ctx.lineWidth = 3.2;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y + 10, 28, 15, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    if (p.stamina < 40 && match.phase === 'play') {
      const txt = `PRESS · ${Math.round(p.stamina)}% STAM`;
      ctx.font = '800 10.5px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(txt).width + 14;
      ctx.fillStyle = 'rgba(84, 20, 16, 0.92)';
      ctx.strokeStyle = '#ff7b61';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(pos.x - tw * 0.5, pos.y + 24, tw, 19, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffd5cc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, pos.x, pos.y + 33.5);
    }
    ctx.restore();
  }

  // Highlighted pass-receiver lead chevron
  if (isTarget && match.ball.ownerId === match.controlledId) {
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y - 42);
    ctx.lineTo(pos.x - 7, pos.y - 52);
    ctx.lineTo(pos.x + 7, pos.y - 52);
    ctx.closePath();
    ctx.fill();
  }

  // Athletic body silhouette (+40% larger for instant 768x480 readability!)
  ctx.save();
  ctx.translate(pos.x, pos.y - 6);
  if (isDiving) {
    ctx.rotate((p.diveDir || 1) * 1.18);
    ctx.translate(0, -5);
  } else if (p.kickAnim > 0.05) {
    ctx.rotate(p.team === 0 ? -0.14 : 0.14);
  } else if (p.slumped) {
    ctx.translate(0, 4);
  }

  const primary = p.role === 'GK' ? club.gkPrimary : club.primary;
  const secondary = p.role === 'GK' ? club.gkSecondary : club.secondary;
  const stride = Math.sin(p.stridePhase) * 5.2;

  // Striding / kicking legs & cleats
  ctx.strokeStyle = '#181514';
  ctx.lineWidth = 5.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (p.kickAnim > 0.05) {
    const dir = p.team === 0 ? 1 : -1;
    ctx.moveTo(-4, 7);
    ctx.lineTo(-7, 17);
    ctx.moveTo(4, 7);
    ctx.lineTo(dir * 16, 10);
  } else {
    ctx.moveTo(-5.5, 7);
    ctx.lineTo(-6.5 - stride * 0.45, 17 + stride * 0.4);
    ctx.moveTo(5.5, 7);
    ctx.lineTo(6.5 + stride * 0.45, 17 - stride * 0.4);
  }
  ctx.stroke();

  // Shorts
  ctx.fillStyle = club.shorts;
  ctx.beginPath();
  ctx.roundRect(-11.5, 2, 23, 9.5, 3.5);
  ctx.fill();

  // Broad athletic sleeves & arms
  if (!isDiving && !p.celebrating) {
    ctx.strokeStyle = primary;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-13, -11);
    ctx.lineTo(-17, -1 + stride * 0.35);
    ctx.moveTo(13, -11);
    ctx.lineTo(17, -1 - stride * 0.35);
    ctx.stroke();
  }

  // Jersey torso with unmistakable Hoops (VALE) or Sash (HARBOR)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-15, -17, 30, 22, 7.5);
  ctx.clip();
  ctx.fillStyle = primary;
  ctx.fillRect(-16, -18, 32, 24);

  if (p.role !== 'GK' && club.pattern === 'hoops') {
    ctx.fillStyle = secondary;
    ctx.fillRect(-16, -12.5, 32, 5.2);
    ctx.fillRect(-16, -2.5, 32, 5.0);
  } else if (p.role !== 'GK' && club.pattern === 'sash') {
    ctx.strokeStyle = secondary;
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo(-14, -17);
    ctx.lineTo(14, 7);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#141110';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-15, -17, 30, 22, 7.5);
  ctx.stroke();

  // Raised celebratory arms or outstretched diving keeper gloves!
  if (p.celebrating) {
    ctx.strokeStyle = primary;
    ctx.lineWidth = 5.0;
    ctx.beginPath();
    ctx.moveTo(-13, -13);
    ctx.lineTo(-22, -30);
    ctx.moveTo(13, -13);
    ctx.lineTo(22, -30);
    ctx.stroke();
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.arc(-22, -31, 3.6, 0, Math.PI * 2);
    ctx.arc(22, -31, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (isDiving) {
    // Outstretched goalkeeper arms with bold dark outline connecting straight to gloves!
    ctx.lineCap = 'round';
    for (const [lw, col] of [[9.2, '#141110'], [5.8, primary]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(-11, -12);
      ctx.lineTo(-16, -29);
      ctx.moveTo(11, -12);
      ctx.lineTo(16, -29);
      ctx.stroke();
    }
    ctx.fillStyle = '#fffdf2';
    ctx.strokeStyle = '#141110';
    ctx.lineWidth = 1.8;
    for (const gx of [-16, 16]) {
      ctx.beginPath();
      ctx.arc(gx, -31, 5.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Head & hair crown
  const headY = p.slumped ? -20 : -23;
  ctx.fillStyle = p.skin;
  ctx.beginPath();
  ctx.arc(0, headY, 8.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#141110';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = p.hair;
  ctx.beginPath();
  ctx.arc(0, headY - 1.8, 7.4, Math.PI, Math.PI * 2);
  ctx.fill();

  // Big crisp high-contrast jersey number
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.4;
  ctx.strokeStyle = '#120f0e';
  ctx.strokeText(String(p.num), 0, -5.5);
  ctx.fillStyle = '#fffdf5';
  ctx.fillText(String(p.num), 0, -5.5);

  ctx.restore();
}
