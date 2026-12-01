// Sunpatch Garden — mouse and keyboard: turning clicks and keys into
// garden actions. It asks the world module to do the work and reports back.

import { CROPS } from './config.js';
import { harvestPlot, plantSeed, waterPlot } from './world.js';
import { plotAtPoint } from './render.js';

export function installInput(canvas, state, hooks) {
  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const point = toLocal(event);
    hooks.onMouseMove(point);
    hooks.onHover(plotAtPoint(point.x, point.y));
  });

  canvas.addEventListener('mouseleave', () => hooks.onHover(null));

  canvas.addEventListener('click', (event) => {
    const point = toLocal(event);
    const hit = plotAtPoint(point.x, point.y);
    if (!hit) return;
    let result;
    if (state.tool === 'water') {
      result = waterPlot(state, hit.bedIndex, hit.plotIndex, hooks.onWatered);
    } else if (state.tool === 'harvest') {
      result = harvestPlot(state, hit.bedIndex, hit.plotIndex);
    } else if (state.tool.startsWith('seed:')) {
      state.selectedSeed = state.tool.slice(5);
      result = plantSeed(state, hit.bedIndex, hit.plotIndex);
    }
    hooks.onAction(result);
  });

  document.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key === 'w') {
      state.tool = 'water';
      hooks.onToolChange();
    } else if (key === 'h') {
      state.tool = 'harvest';
      hooks.onToolChange();
    } else if (key === 'r') {
      hooks.onRefill();
    } else if (key === ' ' || key === 'enter') {
      event.preventDefault();
      hooks.onEndDay();
    } else if (key >= '1' && key <= String(CROPS.length)) {
      const crop = CROPS[Number(key) - 1];
      state.tool = `seed:${crop.id}`;
      state.selectedSeed = crop.id;
      hooks.onToolChange();
    }
  });
}
