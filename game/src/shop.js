// Sunpatch Garden — shop and basket panel: buying seeds, selling harvests.
// Builds its own DOM from the tuning data and re-renders on every change.

import { CROPS, cropById } from './config.js';
import { buySeeds, sellAllHarvest, sellHarvest } from './world.js';

export function buildShop(root, state, onChange) {
  const title = document.createElement('h2');
  title.textContent = '🛒 Seed Shop';
  root.appendChild(title);

  const note = document.createElement('p');
  note.className = 'hint';
  note.textContent = 'Seeds cost coins. Ripe crops sell for more — plant what the season loves.';
  root.appendChild(note);

  CROPS.forEach((crop) => {
    const row = document.createElement('div');
    row.className = 'shop-row';
    row.dataset.crop = crop.id;

    const label = document.createElement('span');
    label.className = 'shop-label';
    label.textContent = `${crop.emoji} ${crop.name}`;
    row.appendChild(label);

    const price = document.createElement('span');
    price.className = 'shop-price';
    price.textContent = `${crop.seedCost}c`;
    row.appendChild(price);

    const owned = document.createElement('span');
    owned.className = 'shop-owned';
    row.appendChild(owned);

    const buyOne = document.createElement('button');
    buyOne.textContent = 'Buy 1';
    buyOne.addEventListener('click', () => {
      const result = buySeeds(state, crop.id, 1);
      onChange(result.why);
    });
    row.appendChild(buyOne);

    const buyThree = document.createElement('button');
    buyThree.textContent = 'Buy 3';
    buyThree.addEventListener('click', () => {
      const result = buySeeds(state, crop.id, 3);
      onChange(result.why);
    });
    row.appendChild(buyThree);

    const plantBtn = document.createElement('button');
    plantBtn.className = 'plant-btn';
    plantBtn.textContent = 'Plant';
    plantBtn.addEventListener('click', () => {
      state.tool = `seed:${crop.id}`;
      state.selectedSeed = crop.id;
      onChange(`Holding ${crop.name} seeds — click a plot to plant.`);
    });
    row.appendChild(plantBtn);

    root.appendChild(row);
  });

  const basketTitle = document.createElement('h2');
  basketTitle.textContent = '🧺 Harvest Basket';
  root.appendChild(basketTitle);

  const basket = document.createElement('div');
  basket.className = 'basket';
  root.appendChild(basket);

  const sellAll = document.createElement('button');
  sellAll.className = 'sell-all';
  sellAll.textContent = 'Sell everything';
  sellAll.addEventListener('click', () => {
    const result = sellAllHarvest(state);
    onChange(result.why);
  });
  root.appendChild(sellAll);

  function refresh() {
    root.querySelectorAll('.shop-row').forEach((row) => {
      const crop = cropById(row.dataset.crop);
      const owned = row.querySelector('.shop-owned');
      owned.textContent = `own ${(state.seeds[crop.id] || 0)}`;
      const active = state.tool === `seed:${crop.id}`;
      row.querySelector('.plant-btn').classList.toggle('active', active);
    });
    const kinds = Object.keys(state.harvest).filter((id) => (state.harvest[id] || 0) > 0);
    basket.innerHTML = '';
    if (kinds.length === 0) {
      basket.textContent = 'Empty for now — harvest ripe crops to fill it.';
    }
    kinds.forEach((id) => {
      const crop = cropById(id);
      const line = document.createElement('div');
      line.className = 'basket-row';
      const text = document.createElement('span');
      text.textContent = `${crop.emoji} ${crop.name} ×${state.harvest[id]} — ${crop.sellPrice}c each`;
      line.appendChild(text);
      const sell = document.createElement('button');
      sell.textContent = 'Sell';
      sell.addEventListener('click', () => {
        const result = sellHarvest(state, id);
        onChange(result.why);
      });
      line.appendChild(sell);
      basket.appendChild(line);
    });
  }

  return { refresh };
}
