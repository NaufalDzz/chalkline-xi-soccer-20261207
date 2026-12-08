// Unified keyboard + mouse controller: 3D ground ray-cast aim, 8 formations (1-8),
// Touchline Gamble cards (A/B/C), lob (L), switch (Q/Tab), venue (V), & rematch (R).

import { applyTouchlineChoice } from './data/cup-dilemmas.js';
import { STADIUMS } from './data/stadiums.js';
import { unprojectGround } from './render/camera-3d.js';

export function createInputController(canvas, getMatch, getCamera, onRematch, audio) {
  const keys = new Set();
  const state = {
    moveX: 0, moveY: 0, shootHeld: false, lobHeld: false, passPressed: false,
    press: false, switchRequested: false, formationRequest: null,
    aimWorldX: 90, aimWorldY: 34, pointerActive: false,
  };

  function recomputeAxes() {
    state.moveX = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
    state.moveY = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
    state.press = keys.has('KeyK') || keys.has('KeyE');
  }

  function toLogicalCoords(ev) {
    const r = canvas.getBoundingClientRect();
    return { x: (ev.clientX - r.left) * (1280 / Math.max(1, r.width)), y: (ev.clientY - r.top) * (800 / Math.max(1, r.height)) };
  }

  function handleHitbox(match, id) {
    if (id === 'open-tactics') { match.phase = match.phase === 'tactics' || match.phase === 'dilemma' ? 'play' : 'tactics'; return true; }
    if (id === 'close-tactics') { match.phase = 'play'; return true; }
    if (id === 'rematch') { onRematch(); return true; }
    if (id.startsWith('form-')) { match.homeFormationIndex = Number(id.slice(5)); return true; }
    if (id.startsWith('dilemma-')) { applyTouchlineChoice(match, Number(id.slice(8))); return true; }
    return false;
  }

  window.addEventListener('keydown', (ev) => {
    const match = getMatch();
    if (audio) audio.unlock();
    if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(ev.code)) ev.preventDefault();
    if (ev.code >= 'Digit1' && ev.code <= 'Digit8') state.formationRequest = Number(ev.code.slice(5)) - 1;
    if (ev.code === 'KeyP') { match.phase = match.phase === 'tactics' || match.phase === 'dilemma' ? 'play' : 'tactics'; return; }
    if (ev.code === 'KeyR') { onRematch(); return; }
    if (ev.code === 'KeyM' && audio) { audio.toggleMute(); return; }
    if (ev.code === 'KeyV') { match.stadium = STADIUMS[(STADIUMS.findIndex((s) => s.id === match.stadium.id) + 1) % STADIUMS.length]; return; }
    if (match.phase === 'dilemma' || match.phase === 'tactics') {
      if (ev.code === 'KeyA') applyTouchlineChoice(match, 0);
      if (ev.code === 'KeyB') applyTouchlineChoice(match, 1);
      if (ev.code === 'KeyC') applyTouchlineChoice(match, 2);
      return;
    }
    if (ev.code === 'KeyQ' || ev.code === 'Tab') { state.switchRequested = true; return; }
    keys.add(ev.code);
    if (ev.code === 'Space') state.shootHeld = true;
    if (ev.code === 'KeyL') state.lobHeld = true;
    if (ev.code === 'KeyJ' || ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') state.passPressed = true;
    recomputeAxes();
  });

  window.addEventListener('keyup', (ev) => {
    keys.delete(ev.code);
    if (ev.code === 'Space') state.shootHeld = false;
    if (ev.code === 'KeyL') state.lobHeld = false;
    recomputeAxes();
  });

  canvas.addEventListener('mousemove', (ev) => {
    const cam = getCamera();
    if (!cam) return;
    const w = unprojectGround(toLogicalCoords(ev).x, toLogicalCoords(ev).y, cam);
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

  window.addEventListener('mouseup', (ev) => { if (ev.button === 0) state.shootHeld = false; });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());
  return state;
}
