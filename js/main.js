/* ==========================================================================
   BELARUS UNIVERSE — Главная точка входа
   ========================================================================== */

(function (global) {
  'use strict';

  function updateDashboardUI(state) {
    var State = global.BelarusUniverse.State;
    var percent = State.getExplorationPercent();
    var accessLabel = State.getAccessLabel(state.accessLevel);

    var hudAccess = document.getElementById('hud-access-label');
    if (hudAccess) hudAccess.textContent = 'LVL ' + state.accessLevel + ' · ' + accessLabel;

    var hudProgress = document.getElementById('hud-progress-percent');
    if (hudProgress) hudProgress.textContent = percent + '%';

    var cardProgressBar = document.getElementById('home-progress-fill');
    if (cardProgressBar) cardProgressBar.style.width = percent + '%';

    var cardPercentText = document.getElementById('home-progress-text');
    if (cardPercentText) cardPercentText.textContent = percent + '%';

    var statRegions = document.getElementById('stat-regions');
    if (statRegions) statRegions.textContent = state.exploredRegions.length + ' / 6';

    var statItems = document.getElementById('stat-items');
    if (statItems) statItems.textContent = String(state.inventory.length);

    var statPuzzles = document.getElementById('stat-puzzles');
    if (statPuzzles) statPuzzles.textContent = String(state.solvedPuzzles.length);

    var statLevel = document.getElementById('stat-level');
    if (statLevel) statLevel.textContent = accessLabel;
  }

  function setupImageFallbacks() {
    var images = document.querySelectorAll('img[data-fallback]');
    for (var i = 0; i < images.length; i++) {
      images[i].addEventListener('error', function () {
        var svg =
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">' +
          '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#0d1b18"/><stop offset="100%" stop-color="#19332c"/>' +
          '</linearGradient></defs>' +
          '<rect width="1600" height="900" fill="url(#g)"/>' +
          '<circle cx="1150" cy="240" r="95" fill="#d99b43" opacity="0.22"/>' +
          '<path d="M0 680 Q400 560 820 650 T1600 600 L1600 900 L0 900 Z" fill="#10211d"/>' +
          '<path d="M0 760 Q480 680 960 750 T1600 710 L1600 900 L0 900 Z" fill="#0b1211"/>' +
          '</svg>';
        this.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      });
    }
  }

  function setupResetModal() {
    var State = global.BelarusUniverse.State;
    var Nav = global.BelarusUniverse.Nav;
    var openBtn = document.getElementById('reset-save-btn');
    var modal = document.getElementById('reset-modal');
    var cancelBtn = document.getElementById('reset-cancel-btn');
    var confirmBtn = document.getElementById('reset-confirm-btn');
    if (!openBtn || !modal) return;

    openBtn.addEventListener('click', function () { modal.classList.add('open'); });
    if (cancelBtn) cancelBtn.addEventListener('click', function () { modal.classList.remove('open'); });
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function () {
        State.resetAll();
        modal.classList.remove('open');
        Nav.showToast('Сброс сохранения', 'Весь прогресс исследователя сброшен к начальному состоянию.');
      });
    }
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
  }

  function setupRandomDiscovery() {
    var btn = document.getElementById('random-discovery-btn');
    if (!btn) return;
    var destinations = [
      'regions/brest.html', 'regions/vitebsk.html', 'regions/gomel.html',
      'regions/grodno.html', 'regions/minsk.html', 'regions/mogilev.html',
      'pages/history.html', 'pages/cities.html', 'pages/landmarks.html',
      'pages/nature.html', 'pages/culture.html', 'pages/facts.html', 'pages/puzzles.html'
    ];
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      var pick = destinations[Math.floor(Math.random() * destinations.length)];
      var inSub = global.location.pathname.indexOf('/pages/') !== -1 || global.location.pathname.indexOf('/regions/') !== -1;
      if (global.BelarusUniverse.Nav && global.BelarusUniverse.Nav.navigateSmoothly) global.BelarusUniverse.Nav.navigateSmoothly((inSub ? '../' : '') + pick); else global.location.href = (inSub ? '../' : '') + pick;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var State = global.BelarusUniverse.State;
    var Nav = global.BelarusUniverse.Nav;
    var Animations = global.BelarusUniverse.Animations;
    var MapModule = global.BelarusUniverse.Map;
    var Pages = global.BelarusUniverse.Pages;
    var Gallery = global.BelarusUniverse.Gallery;
    var Access = global.BelarusUniverse.Access;
    var Inventory = global.BelarusUniverse.Inventory;
    var Puzzles = global.BelarusUniverse.Puzzles;
    var Story = global.BelarusUniverse.Story;
    var Exploration = global.BelarusUniverse.Exploration;
    var Console = global.BelarusUniverse.Console;

    Nav.init();
    if (Pages) Pages.init();
    if (Gallery) Gallery.init();
    if (MapModule) MapModule.init();
    if (Inventory) Inventory.init();
    if (Puzzles) Puzzles.init();
    if (Story) Story.init();
    if (Access) Access.init();
    if (Exploration) Exploration.init();
    if (Console) Console.init();
    setupImageFallbacks();
    if (Animations) Animations.init();
    setupRandomDiscovery();

    updateDashboardUI(State.getState());
    State.subscribe(updateDashboardUI);
    setupResetModal();
  });
})(window);
