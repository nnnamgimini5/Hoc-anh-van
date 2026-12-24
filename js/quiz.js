/* ==========================================================================
   ENGLISH 8 MASTER - Quiz Engine (Practice, Exam, Mixed, Random, Mistakes, Favorites)
   - Xáo trộn câu hỏi không trùng lặp (Fisher-Yates)
   - Xáo trộn phương án không làm sai đáp án gốc
   - Word Form: không phân biệt hoa/thường, tự động loại bỏ khoảng trắng thừa, không chấp nhận sai chính tả
   - Lưu/khôi phục phiên làm bài (Continue Learning)
   ========================================================================== */

(function (global) {
  'use strict';

  const DISPLAY_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function normalizeWordForm(value) {
    if (typeof value !== 'string') return '';
    return value.trim().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').replace(/\s*[.!?]$/, '').toLowerCase();
  }

  function checkAnswer(question, userAnswer) {
    if (userAnswer === null || userAnswer === undefined || String(userAnswer).trim() === '') {
      return false;
    }
    if (!question.options) {
      // Chấp nhận mọi cách viết đúng, ví dụ was/were hoặc learnt/learned
      const typed = normalizeWordForm(userAnswer);
      if (typed === normalizeWordForm(question.answer)) return true;
      return String(question.answer).split('/').some((a) => normalizeWordForm(a) === typed);
    }
    // Đối với trắc nghiệm, userAnswer lưu nguyên key gốc ('A'|'B'|'C'|'D') của phương án
    return String(userAnswer).trim().toUpperCase() === String(question.answer).trim().toUpperCase();
  }

  function buildSessionItem(question, shuffleOptions) {
    let optionOrder = null;
    if (question.options) {
      const keys = question.options.map((o) => o.key);
      optionOrder = shuffleOptions ? shuffleArray(keys) : keys;
    }
    return {
      questionId: question.id,
      optionOrder, // mảng key gốc theo thứ tự hiển thị (vd ['C','A','D','B'])
      userAnswer: null, // lưu key gốc (MCQ) hoặc chuỗi người dùng nhập (Word Form)
      checked: false, // dùng cho Practice Mode
      isCorrect: null,
      flagged: false
    };
  }

  function createSession(config) {
    const mode = config.mode || 'practice'; // 'practice' | 'exam'
    const source = config.source || 'all'; // 'pronunciation' | 'stress' | 'wordform' | 'mixed' | 'random' | 'mistakes' | 'favorites'
    const title = config.title || 'Luyện tập';
    const settings = global.ENG8_STORAGE.getSettings();
    const shouldShuffleQ =
      typeof config.shuffleQuestions === 'boolean'
        ? config.shuffleQuestions
        : source === 'mixed' || source === 'random'
          ? true
          : settings.shuffleQuestions;
    const shouldShuffleOpts =
      typeof config.shuffleOptions === 'boolean' ? config.shuffleOptions : settings.shuffleOptions;

    let pool = [];
    if (config.ids) {
      pool = config.ids.map((id) => global.ENG8_DATA.getById(id)).filter(Boolean);
    } else if (source === 'mistakes') {
      const ids = global.ENG8_STORAGE.getState().mistakes || [];
      pool = ids.map((id) => global.ENG8_DATA.getById(id)).filter(Boolean);
    } else if (source === 'favorites') {
      const ids = global.ENG8_STORAGE.getState().favorites || [];
      pool = ids.map((id) => global.ENG8_DATA.getById(id)).filter(Boolean);
    } else if (source === 'mixed' || source === 'random' || source === 'all') {
      pool = global.ENG8_DATA.questions.slice();
    } else {
      pool = global.ENG8_DATA.getBySection(source);
    }

    // Bảo đảm không bao giờ lặp câu hỏi trong cùng một lượt
    const seen = new Set();
    pool = pool.filter((q) => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });

    if (shouldShuffleQ) {
      pool = shuffleArray(pool);
    }

    const limit = config.count && config.count > 0 ? Math.min(config.count, pool.length) : pool.length;
    const selected = pool.slice(0, limit);

    const timerEnabled = mode === 'exam' && Boolean(config.timerEnabled);
    const timerSeconds = timerEnabled ? Math.max(60, (config.timerMinutes || settings.examTimerMinutes || 15) * 60) : 0;

    const session = {
      id: 'sess_' + Date.now(),
      mode,
      source,
      title,
      createdAt: new Date().toISOString(),
      currentIndex: 0,
      items: selected.map((q) => buildSessionItem(q, shouldShuffleOpts)),
      timerEnabled,
      remainingSeconds: timerSeconds,
      totalTimerSeconds: timerSeconds,
      submitted: false,
      result: null
    };

    if (session.items.length > 0) {
      global.ENG8_STORAGE.saveActiveSession(session);
    }
    return session;
  }

  function getDisplayedOptions(question, item) {
    if (!question.options) return [];
    const order = item && Array.isArray(item.optionOrder) ? item.optionOrder : question.options.map((o) => o.key);
    return order
      .map((origKey, idx) => {
        const opt = question.options.find((o) => o.key === origKey);
        if (!opt) return null;
        return Object.assign({}, opt, {
          displayKey: DISPLAY_LETTERS[idx] || origKey
        });
      })
      .filter(Boolean);
  }

  function answerPracticeItem(session, index, rawAnswer) {
    const item = session.items[index];
    if (!item) return null;
    const question = global.ENG8_DATA.getById(item.questionId);
    if (!question) return null;

    const cleanAnswer = !question.options ? String(rawAnswer || '').trim() : String(rawAnswer || '');
    const isCorrect = checkAnswer(question, cleanAnswer);
    item.userAnswer = cleanAnswer;
    item.checked = true;
    item.isCorrect = isCorrect;

    global.ENG8_STORAGE.recordAnswer(question.id, isCorrect, cleanAnswer);
    global.ENG8_STORAGE.saveActiveSession(session);
    return { item, question, isCorrect };
  }

  function retryPracticeItem(session, index) {
    const item = session.items[index];
    if (!item) return;
    item.userAnswer = null;
    item.checked = false;
    item.isCorrect = null;
    global.ENG8_STORAGE.saveActiveSession(session);
  }

  function setExamAnswer(session, index, rawAnswer) {
    const item = session.items[index];
    if (!item || session.submitted) return;
    item.userAnswer = rawAnswer;
    global.ENG8_STORAGE.saveActiveSession(session);
  }

  function toggleFlag(session, index) {
    const item = session.items[index];
    if (!item) return false;
    item.flagged = !item.flagged;
    global.ENG8_STORAGE.saveActiveSession(session);
    return item.flagged;
  }

  function submitSession(session) {
    // Đã nộp rồi thì trả lại kết quả cũ, không cộng điểm và thống kê lần hai
    if (session.submitted && session.result) return session.result;

    // Bỏ các câu đã bị xóa khỏi bộ tài liệu trong lúc bài còn dở
    session.items = session.items.filter((it) => global.ENG8_DATA.getById(it.questionId));

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;

    const reviewItems = session.items.map((item, idx) => {
      const q = global.ENG8_DATA.getById(item.questionId);
      const hasAns = item.userAnswer !== null && item.userAnswer !== undefined && String(item.userAnswer).trim() !== '';
      const isCorrect = hasAns ? checkAnswer(q, item.userAnswer) : false;

      if (!hasAns) {
        unansweredCount += 1;
      } else if (isCorrect) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }

      item.checked = true;
      item.isCorrect = isCorrect;

      // Trong Exam Mode, ghi nhận thống kê & sổ tay lỗi sai khi nộp bài
      if (session.mode === 'exam') {
        global.ENG8_STORAGE.recordAnswer(q.id, isCorrect, hasAns ? String(item.userAnswer).trim() : '');
      }

      return {
        index: idx + 1,
        questionId: q.id,
        section: q.section,
        optionOrder: item.optionOrder,
        userAnswer: hasAns ? String(item.userAnswer).trim() : '',
        correctAnswer: q.answer,
        isCorrect,
        unanswered: !hasAns
      };
    });

    const total = session.items.length;
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const score10 = total > 0 ? global.ENG8_STATS.round1((correctCount / total) * 10) : 0;
    const remark = global.ENG8_STATS.getScoreRemark(score10);

    const result = {
      sessionId: session.id,
      title: session.title,
      mode: session.mode,
      source: session.source,
      ids: session.items.map((it) => it.questionId),
      timerMinutes: session.timerEnabled ? Math.round(session.totalTimerSeconds / 60) : 0,
      completedAt: new Date().toISOString(),
      total,
      correct: correctCount,
      wrong: wrongCount + unansweredCount,
      answeredWrong: wrongCount,
      unanswered: unansweredCount,
      accuracy,
      score10,
      remark,
      reviewItems
    };

    session.submitted = true;
    session.result = result;

    global.ENG8_STORAGE.addHistory(result);
    global.ENG8_STORAGE.clearActiveSession();
    return result;
  }

  global.ENG8_QUIZ = {
    DISPLAY_LETTERS,
    shuffleArray,
    normalizeWordForm,
    checkAnswer,
    createSession,
    getDisplayedOptions,
    answerPracticeItem,
    retryPracticeItem,
    setExamAnswer,
    toggleFlag,
    submitSession
  };
})(window);
