import { gameState, ACHIEVEMENTS } from './state.js';
import { Teodor } from './teodor.js';

// Импорт всех 21 игры
import { renderSlots } from './games/slots.js';
import { renderRoulette } from './games/roulette.js';
import { renderDice } from './games/dice.js';
import { renderCoinflip } from './games/coinflip.js';
import { renderBlackjack } from './games/blackjack.js';
import { renderWheel } from './games/wheel.js';
import { renderCrash } from './games/crash.js';
import { renderMines } from './games/mines.js';
import { renderPlinko } from './games/plinko.js';
import { renderKeno } from './games/keno.js';

import { renderRacing } from './games/racing.js';
import { renderScratch } from './games/scratch.js';
import { renderFool } from './games/fool.js';
import { renderCheckers } from './games/checkers.js';
import { renderHangman } from './games/hangman.js';
import { renderTictactoe } from './games/tictactoe.js';
import { renderRps } from './games/rps.js';
import { renderLottery } from './games/lottery.js';
import { renderHighCard } from './games/highcard.js';
import { renderBaccarat } from './games/baccarat.js';
import { renderTarot } from './games/tarot.js';

// Экспортируем состояние для игр
export const state = gameState; 

// Список всех игр
const games = {
  slots: renderSlots,
  roulette: renderRoulette,
  dice: renderDice,
  coinflip: renderCoinflip,
  blackjack: renderBlackjack,
  wheel: renderWheel,
  crash: renderCrash,
  mines: renderMines,
  plinko: renderPlinko,
  keno: renderKeno,
  racing: renderRacing,
  scratch: renderScratch,
  fool: renderFool,
  checkers: renderCheckers,
  hangman: renderHangman,
  tictactoe: renderTictactoe,
  rps: renderRps,
  lottery: renderLottery,
  highcard: renderHighCard,
  baccarat: renderBaccarat,
  tarot: renderTarot
};

const container = document.getElementById('game-container');
const teodor = new Teodor(); // Инициализация Теодора

// Инициализация состояния при старте
gameState.load();
gameState.updateUI();

// Копирование ссылки по клику на логотип
document.getElementById('site-logo').addEventListener('click', () => {
  navigator.clipboard.writeText(window.location.href);
  teodor.say("Ссылка скопирована. Теперь ты можешь поделиться своим безумием.", 'happy');
  gameState.unlock('unique_link');
});

// Модальное окно статистики
const statsModal = document.getElementById('stats-modal');
document.getElementById('open-stats').onclick = () => {
  statsModal.classList.remove('hidden');
  document.getElementById('stat-time').textContent = `${Math.floor(gameState.playTime/3600)}ч ${Math.floor((gameState.playTime%3600)/60)}м`;
  document.getElementById('stat-win').textContent = gameState.totalWin.toLocaleString();
  document.getElementById('stat-lose').textContent = gameState.totalLose.toLocaleString();
  
  const list = document.getElementById('achievements-list');
  list.innerHTML = '';
  for (const [id, data] of Object.entries(ACHIEVEMENTS)) {
    const unlocked = gameState.achievements[id];
    const color = unlocked ? '#d4af37' : '#555';
    list.innerHTML += `<div style="padding:10px; border:1px solid ${color}; border-radius:5px; background:${unlocked ? 'rgba(212,175,55,0.1)' : 'transparent'}; opacity:${unlocked ? 1 : 0.6};">
      <div style="color:${color}; font-weight:bold; margin-bottom:3px;">${unlocked ? '🏆' : '🔒'} ${data.name}</div>
      <div style="font-size:0.85rem; color:#aaa;">${data.desc}</div>
    </div>`;
  }
};
document.getElementById('close-stats').onclick = () => statsModal.classList.add('hidden');

// Слушатель новых достижений (вызывает всплывашку и реакцию Теодора)
document.addEventListener('achievementUnlocked', (e) => {
  const name = ACHIEVEMENTS[e.detail].name;
  const toast = document.createElement('div');
  toast.className = 'achievement-toast';
  toast.textContent = `🏆 Достижение: ${name}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
  
  teodor.say(`Ачивка "${name}"! Ты просто механический гений.`, 'happy');
});

// Загрузка игр
let currentGame = null;
function loadGame(name) {
  if (currentGame && currentGame.destroy) currentGame.destroy();
  container.innerHTML = '';
  
  if (games[name]) {
    currentGame = games[name](container);
    gameState.unlock('first_game'); // Достижение за первую игру
  } else {
    container.innerHTML = `<h2 class="game-title">В РАЗРАБОТКЕ</h2><p style="text-align:center">Теодор еще калибрует шестеренки для этой игры...</p>`;
    teodor.say("Эту игру я еще не изобрел. Подожди немного.", 'neutral');
  }
}

// Обработка вкладок
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    loadGame(tab.dataset.game);
  });
});

// Быстрые ставки
document.querySelectorAll('.bet-quick button').forEach(b => {
  b.addEventListener('click', () => {
    document.getElementById('bet-amount').value = b.dataset.bet;
  });
});

// Запуск первой игры по умолчанию
loadGame('slots');