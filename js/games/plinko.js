import { state } from '../main.js';

const MULTIPLIERS = [10, 3, 1.5, 0.5, 0.2, 0.2, 0.5, 1.5, 3, 10];
const ROWS = 10;

export function renderPlinko(container) {
  container.innerHTML = `
    <h2 class="game-title">🔻 ПЛИНКО 🔻</h2>
    <canvas class="plinko-canvas" id="canvas" width="700" height="500"></canvas>
    <button class="play-btn" id="drop">БРОСИТЬ ШАР</button>
    <div class="result-msg" id="result"></div>
  `;
  const canvas = container.querySelector('#canvas');
  const ctx = canvas.getContext('2d');
  const dropBtn = container.querySelector('#drop');
  const result = container.querySelector('#result');
  let balls=[];
  let animating=false;

  const pegs=[];
  const W=700, H=500;
  const startY=60, rowH=35;
  const pegRadius=5, ballRadius=9;
  for (let r=0;r<ROWS;r++) {
    const count = r+2;
    const spacing = 50;
    const totalW = (count-1)*spacing;
    const startX = W/2 - totalW/2;
    for (let i=0;i<count;i++) {
      pegs.push({x:startX+i*spacing, y:startY+r*rowH});
    }
  }

  function drawBoard() {
    ctx.fillStyle='#0a0a15'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#d4af37';
    pegs.forEach(p=>{ctx.beginPath();ctx.arc(p.x,p.y,pegRadius,0,Math.PI*2);ctx.fill();});
    // slots
    const slotW = W/MULTIPLIERS.length;
    const slotY = startY+ROWS*rowH+20;
    MULTIPLIERS.forEach((m,i)=>{
      const x = i*slotW;
      ctx.fillStyle = m>=3?'#d4af37':m>=1?'#1e40af':'#7f1d1d';
      ctx.fillRect(x+2, slotY, slotW-4, 40);
      ctx.fillStyle='#fff'; ctx.font='bold 14px monospace'; ctx.textAlign='center';
      ctx.fillText('×'+m, x+slotW/2, slotY+25);
    });
  }

  function physics() {
    balls.forEach(b=>{
      if (b.done) return;
      b.vy += 0.3;
      b.x += b.vx;
      b.y += b.vy;
      pegs.forEach(p=>{
        const dx = b.x-p.x, dy = b.y-p.y;
        const d = Math.sqrt(dx*dx+dy*dy);
        const minD = pegRadius+ballRadius;
        if (d<minD) {
          const angle = Math.atan2(dy,dx);
          b.x = p.x + Math.cos(angle)*minD;
          b.y = p.y + Math.sin(angle)*minD;
          const speed = Math.sqrt(b.vx*b.vx+b.vy*b.vy);
          b.vx = Math.cos(angle)*speed*0.8 + (Math.random()-0.5)*2;
          b.vy = Math.sin(angle)*speed*0.5;
        }
      });
      const slotY = startY+ROWS*rowH+20;
      if (b.y >= slotY - ballRadius) {
        b.done = true;
        const slotW = W/MULTIPLIERS.length;
        let idx = Math.floor(b.x/slotW);
        idx = Math.max(0, Math.min(MULTIPLIERS.length-1, idx));
        const m = MULTIPLIERS[idx];
        const w = Math.floor(b.bet*m);
        result.textContent = `×${m} — +${w}`;
        result.className = m>1 ? 'result-msg win' : 'result-msg lose';
        if (w>0) state.win(w);
        if (m<1) state.lose(b.bet - w);
        b.slotIdx = idx;
      }
      b.vx *= 0.99;
    });
    balls = balls.filter(b=>!b.done);
  }

  function renderBalls() {
    balls.forEach(b=>{
      ctx.fillStyle='#4ade80';
      ctx.beginPath(); ctx.arc(b.x,b.y,ballRadius,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=15; ctx.shadowColor='#4ade80';
      ctx.beginPath(); ctx.arc(b.x,b.y,ballRadius,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur=0;
    });
  }

  function loop() {
    drawBoard();
    physics();
    renderBalls();
    if (balls.length>0) requestAnimationFrame(loop);
    else animating=false;
  }

  dropBtn.addEventListener('click', () => {
    const bet = state.getBet();
    balls.push({
      x: W/2 + (Math.random()-0.5)*5,
      y: startY-40,
      vx: (Math.random()-0.5)*2,
      vy: 0,
      bet, done:false
    });
    result.textContent='';
    if (!animating) { animating=true; loop(); }
  });

  drawBoard();
}