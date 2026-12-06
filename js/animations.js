/* ==========================================================================
   BELARUS UNIVERSE — Анимации, реакция на курсор мыши, параллакс и погода
   ========================================================================== */

(function (global) {
  'use strict';

  var prefersReducedMotion = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouchDevice = global.matchMedia && global.matchMedia('(pointer: coarse)').matches;

  function initIntroCurtain() {
    var curtain = document.getElementById('intro-curtain');
    if (!curtain) return;
    var skipBtn = document.getElementById('intro-skip-btn');
    var seenInSession = false;
    try { seenInSession = sessionStorage.getItem('bu_intro_seen') === '1'; } catch (e) {}

    function hideCurtain() {
      curtain.classList.add('is-hidden');
      try { sessionStorage.setItem('bu_intro_seen', '1'); } catch (e) {}
    }

    var stIntro = global.BelarusUniverse.State.getState().settings.showIntro;
    if (seenInSession || prefersReducedMotion || stIntro === false) {
      curtain.classList.add('is-hidden');
      return;
    }
    if (skipBtn) skipBtn.addEventListener('click', hideCurtain);
    setTimeout(hideCurtain, 1900);
  }

  function initScrollReveal() {
    var items = document.querySelectorAll('[data-reveal]');
    if (!items.length) return;
    if (prefersReducedMotion || !('IntersectionObserver' in global)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-visible');
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-visible');
          obs.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });

    for (var j = 0; j < items.length; j++) {
      var delay = items[j].getAttribute('data-delay');
      if (delay) items[j].style.setProperty('--reveal-delay', delay + 'ms');
      observer.observe(items[j]);
    }
  }

  function initParallax() {
    if (prefersReducedMotion) return;
    var heroLayer = document.querySelector('.hero-grid-lines');
    var heroCard = document.querySelector('.hero-status-card');
    if (!heroLayer && !heroCard) return;

    var ticking = false;
    global.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      global.requestAnimationFrame(function () {
        var y = global.scrollY || global.pageYOffset || 0;
        if (y < 900) {
          if (heroLayer) heroLayer.style.transform = 'translate3d(0, ' + (y * 0.14).toFixed(1) + 'px, 0)';
          if (heroCard) heroCard.style.transform = 'translate3d(0, ' + (y * -0.06).toFixed(1) + 'px, 0)';
        }
        ticking = false;
      });
    }, { passive: true });
  }

  function initCursorEffects() {
    if (prefersReducedMotion || isTouchDevice) return;

    // 1. Плавный световой ореол и подсветка за курсором
    var halo = document.createElement('div');
    halo.className = 'cursor-halo';
    var spotlight = document.createElement('div');
    spotlight.className = 'cursor-spotlight';
    document.body.appendChild(spotlight);
    document.body.appendChild(halo);

    var targetX = -100;
    var targetY = -100;
    var curX = -100;
    var curY = -100;
    var activeCard = null;
    var activeMagBtn = null;
    var heroSection = document.querySelector('.hero-section');
    var heroGrid = document.querySelector('.hero-grid-lines');

    document.addEventListener('mousemove', function (e) {
      var stCur = global.BelarusUniverse.State.getState().settings;
      if (stCur.cursorEffects === false || stCur.animationsEnabled === false) return;
      targetX = e.clientX;
      targetY = e.clientY;
      halo.classList.add('is-visible');
      spotlight.classList.add('is-visible');

      // Проверка наведения на интерактивные элементы
      var interactive = e.target.closest
        ? e.target.closest('a, button, .map-region, .map-city-marker, .fact-card, .inv-item-card, .content-card, .portal-card')
        : null;
      halo.classList.toggle('is-hovering', Boolean(interactive));

      // Делегированный 3D-наклон и блик для любых карточек (включая динамические)
      var card = e.target.closest ? e.target.closest('.tilt-card, .content-card, .inv-item-card, .ach-card') : null;
      if (activeCard && activeCard !== card) {
        activeCard.style.transform = '';
      }
      activeCard = card;
      if (card) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        var rx = ((y / rect.height) - 0.5) * -6;
        var ry = ((x / rect.width) - 0.5) * 6;
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
        card.style.transform =
          'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
      }

      // Делегированное магнитное притяжение кнопок
      var magBtn = e.target.closest ? e.target.closest('.magnetic-btn, .route-pill, .filter-pill') : null;
      if (activeMagBtn && activeMagBtn !== magBtn) {
        activeMagBtn.style.transform = '';
      }
      activeMagBtn = magBtn;
      if (magBtn) {
        var bRect = magBtn.getBoundingClientRect();
        var dx = (e.clientX - (bRect.left + bRect.width / 2)) * 0.18;
        var dy = (e.clientY - (bRect.top + bRect.height / 2)) * 0.18;
        magBtn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      }

      // Лёгкий параллакс фоновой сетки на главной сцене от движения мыши
      if (heroSection && heroGrid && e.clientY < 760) {
        var mx = ((e.clientX / global.innerWidth) - 0.5) * -18;
        var my = ((e.clientY / global.innerHeight) - 0.5) * -12;
        heroGrid.style.backgroundPosition = mx.toFixed(1) + 'px ' + my.toFixed(1) + 'px';
      }
    }, { passive: true });

    document.addEventListener('mouseleave', function () {
      halo.classList.remove('is-visible');
      spotlight.classList.remove('is-visible');
      if (activeCard) { activeCard.style.transform = ''; activeCard = null; }
      if (activeMagBtn) { activeMagBtn.style.transform = ''; activeMagBtn = null; }
    });

    function animateCursor() {
      curX += (targetX - curX) * 0.22;
      curY += (targetY - curY) * 0.22;
      var pos = 'translate3d(' + curX.toFixed(1) + 'px, ' + curY.toFixed(1) + 'px, 0)';
      halo.style.transform = pos;
      spotlight.style.transform = pos;
      global.requestAnimationFrame(animateCursor);
    }
    animateCursor();
  }

  function initWeatherSystem() {
    if (prefersReducedMotion) return;
    var canvas = document.getElementById('weather-canvas');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var particles = [];
    var currentMode = 'fireflies';
    var rafId = null;

    function resolveWeatherMode(setting, seasonSetting) {
      if (setting && setting !== 'auto') return setting;
      var Nav = global.BelarusUniverse.Nav;
      var season = Nav && Nav.resolveSeason ? Nav.resolveSeason(seasonSetting || 'auto') : 'winter';
      if (season === 'winter') return 'snow';
      if (season === 'autumn') return 'leaves';
      if (season === 'spring') return 'mist';
      return 'fireflies';
    }

    function resize() {
      canvas.width = global.innerWidth;
      canvas.height = global.innerHeight;
    }

    function createParticles(mode) {
      particles = [];
      if (mode === 'off') return;
      var density = global.BelarusUniverse.State.getState().settings.particleDensity || 'normal';
      var mobileFactor = global.innerWidth < 640 ? 0.55 : 1;
      var mult = (density === 'low' ? 0.5 : density === 'high' ? 1.8 : 1) * mobileFactor;
      var count = Math.round((mode === 'rain' ? 36 : 24) * mult);
      for (var i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: mode === 'mist' ? 18 + Math.random() * 28 : mode === 'leaves' ? 3 + Math.random() * 3 : 1.2 + Math.random() * 2.2,
          vx: mode === 'rain' ? -0.8 : mode === 'leaves' ? 0.5 + Math.random() * 0.8 : (Math.random() - 0.5) * 0.45,
          vy: mode === 'rain' ? 4.5 + Math.random() * 3.5 : mode === 'snow' || mode === 'leaves' ? 0.7 + Math.random() * 1.1 : (Math.random() - 0.5) * 0.35,
          alpha: 0.18 + Math.random() * 0.55
        });
      }
    }

    function drawFrame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      var stNow = global.BelarusUniverse.State.getState().settings;
      if (currentMode !== 'off' && stNow.animationsEnabled !== false && document.visibilityState === 'visible') {
        for (var i = 0; i < particles.length; i++) {
          var p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.y > canvas.height + 20) p.y = -20;
          if (p.y < -20) p.y = canvas.height + 20;
          if (p.x > canvas.width + 20) p.x = -20;
          if (p.x < -20) p.x = canvas.width + 20;

          if (currentMode === 'rain') {
            ctx.strokeStyle = 'rgba(148, 210, 242, ' + (p.alpha * 0.45) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - 3, p.y + 12);
            ctx.stroke();
          } else if (currentMode === 'snow') {
            ctx.fillStyle = 'rgba(242, 239, 233, ' + (p.alpha * 0.65) + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          } else if (currentMode === 'leaves') {
            ctx.fillStyle = 'rgba(217, 119, 67, ' + (p.alpha * 0.65) + ')';
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.7, p.x * 0.02, 0, Math.PI * 2);
            ctx.fill();
          } else if (currentMode === 'mist') {
            ctx.fillStyle = 'rgba(200, 220, 214, 0.035)';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = 'rgba(217, 155, 67, ' + (p.alpha * 0.6) + ')';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      rafId = global.requestAnimationFrame(drawFrame);
    }

    function syncFromState(st) {
      var target = resolveWeatherMode(st.settings.weather, st.settings.season);
      currentMode = target;
      createParticles(currentMode);
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });
    var State = global.BelarusUniverse.State;
    currentMode = resolveWeatherMode(State.getState().settings.weather, State.getState().settings.season);
    createParticles(currentMode);
    State.subscribe(syncFromState);
    if (!rafId) drawFrame();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};

  function initAmbientBgLight() {
    if (document.querySelector('.ambient-bg-light')) return;
    var light1 = document.createElement('div');
    light1.className = 'ambient-bg-light';
    light1.setAttribute('aria-hidden', 'true');
    var light2 = document.createElement('div');
    light2.className = 'ambient-bg-light is-secondary';
    light2.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(light2, document.body.firstChild);
    document.body.insertBefore(light1, document.body.firstChild);
  }

  global.BelarusUniverse.Animations = {
    init: function () {
      initAmbientBgLight();
      initIntroCurtain();
      initScrollReveal();
      initParallax();
      initCursorEffects();
      initWeatherSystem();
    }
  };
})(window);
