import { state } from '../main.js';

const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['6','7','8','9','10','J','Q','K','A'];

function createDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({s, r});
  return deck.sort(() => Math.random() - 0.5);
}

function getRankPower(r) { return RANKS.indexOf(r); }

export function renderFool(container) {
  container.innerHTML = `
    <h2 class="game-title">🃏 ДУРАК 🃏</h2>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
      <div id="bot-hand" style="display:flex; gap:5px;"></div>
      <div class="teodor-in-game" style="text-align:center;">
        <img src="img/teodor/neutral.png" style="width:80px; height:auto;">
        <div style="font-size:0.8rem; color:#d4af37;">Теодор</div>
      </div>
    </div>
    <div id="table-area" style="min-height:120px; display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-bottom:20px; border:1px dashed #d4af37; padding:10px;">
      <!-- Сюда кидаются карты -->
    </div>
    <div id="player-hand" style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center; margin-bottom:20px;"></div>
    <div style="display:flex; justify-content:center; gap:15px;">
      <button id="take-btn" class="play-btn" style="display:none; padding:10px 20px; font-size:1rem;">ВЗЯТЬ</button>
      <button id="pass-btn" class="play-btn" style="display:none; padding:10px 20px; font-size:1rem;">БИТО</button>
    </div>
    <div class="result-msg" id="result"></div>
  `;

  const playerHandEl = container.querySelector('#player-hand');
  const botHandEl = container.querySelector('#bot-hand');
  const tableArea = container.querySelector('#table-area');
  const takeBtn = container.querySelector('#take-btn');
  const passBtn = container.querySelector('#pass-btn');
  const result = container.querySelector('#result');

  let deck, playerHand, botHand, table, trump, turn, isPlayerTurn, gameOver;

  function init() {
    deck = createDeck();
    trump = deck[0].s; // Козырь
    playerHand = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
    botHand = [deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop(), deck.pop()];
    table = [];
    turn = 0; // 0 - игрок атакует, 1 - бот атакует
    isPlayerTurn = true;
    gameOver = false;
    result.textContent = '';
    result.className = 'result-msg';
    
    // Показываем козырь
    document.getElementById('trump').textContent = trump;
    
    renderAll();
    takeBtn.style.display = 'none';
    passBtn.style.display = 'none';
  }

  function renderAll() {
    playerHandEl.innerHTML = '';
    botHandEl.innerHTML = '';
    tableArea.innerHTML = '';

    // Карты бота (рубашкой вверх)
    botHand.forEach(() => {
      const card = document.createElement('div');
      card.className = 'card back';
      botHandEl.appendChild(card);
    });

    // Карты стола
    table.forEach((c, i) => {
      const card = createCardEl(c);
      tableArea.appendChild(card);
    });

    // Карты игрока
    playerHand.forEach((c, i) => {
      const card = createCardEl(c);
      card.style.cursor = 'pointer';
      card.onclick = () => playerPlay(i);
      playerHandEl.appendChild(card);
    });
  }

  function createCardEl(c) {
    const el = document.createElement('div');
    el.className = 'card';
    if (['♥','♦'].includes(c.s)) el.classList.add('red');
    el.textContent = c.r + c.s;
    return el;
  }

  function playerPlay(index) {
    if (!isPlayerTurn || gameOver) return;
    const card = playerHand[index];
    
    if (table.length === 0) {
      // Атака
      table.push(card);
      playerHand.splice(index, 1);
      isPlayerTurn = false;
      renderAll();
      checkWin();
      setTimeout(botPlay, 1000);
    } else {
      // Отбив
      const lastCard = table[table.length - 1];
      if (canBeat(card, lastCard)) {
        table.push(card);
        playerHand.splice(index, 1);
        renderAll();
        checkWin();
        // Бот должен побить или взять
        isPlayerTurn = false;
        setTimeout(botRespond, 1000);
      } else {
        teodor.say("Эту карту нельзя побить.", 'sad');
      }
    }
  }

  function canBeat(attack, defend) {
    if (attack.s === defend.s) return getRankPower(attack.r) > getRankPower(defend.r);
    if (attack.s === trump && defend.s !== trump) return true;
    return false;
  }

  function botPlay() {
    if (gameOver) return;
    if (table.length === 0) {
      // Бот атакует
      const card = botHand.shift();
      table.push(card);
      renderAll();
      isPlayerTurn = true;
      takeBtn.style.display = 'block';
      passBtn.style.display = 'block';
    } else {
      // Бот отбивается
      botRespond();
    }
  }

  function botRespond() {
    if (gameOver) return;
    const lastCard = table[table.length - 1];
    const beatable = botHand.find(c => canBeat(c, lastCard));

    if (beatable) {
      botHand.splice(botHand.indexOf(beatable), 1);
      table.push(beatable);
      renderAll();
      takeBtn.style.display = 'block';
      passBtn.style.display = 'block';
      isPlayerTurn = true;
    } else {
      // Бот берет
      botHand.push(...table);
      table = [];
      renderAll();
      isPlayerTurn = true;
      turn = 0;
      takeBtn.style.display = 'none';
      passBtn.style.display = 'none';
    }
    checkWin();
  }

  takeBtn.onclick = () => {
    if (table.length > 0) {
      playerHand.push(...table);
      table = [];
      renderAll();
      isPlayerTurn = false;
      takeBtn.style.display = 'none';
      passBtn.style.display = 'none';
      setTimeout(botPlay, 1000);
    }
  };

  passBtn.onclick = () => {
    // Бот берет
    botHand.push(...table);
    table = [];
    renderAll();
    turn = 0;
    isPlayerTurn = true;
    takeBtn.style.display = 'none';
    passBtn.style.display = 'none';
  };

  function checkWin() {
    if (botHand.length === 0 && table.length === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Бот остался в дураках! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
      teodor.say("Ты обыграл бота. Я впечатлен.", 'happy');
      setTimeout(() => init(), 3000);
    }
    if (playerHand.length === 0 && table.length === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Вы в дураках. Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
      teodor.say("Ха! Ты остался в дураках.", 'happy');
      setTimeout(() => init(), 3000);
    }
  }

  init();
}