/**
 * Генерация анаграмм: перемешивание букв каждого слова.
 */

const AnagramGenerator = {
    /**
     * Принимает массив слов, возвращает массив объектов { original, shuffled }.
     * Порядок слов перемешивается для случайной подачи.
     * Гарантирует, что перемешанное слово ≠ оригиналу (если это возможно).
     */
    generate(words) {
        const cleaned = words.map(AnagramUtils.cleanWord).filter(w => w.length > 0);
        if (cleaned.length === 0) return null;

        const result = cleaned.map(word => ({
            original: word,
            shuffled: this._scramble(word)
        }));

        return result;
    },

    /**
     * Перемешивает буквы слова.
     * Повторяет попытки, чтобы результат не совпал с оригиналом
     * (если слово состоит из одинаковых букв — допускается совпадение).
     */
    _scramble(word) {
        // Для слов из 1 буквы или одинаковых букв — вернуть как есть
        const unique = new Set(word.split(''));
        if (word.length <= 1 || unique.size === 1) return word;

        const MAX_ATTEMPTS = 50;
        for (let i = 0; i < MAX_ATTEMPTS; i++) {
            const letters = word.split('');
            AnagramUtils.shuffleArray(letters);
            const shuffled = letters.join('');
            if (shuffled !== word) return shuffled;
        }

        // Крайне маловероятный случай — принудительная перестановка первых двух разных букв
        const letters = word.split('');
        for (let i = 1; i < letters.length; i++) {
            if (letters[i] !== letters[0]) {
                [letters[0], letters[i]] = [letters[i], letters[0]];
                return letters.join('');
            }
        }

        return word;
    }
};

window.AnagramGenerator = AnagramGenerator;
