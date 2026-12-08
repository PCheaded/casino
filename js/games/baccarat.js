import { state } from '../main.js';

const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
const SUITS = ['♠','♥','♦','♣'];

function getCard() { return { r: RANKS[Math.floor(Math.random()*RANKS.length)], s: SUITS[Math.floor(Math.random()*SUITS.length)] }; }
function val(c) { if (['10','J','Q','K'].includes(c.r)) return 0; if (c.r === 'A') return 1; return parseInt(c.r); }
function handVal(hand) { return hand.reduce((a,c) => a + val(c), 0) % 10; }

export function renderBaccarat(container) {
  container.innerHTML = `
    <h2 class="game-title">👑 БАКАРА 👑</h2>
    <div style="display:flex; justify-content:space-around; margin:20px 0;">
      <div style="text-align:center;">
        <div style="margin-bottom:10px; color:#d4af37;">ИГРОК</div>
        <div id="p-hand" style="display:flex; gap:5px;"></div>
        <div id="p-val" style="font-size:1.5rem; margin-top:5px;">0</div>
      </div>
      <div style="text-align:center;">
        <div style="margin-bottom:10px; color:#d4af37;">БАНКИР</div>
        <div id="b-hand" style="display:flex; gap:5px;"></div>
        <div id="b-val" style="font-size:1.5rem; margin-top:5px;">0</div>
      </div>
    </div>
    <div class="roulette-bets">
      <button data-bet="player" class="active">ИГРОК (x2)</button>
      <button data-bet="banker">БАНКИР (x2)</button>
      <button data-bet="tie">НИЧЬЯ (x8)</button>
    </div>
    <button class="play-btn" id="deal-bac">РАЗДАТЬ</button>
    <div class="result-msg" id="result"></div>
  `;

  const pHand = container.querySelector('#p-hand');
  const bHand = container.querySelector('#b-hand');
  const pVal = container.querySelector('#p-val');
  const bVal = container.querySelector('#b-val');
  const btn = container.querySelector('#deal-bac');
  const result = container.querySelector('#result');
  const betBtns = container.querySelectorAll('.roulette-bets button');
  
  let chosen = 'player';
  let busy = false;

  betBtns.forEach(b => b.onclick = () => {
    betBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    chosen = b.dataset.bet;
  });

  btn.onclick = async () => {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent = '';
    pHand.innerHTML = ''; bHand.innerHTML = ''; pVal.textContent = '0'; bVal.textContent = '0';

    const pCards = [getCard(), getCard()];
    const bCards = [getCard(), getCard()];

    // Раздача
    for (const c of [...pCards, ...bCards]) {
      const el = document.createElement('div');
      el.className = 'card';
      if (['♥','♦'].includes(c.s)) el.classList.add('red');
      el.textContent = c.r + c.s;
      if (pHand.children.length < 2) pHand.appendChild(el);
      else bHand.appendChild(el);
      await new Promise(r => setTimeout(r, 400));
    }

    const pv = handVal(pCards);
    const bv = handVal(bCards);
    pVal.textContent = pv;
    bVal.textContent = bv;

    const bet = state.getBet();
    if (pv === bv && chosen === 'tie') {
      result.textContent = `НИЧЬЯ! Выигрыш +${bet * 8}`;
      result.className = 'result-msg win';
      state.win(bet * 8);
    } else if (pv > bv && chosen === 'player') {
      result.textContent = `ИГРОК ПОБЕДИЛ! +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else if (bv > pv && chosen === 'banker') {
      result.textContent = `БАНКИР ПОБЕДИЛ! +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else {
      result.textContent = `Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }

    busy = false; btn.disabled = false;
  };
}