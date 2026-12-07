// Unified keyboard + mouse controller with canvas UI hitbox routing for formations,
// 65' Touchline Tactical Decision Cards, Tactics/Cup modal, and Full-Time Rematch.

import { applyTouchlineChoice } from './data/cup-dilemmas.js';
import { getPitchViewport } from './render/pitch-chalk.js';

export function createInputController(canvas, getMatch, onRematch, audio) {
  const keys = new Set();
  const state = {
    moveX: 0,
    moveY: 0,
    shootHeld: false,
    passPressed: false,
    press: false,
    formationRequest: null,
    aimWorldX: 90,
    aimWorldY: 34,
    pointerActive: false,
  };

  function recomputeAxes() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    state.moveX = x;
    state.moveY = y;
    state.press = keys.has('KeyK') || keys.has('KeyE');
  }

  function toLogicalCoords(ev) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / Math.max(1, rect.width);
    const scaleY = 800 / Math.max(1, rect.height);
    return {
      x: (ev.clientX - rect.left) * scaleX,
      y: (ev.clientY - rect.top) * scaleY,
    };
  }

  function handleHitbox(match, hitId) {
    if (hitId === 'open-tactics') {
      match.phase = match.phase === 'tactics' ? 'play' : 'tactics';
      return true;
    }
    if (hitId === 'close-tactics') {
      match.phase = 'play';
      return true;
    }
    if (hitId === 'rematch') {
      onRematch();
      return true;
    }
    if (hitId.startsWith('form-')) {
      match.homeFormationIndex = Number(hitId.slice(5));
      return true;
    }
    if (hitId.startsWith('dilemma-')) {
      applyTouchlineChoice(match, Number(hitId.slice(8)));
      return true;
    }
    return false;
  }

  window.addEventListener('keydown', (ev) => {
    const match = getMatch();
    if (audio) audio.unlock();

    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
      ev.preventDefault();
    }

    if (ev.code === 'Digit1') state.formationRequest = 0;
    if (ev.code === 'Digit2') state.formationRequest = 1;
    if (ev.code === 'Digit3') state.formationRequest = 2;
    if (ev.code === 'KeyP') {
      match.phase = match.phase === 'tactics' || match.phase === 'dilemma' ? 'play' : 'tactics';
      return;
    }
    if (ev.code === 'KeyR') {
      onRematch();
      return;
    }
    if (ev.code === 'KeyM' && audio) {
      audio.toggleMute();
      return;
    }

    // Quick keyboard selection for 65' Touchline Decision Cards (A / B / C)
    if (match.phase === 'dilemma' || match.phase === 'tactics') {
      if (ev.code === 'KeyA') applyTouchlineChoice(match, 0);
      if (ev.code === 'KeyB') applyTouchlineChoice(match, 1);
      if (ev.code === 'KeyC') applyTouchlineChoice(match, 2);
      return;
    }

    keys.add(ev.code);
    if (ev.code === 'Space') state.shootHeld = true;
    if (ev.code === 'KeyJ' || ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') {
      state.passPressed = true;
    }
    recomputeAxes();
  });

  window.addEventListener('keyup', (ev) => {
    keys.delete(ev.code);
    if (ev.code === 'Space') state.shootHeld = false;
    recomputeAxes();
  });

  canvas.addEventListener('mousemove', (ev) => {
    const pt = toLogicalCoords(ev);
    const vp = getPitchViewport();
    const w = vp.toWorld(pt.x, pt.y);
    state.aimWorldX = w.x;
    state.aimWorldY = w.y;
    state.pointerActive = true;
  });

  canvas.addEventListener('mousedown', (ev) => {
    const match = getMatch();
    if (audio) audio.unlock();
    const pt = toLogicalCoords(ev);

    // Check UI hitboxes first
    for (const box of match.uiHitboxes || []) {
      if (pt.x >= box.x && pt.x <= box.x + box.w && pt.y >= box.y && pt.y <= box.y + box.h) {
        if (handleHitbox(match, box.id)) return;
      }
    }

    if (match.phase !== 'play') return;
    if (ev.button === 0) state.shootHeld = true;
    if (ev.button === 2) state.passPressed = true;
  });

  window.addEventListener('mouseup', (ev) => {
    if (ev.button === 0) state.shootHeld = false;
  });

  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  return state;
}
