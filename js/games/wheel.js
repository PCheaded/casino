import { state } from '../main.js';

const SEGMENTS = [
  {mult:0, color:'#7f1d1d', label:'×0'},
  {mult:1.5, color:'#1e40af', label:'×1.5'},
  {mult:0.5, color:'#7f1d1d', label:'×0.5'},
  {mult:3, color:'#b8860b', label:'×3'},
  {mult:0, color:'#7f1d1d', label:'×0'},
  {mult:2, color:'#1e40af', label:'×2'},
  {mult:0.5, color:'#7f1d1d', label:'×0.5'},
  {mult:10, color:'#d4af37', label:'×10'},
  {mult:0, color:'#7f1d1d', label:'×0'},
  {mult:1.5, color:'#1e40af', label:'×1.5'},
  {mult:0.5, color:'#7f1d1d', label:'×0.5'},
  {mult:5, color:'#b8860b', label:'×5'},
];

export function renderWheel(container) {
  const seg = 360/SEGMENTS.length;
  let gradientParts = [];
  SEGMENTS.forEach((s,i)=>{
    gradientParts.push(`${s.color} ${i*seg}deg ${(i+1)*seg}deg`);
  });
  const bg = `conic-gradient(${gradientParts.join(',')})`;

  container.innerHTML = `
    <h2 class="game-title">☸ КОЛЕСО ☸</h2>
    <div class="wheel-wrap">
      <div class="wheel-pointer">▼</div>
      <div class="wheel" id="wheel" style="background:${bg}"></div>
    </div>
    <button class="play-btn" id="spin">КРУТИТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const wheel = container.querySelector('#wheel');
  const btn = container.querySelector('#spin');
  const result = container.querySelector('#result');
  let rotation=0, busy=false;

  btn.addEventListener('click', async () => {
    if (busy) return;
    busy=true; btn.disabled=true; result.textContent='';
    const bet = state.getBet();
    const idx = Math.floor(Math.random()*SEGMENTS.length);
    const target = idx*seg + seg/2;
    rotation += 360*6 + (360 - target);
    wheel.style.transform = `rotate(${rotation}deg)`;
    await new Promise(r=>setTimeout(r, 4100));
    const s = SEGMENTS[idx];
    if (s.mult > 1) {
      const w = Math.floor(bet*s.mult);
      result.textContent = `${s.label} — ВЫИГРЫШ +${w}`;
      result.className='result-msg win'; state.win(w);
    } else if (s.mult === 1.5) {
      const w = Math.floor(bet*1.5);
      result.textContent = `${s.label} — выигрыш +${w}`;
      result.className='result-msg win'; state.win(w);
    } else {
      result.textContent = `${s.label} — проигрыш -${bet}`;
      result.className='result-msg lose'; state.lose(bet);
    }
    busy=false; btn.disabled=false;
  });
}