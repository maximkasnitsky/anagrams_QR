/**
 * Точка входа — API для интеграции.
 */

const Anagram = {
    init(config) {
        const container = document.getElementById(config.containerId);
        if (!container) {
            console.error(`Контейнер #${config.containerId} не найден.`);
            return;
        }
        container.classList.add('anagram-container');

        if (config.mode === 'create') {
            new AnagramCreator(config);
        } else if (config.mode === 'play') {
            if (!config.data || !config.data.words || config.data.words.length === 0) {
                container.innerHTML = '<p style="text-align:center;color:var(--color-error)">Ошибка загрузки задания.</p>';
                return;
            }
            new AnagramGame(config);
        }
    }
};

window.Anagram = Anagram;
