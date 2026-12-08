import { state } from '../main.js';
import { teodor } from '../teodor.js';

const CARDS = [
  { name: 'Шут', meaning: 'Новые начинания, спонтанность, вера в лучшее.' },
  { name: 'Маг', meaning: 'Сила воли, мастерство, концентрация.' },
  { name: 'Жрица', meaning: 'Интуиция, тайные знания, подсознание.' },
  { name: 'Императрица', meaning: 'Плодородие, изобилие, материнство.' },
  { name: 'Император', meaning: 'Стабильность, власть, структура.' },
  { name: 'Иерофант', meaning: 'Традиции, обучение, наставничество.' },
  { name: 'Влюбленные', meaning: 'Выбор, союз, притяжение.' },
  { name: 'Колесница', meaning: 'Победа, контроль, движение вперед.' },
  { name: 'Сила', meaning: 'Мужество, терпение, внутренняя сила.' },
  { name: 'Отшельник', meaning: 'Уединение, поиск истины, самоанализ.' },
  { name: 'Колесо Фортуны', meaning: 'Перемены, цикличность, судьба.' },
  { name: 'Справедливость', meaning: 'Баланс, истина, закон.' },
  { name: 'Повешенный', meaning: 'Пауза, отпускание, новая перспектива.' },
  { name: 'Смерть', meaning: 'Завершение, трансформация, конец цикла.' },
  { name: 'Умеренность', meaning: 'Гармония, баланс, исцеление.' },
  { name: 'Дьявол', meaning: 'Зависимость, искушение, материализм.' },
  { name: 'Башня', meaning: 'Внезапные перемены, разрушение, прозрение.' },
  { name: 'Звезда', meaning: 'Надежда, вдохновение, исцеление.' },
  { name: 'Луна', meaning: 'Иллюзии, страхи, интуиция.' },
  { name: 'Солнце', meaning: 'Радость, успех, позитив.' },
  { name: 'Суд', meaning: 'Пробуждение, переоценка, возрождение.' },
  { name: 'Мир', meaning: 'Завершение, целостность, достижение.' }
];

export function renderTarot(container) {
  container.innerHTML = `
    <h2 class="game-title">🔮 ГАДАНИЕ НА ТАРО 🔮</h2>
    
    <div id="tarot-setup" style="text-align:center; margin-bottom:20px;">
      <p style="margin-bottom:10px;">Выберите расклад:</p>
      <select id="spread-type" style="padding:10px; background:#1a1a2e; color:#d4af37; border:1px solid #d4af37; border-radius:5px; font-family:inherit; font-size:1rem; margin-bottom:20px;">
        <option value="day">Карта дня (1 карта)</option>
        <option value="trip">Триплет (3 карты)</option>
        <option value="angel">Голос Ангела-Хранителя (3 карты)</option>
        <option value="pentagram">Пентаграмма (5 карт)</option>
        <option value="cross">Кельтский крест (10 карт)</option>
        <option value="zodiac">Зодиакальный (12 карт)</option>
      </select>
      <br>
      <button class="play-btn" id="start-tarot">НАЧАТЬ ГАДАНИЕ</button>
    </div>

    <div id="tarot-game" class="hidden">
      <!-- Теодор и его колода -->
      <div style="position:relative; width:100%; height:220px; display:flex; justify-content:center; align-items:flex-end; margin-bottom:20px;">
        
        <div style="position:absolute; bottom:0; z-index:1; text-align:center;">
          <img src="img/teodor/neutral.png" style="width:140px; height:auto; filter: drop-shadow(0 0 15px rgba(212,175,55,0.6));">
          <div style="font-size:0.9rem; color:#d4af37; font-weight:bold; margin-top:-10px;">Теодор</div>
        </div>

        <!-- Карты в руках Теодора -->
        <div id="teodor-hand" style="position:relative; z-index:10; display:flex; gap:5px; justify-content:center; margin-bottom:-15px;">
          <!-- Сюда будут рендериться карты -->
        </div>
      </div>

      <!-- Зона, куда выкладываются вытянутые карты -->
      <div id="tarot-spread" style="display:flex; flex-wrap:wrap; justify-content:center; gap:15px; min-height:150px; padding:20px; border:1px dashed #d4af37; border-radius:10px; background: rgba(0,0,0,0.3); margin-bottom:20px;"></div>
      
      <div style="display:flex; justify-content:center;">
        <button class="play-btn" id="reset-tarot" style="display:none; margin:0;">СДЕЛАТЬ НОВЫЙ РАСКЛАД</button>
      </div>
    </div>

    <div class="result-msg" id="result"></div>
  `;

  const setupDiv = container.querySelector('#tarot-setup');
  const gameDiv = container.querySelector('#tarot-game');
  const spreadEl = container.querySelector('#tarot-spread');
  const teodorHandEl = container.querySelector('#teodor-hand');
  const startBtn = container.querySelector('#start-tarot');
  const resetBtn = container.querySelector('#reset-tarot');
  const spreadSelect = container.querySelector('#spread-type');
  const result = container.querySelector('#result');
  
  let cardsDrawn = 0;
  let totalCards = 0;
  let deck = [];
  let availableHandCards = [];

  const spreadCounts = {
    day: 1, trip: 3, angel: 3, pentagram: 5, cross: 10, zodiac: 12
  };

  startBtn.onclick = () => {
    const bet = state.getBet();
    state.lose(bet); // Списываем за расклад
    
    totalCards = spreadCounts[spreadSelect.value];
    cardsDrawn = 0;
    deck = [...CARDS].sort(() => Math.random() - 0.5);
    availableHandCards = [...deck]; // Копия для руки Теодора
    
    setupDiv.classList.add('hidden');
    gameDiv.classList.remove('hidden');
    resetBtn.style.display = 'none';
    result.textContent = '';
    spreadEl.innerHTML = '';
    
    teodor.say(`Расклад на ${totalCards} карт. Вытягивай по одной карте из моих рук.`);
    renderTeodorHand();
  };

  resetBtn.onclick = () => {
    gameDiv.classList.add('hidden');
    setupDiv.classList.remove('hidden');
    result.textContent = '';
  };

  function renderTeodorHand() {
    teodorHandEl.innerHTML = '';
    // Показываем 3 карты в руках (или меньше, если осталось мало)
    const cardsToShow = Math.min(3, totalCards - cardsDrawn);
    
    for (let i = 0; i < cardsToShow; i++) {
      const cardEl = document.createElement('div');
      cardEl.className = 'card back';
      cardEl.style.width = '50px'; 
      cardEl.style.height = '75px';
      cardEl.style.cursor = 'pointer';
      cardEl.style.transform = `rotate(${i * 10 - 10}deg)`;
      cardEl.style.transition = 'transform 0.2s';
      
      cardEl.onmouseenter = () => cardEl.style.transform = 'translateY(-10px) scale(1.1)';
      cardEl.onmouseleave = () => cardEl.style.transform = `rotate(${i * 10 - 10}deg)`;
      
      cardEl.onclick = () => drawCardFromHand();
      teodorHandEl.appendChild(cardEl);
    }
  }

  function drawCardFromHand() {
    if (cardsDrawn >= totalCards) return;
    
    // Анимация вытягивания: скрываем руку, показываем карту
    teodorHandEl.style.opacity = '0.5';
    
    setTimeout(() => {
      teodorHandEl.style.opacity = '1';
      
      const cardData = deck[cardsDrawn];
      cardsDrawn++;
      
      // Создаем карту на столе
      const cardEl = document.createElement('div');
      cardEl.className = 'card';
      cardEl.style.width = '80px';
      cardEl.style.height = '120px';
      cardEl.style.background = '#fff';
      cardEl.style.color = '#000';
      cardEl.style.display = 'flex';
      cardEl.style.flexDirection = 'column';
      cardEl.style.alignItems = 'center';
      cardEl.style.justifyContent = 'center';
      cardEl.style.padding = '5px';
      cardEl.style.opacity = '0';
      cardEl.style.transform = 'scale(0.5)';
      cardEl.style.transition = 'all 0.4s ease-out';
      
      cardEl.innerHTML = `
        <div style="font-weight:bold; font-size:1rem; margin-bottom:5px; text-align:center;">${cardData.name}</div>
        <div style="font-size:0.7rem; text-align:center; color:#555;">${cardData.meaning}</div>
      `;
      
      spreadEl.appendChild(cardEl);
      
      // Анимация появления
      setTimeout(() => {
        cardEl.style.opacity = '1';
        cardEl.style.transform = 'scale(1)';
      }, 50);

      // Комментарий Теодора
      const phrases = [
        `Карта ${cardData.name}. ${cardData.meaning}`,
        `${cardData.name}... Интересный поворот. ${cardData.meaning}`,
        `Вижу ${cardData.name}. ${cardData.meaning}`
      ];
      teodor.say(phrases[Math.floor(Math.random() * phrases.length)]);

      renderTeodorHand();

      // Если все карты вытянуты
      if (cardsDrawn >= totalCards) {
        teodorHandEl.innerHTML = '';
        resetBtn.style.display = 'block';
        teodor.say("Расклад завершен. Надеюсь, шестеренки судьбы к тебе благосклонны.", 'happy');
      }
    }, 300);
  }
}