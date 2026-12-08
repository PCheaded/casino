export const gameState = {
  totalWin: 0,
  totalLose: 0,
  playTime: 0, // в секундах
  winStreak: 0,
  loseStreak: 0,
  achievements: {},
  
  // Загрузка сохранений
  load() {
    const saved = localStorage.getItem('divineMachinerySave');
    if (saved) {
      const data = JSON.parse(saved);
      this.totalWin = data.totalWin || 0;
      this.totalLose = data.totalLose || 0;
      this.playTime = data.playTime || 0;
      this.achievements = data.achievements || {};
    }
    this.startTimer();
  },

  // Сохранение
  save() {
    localStorage.setItem('divineMachinerySave', JSON.stringify({
      totalWin: this.totalWin,
      totalLose: this.totalLose,
      playTime: this.playTime,
      achievements: this.achievements
    }));
  },

  // Получение текущей ставки
  getBet() {
    const v = parseInt(document.getElementById('bet-amount').value);
    return isNaN(v) || v < 1 ? 1 : v;
  },

  // Таймер игры
  startTimer() {
    setInterval(() => {
      this.playTime++;
      if (this.playTime % 60 === 0) { // каждую минуту проверяем ачивки
        this.checkTimeAchievements();
        this.save();
      }
    }, 1000);
  },

  checkTimeAchievements() {
    if (this.playTime >= 300) this.unlock('first_5_min');
    if (this.playTime >= 3600) this.unlock('no_cure');
    if (this.playTime >= 36000) this.unlock('eat_roll_sleep');
  },

  addWin(amount) {
    this.totalWin += amount;
    this.winStreak++;
    this.loseStreak = 0;
    if (this.totalWin >= 10000) this.unlock('rich');
    if (this.totalWin >= 1000000000) this.unlock('ludoman');
    this.updateUI();
    this.save();
  },

  addLose(amount) {
    this.totalLose += amount;
    this.loseStreak++;
    this.winStreak = 0;
    if (this.loseStreak >= 10) this.unlock('poor');
    this.updateUI();
    this.save();
  },
  
  // Обертка для совместимости со старыми играми (если где-то вызывается state.win / state.lose)
  win(amount) { this.addWin(amount); },
  lose(amount) { this.addLose(amount); },

  unlock(id) {
    if (!this.achievements[id]) {
      this.achievements[id] = true;
      // Вызов всплывашки и Теодора
      const event = new CustomEvent('achievementUnlocked', { detail: id });
      document.dispatchEvent(event);
      this.save();
    }
  },
  
  updateUI() {
    const winEl = document.getElementById('total-win');
    const loseEl = document.getElementById('total-lose');
    if (winEl) winEl.textContent = this.totalWin.toLocaleString();
    if (loseEl) loseEl.textContent = this.totalLose.toLocaleString();
  }
};

export const ACHIEVEMENTS = {
  first_game: { name: 'Первый раз, в первый класс', desc: 'Сыграть в любую игру' },
  first_5_min: { name: 'Начало пути', desc: 'Поиграть 5 минут' },
  rich: { name: 'Богатое состояние', desc: 'Выиграть 10 000' },
  ludoman: { name: 'Лудоман', desc: 'Выиграть 1 000 000 000' },
  no_cure: { name: 'Оно не лечится', desc: 'Поиграть 1 час' },
  poor: { name: 'Бедня', desc: 'Проиграть 10 раз подряд' },
  unique_link: { name: 'УНИКАЛЬНАЯ ссылка', desc: 'Скопировать ссылку' },
  eat_roll_sleep: { name: 'Eat. Roll. Sleep. Repeat', desc: 'Поиграть 10 часов' },
  poke_teodor: { name: 'Руки!', desc: 'Ткнуть Теодора во время игры' }
};