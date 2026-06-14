/**
 * Вспомогательные утилиты.
 */

const AnagramUtils = {
    // Перемешивание массива (Фишер — Йетс)
    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    },

    // Валидация: только буквы
    isValidWord(str) {
        return /^\p{L}+$/u.test(str.trim());
    },

    // Очистка: перевести в верхний регистр
    cleanWord(str) {
        return str.trim().toUpperCase();
    }
};

window.AnagramUtils = AnagramUtils;
