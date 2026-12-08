import { state } from '../main.js';

const SYMBOLS = ['⚙','💎','👑','🔥','⭐','🍒','🎰'];
const WEIGHTS = [30, 15, 8, 20, 12, 40, 5];

export function renderSlots(container) {
  container.innerHTML = `
    <h2 class="game-title">⚙ СЛОТЫ ⚙</h2>
    <div class="slots-machine">
      <div class="slot-reel" id="r0">❔</div>
      <div class="slot-reel" id="r1">❔</div>
      <div class="slot-reel" id="r2">❔</div>
    </div>
    <button class="play-btn" id="spin">КРУТИТЬ</button>
    <div class="result-msg" id="result"></div>
  `;

  const btn = container.querySelector('#spin');
  const reels = [0,1,2].map(i => container.querySelector('#r'+i));
  const result = container.querySelector('#result');
  let busy = false;

  function pick() {
    const total = WEIGHTS.reduce((a,b)=>a+b,0);
    let r = Math.random()*total;
    for (let i=0;i<SYMBOLS.length;i++){ r-=WEIGHTS[i]; if(r<=0) return SYMBOLS[i]; }
    return SYMBOLS[0];
  }

  async function spin() {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent='';
    const bet = state.getBet();
    const results = [pick(), pick(), pick()];
    const reelsEnd = [1500, 2000, 2500];

    reels.forEach((r,i)=>{
      r.classList.add('spinning');
      const interval = setInterval(()=>{ r.textContent = SYMBOLS[Math.floor(Math.random()*SYMBOLS.length)]; }, 80);
      setTimeout(()=>{
        clearInterval(interval);
        r.classList.remove('spinning');
        r.textContent = results[i];
        r.style.transform = 'scale(1.2)';
        setTimeout(()=>r.style.transform='scale(1)',200);
      }, reelsEnd[i]);
    });

    await new Promise(r=>setTimeout(r, reelsEnd[2]+300));

    let winAmount = 0;
    if (results[0]===results[1] && results[1]===results[2]) {
      winAmount = bet * 20;
      result.textContent = `🎉 ДЖЕКПОТ! +${winAmount}`;
      result.className = 'result-msg win';
      state.win(winAmount);
    } else if (results[0]===results[1] || results[1]===results[2] || results[0]===results[2]) {
      winAmount = bet * 2;
      result.textContent = `Пара! +${winAmount}`;
      result.className = 'result-msg win';
      state.win(winAmount);
    } else {
      result.textContent = `Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }
    busy = false; btn.disabled = false;
  }

  btn.addEventListener('click', spin);
}