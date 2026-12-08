import { state } from '../main.js';
import { teodor, PHRASES } from '../teodor.js';

export function renderRacing(container) {
  container.innerHTML = `
    <h2 class="game-title">🏇 СКАЧКИ 🏇</h2>
    <div style="text-align:center; margin-bottom: 20px; font-size: 1.2rem;">Выберите лошадь (1-4)</div>
    <div class="race-track" id="track" style="position:relative; height: 250px; background:#0a0a15; border:2px solid #d4af37; border-radius:10px; overflow:hidden; margin-bottom:20px;">
      <!-- Дорожки -->
      <div style="position:absolute; top:20%; width:100%; border-bottom:1px dashed #333;"></div>
      <div style="position:absolute; top:40%; width:100%; border-bottom:1px dashed #333;"></div>
      <div style="position:absolute; top:60%; width:100%; border-bottom:1px dashed #333;"></div>
      <div style="position:absolute; top:80%; width:100%; border-bottom:1px dashed #333;"></div>
      
      <!-- Лошади -->
      <div class="horse" id="h1" style="position:absolute; left:10px; top:10%; font-size:2rem; transition: left 0.1s;">🐎</div>
      <div class="horse" id="h2" style="position:absolute; left:10px; top:30%; font-size:2rem; transition: left 0.1s;">🐎</div>
      <div class="horse" id="h3" style="position:absolute; left:10px; top:50%; font-size:2rem; transition: left 0.1s;">🐎</div>
      <div class="horse" id="h4" style="position:absolute; left:10px; top:70%; font-size:2rem; transition: left 0.1s;">🐎</div>
    </div>
    <div class="roulette-bets">
      <button data-horse="1" class="active">Лошадь 1 (x3)</button>
      <button data-horse="2">Лошадь 2 (x3)</button>
      <button data-horse="3">Лошадь 3 (x3)</button>
      <button data-horse="4">Лошадь 4 (x3)</button>
    </div>
    <button class="play-btn" id="start-race">НАЧАТЬ ЗАБЕГ</button>
    <div class="result-msg" id="result"></div>
  `;

  const btn = container.querySelector('#start-race');
  const result = container.querySelector('#result');
  const betBtns = container.querySelectorAll('.roulette-bets button');
  const horses = [1,2,3,4].map(i => container.querySelector('#h'+i));
  let chosen = 1;
  let busy = false;

  betBtns.forEach(b => b.addEventListener('click', () => {
    if (busy) return;
    betBtns.forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    chosen = parseInt(b.dataset.horse);
  }));

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent = '';
    const bet = state.getBet();
    
    // Сброс позиций
    horses.forEach(h => h.style.left = '10px');
    
    let positions = [0,0,0,0];
    const speeds = [Math.random()*2+1, Math.random()*2+1, Math.random()*2+1, Math.random()*2+1];
    
    return new Promise(resolve => {
      const interval = setInterval(() => {
        // Обновление позиций
        for (let i=0; i<4; i++) {
          positions[i] += speeds[i] * (Math.random() * 2);
          horses[i].style.left = Math.min(10 + positions[i], 85) + '%';
        }
        
        // Проверка на победителя
        const winner = positions.findIndex(p => p >= 100);
        if (winner !== -1 || positions.some(p => p >= 100)) {
          clearInterval(interval);
          const winIdx = positions.indexOf(Math.max(...positions));
          if (winIdx === chosen - 1) {
            const w = bet * 3;
            result.textContent = `🏆 Лошадь ${winIdx+1} победила! Выигрыш +${w}`;
            result.className = 'result-msg win';
            state.win(w);
            teodor.say("Твоя лошадь пришла первой! Шестеренки удачи крутятся!", 'happy');
          } else {
            result.textContent = `Лошадь ${winIdx+1} победила. Проигрыш -${bet}`;
            result.className = 'result-msg lose';
            state.lose(bet);
            teodor.say("Не та лошадь. В следующий раз повезет.", 'sad');
          }
          busy = false; btn.disabled = false;
          resolve();
        }
      }, 50);
    });
  });
}