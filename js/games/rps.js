import { state } from '../main.js';

const CHOICES = ['✊', '✌️', '✋'];

export function renderRps(container) {
  container.innerHTML = `
    <h2 class="game-title">✊ КАМЕНЬ НОЖНИЦЫ БУМАГА ✋</h2>
    <div style="display:flex; justify-content:center; gap:50px; margin:40px 0; font-size:4rem;">
      <div id="player-choice">❔</div>
      <div style="font-size:2rem; align-self:center;">VS</div>
      <div id="bot-choice">❔</div>
    </div>
    <div style="display:flex; justify-content:center; gap:20px;">
      <button class="play-btn" data-choice="0" style="font-size:2rem; padding:10px 20px;">✊</button>
      <button class="play-btn" data-choice="1" style="font-size:2rem; padding:10px 20px;">✌️</button>
      <button class="play-btn" data-choice="2" style="font-size:2rem; padding:10px 20px;">✋</button>
    </div>
    <div class="result-msg" id="result"></div>
  `;

  const playerEl = container.querySelector('#player-choice');
  const botEl = container.querySelector('#bot-choice');
  const btns = container.querySelectorAll('button[data-choice]');
  const result = container.querySelector('#result');
  let busy = false;

  btns.forEach(btn => btn.onclick = () => play(parseInt(btn.dataset.choice)));

  async function play(player) {
    if (busy) return;
    busy = true;
    result.textContent = '';
    playerEl.textContent = CHOICES[player];
    
    // Анимация выбора бота
    for (let i = 0; i < 10; i++) {
      botEl.textContent = CHOICES[Math.floor(Math.random() * 3)];
      await new Promise(r => setTimeout(r, 50));
    }

    const bot = Math.floor(Math.random() * 3);
    botEl.textContent = CHOICES[bot];
    
    const bet = state.getBet();
    if (player === bot) {
      result.textContent = 'Ничья!';
      result.className = 'result-msg';
    } else if ((player === 0 && bot === 1) || (player === 1 && bot === 2) || (player === 2 && bot === 0)) {
      result.textContent = `Победа! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else {
      result.textContent = `Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }
    busy = false;
  }
}