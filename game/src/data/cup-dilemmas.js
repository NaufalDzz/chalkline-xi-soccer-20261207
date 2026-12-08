// CHALKLINE XI V3 — 32-Club Continental Cup, 2-Div Table, & 65' Touchline Gamble.

export function createCupBracket() {
  return {
    title: '32-CLUB CONTINENTAL CUP · FINAL', clubCount: 32, roundIndex: 4,
    r32Path: [['R32','FROST','2-0',true],['R16','MILL','3-0',true],['QF','SOLAR','2-1',true],['SF','IRON','3-2',true],['FINAL','HARBOR','LIVE',false]]
      .map(([stage, opp, score, done]) => ({ stage, opp, score, done })),
    finalMatch: { home: 'VALE', away: 'HARBOR', hScore: 1, aScore: 1, done: false, winner: null, pens: null },
  };
}

export function createLeagueLadder() {
  return {
    division: 'PREMIER (DIV 1 / 2)', matchday: 15, totalMatches: 30,
    rows: [['VALE',14,11,2,1,'+21',35],['HARBOR',14,11,1,2,'+18',34],['IRON',14,9,3,2,'+11',30],['SOLAR',14,8,3,3,'+9',27],['THORN',14,7,3,4,'+4',24],['KILN',14,6,4,4,'+2',22]]
      .map(([code, played, w, d, l, gd, pts]) => ({ code, played, w, d, l, gd, pts })),
  };
}

export function recordFinalResult(cup, ladder, hg, ag, pens = null) {
  const won = hg > ag || (hg === ag && (!pens || pens.home >= pens.away));
  cup.finalMatch = { home: 'VALE', away: 'HARBOR', hScore: hg, aScore: ag, done: true, winner: won ? 'VALE' : 'HARBOR', pens };
  if (cup.r32Path && cup.r32Path[4]) { cup.r32Path[4].score = pens ? `${hg}-${ag} (${pens.home}-${pens.away}p)` : `${hg}-${ag}`; cup.r32Path[4].done = true; }
  const v = ladder.rows.find((r) => r.code === 'VALE'), h = ladder.rows.find((r) => r.code === 'HARBOR');
  if (v && h && v.played < 15) {
    v.played = h.played = 15;
    if (hg > ag) { v.w++; v.pts += 3; h.l++; } else if (hg < ag) { h.w++; h.pts += 3; v.l++; } else { v.d++; v.pts++; h.d++; h.pts++; }
    const vg = parseInt(v.gd, 10) + (hg - ag), hb = parseInt(h.gd, 10) + (ag - hg);
    v.gd = vg >= 0 ? `+${vg}` : `${vg}`; h.gd = hb >= 0 ? `+${hb}` : `${hb}`;
    ladder.rows.sort((a, b) => b.pts - a.pts || parseInt(b.gd, 10) - parseInt(a.gd, 10));
  }
}

export const TOUCHLINE_DILEMMAS = [{
  id: 'minute-65-final', minute: 65, header: "65' TOUCHLINE GAMBLE · PICK 1 OF 3",
  choices: [
    { id: 'overload-pocket', key: 'A', badge: 'RISK ATTACK', title: 'OVERLOAD HALF-SPACE', formationIndex: 1, summary: 'Push #10 Fenwick into the right pocket to spark ×3 curled shots.', metrics: [{ label: '+xG', val: '+0.42', tone: 'good' }, { label: '+CURL', val: '+24%', tone: 'good' }, { label: '-STAM', val: '-18%', tone: 'risk' }], mods: { curlMult: 1.24, passAssist: 1.15, pressEfficiency: 1.05, staminaDelta: -18, counterRisk: 1.22, xgBoost: 0.42 } },
    { id: 'high-trap', key: 'B', badge: 'PRESS TRAP', title: 'SWARM PRESS TRAP', formationIndex: 0, summary: 'Double-press Harbor midfield build-up for instant wet-turf turnovers.', metrics: [{ label: 'WIN BALL', val: '+38%', tone: 'good' }, { label: 'PACE', val: '+18%', tone: 'good' }, { label: 'GAP', val: '+26%', tone: 'risk' }], mods: { curlMult: 1.08, passAssist: 1.05, pressEfficiency: 1.38, staminaDelta: -14, counterRisk: 1.26, xgBoost: 0.28 } },
    { id: 'fresh-legs', key: 'C', badge: 'FRESH LEGS', title: 'DOUBLE-PIVOT COUNTER', formationIndex: 2, summary: 'Protect backline, recover stamina, and spring direct lofted counters.', metrics: [{ label: 'STAM', val: '+24%', tone: 'good' }, { label: 'RISK', val: '-36%', tone: 'good' }, { label: 'CHAIN', val: '-12%', tone: 'risk' }], mods: { curlMult: 1.02, passAssist: 0.92, pressEfficiency: 0.88, staminaDelta: 24, counterRisk: 0.64, xgBoost: 0.14 } },
  ],
}];

export function applyTouchlineChoice(match, idx) {
  const ch = TOUCHLINE_DILEMMAS[0].choices[idx] || TOUCHLINE_DILEMMAS[0].choices[0];
  match.activeDilemmaChoice = ch; match.dilemmaResolved = true; match.homeFormationIndex = ch.formationIndex;
  match.tacticalMods = { ...ch.mods };
  for (const p of match.players) if (p.team === 0 && p.role !== 'GK') p.stamina = Math.max(18, Math.min(100, p.stamina + ch.mods.staminaDelta));
  match.lineStamina = Math.max(18, Math.min(100, match.lineStamina + ch.mods.staminaDelta));
  match.bannerText = `${ch.title} ACTIVE`; match.bannerTimer = 2.4;
  if (match.phase === 'dilemma' || match.phase === 'tactics') match.phase = 'play';
  return ch;
}
