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
    
    // Секретное достижение "Руки!"
    this.img.addEventListener('click', () => {
      import('./state.js').then(m => m.gameState.unlock('poke_teodor'));
      this.say("Руки! Не трогай меня во время работы!", 'sad');
    });

    // Реакция на достижения
    document.addEventListener('achievementUnlocked', (e) => {
      this.say("Ого! Новое достижение! Ты становишься легендой...", 'happy');
    });
  }

  setMood(mood) {
    this.img.src = `img/teodor/${mood}.png`;
    if (mood === 'happy') setTimeout(() => this.setMood('neutral'), 3000);
    if (mood === 'sad') setTimeout(() => this.setMood('neutral'), 3000);
  }

  say(text, mood = 'neutral') {
    this.speech.textContent = text;
    this.speech.style.opacity = 1;
    this.setMood(mood);
    
    clearTimeout(this.timeout);
    this.timeout = setTimeout(() => {
      this.speech.style.opacity = 0;
      this.setMood('neutral');
    }, 4000);
  }
}

// Фразы для побед и поражений
export const PHRASES = {
  win: ["Неплохо для смертного.", "Шестеренки судьбы сегодня на твоей стороне.", "Кажется, ты взломал систему."],
  lose: ["Не расстраивайся. Твои монеты просто ушли в мотор мироздания.", "Это было предсказуемо.", "Ой. Кажется, механизм заклинило."]
};

// ВАЖНО: Создаем экземпляр и экспортируем его, чтобы игры могли его использовать
export const teodor = new Teodor();