/* ==========================================================================
   BELARUS UNIVERSE — Движок головоломок и трёхуровневых подсказок
   ========================================================================== */

(function (global) {
  'use strict';

  function initPuzzlesPage() {
    var container = document.getElementById('puzzles-list');
    if (!container) return;

    var State = global.BelarusUniverse.State;
    var GameData = global.BelarusUniverse.GameData;
    var Inventory = global.BelarusUniverse.Inventory;
    var Nav = global.BelarusUniverse.Nav;
    var Audio = global.BelarusUniverse.Audio;

    State.addUnique('visitedSections', 'puzzles');

    function render() {
      var st = State.getState();
      container.innerHTML = '';

      for (var i = 0; i < GameData.PUZZLES.length; i++) {
        (function (pz) {
          var isSolved = st.solvedPuzzles.indexOf(pz.id) !== -1;
          var card = document.createElement('article');
          card.className = 'puzzle-card ' + (isSolved ? 'is-solved' : '');

          var hintLevel = 0;
          var statusBadge = isSolved ? 'РЕШЕНО ✓' : 'ОЖИДАЕТ РЕШЕНИЯ';

          card.innerHTML =
            '<div class="puzzle-head"><span class="fact-cat">' + pz.type + '</span><span class="puzzle-status">' + statusBadge + '</span></div>' +
            '<h3>' + pz.title + '</h3><p>' + pz.prompt + '</p>' +
            '<div class="puzzle-controls">' +
            '<input type="text" class="search-input puzzle-input" placeholder="' + pz.placeholder + '"' + (isSolved ? ' disabled' : '') + '>' +
            '<button type="button" class="btn btn-primary puzzle-submit-btn"' + (isSolved ? ' disabled' : '') + '>Проверить</button>' +
            '<button type="button" class="btn btn-secondary puzzle-hint-btn">Подсказка (0/3)</button>' +
            '</div><div class="puzzle-hints-box"></div>' +
            '<div class="puzzle-result-box"' + (isSolved ? ' style="display:block;"' : '') + '>' +
            (isSolved ? '<strong>Справка:</strong> ' + pz.explanation : '') + '</div>';

          var input = card.querySelector('.puzzle-input');
          var submitBtn = card.querySelector('.puzzle-submit-btn');
          var hintBtn = card.querySelector('.puzzle-hint-btn');
          var hintsBox = card.querySelector('.puzzle-hints-box');

          hintBtn.addEventListener('click', function () {
            if (hintLevel < pz.hints.length) {
              var p = document.createElement('p');
              p.textContent = pz.hints[hintLevel];
              hintsBox.appendChild(p);
              hintLevel++;
              hintBtn.textContent = 'Подсказка (' + hintLevel + '/3)';
              Audio.playClick();
            }
          });

          submitBtn.addEventListener('click', function () {
            var val = input.value.trim().toLowerCase();
            if (!val) return;
            if (pz.answers.indexOf(val) !== -1) {
              State.addUnique('solvedPuzzles', pz.id, {
                category: 'puzzle',
                title: 'Решена головоломка: ' + pz.title,
                text: pz.explanation
              });
              if (pz.rewardItem) Inventory.grantItem(pz.rewardItem);
              Nav.showToast('Головоломка решена!', 'Получена награда и обновлена запись в дневнике.');
              render();
            } else {
              Audio.playClick();
              Nav.showToast('Неверный ответ', 'Попробуйте использовать подсказку или изучить разделы сайта.');
            }
          });

          container.appendChild(card);
        })(GameData.PUZZLES[i]);
      }
    }

    render();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.Puzzles = { init: initPuzzlesPage };
})(window);
