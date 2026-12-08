import { state } from '../main.js';

const WORDS = ['ШЕСТЕРЕНКА', 'МЕХАНИЗМ', 'ТЕОДОР', 'КАЗИНО', 'АЛГОРИТМ', 'ФОРТУНА', 'ДЖЕКПОТ'];

export function renderHangman(container) {
  container.innerHTML = `
    <h2 class="game-title">🔤 ВИСЕЛИЦА 🔤</h2>
    <canvas id="hangman-canvas" width="300" height="300" style="display:block; margin:0 auto; background:#0a0a15; border:2px solid #d4af37; border-radius:10px;"></canvas>
    <div id="word-display" style="text-align:center; font-size:2rem; letter-spacing:10px; margin:20px 0; font-family:monospace; color:#d4af37;"></div>
    <div id="keyboard" style="display:flex; flex-wrap:wrap; justify-content:center; gap:5px; max-width:500px; margin:0 auto;"></div>
    <button class="play-btn" id="new-word" style="margin-top:20px;">НОВОЕ СЛОВО</button>
    <div class="result-msg" id="result"></div>
  `;

  const canvas = container.querySelector('#hangman-canvas');
  const ctx = canvas.getContext('2d');
  const wordDisplay = container.querySelector('#word-display');
  const keyboard = container.querySelector('#keyboard');
  const newWordBtn = container.querySelector('#new-word');
  const result = container.querySelector('#result');

  let word, guessed, mistakes, maxMistakes = 6, gameOver;

  function init() {
    word = WORDS[Math.floor(Math.random() * WORDS.length)];
    guessed = new Set();
    mistakes = 0;
    gameOver = false;
    result.textContent = '';
    result.className = 'result-msg';
    buildKeyboard();
    updateDisplay();
    drawHangman();
  }

  function buildKeyboard() {
    keyboard.innerHTML = '';
    for (let i = 65; i <= 90; i++) {
      const letter = String.fromCharCode(i);
      // Русский алфавит (А-Я)
      const ruLetter = String.fromCharCode(i + 848); // Костыль для кириллицы
      const btn = document.createElement('button');
      btn.textContent = ruLetter;
      btn.style.padding = '8px 12px';
      btn.style.background = 'rgba(212,175,55,0.2)';
      btn.style.border = '1px solid #d4af37';
      btn.style.color = '#d4af37';
      btn.style.cursor = 'pointer';
      btn.style.borderRadius = '5px';
      btn.onclick = () => guessLetter(ruLetter, btn);
      keyboard.appendChild(btn);
    }
  }

  function guessLetter(letter, btn) {
    if (gameOver || guessed.has(letter)) return;
    guessed.add(letter);
    btn.disabled = true;
    btn.style.opacity = 0.5;

    if (word.includes(letter)) {
      updateDisplay();
      if (checkWin()) finishGame(true);
    } else {
      mistakes++;
      drawHangman();
      if (mistakes >= maxMistakes) finishGame(false);
    }
  }

  function updateDisplay() {
    wordDisplay.textContent = word.split('').map(l => guessed.has(l) ? l : '_').join(' ');
  }

  function checkWin() {
    return word.split('').every(l => guessed.has(l));
  }

  function drawHangman() {
    ctx.clearRect(0, 0, 300, 300);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    // База
    ctx.moveTo(50, 250); ctx.lineTo(200, 250);
    ctx.moveTo(100, 250); ctx.lineTo(100, 50);
    ctx.lineTo(200, 50); ctx.lineTo(200, 80);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    if (mistakes > 0) { ctx.arc(200, 100, 20, 0, Math.PI * 2); } // Голова
    if (mistakes > 1) { ctx.moveTo(200, 120); ctx.lineTo(200, 180); } // Тело
    if (mistakes > 2) { ctx.moveTo(200, 140); ctx.lineTo(170, 160); } // Левая рука
    if (mistakes > 3) { ctx.moveTo(200, 140); ctx.lineTo(230, 160); } // Правая рука
    if (mistakes > 4) { ctx.moveTo(200, 180); ctx.lineTo(170, 220); } // Левая нога
    if (mistakes > 5) { ctx.moveTo(200, 180); ctx.lineTo(230, 220); } // Правая нога
    ctx.stroke();
  }

  function finishGame(isWin) {
    gameOver = true;
    const bet = state.getBet();
    if (isWin) {
      result.textContent = `Угадал! Выигрыш +${bet * 3}`;
      result.className = 'result-msg win';
      state.win(bet * 3);
    } else {
      result.textContent = `Слово было: ${word}. Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }
  }

  newWordBtn.onclick = init;
  init();
}