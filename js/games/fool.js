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
    
    <!-- Зона с ботом и его картами -->
    <div style="position:relative; width:100%; height:180px; margin-bottom:20px; display:flex; justify-content:center; align-items:flex-end;">
      
      <!-- Теодор (на фоне) -->
      <div style="position:absolute; bottom:0; z-index:1; text-align:center;">
        <img src="img/teodor/neutral.png" style="width:120px; height:auto; filter: drop-shadow(0 0 15px rgba(212,175,55,0.6));">
        <div style="font-size:0.9rem; color:#d4af37; font-weight:bold; margin-top:-10px;">Теодор</div>
      </div>

      <!-- Карты Теодора (на переднем плане) -->
      <div id="bot-hand" style="position:relative; z-index:10; display:flex; gap:5px; justify-content:center; margin-bottom:-20px;">
        <!-- Сюда будут рендериться карты -->
      </div>
      
    </div>

    <div style="text-align:center; font-size:1.2rem; margin:10px 0;">Козырь: <span id="trump" style="color:#ef4444; font-size:1.5rem;"></span></div>
    
    <div id="table-area" style="min-height:120px; display:flex; flex-wrap:wrap; gap:10px; justify-content:center; margin-bottom:20px; border:1px dashed #d4af37; padding:10px; border-radius:10px; background: rgba(0,0,0,0.2);">
      <!-- Карты на столе -->
    </div>
    
    <div id="player-hand" style="display:flex; gap:5px; flex-wrap:wrap; justify-content:center; margin-bottom:20px;"></div>
    
    <div style="display:flex; justify-content:center; gap:15px;">
      <button id="take-btn" class="play-btn" style="display:none; padding:10px 20px; font-size:1rem; margin:0;">ВЗЯТЬ</button>
      <button id="pass-btn" class="play-btn" style="display:none; padding:10px 20px; font-size:1rem; margin:0;">БИТО</button>
    </div>
    
    <div class="result-msg" id="result"></div>
  `;

  const playerHandEl = container.querySelector('#player-hand');
  const botHandEl = container.querySelector('#bot-hand');
  const tableArea = container.querySelector('#table-area');
  const takeBtn = container.querySelector('#take-btn');
  const passBtn = container.querySelector('#pass-btn');
  const result = container.querySelector('#result');
  const trumpEl = container.querySelector('#trump');

  let deck, playerHand, botHand, table, trump, isPlayerTurn, gameOver;

  function init() {
    deck = createDeck();
    trump = deck[0].s;
    trumpEl.textContent = trump;
    playerHand = deck.splice(0, 6);
    botHand = deck.splice(0, 6);
    table = [];
    isPlayerTurn = true;
    gameOver = false;
    result.textContent = '';
    result.className = 'result-msg';
    renderAll();
    takeBtn.style.display = 'none';
    passBtn.style.display = 'none';
  }

  function renderAll() {
    playerHandEl.innerHTML = '';
    botHandEl.innerHTML = '';
    tableArea.innerHTML = '';

    // Рука бота (перекрывает Теодора)
    botHand.forEach(() => {
      const card = document.createElement('div');
      card.className = 'card back';
      // Немного уменьшаем карты бота, чтобы они смотрелись аккуратно перед ним
      card.style.width = '60px';
      card.style.height = '85px';
      card.style.fontSize = '1.5rem';
      // Добавляем легкий наклон для реалистичности
      card.style.transform = `rotate(${Math.random() * 10 - 5}deg)`; 
      botHandEl.appendChild(card);
    });

    // Карты на столе
    table.forEach((c) => {
      tableArea.appendChild(createCardEl(c));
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
      table.push(card);
      playerHand.splice(index, 1);
      isPlayerTurn = false;
      renderAll();
      checkWin();
      setTimeout(botPlay, 1000);
    } else {
      const lastCard = table[table.length - 1];
      if (canBeat(card, lastCard)) {
        table.push(card);
        playerHand.splice(index, 1);
        renderAll();
        checkWin();
        isPlayerTurn = false;
        setTimeout(botRespond, 1000);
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
      const card = botHand.shift();
      table.push(card);
      renderAll();
      isPlayerTurn = true;
      takeBtn.style.display = 'block';
      passBtn.style.display = 'block';
    } else {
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
      botHand.push(...table);
      table = [];
      renderAll();
      isPlayerTurn = true;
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
    botHand.push(...table);
    table = [];
    renderAll();
    isPlayerTurn = true;
    takeBtn.style.display = 'none';
    passBtn.style.display = 'none';
    checkWin();
  };

  function checkWin() {
    if (botHand.length === 0 && table.length === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Бот остался в дураках! Выигрыш +${bet * 2}`;
      result.className = 'result-msg win';
      state.win(bet * 2);
      setTimeout(() => init(), 3000);
    }
    if (playerHand.length === 0 && table.length === 0) {
      gameOver = true;
      const bet = state.getBet();
      result.textContent = `Вы в дураках. Проигрыш -${bet}`;
      result.className = 'result-msg lose';
      state.lose(bet);
      setTimeout(() => init(), 3000);
    }
  }

  init();
}