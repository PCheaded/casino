import { state } from '../main.js';

export function renderTictactoe(container) {
  container.innerHTML = `
    <h2 class="game-title">❌⭕ КРЕСТИКИ-НОЛИКИ ⭕❌</h2>
    <div id="ttt-board" style="display:grid; grid-template-columns:repeat(3, 100px); grid-template-rows:repeat(3, 100px); gap:5px; justify-content:center; margin:20px 0;"></div>
    <button class="play-btn" id="ttt-restart">НОВАЯ ИГРА</button>
    <div class="result-msg" id="result"></div>
  `;

  const boardEl = container.querySelector('#ttt-board');
  const restartBtn = container.querySelector('#ttt-restart');
  const result = container.querySelector('#result');
  let board, isPlayerTurn, gameOver;

  function init() {
    board = Array(9).fill(null);
    isPlayerTurn = true;
    gameOver = false;
    result.textContent = '';
    result.className = 'result-msg';
    render();
  }

  function render() {
    boardEl.innerHTML = '';
    board.forEach((cell, i) => {
      const div = document.createElement('div');
      div.style.background = '#1a1a2e';
      div.style.border = '2px solid #d4af37';
      div.style.display = 'flex';
      div.style.alignItems = 'center';
      div.style.justifyContent = 'center';
      div.style.fontSize = '3rem';
      div.style.cursor = isPlayerTurn && !cell && !gameOver ? 'pointer' : 'default';
      div.style.color = cell === 'X' ? '#4ade80' : '#ef4444';
      div.textContent = cell || '';
      div.onclick = () => handleClick(i);
      boardEl.appendChild(div);
    });
  }

  function handleClick(i) {
    if (!isPlayerTurn || gameOver || board[i]) return;
    board[i] = 'X';
    render();
    if (checkWin('X')) return finishGame('X');
    if (board.every(c => c)) return finishGame('draw');
    isPlayerTurn = false;
    setTimeout(botMove, 500);
  }

  function botMove() {
    if (gameOver) return;
    const empty = board.map((c, i) => c === null ? i : null).filter(v => v !== null);
    if (empty.length === 0) return;
    
    // Простой бот: выиграть, если можно, иначе занять центр/угол
    let move = empty.find(i => canWin(i, 'O')) ?? empty.find(i => canWin(i, 'X')) ?? 
               (empty.includes(4) ? 4 : empty[Math.floor(Math.random() * empty.length)]);
    
    board[move] = 'O';
    render();
    if (checkWin('O')) return finishGame('O');
    if (board.every(c => c)) return finishGame('draw');
    isPlayerTurn = true;
  }

  function canWin(index, player) {
    const copy = [...board];
    copy[index] = player;
    return checkWin(player, copy);
  }

  function checkWin(player, b = board) {
    const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    return wins.some(combo => combo.every(i => b[i] === player));
  }

  function finishGame(winner) {
    gameOver = true;
    const bet = state.getBet();
    if (winner === 'X') {
      result.textContent = `Победа! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else if (winner === 'O') {
      result.textContent = `Поражение. Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    } else {
      result.textContent = 'Ничья! Возврат ставки.';
      result.className = 'result-msg';
    }
  }

  restartBtn.onclick = init;
  init();
}