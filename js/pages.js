/* ==========================================================================
   BELARUS UNIVERSE — Отрисовка разделов (История, Города, Места, Природа, Культура, Факты)
   ========================================================================== */

(function (global) {
  'use strict';

  function openDetailModal(title, subtitle, bodyText, linkUrl) {
    var modal = document.getElementById('detail-modal');
    if (!modal) return;
    document.getElementById('detail-modal-title').textContent = title;
    document.getElementById('detail-modal-sub').textContent = subtitle;
    document.getElementById('detail-modal-body').textContent = bodyText;
    var linkEl = document.getElementById('detail-modal-link');
    if (linkEl) {
      if (linkUrl) {
        linkEl.href = linkUrl;
        linkEl.style.display = 'inline-flex';
      } else {
        linkEl.style.display = 'none';
      }
    }
    modal.classList.add('open');
  }

  function setupDetailModal() {
    var modal = document.getElementById('detail-modal');
    var closeBtn = document.getElementById('detail-modal-close');
    if (!modal) return;
    if (closeBtn) closeBtn.addEventListener('click', function () { modal.classList.remove('open'); });
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('open'); });
  }

  function initHistoryPage() {
    var list = document.getElementById('history-timeline');
    if (!list) return;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var periods = global.BelarusUniverse.HistoryData;

    State.addUnique('visitedSections', 'history', {
      category: 'history',
      title: 'Открыта хронология Беларуси',
      text: 'Изучение исторических эпох от древности до современности.'
    });

    list.innerHTML = '';
    for (var i = 0; i < periods.length; i++) {
      (function (p) {
        var art = document.createElement('article');
        art.className = 'timeline-item';

        var per = document.createElement('div');
        per.className = 'timeline-period';
        per.textContent = p.period;

        var h3 = document.createElement('h3');
        h3.textContent = p.title;

        var sum = document.createElement('p');
        sum.textContent = p.summary;

        var det = document.createElement('div');
        det.className = 'timeline-details';
        det.innerHTML = '<p>' + p.details + '</p><p style="margin-top:10px;"><strong>Ключевые вехи:</strong> ' + p.keyFacts.join(' · ') + '</p>';

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'timeline-toggle-btn';
        btn.textContent = 'Читать подробнее ↓';
        btn.addEventListener('click', function () {
          var opened = art.classList.toggle('open');
          btn.textContent = opened ? 'Свернуть ↑' : 'Читать подробнее ↓';
          Audio.playClick();
        });

        art.appendChild(per);
        art.appendChild(h3);
        art.appendChild(sum);
        art.appendChild(det);
        art.appendChild(btn);
        list.appendChild(art);
      })(periods[i]);
    }
  }

  function initCitiesPage() {
    var grid = document.getElementById('cities-grid');
    if (!grid) return;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var Nav = global.BelarusUniverse.Nav;
    var cities = global.BelarusUniverse.WorldData.cities;

    State.addUnique('visitedSections', 'cities');
    setupDetailModal();

    grid.innerHTML = '';
    for (var i = 0; i < cities.length; i++) {
      (function (c) {
        var card = document.createElement('article');
        card.className = 'content-card tilt-card';
        card.innerHTML =
          '<div class="card-media"><img src="' + c.image + '" alt="' + c.name + '" data-fallback="true">' +
          '<span class="card-badge">' + c.founded + '</span></div>' +
          '<div class="card-body"><div><h3>' + c.name + '</h3><p>' + c.short + '</p></div>' +
          '<div class="card-meta-line"><span>' + c.region + '</span><span>Подробнее →</span></div></div>';

        card.style.cursor = 'pointer';
        card.addEventListener('click', function () {
          var added = State.addUnique('exploredCities', c.id, {
            category: 'city',
            title: 'Изучен город: ' + c.name,
            text: c.short
          });
          if (added) {
            Audio.playDiscover();
            Nav.showToast('Город открыт', c.name + ' добавлен в ваш атлас.');
          } else {
            Audio.playClick();
          }
          openDetailModal(c.name, c.region + ' · основан: ' + c.founded, c.full, c.regionUrl);
        });
        grid.appendChild(card);
      })(cities[i]);
    }
  }

  function initLandmarksPage() {
    var grid = document.getElementById('landmarks-grid');
    if (!grid) return;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var Nav = global.BelarusUniverse.Nav;
    var items = global.BelarusUniverse.WorldData.landmarks;

    State.addUnique('visitedSections', 'landmarks');
    setupDetailModal();

    function render(filter) {
      grid.innerHTML = '';
      var list = filter === 'Все' ? items : items.filter(function (x) { return x.category === filter; });
      for (var i = 0; i < list.length; i++) {
        (function (lm) {
          var card = document.createElement('article');
          card.className = 'content-card tilt-card';
          card.style.cursor = 'pointer';
          card.innerHTML =
            '<div class="card-media"><img src="' + lm.image + '" alt="' + lm.name + '" data-fallback="true">' +
            '<span class="card-badge">' + lm.category + '</span></div>' +
            '<div class="card-body"><div><h3>' + lm.name + '</h3><p>' + lm.short + '</p></div>' +
            '<div class="card-meta-line"><span>Изучить объект</span><span>→</span></div></div>';

          card.addEventListener('click', function () {
            var added = State.addUnique('exploredLandmarks', lm.id, {
              category: 'landmark',
              title: 'Посещён памятник: ' + lm.name,
              text: lm.short
            });
            if (added) {
              Audio.playDiscover();
              Nav.showToast('Достопримечательность', lm.name + ' добавлена в прогресс.');
            } else {
              Audio.playClick();
            }
            openDetailModal(lm.name, lm.category, lm.full, lm.regionUrl);
          });
          grid.appendChild(card);
        })(list[i]);
      }
    }

    var btns = document.querySelectorAll('.filter-pill');
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener('click', function () {
        for (var k = 0; k < btns.length; k++) btns[k].classList.toggle('active', btns[k] === this);
        render(this.getAttribute('data-filter'));
      });
    }
    render('Все');
  }

  function initNaturePage() {
    var grid = document.getElementById('nature-grid');
    if (!grid) return;
    var State = global.BelarusUniverse.State;
    State.addUnique('visitedSections', 'nature');
    var items = global.BelarusUniverse.WorldData.nature;

    grid.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var n = items[i];
      var card = document.createElement('article');
      card.className = 'content-card tilt-card';
      card.innerHTML =
        '<div class="card-media"><img src="' + n.image + '" alt="' + n.title + '" data-fallback="true">' +
        '<span class="card-badge">' + n.tag + '</span></div>' +
        '<div class="card-body"><div><h3>' + n.title + '</h3><p>' + n.text + '</p></div></div>';
      grid.appendChild(card);
    }
  }

  function initCulturePage() {
    var grid = document.getElementById('culture-grid');
    if (!grid) return;
    var State = global.BelarusUniverse.State;
    State.addUnique('visitedSections', 'culture');
    var items = global.BelarusUniverse.WorldData.culture;

    grid.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var c = items[i];
      var card = document.createElement('article');
      card.className = 'region-detail-card';
      card.innerHTML = '<div class="fact-cat">' + c.tag + '</div><h3 style="margin-top:6px;">' + c.title + '</h3><p>' + c.text + '</p>';
      grid.appendChild(card);
    }
  }

  function initFactsPage() {
    var grid = document.getElementById('facts-grid');
    if (!grid) return;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;
    var facts = global.BelarusUniverse.WorldData.facts;
    var searchInput = document.getElementById('facts-search');

    State.addUnique('visitedSections', 'facts');

    function render(query) {
      var q = (query || '').trim().toLowerCase();
      grid.innerHTML = '';
      var filtered = facts.filter(function (f) {
        return !q || f.title.toLowerCase().indexOf(q) !== -1 || f.text.toLowerCase().indexOf(q) !== -1 || f.cat.toLowerCase().indexOf(q) !== -1;
      });

      for (var i = 0; i < filtered.length; i++) {
        (function (f) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'fact-card';
          btn.innerHTML =
            '<div class="fact-head"><div><div class="fact-cat">' + f.cat + '</div>' +
            '<div class="fact-title">' + f.title + '</div></div><span>+</span></div>' +
            '<div class="fact-body">' + f.text + '</div>';

          btn.addEventListener('click', function () {
            btn.classList.toggle('is-open');
            State.addUnique('discoveredFacts', f.id);
            Audio.playClick();
          });
          grid.appendChild(btn);
        })(filtered[i]);
      }
    }

    if (searchInput) searchInput.addEventListener('input', function () { render(this.value); });
    render('');
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Pages = {
    init: function () {
      initHistoryPage();
      initCitiesPage();
      initLandmarksPage();
      initNaturePage();
      initCulturePage();
      initFactsPage();
    }
  };
})(window);
