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
    <div style="text-align:center; margin-bottom:20px;">
      <select id="spread-type" style="padding:10px; background:#1a1a2e; color:#d4af37; border:1px solid #d4af37; border-radius:5px; font-family:inherit;">
        <option value="day">Карта дня (1 карта)</option>
        <option value="trip">Триплет (3 карты)</option>
        <option value="cross">Кельтский крест (10 карт)</option>
        <option value="angel">Голос Ангела-Хранителя (3 карты)</option>
        <option value="pentagram">Пентаграмма (5 карт)</option>
        <option value="zodiac">Зодиакальный (12 карт)</option>
      </select>
    </div>
    <div id="tarot-table" style="display:flex; flex-wrap:wrap; justify-content:center; gap:15px; min-height:200px; padding:20px; border:1px dashed #d4af37; border-radius:10px; margin-bottom:20px; background: rgba(0,0,0,0.3);"></div>
    <button class="play-btn" id="deal-tarot">СДЕЛАТЬ РАСКЛАД</button>
    <div class="result-msg" id="result"></div>
  `;

  const table = container.querySelector('#tarot-table');
  const btn = container.querySelector('#deal-tarot');
  const spreadSelect = container.querySelector('#spread-type');
  const result = container.querySelector('#result');
  
  let busy = false;

  const spreadCounts = {
    day: 1, trip: 3, cross: 10, angel: 3, pentagram: 5, zodiac: 12
  };

  btn.onclick = async () => {
    if (busy) return;
    busy = true; btn.disabled = true; result.textContent = ''; table.innerHTML = '';
    
    const count = spreadCounts[spreadSelect.value];
    const bet = state.getBet();
    
    // Списываем ставку за расклад
    state.lose(bet);
    teodor.say(`Раскрываю завесу тайны... Расклад на ${count} карт.`, 'neutral');

    const shuffled = [...CARDS].sort(() => Math.random() - 0.5).slice(0, count);
    
    for (let i = 0; i < count; i++) {
      const cardData = shuffled[i];
      const cardEl = document.createElement('div');
      cardEl.className = 'card back';
      cardEl.style.width = '80px'; cardEl.style.height = '120px';
      cardEl.style.cursor = 'pointer';
      cardEl.style.transition = 'transform 0.5s';
      
      // Анимация вылета карты
      cardEl.style.transform = 'translateY(-50px) scale(0.5)';
      cardEl.style.opacity = '0';
      table.appendChild(cardEl);
      
      await new Promise(r => setTimeout(r, 200));
      cardEl.style.transform = 'translateY(0) scale(1)';
      cardEl.style.opacity = '1';
      
      cardEl.onclick = () => {
        if (cardEl.classList.contains('revealed')) return;
        cardEl.classList.add('revealed');
        cardEl.classList.remove('back');
        cardEl.style.background = '#fff';
        cardEl.style.color = '#000';
        cardEl.style.fontSize = '0.8rem';
        cardEl.style.display = 'flex';
        cardEl.style.flexDirection = 'column';
        cardEl.style.alignItems = 'center';
        cardEl.style.justifyContent = 'center';
        cardEl.style.padding = '5px';
        cardEl.textContent = cardData.name;
        
        // Показываем значение
        const meaning = document.createElement('div');
        meaning.textContent = cardData.meaning;
        meaning.style.fontSize = '0.6rem';
        meaning.style.textAlign = 'center';
        meaning.style.marginTop = '5px';
        cardEl.appendChild(meaning);
        
        teodor.say(`Карта ${cardData.name}: ${cardData.meaning}`, 'neutral');
      };
      
      await new Promise(r => setTimeout(r, 300));
    }

    busy = false; btn.disabled = false;
    result.textContent = `Расклад готов. Нажмите на карты, чтобы открыть их. (Ставка: -${bet})`;
    result.className = 'result-msg';
  };
}