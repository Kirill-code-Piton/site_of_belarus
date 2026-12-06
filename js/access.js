/* ==========================================================================
   BELARUS UNIVERSE — Система уровней доступа SECRET ACCESS
   ========================================================================== */

(function (global) {
  'use strict';

  function showLevelUpOverlay(levelObj) {
    var overlay = document.getElementById('levelup-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'levelup-overlay';
      overlay.className = 'levelup-overlay';
      overlay.innerHTML =
        '<div class="levelup-card">' +
        '<div class="section-eyebrow">SECRET ACCESS // CLEARANCE GRANTED</div>' +
        '<h2 class="display-title" id="levelup-title"></h2>' +
        '<p id="levelup-desc"></p>' +
        '<ul id="levelup-list"></ul>' +
        '<button type="button" class="btn btn-primary" id="levelup-close-btn">Принять допуск</button>' +
        '</div>';
      document.body.appendChild(overlay);
      document.getElementById('levelup-close-btn').addEventListener('click', function () {
        overlay.classList.remove('open');
      });
    }

    document.getElementById('levelup-title').textContent = levelObj.title;
    document.getElementById('levelup-desc').textContent = levelObj.description;
    var ul = document.getElementById('levelup-list');
    ul.innerHTML = '';
    for (var i = 0; i < levelObj.unlocks.length; i++) {
      var li = document.createElement('li');
      li.textContent = levelObj.unlocks[i];
      ul.appendChild(li);
    }

    overlay.classList.add('open');
    if (global.BelarusUniverse.Audio) global.BelarusUniverse.Audio.playDiscover();
  }

  function evaluateAccess() {
    var State = global.BelarusUniverse.State;
    var Levels = global.BelarusUniverse.AccessData;
    if (!State || !Levels) return;

    var st = State.getState();
    var highestQualified = 0;
    for (var i = 0; i < Levels.length; i++) {
      if (Levels[i].check(st)) highestQualified = Levels[i].level;
    }

    if (highestQualified > st.accessLevel) {
      var target = Levels[highestQualified];
      var changed = State.setAccessLevel(highestQualified, target.code);
      if (changed) showLevelUpOverlay(target);
    }
  }

  function renderAccessPage() {
    var container = document.getElementById('access-levels-list');
    if (!container) return;

    var State = global.BelarusUniverse.State;
    var Levels = global.BelarusUniverse.AccessData;
    var st = State.getState();

    State.addUnique('visitedSections', 'access');
    var currentEl = document.getElementById('access-current-badge');
    if (currentEl) currentEl.textContent = 'LEVEL ' + st.accessLevel + ' — ' + State.getAccessLabel(st.accessLevel);

    container.innerHTML = '';
    for (var i = 0; i < Levels.length; i++) {
      var lv = Levels[i];
      var unlocked = st.accessLevel >= lv.level;
      var card = document.createElement('article');
      card.className = 'access-card ' + (unlocked ? 'is-unlocked' : 'is-locked');

      var unlocksHtml = lv.unlocks.map(function (u) {
        return '<li>' + (unlocked ? u : 'Данные зашифрованы [требуется уровень ' + lv.code + ']') + '</li>';
      }).join('');

      card.innerHTML =
        '<div class="access-card-top"><span class="access-code">' + (unlocked ? 'UNLOCKED ✓' : 'LOCKED 🔒') + ' · LEVEL ' + lv.level + '</span><strong>' + lv.code + '</strong></div>' +
        '<h3>' + lv.title + '</h3><p>' + lv.description + '</p>' +
        '<div class="access-req"><strong>Условие:</strong> ' + lv.requirementText + '</div>' +
        '<ul class="access-unlocks">' + unlocksHtml + '</ul>';

      container.appendChild(card);
    }
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Access = {
    init: function () {
      evaluateAccess();
      renderAccessPage();
      global.BelarusUniverse.State.subscribe(function () {
        evaluateAccess();
        renderAccessPage();
      });
    },
    evaluate: evaluateAccess
  };
})(window);
