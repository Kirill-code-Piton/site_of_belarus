/* ==========================================================================
   BELARUS UNIVERSE — Единое ядро состояния (localStorage)
   ========================================================================== */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'belarus_universe_save_v1';

  function createDefaultSettings() {
    return {
      atmosphere: 'auto',
      season: 'auto',
      weather: 'auto',
      particleDensity: 'normal', // low | normal | high
      ambientLight: true,
      cursorEffects: true,
      animationsEnabled: true,
      showIntro: true,
      fontScale: 100,            // 90 | 100 | 110 | 120
      highContrast: false,
      toastsEnabled: true,
      soundEnabled: false,
      focusMode: false
    };
  }

  function createDefaultState() {
    return {
      version: 1,
      firstVisitAt: new Date().toISOString(),
      accessLevel: 0,
      accessHistory: [{ level: 0, label: 'VISITOR', date: new Date().toISOString() }],
      settings: createDefaultSettings(),
      visitedSections: ['home'],
      exploredRegions: [],
      exploredCities: [],
      exploredLandmarks: [],
      discoveredFacts: [],
      solvedPuzzles: [],
      unlockedAchievements: [],
      inventory: ['starter-compass'],
      newItems: ['starter-compass'],
      itemDates: { 'starter-compass': new Date().toISOString() },
      storyFragments: [],
      secretsFound: [],
      journal: [
        {
          id: 'init-visit',
          category: 'system',
          title: 'Вход в цифровую вселенную',
          text: 'Система атласа инициализирована. Начальный уровень доступа: VISITOR.',
          timestamp: new Date().toISOString()
        }
      ]
    };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      var parsed = JSON.parse(raw);
      var base = createDefaultState();
      return {
        version: base.version,
        firstVisitAt: parsed.firstVisitAt || base.firstVisitAt,
        accessLevel: typeof parsed.accessLevel === 'number' ? parsed.accessLevel : 0,
        accessHistory: Array.isArray(parsed.accessHistory) ? parsed.accessHistory : base.accessHistory,
        settings: Object.assign({}, base.settings, parsed.settings || {}),
        visitedSections: Array.isArray(parsed.visitedSections) ? parsed.visitedSections : base.visitedSections,
        exploredRegions: Array.isArray(parsed.exploredRegions) ? parsed.exploredRegions : [],
        exploredCities: Array.isArray(parsed.exploredCities) ? parsed.exploredCities : [],
        exploredLandmarks: Array.isArray(parsed.exploredLandmarks) ? parsed.exploredLandmarks : [],
        discoveredFacts: Array.isArray(parsed.discoveredFacts) ? parsed.discoveredFacts : [],
        solvedPuzzles: Array.isArray(parsed.solvedPuzzles) ? parsed.solvedPuzzles : [],
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
        inventory: Array.isArray(parsed.inventory) ? parsed.inventory : base.inventory,
        newItems: Array.isArray(parsed.newItems) ? parsed.newItems : [],
        itemDates: parsed.itemDates && typeof parsed.itemDates === 'object' ? parsed.itemDates : base.itemDates,
        storyFragments: Array.isArray(parsed.storyFragments) ? parsed.storyFragments : [],
        secretsFound: Array.isArray(parsed.secretsFound) ? parsed.secretsFound : [],
        journal: Array.isArray(parsed.journal) && parsed.journal.length ? parsed.journal : base.journal
      };
    } catch (err) {
      return createDefaultState();
    }
  }

  var state = loadState();
  var listeners = [];

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {}
    notifyListeners();
  }

  function notifyListeners() {
    for (var i = 0; i < listeners.length; i++) {
      listeners[i](getState());
    }
  }

  function getState() {
    return JSON.parse(JSON.stringify(state));
  }

  function subscribe(fn) {
    if (typeof fn === 'function') listeners.push(fn);
  }

  function addJournalEntry(category, title, text) {
    state.journal.unshift({
      id: 'j-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      category: category || 'exploration',
      title: title,
      text: text,
      timestamp: new Date().toISOString()
    });
    if (state.journal.length > 150) state.journal = state.journal.slice(0, 150);
  }

  function addUnique(listName, id, journalEntry) {
    if (!Array.isArray(state[listName]) || !id) return false;
    if (state[listName].indexOf(id) !== -1) return false;
    state[listName].push(id);
    if (journalEntry) addJournalEntry(journalEntry.category, journalEntry.title, journalEntry.text);
    saveState();
    return true;
  }

  function grantInventoryItem(itemId, journalEntry) {
    if (!itemId || state.inventory.indexOf(itemId) !== -1) return false;
    state.inventory.push(itemId);
    if (state.newItems.indexOf(itemId) === -1) state.newItems.push(itemId);
    state.itemDates[itemId] = new Date().toISOString();
    if (journalEntry) addJournalEntry(journalEntry.category, journalEntry.title, journalEntry.text);
    saveState();
    return true;
  }

  function markItemSeen(itemId) {
    var idx = state.newItems.indexOf(itemId);
    if (idx === -1) return;
    state.newItems.splice(idx, 1);
    saveState();
  }

  function setAccessLevel(newLevel, label) {
    if (newLevel <= state.accessLevel) return false;
    state.accessLevel = newLevel;
    state.accessHistory.push({ level: newLevel, label: label, date: new Date().toISOString() });
    addJournalEntry('access', 'Повышен уровень доступа: ' + label, 'Получен допуск SECRET ACCESS LEVEL ' + newLevel + ' (' + label + ').');
    saveState();
    return true;
  }

  function updateSetting(key, value) {
    state.settings[key] = value;
    saveState();
  }

  function resetSettings() {
    state.settings = createDefaultSettings();
    saveState();
  }

  function exportSave() {
    return JSON.stringify(state, null, 2);
  }

  function importSave(jsonStr) {
    try {
      var parsed = JSON.parse(jsonStr);
      if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.inventory)) return false;
      var base = createDefaultState();
      state = Object.assign({}, base, parsed);
      state.settings = Object.assign({}, createDefaultSettings(), parsed.settings || {});
      saveState();
      return true;
    } catch (e) {
      return false;
    }
  }

  function getExplorationPercent() {
    var totalTargets = 36;
    var score =
      state.visitedSections.length +
      state.exploredRegions.length * 2 +
      state.exploredCities.length +
      state.exploredLandmarks.length +
      state.solvedPuzzles.length * 2 +
      state.inventory.length;
    var percent = Math.round((score / totalTargets) * 100);
    return Math.min(100, Math.max(3, percent));
  }

  function getAccessLabel(level) {
    var labels = ['VISITOR', 'EXPLORER', 'RESEARCHER', 'ARCHIVIST', 'ROOT'];
    return labels[level] || 'VISITOR';
  }

  function resetAll() {
    state = createDefaultState();
    saveState();
  }

  global.BelarusUniverse = global.BelarusUniverse || {};
  global.BelarusUniverse.State = {
    getState: getState,
    subscribe: subscribe,
    addUnique: addUnique,
    grantInventoryItem: grantInventoryItem,
    markItemSeen: markItemSeen,
    setAccessLevel: setAccessLevel,
    updateSetting: updateSetting,
    resetSettings: resetSettings,
    exportSave: exportSave,
    importSave: importSave,
    getExplorationPercent: getExplorationPercent,
    getAccessLabel: getAccessLabel,
    resetAll: resetAll
  };
})(window);
