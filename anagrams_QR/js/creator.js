/**
 * Режим создания: форма для ввода слов, предпросмотр анаграмм и сохранение шаблона.
 */

class AnagramCreator {
    constructor(config) {
        this.config = config;
        this.container = document.getElementById(config.containerId);
        this.words = [];
        this.generatedAnagrams = null;
        this._render();
    }

    _render() {
        this.container.innerHTML = `
            <div class="creator-layout" style="display: flex; flex-direction: column; gap: 2rem;">
                <div class="glass-panel creator-form">
                    <h2 class="text-center">Создание Анаграмм</h2>

                    <div class="form-group">
                        <label class="form-label" for="task-title">Название задания</label>
                        <input type="text" id="task-title" class="form-input" placeholder="Например: Угадай животных" value="Анаграммы">
                    </div>

                    <div class="form-group">
                        <label class="form-label" for="word-input">Добавить слово</label>
                        <div class="flex gap-2">
                            <input type="text" id="word-input" class="form-input" placeholder="Введите слово">
                            <button id="add-word-btn" class="btn btn-primary">+</button>
                        </div>
                        <p id="word-error" style="color: var(--color-error); font-size: 0.875rem; margin-top: 0.5rem; display: none;"></p>
                    </div>

                    <div id="words-list-container" style="display: flex; gap: 0.5rem; flex-wrap: wrap;" class="mb-4"></div>

                    <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 1.5rem 0;">
                    <h3 style="font-size: 1rem; margin-bottom: 1rem;">Настройки игры</h3>

                    <div class="form-group">
                        <label class="form-label" for="time-limit">Время выполнения (в секундах)</label>
                        <input type="number" id="time-limit" class="form-input" placeholder="Например: 60" value="60" min="10" max="600" style="max-width: 200px;">
                    </div>

                    <div class="form-group">
                        <label class="toggle-label" for="show-word-count" style="display: flex; align-items: center; gap: 0.75rem; cursor: pointer; user-select: none;">
                            <input type="checkbox" id="show-word-count" style="width: 1.15rem; height: 1.15rem; accent-color: var(--primary-color); cursor: pointer;">
                            <span class="form-label" style="margin-bottom: 0;">Показывать количество оставшихся слов</span>
                        </label>
                    </div>

                    <div class="flex justify-center gap-4 mt-4">
                        <button id="generate-btn" class="btn btn-secondary">Сгенерировать</button>
                        <button id="save-btn" class="btn btn-primary" disabled>💾 Сохранить задание</button>
                    </div>
                </div>

                <div class="glass-panel hidden" id="preview-panel">
                    <h3 class="text-center mb-4">Предпросмотр анаграмм</h3>
                    <div id="preview-container"></div>
                </div>
            </div>
        `;
        this._attachEvents();
    }

    _attachEvents() {
        const wordInput = document.getElementById('word-input');
        const addBtn = document.getElementById('add-word-btn');
        const generateBtn = document.getElementById('generate-btn');
        const saveBtn = document.getElementById('save-btn');

        const addWord = () => {
            this._addWord(wordInput.value);
            wordInput.value = '';
            wordInput.focus();
        };

        addBtn.addEventListener('click', addWord);
        wordInput.addEventListener('keypress', e => { if (e.key === 'Enter') addWord(); });

        generateBtn.addEventListener('click', () => {
            if (this.words.length === 0) return this._showError('Добавьте хотя бы одно слово.');
            this._generatePreview();
        });

        saveBtn.addEventListener('click', () => {
            if (!this.generatedAnagrams) return;

            const titleInput = document.getElementById('task-title');
            const timeLimitInput = document.getElementById('time-limit');
            let timeLimitSec = parseInt(timeLimitInput.value, 10);

            // Валидация времени
            if (isNaN(timeLimitSec) || timeLimitSec < 10) timeLimitSec = 60;
            if (timeLimitSec > 600) timeLimitSec = 600;

            const showWordCount = document.getElementById('show-word-count').checked;

            const config = {
                title: titleInput.value.trim() || 'Анаграммы',
                words: [...this.words],
                timeLimitSec: timeLimitSec,
                showWordCount: showWordCount
            };

            if (typeof this.config.onConfigGenerated === 'function') {
                this.config.onConfigGenerated(config);
            }
        });
    }

    _addWord(raw) {
        document.getElementById('word-error').style.display = 'none';

        if (!AnagramUtils.isValidWord(raw)) {
            return this._showError('Используйте только буквы (без пробелов, цифр и спецсимволов).');
        }

        const word = AnagramUtils.cleanWord(raw);

        if (word.length < 2) {
            return this._showError('Слово должно содержать минимум 2 буквы.');
        }

        if (this.words.includes(word)) {
            return this._showError('Это слово уже добавлено.');
        }

        this.words.push(word);
        this._renderWordsList();

        // Очистка текущей генерации при изменении списка слов
        this.generatedAnagrams = null;
        document.getElementById('save-btn').disabled = true;
        document.getElementById('preview-panel').classList.add('hidden');
    }

    _removeWord(word) {
        this.words = this.words.filter(w => w !== word);
        this._renderWordsList();

        // Очистка текущей генерации при изменении списка слов
        this.generatedAnagrams = null;
        document.getElementById('save-btn').disabled = true;
        document.getElementById('preview-panel').classList.add('hidden');
    }

    _showError(msg) {
        const el = document.getElementById('word-error');
        el.textContent = msg;
        el.style.display = 'block';
    }

    _renderWordsList() {
        const container = document.getElementById('words-list-container');
        container.innerHTML = '';
        this.words.forEach(word => {
            const badge = document.createElement('div');
            Object.assign(badge.style, {
                backgroundColor: 'var(--primary-color)', color: 'white',
                padding: '0.5rem 1rem', borderRadius: 'var(--border-radius-full)',
                display: 'flex', alignItems: 'center', gap: '0.5rem',
                fontSize: '0.875rem', fontWeight: 'bold'
            });
            const text = document.createElement('span');
            text.textContent = word;
            const removeBtn = document.createElement('span');
            removeBtn.textContent = '✕';
            removeBtn.style.cursor = 'pointer';
            removeBtn.style.opacity = '0.8';
            removeBtn.addEventListener('click', () => this._removeWord(word));
            badge.appendChild(text);
            badge.appendChild(removeBtn);
            container.appendChild(badge);
        });
    }

    _generatePreview() {
        const result = AnagramGenerator.generate(this.words);
        if (!result) {
            return this._showError('Не удалось сгенерировать анаграммы.');
        }

        this.generatedAnagrams = result;
        const panel = document.getElementById('preview-panel');
        const container = document.getElementById('preview-container');
        panel.classList.remove('hidden');
        container.innerHTML = '';

        // Отображение каждой анаграммы: оригинал → перемешанное
        result.forEach(item => {
            const row = document.createElement('div');
            Object.assign(row.style, {
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: '0.5rem', padding: '0.75rem 0',
                borderBottom: '1px solid #e2e8f0',
                overflow: 'hidden'
            });

            // Оригинальное слово
            const original = document.createElement('span');
            original.textContent = item.original;
            Object.assign(original.style, {
                fontWeight: '700', fontSize: '0.9rem',
                color: 'var(--text-primary)', textAlign: 'right',
                flex: '1', overflow: 'hidden', textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
            });

            // Стрелка
            const arrow = document.createElement('span');
            arrow.textContent = '→';
            Object.assign(arrow.style, {
                fontSize: '1rem', color: 'var(--text-secondary)',
                flexShrink: '0', padding: '0 0.25rem'
            });

            // Анаграмма (перемешанные буквы)
            const shuffled = document.createElement('span');
            shuffled.textContent = item.shuffled;
            Object.assign(shuffled.style, {
                fontWeight: '700', fontSize: '0.9rem', letterSpacing: '0.1em',
                color: 'var(--primary-color)', textAlign: 'left',
                flex: '1', overflow: 'hidden', textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
            });

            row.appendChild(original);
            row.appendChild(arrow);
            row.appendChild(shuffled);
            container.appendChild(row);
        });

        document.getElementById('save-btn').disabled = false;
    }
}

window.AnagramCreator = AnagramCreator;
