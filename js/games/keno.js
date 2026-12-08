import { state } from '../main.js';

export function renderKeno(container) {
  const nums = Array.from({length:40},(_,i)=>i+1);
  container.innerHTML = `
    <h2 class="game-title">🔢 КЕНО 🔢</h2>
    <div style="text-align:center;margin-bottom:10px;font-size:0.9rem;opacity:0.8">Выберите до 10 чисел. Выигрыш зависит от совпадений.</div>
    <div class="keno-grid" id="grid">
      ${nums.map(n=>`<div class="keno-cell" data-n="${n}">${n}</div>`).join('')}
    </div>
    <button class="play-btn" id="play">ИГРАТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const grid = container.querySelector('#grid');
  const playBtn = container.querySelector('#play');
  const result = container.querySelector('#result');
  const selected = new Set();

  grid.querySelectorAll('.keno-cell').forEach(cell=>{
    cell.addEventListener('click',()=>{
      if (playBtn.disabled) return;
      const n = parseInt(cell.dataset.n);
      if (selected.has(n)) { selected.delete(n); cell.classList.remove('selected'); }
      else if (selected.size<10) { selected.add(n); cell.classList.add('selected'); }
    });
  });

  playBtn.addEventListener('click', async () => {
    if (selected.size===0) { result.textContent='Выберите хотя бы одно число!'; result.className='result-msg lose'; return; }
    playBtn.disabled=true;
    const bet = state.getBet();
    result.textContent='';
    // clear marks
    grid.querySelectorAll('.keno-cell').forEach(c=>{c.classList.remove('hit','miss');});
    // draw
    const pool = [...nums].sort(()=>Math.random()-0.5);
    const drawn = pool.slice(0,10);
    // animate
    for (let i=0;i<drawn.length;i++){
      const n = drawn[i];
      const cell = grid.querySelector(`[data-n="${n}"]`);
      await new Promise(r=>setTimeout(r, 120));
      if (selected.has(n)) cell.classList.add('hit');
      else cell.classList.add('miss');
    }
    const hits = drawn.filter(n=>selected.has(n)).length;
    const payouts = {0:0,1:0,2:1,3:2,4:5,5:10,6:20,7:50,8:100,9:200,10:500};
    const mult = payouts[hits] || 0;
    if (hits>0 && mult>0) {
      const w = bet*mult;
      result.textContent = `Совпадений: ${hits} — ВЫИГРЫШ +${w}`;
      result.className='result-msg win';
      state.win(w);
    } else {
      result.textContent = `Совпадений: ${hits} — проигрыш -${bet}`;
      result.className='result-msg lose';
      state.lose(bet);
    }
    playBtn.disabled=false;
  });
}