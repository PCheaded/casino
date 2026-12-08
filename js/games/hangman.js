import { state } from '../main.js';

const WORDS = ['ШЕСТЕРЕНКА', 'МЕХАНИЗМ', 'ТЕОДОР', 'КАЗИНО', 'АЛГОРИТМ', 'ФОРТУНА', 'ДЖЕКПОТ', 'АВТОМАТ', 'МОНЕТА', 'СЛОТЫ'];
const ALPHABET = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ';

export function renderHangman(container) {
  container.innerHTML = `
    <h2 class="game-title">🔤 ВИСЕЛИЦА 🔤</h2>
    <canvas id="hangman-canvas" width="300" height="250" style="display:block; margin:0 auto; background:#0a0a15; border:2px solid #d4af37; border-radius:10px;"></canvas>
    <div id="word-display" style="text-align:center; font-size:2rem; letter-spacing:10px; margin:20px 0; font-family:monospace; color:#d4af37;"></div>
    <div id="keyboard" style="display:flex; flex-wrap:wrap; justify-content:center; gap:5px; max-width:600px; margin:0 auto;"></div>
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
    for (const letter of ALPHABET) {
      const btn = document.createElement('button');
      btn.textContent = letter;
      btn.style.padding = '8px 12px';
      btn.style.background = 'rgba(212,175,55,0.2)';
      btn.style.border = '1px solid #d4af37';
      btn.style.color = '#d4af37';
      btn.style.cursor = 'pointer';
      btn.style.borderRadius = '5px';
      btn.style.fontFamily = 'inherit';
      btn.onclick = () => guessLetter(letter, btn);
      keyboard.appendChild(btn);
    }
  }

  function guessLetter(letter, btn) {
    if (gameOver || guessed.has(letter)) return;
    guessed.add(letter);
    btn.disabled = true;
    btn.style.opacity = 0.3;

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
    ctx.clearRect(0, 0, 300, 250);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(50, 220); ctx.lineTo(200, 220);
    ctx.moveTo(100, 220); ctx.lineTo(100, 40);
    ctx.lineTo(180, 40); ctx.lineTo(180, 70);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.beginPath();
    if (mistakes > 0) ctx.arc(180, 90, 20, 0, Math.PI * 2);
    if (mistakes > 1) { ctx.moveTo(180, 110); ctx.lineTo(180, 160); }
    if (mistakes > 2) { ctx.moveTo(180, 120); ctx.lineTo(150, 140); }
    if (mistakes > 3) { ctx.moveTo(180, 120); ctx.lineTo(210, 140); }
    if (mistakes > 4) { ctx.moveTo(180, 160); ctx.lineTo(150, 200); }
    if (mistakes > 5) { ctx.moveTo(180, 160); ctx.lineTo(210, 200); }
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