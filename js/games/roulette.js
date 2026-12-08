import { state } from '../main.js';

export function renderRoulette(container) {
  container.innerHTML = `
    <h2 class="game-title">🎡 РУЛЕТКА 🎡</h2>
    <div class="roulette-wheel-wrap">
      <div class="roulette-pointer">▼</div>
      <div class="roulette-wheel" id="wheel"><div class="roulette-center">⚙</div></div>
    </div>
    <div class="roulette-bets">
      <button data-color="red" class="active">КРАСНОЕ ×2</button>
      <button data-color="black">ЧЁРНОЕ ×2</button>
    </div>
    <button class="play-btn" id="spin">КРУТИТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const wheel = container.querySelector('#wheel');
  const result = container.querySelector('#result');
  const btn = container.querySelector('#spin');
  const betBtns = container.querySelectorAll('.roulette-bets button');
  let chosen = 'red';
  let rotation = 0;
  let busy = false;

  betBtns.forEach(b => b.addEventListener('click', () => {
    betBtns.forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    chosen = b.dataset.color;
  }));

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent='';
    const bet = state.getBet();
    const color = Math.random() < 0.5 ? 'red' : 'black';
    const segment = 20;
    const targetSegment = color === 'red' ? Math.floor(Math.random()*9)*2*segment : Math.floor(Math.random()*9)*2*segment + segment;
    rotation += 360*5 + (360 - targetSegment);
    wheel.style.transform = `rotate(${rotation}deg)`;
    await new Promise(r=>setTimeout(r, 4100));
    if (color === chosen) {
      const w = bet*2;
      result.textContent = `Выигрыш +${w} (${color==='red'?'🔴':'⚫'})`;
      result.className='result-msg win';
      state.win(w);
    } else {
      result.textContent = `Проигрыш -${bet} (${color==='red'?'🔴':'⚫'})`;
      result.className='result-msg lose';
      state.lose(bet);
    }
    busy=false; btn.disabled=false;
  });
}