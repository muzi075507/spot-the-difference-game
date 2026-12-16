// Canvas drawing primitives for Double Take. Every prop is a small vector
// illustration drawn from the object's position, size, colour and flip.

import { PANEL_W, PANEL_H } from './scenes.js';

export function drawBackdrop(ctx, theme) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, theme.sky[0]);
  grad.addColorStop(1, theme.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  ctx.fillStyle = theme.ground;
  const gy = theme.groundY * PANEL_H;
  ctx.beginPath();
  ctx.moveTo(0, gy + 14);
  ctx.quadraticCurveTo(PANEL_W * 0.3, gy - 16, PANEL_W * 0.55, gy + 6);
  ctx.quadraticCurveTo(PANEL_W * 0.8, gy + 22, PANEL_W, gy);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.closePath();
  ctx.fill();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function rect(ctx, x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); }
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
}

const DRAW = {
  sun(ctx, o) {
    ctx.strokeStyle = '#f6a609'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + o.phase;
      ctx.beginPath();
      ctx.moveTo(o.x + Math.cos(a) * o.size * 0.62, o.y + Math.sin(a) * o.size * 0.62);
      ctx.lineTo(o.x + Math.cos(a) * o.size * 0.88, o.y + Math.sin(a) * o.size * 0.88);
      ctx.stroke();
    }
    circle(ctx, o.x, o.y, o.size * 0.55, '#ffd23f');
    circle(ctx, o.x - o.size * 0.18, o.y - o.size * 0.08, 3.4, '#8a5a00');
    circle(ctx, o.x + o.size * 0.18, o.y - o.size * 0.08, 3.4, '#8a5a00');
    ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(o.x, o.y + o.size * 0.08, o.size * 0.24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  },
  moon(ctx, o) {
    circle(ctx, o.x, o.y, o.size * 0.55, '#f7ead1');
    circle(ctx, o.x + o.size * 0.34 * o.flip, o.y - o.size * 0.14, o.size * 0.46, 'rgba(20,24,60,0.92)');
    circle(ctx, o.x - o.size * 0.2, o.y + o.size * 0.18, o.size * 0.09, '#e3d3ae');
  },
  cloud(ctx, o) {
    const c = 'rgba(255,255,255,0.92)';
    ellipse(ctx, o.x, o.y, o.size * 0.62, o.size * 0.3, c);
    circle(ctx, o.x - o.size * 0.3, o.y - o.size * 0.14, o.size * 0.3, c);
    circle(ctx, o.x + o.size * 0.22, o.y - o.size * 0.22, o.size * 0.36, c);
  },
  tree(ctx, o) {
    rect(ctx, o.x - 4, o.y, 8, o.size * 0.55, '#7a4b21');
    circle(ctx, o.x, o.y - o.size * 0.34, o.size * 0.46, o.color);
    circle(ctx, o.x - o.size * 0.34, o.y - o.size * 0.1, o.size * 0.32, o.color);
    circle(ctx, o.x + o.size * 0.34, o.y - o.size * 0.1, o.size * 0.32, o.color);
    circle(ctx, o.x - o.size * 0.16, o.y - o.size * 0.3, 4, '#d64545');
    circle(ctx, o.x + o.size * 0.2, o.y - o.size * 0.12, 4, '#d64545');
  },
  pine(ctx, o) {
    rect(ctx, o.x - 4, o.y + o.size * 0.3, 8, o.size * 0.3, '#5d3a17');
    for (let i = 0; i < 3; i++) {
      const w = o.size * (0.62 - i * 0.16), y = o.y + o.size * (0.34 - i * 0.34);
      tri(ctx, o.x - w / 2, y, o.x + w / 2, y, o.x, y - o.size * 0.44, o.color);
    }
  },
  house(ctx, o) {
    const w = o.size, h = o.size * 0.72;
    rect(ctx, o.x - w / 2, o.y - h / 2, w, h, o.color);
    tri(ctx, o.x - w * 0.62, o.y - h / 2, o.x + w * 0.62, o.y - h / 2, o.x, o.y - h / 2 - o.size * 0.42, '#a63d2f');
    rect(ctx, o.x - 9, o.y + h / 2 - 30, 18, 30, '#6b4226');
    rect(ctx, o.x - w * 0.36, o.y - h * 0.28, 16, 16, '#ffe9a8');
    rect(ctx, o.x + w * 0.2, o.y - h * 0.28, 16, 16, '#ffe9a8');
    rect(ctx, o.x + w * 0.28, o.y - h / 2 - o.size * 0.34, 10, 22, '#8a8a8a');
  },
  flower(ctx, o) {
    ctx.strokeStyle = '#3e8e4f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.size * 0.7); ctx.lineTo(o.x, o.y); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + o.phase;
      circle(ctx, o.x + Math.cos(a) * o.size * 0.34, o.y + Math.sin(a) * o.size * 0.34, o.size * 0.3, o.color);
    }
    circle(ctx, o.x, o.y, o.size * 0.26, '#f6c453');
  },
  butterfly(ctx, o) {
    ellipse(ctx, o.x - o.size * 0.32, o.y - o.size * 0.18, o.size * 0.34, o.size * 0.24, o.color);
    ellipse(ctx, o.x + o.size * 0.32, o.y - o.size * 0.18, o.size * 0.34, o.size * 0.24, o.color);
    ellipse(ctx, o.x - o.size * 0.26, o.y + o.size * 0.22, o.size * 0.26, o.size * 0.2, o.color);
    ellipse(ctx, o.x + o.size * 0.26, o.y + o.size * 0.22, o.size * 0.26, o.size * 0.2, o.color);
    ellipse(ctx, o.x, o.y, 3.4, o.size * 0.42, '#333');
  },
  bird(ctx, o) {
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(o.x - o.size * 0.28, o.y, o.size * 0.3, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(o.x + o.size * 0.28, o.y, o.size * 0.3, Math.PI * 1.05, Math.PI * 1.85);
    ctx.stroke();
  },
  mushroom(ctx, o) {
    rect(ctx, o.x - o.size * 0.16, o.y, o.size * 0.32, o.size * 0.5, '#f3ead8');
    ctx.beginPath(); ctx.arc(o.x, o.y, o.size * 0.55, Math.PI, 0); ctx.closePath();
    ctx.fillStyle = o.color; ctx.fill();
    circle(ctx, o.x - o.size * 0.22, o.y - o.size * 0.24, 3.6, '#fff');
    circle(ctx, o.x + o.size * 0.18, o.y - o.size * 0.34, 3, '#fff');
  },
  boat(ctx, o) {
    tri(ctx, o.x - o.size * 0.55, o.y, o.x + o.size * 0.55, o.y, o.x + o.size * 0.36, o.y + o.size * 0.34, o.color);
    tri(ctx, o.x - o.size * 0.55, o.y, o.x - o.size * 0.36, o.y + o.size * 0.34, o.x + o.size * 0.36, o.y + o.size * 0.34, o.color);
    ctx.strokeStyle = '#5d3a17'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x, o.y - o.size * 0.85); ctx.stroke();
    tri(ctx, o.x + 3, o.y - o.size * 0.82, o.x + 3, o.y - 4, o.x + o.size * 0.5 * o.flip, o.y - 4, '#fdf6e3');
  },
  lighthouse(ctx, o) {
    const w = o.size * 0.34, h = o.size;
    for (let i = 0; i < 4; i++) rect(ctx, o.x - w / 2 + i * 1.5, o.y - h / 2 + (h / 4) * i, w - i * 3, h / 4, i % 2 ? '#f4f4f4' : '#c0392b');
    rect(ctx, o.x - w * 0.42, o.y - h / 2 - 16, w * 0.84, 16, '#2c3e50');
    circle(ctx, o.x, o.y - h / 2 - 8, 6, '#ffe9a8');
    tri(ctx, o.x, o.y - h / 2 - 8, o.x + o.size * 1.15 * o.flip, o.y - h / 2 - 34, o.x + o.size * 1.15 * o.flip, o.y - h / 2 + 18, 'rgba(255,233,168,0.35)');
  },
  wave(ctx, o) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(o.x - o.size * 0.26, o.y, o.size * 0.26, Math.PI, 0);
    ctx.arc(o.x + o.size * 0.26, o.y, o.size * 0.26, Math.PI, 0);
    ctx.stroke();
  },
  star(ctx, o) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2 + o.phase;
      const r = i % 2 ? o.size * 0.24 : o.size * 0.55;
      const px = o.x + Math.cos(a) * r, py = o.y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = '#ffe9a8'; ctx.fill();
  },
  building(ctx, o) {
    const w = o.size * 0.72, h = o.size * 1.5;
    rect(ctx, o.x - w / 2, o.y - h / 2, w, h, o.color);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      const lit = Math.sin(o.phase * 10 + r * 7 + c * 13) > -0.2;
      rect(ctx, o.x - w / 2 + 8 + c * (w / 3), o.y - h / 2 + 10 + r * (h / 5.4), 11, 13, lit ? '#ffe9a8' : 'rgba(255,255,255,0.16)');
    }
  },
  lamp(ctx, o) {
    ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(o.x, o.y + o.size * 0.5); ctx.lineTo(o.x, o.y - o.size * 0.42); ctx.stroke();
    circle(ctx, o.x, o.y - o.size * 0.5, o.size * 0.3, 'rgba(255,233,168,0.35)');
    circle(ctx, o.x, o.y - o.size * 0.5, o.size * 0.16, '#ffe9a8');
  },
  car(ctx, o) {
    const w = o.size * 1.25, h = o.size * 0.4;
    ctx.fillStyle = o.color;
    ctx.beginPath(); ctx.roundRect(o.x - w / 2, o.y - h / 2, w, h, 9); ctx.fill();
    ctx.beginPath(); ctx.roundRect(o.x - w * 0.3, o.y - h / 2 - h * 0.72, w * 0.58, h * 0.8, 8); ctx.fill();
    rect(ctx, o.x - w * 0.24, o.y - h / 2 - h * 0.6, w * 0.2, h * 0.52, '#cfe8ff');
    rect(ctx, o.x + w * 0.02, o.y - h / 2 - h * 0.6, w * 0.2, h * 0.52, '#cfe8ff');
    circle(ctx, o.x - w * 0.32, o.y + h / 2, o.size * 0.17, '#222');
    circle(ctx, o.x + w * 0.32, o.y + h / 2, o.size * 0.17, '#222');
    circle(ctx, o.x - w * 0.32, o.y + h / 2, o.size * 0.08, '#bbb');
    circle(ctx, o.x + w * 0.32, o.y + h / 2, o.size * 0.08, '#bbb');
  },
  planet(ctx, o) {
    circle(ctx, o.x, o.y, o.size * 0.5, o.color);
    ctx.strokeStyle = 'rgba(255,240,200,0.85)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(o.x, o.y + o.size * 0.08, o.size * 0.85, o.size * 0.26, -0.32 * o.flip, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, o.x - o.size * 0.16, o.y - o.size * 0.14, o.size * 0.12, 'rgba(0,0,0,0.18)');
  },
  rocket(ctx, o) {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(0.5 * o.flip);
    ellipse(ctx, 0, 0, o.size * 0.26, o.size * 0.52, '#eef2f5');
    tri(ctx, -o.size * 0.26, o.size * 0.18, -o.size * 0.55, o.size * 0.55, -o.size * 0.1, o.size * 0.45, '#d64545');
    tri(ctx, o.size * 0.26, o.size * 0.18, o.size * 0.55, o.size * 0.55, o.size * 0.1, o.size * 0.45, '#d64545');
    circle(ctx, 0, -o.size * 0.16, o.size * 0.15, '#7fc4e8');
    tri(ctx, -o.size * 0.14, o.size * 0.5, o.size * 0.14, o.size * 0.5, 0, o.size * 0.86, '#f6a609');
    ctx.restore();
  },
  crater(ctx, o) { ellipse(ctx, o.x, o.y, o.size * 0.55, o.size * 0.2, 'rgba(0,0,0,0.3)'); },
  comet(ctx, o) {
    const grad = ctx.createLinearGradient(o.x, o.y, o.x - o.size * 1.3 * o.flip, o.y - o.size * 0.7);
    grad.addColorStop(0, 'rgba(190,240,255,0.95)'); grad.addColorStop(1, 'rgba(190,240,255,0)');
    ctx.strokeStyle = grad; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.x - o.size * 1.3 * o.flip, o.y - o.size * 0.7); ctx.stroke();
    circle(ctx, o.x, o.y, o.size * 0.2, '#eaf9ff');
  },
  snowman(ctx, o) {
    circle(ctx, o.x, o.y + o.size * 0.3, o.size * 0.42, '#ffffff');
    circle(ctx, o.x, o.y - o.size * 0.28, o.size * 0.3, '#ffffff');
    tri(ctx, o.x, o.y - o.size * 0.28, o.x + o.size * 0.42 * o.flip, o.y - o.size * 0.2, o.x, o.y - o.size * 0.16, '#e67e22');
    circle(ctx, o.x - o.size * 0.1, o.y - o.size * 0.38, 3, '#222');
    circle(ctx, o.x + o.size * 0.1, o.y - o.size * 0.38, 3, '#222');
    rect(ctx, o.x - o.size * 0.24, o.y - o.size * 0.62, o.size * 0.48, 6, '#c0392b');
    rect(ctx, o.x - o.size * 0.16, o.y - o.size * 0.88, o.size * 0.32, o.size * 0.28, '#2c3e50');
  },
  flake(ctx, o) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI + o.phase;
      ctx.beginPath();
      ctx.moveTo(o.x - Math.cos(a) * o.size * 0.5, o.y - Math.sin(a) * o.size * 0.5);
      ctx.lineTo(o.x + Math.cos(a) * o.size * 0.5, o.y + Math.sin(a) * o.size * 0.5);
      ctx.stroke();
    }
  },
};

export function drawObject(ctx, o) {
  if (o.hidden) return;
  const fn = DRAW[o.kind];
  if (fn) fn(ctx, o);
}
