/* ==========================================================================
   BELARUS UNIVERSE — Навигация, HUD, Центр всех настроек, время и сезоны
   ========================================================================== */

(function (global) {
  'use strict';

  var prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function resolveTimeOfDay(setting) {
    if (setting && setting !== 'auto') return setting;
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return 'morning';
    if (h >= 11 && h < 17) return 'day';
    if (h >= 17 && h < 22) return 'evening';
    return 'night';
  }

  function resolveSeason(setting) {
    if (setting && setting !== 'auto') return setting;
    var m = new Date().getMonth();
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    if (m >= 8 && m <= 10) return 'autumn';
    return 'winter';
  }

  function showToast(title, message, force) {
    var State = global.BelarusUniverse && global.BelarusUniverse.State;
    if (State && !force && State.getState().settings.toastsEnabled === false) return;

    var container = document.getElementById('toast-container');
    if (!container) return;

    var toast = document.createElement('div');
    toast.className = 'toast';

    var titleEl = document.createElement('div');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;

    var msgEl = document.createElement('div');
    msgEl.className = 'toast-message';
    msgEl.textContent = message;

    toast.appendChild(titleEl);
    toast.appendChild(msgEl);
    container.appendChild(toast);

    setTimeout(function () {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 300);
    }, 3600);
  }

  function navigateSmoothly(url) {
    if (!url) return;
    var State = global.BelarusUniverse && global.BelarusUniverse.State;
    var animOff = prefersReducedMotion || (State && State.getState().settings.animationsEnabled === false);
    if (animOff) {
      global.location.href = url;
      return;
    }
    document.body.classList.add('page-leaving');
    setTimeout(function () {
      global.location.href = url;
    }, 240);
  }

  function setupPageTransitions() {
    global.requestAnimationFrame(function () {
      document.body.classList.remove('page-leaving');
      document.body.classList.add('page-ready');
    });

    global.addEventListener('pageshow', function () {
      document.body.classList.remove('page-leaving');
      document.body.classList.add('page-ready');
    });

    document.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (!link) return;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;

      var href = link.getAttribute('href');
      if (!href || href === '#' || href.indexOf('#') === 0) return;
      if (href.indexOf('http://') === 0 || href.indexOf('https://') === 0 || href.indexOf('mailto:') === 0) return;

      e.preventDefault();
      navigateSmoothly(link.href);
    });
  }

  function injectUniversalSettingsUI() {
    var hud = document.querySelector('.header-hud');
    if (hud && !document.getElementById('open-settings-btn')) {
      var gearBtn = document.createElement('button');
      gearBtn.type = 'button';
      gearBtn.className = 'icon-btn';
      gearBtn.id = 'open-settings-btn';
      gearBtn.title = 'Все настройки вселенной';
      gearBtn.textContent = '⚙';
      var mobileBtn = document.getElementById('mobile-menu-btn');
      if (mobileBtn) hud.insertBefore(gearBtn, mobileBtn);
      else hud.appendChild(gearBtn);
    }

    if (document.getElementById('settings-modal')) return;

    var modal = document.createElement('div');
    modal.className = 'modal-backdrop';
    modal.id = 'settings-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-box settings-modal-box">' +
        '<div class="settings-header">' +
          '<div><div class="section-eyebrow" style="margin-bottom:4px;">КОНФИГУРАЦИЯ ВСЕЛЕННОЙ</div><h3 style="margin:0;">Центр всех настроек</h3></div>' +
          '<button type="button" class="btn btn-secondary" id="settings-close-btn" style="padding:8px 16px;">✕</button>' +
        '</div>' +
        '<div class="settings-sections">' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">1. Атмосфера, время и сезон</div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Время суток</strong><small>Освещение и оттенки неба</small></div>' +
              '<div class="settings-pills">' +
                '<button type="button" class="setting-pill" data-set-key="atmosphere" data-set-val="auto">Авто</button>' +
                '<button type="button" class="setting-pill" data-set-key="atmosphere" data-set-val="morning">Утро</button>' +
                '<button type="button" class="setting-pill" data-set-key="atmosphere" data-set-val="day">День</button>' +
                '<button type="button" class="setting-pill" data-set-key="atmosphere" data-set-val="evening">Вечер</button>' +
                '<button type="button" class="setting-pill" data-set-key="atmosphere" data-set-val="night">Ночь</button>' +
              '</div></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Время года</strong><small>Сезонная цветовая подсветка</small></div>' +
              '<div class="settings-pills">' +
                '<button type="button" class="setting-pill" data-set-key="season" data-set-val="auto">Авто</button>' +
                '<button type="button" class="setting-pill" data-set-key="season" data-set-val="spring">Весна</button>' +
                '<button type="button" class="setting-pill" data-set-key="season" data-set-val="summer">Лето</button>' +
                '<button type="button" class="setting-pill" data-set-key="season" data-set-val="autumn">Осень</button>' +
                '<button type="button" class="setting-pill" data-set-key="season" data-set-val="winter">Зима</button>' +
              '</div></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Погодные частицы</strong><small>Динамический слой поверх экрана</small></div>' +
              '<div class="settings-pills">' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="auto">Авто</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="fireflies">Огни</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="mist">Туман</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="rain">Дождь</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="leaves">Листья</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="snow">Снег</button>' +
                '<button type="button" class="setting-pill" data-set-key="weather" data-set-val="off">Выкл</button>' +
              '</div></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Плотность частиц</strong><small>Количество элементов погоды</small></div>' +
              '<div class="settings-pills">' +
                '<button type="button" class="setting-pill" data-set-key="particleDensity" data-set-val="low">Мало</button>' +
                '<button type="button" class="setting-pill" data-set-key="particleDensity" data-set-val="normal">Средне</button>' +
                '<button type="button" class="setting-pill" data-set-key="particleDensity" data-set-val="high">Много</button>' +
              '</div></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">2. Эффекты, анимации и курсор</div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Рассеянный фоновый свет</strong><small>Мягкие светящиеся пятна за фоном</small></div><button type="button" class="setting-toggle" data-toggle-key="ambientLight"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Реакция на курсор мыши</strong><small>Световой ореол, 3D-наклон и магнитные кнопки</small></div><button type="button" class="setting-toggle" data-toggle-key="cursorEffects"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Плавные переходы и анимации</strong><small>Анимация страниц, окон и появления блоков</small></div><button type="button" class="setting-toggle" data-toggle-key="animationsEnabled"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Стартовая заставка</strong><small>Показывать вступительную сцену при новой сессии</small></div><button type="button" class="setting-toggle" data-toggle-key="showIntro"></button></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">3. Интерфейс, чтение и звук</div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Масштаб текста</strong><small>Размер шрифтов на всех страницах</small></div>' +
              '<div class="settings-pills">' +
                '<button type="button" class="setting-pill" data-set-key="fontScale" data-set-val="90">90%</button>' +
                '<button type="button" class="setting-pill" data-set-key="fontScale" data-set-val="100">100%</button>' +
                '<button type="button" class="setting-pill" data-set-key="fontScale" data-set-val="110">110%</button>' +
                '<button type="button" class="setting-pill" data-set-key="fontScale" data-set-val="120">120%</button>' +
              '</div></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Повышенная контрастность</strong><small>Более чёткий текст и границы</small></div><button type="button" class="setting-toggle" data-toggle-key="highContrast"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Режим исследования (без шапки)</strong><small>Скрыть верхнюю панель навигации</small></div><button type="button" class="setting-toggle" data-toggle-key="focusMode"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Всплывающие уведомления</strong><small>Подсказки и уведомления о находках</small></div><button type="button" class="setting-toggle" data-toggle-key="toastsEnabled"></button></div>' +
            '<div class="settings-row"><div class="settings-row-info"><strong>Звуковые отклики интерфейса</strong><small>Мягкие синтезированные звуки кликов и открытий</small></div><button type="button" class="setting-toggle" data-toggle-key="soundEnabled"></button></div>' +
          '</div>' +
          '<div class="settings-group">' +
            '<div class="settings-group-title">4. Данные и сохранение</div>' +
            '<div style="display:flex; flex-wrap:wrap; gap:10px;">' +
              '<button type="button" class="btn btn-secondary" id="export-save-btn" style="padding:10px 16px;">Экспорт сохранения (.json)</button>' +
              '<label class="btn btn-secondary" style="padding:10px 16px; cursor:pointer;">Импорт сохранения<input type="file" id="import-save-input" accept=".json" style="display:none;"></label>' +
              '<button type="button" class="btn-danger-outline" id="reset-settings-only-btn">Сбросить настройки</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);
  }

  function applySettingsToDOM(state) {
    var st = state.settings;
    var resolvedTime = resolveTimeOfDay(st.atmosphere);
    var resolvedSeason = resolveSeason(st.season || 'auto');

    document.documentElement.style.fontSize = (Number(st.fontScale) || 100) + '%';
    document.body.setAttribute('data-atmosphere', st.atmosphere);
    document.body.setAttribute('data-resolved-time', resolvedTime);
    document.body.setAttribute('data-resolved-season', resolvedSeason);
    document.body.classList.toggle('focus-mode', Boolean(st.focusMode));
    document.body.classList.toggle('high-contrast', Boolean(st.highContrast));
    document.body.classList.toggle('no-animations', st.animationsEnabled === false);
    document.body.classList.toggle('no-ambient-light', st.ambientLight === false);
    document.body.classList.toggle('no-cursor-effects', st.cursorEffects === false);

    var atmosBtns = document.querySelectorAll('.atmos-btn');
    for (var i = 0; i < atmosBtns.length; i++) atmosBtns[i].classList.toggle('active', atmosBtns[i].getAttribute('data-atmos') === st.atmosphere);

    var seasonBtns = document.querySelectorAll('.season-btn');
    for (var s = 0; s < seasonBtns.length; s++) seasonBtns[s].classList.toggle('active', seasonBtns[s].getAttribute('data-season') === (st.season || 'auto'));

    var weatherBtns = document.querySelectorAll('.weather-btn');
    for (var w = 0; w < weatherBtns.length; w++) weatherBtns[w].classList.toggle('active', weatherBtns[w].getAttribute('data-weather') === st.weather);

    // Sync universal settings modal pills & toggles
    var pills = document.querySelectorAll('.setting-pill[data-set-key]');
    for (var p = 0; p < pills.length; p++) {
      var k = pills[p].getAttribute('data-set-key');
      var v = pills[p].getAttribute('data-set-val');
      pills[p].classList.toggle('active', String(st[k]) === String(v));
    }
    var toggles = document.querySelectorAll('.setting-toggle[data-toggle-key]');
    for (var t = 0; t < toggles.length; t++) {
      var tk = toggles[t].getAttribute('data-toggle-key');
      toggles[t].classList.toggle('is-on', Boolean(st[tk]));
    }

    var liveStatus = document.getElementById('live-env-status');
    if (liveStatus) {
      var timeNames = { morning: 'Утро', day: 'День', evening: 'Вечер', night: 'Ночь' };
      var seasonNames = { spring: 'Весна', summer: 'Лето', autumn: 'Осень', winter: 'Зима' };
      liveStatus.textContent = 'Сейчас: ' + timeNames[resolvedTime] + ' · ' + seasonNames[resolvedSeason];
    }

    var soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.classList.toggle('is-active', Boolean(st.soundEnabled));
      soundBtn.textContent = st.soundEnabled ? '🔊' : '🔇';
    }

    var focusBtn = document.getElementById('focus-toggle-btn');
    if (focusBtn) focusBtn.classList.toggle('is-active', Boolean(st.focusMode));
  }

  function initNavigation() {
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;

    injectUniversalSettingsUI();
    setupPageTransitions();
    applySettingsToDOM(State.getState());
    State.subscribe(applySettingsToDOM);

    setInterval(function () { applySettingsToDOM(State.getState()); }, 60000);

    var mobileBtn = document.getElementById('mobile-menu-btn');
    var mainNav = document.getElementById('main-nav');
    if (mobileBtn && mainNav) {
      mobileBtn.addEventListener('click', function () {
        mainNav.classList.toggle('open');
        Audio.playClick();
      });
      var navLinks = mainNav.querySelectorAll('a');
      for (var nl = 0; nl < navLinks.length; nl++) {
        navLinks[nl].addEventListener('click', function () {
          mainNav.classList.remove('open');
        });
      }
    }

    var dropdown = document.getElementById('atlas-dropdown');
    var dropdownBtn = document.getElementById('atlas-dropdown-btn');
    if (dropdown && dropdownBtn) {
      dropdownBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        dropdown.classList.toggle('open');
        Audio.playClick();
      });
      document.addEventListener('click', function (e) {
        if (!dropdown.contains(e.target)) dropdown.classList.remove('open');
      });
    }

    // Settings Modal open/close & controls
    var settingsModal = document.getElementById('settings-modal');
    var openGearBtn = document.getElementById('open-settings-btn');
    var openPanelBtn = document.getElementById('open-all-settings-btn');
    var closeSettingsBtn = document.getElementById('settings-close-btn');

    function openSettings() { if (settingsModal) settingsModal.classList.add('open'); Audio.playClick(); }
    if (openGearBtn) openGearBtn.addEventListener('click', openSettings);
    if (openPanelBtn) openPanelBtn.addEventListener('click', openSettings);
    if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', function () { settingsModal.classList.remove('open'); });
    if (settingsModal) {
      settingsModal.addEventListener('click', function (e) {
        if (e.target === settingsModal) settingsModal.classList.remove('open');
      });
    }

    var pills = document.querySelectorAll('.setting-pill[data-set-key]');
    for (var p = 0; p < pills.length; p++) {
      pills[p].addEventListener('click', function () {
        var key = this.getAttribute('data-set-key');
        var val = this.getAttribute('data-set-val');
        State.updateSetting(key, key === 'fontScale' ? Number(val) : val);
        Audio.playClick();
      });
    }

    var toggles = document.querySelectorAll('.setting-toggle[data-toggle-key]');
    for (var t = 0; t < toggles.length; t++) {
      toggles[t].addEventListener('click', function () {
        var key = this.getAttribute('data-toggle-key');
        var cur = Boolean(State.getState().settings[key]);
        State.updateSetting(key, !cur);
        Audio.playClick();
      });
    }

    var exportBtn = document.getElementById('export-save-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', function () {
        var blob = new Blob([State.exportSave()], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'belarus-universe-save.json';
        a.click();
        URL.revokeObjectURL(a.href);
        showToast('Экспорт', 'Файл сохранения скачан.', true);
      });
    }

    var importInput = document.getElementById('import-save-input');
    if (importInput) {
      importInput.addEventListener('change', function () {
        var file = this.files && this.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          if (State.importSave(reader.result)) {
            showToast('Импорт выполнен', 'Прогресс и настройки успешно восстановлены.', true);
          } else {
            showToast('Ошибка импорта', 'Некорректный формат файла сохранения.', true);
          }
        };
        reader.readAsText(file);
      });
    }

    var resetSettingsBtn = document.getElementById('reset-settings-only-btn');
    if (resetSettingsBtn) {
      resetSettingsBtn.addEventListener('click', function () {
        State.resetSettings();
        showToast('Настройки сброшены', 'Визуальные параметры возвращены к стандартным.', true);
      });
    }

    var soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', function () {
        var current = State.getState().settings.soundEnabled;
        State.updateSetting('soundEnabled', !current);
        if (!current) {
          Audio.playDiscover();
          showToast('Аудиосистема', 'Мягкие звуковые отклики включены.');
        } else {
          showToast('Аудиосистема', 'Звуковые эффекты отключены.');
        }
      });
    }

    var focusBtn = document.getElementById('focus-toggle-btn');
    var focusExitBtn = document.getElementById('focus-exit-btn');
    if (focusBtn) {
      focusBtn.addEventListener('click', function () {
        State.updateSetting('focusMode', !State.getState().settings.focusMode);
        Audio.playClick();
      });
    }
    if (focusExitBtn) {
      focusExitBtn.addEventListener('click', function () {
        State.updateSetting('focusMode', false);
        Audio.playClick();
      });
    }

    var atmosBtns = document.querySelectorAll('.atmos-btn');
    for (var i = 0; i < atmosBtns.length; i++) {
      atmosBtns[i].addEventListener('click', function () {
        State.updateSetting('atmosphere', this.getAttribute('data-atmos'));
        Audio.playClick();
      });
    }

    var seasonBtns = document.querySelectorAll('.season-btn');
    for (var s = 0; s < seasonBtns.length; s++) {
      seasonBtns[s].addEventListener('click', function () {
        State.updateSetting('season', this.getAttribute('data-season'));
        Audio.playClick();
      });
    }

    var weatherBtns = document.querySelectorAll('.weather-btn');
    for (var w = 0; w < weatherBtns.length; w++) {
      weatherBtns[w].addEventListener('click', function () {
        State.updateSetting('weather', this.getAttribute('data-weather'));
        Audio.playClick();
      });
    }
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Nav = {
    init: initNavigation,
    showToast: showToast,
    navigateSmoothly: navigateSmoothly,
    resolveSeason: resolveSeason,
    resolveTimeOfDay: resolveTimeOfDay
  };
})(window);
