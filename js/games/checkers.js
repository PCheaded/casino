import { state } from '../main.js';

export function renderCheckers(container) {
  container.innerHTML = `
    <h2 class="game-title">⚫ ШАШКИ ⚫</h2>
    <div style="text-align:center; margin-bottom:10px;">Ваш ход: <span id="turn-indicator" style="color:#4ade80;">ДА</span></div>
    <div id="board" style="display:grid; grid-template-columns:repeat(8, 1fr); width:400px; height:400px; margin:0 auto; border:3px solid #d4af37; background:#5c4033;"></div>
    <button class="play-btn" id="restart" style="margin-top:20px;">НОВАЯ ИГРА</button>
    <div class="result-msg" id="result"></div>
  `;

  const boardEl = container.querySelector('#board');
  const turnIndicator = container.querySelector('#turn-indicator');
  const restartBtn = container.querySelector('#restart');
  const result = container.querySelector('#result');

  let board = [];
  let selected = null;
  let isPlayerTurn = true;
  let gameOver = false;

  function init() {
    board = Array(8).fill(null).map(() => Array(8).fill(null));
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) board[r][c] = 'bot';
      }
    }
    for (let r = 5; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if ((r + c) % 2 === 1) board[r][c] = 'player';
      }
    }
    selected = null;
    isPlayerTurn = true;
    gameOver = false;
    result.textContent = '';
    turnIndicator.textContent = 'ДА';
    render();
  }

  function render() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = document.createElement('div');
        cell.style.width = '100%';
        cell.style.height = '100%';
        cell.style.background = (r + c) % 2 === 0 ? '#f0d878' : '#8b6914';
        cell.style.display = 'flex';
        cell.style.alignItems = 'center';
        cell.style.justifyContent = 'center';
        cell.style.cursor = isPlayerTurn ? 'pointer' : 'default';
        
        if (selected && selected.r === r && selected.c === c) {
          cell.style.boxShadow = 'inset 0 0 15px #4ade80';
        }

        const piece = board[r][c];
        if (piece) {
          const dot = document.createElement('div');
          dot.style.width = '70%';
          dot.style.height = '70%';
          dot.style.borderRadius = '50%';
          dot.style.background = piece === 'player' ? '#ef4444' : '#171717';
          dot.style.border = '3px solid #333';
          cell.appendChild(dot);
        }

        cell.onclick = () => handleClick(r, c);
        boardEl.appendChild(cell);
      }
    }
  }

  function handleClick(r, c) {
    if (!isPlayerTurn || gameOver) return;

    if (selected) {
      if (isValidMove(selected.r, selected.c, r, c, 'player')) {
        makeMove(selected.r, selected.c, r, c, 'player');
        selected = null;
        isPlayerTurn = false;
        turnIndicator.textContent = 'НЕТ';
        render();
        setTimeout(botTurn, 500);
        return;
      }
    }

    if (board[r][c] === 'player') {
      selected = { r, c };
      render();
    } else {
      selected = null;
      render();
    }
  }

  function isValidMove(fr, fc, tr, tc, player) {
    if (tr < 0 || tr > 7 || tc < 0 || tc > 7) return false;
    if (board[tr][tc] !== null) return false;

    const dr = tr - fr;
    const dc = tc - fc;
    const absDr = Math.abs(dr);
    const absDc = Math.abs(dc);

    // Ход на 1 клетку (для простоты, без дамок)
    if (absDr === 1 && absDc === 1) {
      // Проверка направления (игрок ходит вверх, бот вниз)
      if (player === 'player' && dr > 0) return false;
      if (player === 'bot' && dr < 0) return false;
      return true;
    }

    // Взятие (через одну клетку)
    if (absDr === 2 && absDc === 2) {
      const mr = fr + dr / 2;
      const mc = fc + dc / 2;
      const enemy = player === 'player' ? 'bot' : 'player';
      if (board[mr][mc] === enemy) {
        if (player === 'player' && dr > 0) return false;
        if (player === 'bot' && dr < 0) return false;
        return true;
      }
    }
    return false;
  }

  function makeMove(fr, fc, tr, tc, player) {
    const dr = tr - fr;
    const dc = tc - fc;
    if (Math.abs(dr) === 2) {
      board[fr + dr / 2][fc + dc / 2] = null;
    }
    board[tr][tc] = player;
    board[fr][fc] = null;
    checkWin();
  }

  function botTurn() {
    if (gameOver) return;
    const moves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === 'bot') {
          for (let tr = 0; tr < 8; tr++) {
            for (let tc = 0; tc < 8; tc++) {
              if (isValidMove(r, c, tr, tc, 'bot')) {
                moves.push({ fr: r, fc: c, tr, tc });
              }
            }
          }
        }
      }
    }

    if (moves.length > 0) {
      // Приоритет на взятие
      const captures = moves.filter(m => Math.abs(m.tr - m.fr) === 2);
      const move = captures.length > 0 ? captures[0] : moves[Math.floor(Math.random() * moves.length)];
      makeMove(move.fr, move.fc, move.tr, move.tc, 'bot');
      render();
    }
    
    isPlayerTurn = true;
    turnIndicator.textContent = 'ДА';
  }

  function checkWin() {
    let playerPieces = 0;
    let botPieces = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === 'player') playerPieces++;
        if (board[r][c] === 'bot') botPieces++;
      }
    }

    if (botPieces === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Победа! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
    } else if (playerPieces === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Поражение. Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
    }
  }

  restartBtn.onclick = init;
  init();
}