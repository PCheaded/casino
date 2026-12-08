import { state } from '../main.js';

const SUITS = ['♠','♥','♦','♣'];
const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];

function makeDeck() {
  const deck = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({s,r});
  return deck.sort(()=>Math.random()-0.5);
}
function cardVal(c) {
  if (c.r==='A') return 11;
  if (['J','Q','K'].includes(c.r)) return 10;
  return parseInt(c.r);
}
function handValue(hand) {
  let v = hand.reduce((a,c)=>a+cardVal(c),0);
  let aces = hand.filter(c=>c.r==='A').length;
  while (v>21 && aces>0) { v-=10; aces--; }
  return v;
}

export function renderBlackjack(container) {
  container.innerHTML = `
    <h2 class="game-title">🃏 БЛЭКДЖЕК 🃏</h2>
    <div class="bj-area">
      <div style="text-align:center;font-size:1rem;opacity:0.7">ДИЛЕР: <span id="dealer-val">?</span></div>
      <div class="bj-hand" id="dealer"></div>
      <div style="text-align:center;font-size:1rem;opacity:0.7">ВЫ: <span id="player-val">?</span></div>
      <div class="bj-hand" id="player"></div>
    </div>
    <div class="bj-btns" id="bj-btns" style="display:none">
      <button id="hit">ВЗЯТЬ</button>
      <button id="stand">ХВАТИТ</button>
    </div>
    <button class="play-btn" id="deal">РАЗДАТЬ</button>
    <div class="result-msg" id="result"></div>
  `;
  const dealBtn = container.querySelector('#deal');
  const hitBtn = container.querySelector('#hit');
  const standBtn = container.querySelector('#stand');
  const bjBtns = container.querySelector('#bj-btns');
  const dealerEl = container.querySelector('#dealer');
  const playerEl = container.querySelector('#player');
  const dealerVal = container.querySelector('#dealer-val');
  const playerVal = container.querySelector('#player-val');
  const result = container.querySelector('#result');

  let deck, player, dealer, bet, playing=false;

  function renderCard(c, hidden=false) {
    const el = document.createElement('div');
    el.className = 'card';
    if (hidden) { el.classList.add('back'); el.textContent=''; }
    else {
      el.textContent = c.r + c.s;
      if (['♥','♦'].includes(c.s)) el.classList.add('red');
    }
    return el;
  }

  function renderAll() {
    playerEl.innerHTML='';
    dealerEl.innerHTML='';
    dealer.forEach((c,i)=>dealerEl.appendChild(renderCard(c, playing && i===1)));
    player.forEach(c=>playerEl.appendChild(renderCard(c)));
    playerVal.textContent = handValue(player);
    dealerVal.textContent = playing ? '?' : handValue(dealer);
  }

  async function deal() {
    if (playing) return;
    playing=true; dealBtn.disabled=true; result.textContent=''; bjBtns.style.display='none';
    bet = state.getBet();
    deck = makeDeck();
    player = [deck.pop(), deck.pop()];
    dealer = [deck.pop(), deck.pop()];
    renderAll();
    await new Promise(r=>setTimeout(r,300));
    if (handValue(player)===21) {
      await endRound(true);
    } else {
      bjBtns.style.display='flex';
    }
  }

  async function hit() {
    if (!playing) return;
    player.push(deck.pop());
    renderAll();
    if (handValue(player)>21) await endRound(false);
  }

  async function stand() {
    if (!playing) return;
    playing=false; // reveal dealer
    dealerEl.innerHTML='';
    dealer.forEach(c=>dealerEl.appendChild(renderCard(c)));
    dealerVal.textContent = handValue(dealer);
    await new Promise(r=>setTimeout(r,500));
    while (handValue(dealer)<17) {
      dealer.push(deck.pop());
      dealerEl.innerHTML='';
      dealer.forEach(c=>dealerEl.appendChild(renderCard(c)));
      dealerVal.textContent = handValue(dealer);
      await new Promise(r=>setTimeout(r,500));
    }
    const pv = handValue(player), dv = handValue(dealer);
    await endRound(dv>21 || pv>dv, pv===dv, false);
  }

  async function endRound(playerWin, push=false) {
    playing=false; bjBtns.style.display='none';
    if (push) {
      result.textContent = 'НИЧЬЯ (возврат)';
      result.className = 'result-msg';
    } else if (playerWin) {
      const w = Math.floor(bet*1.5);
      result.textContent = `ПОБЕДА +${w}`;
      result.className='result-msg win'; state.win(w);
    } else {
      result.textContent = `ПРОИГРЫШ -${bet}`;
      result.className='result-msg lose'; state.lose(bet);
    }
    dealBtn.disabled=false;
  }

  dealBtn.addEventListener('click', deal);
  hitBtn.addEventListener('click', hit);
  standBtn.addEventListener('click', stand);
}