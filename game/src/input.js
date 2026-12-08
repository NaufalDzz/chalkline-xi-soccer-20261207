// Unified keyboard + mouse controller with 3D ground ray-casting aim, canvas hitbox
// routing for 4 live formations, 65' Touchline Gamble cards, player switch (Q/Tab),
// stadium venue cycling (V), and Full-Time Rematch (R).

import { applyTouchlineChoice } from './data/cup-dilemmas.js';
import { STADIUMS } from './data/stadiums.js';
import { unprojectGround } from './render/camera-3d.js';

export function createInputController(canvas, getMatch, getCamera, onRematch, audio) {
  const keys = new Set();
  const state = {
    moveX: 0,
    moveY: 0,
    shootHeld: false,
    passPressed: false,
    press: false,
    switchRequested: false,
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
      match.phase = match.phase === 'tactics' || match.phase === 'dilemma' ? 'play' : 'tactics';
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

    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) {
      ev.preventDefault();
    }

    if (ev.code === 'Digit1') state.formationRequest = 0;
    if (ev.code === 'Digit2') state.formationRequest = 1;
    if (ev.code === 'Digit3') state.formationRequest = 2;
    if (ev.code === 'Digit4') state.formationRequest = 3;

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
    if (ev.code === 'KeyV') {
      const idx = STADIUMS.findIndex((s) => s.id === match.stadium.id);
      match.stadium = STADIUMS[(idx + 1) % STADIUMS.length];
      return;
    }

    if (match.phase === 'dilemma' || match.phase === 'tactics') {
      if (ev.code === 'KeyA') applyTouchlineChoice(match, 0);
      if (ev.code === 'KeyB') applyTouchlineChoice(match, 1);
      if (ev.code === 'KeyC') applyTouchlineChoice(match, 2);
      return;
    }

    if (ev.code === 'KeyQ' || ev.code === 'Tab') {
      state.switchRequested = true;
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
    const cam = getCamera();
    if (!cam) return;
    const pt = toLogicalCoords(ev);
    const w = unprojectGround(pt.x, pt.y, cam);
    state.aimWorldX = w.x;
    state.aimWorldY = w.y;
    state.pointerActive = true;
  });

  canvas.addEventListener('mousedown', (ev) => {
    const match = getMatch();
    if (audio) audio.unlock();
    const pt = toLogicalCoords(ev);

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
