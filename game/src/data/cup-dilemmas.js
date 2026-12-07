// 8-Club Knockout Cup bracket, 6-Match League Ladder, and 65' Touchline Tactical
// Decision Cards (PICK 1 OF 3) with concrete stamina, turnover, and xG modifiers.

export function createCupBracket() {
  return {
    title: 'CHALKLINE CUP · FINAL',
    roundIndex: 2,
    quarters: [
      { home: 'VALE', away: 'MILL', hScore: 2, aScore: 0, done: true, winner: 'VALE' },
      { home: 'KILN', away: 'REED', hScore: 2, aScore: 1, done: true, winner: 'KILN' },
      { home: 'HARBOR', away: 'SALT', hScore: 3, aScore: 1, done: true, winner: 'HARBOR' },
      { home: 'IRON', away: 'THORN', hScore: 1, aScore: 2, done: true, winner: 'THORN' },
    ],
    semis: [
      { home: 'VALE', away: 'KILN', hScore: 3, aScore: 2, done: true, winner: 'VALE' },
      { home: 'HARBOR', away: 'THORN', hScore: 2, aScore: 1, done: true, winner: 'HARBOR' },
    ],
    finalMatch: { home: 'VALE', away: 'HARBOR', hScore: 1, aScore: 1, done: false, winner: null },
  };
}

export function createLeagueLadder() {
  return {
    matchday: 6,
    totalMatches: 6,
    rows: [
      { code: 'VALE', played: 5, w: 4, d: 1, l: 0, gd: '+8', pts: 13 },
      { code: 'HARBOR', played: 5, w: 4, d: 0, l: 1, gd: '+7', pts: 12 },
      { code: 'THORN', played: 5, w: 3, d: 1, l: 1, gd: '+4', pts: 10 },
      { code: 'KILN', played: 5, w: 2, d: 2, l: 1, gd: '+2', pts: 8 },
      { code: 'IRON', played: 5, w: 2, d: 1, l: 2, gd: '-1', pts: 7 },
      { code: 'SALT', played: 5, w: 1, d: 1, l: 3, gd: '-5', pts: 4 },
    ],
  };
}

export function recordFinalResult(cup, ladder, homeGoals, awayGoals) {
  cup.finalMatch.hScore = homeGoals;
  cup.finalMatch.aScore = awayGoals;
  cup.finalMatch.done = true;
  cup.finalMatch.winner = homeGoals >= awayGoals ? 'VALE' : 'HARBOR';

  const vale = ladder.rows.find((r) => r.code === 'VALE');
  const harbor = ladder.rows.find((r) => r.code === 'HARBOR');
  if (vale && harbor && vale.played < 6) {
    vale.played = 6;
    harbor.played = 6;
    if (homeGoals > awayGoals) {
      vale.w += 1;
      vale.pts += 3;
      harbor.l += 1;
    } else if (homeGoals < awayGoals) {
      harbor.w += 1;
      harbor.pts += 3;
      vale.l += 1;
    } else {
      vale.d += 1;
      vale.pts += 1;
      harbor.d += 1;
      harbor.pts += 1;
    }
    const vGd = parseInt(vale.gd, 10) + (homeGoals - awayGoals);
    const hGd = parseInt(harbor.gd, 10) + (awayGoals - homeGoals);
    vale.gd = vGd >= 0 ? `+${vGd}` : `${vGd}`;
    harbor.gd = hGd >= 0 ? `+${hGd}` : `${hGd}`;
    ladder.rows.sort((a, b) => b.pts - a.pts || parseInt(b.gd, 10) - parseInt(a.gd, 10));
  }
}

export const TOUCHLINE_DILEMMAS = [
  {
    id: 'minute-65-final',
    minute: 65,
    header: "65' TOUCHLINE GAMBLE · PICK 1 OF 3",
    subhead: 'Harbor pushed their line to halfway. Commit shape for the final 25 minutes.',
    choices: [
      {
        id: 'overload-pocket',
        key: 'A',
        badge: 'RISK ATTACK',
        title: 'OVERLOAD HALF-SPACE',
        formationIndex: 1,
        patternId: 'half-space',
        summary: 'Push #10 Fenwick into the right pocket to trigger ×3 one-touch curlers.',
        metrics: [
          { label: 'SHOT xG', val: '+0.42', tone: 'good' },
          { label: 'CURL ARC', val: '+24%', tone: 'good' },
          { label: 'LINE STAMINA', val: '-18%', tone: 'risk' },
        ],
        mods: { curlMult: 1.24, passAssist: 1.15, pressEfficiency: 1.05, staminaDelta: -18, counterRisk: 1.22, xgBoost: 0.42 },
      },
      {
        id: 'high-trap',
        key: 'B',
        badge: 'PRESS GAMBLE',
        title: 'SWARM TOUCHLINE TRAP',
        formationIndex: 0,
        patternId: 'press-trap',
        summary: 'Double-press Harbor build-up for instant turnovers inside their third.',
        metrics: [
          { label: 'TURNOVERS', val: '+38%', tone: 'good' },
          { label: 'PRESS PACE', val: '+18%', tone: 'good' },
          { label: 'BACKLINE GAP', val: '+26%', tone: 'risk' },
        ],
        mods: { curlMult: 1.08, passAssist: 1.05, pressEfficiency: 1.38, staminaDelta: -14, counterRisk: 1.26, xgBoost: 0.28 },
      },
      {
        id: 'fresh-legs',
        key: 'C',
        badge: 'FRESH LEGS',
        title: 'DOUBLE-PIVOT COUNTER',
        formationIndex: 2,
        patternId: 'direct-switch',
        summary: 'Rest the backline, seal space behind, and spring direct breakaway curlers.',
        metrics: [
          { label: 'LINE STAMINA', val: '+24%', tone: 'good' },
          { label: 'COUNTER RISK', val: '-36%', tone: 'good' },
          { label: 'PASS CHAIN', val: '-12%', tone: 'risk' },
        ],
        mods: { curlMult: 1.02, passAssist: 0.92, pressEfficiency: 0.88, staminaDelta: 24, counterRisk: 0.64, xgBoost: 0.14 },
      },
    ],
  },
];

export function applyTouchlineChoice(match, choiceIndex) {
  const choice = TOUCHLINE_DILEMMAS[0].choices[choiceIndex] || TOUCHLINE_DILEMMAS[0].choices[0];
  match.activeDilemmaChoice = choice;
  match.dilemmaResolved = true;
  match.homeFormationIndex = choice.formationIndex;
  match.tacticalMods = { ...choice.mods };

  for (const p of match.players) {
    if (p.team === 0 && p.role !== 'GK') {
      p.stamina = Math.max(18, Math.min(100, p.stamina + choice.mods.staminaDelta));
    }
  }
  match.lineStamina = Math.max(18, Math.min(100, match.lineStamina + choice.mods.staminaDelta));
  match.bannerText = `${choice.title} ACTIVE`;
  match.bannerTimer = 2.4;
  if (match.phase === 'dilemma') match.phase = 'play';
  return choice;
}
