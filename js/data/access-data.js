/* ==========================================================================
   BELARUS UNIVERSE — Уровни доступа SECRET ACCESS
   ========================================================================== */

(function (global) {
  'use strict';

  var ACCESS_LEVELS = [
    { level: 0, code: 'VISITOR', title: 'Уровень 0 · Посетитель', description: 'Базовый доступ ко всем образовательным разделам, карте, галерее и стартовым головоломкам.', unlocks: ['Интерактивная карта и 6 областей', 'История, города, природа, культура', 'Начальные загадки'], check: function () { return true; }, requirementText: 'Открыт с первого входа.' },
    { level: 1, code: 'EXPLORER', title: 'Уровень 1 · Исследователь', description: 'Открывает расширенные записи дневника, базовые команды ROOT-консоли и первые архивы сюжета.', unlocks: ['Доступ к Главе I «ПРОЕКТ: БЕЛАРУСЬ»', 'Команды root, status и scan в консоли', 'Расширенный профиль'], check: function (st) { return st.exploredRegions.length >= 2 && st.solvedPuzzles.length >= 1; }, requirementText: 'Изучить 2 области на карте и решить 1 головоломку.' },
    { level: 2, code: 'RESEARCHER', title: 'Уровень 2 · Научный сотрудник', description: 'Открывает доступ к секретным картографическим схемам и второй главе архива.', unlocks: ['Доступ к Главе II сюжета', 'Сложные цепочки головоломок', 'Команда archive в консоли'], check: function (st) { return st.exploredRegions.length >= 3 && st.solvedPuzzles.length >= 3 && st.inventory.length >= 4; }, requirementText: 'Изучить 3 области, решить 3 головоломки и собрать 4 предмета.' },
    { level: 3, code: 'ARCHIVIST', title: 'Уровень 3 · Архивариус', description: 'Позволяет читать восстановленные документы и перехваченные донесения проекта.', unlocks: ['Доступ к Главе III сюжета', 'Команда classified в консоли', 'Редкие записи инвентаря'], check: function (st) { return st.exploredRegions.length >= 5 && st.solvedPuzzles.length >= 4 && st.inventory.length >= 6; }, requirementText: 'Изучить 5 областей, решить 4 головоломки и собрать 6 предметов.' },
    { level: 4, code: 'ROOT', title: 'Уровень 4 · ROOT-доступ', description: 'Высший игровой допуск цифровой вселенной. Открывает финал центральной истории.', unlocks: ['Финальная Глава IV «ПРОЕКТ: БЕЛАРУСЬ»', 'Протокол genesis в консоли', 'Особое достижение'], check: function (st) { return st.exploredRegions.length >= 6 && st.solvedPuzzles.length >= 5 && st.inventory.length >= 8; }, requirementText: 'Изучить все 6 областей, решить 5 головоломок и собрать 8 предметов.' }
  ];

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.AccessData = ACCESS_LEVELS;
})(window);
