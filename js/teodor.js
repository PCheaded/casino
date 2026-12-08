export class Teodor {
  constructor() {
    this.el = document.createElement('div');
    this.el.id = 'teodor-widget';
    this.el.innerHTML = `
      <div class="teodor-speech" id="teodor-speech"></div>
      <img src="img/teodor/neutral.png" id="teodor-img" alt="Теодор" onerror="this.style.display='none'">
    `;
    document.body.appendChild(this.el);
    this.speech = this.el.querySelector('#teodor-speech');
    this.img = this.el.querySelector('#teodor-img');
    
    this.img.addEventListener('click', () => {
      import('./state.js').then(m => m.gameState.unlock('poke_teodor'));
      this.say([
        "Руки! Не трогай меня во время работы!",
        "Эй! Я тебе не экспонат!",
        "Осторожнее, мой корпус из хрупкого сплава!",
        "Ты хочешь сбить мне настройки?"
      ], 'sad');
    });

    document.addEventListener('achievementUnlocked', (e) => {
      this.say([
        "Ого! Новое достижение! Ты становишься легендой...",
        "Твои успехи зафиксированы в моей памяти. Впечатляет.",
        "Еще одна ачивка в копилку! Продолжай в том же духе."
      ], 'happy');
    });
  }

  setMood(mood) {
    this.img.src = `img/teodor/${mood}.png`;
    if (mood === 'happy') setTimeout(() => this.setMood('neutral'), 3000);
    if (mood === 'sad') setTimeout(() => this.setMood('neutral'), 3000);
  }

  say(text, mood = 'neutral') {
    if (Array.isArray(text)) {
      text = text[Math.floor(Math.random() * text.length)];
    }
    
    this.speech.textContent = text;
    this.speech.style.opacity = 1;
    this.setMood(mood);
    
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.speech.style.opacity = 0;
      this.setMood('neutral');
    }, 5000); // Увеличил время показа до 5 секунд
  }
}

// Расширенный словарь фраз
export const PHRASES = {
  win: [
    "Неплохо для смертного.",
    "Шестеренки судьбы сегодня на твоей стороне.",
    "Кажется, ты взломал систему. Я горжусь тобой.",
    "Твоя удача сегодня калибрована идеально!",
    "Джекпот? Для меня это просто математика, а для тебя — праздник."
  ],
  lose: [
    "Не расстраивайся. Твои монеты просто ушли в мотор мироздания.",
    "Это было предсказуемо. Алгоритмы неумолимы.",
    "Ой. Кажется, механизм заклинило. Попробуй еще раз.",
    "Ставки сделаны, шестеренки крутятся... но не в твою пользу.",
    "Ну... зато ты узнал что-то новое о теории вероятностей."
  ],
  gameStart: [
    "Начинаем! Шестеренки уже крутятся.",
    "Покажи, на что ты способен.",
    "Удача любит подготовленных. Или тех, у кого много виртуальных денег."
  ],
  random: [
    "Ты знал, что я могу просчитать 10 миллионов комбинаций в секунду?",
    "Иногда я скучаю по тем временам, когда был обычным калькулятором...",
    "Не забывай делать перерывы. Мои шестеренки не вечны, и твои глаза тоже.",
    "Казино всегда в плюсе. Кроме тех случаев, когда в плюсе ты.",
    "Я тут подумал... а что если вероятности — это просто иллюзия?"
  ]
};

export const teodor = new Teodor();
