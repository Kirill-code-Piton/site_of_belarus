/* ==========================================================================
   BELARUS UNIVERSE — Безопасная виртуальная ROOT-консоль (без eval)
   ========================================================================== */

(function (global) {
  'use strict';

  function buildConsoleDOM() {
    if (document.getElementById('root-console-overlay')) return;

    var overlay = document.createElement('div');
    overlay.id = 'root-console-overlay';
    overlay.className = 'root-console-overlay';
    overlay.innerHTML =
      '<div class="root-terminal" role="dialog" aria-modal="true" aria-label="ROOT Console">' +
      '<div class="terminal-topbar">' +
      '<div class="terminal-status"><span class="terminal-led"></span>' +
      '<span id="term-header-text">BELARUS UNIVERSE // ROOT ACCESS INTERFACE</span></div>' +
      '<button type="button" class="terminal-close-btn" id="term-close-btn">ESC · Закрыть</button>' +
      '</div>' +
      '<div class="terminal-output" id="term-output"></div>' +
      '<form class="terminal-input-row" id="term-form" autocomplete="off">' +
      '<span class="terminal-prompt" id="term-prompt">visitor@by-atlas:~$</span>' +
      '<input type="text" class="terminal-input" id="term-input" placeholder="Введите команду (help)..." spellcheck="false">' +
      '</form>' +
      '</div>';
    document.body.appendChild(overlay);
  }

  function initConsole() {
    buildConsoleDOM();

    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var Nav = global.BelarusUniverse.Nav;
    var Inventory = global.BelarusUniverse.Inventory;

    var overlay = document.getElementById('root-console-overlay');
    var output = document.getElementById('term-output');
    var form = document.getElementById('term-form');
    var input = document.getElementById('term-input');
    var closeBtn = document.getElementById('term-close-btn');
    var promptEl = document.getElementById('term-prompt');

    var history = [];
    var historyIdx = -1;
    var booted = false;

    function printLine(text, cls) {
      var div = document.createElement('div');
      div.className = 'term-line' + (cls ? ' ' + cls : '');
      div.textContent = text;
      output.appendChild(div);
      output.scrollTop = output.scrollHeight;
    }

    function updatePrompt() {
      var st = State.getState();
      promptEl.textContent = State.getAccessLabel(st.accessLevel).toLowerCase() + '@by-atlas:~$';
    }

    function bootSequence() {
      if (booted) return;
      booted = true;
      var lines = [
        'BELARUS UNIVERSE SYSTEM',
        'ROOT ACCESS INTERFACE v1.8',
        'SYSTEM STATUS: ONLINE',
        'Введите "help" для списка базовых команд. Для автодополнения нажмите Tab.'
      ];
      lines.forEach(function (line, idx) {
        setTimeout(function () { printLine(line, 'is-system'); }, idx * 140);
      });
    }

    function openConsole() {
      updatePrompt();
      overlay.classList.add('open');
      bootSequence();
      setTimeout(function () { input.focus(); }, 60);
      if (Audio) Audio.playClick();
    }

    function closeConsole() { overlay.classList.remove('open'); }

    function navTo(relPath) {
      var inSubfolder = global.location.pathname.indexOf('/pages/') !== -1 || global.location.pathname.indexOf('/regions/') !== -1;
      if (Nav && Nav.navigateSmoothly) { closeConsole(); Nav.navigateSmoothly((inSubfolder ? '../' : '') + relPath); } else { global.location.href = (inSubfolder ? '../' : '') + relPath; }
    }

    var COMMANDS = {
      help: function () {
        printLine('ДОСТУПНЫЕ КОМАНДЫ:', 'is-system');
        printLine('  help         — список команд');
        printLine('  clear        — очистить терминал');
        printLine('  status       — статус системы и уровень доступа');
        printLine('  profile      — сводка профиля исследователя');
        printLine('  progress     — общий прогресс вселенной (%)');
        printLine('  regions      — список областей Беларуси');
        printLine('  cities       — переход в каталог городов');
        printLine('  map          — открыть интерактивную карту');
        printLine('  history      — открыть исторический архив');
        printLine('  inventory    — открыть инвентарь');
        printLine('  puzzles      — открыть центр головоломок');
        printLine('  achievements — открыть достижения');
        printLine('  secrets      — количество найденных секретов');
        printLine('  scan         — сканирование цифровой вселенной');
        printLine('  coordinates  — координаты центра Беларуси');
        printLine('  about        — информация о системе');
        printLine('  version      — версия платформы');
      },
      clear: function () { output.innerHTML = ''; },
      about: function () { printLine('Цифровая вселенная Беларуси — интерактивный образовательный и игровой атлас.', 'is-system'); },
      version: function () { printLine('BELARUS UNIVERSE ATLAS · BUILD 8.0 · STATIC VANILLA CORE'); },
      coordinates: function () { printLine('ГЕОГРАФИЧЕСКИЙ ОРИЕНТИР: 53.9006° N, 27.5590° E (Минск)'); },
      status: function () {
        var st = State.getState();
        printLine('SYSTEM STATUS: ONLINE', 'is-system');
        printLine('CLEARANCE: LEVEL ' + st.accessLevel + ' (' + State.getAccessLabel(st.accessLevel) + ')');
        printLine('ATMOSPHERE: ' + st.settings.atmosphere.toUpperCase() + ' | WEATHER: ' + st.settings.weather.toUpperCase());
      },
      profile: function () {
        var st = State.getState();
        printLine('ИССЛЕДОВАТЕЛЬ :: ' + State.getAccessLabel(st.accessLevel), 'is-system');
        printLine('Областей изучено: ' + st.exploredRegions.length + ' / 6');
        printLine('Головоломок решено: ' + st.solvedPuzzles.length);
        printLine('Предметов в инвентаре: ' + st.inventory.length);
        printLine('Достижений открыто: ' + st.unlockedAchievements.length);
      },
      progress: function () { printLine('ОБЩИЙ ПРОГРЕСС ВСЕЛЕННОЙ: ' + State.getExplorationPercent() + '%', 'is-system'); },
      secrets: function () {
        var st = State.getState();
        printLine('Обнаружено секретов: ' + st.secretsFound.length + ' | Фрагментов сюжета: ' + st.storyFragments.length);
      },
      regions: function () { printLine('ОБЛАСТИ БЕЛАРУСИ: Брестская, Витебская, Гомельская, Гродненская, Минская, Могилёвская + г. Минск.'); },
      scan: function () {
        printLine('ЗАПУСК СКАНИРОВАНИЯ СЕКТОРОВ...', 'is-system');
        setTimeout(function () { printLine('ANOMALY DETECTED: Припятский узел (Полесье) передаёт слабый архивный сигнал.', 'is-secret'); }, 350);
      },
      map: function () { navTo('index.html#map-section'); },
      cities: function () { navTo('pages/cities.html'); },
      history: function () { navTo('pages/history.html'); },
      inventory: function () { navTo('pages/inventory.html'); },
      puzzles: function () { navTo('pages/puzzles.html'); },
      achievements: function () { navTo('pages/achievements.html'); },
      root: function () {
        var st = State.getState();
        if (st.accessLevel < 1) {
          printLine('ACCESS DENIED. INSUFFICIENT CLEARANCE LEVEL.', 'is-error');
          printLine('Требуется минимум LEVEL 1 (EXPLORER). Изучите 2 области и решите 1 головоломку.');
          return;
        }
        State.addUnique('secretsFound', 'cmd-root', { category: 'story', title: 'Секретная команда: root', text: 'Активирован системный отклик ROOT-консоли.' });
        printLine('ROOT NODE ACKNOWLEDGED. Ищите команды: archive, anomaly, classified, genesis.', 'is-secret');
      },
      anomaly: function () {
        State.addUnique('secretsFound', 'cmd-anomaly', { category: 'story', title: 'Обнаружена аномалия через консоль', text: 'Введён скрытый запрос anomaly.' });
        if (Inventory) Inventory.grantItem('kolozha-symbol');
        printLine('ANOMALY DETECTED. ARCHIVE FRAGMENT LOGGED.', 'is-secret');
      },
      archive: function () {
        var st = State.getState();
        if (st.accessLevel < 2) {
          printLine('ACCESS DENIED. INSUFFICIENT CLEARANCE LEVEL.', 'is-error');
          printLine('Для доступа к команде archive требуется LEVEL 2 (RESEARCHER).');
          return;
        }
        printLine('АРХИВ «ПРОЕКТ: БЕЛАРУСЬ»: 4 контура памяти активны. Подробности в разделе Секретный сюжет.', 'is-secret');
      },
      classified: function () {
        var st = State.getState();
        if (st.accessLevel < 3) {
          printLine('ACCESS DENIED. INSUFFICIENT CLEARANCE LEVEL.', 'is-error');
          printLine('Требуется LEVEL 3 (ARCHIVIST).');
          return;
        }
        printLine('CLASSIFIED NOTE: Координаты Полесья и ключ сдвига +1 связаны с Главой II и III.', 'is-secret');
      },
      genesis: function () {
        var st = State.getState();
        if (st.accessLevel < 4) {
          printLine('ACCESS DENIED. INSUFFICIENT CLEARANCE LEVEL.', 'is-error');
          printLine('Финальный протокол genesis доступен только на уровне LEVEL 4 (ROOT).');
          return;
        }
        State.addUnique('secretsFound', 'cmd-genesis');
        if (Inventory) Inventory.grantItem('archive-token');
        printLine('=== ПРОТОКОЛ GENESIS АКТИВИРОВАН ===', 'is-secret');
        printLine('Вы полностью восстановили цифровую вселенную Беларуси. Спасибо за исследование!', 'is-system');
      },
      unlock: function () {
        printLine('Подсказка системы: повышение уровня доступа происходит автоматически при исследовании регионов и решении головоломок.', 'is-secret');
      }
    };

    var publicCommandNames = ['help', 'clear', 'about', 'status', 'profile', 'map', 'regions', 'cities', 'history', 'achievements', 'progress', 'inventory', 'puzzles', 'secrets', 'scan', 'coordinates', 'version'];

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var raw = input.value.trim();
      if (!raw) return;

      printLine(promptEl.textContent + ' ' + raw, 'is-cmd');
      history.unshift(raw);
      historyIdx = -1;
      input.value = '';

      var cmd = raw.toLowerCase().split(/\s+/)[0];
      if (Object.prototype.hasOwnProperty.call(COMMANDS, cmd)) COMMANDS[cmd]();
      else {
        printLine('COMMAND NOT RECOGNIZED.', 'is-error');
        printLine("TRY 'help' TO VIEW AVAILABLE COMMANDS.");
      }
      updatePrompt();
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (historyIdx + 1 < history.length) { historyIdx++; input.value = history[historyIdx]; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (historyIdx > 0) { historyIdx--; input.value = history[historyIdx]; }
        else { historyIdx = -1; input.value = ''; }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        var part = input.value.trim().toLowerCase();
        if (!part) return;
        var match = publicCommandNames.find(function (c) { return c.indexOf(part) === 0; });
        if (match) input.value = match;
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeConsole);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) closeConsole(); });

    document.addEventListener('keydown', function (e) {
      var tag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      var isTyping = tag === 'input' || tag === 'textarea';
      if (e.key === 'Escape' && overlay.classList.contains('open')) { closeConsole(); return; }
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'k') || (!isTyping && e.key === '`')) {
        e.preventDefault();
        if (overlay.classList.contains('open')) closeConsole();
        else openConsole();
      }
    });

    var triggerBtn = document.getElementById('root-trigger-hint');
    if (triggerBtn) triggerBtn.addEventListener('click', openConsole);

    var sigilBtn = document.getElementById('secret-sigil-btn');
    if (sigilBtn) {
      sigilBtn.addEventListener('click', function () {
        var added = State.addUnique('secretsFound', 'footer-sigil', { category: 'story', title: 'Найден скрытый символ ❖', text: 'Обнаружен потайной знак Коложского креста в подвале системы.' });
        if (Inventory) Inventory.grantItem('kolozha-symbol');
        if (added && Nav) Nav.showToast('Тайный знак найден', 'Символ Коложского креста добавлен в инвентарь!');
        else if (Nav) Nav.showToast('Символ ❖', 'Этот знак уже находится в вашей коллекции.');
      });
    }
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Console = { init: initConsole };
})(window);
