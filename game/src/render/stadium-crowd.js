// 4-sided warm terracotta-slate stadium terraces, corner floodlight towers,
// and hundreds of animated supporters who physically LEAP, wave bold team scarves,
// pop bright 4-point camera-flash starbursts, and erupt when the ball crosses the line.

const FAN_SEEDS = buildCrowdSeats();

function buildCrowdSeats() {
  const seats = [];
  for (let row = 0; row < 3; row++) {
    const y = 91 + row * 15;
    for (let x = 94; x <= 1186; x += 16) {
      const h = (Math.floor(x * 13) + row * 97) % 100;
      seats.push({
        x: x + (row % 2) * 7,
        y,
        team: x < 640 ? (h < 86 ? 0 : 2) : (h < 86 ? 1 : 2),
        phase: (x * 0.07 + row * 1.3) % 6.28,
        scarf: h % 2 === 0,
        flash: h % 7 === 0,
      });
    }
  }
  for (let row = 0; row < 2; row++) {
    const y = 699 + row * 21;
    for (let x = 100; x <= 1180; x += 17) {
      const h = (Math.floor(x * 17) + row * 53) % 100;
      seats.push({
        x: x + (row % 2) * 8,
        y,
        team: x < 640 ? (h < 86 ? 0 : 2) : (h < 86 ? 1 : 2),
        phase: (x * 0.09 + row * 1.9) % 6.28,
        scarf: h % 2 === 0,
        flash: h % 8 === 0,
      });
    }
  }
  for (let col = 0; col < 3; col++) {
    const x = 18 + col * 21;
    for (let y = 148; y <= 676; y += 18) {
      const h = (Math.floor(y * 11) + col * 71) % 100;
      seats.push({
        x,
        y: y + (col % 2) * 7,
        team: h < 92 ? 0 : 2,
        phase: (y * 0.08 + col * 1.5) % 6.28,
        scarf: h % 2 === 0,
        flash: h % 6 === 0,
      });
    }
  }
  for (let col = 0; col < 3; col++) {
    const x = 1220 + col * 21;
    for (let y = 148; y <= 676; y += 18) {
      const h = (Math.floor(y * 19) + col * 61) % 100;
      seats.push({
        x,
        y: y + (col % 2) * 7,
        team: h < 92 ? 1 : 2,
        phase: (y * 0.08 + col * 1.7) % 6.28,
        scarf: h % 2 === 0,
        flash: h % 7 === 0,
      });
    }
  }
  return seats;
}

export function drawStadiumTerraces(ctx, match, W, H) {
  const isGoal = match.phase === 'goal' || match.crowdExcitement > 0.72;
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, isGoal ? '#3d241c' : '#2a201c');
  bg.addColorStop(0.22, isGoal ? '#4c2e24' : '#3a2c26');
  bg.addColorStop(0.82, '#2d2420');
  bg.addColorStop(1, '#1c1715');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Architectural terrace concrete blocks
  ctx.fillStyle = isGoal ? '#593d32' : '#473831';
  ctx.fillRect(82, 78, W - 164, 58);
  ctx.fillRect(82, 684, W - 164, 58);
  ctx.fillRect(6, 134, 72, 554);
  ctx.fillRect(W - 78, 134, 72, 554);

  // Celebratory golden-vermilion terrace glow surge on GOAL (readable even at 256x160!)
  if (isGoal) {
    const northGlow = ctx.createLinearGradient(0, 74, 0, 140);
    northGlow.addColorStop(0, 'rgba(255, 206, 94, 0.42)');
    northGlow.addColorStop(1, 'rgba(217, 56, 41, 0.14)');
    ctx.fillStyle = northGlow;
    ctx.fillRect(82, 76, W - 164, 62);

    const westGlow = ctx.createLinearGradient(0, 0, 82, 0);
    westGlow.addColorStop(0, 'rgba(255, 198, 92, 0.36)');
    westGlow.addColorStop(1, 'rgba(217, 56, 41, 0.08)');
    ctx.fillStyle = westGlow;
    ctx.fillRect(6, 134, 74, 554);
  }

  ctx.strokeStyle = 'rgba(20, 14, 12, 0.45)';
  ctx.lineWidth = 2;
  for (const ry of [96, 114, 132, 704, 724]) {
    ctx.beginPath();
    ctx.moveTo(82, ry);
    ctx.lineTo(W - 82, ry);
    ctx.stroke();
  }

  const excite = match.crowdExcitement;
  const scoringTeam = match.goalBanner ? match.goalBanner.team : 0;
  const t = match.time;

  for (const fan of FAN_SEEDS) {
    const celebrate = isGoal && (fan.team === scoringTeam || fan.team === 2);
    const jumpAmp = celebrate ? 15.5 : 1.4 + excite * 3.8;
    const bounce = Math.abs(Math.sin(t * (celebrate ? 9.5 : 2.6) + fan.phase)) * jumpAmp;
    const fx = fan.x;
    const fy = fan.y - bounce;

    let shirt = '#d7ccb8';
    let scarfCol = '#ffdf6b';
    if (fan.team === 0) {
      shirt = fan.scarf ? '#e63d2d' : '#f7edd6';
      scarfCol = fan.phase > 3.1 ? '#ffdf6b' : '#fff8e8';
    } else if (fan.team === 1) {
      shirt = fan.scarf ? '#1d4996' : '#e8bd4c';
      scarfCol = '#dce8ff';
    } else {
      shirt = '#807062';
    }

    // Shoulders & head (scaled bold so crowd reads strongly at 256x160!)
    ctx.fillStyle = shirt;
    ctx.beginPath();
    ctx.ellipse(fx, fy + 4, celebrate ? 6.6 : 5.6, celebrate ? 5.2 : 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e6c19e';
    ctx.beginPath();
    ctx.arc(fx, fy - 2, celebrate ? 3.7 : 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Raised arms & BOLD waving scarves overhead on GOAL eruption!
    if (celebrate && fan.scarf) {
      const wave = Math.sin(t * 14 + fan.phase) * 5;
      ctx.strokeStyle = scarfCol;
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(fx - 10, fy - 9 + wave * 0.4);
      ctx.quadraticCurveTo(fx, fy - 17 - wave * 0.5, fx + 10, fy - 9 - wave * 0.4);
      ctx.stroke();
    } else if (celebrate) {
      ctx.strokeStyle = shirt;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy + 1);
      ctx.lineTo(fx - 8, fy - 9);
      ctx.moveTo(fx + 5, fy + 1);
      ctx.lineTo(fx + 8, fy - 9);
      ctx.stroke();
    }

    // Crisp 4-point camera-flash starbursts across stands on GOAL!
    if (isGoal && fan.flash && Math.sin(t * 11 + fan.phase * 3) > 0.15) {
      drawStarFlash(ctx, fx, fy - 6, 14);
    }
  }

  // 4 Corner Floodlight Towers with intense warm surge on goals
  const towers = [
    [34, 88],
    [W - 34, 88],
    [34, 712],
    [W - 34, 712],
  ];
  for (const [tx, ty] of towers) {
    const bloomR = isGoal ? 128 : 74;
    const halo = ctx.createRadialGradient(tx, ty, 4, tx, ty, bloomR);
    halo.addColorStop(0, isGoal ? 'rgba(255, 246, 200, 0.88)' : 'rgba(255, 224, 152, 0.46)');
    halo.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(tx, ty, bloomR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#332d2b';
    ctx.fillRect(tx - 10, ty - 7, 20, 14);
    ctx.fillStyle = '#fff9de';
    for (let lx = -6; lx <= 6; lx += 6) {
      ctx.beginPath();
      ctx.arc(tx + lx, ty, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawStarFlash(ctx, x, y, r) {
  const fl = ctx.createRadialGradient(x, y, 1, x, y, r);
  fl.addColorStop(0, 'rgba(255, 255, 240, 0.98)');
  fl.addColorStop(0.45, 'rgba(255, 232, 150, 0.55)');
  fl.addColorStop(1, 'rgba(255, 232, 150, 0)');
  ctx.fillStyle = fl;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 252, 234, 0.95)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.7, y);
  ctx.lineTo(x + r * 0.7, y);
  ctx.moveTo(x, y - r * 0.7);
  ctx.lineTo(x, y + r * 0.7);
  ctx.stroke();
}

export function drawGoalConfetti(ctx, match) {
  if (!match.confetti || match.confetti.length === 0) return;
  if (match.phase !== 'goal' && match.crowdExcitement < 0.6) return;
  for (const c of match.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.color;
    ctx.fillRect(-c.w * 0.5, -c.h * 0.5, c.w, c.h);
    ctx.restore();
  }
}
