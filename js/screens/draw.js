// ===== 그림 그리기 (D-05) =====
// 펜, 색 8가지, 굵기 2가지, 지우개, 되돌리기, 전체 지우기. 손가락으로 그립니다. 건너뛸 수 있습니다.
// 저장할 때는 가로 800px WebP 그림으로 줄입니다.
import { h, nav } from '../core/router.js';
import { current, update } from '../diary.js';
import { stepFrame } from '../ui.js';

const W = 800, H = 560;
const COLORS = ['#3b2f2a', '#e0483e', '#f08a24', '#f2c230', '#4caf50', '#3a8fd9', '#8e5bd1', '#f28cb1'];
const SIZES = [{ label: '가늘게', w: 6 }, { label: '굵게', w: 16 }];
const PAPER = '#ffffff';

export const draw = {
  layout: { book: 'page', fill: true },
  async render() {
    const d = current();
    await update({ step: 'draw' });

    const canvas = h('canvas.paper', { width: W, height: H, 'aria-label': '그림판' });
    const ctx = canvas.getContext('2d');
    let strokes = [];          // [{ color, w, points: [[x,y]...] }]
    let base = null;           // 이어 그리기: 예전에 저장한 그림
    let color = COLORS[0], width = SIZES[0].w, erasing = false, drawing = null;

    function redraw() {
      ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
      if (base) ctx.drawImage(base, 0, 0, W, H);
      for (const s of strokes) paintStroke(s);
    }
    function paintStroke(s) {
      ctx.strokeStyle = s.color; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      const [x0, y0] = s.points[0];
      ctx.moveTo(x0, y0);
      if (s.points.length === 1) ctx.lineTo(x0 + 0.1, y0);
      for (const [x, y] of s.points.slice(1)) ctx.lineTo(x, y);
      ctx.stroke();
    }
    const pos = e => {
      const r = canvas.getBoundingClientRect();
      return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (H / r.height)];
    };

    canvas.addEventListener('pointerdown', e => {
      canvas.setPointerCapture(e.pointerId);
      drawing = { color: erasing ? PAPER : color, w: erasing ? 36 : width, points: [pos(e)] };
      strokes.push(drawing);
      paintStroke(drawing);
      changed();
    });
    canvas.addEventListener('pointermove', e => {
      if (!drawing) return;
      const p = pos(e);
      const [lx, ly] = drawing.points[drawing.points.length - 1];
      drawing.points.push(p);
      ctx.strokeStyle = drawing.color; ctx.lineWidth = drawing.w; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p[0], p[1]); ctx.stroke();
    });
    const end = () => { drawing = null; };
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);

    // ----- 도구 -----
    const colorBtns = COLORS.map(c => h('button.color-btn', {
      style: { background: c }, 'aria-label': '색 고르기',
      onclick: () => { color = c; erasing = false; syncTools(); },
    }));
    const sizeBtns = SIZES.map(s => h('button.tool-btn', {
      onclick: () => { width = s.w; erasing = false; syncTools(); },
    }, h('span.size-dot', { style: { width: s.w + 'px', height: s.w + 'px' } }), s.label));
    const eraser = h('button.tool-btn', { onclick: () => { erasing = true; syncTools(); } }, '🧽 지우개');
    const undo = h('button.tool-btn', { onclick: () => { strokes.pop(); redraw(); changed(); } }, '↩️ 되돌리기');
    // 실수로 지우지 않게 두 번 눌러야 지워집니다
    let wipeArmed = null;
    const wipe = h('button.tool-btn', { onclick: () => {
      if (isEmpty()) return;
      if (!wipeArmed) {
        wipe.textContent = '한 번 더 누르면 지워져요';
        wipe.classList.add('armed');
        wipeArmed = setTimeout(() => { wipeArmed = null; wipe.textContent = '🗑️ 모두 지우기'; wipe.classList.remove('armed'); }, 3000);
        return;
      }
      clearTimeout(wipeArmed); wipeArmed = null;
      wipe.textContent = '🗑️ 모두 지우기'; wipe.classList.remove('armed');
      strokes = []; base = null; redraw(); changed();
    } }, '🗑️ 모두 지우기');

    function syncTools() {
      colorBtns.forEach((b, i) => b.classList.toggle('selected', !erasing && COLORS[i] === color));
      sizeBtns.forEach((b, i) => b.classList.toggle('selected', !erasing && SIZES[i].w === width));
      eraser.classList.toggle('selected', erasing);
    }
    const isEmpty = () => !strokes.length && !base;
    function changed() {
      undo.disabled = !strokes.length;
      frame.nextBtn.textContent = isEmpty() ? '건너뛸래요 ▶' : '다음 ▶';
    }

    async function saveAndGo() {
      let blob = null;
      if (!isEmpty()) blob = await new Promise(ok => canvas.toBlob(ok, 'image/webp', 0.8));
      await update({ drawing: blob });
      nav.go('tomorrow');
    }

    const frame = stepFrame('draw', {
      body: [
        h('p.subtitle', '오늘 있었던 일을 그려 볼까?'),
        h('div.draw-wrap',
          h('div.toolbar', colorBtns),
          canvas,
          h('div.toolbar', sizeBtns, eraser, undo, wipe),
        ),
      ],
      next: saveAndGo,
    });

    redraw(); syncTools(); changed();
    if (d.drawing) {
      const img = new Image();
      img.onload = () => { base = img; redraw(); changed(); };
      img.src = URL.createObjectURL(d.drawing);
    }
    return frame;
  },
};
