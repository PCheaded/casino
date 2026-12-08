import { state } from '../main.js';

function pipsFor(n) {
  const map = {
    1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8]
  };
  return map[n];
}

function renderDie(dieEl, n) {
  dieEl.innerHTML = '';
  const active = pipsFor(n);
  for (let i=0;i<9;i++){
    const cell = document.createElement('div');
    cell.style.display='flex'; cell.style.alignItems='center'; cell.style.justifyContent='center';
    if (active.includes(i)) {
      const pip = document.createElement('div');
      pip.className='pip';
      cell.appendChild(pip);
    }
    dieEl.appendChild(cell);
  }
}

export function renderDice(container) {
  container.innerHTML = `
    <h2 class="game-title">🎲 КОСТИ 🎲</h2>
    <div class="dice-area">
      <div class="die" id="d1"></div>
      <div style="font-size:2rem;color:#d4af37;">+</div>
      <div class="die" id="d2"></div>
    </div>
    <div class="roulette-bets">
      <button data-bet="high" class="active">БОЛЬШЕ 7 (×2)</button>
      <button data-bet="seven">РОВНО 7 (×5)</button>
      <button data-bet="low">МЕНЬШЕ 7 (×2)</button>
    </div>
    <button class="play-btn" id="roll">БРОСИТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const d1 = container.querySelector('#d1');
  const d2 = container.querySelector('#d2');
  const btn = container.querySelector('#roll');
  const result = container.querySelector('#result');
  const betBtns = container.querySelectorAll('.roulette-bets button');
  let chosen = 'high';
  let busy = false;

  renderDie(d1, 1); renderDie(d2, 1);

  betBtns.forEach(b => b.addEventListener('click', () => {
    betBtns.forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    chosen = b.dataset.bet;
  }));

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy=true; btn.disabled=true; result.textContent='';
    const bet = state.getBet();
    d1.classList.add('rolling'); d2.classList.add('rolling');
    const spin = setInterval(()=>{
      renderDie(d1, Math.ceil(Math.random()*6));
      renderDie(d2, Math.ceil(Math.random()*6));
    }, 80);
    await new Promise(r=>setTimeout(r, 1200));
    clearInterval(spin);
    const a = Math.ceil(Math.random()*6), b = Math.ceil(Math.random()*6);
    renderDie(d1, a); renderDie(d2, b);
    d1.classList.remove('rolling'); d2.classList.remove('rolling');
    const sum = a+b;
    let won = false, mult = 0;
    if (chosen==='high' && sum>7) { won=true; mult=2; }
    if (chosen==='low' && sum<7) { won=true; mult=2; }
    if (chosen==='seven' && sum===7) { won=true; mult=5; }
    if (won) {
      const w = bet*mult;
      result.textContent = `Сумма ${sum} — выигрыш +${w}`;
      result.className='result-msg win'; state.win(w);
    } else {
      result.textContent = `Сумма ${sum} — проигрыш -${bet}`;
      result.className='result-msg lose'; state.lose(bet);
    }
    busy=false; btn.disabled=false;
  });
}