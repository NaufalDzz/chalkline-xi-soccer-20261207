// Match clock (00:00 -> 90:00 + stoppage, plus Extra-Time 120' & Penalties if tied),
// 65' tactical dilemma trigger, trophy lift, confetti physics, and Match Grade.

import { recordFinalResult } from '../data/cup-dilemmas.js';
import { resetBallCenter } from './ball-flight.js';

const MATCH_MINUTES_PER_SEC = 0.62;

export function stepMatchClock(match, dt, events) {
  if (match.phase === 'goal') {
    match.goalCelebrationTimer = Math.max(0, match.goalCelebrationTimer - dt);
    if (match.goalCelebrationTimer === 0) events.push({ type: 'kickoff-reset' });
    return;
  }
  if (match.phase !== 'play') return;

  const prevMin = Math.floor(match.clockMinutes);
  match.clockMinutes += dt * MATCH_MINUTES_PER_SEC;
  const currMin = Math.floor(match.clockMinutes);

  if (!match.dilemmaResolved && match.clockMinutes >= 65 && !match.isShotPreview) {
    match.phase = 'dilemma';
    events.push({ type: 'dilemma-open' });
    return;
  }
  if (currMin !== prevMin && currMin % 5 === 0 && currMin <= 120) {
    match.staminaHistory.push({ min: currMin, home: Math.round(match.lineStamina), away: Math.round(match.awayLineStamina) });
  }

  const endLimit = match.inExtraTime ? 120 + match.stoppageMinutes : 90 + match.stoppageMinutes;
  if (match.clockMinutes >= endLimit) {
    if (!match.inExtraTime && match.scoreHome === match.scoreAway) {
      match.inExtraTime = true;
      match.clockMinutes = 90;
      match.bannerText = 'EXTRA TIME · 30 MIN';
      match.bannerTimer = 2.6;
      events.push({ type: 'dilemma-open' });
      return;
    }
    const pens = match.scoreHome === match.scoreAway ? resolvePenaltyShootout(match) : null;
    match.penaltyResult = pens;
    match.clockMinutes = match.inExtraTime ? 120 : 90;
    match.phase = 'fulltime';
    match.trophyLift = true;
    spawnGoalConfetti(match, 0, true);
    recordFinalResult(match.cup, match.ladder, match.scoreHome, match.scoreAway, pens);
    events.push({ type: 'fulltime' });
  }
}

function resolvePenaltyShootout(match) {
  const edge = (match.stats.homeXG >= match.stats.awayXG ? 1 : 0) + (match.triangle.completedTriangles >= 3 ? 1 : 0);
  return { home: edge > 0 ? 5 : 4, away: edge > 0 ? 4 : 3 };
}

export function handleMatchEvents(match, events, audio, onKickoffReset) {
  for (const ev of events) {
    if (ev.type === 'pass' && audio) audio.playKick(0.55);
    if (ev.type === 'triangle' && audio) audio.playTriangleChime(ev.chain);
    if (ev.type === 'shot') { match.crowdExcitement = Math.min(0.88, match.crowdExcitement + 0.35); if (audio) audio.playKick(1.0); }
    if (ev.type === 'woodwork' && audio) audio.playWoodwork();
    if (ev.type === 'save' && audio) audio.playCrowdSwell(0.45);
    if (ev.type === 'dilemma-open' && audio) audio.playWhistle('short');
    if (ev.type === 'fulltime' && audio) audio.playWhistle('full');

    if (ev.type === 'goal') {
      if (ev.scoringTeam === 0) match.scoreHome += 1; else match.scoreAway += 1;
      if (match.activeShotRecord) match.activeShotRecord.goal = true;
      match.phase = 'goal';
      match.goalCelebrationTimer = 3.2;
      match.crowdExcitement = 1.0;
      match.netRipple[ev.side] = 1.0;
      match.netRipple.hitY = ev.y;
      match.netRipple.hitZ = ev.z;
      const club = ev.scoringTeam === 0 ? match.homeClub : match.awayClub;
      match.goalBanner = {
        team: ev.scoringTeam, clubShort: club.short,
        scorer: match.activeShotRecord ? match.activeShotRecord.scorer : '#10 FENWICK',
        minute: Math.max(1, Math.floor(match.clockMinutes)),
        peakZ: match.activeShotRecord ? match.activeShotRecord.peakZ : 2.6,
        curlDeg: match.activeShotRecord ? match.activeShotRecord.curlDeg : 36,
        chain: match.activeShotRecord ? match.activeShotRecord.chain : 3,
      };
      spawnGoalConfetti(match, ev.scoringTeam, false);
      if (audio) { audio.playNetSwish(); audio.playCrowdSwell(1.0); audio.playWhistle('goal'); }
    }
    if (ev.type === 'kickoff-reset') {
      match.phase = 'play';
      match.goalBanner = null;
      resetBallCenter(match.ball);
      if (onKickoffReset) onKickoffReset();
    }
  }
}

export function spawnGoalConfetti(match, team, isTrophy = false) {
  const palette = isTrophy ? ['#f8c642','#fff4cc','#e64533','#ffffff','#ffd966','#f79f44']
    : team === 0 ? ['#e64533','#f7eedc','#f5be48','#ff7b52','#fff7e8']
    : ['#224ea1','#ebbd4b','#e2ecff','#5d92eb','#fff7e8'];
  match.confetti = [];
  const count = isTrophy ? 150 : 140;
  for (let i = 0; i < count; i++) {
    match.confetti.push({
      x: ((i * 89 + (i % 7) * 31) % 1240) + 20,
      y: isTrophy ? 36 + ((i * 37) % 340) : 60 + ((i * 53) % 520),
      vx: (((i * 19) % 11) - 5) * 18,
      vy: (isTrophy ? 16 : 12) + (i % 28),
      rot: i * 0.47, vrot: ((i % 9) - 4) * 2.6,
      w: 8 + (i % 7), h: 4 + (i % 4), color: palette[i % palette.length],
    });
  }
}

export function updateConfetti(match, dt) {
  for (const c of match.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 10 * dt;
    c.rot += c.vrot * dt;
    if (c.y > 820) c.y = 40;
  }
}

export function formatMatchClock(clockMinutes, stoppageMinutes, inExtraTime = false) {
  const cap = inExtraTime ? 120 : 90;
  if (clockMinutes >= cap && stoppageMinutes > 0) {
    const m = Math.floor(clockMinutes - cap);
    const s = Math.floor(((clockMinutes - cap) - m) * 60);
    return { main: `${cap}:00`, extra: `+${m}:${String(s).padStart(2, '0')}` };
  }
  const m = Math.floor(Math.min(cap, clockMinutes));
  const s = Math.floor((clockMinutes - Math.floor(clockMinutes)) * 60);
  return { main: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, extra: '' };
}

export function computeMatchGrade(match) {
  const raw = 70 + (match.scoreHome - match.scoreAway) * 9 + match.triangle.completedTriangles * 3.5 + (match.stats.homeXG - match.stats.awayXG) * 6;
  if (raw >= 92) return { grade: 'A+', verdict: 'CHALKLINE MASTERCLASS' };
  if (raw >= 84) return { grade: 'A', verdict: 'CLINICAL TRIANGLE PLAY' };
  if (raw >= 75) return { grade: 'B+', verdict: 'COMPOSED CUP VICTORY' };
  if (raw >= 66) return { grade: 'B', verdict: 'HARD-FOUGHT DISPLAY' };
  return { grade: 'C+', verdict: 'LINE FATIGUE EXPOSED' };
}
