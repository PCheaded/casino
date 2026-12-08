import { state } from '../main.js';

export function renderLottery(container) {
  container.innerHTML = `
    <h2 class="game-title">🎟 ЛОТЕРЕЯ 🎟</h2>
    <div style="text-align:center; margin-bottom:20px;">Выберите 3 числа от 1 до 20 (или доверьтесь случаю)</div>
    <div id="lottery-grid" style="display:grid; grid-template-columns:repeat(10, 1fr); gap:5px; max-width:500px; margin:0 auto 20px;"></div>
    <button class="play-btn" id="play-lottery">КУПИТЬ БИЛЕТ</button>
    <div id="lottery-balls" style="display:flex; justify-content:center; gap:10px; margin:20px 0; font-size:2rem; min-height:50px;"></div>
    <div class="result-msg" id="result"></div>
  `;

  const grid = container.querySelector('#lottery-grid');
  const btn = container.querySelector('#play-lottery');
  const ballsEl = container.querySelector('#lottery-balls');
  const result = container.querySelector('#result');
  
  let selected = new Set();
  let busy = false;

  for (let i = 1; i <= 20; i++) {
    const cell = document.createElement('div');
    cell.textContent = i;
    cell.style.padding = '10px';
    cell.style.background = '#1a1a2e';
    cell.style.border = '1px solid #d4af37';
    cell.style.cursor = 'pointer';
    cell.style.textAlign = 'center';
    cell.onclick = () => {
      if (busy) return;
      if (selected.has(i)) { selected.delete(i); cell.style.background = '#1a1a2e'; }
      else if (selected.size < 3) { selected.add(i); cell.style.background = '#d4af37'; }
    };
    grid.appendChild(cell);
  }

  btn.onclick = async () => {
    if (busy) return;
    busy = true; btn.disabled = true; ballsEl.innerHTML = ''; result.textContent = '';
    
    // Если ничего не выбрано, автовыбор
    if (selected.size === 0) {
      while (selected.size < 3) selected.add(Math.floor(Math.random() * 20) + 1);
    }
    
    const drawn = [];
    while (drawn.length < 3) {
      const n = Math.floor(Math.random() * 20) + 1;
      if (!drawn.includes(n)) drawn.push(n);
    }

    // Анимация вытягивания шаров
    for (const n of drawn) {
      const ball = document.createElement('div');
      ball.textContent = n;
      ball.style.background = '#d4af37';
      ball.style.color = '#000';
      ball.style.width = '50px'; ball.style.height = '50px';
      ball.style.borderRadius = '50%';
      ball.style.display = 'flex'; ball.style.alignItems = 'center'; ball.style.justifyContent = 'center';
      ball.style.fontWeight = 'bold';
      ballsEl.appendChild(ball);
      await new Promise(r => setTimeout(r, 500));
    }

    const hits = drawn.filter(n => selected.has(n)).length;
    const bet = state.getBet();
    if (hits === 3) {
      result.textContent = `ДЖЕКПОТ! Все 3 числа! +${bet * 50}`;
      result.className = 'result-msg win';
      state.win(bet * 50);
    } else if (hits === 2) {
      result.textContent = `2 числа! +${bet * 5}`;
      result.className = 'result-msg win';
      state.win(bet * 5);
    } else if (hits === 1) {
      result.textContent = `1 число. +${bet}`;
      result.className = 'result-msg win';
      state.win(bet);
    } else {
      result.textContent = `Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }

    busy = false; btn.disabled = false;
    selected.clear();
    document.querySelectorAll('#lottery-grid > div').forEach(c => c.style.background = '#1a1a2e');
  };
}