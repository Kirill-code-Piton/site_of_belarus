/* ==========================================================================
   BELARUS UNIVERSE — Фотогалерея с полноэкранным просмотром
   ========================================================================== */

(function (global) {
  'use strict';

  function initGallery() {
    var grid = document.getElementById('gallery-grid');
    if (!grid) return;

    var Data = global.BelarusUniverse.WorldData.gallery;
    var State = global.BelarusUniverse.State;
    var Audio = global.BelarusUniverse.Audio;

    State.addUnique('visitedSections', 'gallery', {
      category: 'exploration',
      title: 'Открыта фотогалерея Беларуси',
      text: 'Начат просмотр визуального архива страны.'
    });

    var lightbox = document.getElementById('lightbox-overlay');
    var lbImg = document.getElementById('lightbox-img');
    var lbTitle = document.getElementById('lightbox-title');
    var lbMeta = document.getElementById('lightbox-meta');
    var lbPrev = document.getElementById('lightbox-prev');
    var lbNext = document.getElementById('lightbox-next');
    var lbClose = document.getElementById('lightbox-close');

    var activeFilter = 'Все';
    var currentIndex = 0;
    var filteredItems = Data.slice();

    function createPlaceholderSvg(title) {
      var svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 750">' +
        '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#11221e"/><stop offset="100%" stop-color="#214239"/>' +
        '</linearGradient></defs>' +
        '<rect width="1200" height="750" fill="url(#g)"/>' +
        '<circle cx="920" cy="180" r="70" fill="#d99b43" opacity="0.28"/>' +
        '<path d="M0 560 Q360 440 720 530 T1200 490 L1200 750 L0 750 Z" fill="#0d1916"/>' +
        '<text x="60" y="690" fill="#f2efe9" opacity="0.65" font-size="28" font-family="sans-serif">' +
        title +
        '</text></svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    }

    function openLightbox(idx) {
      currentIndex = idx;
      var item = filteredItems[currentIndex];
      if (!item || !lightbox) return;

      lbImg.onerror = function () { lbImg.src = createPlaceholderSvg(item.title); };
      lbImg.src = item.src;
      lbImg.alt = item.title;
      lbTitle.textContent = item.title;
      lbMeta.textContent = item.cat + ' · ' + item.location;
      lightbox.classList.add('open');
      Audio.playClick();
    }

    function closeLightbox() {
      if (lightbox) lightbox.classList.remove('open');
    }

    function render() {
      filteredItems = activeFilter === 'Все' ? Data.slice() : Data.filter(function (it) { return it.cat === activeFilter; });
      grid.innerHTML = '';
      for (var i = 0; i < filteredItems.length; i++) {
        (function (item, idx) {
          var card = document.createElement('button');
          card.type = 'button';
          card.className = 'content-card tilt-card';
          card.style.textAlign = 'left';

          var media = document.createElement('div');
          media.className = 'card-media';
          var img = document.createElement('img');
          img.src = item.src;
          img.alt = item.title;
          img.onerror = function () { this.src = createPlaceholderSvg(item.title); };

          var badge = document.createElement('span');
          badge.className = 'card-badge';
          badge.textContent = item.cat;

          media.appendChild(img);
          media.appendChild(badge);

          var body = document.createElement('div');
          body.className = 'card-body';
          var h3 = document.createElement('h3');
          h3.textContent = item.title;
          var p = document.createElement('p');
          p.textContent = item.location;
          body.appendChild(h3);
          body.appendChild(p);

          card.appendChild(media);
          card.appendChild(body);
          card.addEventListener('click', function () { openLightbox(idx); });
          grid.appendChild(card);
        })(filteredItems[i], i);
      }
    }

    var filterBtns = document.querySelectorAll('.filter-pill');
    for (var f = 0; f < filterBtns.length; f++) {
      filterBtns[f].addEventListener('click', function () {
        activeFilter = this.getAttribute('data-filter');
        for (var k = 0; k < filterBtns.length; k++) filterBtns[k].classList.toggle('active', filterBtns[k] === this);
        Audio.playClick();
        render();
      });
    }

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', function () { openLightbox((currentIndex - 1 + filteredItems.length) % filteredItems.length); });
    if (lbNext) lbNext.addEventListener('click', function () { openLightbox((currentIndex + 1) % filteredItems.length); });
    if (lightbox) lightbox.addEventListener('click', function (e) { if (e.target === lightbox) closeLightbox(); });

    document.addEventListener('keydown', function (e) {
      if (!lightbox || !lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lbPrev && lbPrev.click();
      if (e.key === 'ArrowRight') lbNext && lbNext.click();
    });

    render();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Gallery = { init: initGallery };
})(window);
