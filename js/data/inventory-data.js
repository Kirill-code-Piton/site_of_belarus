/* ==========================================================================
   BELARUS UNIVERSE — База предметов инвентаря, редкостей, наборов и объединения
   ========================================================================== */

(function (global) {
  'use strict';

  var RARITIES = {
    common: { id: 'common', label: 'Обычный', color: '#94a3b8' },
    uncommon: { id: 'uncommon', label: 'Необычный', color: '#3ea87a' },
    rare: { id: 'rare', label: 'Редкий', color: '#38bdf8' },
    epic: { id: 'epic', label: 'Эпический', color: '#a855f7' },
    legendary: { id: 'legendary', label: 'Легендарный', color: '#f59e0b' },
    secret: { id: 'secret', label: 'Секретный', color: '#f43f5e' },
    unique: { id: 'unique', label: 'Уникальный', color: '#eab308' }
  };

  var ITEMS = {
    'starter-compass': { id: 'starter-compass', name: 'Компас атласа', category: 'Сюжетные предметы', rarity: 'common', sourceType: 'Цифровой архив (сюжет)', icon: '🧭', description: 'Базовый навигационный инструмент исследователя цифровой вселенной.', discovery: 'Выдаётся автоматически при первом входе в систему.', hint: 'Помогает ориентироваться на интерактивной карте и отслеживать прогресс.' },
    'skorina-page': { id: 'skorina-page', name: 'Лист из пражского издания 1517 г.', category: 'Исторические артефакты', rarity: 'rare', sourceType: 'Исторический источник', icon: '📜', description: 'Цифровая копия гравированной страницы с кириллическим шрифтом Франциска Скорины.', discovery: 'Награда за решение исторической загадки о первопечатнике.', hint: 'Символ Полоцка и начала восточнославянского книгопечатания.' },
    'belaya-vezha-seal': { id: 'belaya-vezha-seal', name: 'Печать Каменецкой башни', category: 'Исторические артефакты', rarity: 'uncommon', sourceType: 'Исторический источник', icon: '🏰', description: 'Оттиск с изображением XIII-вековой оборонительной башни из красного кирпича.', discovery: 'Награда за решение географической головоломки.', hint: 'Напоминает о древних рубежах Брестской земли.' },
    'map-part-1': { id: 'map-part-1', name: 'Фрагмент карты: Западное Полесье', category: 'Фрагменты секретного архива', rarity: 'rare', sourceType: 'Цифровой архив (сюжет)', icon: '🗺️', description: 'Часть старой гидрографической схемы с пометками о скрытом узле связи.', discovery: 'Награда за решение головоломки «Синеокая загадка».', hint: 'Можно объединить с другим фрагментом карты Полесья.' },
    'map-part-2': { id: 'map-part-2', name: 'Фрагмент карты: Припятский разлом', category: 'Фрагменты секретного архива', rarity: 'rare', sourceType: 'Цифровой архив (сюжет)', icon: '🧩', description: 'Вторая половина схемы с координатами и отметкой старой метеостанции.', discovery: 'Награда за решение визуальной загадки.', hint: 'Соедините в инвентаре с фрагментом «Западное Полесье».' },
    'polessye-scheme': { id: 'polessye-scheme', name: 'Восстановленная схема Полесья', category: 'Документы', rarity: 'epic', sourceType: 'Цифровой архив (сюжет)', icon: '📐', description: 'Полная карта аномальных сигналов в пойме Припяти. Открывает путь к архиву №2.', discovery: 'Создано путём объединения двух фрагментов карты Полесья.', hint: 'Ключ к пониманию размещения ретрансляторов «ПРОЕКТ: БЕЛАРУСЬ».' },
    'caesar-key': { id: 'caesar-key', name: 'Цифровой ключ: Сдвиг +1', category: 'Цифровые ключи', rarity: 'epic', sourceType: 'Цифровой архив (сюжет)', icon: '🔑', description: 'Алгоритм сдвига букв на 1 позицию вперёд по русскому алфавиту.', discovery: 'Награда за расшифровку криптограммы.', hint: 'Используется для чтения зашифрованных заметок архива.' },
    'cipher-note': { id: 'cipher-note', name: 'Зашифрованная заметка из Мира', category: 'Зашифрованные сообщения', rarity: 'rare', sourceType: 'Цифровой архив (сюжет)', icon: '✉️', description: 'Перехваченная запись (требует ключа сдвига).', discovery: 'Обнаружено при решении многоступенчатой головоломки.', hint: 'Объедините с «Цифровым ключом: Сдвиг +1» в мастерской инвентаря.' },
    'decoded-dispatch': { id: 'decoded-dispatch', name: 'Расшифрованное донесение №04', category: 'Документы', rarity: 'legendary', sourceType: 'Цифровой архив (сюжет)', icon: '📂', description: 'Снятый с шифра документ: «Система не хранит тайны — она бережёт память о земле».', discovery: 'Получено после расшифровки заметки с помощью ключа.', hint: 'Важное свидетельство для уровня доступа ARCHIVIST.' },
    'kolozha-symbol': { id: 'kolozha-symbol', name: 'Символ Коложского креста', category: 'Найденные символы', rarity: 'secret', sourceType: 'Коллекционный материал', icon: '❖', description: 'Геометрический знак, вдохновлённый майоликовой кладкой XII века в Гродно.', discovery: 'Скрытый символ, обнаруженный в ходе исследования.', hint: 'Входит в коллекцию «Тайна регионов».' },
    'archive-token': { id: 'archive-token', name: 'Кристалл памяти «Нёман»', category: 'Коллекционные материалы', rarity: 'unique', sourceType: 'Цифровой архив (сюжет)', icon: '💎', description: 'Редчайший носитель данных, содержащий индексную запись центрального архива.', discovery: 'Выдаётся за активацию финального протокола genesis.', hint: 'Символ полного восстановления архива «ПРОЕКТ: БЕЛАРУСЬ».' }
  };

  var COMBINATION_RECIPES = [
    { ingredients: ['map-part-1', 'map-part-2'], resultId: 'polessye-scheme', message: 'Два фрагмента идеально совпали! Восстановлена полная схема Полесья.' },
    { ingredients: ['cipher-note', 'caesar-key'], resultId: 'decoded-dispatch', message: 'Ключ применён! Заметка расшифрована в документ №04.' }
  ];

  var ITEM_SETS = [
    { id: 'set-history', name: 'Исторический архив', items: ['skorina-page', 'belaya-vezha-seal'] },
    { id: 'set-project', name: 'Фрагменты проекта', items: ['map-part-1', 'map-part-2', 'polessye-scheme'] },
    { id: 'set-keys', name: 'Цифровые ключи и шифры', items: ['caesar-key', 'cipher-note', 'decoded-dispatch'] }
  ];

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.InventoryData = { RARITIES: RARITIES, ITEMS: ITEMS, COMBINATION_RECIPES: COMBINATION_RECIPES, ITEM_SETS: ITEM_SETS };
})(window);
