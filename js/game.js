/**
 * Игровая логика: таймер обратного отсчёта, показ анаграмм, проверка ответов, результат.
 */

class AnagramGame {
    constructor(config) {
        this.config = config;
        this.container = document.getElementById(config.containerId);

        // Генерация анаграмм из списка слов
        this.anagrams = AnagramGenerator.generate(config.data.words);
        this.totalCount = this.anagrams.length;
        this.currentIndex = 0;
        this.solvedCount = 0;

        // Таймер
        this.timeLimitSec = config.data.timeLimitSec || 60;
        this.timeRemaining = this.timeLimitSec;
        this._timerInterval = null;

        // Настройка отображения счётчика оставшихся слов
        this.showWordCount = config.data.showWordCount !== undefined ? config.data.showWordCount : false;

        // Состояние
        this.isStarted = false;
        this.isFinished = false;

        this.onComplete = config.onComplete || function () { };

        this._render();
    }

    // ─── Рендеринг ───

    _render() {
        this.container.innerHTML = '';

        const wrapper = document.createElement('div');
        wrapper.className = 'glass-panel';
        wrapper.style.position = 'relative';

        // Заголовок
        const title = document.createElement('h2');
        title.className = 'text-center';
        title.textContent = this.config.data.title || 'Анаграммы';
        title.style.marginBottom = '0.5rem';
        wrapper.appendChild(title);

        // Шапка: таймер + счёт
        const header = document.createElement('div');
        header.className = 'game-header';

        const timerEl = document.createElement('div');
        timerEl.className = 'timer-display';
        timerEl.id = 'game-timer';
        timerEl.textContent = this._formatTime(this.timeRemaining);

        const scoreEl = document.createElement('div');
        scoreEl.className = 'score-display';
        scoreEl.id = 'game-score';
        scoreEl.textContent = `Отгадано: 0`;

        header.appendChild(timerEl);
        header.appendChild(scoreEl);

        // Счётчик оставшихся слов
        if (this.showWordCount) {
            const remainEl = document.createElement('div');
            remainEl.className = 'remain-display';
            remainEl.id = 'game-remain';
            remainEl.textContent = `Осталось: ${this.totalCount}`;
            header.appendChild(remainEl);
        }

        wrapper.appendChild(header);

        // Прогресс-бар (по времени)
        const progressContainer = document.createElement('div');
        progressContainer.className = 'progress-bar-container';
        const progressFill = document.createElement('div');
        progressFill.className = 'progress-bar-fill';
        progressFill.id = 'progress-fill';
        progressFill.style.width = '100%';
        progressContainer.appendChild(progressFill);
        wrapper.appendChild(progressContainer);

        // Карточка анаграммы
        const card = document.createElement('div');
        card.className = 'anagram-card';
        card.id = 'anagram-card';
        const letters = document.createElement('div');
        letters.className = 'anagram-letters';
        letters.id = 'anagram-letters';
        card.appendChild(letters);
        wrapper.appendChild(card);

        // Поле ответа
        const answerSection = document.createElement('div');
        answerSection.className = 'answer-section';
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'answer-input';
        input.id = 'answer-input';
        input.placeholder = 'Введите слово...';
        input.autocomplete = 'off';
        input.spellcheck = false;
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn btn-primary';
        submitBtn.id = 'submit-btn';
        submitBtn.textContent = '→';
        submitBtn.style.padding = '0.75rem 1rem';
        submitBtn.style.fontSize = '1.25rem';
        submitBtn.style.flexShrink = '0';
        answerSection.appendChild(input);
        answerSection.appendChild(submitBtn);
        wrapper.appendChild(answerSection);

        this.container.appendChild(wrapper);
        this.wrapper = wrapper;

        // Экран старта
        this._renderStartScreen();

        // События
        this._attachEvents();
    }

    _renderStartScreen() {
        const overlay = document.createElement('div');
        overlay.className = 'start-overlay';
        overlay.id = 'start-overlay';

        const title = document.createElement('h2');
        title.className = 'result-title';
        title.textContent = this.config.data.title || 'Анаграммы';
        title.style.marginBottom = '0.5rem';

        const desc = document.createElement('p');
        desc.textContent = 'Составьте слова из предложенных букв как можно быстрее.';
        desc.style.textAlign = 'center';
        desc.style.maxWidth = '300px';
        desc.style.color = 'var(--text-secondary)';
        desc.style.marginBottom = '0.5rem';

        const timeInfo = document.createElement('p');
        timeInfo.innerHTML = `⏳ Время: <b>${this.timeLimitSec} сек</b>`;
        timeInfo.style.fontSize = '1.1rem';
        timeInfo.style.color = 'var(--primary-color)';
        timeInfo.style.marginBottom = this.showWordCount ? '0.25rem' : '1.5rem';

        overlay.appendChild(title);
        overlay.appendChild(desc);
        overlay.appendChild(timeInfo);

        // Показываем количество слов на экране старта
        if (this.showWordCount) {
            const wordCountInfo = document.createElement('p');
            wordCountInfo.innerHTML = `📝 Слов: <b>${this.totalCount}</b>`;
            wordCountInfo.style.fontSize = '1.1rem';
            wordCountInfo.style.color = 'var(--primary-color)';
            wordCountInfo.style.marginBottom = '1.5rem';
            overlay.appendChild(wordCountInfo);
        }

        const btn = document.createElement('button');
        btn.className = 'btn btn-primary';
        btn.textContent = 'Начать игру';
        btn.style.fontSize = '1.25rem';
        btn.style.padding = '1rem 2rem';

        btn.addEventListener('click', () => {
            overlay.remove();
            this._startGame();
        });

        overlay.appendChild(btn);
        this.wrapper.appendChild(overlay);
    }

    _startGame() {
        this.isStarted = true;
        this._showCurrentAnagram();
        this._startTimer();
    }

    _attachEvents() {
        const input = document.getElementById('answer-input');
        const submitBtn = document.getElementById('submit-btn');

        const checkAnswer = () => {
            if (this.isFinished) return;
            const value = AnagramUtils.cleanWord(input.value);
            if (value.length === 0) return;
            this._checkAnswer(value);
        };

        submitBtn.addEventListener('mousedown', e => e.preventDefault());

        submitBtn.addEventListener('click', () => {
            input.focus();
            checkAnswer();
        });

        input.addEventListener('keypress', e => { if (e.key === 'Enter') checkAnswer(); });
    }

    // ─── Показ анаграммы ───

    _showCurrentAnagram() {
        if (this.currentIndex >= this.totalCount) {
            this._handleFinish(true);
            return;
        }

        const { shuffled } = this.anagrams[this.currentIndex];
        const lettersContainer = document.getElementById('anagram-letters');
        lettersContainer.innerHTML = '';

        shuffled.split('').forEach((letter, i) => {
            const el = document.createElement('span');
            el.className = 'anagram-letter';
            el.textContent = letter;
            el.style.animationDelay = `${i * 0.05}s`;
            lettersContainer.appendChild(el);
        });

        // Очистка и фокус на поле ввода
        const input = document.getElementById('answer-input');
        input.value = '';
        input.classList.remove('correct', 'wrong', 'shake');
        input.focus();
    }

    // ─── Проверка ответа ───

    _checkAnswer(value) {
        const current = this.anagrams[this.currentIndex];
        const input = document.getElementById('answer-input');

        if (value === current.original) {
            // Правильный ответ
            this.solvedCount++;
            this._updateScore();

            input.classList.add('correct');
            input.readOnly = true;

            setTimeout(() => {
                input.readOnly = false;
                input.classList.remove('correct');
                this.currentIndex++;
                this._showCurrentAnagram();
            }, 500);
        } else {
            // Ошибка — анимация и очистка
            input.classList.add('wrong', 'shake');
            setTimeout(() => {
                input.classList.remove('wrong', 'shake');
                input.value = '';
                input.focus();
            }, 400);
        }
    }

    _updateScore() {
        const scoreEl = document.getElementById('game-score');
        if (scoreEl) scoreEl.textContent = `Отгадано: ${this.solvedCount}`;

        // Обновление счётчика оставшихся слов
        if (this.showWordCount) {
            const remainEl = document.getElementById('game-remain');
            if (remainEl) remainEl.textContent = `Осталось: ${this.totalCount - this.solvedCount}`;
        }
    }

    // ─── Таймер ───

    _startTimer() {
        this._timerInterval = setInterval(() => {
            this.timeRemaining--;
            this._updateTimerDisplay();
            this._updateProgress();

            if (this.timeRemaining <= 0) {
                this._handleFinish(false);
            }
        }, 1000);
    }

    _updateTimerDisplay() {
        const el = document.getElementById('game-timer');
        if (!el) return;
        el.textContent = this._formatTime(this.timeRemaining);

        // Цветовые состояния таймера
        el.classList.remove('warning', 'critical');
        if (this.timeRemaining <= 10) {
            el.classList.add('critical');
        } else if (this.timeRemaining <= 30) {
            el.classList.add('warning');
        }
    }

    _updateProgress() {
        const fill = document.getElementById('progress-fill');
        if (!fill) return;
        const pct = Math.max(0, (this.timeRemaining / this.timeLimitSec) * 100);
        fill.style.width = `${pct}%`;
    }

    _formatTime(seconds) {
        const s = Math.max(0, seconds);
        const mins = String(Math.floor(s / 60)).padStart(2, '0');
        const secs = String(s % 60).padStart(2, '0');
        return `⏱ ${mins}:${secs}`;
    }

    // ─── Завершение игры ───

    _handleFinish(allSolved) {
        if (this.isFinished) return;
        this.isFinished = true;
        clearInterval(this._timerInterval);

        // Блокировка ввода
        const input = document.getElementById('answer-input');
        const submitBtn = document.getElementById('submit-btn');
        if (input) input.disabled = true;
        if (submitBtn) submitBtn.disabled = true;

        const timeSpent = this.timeLimitSec - this.timeRemaining;

        // Оверлей с результатом
        const overlay = document.createElement('div');
        overlay.className = 'result-overlay';

        const emoji = document.createElement('div');
        emoji.className = 'result-emoji';
        emoji.textContent = allSolved ? '🎉' : '⏰';

        const titleEl = document.createElement('div');
        titleEl.className = 'result-title';
        titleEl.textContent = allSolved ? 'Все слова отгаданы!' : 'Время вышло!';
        titleEl.style.color = allSolved ? 'var(--color-success)' : 'var(--text-primary)';

        const scoreText = document.createElement('div');
        scoreText.className = 'result-score';
        scoreText.textContent = `Отгадано слов: ${this.solvedCount}`;

        const timeText = document.createElement('div');
        timeText.className = 'result-score';
        timeText.style.marginTop = '0.25rem';
        const m = String(Math.floor(timeSpent / 60)).padStart(2, '0');
        const s = String(timeSpent % 60).padStart(2, '0');
        timeText.textContent = `Время: ${m}:${s}`;

        overlay.appendChild(emoji);
        overlay.appendChild(titleEl);
        overlay.appendChild(scoreText);
        overlay.appendChild(timeText);
        this.wrapper.appendChild(overlay);

        if (typeof this.onComplete === 'function') {
            this.onComplete({
                solved: this.solvedCount,
                total: this.totalCount,
                timeSpent: timeSpent,
                completed: allSolved
            });
        }
    }
}

window.AnagramGame = AnagramGame;
