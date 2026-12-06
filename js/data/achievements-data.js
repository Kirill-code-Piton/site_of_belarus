/* ==========================================================================
   BELARUS UNIVERSE — Система достижений исследователя
   ========================================================================== */

(function (global) {
  'use strict';

  var ACHIEVEMENTS = [
    { id: 'ach-first-visit', category: 'Начало путешествия', rarity: 'common', icon: '🌱', title: 'Первый шаг', description: 'Открыть цифровую вселенную Беларуси.', conditionText: 'Посетить сайт впервые.', secret: false, check: function (st) { return st.visitedSections.length >= 1; } },
    { id: 'ach-first-region', category: 'Исследователь Беларуси', rarity: 'common', icon: '🗺️', title: 'Первая область на карте', description: 'Изучить любой регион на интерактивной карте.', conditionText: 'Открыть 1 область Беларуси.', secret: false, check: function (st) { return st.exploredRegions.length >= 1; } },
    { id: 'ach-all-regions', category: 'Исследователь Беларуси', rarity: 'legendary', icon: '👑', title: 'Покоритель шести областей', description: 'Изучить все 6 областей Республики Беларусь.', conditionText: 'Открыть все 6 областей на карте.', secret: false, check: function (st) { return st.exploredRegions.length >= 6; } },
    { id: 'ach-cities-5', category: 'Исследователь Беларуси', rarity: 'uncommon', icon: '🏙️', title: 'Знаток городов', description: 'Изучить 5 городов в каталоге Беларуси.', conditionText: 'Открыть 5 карточек городов.', secret: false, check: function (st) { return st.exploredCities.length >= 5; } },
    { id: 'ach-first-puzzle', category: 'Мастер загадок', rarity: 'uncommon', icon: '🧩', title: 'Первая разгадка', description: 'Решить первую головоломку цифрового атласа.', conditionText: 'Решить 1 любую головоломку.', secret: false, check: function (st) { return st.solvedPuzzles.length >= 1; } },
    { id: 'ach-puzzle-master', category: 'Мастер загадок', rarity: 'epic', icon: '🧠', title: 'Мастер шифров и хроник', description: 'Решить не менее 5 головоломок разных типов.', conditionText: 'Решить 5 головоломок.', secret: false, check: function (st) { return st.solvedPuzzles.length >= 5; } },
    { id: 'ach-synthesizer', category: 'Особые достижения', rarity: 'rare', icon: '⚗️', title: 'Алхимик архива', description: 'Успешно объединить предметы в мастерской инвентаря.', conditionText: 'Создать составной предмет в инвентаре.', secret: false, check: function (st) { return st.inventory.indexOf('polessye-scheme') !== -1 || st.inventory.indexOf('decoded-dispatch') !== -1; } },
    { id: 'ach-story-decoder', category: 'Тайный исследователь', rarity: 'secret', icon: '📡', title: 'След в Полесье', description: 'Расшифровать первый фрагмент секретного сюжета «ПРОЕКТ: БЕЛАРУСЬ».', conditionText: 'Секретное условие: расшифруйте запись в архиве сюжета.', secret: true, check: function (st) { return st.storyFragments.length >= 1; } },
    { id: 'ach-root-access', category: 'Тайный исследователь', rarity: 'secret', icon: '⚡', title: 'Владелец ROOT-допуска', description: 'Достичь максимального уровня доступа SECRET ACCESS.', conditionText: 'Секретное условие: откройте уровень доступа ROOT.', secret: true, check: function (st) { return st.accessLevel >= 4; } }
  ];

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.AchievementsData = ACHIEVEMENTS;
})(window);
