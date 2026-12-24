/* ==========================================================================
   ENGLISH 8 MASTER - Thống kê học tập & Hệ thống chấm điểm thang 10
   ========================================================================== */

(function (global) {
  'use strict';

  function round1(num) {
    return Math.round(num * 10) / 10;
  }

  function getScoreRemark(score10) {
    if (score10 >= 9.0) {
      return {
        level: 'excellent',
        title: 'Xuất sắc!',
        message: 'Bạn đã nắm rất vững kiến thức Tiếng Anh lớp 8. Hãy duy trì phong độ này!'
      };
    }
    if (score10 >= 7.5) {
      return {
        level: 'good',
        title: 'Rất tốt!',
        message: 'Kết quả khá cao. Xem lại vài câu còn nhầm trong Sổ tay lỗi sai để đạt điểm tối đa.'
      };
    }
    if (score10 >= 5.0) {
      return {
        level: 'average',
        title: 'Đạt yêu cầu',
        message: 'Bạn đã nắm được phần cơ bản. Nên luyện tập thêm từng chuyên đề để tăng độ chính xác.'
      };
    }
    return {
      level: 'needs-work',
      title: 'Cần ôn tập thêm',
      message: 'Đừng lo! Hãy mở lại các câu sai và xem kỹ phần giải thích nhé.'
    };
  }

  function computeSummary() {
    const state = global.ENG8_STORAGE.getState();
    const allQuestions = global.ENG8_DATA.questions;
    const stats = state.questionStats || {};

    let uniquePracticed = 0;
    let totalAttempts = 0;
    let totalCorrect = 0;
    let totalWrong = 0;

    const sections = {
      pronunciation: { label: 'Phát âm', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      stress: { label: 'Nhấn âm', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      wordform: { label: 'Biến đổi từ', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      grammar: { label: 'Ngữ pháp', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      vocab: { label: 'Từ vựng', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      irregular: { label: 'Động từ bất quy tắc', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 },
      custom: { label: 'Tài liệu của bạn', total: 0, practiced: 0, attempts: 0, correct: 0, wrong: 0, accuracy: 0 }
    };

    // Mỗi từ có vài kiểu câu hỏi, gộp lại thành một mục
    const entries = allQuestions.map((q) => ({ section: q.section, ids: [q.id] }));
    global.ENG8_GRAMMAR.lessons.forEach((l) => l.questions.forEach((q) => entries.push({ section: 'grammar', ids: [q.id] })));
    global.ENG8_VOCAB.all.forEach((w) => entries.push({ section: 'vocab', ids: ['v', 'w', 'c'].map((k) => k + w.id.slice(1)) }));
    global.ENG8_GRAMMAR.irregular.forEach((v) => entries.push({ section: 'irregular', ids: [v.id, 'iw' + v.id.slice(2)] }));
    const builtIn = entries.length;
    global.ENG8_BANK.listSets().forEach((s) =>
      s.items.filter(global.ENG8_BANK.hasAnswer).forEach((it) => entries.push({ section: 'custom', ids: ['s-' + s.id + '-' + it.k] }))
    );

    entries.forEach((e) => {
      const sec = sections[e.section];
      sec.total += 1;
      const done = e.ids.map((id) => stats[id]).filter((st) => st && st.attempts > 0);
      if (!done.length) return;
      if (e.section !== 'custom') uniquePracticed += 1;
      sec.practiced += 1;
      done.forEach((st) => {
        totalAttempts += st.attempts;
        totalCorrect += st.correct;
        totalWrong += st.wrong;
        sec.attempts += st.attempts;
        sec.correct += st.correct;
        sec.wrong += st.wrong;
      });
    });

    Object.keys(sections).forEach((k) => {
      const s = sections[k];
      s.accuracy = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0;
      s.progressPercent = s.total > 0 ? Math.round((s.practiced / s.total) * 100) : 0;
    });

    const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
    const overallProgress = Math.round((uniquePracticed / builtIn) * 100);

    const history = state.history || [];
    let averageScore10 = 0;
    if (history.length > 0) {
      const sum = history.reduce((acc, h) => acc + (typeof h.score10 === 'number' ? h.score10 : 0), 0);
      averageScore10 = round1(sum / history.length);
    }

    return {
      totalQuestions: builtIn,
      uniquePracticed,
      overallProgress,
      totalAttempts,
      totalCorrect,
      totalWrong,
      overallAccuracy,
      averageScore10,
      mistakesCount: (state.mistakes || []).length,
      favoritesCount: (state.favorites || []).length,
      sections,
      history
    };
  }

  global.ENG8_STATS = {
    round1,
    getScoreRemark,
    computeSummary
  };
})(window);
