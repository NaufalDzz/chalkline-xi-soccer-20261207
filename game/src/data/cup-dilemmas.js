// 16-Club Continental Cup bracket (R16 -> QF -> SF -> FINAL), Season Table,
// and 65' Touchline Gamble cards (PICK 1 OF 3) with concrete modifiers.

export function createCupBracket() {
  return {
    title: 'CONTINENTAL CUP · FINAL',
    clubCount: 16,
    roundIndex: 3,
    r16Path: [
      { stage: 'R16', opp: 'MILL', score: '3-0', done: true },
      { stage: 'QF', opp: 'SOLAR', score: '2-1', done: true },
      { stage: 'SF', opp: 'IRON', score: '3-2', done: true },
      { stage: 'FINAL', opp: 'HARBOR', score: 'LIVE', done: false },
    ],
    finalMatch: { home: 'VALE', away: 'HARBOR', hScore: 1, aScore: 1, done: false, winner: null },
  };
}

export function createLeagueLadder() {
  return {
    matchday: 15,
    totalMatches: 15,
    rows: [
      { code: 'VALE', played: 14, w: 11, d: 2, l: 1, gd: '+21', pts: 35 },
      { code: 'HARBOR', played: 14, w: 11, d: 1, l: 2, gd: '+18', pts: 34 },
      { code: 'IRON', played: 14, w: 9, d: 3, l: 2, gd: '+11', pts: 30 },
      { code: 'SOLAR', played: 14, w: 8, d: 3, l: 3, gd: '+9', pts: 27 },
      { code: 'THORN', played: 14, w: 7, d: 3, l: 4, gd: '+4', pts: 24 },
      { code: 'KILN', played: 14, w: 6, d: 4, l: 4, gd: '+2', pts: 22 },
    ],
  };
}

export function recordFinalResult(cup, ladder, homeGoals, awayGoals) {
  cup.finalMatch = { home: 'VALE', away: 'HARBOR', hScore: homeGoals, aScore: awayGoals, done: true, winner: homeGoals >= awayGoals ? 'VALE' : 'HARBOR' };
  if (cup.r16Path && cup.r16Path[3]) {
    cup.r16Path[3].score = `${homeGoals}-${awayGoals}`;
    cup.r16Path[3].done = true;
  }
  const vale = ladder.rows.find((r) => r.code === 'VALE');
  const harbor = ladder.rows.find((r) => r.code === 'HARBOR');
  if (vale && harbor && vale.played < 15) {
    vale.played = 15;
    harbor.played = 15;
    if (homeGoals > awayGoals) { vale.w += 1; vale.pts += 3; harbor.l += 1; }
    else if (homeGoals < awayGoals) { harbor.w += 1; harbor.pts += 3; vale.l += 1; }
    else { vale.d += 1; vale.pts += 1; harbor.d += 1; harbor.pts += 1; }
    const vGd = parseInt(vale.gd, 10) + (homeGoals - awayGoals);
    const hGd = parseInt(harbor.gd, 10) + (awayGoals - homeGoals);
    vale.gd = vGd >= 0 ? `+${vGd}` : `${vGd}`;
    harbor.gd = hGd >= 0 ? `+${hGd}` : `${hGd}`;
    ladder.rows.sort((a, b) => b.pts - a.pts || parseInt(b.gd, 10) - parseInt(a.gd, 10));
  }
}

export const TOUCHLINE_DILEMMAS = [{
  id: 'minute-65-final',
  minute: 65,
  header: "65' TOUCHLINE GAMBLE · PICK 1 OF 3",
  choices: [
    {
      id: 'overload-pocket', key: 'A', badge: 'RISK ATTACK', title: 'OVERLOAD HALF-SPACE', formationIndex: 1,
      summary: 'Push #10 Fenwick into the right pocket to spark ×3 curled shots.',
      metrics: [{ label: '+xG', val: '+0.42', tone: 'good' }, { label: '+CURL', val: '+24%', tone: 'good' }, { label: '-STAM', val: '-18%', tone: 'risk' }],
      mods: { curlMult: 1.24, passAssist: 1.15, pressEfficiency: 1.05, staminaDelta: -18, counterRisk: 1.22, xgBoost: 0.42 },
    },
    {
      id: 'high-trap', key: 'B', badge: 'PRESS TRAP', title: 'SWARM PRESS TRAP', formationIndex: 0,
      summary: 'Double-press Harbor midfield build-up for instant wet-turf turnovers.',
      metrics: [{ label: 'WIN BALL', val: '+38%', tone: 'good' }, { label: 'PACE', val: '+18%', tone: 'good' }, { label: 'GAP', val: '+26%', tone: 'risk' }],
      mods: { curlMult: 1.08, passAssist: 1.05, pressEfficiency: 1.38, staminaDelta: -14, counterRisk: 1.26, xgBoost: 0.28 },
    },
    {
      id: 'fresh-legs', key: 'C', badge: 'FRESH LEGS', title: 'DOUBLE-PIVOT COUNTER', formationIndex: 2,
      summary: 'Protect backline, recover stamina, and spring direct lofted counters.',
      metrics: [{ label: 'STAM', val: '+24%', tone: 'good' }, { label: 'RISK', val: '-36%', tone: 'good' }, { label: 'CHAIN', val: '-12%', tone: 'risk' }],
      mods: { curlMult: 1.02, passAssist: 0.92, pressEfficiency: 0.88, staminaDelta: 24, counterRisk: 0.64, xgBoost: 0.14 },
    },
  ],
}];

export function applyTouchlineChoice(match, choiceIndex) {
  const choice = TOUCHLINE_DILEMMAS[0].choices[choiceIndex] || TOUCHLINE_DILEMMAS[0].choices[0];
  match.activeDilemmaChoice = choice;
  match.dilemmaResolved = true;
  match.homeFormationIndex = choice.formationIndex;
  match.tacticalMods = { ...choice.mods };
  for (const p of match.players) {
    if (p.team === 0 && p.role !== 'GK') p.stamina = Math.max(18, Math.min(100, p.stamina + choice.mods.staminaDelta));
  }
  match.lineStamina = Math.max(18, Math.min(100, match.lineStamina + choice.mods.staminaDelta));
  match.bannerText = `${choice.title} ACTIVE`;
  match.bannerTimer = 2.4;
  if (match.phase === 'dilemma' || match.phase === 'tactics') match.phase = 'play';
  return choice;
}
