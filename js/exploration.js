/* ==========================================================================
   BELARUS UNIVERSE — Достижения и Дневник исследователя
   ========================================================================== */

(function (global) {
  'use strict';

  function evaluateAchievements() {
    var State = global.BelarusUniverse.State;
    var AchList = global.BelarusUniverse.AchievementsData;
    var Nav = global.BelarusUniverse.Nav;
    var Audio = global.BelarusUniverse.Audio;
    if (!State || !AchList) return;

    var st = State.getState();
    for (var i = 0; i < AchList.length; i++) {
      var a = AchList[i];
      if (st.unlockedAchievements.indexOf(a.id) === -1 && a.check(st)) {
        var added = State.addUnique('unlockedAchievements', a.id, {
          category: 'achievement',
          title: 'Достижение: ' + a.title,
          text: a.description
        });
        if (added) {
          if (Audio) Audio.playDiscover();
          if (Nav) Nav.showToast('Достижение разблокировано!', a.icon + ' ' + a.title);
        }
      }
    }
  }

  function renderAchievementsPage() {
    var grid = document.getElementById('achievements-grid');
    if (!grid) return;

    var State = global.BelarusUniverse.State;
    var AchList = global.BelarusUniverse.AchievementsData;
    var InvData = global.BelarusUniverse.InventoryData;

    State.addUnique('visitedSections', 'achievements');
    var st = State.getState();
    var unlockedCount = st.unlockedAchievements.length;
    var totalCount = AchList.length;
    var pct = Math.round((unlockedCount / totalCount) * 100);

    var summaryEl = document.getElementById('ach-progress-summary');
    if (summaryEl) summaryEl.textContent = 'Открыто достижений: ' + unlockedCount + ' из ' + totalCount + ' (' + pct + '%)';

    grid.innerHTML = '';
    for (var i = 0; i < AchList.length; i++) {
      var a = AchList[i];
      var isUnlocked = st.unlockedAchievements.indexOf(a.id) !== -1;
      var rar = InvData && InvData.RARITIES[a.rarity] ? InvData.RARITIES[a.rarity] : { label: a.rarity, color: '#94a3b8' };

      var card = document.createElement('article');
      card.className = 'ach-card ' + (isUnlocked ? 'is-unlocked' : 'is-locked');
      card.style.borderColor = isUnlocked ? rar.color : '';

      var condText = !isUnlocked && a.secret ? 'Условие скрыто до разблокировки.' : a.conditionText;
      var descText = !isUnlocked && a.secret ? 'Секретное достижение.' : a.description;

      card.innerHTML =
        '<div class="ach-top"><span class="ach-icon">' + (isUnlocked ? a.icon : '🔒') + '</span>' +
        '<span class="rarity-badge" style="border-color:' + rar.color + '; color:' + rar.color + ';">' + rar.label + '</span></div>' +
        '<h3>' + a.title + '</h3><p>' + descText + '</p><div class="ach-cond">' + condText + '</div>';

      grid.appendChild(card);
    }
  }

  function renderJournalPage() {
    var list = document.getElementById('journal-timeline');
    if (!list) return;

    var State = global.BelarusUniverse.State;
    State.addUnique('visitedSections', 'journal');
    var filterSelect = document.getElementById('journal-filter');

    function draw() {
      var st = State.getState();
      var cat = filterSelect ? filterSelect.value : 'all';
      list.innerHTML = '';

      var entries = st.journal.filter(function (j) { return cat === 'all' || j.category === cat; });
      if (!entries.length) {
        list.innerHTML = '<p style="color:var(--text-dark-muted);">Записей в этой категории пока нет.</p>';
        return;
      }

      for (var i = 0; i < entries.length; i++) {
        var e = entries[i];
        var item = document.createElement('article');
        item.className = 'timeline-item';
        var dt = new Date(e.timestamp).toLocaleString('ru-RU');
        item.innerHTML = '<div class="timeline-period">' + dt + ' · ' + e.category.toUpperCase() + '</div><h3>' + e.title + '</h3><p>' + e.text + '</p>';
        list.appendChild(item);
      }
    }

    if (filterSelect) filterSelect.addEventListener('change', draw);
    State.subscribe(draw);
    draw();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Exploration = {
    init: function () {
      evaluateAchievements();
      renderAchievementsPage();
      renderJournalPage();
      global.BelarusUniverse.State.subscribe(function () {
        evaluateAchievements();
        renderAchievementsPage();
      });
    },
    evaluate: evaluateAchievements
  };
})(window);
