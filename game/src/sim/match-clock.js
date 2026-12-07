// Match clock (00:00 -> 90:00 + stoppage), 65' tactical dilemma trigger,
// full-time transition, goal celebration events, confetti physics, and Match Grade.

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

  if (currMin !== prevMin && currMin % 5 === 0 && currMin <= 90) {
    match.staminaHistory.push({
      min: currMin,
      home: Math.round(match.lineStamina),
      away: Math.round(match.awayLineStamina),
    });
  }

  if (match.clockMinutes >= 90 + match.stoppageMinutes) {
    match.clockMinutes = 90;
    match.phase = 'fulltime';
    recordFinalResult(match.cup, match.ladder, match.scoreHome, match.scoreAway);
    events.push({ type: 'fulltime' });
  }
}

export function handleMatchEvents(match, events, audio, onKickoffReset) {
  for (const ev of events) {
    if (ev.type === 'pass' && audio) audio.playKick(0.55);
    if (ev.type === 'triangle' && audio) audio.playTriangleChime(ev.chain);
    if (ev.type === 'shot') {
      match.crowdExcitement = Math.min(0.8, match.crowdExcitement + 0.35);
      if (audio) audio.playKick(1.0);
    }
    if (ev.type === 'woodwork' && audio) audio.playWoodwork();
    if (ev.type === 'save' && audio) audio.playCrowdSwell(0.45);
    if (ev.type === 'dilemma-open' && audio) audio.playWhistle('short');
    if (ev.type === 'fulltime' && audio) audio.playWhistle('full');

    if (ev.type === 'goal') {
      if (ev.scoringTeam === 0) match.scoreHome += 1;
      else match.scoreAway += 1;
      if (match.activeShotRecord) match.activeShotRecord.goal = true;

      match.phase = 'goal';
      match.goalCelebrationTimer = 3.2;
      match.crowdExcitement = 1.0;
      match.netRipple[ev.side] = 1.0;
      match.netRipple.hitY = ev.y;
      match.netRipple.hitZ = ev.z;

      const club = ev.scoringTeam === 0 ? match.homeClub : match.awayClub;
      match.goalBanner = {
        team: ev.scoringTeam,
        clubShort: club.short,
        scorer: match.activeShotRecord ? match.activeShotRecord.scorer : '#9 Torrance',
        peakZ: match.activeShotRecord ? match.activeShotRecord.peakZ : 2.3,
        curlDeg: match.activeShotRecord ? match.activeShotRecord.curlDeg : 32,
        chain: match.activeShotRecord ? match.activeShotRecord.chain : 3,
      };
      spawnGoalConfetti(match, ev.scoringTeam);

      if (audio) {
        audio.playNetSwish();
        audio.playCrowdSwell(1.0);
        audio.playWhistle('goal');
      }
    }

    if (ev.type === 'kickoff-reset') {
      match.phase = 'play';
      match.goalBanner = null;
      resetBallCenter(match.ball);
      if (onKickoffReset) onKickoffReset();
    }
  }
}

export function spawnGoalConfetti(match, team) {
  const palette =
    team === 0
      ? ['#e64533', '#f7eedc', '#f5be48', '#ff7b52', '#fff7e8']
      : ['#224ea1', '#ebbd4b', '#e2ecff', '#5d92eb', '#fff7e8'];
  match.confetti = [];
  // Keep ticker-tape clustered along stadium terraces & goal wings (never over ad boards!)
  for (let i = 0; i < 126; i++) {
    const band = i % 4;
    let x = ((i * 79) % 1180) + 50;
    let y = 78 + ((i * 19) % 44);
    let vx = (((i * 17) % 9) - 4) * 14;
    let vy = 12 + (i % 24);
    if (band === 1) {
      y = 696 + ((i * 13) % 42);
      vy = -(16 + (i % 26));
    } else if (band === 2) {
      x = 12 + ((i * 11) % 66);
      y = 148 + ((i * 41) % 510);
      vx = 22 + (i % 34);
      vy = (((i * 7) % 9) - 4) * 12;
    } else if (band === 3) {
      x = 1196 + ((i * 13) % 72);
      y = 148 + ((i * 37) % 510);
      vx = -(22 + (i % 34));
      vy = (((i * 11) % 9) - 4) * 12;
    }
    match.confetti.push({
      x,
      y,
      vx,
      vy,
      rot: i * 0.43,
      vrot: ((i % 7) - 3) * 2.2,
      w: 9 + (i % 6),
      h: 4.5 + (i % 4),
      color: palette[i % palette.length],
    });
  }
}

export function updateConfetti(match, dt) {
  for (const c of match.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 12 * dt;
    c.rot += c.vrot * dt;
  }
}

export function formatMatchClock(clockMinutes, stoppageMinutes) {
  if (clockMinutes >= 90 && stoppageMinutes > 0) {
    const extraMin = Math.floor(clockMinutes - 90);
    const extraSec = Math.floor(((clockMinutes - 90) - extraMin) * 60);
    return { main: '90:00', extra: `+${extraMin}:${String(extraSec).padStart(2, '0')}` };
  }
  const mins = Math.floor(Math.min(90, clockMinutes));
  const secs = Math.floor((clockMinutes - Math.floor(clockMinutes)) * 60);
  return { main: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`, extra: '' };
}

export function computeMatchGrade(match) {
  const gd = match.scoreHome - match.scoreAway;
  const raw = 70 + gd * 9 + match.triangle.completedTriangles * 3.5 + (match.stats.homeXG - match.stats.awayXG) * 6;
  if (raw >= 92) return { grade: 'A+', verdict: 'CHALKLINE MASTERCLASS' };
  if (raw >= 84) return { grade: 'A', verdict: 'CLINICAL TRIANGLE PLAY' };
  if (raw >= 75) return { grade: 'B+', verdict: 'COMPOSED CUP VICTORY' };
  if (raw >= 66) return { grade: 'B', verdict: 'HARD-FOUGHT DISPLAY' };
  return { grade: 'C+', verdict: 'LINE FATIGUE EXPOSED' };
}
