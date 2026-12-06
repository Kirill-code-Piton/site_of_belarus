/* ==========================================================================
   BELARUS UNIVERSE — Интерактивная карта и страницы регионов
   ========================================================================== */

(function (global) {
  'use strict';

  function initInteractiveMap() {
    var svg = document.getElementById('belarus-map-svg');
    if (!svg) return;

    var Data = global.BelarusUniverse.RegionsData;
    var Routes = global.BelarusUniverse.TravelRoutes;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var Nav = global.BelarusUniverse.Nav;

    var tooltip = document.getElementById('map-tooltip');
    var tooltipTitle = document.getElementById('map-tooltip-title');
    var tooltipMeta = document.getElementById('map-tooltip-meta');
    var stage = document.getElementById('map-stage');

    var panelBadge = document.getElementById('panel-region-badge');
    var panelStatus = document.getElementById('panel-region-status');
    var panelTitle = document.getElementById('panel-region-title');
    var panelDesc = document.getElementById('panel-region-desc');
    var panelList = document.getElementById('panel-region-list');
    var panelLink = document.getElementById('panel-region-link');

    var selectedId = 'minsk';

    function updateMapStates(state) {
      var regionEls = svg.querySelectorAll('[data-region]');
      for (var i = 0; i < regionEls.length; i++) {
        var id = regionEls[i].getAttribute('data-region');
        var isExplored = state.exploredRegions.indexOf(id) !== -1;
        regionEls[i].classList.toggle('is-explored', isExplored);
        regionEls[i].classList.toggle('is-selected', id === selectedId);
      }
    }

    function renderPanel(regionId) {
      var region = Data[regionId];
      if (!region) return;
      selectedId = regionId;

      var state = State.getState();
      var isExplored = state.exploredRegions.indexOf(regionId) !== -1;

      if (panelBadge) panelBadge.textContent = region.coordinates;
      if (panelStatus) panelStatus.textContent = isExplored ? 'ИЗУЧЕНО ✓' : 'НЕ ИЗУЧЕНО';
      if (panelTitle) panelTitle.textContent = region.name;
      if (panelDesc) panelDesc.textContent = region.summary;
      if (panelLink) panelLink.setAttribute('href', region.pageUrl);

      if (panelList) {
        panelList.innerHTML = '';
        var rows = [
          { label: 'Адм. центр', value: region.center },
          { label: 'Площадь', value: region.area },
          { label: 'Города', value: region.cities.slice(0, 4).join(', ') },
          { label: 'Ключевое место', value: region.landmarks[0] }
        ];
        for (var i = 0; i < rows.length; i++) {
          var li = document.createElement('li');
          var strong = document.createElement('strong');
          strong.textContent = rows[i].label + ': ';
          li.appendChild(strong);
          li.appendChild(document.createTextNode(rows[i].value));
          panelList.appendChild(li);
        }
      }

      updateMapStates(state);
    }

    function selectRegion(regionId, markExplored) {
      var region = Data[regionId];
      if (!region) return;

      if (markExplored && regionId !== 'minsk-city') {
        var added = State.addUnique('exploredRegions', regionId, {
          category: 'region',
          title: 'Исследован регион: ' + region.name,
          text: 'Изучена область с центром в городе ' + region.center + '.'
        });
        if (added) {
          Audio.playDiscover();
          Nav.showToast('Открытие на карте', region.name + ' добавлена в ваш прогресс.');
        } else {
          Audio.playClick();
        }
      } else {
        Audio.playClick();
      }

      renderPanel(regionId);
    }

    var interactiveEls = svg.querySelectorAll('[data-region]');
    for (var i = 0; i < interactiveEls.length; i++) {
      (function (el) {
        var regionId = el.getAttribute('data-region');
        var region = Data[regionId];
        if (!region) return;

        el.addEventListener('mouseenter', function () {
          if (tooltip && tooltipTitle && tooltipMeta) {
            tooltipTitle.textContent = region.name;
            tooltipMeta.textContent = 'Центр: ' + region.center + ' · ' + region.area;
            tooltip.classList.add('visible');
          }
        });

        el.addEventListener('mousemove', function (e) {
          if (!tooltip || !stage) return;
          var rect = stage.getBoundingClientRect();
          var x = e.clientX - rect.left + 14;
          var y = e.clientY - rect.top - 18;
          tooltip.style.left = Math.min(x, rect.width - 210) + 'px';
          tooltip.style.top = Math.max(12, y) + 'px';
        });

        el.addEventListener('mouseleave', function () {
          if (tooltip) tooltip.classList.remove('visible');
        });

        el.addEventListener('click', function () {
          selectRegion(regionId, true);
        });
      })(interactiveEls[i]);
    }

    var routeBtns = document.querySelectorAll('.route-pill');
    for (var r = 0; r < routeBtns.length; r++) {
      routeBtns[r].addEventListener('click', function () {
        var routeId = this.getAttribute('data-route');
        var route = Routes[routeId];
        if (!route) return;

        for (var k = 0; k < routeBtns.length; k++) {
          routeBtns[k].classList.toggle('active', routeBtns[k] === this);
        }

        var regionEls = svg.querySelectorAll('[data-region]');
        for (var m = 0; m < regionEls.length; m++) {
          var id = regionEls[m].getAttribute('data-region');
          regionEls[m].classList.toggle('is-route-highlight', route.regions.indexOf(id) !== -1);
        }

        Audio.playClick();
        if (route.regions.length) {
          Nav.showToast('Маршрут: ' + route.name, 'На карте подсвечены области выбранного путешествия.');
        }
      });
    }

    State.subscribe(updateMapStates);
    renderPanel(selectedId);
  }

  function initRegionPage() {
    var root = document.getElementById('region-page-root');
    if (!root) return;

    var regionId = root.getAttribute('data-region-id');
    var Data = global.BelarusUniverse.RegionsData;
    var State = global.BelarusUniverse.State;
    var Nav = global.BelarusUniverse.Nav;
    var region = Data[regionId];
    if (!region) return;

    var added = State.addUnique('exploredRegions', regionId, {
      category: 'region',
      title: 'Открыта хроника: ' + region.name,
      text: 'Пользователь перешёл на подробную страницу региона.'
    });
    if (added) {
      Nav.showToast('Регион исследован', region.name + ' отмечена на вашем атласе.');
    }

    var setText = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText('region-name', region.name);
    setText('region-summary', region.summary);
    setText('region-coords', region.coordinates);
    setText('region-center', region.center);
    setText('region-area', region.area);
    setText('region-founded', region.founded);
    setText('region-history', region.history);
    setText('region-culture', region.culture);

    var photo = document.getElementById('region-hero-photo');
    if (photo) {
      photo.src = region.image;
      photo.alt = region.name;
    }

    function fillList(id, items) {
      var ul = document.getElementById(id);
      if (!ul || !Array.isArray(items)) return;
      ul.innerHTML = '';
      for (var i = 0; i < items.length; i++) {
        var li = document.createElement('li');
        li.textContent = items[i];
        ul.appendChild(li);
      }
    }

    fillList('region-cities-list', region.cities);
    fillList('region-landmarks-list', region.landmarks);
    fillList('region-nature-list', region.nature);
    fillList('region-facts-list', region.facts);
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Map = {
    init: function () {
      initInteractiveMap();
      initRegionPage();
    }
  };
})(window);
