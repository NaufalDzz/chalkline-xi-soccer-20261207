// CHALKLINE XI — Main bootstrap, responsive DPR canvas scaling, deterministic shot
// routing, and live 60 FPS match loop.

import { createMatchState, stepMatch } from './sim/match-engine.js';
import { getPitchViewport, drawPitchAndChalk } from './render/pitch-chalk.js';
import { drawStadiumTerraces, drawGoalConfetti } from './render/stadium-crowd.js';
import { drawBothGoals } from './render/goal-net.js';
import { drawAllPlayers } from './render/player-kits.js';
import { drawChalkTriangles } from './render/pass-comet.js';
import { drawBallAndArc } from './render/ball-arc.js';
import { drawMatchHUD } from './render/hud-scoreboard.js';
import { drawTacticsOverlay } from './render/tactics-overlay.js';
import { drawFullTimeDebrief } from './render/debrief-charts.js';
import { createMatchAudio } from './audio/match-audio.js';
import { createInputController } from './input.js';
import { applyShotPreset } from './shots.js';

const LOGICAL_W = 1280;
const LOGICAL_H = 800;

const canvas = document.getElementById('pitch-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed') || 1) || 1;

const audio = createMatchAudio();
let match = createMatchState(seedParam);

function resetRematch() {
  match = createMatchState(seedParam);
  audio.playWhistle('short');
}

const input = createInputController(canvas, () => match, resetRematch, audio);

if (shotParam) {
  applyShotPreset(match, shotParam);
}

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const vw = window.innerWidth || LOGICAL_W;
  const vh = window.innerHeight || LOGICAL_H;
  const scale = Math.min(vw / LOGICAL_W, vh / LOGICAL_H);
  const cssW = Math.round(LOGICAL_W * scale);
  const cssH = Math.round(LOGICAL_H * scale);
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  canvas.width = Math.round(LOGICAL_W * dpr);
  canvas.height = Math.round(LOGICAL_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderFrame() {
  const vp = getPitchViewport();
  drawStadiumTerraces(ctx, match, LOGICAL_W, LOGICAL_H);
  drawPitchAndChalk(ctx, match, vp);
  drawChalkTriangles(ctx, match, vp);
  drawAllPlayers(ctx, match, vp);
  drawBothGoals(ctx, match, vp);
  drawBallAndArc(ctx, match, vp);
  drawGoalConfetti(ctx, match);
  drawMatchHUD(ctx, match, LOGICAL_W, LOGICAL_H);

  if (match.phase === 'dilemma' || match.phase === 'tactics') {
    drawTacticsOverlay(ctx, match, LOGICAL_W, LOGICAL_H);
  } else if (match.phase === 'fulltime') {
    drawFullTimeDebrief(ctx, match, LOGICAL_W, LOGICAL_H);
  }
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Render immediately on first frame so static screenshot captures are deterministic
renderFrame();

// Expose tiny debug hook for automated browser testing (non-network, local only)
window.__CHALKLINE_MATCH__ = () => match;

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  if (!shotParam) {
    stepMatch(match, input, dt, audio);
  }
  renderFrame();
  requestAnimationFrame(loop);
}

if (!shotParam) {
  requestAnimationFrame(loop);
}
