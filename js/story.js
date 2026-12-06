/* ==========================================================================
   BELARUS UNIVERSE — Движок центрального сюжета «ПРОЕКТ: БЕЛАРУСЬ»
   ========================================================================== */

(function (global) {
  'use strict';

  function initStoryPage() {
    var container = document.getElementById('story-chapters-list');
    if (!container) return;

    var State = global.BelarusUniverse.State;
    var Chapters = global.BelarusUniverse.StoryData;
    var Audio = global.BelarusUniverse.Audio;
    var Nav = global.BelarusUniverse.Nav;

    State.addUnique('visitedSections', 'story');

    function render() {
      var st = State.getState();
      container.innerHTML = '';

      for (var i = 0; i < Chapters.length; i++) {
        (function (ch) {
          var isUnlocked = st.accessLevel >= ch.requiredLevel;
          var card = document.createElement('section');
          card.className = 'story-chapter ' + (isUnlocked ? 'is-unlocked' : 'is-locked');

          if (!isUnlocked) {
            card.innerHTML =
              '<div class="story-chapter-head"><span class="fact-cat">' + ch.number + ' · ЗАБЛОКИРОВАНО 🔒</span>' +
              '<span class="story-req">Требуется ACCESS LEVEL ' + ch.requiredLevel + ' (' + State.getAccessLabel(ch.requiredLevel) + ')</span></div>' +
              '<h3>' + ch.title + '</h3>' +
              '<p class="story-glitch">ДОСТУП ОГРАНИЧЕН. Повысьте уровень допуска в разделе «Уровни доступа», изучая регионы и решая головоломки.</p>';
            container.appendChild(card);
            return;
          }

          var fragsHtml = document.createElement('div');
          fragsHtml.className = 'story-fragments-grid';

          for (var f = 0; f < ch.fragments.length; f++) {
            (function (frag) {
              var isDecoded = st.storyFragments.indexOf(frag.id) !== -1;
              var fragEl = document.createElement('article');
              fragEl.className = 'story-fragment ' + (isDecoded ? 'is-decoded' : '');
              fragEl.innerHTML =
                '<div class="frag-meta"><span>' + frag.type + '</span><span>' + frag.location + '</span></div>' +
                '<h4>' + frag.title + '</h4>' +
                '<p class="frag-body">' + (isDecoded ? frag.decodedText : frag.cipherText) + '</p>';

              if (!isDecoded) {
                var btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn btn-primary';
                btn.style.marginTop = '12px';
                btn.textContent = 'Расшифровать запись';
                btn.addEventListener('click', function () {
                  State.addUnique('storyFragments', frag.id, {
                    category: 'story',
                    title: 'Расшифрован фрагмент: ' + frag.title,
                    text: 'Открыта часть сюжета «ПРОЕКТ: БЕЛАРУСЬ» (' + ch.number + ').'
                  });
                  Audio.playDiscover();
                  Nav.showToast('Архив обновлён', 'Фрагмент «' + frag.title + '» успешно расшифрован!');
                  render();
                });
                fragEl.appendChild(btn);
              }
              fragsHtml.appendChild(fragEl);
            })(ch.fragments[f]);
          }

          card.innerHTML =
            '<div class="story-chapter-head"><span class="fact-cat">' + ch.number + ' · ОТКРЫТО ✓</span><span class="story-req">Вымышленная сюжетная линия</span></div>' +
            '<h3>' + ch.title + '</h3><p style="margin-bottom:18px;">' + ch.intro + '</p>';
          card.appendChild(fragsHtml);

          var finale = document.createElement('div');
          finale.className = 'story-finale';
          finale.textContent = 'Итог главы: ' + ch.finale;
          card.appendChild(finale);
          container.appendChild(card);
        })(Chapters[i]);
      }
    }

    State.subscribe(render);
    render();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Story = { init: initStoryPage };
})(window);
