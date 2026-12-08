import { state } from '../main.js';

const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUITS = ['♠','♥','♦','♣'];

function getCard() {
  return { r: RANKS[Math.floor(Math.random()*RANKS.length)], s: SUITS[Math.floor(Math.random()*SUITS.length)] };
}
function val(c) { return RANKS.indexOf(c.r); }

export function renderHighCard(container) {
  container.innerHTML = `
    <h2 class="game-title">🃏 СТАРШАЯ КАРТА 🃏</h2>
    <div style="display:flex; justify-content:center; gap:50px; margin:40px 0;">
      <div id="p-card" class="card" style="width:100px; height:140px; font-size:2rem; display:flex; align-items:center; justify-content:center;"></div>
      <div style="font-size:2rem; align-self:center; color:#d4af37;">VS</div>
      <div id="b-card" class="card" style="width:100px; height:140px; font-size:2rem; display:flex; align-items:center; justify-content:center;"></div>
    </div>
    <button class="play-btn" id="draw">ВЫТЯНУТЬ КАРТУ</button>
    <div class="result-msg" id="result"></div>
  `;

  const pCard = container.querySelector('#p-card');
  const bCard = container.querySelector('#b-card');
  const btn = container.querySelector('#draw');
  const result = container.querySelector('#result');
  let busy = false;

  btn.onclick = async () => {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent = '';
    
    const p = getCard();
    const b = getCard();
    
    pCard.textContent = '';
    bCard.textContent = '';
    
    // Анимация
    for (let i = 0; i < 5; i++) {
      pCard.textContent = getCard().r;
      bCard.textContent = getCard().r;
      await new Promise(r => setTimeout(r, 100));
    }
    
    pCard.textContent = p.r + p.s;
    pCard.className = 'card' + (['♥','♦'].includes(p.s) ? ' red' : '');
    bCard.textContent = b.r + b.s;
    bCard.className = 'card' + (['♥','♦'].includes(b.s) ? ' red' : '');

    const bet = state.getBet();
    if (val(p) > val(b)) {
      result.textContent = `Победа! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else if (val(p) < val(b)) {
      result.textContent = `Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    } else {
      result.textContent = 'Ничья! Возврат.';
      result.className = 'result-msg';
    }
    busy = false; btn.disabled = false;
  };
}