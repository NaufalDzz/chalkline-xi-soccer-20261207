// CHALKLINE XI V3 — Bootstrap, DPR scaling, 3D render pipeline, & 60 FPS match loop.

import { createMatchState, stepMatch } from './sim/match-engine.js';
import { updateBroadcastCamera } from './render/camera-3d.js';
import { drawStadium3D } from './render/stadium-3d.js';
import { drawPitch3D } from './render/pitch-3d.js';
import { drawChalkTriangle3D } from './render/chalk-triangle.js';
import { drawGoal3D } from './render/goal-net-3d.js';
import { drawPlayers3D } from './render/player-sprites-3d.js';
import { drawBall3D } from './render/ball-3d.js';
import { drawHoistedCup3D, drawTrophyPodiumBase3D, drawWeatherAndConfettiFX } from './render/weather-fx.js';
import { drawBroadcastHUD } from './render/hud-broadcast.js';
import { drawTacticsDock } from './render/tactics-dock.js';
import { drawFullTimeStrip } from './render/fulltime-strip.js';
import { createMatchAudio } from './audio/match-audio.js';
import { createInputController } from './input.js';
import { applyShotPreset } from './shots.js';

const W = 1280, H = 800;
const canvas = document.getElementById('pitch-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotParam = params.get('shot');
const seedParam = Number(params.get('seed') || 1) || 1;

const audio = createMatchAudio();
let match = createMatchState(seedParam, 'vale');
let currentCam = null;
let previewActive = Boolean(shotParam);
let loopRunning = false;
let lastTs = performance.now();

function startLoopIfNeeded() {
  if (loopRunning) return;
  loopRunning = true;
  lastTs = performance.now();
  requestAnimationFrame(loop);
}

function resetRematch() {
  previewActive = false;
  match = createMatchState(seedParam, match.stadium ? match.stadium.id : 'vale');
  audio.playWhistle('short');
  renderFrame(0.016);
  startLoopIfNeeded();
}

const input = createInputController(canvas, () => match, () => currentCam, resetRematch, audio);
if (shotParam) applyShotPreset(match, shotParam);

function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min((window.innerWidth || W) / W, (window.innerHeight || H) / H);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function renderFrame(dt = 0.016) {
  currentCam = updateBroadcastCamera(match, dt);
  drawStadium3D(ctx, match, currentCam, W, H);
  drawPitch3D(ctx, match, currentCam);
  drawChalkTriangle3D(ctx, match, currentCam);
  drawTrophyPodiumBase3D(ctx, match, currentCam);
  drawGoal3D(ctx, match, currentCam, 'left');
  if (match.ball && match.ball.inGoalSide === 'right') {
    drawGoal3D(ctx, match, currentCam, 'right');
    drawBall3D(ctx, match, currentCam);
    drawPlayers3D(ctx, match, currentCam);
  } else {
    drawPlayers3D(ctx, match, currentCam);
    drawGoal3D(ctx, match, currentCam, 'right');
    drawBall3D(ctx, match, currentCam);
  }
  drawHoistedCup3D(ctx, match, currentCam);
  drawWeatherAndConfettiFX(ctx, match, currentCam, W, H);
  drawBroadcastHUD(ctx, match, W, H);
  if (match.phase === 'dilemma' || match.phase === 'tactics') drawTacticsDock(ctx, match, W, H);
  else if (match.phase === 'fulltime') drawFullTimeStrip(ctx, match, W, H);
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);
renderFrame(0.016);
window.__CHALKLINE_MATCH__ = () => match;

function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  if (!previewActive) stepMatch(match, input, dt, audio);
  renderFrame(dt);
  requestAnimationFrame(loop);
}

if (!previewActive) startLoopIfNeeded();
