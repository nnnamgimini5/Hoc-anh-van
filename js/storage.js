/* ==========================================================================
   ENGLISH 8 MASTER - LocalStorage Persistence Layer
   Lưu trữ bền vững tiến độ học tập, lỗi sai, yêu thích, thống kê, cài đặt.
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'eng8_master_state_v1';

  const DEFAULT_SETTINGS = {
    theme: 'light', // 'light' | 'dark'
    fontSize: 'medium', // 'small' | 'medium' | 'large'
    animations: true,
    shuffleQuestions: false,
    shuffleOptions: false,
    examTimerEnabled: true,
    examTimerMinutes: 15,
    ttsRate: 1.0
  };

  function createDefaultState() {
    return {
      version: 1,
      settings: Object.assign({}, DEFAULT_SETTINGS),
      // Map questionId -> { attempts, correct, wrong, lastCorrect, lastAnswer, updatedAt }
      questionStats: {},
      // Array of questionIds
      mistakes: [],
      // Array of questionIds
      favorites: [],
      // Array of completed quiz session records
      history: [],
      // Active in-progress quiz session for "Continue Learning"
      activeSession: null
    };
  }

  function loadState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      return {
        version: 1,
        settings: Object.assign({}, DEFAULT_SETTINGS, parsed.settings || {}),
        questionStats: parsed.questionStats && typeof parsed.questionStats === 'object' ? parsed.questionStats : {},
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        activeSession: parsed.activeSession || null
      };
    } catch (err) {
      return createDefaultState();
    }
  }

  function saveState(state) {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      return false;
    }
  }

  const StorageAPI = {
    getState() {
      return loadState();
    },

    replaceState(state) {
      if (!state || typeof state !== 'object') return false;
      return saveState(Object.assign(createDefaultState(), state));
    },

    // Xóa dấu vết của những câu không còn nữa (khi xóa một bộ tài liệu)
    forgetQuestions(match) {
      const state = loadState();
      state.mistakes = state.mistakes.filter((id) => !match(id));
      state.favorites = state.favorites.filter((id) => !match(id));
      Object.keys(state.questionStats).forEach((id) => match(id) && delete state.questionStats[id]);
      const act = state.activeSession;
      if (act && act.items && act.items.some((it) => match(it.questionId))) state.activeSession = null;
      saveState(state);
    },

    getSettings() {
      return loadState().settings;
    },

    updateSettings(partial) {
      const state = loadState();
      state.settings = Object.assign({}, state.settings, partial);
      saveState(state);
      return state.settings;
    },

    recordAnswer(questionId, isCorrect, userAnswer) {
      const state = loadState();
      const cur = state.questionStats[questionId] || {
        attempts: 0,
        correct: 0,
        wrong: 0,
        lastCorrect: false,
        lastAnswer: '',
        updatedAt: null
      };
      cur.attempts += 1;
      if (isCorrect) {
        cur.correct += 1;
      } else {
        cur.wrong += 1;
        if (!state.mistakes.includes(questionId)) {
          state.mistakes.push(questionId);
        }
      }
      cur.lastCorrect = Boolean(isCorrect);
      cur.lastAnswer = userAnswer;
      cur.updatedAt = new Date().toISOString();
      state.questionStats[questionId] = cur;
      saveState(state);
      return state;
    },

    addMistake(questionId) {
      const state = loadState();
      if (!state.mistakes.includes(questionId)) {
        state.mistakes.push(questionId);
        saveState(state);
      }
      return state.mistakes;
    },

    removeMistake(questionId) {
      const state = loadState();
      state.mistakes = state.mistakes.filter((id) => id !== questionId);
      saveState(state);
      return state.mistakes;
    },

    clearMistakes() {
      const state = loadState();
      state.mistakes = [];
      saveState(state);
      return [];
    },

    toggleFavorite(questionId) {
      const state = loadState();
      const idx = state.favorites.indexOf(questionId);
      let isFav;
      if (idx === -1) {
        state.favorites.push(questionId);
        isFav = true;
      } else {
        state.favorites.splice(idx, 1);
        isFav = false;
      }
      saveState(state);
      return isFav;
    },

    isFavorite(questionId) {
      return loadState().favorites.includes(questionId);
    },

    addHistory(record) {
      const state = loadState();
      state.history.unshift(record);
      if (state.history.length > 50) {
        state.history = state.history.slice(0, 50);
      }
      saveState(state);
      return state.history;
    },

    saveActiveSession(session) {
      const state = loadState();
      state.activeSession = session;
      saveState(state);
    },

    getActiveSession() {
      return loadState().activeSession;
    },

    clearActiveSession() {
      const state = loadState();
      state.activeSession = null;
      saveState(state);
    },

    resetProgress() {
      const state = loadState();
      state.questionStats = {};
      state.history = [];
      state.activeSession = null;
      saveState(state);
      return state;
    },

    resetAllData() {
      const fresh = createDefaultState();
      // Giữ lại theme để không giật màn hình
      const old = loadState();
      fresh.settings.theme = old.settings.theme;
      saveState(fresh);
      return fresh;
    }
  };

  global.ENG8_STORAGE = StorageAPI;
})(window);
