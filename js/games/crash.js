import { state } from '../main.js';

export function renderCrash(container) {
  container.innerHTML = `
    <h2 class="game-title">📈 КРАШ 📈</h2>
    <div class="crash-mult" id="mult">1.00×</div>
    <canvas class="crash-canvas" id="canvas" width="800" height="300"></canvas>
    <button class="play-btn" id="start">СТАРТ</button>
    <button class="play-btn hidden" id="cashout" style="background:linear-gradient(180deg,#4ade80,#15803d);color:#0f0f1a">ЗАБРАТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const canvas = container.querySelector('#canvas');
  const ctx = canvas.getContext('2d');
  const multEl = container.querySelector('#mult');
  const startBtn = container.querySelector('#start');
  const cashoutBtn = container.querySelector('#cashout');
  const result = container.querySelector('#result');
  let mult=1, running=false, cashedOut=false, bet=0, animationId=null;
  let crashPoint=1, points=[];

  function draw() {
    ctx.fillStyle='#0a0a15'; ctx.fillRect(0,0,800,300);
    ctx.strokeStyle='rgba(212,175,55,0.2)';
    for (let i=0;i<10;i++){ctx.beginPath();ctx.moveTo(i*80,0);ctx.lineTo(i*80,300);ctx.stroke();}
    for (let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(0,i*60);ctx.lineTo(800,i*60);ctx.stroke();}
    if (points.length<2) return;
    const maxX = Math.max(...points.map(p=>p.x)) || 1;
    const maxY = Math.max(...points.map(p=>p.y)) || 1;
    ctx.strokeStyle='#4ade80'; ctx.lineWidth=3; ctx.beginPath();
    points.forEach((p,i)=>{
      const x = 40 + (p.x/maxX)*(800-60);
      const y = 300 - 20 - (p.y/maxY)*(300-40);
      if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
    });
    ctx.stroke();
    ctx.fillStyle='#4ade80';
    const last = points[points.length-1];
    const lx = 40 + (last.x/maxX)*(800-60);
    const ly = 300 - 20 - (last.y/maxY)*(300-40);
    ctx.beginPath(); ctx.arc(lx,ly,6,0,Math.PI*2); ctx.fill();
  }

  function start() {
    if (running) return;
    running=true; cashedOut=false;
    bet = state.getBet();
    mult=1; points=[{x:0,y:0}];
    result.textContent=''; multEl.className='crash-mult';
    crashPoint = 1 + Math.pow(Math.random(), 2)*10;
    if (Math.random()<0.1) crashPoint = 1 + Math.random()*0.5;
    startBtn.disabled=true;
    startBtn.classList.add('hidden');
    cashoutBtn.classList.remove('hidden');

    const startTime = performance.now();
    function tick(now) {
      if (!running) return;
      const t = (now-startTime)/1000;
      mult = Math.pow(1.15, t);
      points.push({x:t, y:mult});
      if (mult >= crashPoint) {
        running=false;
        multEl.textContent = 'CRASH! ' + mult.toFixed(2) + '×';
        multEl.classList.add('crashed');
        draw();
        cashoutBtn.classList.add('hidden');
        startBtn.classList.remove('hidden');
        startBtn.disabled=false;
        if (!cashedOut) {
          result.textContent = `КРАШ на ${mult.toFixed(2)}× — проигрыш -${bet}`;
          result.className='result-msg lose';
          state.lose(bet);
        }
        return;
      }
      multEl.textContent = mult.toFixed(2)+'×';
      draw();
      animationId = requestAnimationFrame(tick);
    }
    animationId = requestAnimationFrame(tick);
  }

  function cashout() {
    if (!running || cashedOut) return;
    cashedOut=true;
    running=false;
    cancelAnimationFrame(animationId);
    const w = Math.floor(bet*mult);
    result.textContent = `Забрано на ${mult.toFixed(2)}× — +${w}`;
    result.className='result-msg win';
    state.win(w);
    cashoutBtn.classList.add('hidden');
    startBtn.classList.remove('hidden');
    startBtn.disabled=false;
  }

  startBtn.addEventListener('click', start);
  cashoutBtn.addEventListener('click', cashout);
  draw();
}