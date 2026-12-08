import { state } from '../main.js';

export function renderScratch(container) {
  container.innerHTML = `
    <h2 class="game-title">🎫 СТЕРЕТЬ КУПОН 🎫</h2>
    <canvas id="scratch-canvas" width="300" height="150" style="display:block; margin:20px auto; background:#c0c0c0; border-radius:10px; cursor:crosshair; box-shadow: 0 0 20px rgba(212,175,55,0.5);"></canvas>
    <button class="play-btn" id="new-coupon">НОВЫЙ КУПОН</button>
    <div class="result-msg" id="result"></div>
  `;
  const canvas = container.querySelector('#scratch-canvas');
  const ctx = canvas.getContext('2d');
  const btn = container.querySelector('#new-coupon');
  const result = container.querySelector('#result');

  let isDrawing = false;
  let isRevealed = false;
  let prize = 0;

  function drawNewCoupon() {
    isRevealed = false;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(0, 0, 300, 150);
    ctx.fillStyle = '#888';
    ctx.font = '20px monospace';
    ctx.fillText('СОТРИ МЕНЯ', 70, 85);
    
    // Определяем приз (скрыто)
    const rand = Math.random();
    if (rand < 0.05) prize = 10; // x10
    else if (rand < 0.2) prize = 3; // x3
    else if (rand < 0.5) prize = 1.5; // x1.5
    else prize = 0; // 0

    // Рисуем приз (будет видно под слоем)
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = prize > 0 ? '#4ade80' : '#ef4444';
    ctx.font = 'bold 40px monospace';
    ctx.fillText(prize > 0 ? 'x'+prize : 'LOSER', 100, 90);
  }

  canvas.addEventListener('mousedown', () => { if (!isRevealed) isDrawing = true; });
  canvas.addEventListener('mouseup', () => { isDrawing = false; checkReveal(); });
  canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing || isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();
  });

  // Для телефона (touch)
  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (isRevealed) return;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(touch.clientX - rect.left, touch.clientY - rect.top, 20, 0, Math.PI * 2);
    ctx.fill();
  }, { passive: false });

  function checkReveal() {
    const imageData = ctx.getImageData(0, 0, 300, 150).data;
    let transparentPixels = 0;
    for (let i = 3; i < imageData.length; i += 4) {
      if (imageData[i] === 0) transparentPixels++;
    }
    if (transparentPixels > 300 * 150 * 0.5 && !isRevealed) {
      isRevealed = true;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, 300, 150);
      ctx.fillStyle = prize > 0 ? '#4ade80' : '#ef4444';
      ctx.font = 'bold 50px monospace';
      ctx.fillText(prize > 0 ? 'x'+prize : 'LOSER', 80, 90);
      
      const bet = state.getBet();
      if (prize > 0) {
        const w = bet * prize;
        result.textContent = `ВЫИГРЫШ! +${w}`;
        result.className = 'result-msg win';
        state.win(w);
      } else {
        result.textContent = `Проигрыш -${bet}`;
        result.className = 'result-msg lose';
        state.lose(bet);
      }
    }
  }

  btn.addEventListener('click', drawNewCoupon);
  drawNewCoupon();
}