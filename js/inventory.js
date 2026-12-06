/* ==========================================================================
   BELARUS UNIVERSE — Инвентарь исследователя и объединение предметов
   ========================================================================== */

(function (global) {
  'use strict';

  function grantItem(itemId) {
    var State = global.BelarusUniverse.State;
    var InvData = global.BelarusUniverse.InventoryData;
    var Nav = global.BelarusUniverse.Nav;
    var Audio = global.BelarusUniverse.Audio;

    var item = InvData && InvData.ITEMS[itemId];
    if (!item) return false;

    var added = State.grantInventoryItem(itemId, {
      category: 'item',
      title: 'Получен предмет: ' + item.name,
      text: item.discovery
    });

    if (added) {
      if (Audio) Audio.playDiscover();
      if (Nav) Nav.showToast('Новый предмет (' + InvData.RARITIES[item.rarity].label + ')', item.name);
      if (global.BelarusUniverse.Access) global.BelarusUniverse.Access.evaluate();
    }
    return added;
  }

  function initInventoryPage() {
    var grid = document.getElementById('inventory-grid');
    if (!grid) return;

    var State = global.BelarusUniverse.State;
    var InvData = global.BelarusUniverse.InventoryData;
    var Nav = global.BelarusUniverse.Nav;
    var Audio = global.BelarusUniverse.Audio;

    State.addUnique('visitedSections', 'inventory');

    var searchInput = document.getElementById('inv-search');
    var catSelect = document.getElementById('inv-category');
    var raritySelect = document.getElementById('inv-rarity');
    var detailPanel = document.getElementById('inv-detail-panel');
    var setsContainer = document.getElementById('inv-sets-list');

    var slotA = document.getElementById('combine-slot-a');
    var slotB = document.getElementById('combine-slot-b');
    var combineBtn = document.getElementById('combine-run-btn');
    var selectedCombine = [];

    function renderCombineSlots() {
      if (!slotA || !slotB) return;
      var itemA = selectedCombine[0] ? InvData.ITEMS[selectedCombine[0]] : null;
      var itemB = selectedCombine[1] ? InvData.ITEMS[selectedCombine[1]] : null;
      slotA.textContent = itemA ? itemA.icon + ' ' + itemA.name : 'Слот 1 (выберите предмет)';
      slotB.textContent = itemB ? itemB.icon + ' ' + itemB.name : 'Слот 2 (выберите предмет)';
    }

    function openItemDetail(itemId) {
      var item = InvData.ITEMS[itemId];
      if (!item || !detailPanel) return;
      State.markItemSeen(itemId);
      var st = State.getState();
      var rarity = InvData.RARITIES[item.rarity];
      var dateStr = st.itemDates[itemId] ? new Date(st.itemDates[itemId]).toLocaleDateString('ru-RU') : '—';

      detailPanel.innerHTML =
        '<div class="inv-detail-head"><span class="inv-big-icon">' + item.icon + '</span>' +
        '<div><span class="rarity-badge" style="border-color:' + rarity.color + '; color:' + rarity.color + ';">' + rarity.label + '</span>' +
        '<h3>' + item.name + '</h3><small>' + item.category + ' · ' + item.sourceType + '</small></div></div>' +
        '<p style="margin:14px 0;">' + item.description + '</p>' +
        '<div class="inv-meta-box"><div><strong>История обнаружения:</strong> ' + item.discovery + '</div>' +
        '<div><strong>Дата получения:</strong> ' + dateStr + '</div><div><strong>Подсказка:</strong> ' + item.hint + '</div></div>' +
        '<button type="button" class="btn btn-secondary" id="add-to-combine-btn" style="margin-top:14px;">Выбрать для объединения</button>';

      document.getElementById('add-to-combine-btn').addEventListener('click', function () {
        if (selectedCombine.indexOf(itemId) !== -1) return;
        if (selectedCombine.length >= 2) selectedCombine.shift();
        selectedCombine.push(itemId);
        renderCombineSlots();
        Audio.playClick();
      });
    }

    function renderSets(st) {
      if (!setsContainer) return;
      setsContainer.innerHTML = '';
      for (var i = 0; i < InvData.ITEM_SETS.length; i++) {
        var set = InvData.ITEM_SETS[i];
        var owned = set.items.filter(function (id) { return st.inventory.indexOf(id) !== -1; }).length;
        var box = document.createElement('div');
        box.className = 'inv-set-pill';
        box.textContent = set.name + ': ' + owned + ' / ' + set.items.length;
        setsContainer.appendChild(box);
      }
    }

    function renderGrid() {
      var st = State.getState();
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var cat = catSelect ? catSelect.value : 'all';
      var rar = raritySelect ? raritySelect.value : 'all';

      renderSets(st);
      grid.innerHTML = '';

      var ownedIds = st.inventory.filter(function (id) {
        var item = InvData.ITEMS[id];
        if (!item) return false;
        if (cat !== 'all' && item.category !== cat) return false;
        if (rar !== 'all' && item.rarity !== rar) return false;
        if (q && item.name.toLowerCase().indexOf(q) === -1 && item.description.toLowerCase().indexOf(q) === -1) return false;
        return true;
      });

      if (!ownedIds.length) {
        grid.innerHTML = '<p style="color:var(--text-dark-muted);">Предметы по заданным фильтрам не найдены. Решайте головоломки, чтобы пополнить инвентарь!</p>';
        return;
      }

      for (var i = 0; i < ownedIds.length; i++) {
        (function (id) {
          var item = InvData.ITEMS[id];
          var rarity = InvData.RARITIES[item.rarity];
          var isNew = st.newItems.indexOf(id) !== -1;
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'inv-item-card';
          card.style.borderColor = rarity.color;
          card.innerHTML =
            (isNew ? '<span class="new-badge">NEW</span>' : '') +
            '<div class="inv-icon">' + item.icon + '</div>' +
            '<div class="inv-name">' + item.name + '</div>' +
            '<div class="inv-rar" style="color:' + rarity.color + ';">' + rarity.label + '</div>';

          card.addEventListener('click', function () {
            openItemDetail(id);
            Audio.playClick();
          });
          grid.appendChild(card);
        })(ownedIds[i]);
      }
    }

    if (combineBtn) {
      combineBtn.addEventListener('click', function () {
        if (selectedCombine.length < 2) {
          Nav.showToast('Объединение', 'Выберите два предмета для попытки объединения.');
          return;
        }
        var a = selectedCombine[0];
        var b = selectedCombine[1];
        var match = null;
        for (var i = 0; i < InvData.COMBINATION_RECIPES.length; i++) {
          var r = InvData.COMBINATION_RECIPES[i].ingredients;
          if ((r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)) {
            match = InvData.COMBINATION_RECIPES[i];
            break;
          }
        }
        if (!match) {
          Audio.playClick();
          Nav.showToast('Нет связи', 'Эти предметы нельзя логически объединить друг с другом.');
          return;
        }
        var created = grantItem(match.resultId);
        selectedCombine = [];
        renderCombineSlots();
        if (created) {
          Nav.showToast('Синтез завершён', match.message);
          openItemDetail(match.resultId);
        } else {
          Nav.showToast('Уже получено', 'Этот предмет уже находится в вашем инвентаре.');
        }
      });
    }

    if (searchInput) searchInput.addEventListener('input', renderGrid);
    if (catSelect) catSelect.addEventListener('change', renderGrid);
    if (raritySelect) raritySelect.addEventListener('change', renderGrid);

    State.subscribe(renderGrid);
    renderCombineSlots();
    renderGrid();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Inventory = { init: initInventoryPage, grantItem: grantItem };
})(window);
