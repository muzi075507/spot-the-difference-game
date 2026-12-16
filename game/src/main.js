// Double Take — spot the difference. Two canvas panels, one honest picture
// and one with a handful of quiet lies. Click either panel to call a lie.

import { THEMES, PANEL_W, PANEL_H, buildScene, makeDifferences } from './scenes.js';
import { drawBackdrop, drawObject } from './draw.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const els = {
  level: document.getElementById('levelName'),
  found: document.getElementById('foundCount'),
  timer: document.getElementById('timer'),
  score: document.getElementById('score'),
  streak: document.getElementById('streak'),
  message: document.getElementById('message'),
  overlay: document.getElementById('overlay'),
  hint: document.getElementById('hintBtn'),
  next: document.getElementById('nextBtn'),
};
const GAP = 40; // divider between panels; canvas is 1120 = 540 + 40 + 540
const DIFFS = { easy: 5, normal: 7, hard: 10 };
const TIMES = { easy: 150, normal: 120, hard: 90 };

const params = new URLSearchParams(location.search);
const state = {
  level: Math.min(THEMES.length - 1, Math.max(0, Number(params.get('level') || 0))),
  difficulty: DIFFS[params.get('diff')] ? params.get('diff') : 'normal',
  score: 0, streak: 1, hints: 3, timeLeft: 0, playing: false,
  objects: [], mutated: [], diffs: [], marks: [], ripples: [], hintAt: null,
  seed: Number(params.get('seed') || 20261216),
  lastTick: 0,
};

// --- tiny WebAudio feedback, no assets -------------------------------------
let audio = null;
function beep(freq, dur = 0.12, type = 'sine') {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.14, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(gain).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration */ }
}

// --- level setup ------------------------------------------------------------
function startLevel(level, keepScore = true) {
  state.level = level;
  const theme = THEMES[level];
  const seed = state.seed + level * 104729 + Math.floor(Math.random() * (params.has('shot') ? 0 : 99991));
  state.objects = buildScene(theme, seed);
  const made = makeDifferences(state.objects, DIFFS[state.difficulty], seed);
  state.mutated = made.mutated;
  state.diffs = made.diffs;
  state.marks = [];
  state.ripples = [];
  state.hintAt = null;
  state.hints = 3;
  state.streak = 1;
  state.timeLeft = TIMES[state.difficulty];
  state.playing = true;
  if (!keepScore) state.score = 0;
  els.overlay.className = '';
  els.overlay.innerHTML = '';
  els.next.disabled = true;
  els.message.textContent = `Level ${level + 1}: ${theme.name}. ${state.diffs.length} differences are hiding.`;
  syncHud();
  draw();
}

function syncHud() {
  const found = state.diffs.filter((d) => d.found).length;
  els.level.textContent = `${state.level + 1} · ${THEMES[state.level].name}`;
  els.found.textContent = `${found} / ${state.diffs.length}`;
  const t = Math.max(0, Math.ceil(state.timeLeft));
  els.timer.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  els.timer.className = t <= 15 && state.playing ? 'low' : '';
  els.score.textContent = state.score;
  els.streak.textContent = `×${state.streak}`;
  els.hint.textContent = `Hint (${state.hints})`;
  els.hint.disabled = state.hints <= 0 || !state.playing;
}

// --- rendering ---------------------------------------------------------------
function drawPanel(objects, offsetX) {
  ctx.save();
  ctx.beginPath(); ctx.rect(offsetX, 20, PANEL_W, PANEL_H); ctx.clip();
  ctx.translate(offsetX, 20);
  drawBackdrop(ctx, THEMES[state.level]);
  for (const o of objects) drawObject(ctx, o);
  ctx.restore();
  ctx.strokeStyle = 'rgba(58,44,18,0.55)'; ctx.lineWidth = 2;
  ctx.strokeRect(offsetX, 20, PANEL_W, PANEL_H);
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#241a33';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  drawPanel(state.objects, 0);
  drawPanel(state.mutated, PANEL_W + GAP);
  // Found marks ring the spot on both pictures.
  for (const m of state.marks) {
    for (const off of [0, PANEL_W + GAP]) {
      ctx.strokeStyle = '#37d67a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(off + m.x, 20 + m.y, 30, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(off + m.x, 20 + m.y, 34, 0, Math.PI * 2); ctx.stroke();
    }
  }
  if (state.hintAt) {
    const pulse = 26 + Math.sin(Date.now() / 160) * 7;
    for (const off of [0, PANEL_W + GAP]) {
      ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.4; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(off + state.hintAt.x, 20 + state.hintAt.y, pulse, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const r of state.ripples) {
    ctx.strokeStyle = `rgba(255,90,80,${Math.max(0, r.alpha)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r.x - 9, r.y - 9); ctx.lineTo(r.x + 9, r.y + 9);
    ctx.moveTo(r.x + 9, r.y - 9); ctx.lineTo(r.x - 9, r.y + 9);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('ORIGINAL', PANEL_W / 2, 14);
  ctx.fillText('THE COPY', PANEL_W + GAP + PANEL_W / 2, 14);
}

// --- interaction --------------------------------------------------------------
canvas.addEventListener('click', (ev) => {
  if (!state.playing) return;
  const rect = canvas.getBoundingClientRect();
  const cx = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const cy = (ev.clientY - rect.top) * (canvas.height / rect.height) - 20;
  const px = cx > PANEL_W + GAP / 2 ? cx - PANEL_W - GAP : cx;
  if (px < 0 || px > PANEL_W || cy < 0 || cy > PANEL_H) return;
  const hit = state.diffs.find((d) => !d.found &&
    (Math.hypot(d.x - px, d.y - cy) < 42 || Math.hypot(d.origX - px, d.origY - cy) < 42));
  if (hit) {
    hit.found = true;
    state.marks.push({ x: hit.origX, y: hit.origY });
    const gained = 100 * state.streak;
    state.score += gained;
    state.streak = Math.min(5, state.streak + 1);
    state.hintAt = null;
    els.message.textContent = `Found it — ${hit.what}. +${gained} points.`;
    beep(660 + state.streak * 60);
    if (state.diffs.every((d) => d.found)) return winLevel();
  } else {
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.streak = 1;
    state.ripples.push({ x: cx, y: cy + 20, r: 12, alpha: 0.95 });
    els.message.textContent = 'Nope — that part is honest. −5 seconds.';
    beep(170, 0.18, 'triangle');
  }
  syncHud(); draw();
});

function winLevel() {
  state.playing = false;
  const bonus = Math.ceil(state.timeLeft) * 5;
  state.score += bonus;
  const last = state.level >= THEMES.length - 1;
  els.overlay.innerHTML = `<div class="card"><h2>${last ? '🏆 Every lie found!' : '🎉 Level clear!'}</h2>
    <p>All ${state.diffs.length} differences spotted with ${Math.ceil(state.timeLeft)}s to spare (+${bonus} time bonus).<br>
    Score so far: <b>${state.score}</b>${last ? '<br>You cleared all six scenes. Restart to reshuffle the lies.' : ''}</p></div>`;
  els.overlay.className = 'show';
  els.next.disabled = last;
  beep(880, 0.25); setTimeout(() => beep(1174, 0.3), 160);
  syncHud(); draw();
}

function loseLevel() {
  state.playing = false;
  const missed = state.diffs.filter((d) => !d.found);
  for (const d of missed) state.marks.push({ x: d.origX, y: d.origY });
  els.overlay.innerHTML = `<div class="card"><h2>⏰ Time's up</h2>
    <p>${missed.length} difference${missed.length === 1 ? '' : 's'} got away — ringed in green for you.<br>
    Score: <b>${state.score}</b>. Restart the level to try a fresh shuffle.</p></div>`;
  els.overlay.className = 'show';
  beep(220, 0.4, 'triangle');
  syncHud(); draw();
}

els.hint.addEventListener('click', () => {
  if (!state.playing || state.hints <= 0) return;
  const left = state.diffs.filter((d) => !d.found);
  if (!left.length) return;
  state.hints--;
  state.hintAt = left[Math.floor(Math.random() * left.length)];
  els.message.textContent = 'The dashed ring is warm… very warm.';
  setTimeout(() => { state.hintAt = null; draw(); }, 2600);
  syncHud(); draw();
});
document.getElementById('restartBtn').addEventListener('click', () => startLevel(state.level));
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'h' || ev.key === 'H') els.hint.click();
  if (ev.key === 'r' || ev.key === 'R') startLevel(state.level);
  if ((ev.key === 'Enter' || ev.key === ' ') && !els.next.disabled) els.next.click();
});
els.next.addEventListener('click', () => startLevel(Math.min(THEMES.length - 1, state.level + 1)));
document.querySelectorAll('#difficulty button').forEach((b) => {
  b.classList.toggle('active', b.dataset.diff === state.difficulty);
  b.addEventListener('click', () => {
    state.difficulty = b.dataset.diff;
    document.querySelectorAll('#difficulty button').forEach((x) => x.classList.toggle('active', x === b));
    startLevel(state.level, false);
  });
});

// --- clock + animation ---------------------------------------------------------
function frame(ts) {
  const dt = Math.min(0.1, (ts - state.lastTick) / 1000 || 0);
  state.lastTick = ts;
  if (state.playing) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) { state.timeLeft = 0; loseLevel(); }
    syncHud();
  }
  let dirty = !!state.hintAt;
  for (const r of state.ripples) { r.r += 90 * dt; r.alpha -= 1.6 * dt; dirty = true; }
  state.ripples = state.ripples.filter((r) => r.alpha > 0);
  if (dirty) draw();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=play|found|win|city|space pre-plays a scene so
// headless captures show the game mid-action instead of a fresh board.
const shot = params.get('shot');
if (shot === 'city') state.level = 2;
if (shot === 'space') state.level = 4;
startLevel(state.level, false);
if (shot === 'found' || shot === 'win') {
  const n = shot === 'win' ? state.diffs.length : Math.ceil(state.diffs.length / 2);
  state.diffs.slice(0, n).forEach((d, i) => {
    d.found = true;
    state.marks.push({ x: d.origX, y: d.origY });
    state.score += 100 * (i + 1);
  });
  state.streak = 4;
  state.timeLeft = 74;
  if (shot === 'win') winLevel(); else { syncHud(); draw(); }
}
requestAnimationFrame(frame);
