// Sunpatch Garden — canvas painter: sky, beds, plants, water and sparkle.
// It only draws what the state says; it never changes the game.

import { BED_COUNT, PLOTS_PER_BED, cropById } from './config.js';
import { currentSeason } from './state.js';

export const CANVAS_W = 960;
export const CANVAS_H = 560;

const BED_X = 56;
const BED_W = 848;
const BED_H = 104;
const BED_GAP = 30;
const BED_TOP = 132;
const PLOT_W = 188;
const PLOT_H = 72;
const PLOT_GAP = 22;

export function bedRect(bedIndex) {
  return { x: BED_X, y: BED_TOP + bedIndex * (BED_H + BED_GAP), w: BED_W, h: BED_H };
}

export function plotRect(bedIndex, plotIndex) {
  const bed = bedRect(bedIndex);
  return {
    x: bed.x + 16 + plotIndex * (PLOT_W + PLOT_GAP),
    y: bed.y + 16,
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let b = 0; b < BED_COUNT; b += 1) {
    for (let p = 0; p < PLOTS_PER_BED; p += 1) {
      const r = plotRect(b, p);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { bedIndex: b, plotIndex: p };
    }
  }
  return null;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawLeaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.5, size * 0.45, size * 0.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, rect, crop, stage, sway) {
  const cx = rect.x + rect.w / 2;
  const base = rect.y + rect.h - 10;
  if (stage === 1) {
    ctx.fillStyle = '#5b3a1e';
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 14 + i * 14, base - 4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const height = stage === 2 ? 16 : stage === 3 ? 30 : stage === 4 ? 42 : 50;
  const lean = Math.sin(sway) * 2;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, base);
  ctx.quadraticCurveTo(cx + lean, base - height * 0.6, cx + lean * 1.6, base - height);
  ctx.stroke();
  if (stage === 2) {
    drawLeaf(ctx, cx - 4, base - 10, 9, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 4, base - 12, 9, 0.7, crop.leaf);
    return;
  }
  drawLeaf(ctx, cx - 8, base - height * 0.45, 13, -0.9, crop.leaf);
  drawLeaf(ctx, cx + 8, base - height * 0.6, 13, 0.9, crop.leaf);
  drawLeaf(ctx, cx - 5, base - height * 0.8, 11, -0.5, crop.leaf);
  if (stage === 4) {
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 2; i += 1) {
      ctx.beginPath();
      ctx.arc(cx - 10 + i * 20, base - height - 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 5) {
    const glow = ctx.createRadialGradient(cx, base - height - 6, 2, cx, base - height - 6, 26);
    glow.addColorStop(0, 'rgba(255, 236, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 236, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 28, base - height - 34, 56, 56);
    ctx.fillStyle = crop.fruit;
    const spots = [[-14, -height - 2], [10, -height - 8], [0, -height - 16]];
    spots.forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(cx + dx, base + dy, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx + dx - 2.5, base + dy - 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
    });
  }
}

export function drawGarden(ctx, state, ui) {
  const season = currentSeason(state);
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, season.sky[0]);
  sky.addColorStop(1, season.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  ctx.fillStyle = season.id === 'winter' ? '#fff7cc' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(880, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  [[180, 52, 46], [330, 84, 34], [640, 44, 40]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 118, CANVAS_W, CANVAS_H - 118);
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 97) % CANVAS_W;
    const y = 130 + ((i * 53) % 400);
    ctx.fillRect(x, y, 3, 8);
  }

  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#2d4a22';
  ctx.fillText('🌱 Sunpatch Garden', 56, 52);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#3d5a33';
  ctx.fillText(`${season.emoji} ${season.name} · Day ${state.dayInSeason} · Year ${state.year}`, 56, 78);
  ctx.fillText('Click a plot to plant, water or harvest', 56, 100);

  state.beds.forEach((bed, bedIndex) => {
    const br = bedRect(bedIndex);
    ctx.fillStyle = '#8a5a33';
    roundRect(ctx, br.x - 6, br.y - 6, br.w + 12, br.h + 12, 14);
    ctx.fill();
    ctx.fillStyle = '#a9743f';
    roundRect(ctx, br.x, br.y, br.w, br.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fffdf4';
    roundRect(ctx, br.x + 4, br.y - 24, 62, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#2d4a22';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`Bed ${bedIndex + 1}`, br.x + 14, br.y - 11);
    bed.plots.forEach((plot, plotIndex) => {
      const r = plotRect(bedIndex, plotIndex);
      const moist = plot.moisture > 0;
      ctx.fillStyle = moist ? '#4a2f18' : '#6b4423';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + r.h * 0.5);
      ctx.lineTo(r.x + r.w - 8, r.y + r.h * 0.5);
      ctx.stroke();
      if (plot.cropId) {
        const crop = cropById(plot.cropId);
        const stage = plot.progress >= 1 ? 5 : 1 + Math.floor(plot.progress * 4);
        drawPlant(ctx, r, crop, stage, ui.time / 900 + plotIndex);
        if (stage === 5) {
          ctx.fillStyle = '#1d4d1f';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.fillText('READY ✓', r.x + 8, r.y + 16);
        } else if (moist) {
          ctx.fillStyle = '#7cc7ff';
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.fillText('💧 watered', r.x + 8, r.y + 16);
        }
      }
      if (ui.hover && ui.hover.bedIndex === bedIndex && ui.hover.plotIndex === plotIndex) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
        ctx.stroke();
      }
    });
  });

  ctx.fillStyle = '#5b8fd6';
  ctx.beginPath();
  ctx.arc(892, 526, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('WELL', 877, 530);
  ctx.fillStyle = '#2d4a22';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Refill the can at the well (R)', 700, 552);

  ui.droplets.forEach((drop) => {
    ctx.fillStyle = `rgba(90, 170, 255, ${drop.alpha})`;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  if (state.tool === 'water') {
    ctx.font = '28px system-ui, sans-serif';
    ctx.fillText('🚿', ui.mouse.x + 12, ui.mouse.y - 8);
  }
}
