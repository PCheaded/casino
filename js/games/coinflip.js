import { state } from '../main.js';

export function renderCoinflip(container) {
  container.innerHTML = `
    <h2 class="game-title">🪙 МОНЕТА 🪙</h2>
    <div class="coin" id="coin">⚙</div>
    <div class="coin-buttons">
      <button data-side="heads" class="active">ОРЁЛ (×2)</button>
      <button data-side="tails">РЕШКА (×2)</button>
    </div>
    <button class="play-btn" id="flip">БРОСИТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const coin = container.querySelector('#coin');
  const btn = container.querySelector('#flip');
  const result = container.querySelector('#result');
  const betBtns = container.querySelectorAll('.coin-buttons button');
  let chosen='heads', busy=false;

  betBtns.forEach(b => b.addEventListener('click', () => {
    betBtns.forEach(x=>x.classList.remove('active'));
    b.classList.add('active'); chosen=b.dataset.side;
  }));

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy=true; btn.disabled=true; result.textContent='';
    const bet = state.getBet();
    coin.classList.add('flipping');
    const spin = setInterval(()=>{
      coin.textContent = Math.random()<0.5?'⚙':'👑';
    }, 100);
    await new Promise(r=>setTimeout(r, 1500));
    clearInterval(spin);
    coin.classList.remove('flipping');
    const res = Math.random()<0.5?'heads':'tails';
    coin.textContent = res==='heads'?'⚙':'👑';
    if (res===chosen) {
      const w = bet*2;
      result.textContent = `${res==='heads'?'ОРЁЛ':'РЕШКА'} — выигрыш +${w}`;
      result.className='result-msg win'; state.win(w);
    } else {
      result.textContent = `${res==='heads'?'ОРЁЛ':'РЕШКА'} — проигрыш -${bet}`;
      result.className='result-msg lose'; state.lose(bet);
    }
    busy=false; btn.disabled=false;
  });
}