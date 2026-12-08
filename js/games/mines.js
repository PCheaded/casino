import { state } from '../main.js';

export function renderMines(container) {
  container.innerHTML = `
    <h2 class="game-title">💣 МИНЫ 💣</h2>
    <div class="mines-info">Мин: 3 из 25 | Множитель: <span id="mult">1.00</span>×</div>
    <div class="mines-grid" id="grid"></div>
    <button class="play-btn hidden" id="cashout" style="background:linear-gradient(180deg,#4ade80,#15803d);color:#0f0f1a">ЗАБРАТЬ</button>
    <button class="play-btn" id="start">НАЧАТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const grid = container.querySelector('#grid');
  const startBtn = container.querySelector('#start');
  const cashoutBtn = container.querySelector('#cashout');
  const multEl = container.querySelector('#mult');
  const result = container.querySelector('#result');

  let playing=false, mines=[], revealed=new Set(), bet=0, safeRevealed=0;
  const totalCells=25, mineCount=3;

  function multiplier() {
    if (safeRevealed===0) return 1;
    let m=1;
    for (let i=0;i<safeRevealed;i++) {
      m *= (totalCells-i)/(totalCells-mineCount-i);
    }
    return m;
  }

  function buildGrid() {
    grid.innerHTML='';
    for (let i=0;i<totalCells;i++){
      const cell = document.createElement('div');
      cell.className='mine-cell';
      cell.dataset.i = i;
      cell.textContent='';
      cell.addEventListener('click', ()=>reveal(i, cell));
      grid.appendChild(cell);
    }
  }

  function reveal(i, cell) {
    if (!playing || revealed.has(i)) return;
    revealed.add(i);
    cell.classList.add('revealed');
    if (mines.includes(i)) {
      cell.classList.add('bomb');
      cell.textContent='💣';
      // reveal all
      document.querySelectorAll('.mine-cell').forEach((c,idx)=>{
        if (mines.includes(idx)) { c.textContent='💣'; c.classList.add('revealed','bomb'); }
      });
      result.textContent = `ВЗОРВАЛОСЬ! -${bet}`;
      result.className='result-msg lose';
      state.lose(bet);
      endGame();
    } else {
      cell.classList.add('safe');
      cell.textContent='💎';
      safeRevealed++;
      const m = multiplier();
      multEl.textContent = m.toFixed(2);
      if (safeRevealed === totalCells - mineCount) {
        cashout();
      }
    }
  }

  function start() {
    if (playing) return;
    playing=true; bet=state.getBet();
    safeRevealed=0; revealed=new Set();
    mines = [];
    while (mines.length<mineCount) {
      const x = Math.floor(Math.random()*totalCells);
      if (!mines.includes(x)) mines.push(x);
    }
    buildGrid();
    multEl.textContent = '1.00';
    result.textContent='';
    startBtn.classList.add('hidden');
    cashoutBtn.classList.remove('hidden');
  }

  function cashout() {
    if (!playing) return;
    const m = multiplier();
    const w = Math.floor(bet*m);
    result.textContent = `Забрано на ${m.toFixed(2)}× — +${w}`;
    result.className='result-msg win';
    state.win(w);
    endGame();
    // reveal mines
    document.querySelectorAll('.mine-cell').forEach((c,idx)=>{
      if (mines.includes(idx) && !revealed.has(idx)) { c.textContent='💣'; c.classList.add('revealed'); }
    });
  }

  function endGame() {
    playing=false;
    startBtn.classList.remove('hidden');
    cashoutBtn.classList.add('hidden');
  }

  buildGrid();
  startBtn.addEventListener('click', start);
  cashoutBtn.addEventListener('click', cashout);
}