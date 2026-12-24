/* ==========================================================================
   ENGLISH 8 MASTER - Main UI Controller
   Điều hướng, trang chủ, làm bài, chấm điểm, cài đặt. Tiện ích và Tài liệu nằm ở tools.js, docs.js.
   ========================================================================== */

(function (global) {
  'use strict';

  const APP_VERSION = '2.0.0';
  const APP_URL = 'https://nnnamgimini5.github.io/Hoc-anh-van/';
  const STORE_URL = 'https://nnnamgimini5.github.io/dao-pro-apps/';

  const SECTION_LABELS = {
    pronunciation: 'Phát âm',
    stress: 'Nhấn âm',
    wordform: 'Biến đổi từ',
    grammar: 'Ngữ pháp',
    vocab: 'Từ vựng',
    irregular: 'Động từ',
    custom: 'Tài liệu'
  };
  const TABS = ['home', 'practice', 'tools', 'docs', 'statistics'];
  const TAB_OF = { mistakes: 'practice', favorites: 'practice', doc: 'docs', docedit: 'docs', unit: 'home' };

  let currentView = 'home';
  let viewParams = null;
  let viewStack = []; // các màn hình đã đi qua, để nút Quay lại về đúng chỗ
  let activeSession = null;
  let activeResult = null;
  let examTimerInterval = null;
  let reviewFilter = 'all'; // 'all' | 'correct' | 'wrong'

  // Đồng hồ học tập độc lập (Study Timer)
  const studyTimer = {
    totalSeconds: 15 * 60,
    remainingSeconds: 15 * 60,
    running: false,
    intervalId: null,
    lastTick: 0
  };

  const mainEl = document.getElementById('main-content');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const networkPill = document.getElementById('network-status-pill');
  const headerInstallBtn = document.getElementById('btn-install-header');
  const headerTimerBtn = document.getElementById('btn-header-timer');
  const headerTimerBadge = document.getElementById('header-timer-badge');
  const navMistakesBadge = document.getElementById('nav-mistakes-badge');

  /* ========================================================================
     TIỆN ÍCH CHUNG (HTML Escape, Format Time, Toast, Modal, TTS)
     ======================================================================== */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatOptionWord(question, opt) {
    if (question.section === 'custom') {
      // Trong tài liệu nhập vào, [oo] là phần được gạch chân
      return escapeHtml(opt.word).replace(/\[([^\]]+)\]/g, '<u class="phonetic-u">$1</u>');
    }
    if (question.section === 'pronunciation' && typeof opt.underlined === 'string') {
      return (
        escapeHtml(opt.before || '') +
        '<u class="phonetic-u">' +
        escapeHtml(opt.underlined) +
        '</u>' +
        escapeHtml(opt.after || '')
      );
    }
    return escapeHtml(opt.word);
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch (e) {
      return '';
    }
  }

  function showToast(msg, durationMs) {
    const item = document.createElement('div');
    item.className = 'toast-item';
    item.textContent = msg;
    toastRoot.replaceChildren(item); // chỉ hiện thông báo mới nhất, không chồng lên nhau
    setTimeout(() => {
      item.remove();
    }, durationMs || 2800);
  }
  global.ENG8_TOAST = showToast;
  // Chỉ tự tải lại khi đang ở màn hình không nhập liệu, không mở hộp thoại, không chạy đồng hồ
  global.ENG8_CAN_RELOAD = () =>
    ['home', 'practice', 'mistakes', 'favorites', 'tools', 'docs', 'statistics', 'settings'].includes(currentView) &&
    modalRoot.classList.contains('hidden') &&
    !studyTimer.running;

  function openModal(title, bodyHtml, onBind) {
    modalRoot.innerHTML =
      '<div class="modal-card">' +
      '  <div class="modal-header">' +
      '    <h3>' + escapeHtml(title) + '</h3>' +
      '    <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Đóng">✕</button>' +
      '  </div>' +
      '  <div class="modal-body">' + bodyHtml + '</div>' +
      '</div>';
    modalRoot.classList.remove('hidden');
    if (!hasBackGuard()) global.history.pushState({ eng8: true }, '');
    modalRoot.setAttribute('aria-hidden', 'false');

    const closeBtn = document.getElementById('modal-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modalRoot.onclick = (e) => {
      if (e.target === modalRoot) closeModal();
    };
    if (typeof onBind === 'function') onBind(modalRoot);
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.setAttribute('aria-hidden', 'true');
    modalRoot.innerHTML = '';
  }

  function speakText(text, rate, onEnd) {
    if (!('speechSynthesis' in global) || typeof global.SpeechSynthesisUtterance === 'undefined') {
      showToast('Thiết bị hoặc trình duyệt này không hỗ trợ phát âm.');
      return;
    }
    try {
      global.speechSynthesis.cancel();
      const utter = new global.SpeechSynthesisUtterance(text);
      utter.lang = 'en-GB';
      const settings = global.ENG8_STORAGE.getSettings();
      utter.rate = (settings.ttsRate || 1.0) * (rate || 1);
      if (onEnd) utter.onend = onEnd;

      const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
      const enVoice =
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en-gb')) ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
      if (enVoice) utter.voice = enVoice;

      utter.onerror = (ev) => {
        // Bấm nghe từ khác khi đang đọc dở thì trình duyệt báo 'interrupted'/'canceled', không phải lỗi
        if (ev && (ev.error === 'interrupted' || ev.error === 'canceled')) return;
        showToast('Không thể phát âm lúc này. Kiểm tra âm lượng hoặc giọng đọc tiếng Anh trên máy.');
      };
      global.speechSynthesis.speak(utter);
    } catch (e) {
      showToast('Trình duyệt không hỗ trợ phát âm trực tiếp.');
    }
  }

  function speakerIconSvg() {
    return (
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>' +
      '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>' +
      '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>' +
      '</svg>'
    );
  }

  /* ========================================================================
     ÁP DỤNG CÀI ĐẶT GIAO DIỆN & TRẠNG THÁI PWA
     ======================================================================== */
  function applySettingsToDom() {
    const s = global.ENG8_STORAGE.getSettings();
    document.documentElement.setAttribute('data-theme', s.theme);
    document.documentElement.setAttribute('data-font-size', s.fontSize);
    document.documentElement.setAttribute('data-animations', s.animations ? 'on' : 'off');
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) {
      metaTheme.setAttribute('content', s.theme === 'dark' ? '#0B1120' : '#2563EB');
    }
  }

  function updateGlobalBadges() {
    const state = global.ENG8_STORAGE.getState();
    const mCount = (state.mistakes || []).length;
    if (mCount > 0) {
      navMistakesBadge.textContent = mCount > 99 ? '99+' : String(mCount);
      navMistakesBadge.classList.remove('hidden');
    } else {
      navMistakesBadge.classList.add('hidden');
    }
  }

  function updateInstallUi(installState) {
    if (!installState.isOnline) {
      networkPill.textContent = 'Đang học ngoại tuyến';
      networkPill.classList.add('offline');
    } else if (installState.isStandalone) {
      networkPill.textContent = installState.swReady ? 'Sẵn sàng ngoại tuyến' : 'Đang trực tuyến';
      networkPill.classList.remove('offline');
    } else {
      networkPill.textContent = installState.swReady ? 'Sẵn sàng ngoại tuyến' : 'Đang trực tuyến';
      networkPill.classList.remove('offline');
    }

    if (installState.isStandalone) {
      headerInstallBtn.classList.add('hidden');
    } else {
      headerInstallBtn.classList.remove('hidden');
    }
  }

  async function handleInstallClick() {
    const res = await global.ENG8_INSTALL.triggerInstall();
    if (res.outcome === 'already-standalone') {
      showToast('Ứng dụng đã được mở ở chế độ cài đặt độc lập.');
    } else if (res.outcome === 'accepted') {
      showToast('Đang thêm ENGLISH 8 MASTER vào màn hình chính...');
    } else if (res.outcome === 'dismissed') {
      showToast('Bạn đã hủy cài đặt. Có thể cài lại bất cứ lúc nào.');
    } else {
      openModal(
        'Hướng dẫn cài đặt lên màn hình chính',
        '<p style="margin-top:0">Trình duyệt hiện tại chưa bật hộp thoại cài đặt tự động. Bạn có thể cài ứng dụng trực tiếp trong 3 bước:</p>' +
          '<ol style="padding-left:20px;line-height:1.7">' +
          '<li>Mở đường link ứng dụng bằng trình duyệt <strong>Google Chrome</strong> trên điện thoại Android.</li>' +
          '<li>Chạm vào biểu tượng <strong>ba chấm dọc (⋮)</strong> ở góc trên bên phải màn hình.</li>' +
          '<li>Chọn <strong>Cài đặt ứng dụng</strong> (hoặc <strong>Thêm vào màn hình chính</strong>) → xác nhận <strong>Cài đặt</strong>.</li>' +
          '</ol>' +
          '<p style="font-size:0.85rem;color:var(--text-muted)">Sau khi cài xong, biểu tượng <strong>ENG8</strong> sẽ xuất hiện trên màn hình chính và có thể mở học không cần mạng.</p>' +
          '<button type="button" class="btn btn-primary btn-block" id="btn-ok-install-guide">Đã hiểu</button>',
        (root) => {
          const ok = root.querySelector('#btn-ok-install-guide');
          if (ok) ok.addEventListener('click', closeModal);
        }
      );
    }
  }

  /* ========================================================================
     STUDY TIMER (ĐỒNG HỒ HỌC TẬP ĐỘC LẬP)
     ======================================================================== */
  function updateStudyTimerBadge() {
    headerTimerBtn.classList.toggle('hidden', !studyTimer.running && studyTimer.remainingSeconds >= studyTimer.totalSeconds);
    if (studyTimer.running || studyTimer.remainingSeconds < studyTimer.totalSeconds) {
      headerTimerBadge.textContent = formatSeconds(studyTimer.remainingSeconds);
      headerTimerBadge.classList.remove('hidden');
    } else {
      headerTimerBadge.classList.add('hidden');
    }
    const modalDisplay = document.getElementById('study-timer-display');
    if (modalDisplay) {
      modalDisplay.textContent = formatSeconds(studyTimer.remainingSeconds);
    }
  }

  function startStudyTimer() {
    if (studyTimer.running) return;
    if (studyTimer.remainingSeconds <= 0) {
      studyTimer.remainingSeconds = studyTimer.totalSeconds;
    }
    studyTimer.running = true;
    studyTimer.lastTick = Date.now();
    studyTimer.intervalId = setInterval(() => {
      // Tính theo giờ thật để không chạy chậm khi tắt màn hình điện thoại
      const elapsed = Math.floor((Date.now() - studyTimer.lastTick) / 1000);
      if (elapsed < 1) return;
      studyTimer.lastTick += elapsed * 1000;
      studyTimer.remainingSeconds = Math.max(0, studyTimer.remainingSeconds - elapsed);
      updateStudyTimerBadge();
      if (studyTimer.remainingSeconds <= 0) {
        pauseStudyTimer();
        const toggle = document.getElementById('btn-st-toggle');
        if (toggle) toggle.textContent = 'Bắt đầu / Tiếp tục';
        showToast('Hết giờ học tập! Hãy nghỉ ngơi một chút nhé.', 4000);
      }
    }, 1000);
    updateStudyTimerBadge();
  }

  function pauseStudyTimer() {
    studyTimer.running = false;
    if (studyTimer.intervalId) {
      clearInterval(studyTimer.intervalId);
      studyTimer.intervalId = null;
    }
    updateStudyTimerBadge();
  }

  function openStudyTimerModal() {
    const renderBody = () =>
      '<div style="text-align:center;margin:8px 0 16px">' +
      '  <div id="study-timer-display" style="font-size:2.6rem;font-weight:900;color:var(--primary);letter-spacing:0.04em">' +
      formatSeconds(studyTimer.remainingSeconds) +
      '  </div>' +
      '  <div style="font-size:0.82rem;color:var(--text-light)">Chọn nhanh thời gian (phút)</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-bottom:14px">' +
      [5, 10, 15, 25, 30]
        .map(
          (m) =>
            '<button type="button" class="btn btn-secondary btn-sm" data-timer-min="' + m + '">' + m + ' phút</button>'
        )
        .join('') +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
      '  <button type="button" class="btn btn-primary" id="btn-st-toggle">' +
      (studyTimer.running ? 'Tạm dừng' : 'Bắt đầu / Tiếp tục') +
      '  </button>' +
      '  <button type="button" class="btn btn-secondary" id="btn-st-reset">Đặt lại</button>' +
      '</div>';

    openModal('Đồng hồ học tập', renderBody(), (root) => {
      root.querySelectorAll('[data-timer-min]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const mins = parseInt(btn.getAttribute('data-timer-min'), 10);
          pauseStudyTimer();
          studyTimer.totalSeconds = mins * 60;
          studyTimer.remainingSeconds = mins * 60;
          updateStudyTimerBadge();
          const toggle = root.querySelector('#btn-st-toggle');
          if (toggle) toggle.textContent = 'Bắt đầu / Tiếp tục';
        });
      });

      const toggleBtn = root.querySelector('#btn-st-toggle');
      if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
          if (studyTimer.running) {
            pauseStudyTimer();
            toggleBtn.textContent = 'Tiếp tục';
          } else {
            startStudyTimer();
            toggleBtn.textContent = 'Tạm dừng';
          }
        });
      }

      const resetBtn = root.querySelector('#btn-st-reset');
      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          pauseStudyTimer();
          studyTimer.remainingSeconds = studyTimer.totalSeconds;
          updateStudyTimerBadge();
          if (toggleBtn) toggleBtn.textContent = 'Bắt đầu / Tiếp tục';
        });
      }
    });
  }

  /* ========================================================================
     ĐIỀU HƯỚNG VIEW & THANH NAV
     ======================================================================== */
  function stopExamTimer() {
    if (examTimerInterval) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
    }
  }

  function setNavActive(tab) {
    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === tab);
    });
  }

  function navigate(view, params) {
    if (view !== 'quiz') {
      stopExamTimer();
    }
    if (TABS.includes(view)) viewStack = [];
    else if (!['quiz', 'result'].includes(currentView) || view === 'review') viewStack.push({ view: currentView, params: viewParams });
    showView(view, params);
  }

  function goBack() {
    const prev = viewStack.pop();
    if (prev) showView(prev.view, prev.params);
    else navigate('home');
  }

  function showView(view, params) {
    if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    if (global.ENG8_TOOLS.leave) global.ENG8_TOOLS.leave();
    currentView = view;
    viewParams = params || null;
    syncBackGuard();
    if (TABS.includes(view)) setNavActive(view);
    else if (TAB_OF[view]) setNavActive(TAB_OF[view]);
    updateGlobalBadges();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* Nút Back của điện thoại: đóng hộp thoại, rồi về Trang chủ, thay vì thoát ứng dụng */
  function hasBackGuard() {
    return Boolean(global.history.state && global.history.state.eng8);
  }

  function syncBackGuard() {
    if (currentView !== 'home' && !hasBackGuard()) {
      global.history.pushState({ eng8: true }, '');
    }
  }

  function handleBackButton() {
    if (!modalRoot.classList.contains('hidden')) {
      closeModal();
      syncBackGuard();
      return;
    }
    if (currentView === 'home') return;
    if (currentView === 'quiz' && activeSession && !activeSession.submitted) {
      global.ENG8_STORAGE.saveActiveSession(activeSession);
      showToast('Đã lưu tiến độ! Bạn có thể tiếp tục bất kỳ lúc nào.');
      navigate('home');
      return;
    }
    goBack();
  }

  function renderCurrentView() {
    switch (currentView) {
      case 'home':
        renderHome();
        break;
      case 'practice':
        renderPracticeHub();
        break;
      case 'mistakes':
        renderMistakes();
        break;
      case 'statistics':
        renderStatistics();
        break;
      case 'settings':
        renderSettings();
        break;
      case 'quiz':
        renderQuiz();
        break;
      case 'result':
        renderResult();
        break;
      case 'review':
        renderReview();
        break;
      case 'favorites':
        renderFavorites();
        break;
      case 'wordfamily':
        renderWordFamily();
        break;
      default: {
        const view = global.ENG8_TOOLS.views[currentView];
        if (view) view(viewParams || {});
        else renderHome();
      }
    }
  }

  /* ========================================================================
     1. TRANG CHỦ (HOME)
     ======================================================================== */
  function renderHome() {
    const sum = global.ENG8_STATS.computeSummary();
    const savedSession = global.ENG8_STORAGE.getActiveSession();
    const installState = global.ENG8_INSTALL.getInstallState();

    let html = '';

    // Hero card
    html +=
      '<section class="hero-card">' +
      '  <div class="hero-top">' +
      '    <div>' +
      '      <h1 class="hero-title">ENGLISH 8 MASTER</h1>' +
      '      <p class="hero-sub">Luyện đề, từ vựng, ngữ pháp, nghe, nói Tiếng Anh lớp 8</p>' +
      '    </div>' +
      '  </div>' +
      '  <div class="hero-stats">' +
      '    <div class="hero-stat-box"><span class="hero-stat-val">' + sum.totalQuestions + '</span><span class="hero-stat-lbl">Câu &amp; từ</span></div>' +
      '    <div class="hero-stat-box"><span class="hero-stat-val">' + sum.uniquePracticed + '/' + sum.totalQuestions + '</span><span class="hero-stat-lbl">Đã luyện tập</span></div>' +
      '    <div class="hero-stat-box"><span class="hero-stat-val">' + sum.overallAccuracy + '%</span><span class="hero-stat-lbl">Tỷ lệ chính xác</span></div>' +
      '  </div>' +
      '  <div class="hero-progress-row"><span>Tiến độ hoàn thành</span><span>' + sum.overallProgress + '%</span></div>' +
      '  <div class="progress-track"><div class="progress-fill" style="width:' + sum.overallProgress + '%"></div></div>' +
      '</section>';

    // Continue Learning banner
    if (savedSession && !savedSession.submitted && savedSession.items && savedSession.items.length > 0) {
      const doneCount = savedSession.items.filter(
        (it) => it.userAnswer !== null && it.userAnswer !== undefined && String(it.userAnswer).trim() !== ''
      ).length;
      html +=
        '<div class="card continue-card">' +
        '  <div>' +
        '    <span class="pill pill-warning" style="margin-bottom:6px">Tiếp tục học</span>' +
        '    <div style="font-weight:800;font-size:0.95rem">' + escapeHtml(savedSession.title) + '</div>' +
        '    <div style="font-size:0.8rem;color:var(--text-light)">Đã trả lời ' + doneCount + '/' + savedSession.items.length + ' câu</div>' +
        '  </div>' +
        '  <button type="button" class="btn btn-primary btn-sm" id="btn-continue-session">Tiếp tục</button>' +
        '</div>';
    }

    // PWA Install Banner (ẩn nếu đã mở standalone)
    if (!installState.isStandalone) {
      html +=
        '<div class="install-banner">' +
        '  <div class="install-banner-text">' +
        '    <strong>Cài đặt ứng dụng ENG8 trên Android</strong>' +
        '    <span>Mở toàn màn hình từ màn hình chính &amp; học ngoại tuyến không cần mạng.</span>' +
        '  </div>' +
        '  <button type="button" class="btn btn-primary btn-sm" id="btn-home-install">Cài đặt</button>' +
        '</div>';
    }

    // Thẻ từ hôm nay
    const deck = global.ENG8_BANK.deckInfo('all');
    html +=
      '<div class="card continue-card today-card">' +
      '  <div>' +
      '    <div style="font-weight:800;font-size:0.95rem"><span aria-hidden="true">🃏</span> ' +
      (deck.due.length ? deck.due.length + ' thẻ từ cần ôn hôm nay' : 'Học 10 từ mới hôm nay') +
      '</div>' +
      '    <div style="font-size:0.8rem;color:var(--text-light)">Đã nhớ ' + deck.learned + '/' + deck.total + ' từ</div>' +
      '  </div>' +
      '  <button type="button" class="btn btn-primary btn-sm" id="btn-today-cards">' + (deck.due.length ? 'Ôn ngay' : 'Học ngay') + '</button>' +
      '</div>';

    // 12 chủ đề
    html +=
      '<div class="section-heading"><h2>12 chủ đề lớp 8</h2><span>Từ vựng &amp; ngữ pháp</span></div>' +
      '<div class="unit-grid">' +
      global.ENG8_VOCAB.units
        .map((u) => {
          const info = global.ENG8_BANK.deckInfo(u.id);
          return (
            '<button type="button" class="unit-tile" data-unit="' + u.id + '">' +
            '  <span class="unit-icon" aria-hidden="true">' + u.icon + '</span>' +
            '  <span class="unit-text"><small>Unit ' + u.no + '</small><strong>' + escapeHtml(u.vi) + '</strong></span>' +
            '  <span class="progress-track"><span class="progress-fill" style="width:' + Math.round((info.learned / info.total) * 100) + '%"></span></span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>';

    // 3 mục chính
    html +=
      '<div class="section-heading"><h2>3 chuyên đề theo đề gốc</h2><span>41 câu</span></div>' +
      '<div class="module-grid">' +
      renderHomeModuleCard('pronunciation', 'Aa', 'pron', 'Phát âm', 'Pronunciation • 10 câu', sum.sections.pronunciation) +
      renderHomeModuleCard('stress', 'ˈA', 'stress', 'Nhấn âm', 'Word Stress • 10 câu', sum.sections.stress) +
      renderHomeModuleCard('wordform', 'WF', 'wf', 'Biến đổi từ', 'Word Form • 21 câu', sum.sections.wordform) +
      '</div>';

    // Chia sẻ & kho ứng dụng
    html +=
      '<div class="app-links">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-share-app">📤 Chia sẻ app</button>' +
      '  <a class="btn btn-secondary btn-sm" href="' + STORE_URL + '" target="_blank" rel="noopener">🏠 Kho ứng dụng</a>' +
      '</div>';

    // Lịch sử làm bài gần đây
    html += '<div class="section-heading"><h2>Lịch sử làm bài gần đây</h2><span>' + sum.history.length + ' lượt</span></div>';
    if (sum.history.length === 0) {
      html += '<div class="card"><div class="empty-state" style="padding:16px">Chưa có bài làm nào được hoàn thành. Hãy chọn một chuyên đề ở trên để bắt đầu!</div></div>';
    } else {
      html += sum.history
        .slice(0, 4)
        .map((h, i) => renderHistoryCard(h, i))
        .join('');
    }

    mainEl.innerHTML = html;

    // Bind events
    const contBtn = document.getElementById('btn-continue-session');
    if (contBtn) {
      contBtn.addEventListener('click', () => {
        activeSession = global.ENG8_STORAGE.getActiveSession();
        if (activeSession) startQuizView();
      });
    }
    const homeInstallBtn = document.getElementById('btn-home-install');
    if (homeInstallBtn) homeInstallBtn.addEventListener('click', handleInstallClick);

    mainEl.querySelectorAll('[data-start-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sec = btn.getAttribute('data-start-section');
        const mode = btn.getAttribute('data-start-mode');
        startSectionQuiz(sec, mode);
      });
    });

    mainEl.querySelectorAll('[data-unit]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('unit', { id: btn.getAttribute('data-unit') }));
    });
    document.getElementById('btn-today-cards').addEventListener('click', () => navigate('cards', { deck: 'all', start: true }));

    document.getElementById('btn-share-app').addEventListener('click', shareApp);

    bindHistoryReviewButtons();
  }

  async function shareApp() {
    const text =
      'ENGLISH 8 MASTER – Ôn luyện Tiếng Anh lớp 8\n' + APP_URL + '\nKho ứng dụng Nguyên Đạo: ' + STORE_URL;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'ENGLISH 8 MASTER', text });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Đã chép link app. Dán vào Zalo hoặc Facebook để gửi.');
    } catch (err) {
      openModal(
        'Chia sẻ app',
        '<p style="margin-top:0">Chạm giữ đoạn dưới đây để chép:</p>' +
          '<textarea class="search-input" rows="4" readonly>' + escapeHtml(text) + '</textarea>'
      );
    }
  }

  function renderHomeModuleCard(sectionKey, iconText, iconClass, title, desc, secStats) {
    return (
      '<article class="module-card">' +
      '  <div class="module-head">' +
      '    <div class="module-icon ' + iconClass + '">' + iconText + '</div>' +
      '    <div>' +
      '      <h3 class="module-title">' + title + '</h3>' +
      '      <p class="module-desc">' + desc + '</p>' +
      '    </div>' +
      '  </div>' +
      '  <div style="font-size:0.78rem;color:var(--text-muted);display:flex;justify-content:space-between">' +
      '    <span>Tiến độ: ' + secStats.practiced + '/' + secStats.total + '</span>' +
      '    <span>Chính xác: ' + secStats.accuracy + '%</span>' +
      '  </div>' +
      '  <div class="progress-track"><div class="progress-fill" style="width:' + secStats.progressPercent + '%"></div></div>' +
      '  <div class="module-actions">' +
      '    <button type="button" class="btn btn-primary btn-sm" data-start-section="' + sectionKey + '" data-start-mode="practice">Luyện tập</button>' +
      '    <button type="button" class="btn btn-secondary btn-sm" data-start-section="' + sectionKey + '" data-start-mode="exam">Kiểm tra</button>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderHistoryCard(h, idx) {
    return (
      '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">' +
      '  <div>' +
      '    <div style="font-weight:800;font-size:0.92rem">' + escapeHtml(h.title) + '</div>' +
      '    <div style="font-size:0.78rem;color:var(--text-light)">' +
      (h.mode === 'exam' ? 'Kiểm tra' : 'Luyện tập') + ' • ' + h.correct + '/' + h.total + ' đúng (' + h.accuracy + '%) • ' + formatDate(h.completedAt) +
      '    </div>' +
      '  </div>' +
      '  <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">' +
      '    <span class="pill ' + (h.score10 >= 7.5 ? 'pill-success' : h.score10 >= 5 ? 'pill-warning' : 'pill-danger') + '">' + h.score10.toFixed(1) + '/10</span>' +
      '    <button type="button" class="btn btn-secondary btn-sm" data-review-history="' + idx + '">Xem lại</button>' +
      '  </div>' +
      '</div>'
    );
  }

  function bindHistoryReviewButtons() {
    const history = global.ENG8_STORAGE.getState().history || [];
    mainEl.querySelectorAll('[data-review-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-review-history'), 10);
        if (history[idx]) {
          activeResult = history[idx];
          reviewFilter = 'all';
          navigate('review');
        }
      });
    });
  }

  /* ========================================================================
     2. TAB PRACTICE – CHỌN CHẾ ĐỘ LUYỆN TẬP / KIỂM TRA / ĐỀ TỔNG HỢP
     ======================================================================== */
  function practiceTabs(active) {
    const state = global.ENG8_STORAGE.getState();
    const count = (list) => list.filter((id) => global.ENG8_DATA.getById(id)).length;
    return (
      '<div class="segmented review-filter" id="practice-tabs">' +
      [
        ['practice', 'Bài luyện'],
        ['mistakes', 'Lỗi sai (' + count(state.mistakes) + ')'],
        ['favorites', 'Yêu thích (' + count(state.favorites) + ')']
      ]
        .map((t) => '<button type="button" data-ptab="' + t[0] + '" class="' + (t[0] === active ? 'active' : '') + '">' + t[1] + '</button>')
        .join('') +
      '</div>'
    );
  }
  function bindPracticeTabs() {
    mainEl.querySelectorAll('[data-ptab]').forEach((b) => {
      b.addEventListener('click', () => {
        viewStack = [];
        showView(b.getAttribute('data-ptab'));
      });
    });
  }

  function renderPracticeHub() {
    const btn = (p, label, cls) => '<button type="button" class="btn ' + (cls || 'btn-secondary') + '" data-p="' + p + '">' + label + '</button>';
    mainEl.innerHTML =
      practiceTabs('practice') +
      '<div class="card">' +
      '  <h3 class="card-title"><span aria-hidden="true">🧩</span> Đề theo ý bạn</h3>' +
      '  <p class="card-note">Chọn phần muốn ôn, chủ đề và số câu. Làm ngay trên máy hoặc in ra giấy.</p>' +
      '  <div class="btn-row"><button type="button" class="btn btn-primary" id="btn-open-maker">Tạo đề</button>' +
      '  <button type="button" class="btn btn-secondary" id="btn-quick-mix">Trộn nhanh 20 câu</button></div>' +
      '</div>' +
      '<div class="card">' +
      '  <h3 class="card-title"><span aria-hidden="true">📘</span> Ngữ pháp &amp; từ vựng</h3>' +
      '  <p class="card-note">12 bài ngữ pháp có giảng và bài tập, 192 từ, 93 động từ bất quy tắc.</p>' +
      '  <div class="btn-row">' +
      '    <button type="button" class="btn btn-secondary" id="btn-hub-grammar">Ngữ pháp</button>' +
      '    <button type="button" class="btn btn-secondary" id="btn-hub-vocab">Luyện từ vựng</button>' +
      '    <button type="button" class="btn btn-secondary" id="btn-hub-verbs">Động từ</button>' +
      '  </div>' +
      '</div>' +
      '<div class="card">' +
      '  <h3 class="card-title"><span aria-hidden="true">✏️</span> Luyện 41 câu đề gốc</h3>' +
      '  <p class="card-note">Xem đáp án và giải thích ngay sau từng câu.</p>' +
      '  <div class="btn-grid">' +
      btn('pronunciation|practice', 'Phát âm (10)') + btn('stress|practice', 'Nhấn âm (10)') + btn('wordform|practice', 'Biến đổi từ (21)') + btn('all|practice', 'Cả 41 câu', 'btn-primary') +
      '  </div>' +
      '</div>' +
      '<div class="card">' +
      '  <h3 class="card-title"><span aria-hidden="true">⏱️</span> Kiểm tra 41 câu đề gốc</h3>' +
      '  <p class="card-note">Có đồng hồ, chấm thang 10, chỉ hiện đáp án sau khi nộp bài.</p>' +
      '  <div class="btn-grid">' +
      btn('pronunciation|exam', 'Thi Phát âm (10)') + btn('stress|exam', 'Thi Nhấn âm (10)') + btn('wordform|exam', 'Thi Biến đổi từ (21)') + btn('all|exam', 'Thi đủ 41 câu', 'btn-primary') +
      '  </div>' +
      '</div>';

    bindPracticeTabs();
    mainEl.querySelectorAll('[data-p]').forEach((b) => {
      b.addEventListener('click', () => {
        const parts = b.getAttribute('data-p').split('|');
        startSectionQuiz(parts[0], parts[1]);
      });
    });
    const on = (id, fn) => document.getElementById(id).addEventListener('click', fn);
    on('btn-open-maker', () => navigate('maker'));
    on('btn-quick-mix', () =>
      startIds(global.ENG8_BANK.mixIds(['pronunciation', 'stress', 'wordform', 'grammar', 'vocab', 'irregular'], 'all', 20), 'Đề trộn nhanh 20 câu', 'practice')
    );
    on('btn-hub-grammar', () => navigate('grammar'));
    on('btn-hub-vocab', () => startIds(global.ENG8_BANK.mixIds(['vocab'], 'all', 20), 'Từ vựng lớp 8: 20 câu', 'practice'));
    on('btn-hub-verbs', () => navigate('verbs'));
  }

  // Làm bài từ một danh sách câu bất kỳ
  function startIds(ids, title, mode, minutes) {
    if (!ids.length) {
      showToast('Chưa có câu nào để làm. Hãy chọn thêm phần khác.');
      return;
    }
    const settings = global.ENG8_STORAGE.getSettings();
    activeSession = global.ENG8_QUIZ.createSession({
      mode,
      source: 'ids',
      ids,
      title,
      timerEnabled: mode === 'exam' && (minutes === undefined ? settings.examTimerEnabled : minutes > 0),
      timerMinutes: minutes || Math.max(5, Math.ceil(ids.length * 0.6))
    });
    startQuizView();
  }

  function startSectionQuiz(section, mode) {
    const settings = global.ENG8_STORAGE.getSettings();
    const titleMap = {
      pronunciation: 'Phát âm',
      stress: 'Nhấn âm',
      wordform: 'Biến đổi từ',
      all: 'Toàn bộ 41 câu ENGLISH 8'
    };
    const title = (mode === 'exam' ? 'Kiểm tra: ' : 'Luyện tập: ') + (titleMap[section] || 'Tổng hợp');
    activeSession = global.ENG8_QUIZ.createSession({
      mode,
      source: section,
      title,
      timerEnabled: mode === 'exam' ? settings.examTimerEnabled : false,
      timerMinutes: section === 'all' ? 25 : 15
    });
    startQuizView();
  }

  /* ========================================================================
     3. MÀN HÌNH LÀM BÀI (QUIZ VIEW: PRACTICE & EXAM)
     ======================================================================== */
  function startQuizView() {
    if (!activeSession || !activeSession.items || activeSession.items.length === 0) {
      showToast('Không có câu hỏi nào để bắt đầu.');
      navigate('home');
      return;
    }
    stopExamTimer();
    if (activeSession.mode === 'exam' && activeSession.timerEnabled && !activeSession.submitted) {
      let lastTick = Date.now();
      examTimerInterval = setInterval(() => {
        if (!activeSession || activeSession.submitted) {
          stopExamTimer();
          return;
        }
        // Tính theo giờ thật để đồng hồ không đứng khi tắt màn hình điện thoại
        const elapsed = Math.floor((Date.now() - lastTick) / 1000);
        if (elapsed < 1) return;
        lastTick += elapsed * 1000;
        activeSession.remainingSeconds = Math.max(0, activeSession.remainingSeconds - elapsed);
        global.ENG8_STORAGE.saveActiveSession(activeSession);
        const tEl = document.getElementById('exam-countdown-text');
        if (tEl) tEl.textContent = formatSeconds(activeSession.remainingSeconds);
        if (activeSession.remainingSeconds <= 0) {
          stopExamTimer();
          showToast('Hết giờ làm bài! Hệ thống tự động nộp và chấm điểm.');
          finishQuizSession();
        }
      }, 1000);
    }
    navigate('quiz');
  }

  function renderQuiz() {
    if (!activeSession) {
      navigate('home');
      return;
    }
    // Câu thuộc bộ tài liệu đã xóa thì bỏ qua
    activeSession.items = activeSession.items.filter((it) => global.ENG8_DATA.getById(it.questionId));
    if (!activeSession.items.length) {
      global.ENG8_STORAGE.clearActiveSession();
      activeSession = null;
      showToast('Các câu trong bài này không còn nữa.');
      navigate('home');
      return;
    }
    const idx = Math.min(activeSession.currentIndex, activeSession.items.length - 1);
    activeSession.currentIndex = idx;
    const item = activeSession.items[idx];
    const q = global.ENG8_DATA.getById(item.questionId);
    const total = activeSession.items.length;
    const isPractice = activeSession.mode === 'practice';
    const isFav = global.ENG8_STORAGE.isFavorite(q.id);
    const pct = Math.round(((idx + 1) / total) * 100);

    let html = '';

    // Top bar: exit, navigator, timer
    html +=
      '<div class="quiz-topbar">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-quiz-back">← Lưu &amp; Thoát</button>' +
      '  <div class="quiz-meta-row">' +
      (activeSession.mode === 'exam' && activeSession.timerEnabled
        ? '<span class="pill pill-warning">⏱ <span id="exam-countdown-text">' + formatSeconds(activeSession.remainingSeconds) + '</span></span>'
        : '') +
      '    <button type="button" class="btn btn-secondary btn-sm" id="btn-open-navigator">Câu ' + (idx + 1) + '/' + total + ' ▾</button>' +
      '  </div>' +
      '</div>';

    // Progress bar
    html +=
      '<div style="margin-bottom:14px">' +
      '  <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--text-light);margin-bottom:5px">' +
      '    <span>' + escapeHtml(activeSession.title) + '</span>' +
      '    <span>' + pct + '%</span>' +
      '  </div>' +
      '  <div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
      '</div>';

    // Question card
    html +=
      '<section class="question-card">' +
      '  <div class="q-header">' +
      '    <span class="pill pill-primary">' + questionTag(q) + '</span>' +
      '    <div style="display:flex;gap:6px">' +
      '      <button type="button" class="icon-btn" id="btn-toggle-flag" title="Đánh dấu xem lại" aria-label="Đánh dấu xem lại" style="' +
      (item.flagged ? 'background:var(--warning-soft);color:var(--warning)' : '') +
      '">⚑</button>' +
      '      <button type="button" class="icon-btn" id="btn-toggle-fav" title="Yêu thích" aria-label="Yêu thích" style="' +
      (isFav ? 'background:var(--warning-soft);color:var(--warning)' : '') +
      '">' + (isFav ? '★' : '☆') + '</button>' +
      '    </div>' +
      '  </div>' +
      '  <p class="q-instruction">' + escapeHtml(q.instruction) + '</p>';

    if (q.options) {
      const dispOpts = global.ENG8_QUIZ.getDisplayedOptions(q, item);
      html += questionStem(q);
      html += '<div class="options-list">';
      dispOpts.forEach((opt) => {
        let cls = 'option-btn';
        const isSelected = item.userAnswer === opt.key;
        if (isPractice && item.checked) {
          if (opt.key === q.answer) cls += ' correct';
          else if (isSelected && opt.key !== q.answer) cls += ' wrong';
        } else if (isSelected) {
          cls += ' selected';
        }
        html +=
          '<div class="option-row">' +
          '  <button type="button" class="' + cls + '" data-opt-key="' + opt.key + '" ' +
          (isPractice && item.checked ? 'disabled' : '') +
          '>' +
          '    <span class="option-letter">' + opt.displayKey + '</span>' +
          '    <span class="option-word">' + formatOptionWord(q, opt) + '</span>' +
          '  </button>' +
          (canSpeakOptions(q)
            ? '  <button type="button" class="tts-btn" data-speak="' + escapeHtml(plainWord(opt.word)) + '" aria-label="Nghe phát âm ' + escapeHtml(plainWord(opt.word)) + '">' +
              speakerIconSvg() +
              '  </button>'
            : '') +
          '</div>';
      });
      html += '</div>';
    } else {
      const val = item.userAnswer || '';
      let inputCls = 'wf-input';
      if (isPractice && item.checked) {
        inputCls += item.isCorrect ? ' correct' : ' wrong';
      }
      html +=
        questionStem(q) +
        '<div class="wf-input-wrap">' +
        '  <input type="text" id="wf-answer-input" class="' + inputCls + '" value="' + escapeHtml(val) + '" placeholder="' + (q.rootWord ? 'Nhập dạng đúng của từ trong ngoặc...' : 'Nhập câu trả lời...') + '" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" ' +
        (isPractice && item.checked ? 'disabled' : '') +
        ' />' +
        (isPractice && !item.checked
          ? '<button type="button" class="btn btn-primary btn-block" id="btn-check-wf">Kiểm tra đáp án</button>'
          : '') +
        '</div>';
    }

    // Feedback box (CHỈ hiển thị trong Practice Mode sau khi đã trả lời)
    if (isPractice && item.checked) {
      html += renderPracticeFeedback(q, item);
    }

    html += '</section>';

    // Navigation Footer
    html +=
      '<div class="quiz-footer-nav">' +
      '  <button type="button" class="btn btn-secondary" id="btn-prev-q" ' + (idx === 0 ? 'disabled' : '') + '>← Câu trước</button>';

    if (idx < total - 1) {
      html += '  <button type="button" class="btn btn-primary" id="btn-next-q">Câu tiếp →</button>';
    } else {
      html += '  <button type="button" class="btn btn-success" id="btn-finish-quiz">' +
        (isPractice ? 'Hoàn thành &amp; Xem điểm' : 'Nộp bài &amp; Chấm điểm') +
        '</button>';
    }
    html += '</div>';

    if (activeSession.mode === 'exam' && idx < total - 1) {
      html +=
        '<button type="button" class="btn btn-success btn-block" id="btn-submit-exam-early" style="margin-top:10px">Nộp bài kiểm tra</button>';
    }

    mainEl.innerHTML = html;

    // Bindings
    document.getElementById('btn-quiz-back').addEventListener('click', () => {
      global.ENG8_STORAGE.saveActiveSession(activeSession);
      showToast('Đã lưu tiến độ! Bạn có thể tiếp tục bất kỳ lúc nào.');
      navigate('home');
    });

    document.getElementById('btn-open-navigator').addEventListener('click', openQuestionNavigatorModal);

    document.getElementById('btn-toggle-flag').addEventListener('click', () => {
      const flagged = global.ENG8_QUIZ.toggleFlag(activeSession, idx);
      showToast(flagged ? 'Đã đánh dấu câu cần xem lại.' : 'Đã bỏ đánh dấu xem lại.');
      renderQuiz();
    });

    document.getElementById('btn-toggle-fav').addEventListener('click', () => {
      const fav = global.ENG8_STORAGE.toggleFavorite(q.id);
      showToast(fav ? 'Đã lưu vào Câu hỏi yêu thích.' : 'Đã bỏ khỏi Câu hỏi yêu thích.');
      renderQuiz();
    });

    mainEl.querySelectorAll('[data-speak]').forEach((btn) => {
      btn.addEventListener('click', () => speakText(btn.getAttribute('data-speak')));
    });

    // MCQ option click
    mainEl.querySelectorAll('[data-opt-key]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-opt-key');
        if (isPractice) {
          global.ENG8_QUIZ.answerPracticeItem(activeSession, idx, key);
          updateGlobalBadges();
          renderQuiz();
        } else {
          global.ENG8_QUIZ.setExamAnswer(activeSession, idx, key);
          renderQuiz();
        }
      });
    });

    // Word Form input
    const wfInput = document.getElementById('wf-answer-input');
    if (wfInput) {
      if (!isPractice) {
        wfInput.addEventListener('input', () => {
          global.ENG8_QUIZ.setExamAnswer(activeSession, idx, wfInput.value);
        });
      }
      wfInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (isPractice && !item.checked) {
            handleCheckWordForm(idx);
          } else if (!isPractice && idx < total - 1) {
            activeSession.currentIndex += 1;
            global.ENG8_STORAGE.saveActiveSession(activeSession);
            renderQuiz();
          }
        }
      });
    }

    const checkWfBtn = document.getElementById('btn-check-wf');
    if (checkWfBtn) {
      checkWfBtn.addEventListener('click', () => handleCheckWordForm(idx));
    }

    const retryBtn = document.getElementById('btn-retry-question');
    if (retryBtn) {
      retryBtn.addEventListener('click', () => {
        global.ENG8_QUIZ.retryPracticeItem(activeSession, idx);
        renderQuiz();
      });
    }

    const prevBtn = document.getElementById('btn-prev-q');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (activeSession.currentIndex > 0) {
          activeSession.currentIndex -= 1;
          global.ENG8_STORAGE.saveActiveSession(activeSession);
          renderQuiz();
        }
      });
    }

    const nextBtn = document.getElementById('btn-next-q');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (activeSession.currentIndex < total - 1) {
          activeSession.currentIndex += 1;
          global.ENG8_STORAGE.saveActiveSession(activeSession);
          renderQuiz();
        }
      });
    }

    const finishBtn = document.getElementById('btn-finish-quiz');
    if (finishBtn) finishBtn.addEventListener('click', confirmSubmitQuiz);
    const earlyBtn = document.getElementById('btn-submit-exam-early');
    if (earlyBtn) earlyBtn.addEventListener('click', confirmSubmitQuiz);
  }

  function handleCheckWordForm(idx) {
    const wfInput = document.getElementById('wf-answer-input');
    const raw = wfInput ? wfInput.value : '';
    if (!raw.trim()) {
      showToast('Vui lòng nhập đáp án trước khi kiểm tra.');
      if (wfInput) wfInput.focus();
      return;
    }
    global.ENG8_QUIZ.answerPracticeItem(activeSession, idx, raw);
    updateGlobalBadges();
    renderQuiz();
  }

  const questionTag = (q) => escapeHtml(SECTION_LABELS[q.section] + ' • ' + (q.tag || 'Câu ' + q.number));
  const plainWord = (w) => String(w).replace(/[[\]]/g, '');
  const canSpeakOptions = (q) => q.section === 'pronunciation' || q.section === 'stress' || Boolean(q.speakOptions);

  // Phần đề bài: câu, từ gốc, gợi ý, nút nghe
  function questionStem(q) {
    if (!q.sentence) return '';
    return (
      '<div class="q-stem"><p class="q-sentence">' +
      escapeHtml(q.sentence).replace(/\[([^\]]+)\]/g, '<u class="phonetic-u">$1</u>') +
      (q.rootWord ? ' <span class="q-root-badge">(' + escapeHtml(q.rootWord) + ')</span>' : '') +
      (q.note ? '<small class="q-note">' + escapeHtml(q.note) + '</small>' : '') +
      '</p>' +
      (q.say ? '<button type="button" class="tts-btn" data-speak="' + escapeHtml(q.say) + '" aria-label="Nghe ' + escapeHtml(q.say) + '">' + speakerIconSvg() + '</button>' : '') +
      '</div>'
    );
  }

  // Phần giải thích thêm cho từ vựng, động từ, tài liệu nhập vào
  function extraNotes(q) {
    const w = q.word;
    if (!w) return '';
    return (
      '<div style="font-size:0.88rem;margin-bottom:4px"><strong>' + escapeHtml(w.word) + '</strong> <span class="ipa-code">' + escapeHtml(w.ipa) + '</span> ' +
      '<button type="button" class="btn btn-secondary btn-sm btn-listen" data-speak="' + escapeHtml(w.word) + '">🔊 Nghe</button><br>' +
      (w.posVi ? escapeHtml(w.posVi) + ': ' : '') + '<em>' + escapeHtml(w.meaning) + '</em></div>' +
      (w.ex ? '<div style="font-size:0.84rem;margin-bottom:6px">' + escapeHtml(w.ex) + (w.exVi ? '<br><span style="color:var(--text-muted)">' + escapeHtml(w.exVi) + '</span>' : '') + '</div>' : '')
    );
  }

  function renderPracticeFeedback(q, item) {
    const isCorrect = item.isCorrect;
    let html =
      '<div class="feedback-box ' + (isCorrect ? 'correct' : 'wrong') + '">' +
      '  <div class="feedback-title">' +
      (isCorrect ? '✓ Chính xác!' : '✕ Chưa chính xác!') +
      '  </div>';

    if (q.options) {
      const dispOpts = global.ENG8_QUIZ.getDisplayedOptions(q, item);
      const correctOpt = dispOpts.find((o) => o.key === q.answer) || q.options.find((o) => o.key === q.answer);
      html +=
        '<div style="font-size:0.88rem;margin-bottom:6px">Đáp án đúng: <strong>' +
        (correctOpt ? correctOpt.displayKey + '. ' + formatOptionWord(q, correctOpt) : q.answer) +
        '</strong></div>' + extraNotes(q);
      if (q.options[0].ipa) html += '<div class="feedback-ipa-list">' +
        dispOpts
          .map(
            (o) =>
              '<div class="ipa-chip">' +
              '  <span><strong>' + o.displayKey + '.</strong> ' + formatOptionWord(q, o) +
              (o.stress ? ' <small>(âm ' + o.stress + ')</small>' : '') +
              '</span>' +
              '  <span class="ipa-code">' + escapeHtml(o.ipa) + '</span>' +
              '</div>'
          )
          .join('') +
        '</div>';
    } else {
      html +=
        '<div style="font-size:0.9rem;margin-bottom:6px">Đáp án chính xác: <strong>' +
        escapeHtml(q.answer) +
        '</strong> <span class="ipa-code">' + escapeHtml(q.ipa || '') + '</span> ' +
        '<button type="button" class="btn btn-secondary btn-sm btn-listen" data-speak="' + escapeHtml(q.answer.replace('/', ', ')) + '">🔊 Nghe</button>' +
        '</div>' +
        (q.pos ? '<div style="font-size:0.84rem;margin-bottom:4px"><strong>Từ loại:</strong> ' + escapeHtml(q.pos) + ' — <em>' + escapeHtml(q.meaning) + '</em></div>' : '') +
        (q.translation ? '<div style="font-size:0.84rem;margin-bottom:6px"><strong>Dịch câu:</strong> ' + escapeHtml(q.translation) + '</div>' : '');
    }

    html +=
      '<div style="font-size:0.86rem;line-height:1.55">' + escapeHtml(q.explanation) + '</div>' +
      '<div style="margin-top:10px">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-retry-question">↺ Làm lại câu này</button>' +
      '</div>' +
      '</div>';

    return html;
  }

  function openQuestionNavigatorModal() {
    if (!activeSession) return;
    const gridHtml =
      '<div style="display:flex;gap:10px;flex-wrap:wrap;font-size:0.78rem;color:var(--text-muted);margin-bottom:8px">' +
      '  <span><strong style="color:var(--primary)">■</strong> Đã làm</span>' +
      '  <span><strong style="color:var(--border)">■</strong> Chưa làm</span>' +
      '  <span><strong style="color:var(--warning)">●</strong> Đánh dấu xem lại</span>' +
      '</div>' +
      '<div class="nav-grid">' +
      activeSession.items
        .map((it, i) => {
          const answered = it.userAnswer !== null && it.userAnswer !== undefined && String(it.userAnswer).trim() !== '';
          const cls =
            'nav-num-btn' +
            (answered ? ' answered' : '') +
            (i === activeSession.currentIndex ? ' current' : '') +
            (it.flagged ? ' flagged' : '');
          return '<button type="button" class="' + cls + '" data-jump-idx="' + i + '">' + (i + 1) + '</button>';
        })
        .join('') +
      '</div>';

    openModal('Điều hướng câu hỏi', gridHtml, (root) => {
      root.querySelectorAll('[data-jump-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          activeSession.currentIndex = parseInt(b.getAttribute('data-jump-idx'), 10);
          global.ENG8_STORAGE.saveActiveSession(activeSession);
          closeModal();
          renderQuiz();
        });
      });
    });
  }

  function confirmSubmitQuiz() {
    if (!activeSession) return;
    const unanswered = activeSession.items.filter(
      (it) => it.userAnswer === null || it.userAnswer === undefined || String(it.userAnswer).trim() === ''
    ).length;

    if (unanswered > 0) {
      openModal(
        'Cảnh báo còn câu chưa trả lời',
        '<p style="margin-top:0">Bạn còn <strong>' + unanswered + ' câu chưa trả lời</strong>. Bạn có chắc chắn muốn nộp bài ngay không?</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '  <button type="button" class="btn btn-secondary" id="btn-cancel-submit">Quay lại làm tiếp</button>' +
          '  <button type="button" class="btn btn-primary" id="btn-confirm-submit">Nộp bài ngay</button>' +
          '</div>',
        (root) => {
          root.querySelector('#btn-cancel-submit').addEventListener('click', closeModal);
          root.querySelector('#btn-confirm-submit').addEventListener('click', () => {
            closeModal();
            finishQuizSession();
          });
        }
      );
    } else {
      finishQuizSession();
    }
  }

  function finishQuizSession() {
    stopExamTimer();
    closeModal();
    reviewFilter = 'all';
    activeResult = global.ENG8_QUIZ.submitSession(activeSession);
    updateGlobalBadges();
    navigate('result');
  }

  /* ========================================================================
     4. KẾT QUẢ & XEM LẠI ĐÁP ÁN (SCORE SYSTEM & ANSWER REVIEW)
     ======================================================================== */
  function renderResult() {
    if (!activeResult) {
      navigate('home');
      return;
    }
    const r = activeResult;
    const html =
      '<section class="card" style="text-align:center;padding:24px 18px">' +
      '  <div class="score-circle">' +
      '    <strong>' + r.score10.toFixed(1) + '</strong>' +
      '    <span>THANG 10</span>' +
      '  </div>' +
      '  <h2 style="margin:0 0 6px;font-size:1.25rem">' + escapeHtml(r.remark.title) + '</h2>' +
      '  <p style="margin:0 0 16px;font-size:0.9rem;color:var(--text-muted)">' + escapeHtml(r.remark.message) + '</p>' +
      '  <div class="hero-stats" style="margin-bottom:18px">' +
      '    <div class="card" style="margin:0;padding:10px;background:var(--success-soft)"><strong style="color:var(--success);font-size:1.15rem;display:block">' + r.correct + '</strong><span style="font-size:0.75rem">Câu đúng</span></div>' +
      '    <div class="card" style="margin:0;padding:10px;background:var(--danger-soft)"><strong style="color:var(--danger);font-size:1.15rem;display:block">' + r.wrong + '</strong><span style="font-size:0.75rem">Câu sai / bỏ trống</span></div>' +
      '    <div class="card" style="margin:0;padding:10px;background:var(--primary-soft)"><strong style="color:var(--primary);font-size:1.15rem;display:block">' + r.accuracy + '%</strong><span style="font-size:0.75rem">Chính xác</span></div>' +
      '  </div>' +
      '  <div style="display:grid;grid-template-columns:1fr;gap:10px">' +
      '    <button type="button" class="btn btn-primary btn-block" id="btn-go-review">Xem lại chi tiết đáp án (' + r.total + ' câu)</button>' +
      '    <button type="button" class="btn btn-secondary btn-block" id="btn-retry-same">Làm lại bài này</button>' +
      '    <button type="button" class="btn btn-secondary btn-block" id="btn-result-home">Về Trang chủ</button>' +
      '  </div>' +
      '</section>';

    mainEl.innerHTML = html;

    document.getElementById('btn-go-review').addEventListener('click', () => navigate('review'));
    document.getElementById('btn-result-home').addEventListener('click', () => navigate('home'));
    document.getElementById('btn-retry-same').addEventListener('click', () => {
      activeSession = global.ENG8_QUIZ.createSession({
        mode: r.mode,
        source: r.source,
        title: r.title,
        ids: r.ids,
        count: r.total,
        timerEnabled: Boolean(r.timerMinutes),
        timerMinutes: r.timerMinutes
      });
      startQuizView();
    });
  }

  function renderReview() {
    if (!activeResult || !activeResult.reviewItems) {
      navigate('home');
      return;
    }
    const r = activeResult;
    let html =
      '<div class="quiz-topbar">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-review-back">← Quay lại</button>' +
      '  <span class="pill pill-primary">' + r.score10.toFixed(1) + '/10 (' + r.correct + '/' + r.total + ')</span>' +
      '</div>' +
      '<div class="section-heading" style="margin-top:0"><h2>Xem lại đáp án</h2><span>' + escapeHtml(r.title) + '</span></div>' +
      '<div class="segmented review-filter">' +
      [
        ['all', 'Tất cả', r.total],
        ['correct', 'Câu đúng', r.correct],
        ['wrong', 'Câu sai', r.wrong]
      ]
        .map(
          (f) =>
            '<button type="button" data-review-filter="' + f[0] + '" class="' + (reviewFilter === f[0] ? 'active' : '') + '">' + f[1] + ' (' + f[2] + ')</button>'
        )
        .join('') +
      '</div>';

    const shown = r.reviewItems.filter(
      (ri) => reviewFilter === 'all' || (reviewFilter === 'correct' ? ri.isCorrect : !ri.isCorrect)
    );
    if (shown.length === 0) {
      html += '<div class="card"><div class="empty-state" style="padding:16px">Không có câu nào trong mục này.</div></div>';
    }
    shown.forEach((ri) => {
      const q = global.ENG8_DATA.getById(ri.questionId);
      if (!q) return;
      html += renderReviewQuestionCard(q, ri);
    });

    mainEl.innerHTML = html;
    document.getElementById('btn-review-back').addEventListener('click', goBack);
    mainEl.querySelectorAll('[data-review-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        reviewFilter = b.getAttribute('data-review-filter');
        renderReview();
      });
    });
    mainEl.querySelectorAll('[data-speak]').forEach((b) => {
      b.addEventListener('click', () => speakText(b.getAttribute('data-speak')));
    });
  }

  function renderReviewQuestionCard(q, ri) {
    let body = '';
    if (q.options) {
      const dispOpts = global.ENG8_QUIZ.getDisplayedOptions(q, { optionOrder: ri.optionOrder });
      const userOpt = dispOpts.find((o) => o.key === ri.userAnswer);
      const corrOpt = dispOpts.find((o) => o.key === q.answer);
      body += questionStem(Object.assign({}, q, { say: '' }));
      if (q.options[0].ipa) body +=
        '<div class="feedback-ipa-list">' +
        dispOpts
          .map(
            (o) =>
              '<div class="ipa-chip" style="' +
              (o.key === q.answer ? 'border-color:var(--success);background:var(--success-soft)' : '') +
              '">' +
              '  <span><strong>' + o.displayKey + '.</strong> ' + formatOptionWord(q, o) +
              (o.stress ? ' <small>(âm ' + o.stress + ')</small>' : '') +
              '</span>' +
              '  <span class="ipa-code">' + escapeHtml(o.ipa) + '</span>' +
              '</div>'
          )
          .join('') +
        '</div>';
      body +=
        '<div style="font-size:0.84rem;margin:6px 0">Bạn chọn: <strong>' +
        (userOpt ? userOpt.displayKey + '. ' + formatOptionWord(q, userOpt) : 'Chưa trả lời') +
        '</strong> • Đáp án đúng: <strong style="color:var(--success)">' +
        (corrOpt ? corrOpt.displayKey + '. ' + formatOptionWord(q, corrOpt) : q.answer) +
        '</strong></div>';
    } else {
      body +=
        questionStem(Object.assign({}, q, { say: '' })) +
        '<div style="font-size:0.84rem;margin:6px 0">Bạn nhập: <strong>' +
        (ri.userAnswer ? escapeHtml(ri.userAnswer) : 'Chưa trả lời') +
        '</strong> • Đáp án đúng: <strong style="color:var(--success)">' +
        escapeHtml(q.answer) +
        '</strong> <span class="ipa-code">' + escapeHtml(q.ipa || '') + '</span></div>';
    }

    return (
      '<article class="card" style="border-left:4px solid ' + (ri.isCorrect ? 'var(--success)' : 'var(--danger)') + '">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
      '    <span class="pill">' + questionTag(q) + '</span>' +
      '    <span class="pill ' + (ri.isCorrect ? 'pill-success' : 'pill-danger') + '">' + (ri.isCorrect ? 'Đúng' : ri.unanswered ? 'Bỏ trống' : 'Sai') + '</span>' +
      '  </div>' +
      body +
      '  <div style="font-size:0.83rem;color:var(--text-muted);margin-top:6px">' + escapeHtml(q.explanation) + '</div>' +
      '</article>'
    );
  }

  /* ========================================================================
     5. SỔ TAY LỖI SAI (MISTAKE NOTEBOOK) & CÂU HỎI YÊU THÍCH (FAVORITES)
     ======================================================================== */
  function renderMistakes() {
    const ids = global.ENG8_STORAGE.getState().mistakes || [];
    const list = ids.map((id) => global.ENG8_DATA.getById(id)).filter(Boolean);

    let html = practiceTabs('mistakes');

    if (list.length === 0) {
      html +=
        '<div class="card"><div class="empty-state">' +
        '<strong>Chưa có câu lỗi sai nào!</strong>' +
        'Các câu bạn trả lời sai trong lúc luyện tập hoặc kiểm tra sẽ tự động được lưu vào đây để ôn lại.' +
        '</div></div>';
      mainEl.innerHTML = html;
      bindPracticeTabs();
      return;
    }

    html +=
      '<div style="display:grid;grid-template-columns:1fr auto;gap:10px;margin-bottom:14px">' +
      '  <button type="button" class="btn btn-primary" id="btn-practice-mistakes">Luyện tập ' + list.length + ' câu sai</button>' +
      '  <button type="button" class="btn btn-danger-soft" id="btn-clear-all-mistakes">Xóa tất cả</button>' +
      '</div>';

    list.forEach((q) => {
      html += renderSavedQuestionCard(q, 'mistake');
    });

    mainEl.innerHTML = html;
    bindPracticeTabs();

    document.getElementById('btn-practice-mistakes').addEventListener('click', () => {
      activeSession = global.ENG8_QUIZ.createSession({
        mode: 'practice',
        source: 'mistakes',
        title: 'Ôn tập Sổ tay lỗi sai'
      });
      startQuizView();
    });

    document.getElementById('btn-clear-all-mistakes').addEventListener('click', () => {
      openModal(
        'Xác nhận xóa Sổ tay lỗi sai',
        '<p style="margin-top:0">Bạn có chắc chắn muốn xóa toàn bộ <strong>' + list.length + ' câu</strong> khỏi Sổ tay lỗi sai không?</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '  <button type="button" class="btn btn-secondary" id="m-cancel">Hủy</button>' +
          '  <button type="button" class="btn btn-danger" id="m-ok">Xóa tất cả</button>' +
          '</div>',
        (root) => {
          root.querySelector('#m-cancel').addEventListener('click', closeModal);
          root.querySelector('#m-ok').addEventListener('click', () => {
            global.ENG8_STORAGE.clearMistakes();
            closeModal();
            updateGlobalBadges();
            showToast('Đã xóa toàn bộ Sổ tay lỗi sai.');
            renderMistakes();
          });
        }
      );
    });

    bindSavedCardActions('mistake');
  }

  function renderFavorites() {
    const ids = global.ENG8_STORAGE.getState().favorites || [];
    const list = ids.map((id) => global.ENG8_DATA.getById(id)).filter(Boolean);

    let html = practiceTabs('favorites');

    if (list.length === 0) {
      html +=
        '<div class="card"><div class="empty-state">' +
        '<strong>Chưa có câu yêu thích nào</strong>' +
        'Nhấn biểu tượng ngôi sao (☆) ở góc trên câu hỏi khi làm bài để lưu lại tại đây.' +
        '</div></div>';
      mainEl.innerHTML = html;
      bindPracticeTabs();
      return;
    }

    html +=
      '<button type="button" class="btn btn-primary btn-block" id="btn-practice-favs" style="margin-bottom:14px">Luyện tập ' + list.length + ' câu yêu thích</button>';

    list.forEach((q) => {
      html += renderSavedQuestionCard(q, 'favorite');
    });

    mainEl.innerHTML = html;
    bindPracticeTabs();
    document.getElementById('btn-practice-favs').addEventListener('click', () => {
      activeSession = global.ENG8_QUIZ.createSession({
        mode: 'practice',
        source: 'favorites',
        title: 'Luyện tập Câu yêu thích'
      });
      startQuizView();
    });
    bindSavedCardActions('favorite');
  }

  function renderSavedQuestionCard(q, type) {
    let content = '';
    if (q.options) {
      const corr = q.options.find((o) => o.key === q.answer);
      content = questionStem(q);
      if (q.options[0].ipa) content +=
        '<div class="feedback-ipa-list">' +
        q.options
          .map(
            (o) =>
              '<div class="ipa-chip" style="' + (o.key === q.answer ? 'border-color:var(--success);background:var(--success-soft)' : '') + '">' +
              '  <span><strong>' + o.key + '.</strong> ' + formatOptionWord(q, o) + '</span>' +
              '  <span class="ipa-code">' + escapeHtml(o.ipa) + '</span>' +
              '</div>'
          )
          .join('') +
        '</div>';
      content +=
        '<div style="font-size:0.84rem;margin:4px 0">Đáp án: <strong style="color:var(--success)">' + q.answer + '. ' + (corr ? formatOptionWord(q, corr) : '') + '</strong></div>';
    } else {
      content =
        questionStem(q) +
        '<div style="font-size:0.84rem;margin:4px 0">Đáp án: <strong style="color:var(--success)">' + escapeHtml(q.answer) + '</strong> <span class="ipa-code">' + escapeHtml(q.ipa || '') + '</span></div>';
    }

    return (
      '<article class="card">' +
      '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">' +
      '    <span class="pill pill-primary">' + questionTag(q) + '</span>' +
      '    <button type="button" class="btn btn-danger-soft btn-sm" data-remove-id="' + q.id + '">' +
      (type === 'mistake' ? 'Xóa khỏi sổ tay' : 'Bỏ yêu thích') +
      '    </button>' +
      '  </div>' +
      content +
      '  <div style="font-size:0.83rem;color:var(--text-muted);margin-top:6px">' + escapeHtml(q.explanation) + '</div>' +
      '</article>'
    );
  }

  function bindSavedCardActions(type) {
    mainEl.querySelectorAll('[data-speak]').forEach((b) => b.addEventListener('click', () => speakText(b.getAttribute('data-speak'))));
    mainEl.querySelectorAll('[data-remove-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-remove-id');
        if (type === 'mistake') {
          openModal(
            'Xác nhận xóa câu sai',
            '<p style="margin-top:0">Xóa câu hỏi này khỏi Sổ tay lỗi sai?</p>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
              '  <button type="button" class="btn btn-secondary" id="rm-cancel">Hủy</button>' +
              '  <button type="button" class="btn btn-danger" id="rm-ok">Xóa</button>' +
              '</div>',
            (root) => {
              root.querySelector('#rm-cancel').addEventListener('click', closeModal);
              root.querySelector('#rm-ok').addEventListener('click', () => {
                global.ENG8_STORAGE.removeMistake(qid);
                closeModal();
                updateGlobalBadges();
                renderMistakes();
              });
            }
          );
        } else {
          global.ENG8_STORAGE.toggleFavorite(qid);
          renderFavorites();
        }
      });
    });
  }

  /* ========================================================================
     6. THỐNG KÊ HỌC TẬP (STUDY STATISTICS)
     ======================================================================== */
  function renderStatistics() {
    const sum = global.ENG8_STATS.computeSummary();
    let html =
      '<div class="section-heading" style="margin-top:0"><h2>Thống kê học tập</h2><span>Lưu trên thiết bị</span></div>' +
      '<div class="card">' +
      '  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">' +
      '    <div class="card" style="margin:0;padding:12px;background:var(--surface-2)"><div style="font-size:0.78rem;color:var(--text-light)">Tổng lượt trả lời</div><strong style="font-size:1.35rem">' + sum.totalAttempts + '</strong></div>' +
      '    <div class="card" style="margin:0;padding:12px;background:var(--primary-soft)"><div style="font-size:0.78rem;color:var(--text-light)">Tỷ lệ chính xác</div><strong style="font-size:1.35rem;color:var(--primary)">' + sum.overallAccuracy + '%</strong></div>' +
      '    <div class="card" style="margin:0;padding:12px;background:var(--success-soft)"><div style="font-size:0.78rem;color:var(--text-light)">Tổng câu đúng</div><strong style="font-size:1.35rem;color:var(--success)">' + sum.totalCorrect + '</strong></div>' +
      '    <div class="card" style="margin:0;padding:12px;background:var(--danger-soft)"><div style="font-size:0.78rem;color:var(--text-light)">Tổng câu sai</div><strong style="font-size:1.35rem;color:var(--danger)">' + sum.totalWrong + '</strong></div>' +
      '  </div>' +
      '  <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:flex;justify-content:space-between;align-items:center">' +
      '    <span style="font-size:0.88rem;font-weight:700">Điểm trung bình các bài đã nộp</span>' +
      '    <span class="pill pill-primary" style="font-size:0.9rem">' + sum.averageScore10.toFixed(1) + ' / 10</span>' +
      '  </div>' +
      '</div>';

    // Kết quả từng phần
    html += '<div class="section-heading"><h2>Kết quả theo từng phần</h2></div><div class="card">';
    Object.keys(sum.sections).forEach((k) => {
      const s = sum.sections[k];
      if (!s.total) return;
      html +=
        '<div style="margin-bottom:14px">' +
        '  <div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:700;margin-bottom:4px">' +
        '    <span>' + escapeHtml(s.label) + '</span>' +
        '    <span>' + s.accuracy + '% (' + s.correct + '/' + s.attempts + ')</span>' +
        '  </div>' +
        '  <div class="progress-track"><div class="progress-fill" style="width:' + s.accuracy + '%"></div></div>' +
        '</div>';
    });
    html += '</div>';

    const deck = global.ENG8_BANK.deckInfo('all');
    html +=
      '<div class="section-heading"><h2>Thẻ từ vựng</h2><span>' + deck.due.length + ' thẻ cần ôn</span></div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;font-size:0.86rem;font-weight:700;margin-bottom:4px"><span>Đã nhớ</span><span>' + deck.learned + '/' + deck.total + ' từ</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width:' + Math.round((deck.learned / deck.total) * 100) + '%"></div></div></div>';

    // Lịch sử làm bài
    html += '<div class="section-heading"><h2>Lịch sử làm bài</h2><span>' + sum.history.length + ' lượt</span></div>';
    if (sum.history.length === 0) {
      html += '<div class="card"><div class="empty-state" style="padding:16px">Chưa có lịch sử làm bài.</div></div>';
    } else {
      html += sum.history.map((h, i) => renderHistoryCard(h, i)).join('');
    }

    mainEl.innerHTML = html;
    bindHistoryReviewButtons();
  }

  /* ========================================================================
     7. HỌ TỪ (WORD FAMILY)
     ======================================================================== */
  function renderWordFamily() {
    const families = global.ENG8_DATA.wordFamilies;
    const html =
      '<div class="quiz-topbar">' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-wf-back">← Quay lại</button>' +
      '  <span class="pill pill-primary">' + families.length + ' họ từ</span>' +
      '</div>' +
      '<div class="section-heading" style="margin-top:0"><h2>Họ từ</h2></div>' +
      '<input type="search" id="wf-search" class="search-input" placeholder="Tìm họ từ (ví dụ: success, tradition, nature)..." />' +
      '<div id="wf-list"></div>';

    mainEl.innerHTML = html;
    document.getElementById('btn-wf-back').addEventListener('click', goBack);

    const listEl = document.getElementById('wf-list');
    const searchEl = document.getElementById('wf-search');

    const renderList = (kw) => {
      const q = (kw || '').trim().toLowerCase();
      const filtered = q
        ? families.filter(
            (f) =>
              f.root.toLowerCase().includes(q) ||
              f.meaning.toLowerCase().includes(q) ||
              JSON.stringify(f.forms).toLowerCase().includes(q)
          )
        : families;
      if (filtered.length === 0) {
        listEl.innerHTML = '<div class="card"><div class="empty-state" style="padding:16px">Không tìm thấy họ từ phù hợp.</div></div>';
        return;
      }
      listEl.innerHTML = filtered
        .map((f) => {
          const rows = [
            { tag: 'n', label: 'Danh từ (n)', list: f.forms.noun },
            { tag: 'v', label: 'Động từ (v)', list: f.forms.verb },
            { tag: 'adj', label: 'Tính từ (adj)', list: f.forms.adj },
            { tag: 'adv', label: 'Trạng từ (adv)', list: f.forms.adv }
          ]
            .filter((r) => r.list && r.list.length > 0)
            .map(
              (r) =>
                '<div style="font-size:0.86rem"><span class="wf-pos-tag ' + r.tag + '">' + r.label + '</span>' +
                r.list.map((w) => escapeHtml(w)).join(' • ') +
                '</div>'
            )
            .join('');
          return (
            '<article class="card">' +
            '  <div style="display:flex;justify-content:space-between;align-items:center">' +
            '    <strong style="font-size:1.02rem;color:var(--primary)">' + escapeHtml(f.root.toUpperCase()) + '</strong>' +
            '    <span style="font-size:0.82rem;color:var(--text-muted)">' + escapeHtml(f.meaning) + '</span>' +
            '  </div>' +
            '  <div class="wf-family-grid">' + rows + '</div>' +
            '</article>'
          );
        })
        .join('');
    };

    renderList('');
    searchEl.addEventListener('input', () => renderList(searchEl.value));
  }

  /* ========================================================================
     8. CÀI ĐẶT & CÁ NHÂN HÓA (SETTINGS)
     ======================================================================== */
  function renderSettings() {
    const s = global.ENG8_STORAGE.getSettings();
    const installState = global.ENG8_INSTALL.getInstallState();

    let html =
      '<div class="section-heading" style="margin-top:0"><h2>Cài đặt &amp; Cá nhân hóa</h2></div>' +
      '<div class="card">' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Giao diện</strong><span>Chuyển đổi chế độ sáng và tối</span></div>' +
      '    <div class="segmented" data-setting="theme">' +
      '      <button type="button" data-val="light" class="' + (s.theme === 'light' ? 'active' : '') + '">Sáng</button>' +
      '      <button type="button" data-val="dark" class="' + (s.theme === 'dark' ? 'active' : '') + '">Tối</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Kích thước chữ</strong><span>Điều chỉnh độ dễ đọc trên điện thoại</span></div>' +
      '    <div class="segmented" data-setting="fontSize">' +
      '      <button type="button" data-val="small" class="' + (s.fontSize === 'small' ? 'active' : '') + '">Nhỏ</button>' +
      '      <button type="button" data-val="medium" class="' + (s.fontSize === 'medium' ? 'active' : '') + '">Vừa</button>' +
      '      <button type="button" data-val="large" class="' + (s.fontSize === 'large' ? 'active' : '') + '">Lớn</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Tốc độ đọc phát âm</strong><span>Điều chỉnh tốc độ giọng đọc tiếng Anh</span></div>' +
      '    <div class="segmented" data-setting="ttsRate">' +
      '      <button type="button" data-val="0.75" class="' + (s.ttsRate === 0.75 ? 'active' : '') + '">0.75x</button>' +
      '      <button type="button" data-val="1" class="' + (s.ttsRate === 1 ? 'active' : '') + '">1.0x</button>' +
      '      <button type="button" data-val="1.2" class="' + (s.ttsRate === 1.2 ? 'active' : '') + '">1.2x</button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Hiệu ứng chuyển trang</strong><span>Tắt nếu muốn giao diện tĩnh tối đa</span></div>' +
      '    <button type="button" class="switch ' + (s.animations ? 'on' : '') + '" data-toggle="animations" aria-label="Bật tắt hiệu ứng"></button>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Mặc định xáo trộn câu hỏi</strong><span>Áp dụng khi tạo bài mới</span></div>' +
      '    <button type="button" class="switch ' + (s.shuffleQuestions ? 'on' : '') + '" data-toggle="shuffleQuestions" aria-label="Xáo trộn câu hỏi"></button>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Mặc định xáo trộn phương án</strong><span>Không làm thay đổi đáp án đúng</span></div>' +
      '    <button type="button" class="switch ' + (s.shuffleOptions ? 'on' : '') + '" data-toggle="shuffleOptions" aria-label="Xáo trộn phương án"></button>' +
      '  </div>' +
      '  <div class="setting-row">' +
      '    <div class="setting-label"><strong>Đồng hồ đếm ngược khi kiểm tra</strong><span>Tự động chấm điểm khi hết giờ</span></div>' +
      '    <button type="button" class="switch ' + (s.examTimerEnabled ? 'on' : '') + '" data-toggle="examTimerEnabled" aria-label="Bật đồng hồ kiểm tra"></button>' +
      '  </div>' +
      '</div>';

    // PWA & Offline info
    html +=
      '<div class="card">' +
      '  <h3 style="margin:0 0 8px;font-size:0.96rem">Cài đặt &amp; học không cần mạng</h3>' +
      '  <p style="margin:0 0 10px;font-size:0.84rem;color:var(--text-muted)">Trạng thái hiện tại: <strong>' +
      (installState.isStandalone ? 'Đang chạy như ứng dụng đã cài đặt' : 'Đang mở trên trình duyệt web') +
      '</strong> • Mạng: <strong>' + (installState.isOnline ? 'Trực tuyến' : 'Ngoại tuyến') + '</strong>.</p>' +
      (!installState.isStandalone
        ? '<button type="button" class="btn btn-primary btn-block" id="btn-settings-install">Cài lên màn hình chính</button>'
        : '') +
      '</div>';

    // Phiên bản & cập nhật
    html +=
      '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:12px">' +
      '  <div class="setting-label"><strong>Phiên bản ' + APP_VERSION + '</strong><span>Cập nhật không làm mất kết quả học</span></div>' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="btn-check-update">Kiểm tra bản mới</button>' +
      '</div>';

    // Sao lưu
    html +=
      '<div class="card">' +
      '  <h3 class="card-title"><span aria-hidden="true">💾</span> Sao lưu &amp; chuyển máy</h3>' +
      '  <p class="card-note">Tệp sao lưu gồm điểm, lỗi sai, thẻ từ và các bộ tài liệu của bạn.</p>' +
      '  <div class="btn-row"><button type="button" class="btn btn-secondary" id="btn-backup">Tải tệp sao lưu</button>' +
      '  <button type="button" class="btn btn-secondary" id="btn-restore">Khôi phục</button></div>' +
      '  <input type="file" id="restore-file" accept=".json,application/json" class="hidden" />' +
      '</div>';

    // Data info & Reset
    html +=
      '<div class="card">' +
      '  <h3 style="margin:0 0 8px;font-size:0.96rem">Nguồn dữ liệu &amp; Đặt lại</h3>' +
      '  <p style="margin:0 0 12px;font-size:0.82rem;color:var(--text-muted)">' + escapeHtml(global.ENG8_DATA.meta.excludedNote) + '</p>' +
      '  <div style="display:grid;grid-template-columns:1fr;gap:8px">' +
      '    <button type="button" class="btn btn-warning-soft btn-block" id="btn-reset-progress">Đặt lại tiến độ &amp; lịch sử làm bài</button>' +
      '    <button type="button" class="btn btn-danger-soft btn-block" id="btn-reset-all">Xóa toàn bộ dữ liệu học tập</button>' +
      '  </div>' +
      '</div>';

    mainEl.innerHTML =
      '<div class="quiz-topbar"><button type="button" class="btn btn-secondary btn-sm" id="btn-settings-back">← Quay lại</button></div>' + html;
    document.getElementById('btn-settings-back').addEventListener('click', goBack);
    document.getElementById('btn-backup').addEventListener('click', () => {
      const day = new Date().toLocaleDateString('sv');
      global.ENG8_TOOLS.download('eng8-sao-luu-' + day + '.json', JSON.stringify(global.ENG8_BANK.exportAll()), 'application/json');
      showToast('Đã tạo tệp sao lưu trong mục Tải xuống.');
    });
    const restoreInput = document.getElementById('restore-file');
    document.getElementById('btn-restore').addEventListener('click', () => restoreInput.click());
    restoreInput.addEventListener('change', async () => {
      const file = restoreInput.files[0];
      if (!file) return;
      let data = null;
      try {
        data = JSON.parse(await file.text());
      } catch (err) {
        data = null;
      }
      restoreInput.value = '';
      if (!data || !data.state || !Array.isArray(data.sets)) {
        showToast('Tệp này không phải tệp sao lưu của ứng dụng.');
        return;
      }
      openModal(
        'Khôi phục dữ liệu',
        '<p style="margin-top:0">Dữ liệu đang có trên máy này sẽ được thay bằng bản lưu ngày <strong>' + formatDate(data.savedAt) + '</strong> (' + data.sets.length + ' bộ tài liệu).</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '  <button type="button" class="btn btn-secondary" id="rt-cancel">Hủy</button>' +
          '  <button type="button" class="btn btn-primary" id="rt-ok">Khôi phục</button>' +
          '</div>',
        (root) => {
          root.querySelector('#rt-cancel').addEventListener('click', closeModal);
          root.querySelector('#rt-ok').addEventListener('click', () => {
            const ok = global.ENG8_BANK.importAll(data);
            closeModal();
            applySettingsToDom();
            updateGlobalBadges();
            showToast(ok ? 'Đã khôi phục dữ liệu.' : 'Máy không đủ chỗ để khôi phục.');
            renderSettings();
          });
        }
      );
    });

    // Bindings
    mainEl.querySelectorAll('[data-setting]').forEach((group) => {
      const key = group.getAttribute('data-setting');
      group.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('click', () => {
          let val = btn.getAttribute('data-val');
          if (key === 'ttsRate') val = parseFloat(val);
          const patch = {};
          patch[key] = val;
          global.ENG8_STORAGE.updateSettings(patch);
          applySettingsToDom();
          renderSettings();
        });
      });
    });

    mainEl.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-toggle');
        const cur = global.ENG8_STORAGE.getSettings()[key];
        const patch = {};
        patch[key] = !cur;
        global.ENG8_STORAGE.updateSettings(patch);
        applySettingsToDom();
        renderSettings();
      });
    });

    const stInstall = document.getElementById('btn-settings-install');
    if (stInstall) stInstall.addEventListener('click', handleInstallClick);

    document.getElementById('btn-check-update').addEventListener('click', async () => {
      const res = await global.ENG8_INSTALL.checkForUpdate();
      if (res === 'latest') showToast('Bạn đang dùng bản mới nhất.');
      else if (res === 'updated') showToast('Đang tải bản mới. Đóng rồi mở lại ứng dụng để dùng.');
      else if (res === 'offline') showToast('Chưa có mạng nên chưa kiểm tra được bản mới.');
      else showToast('Trình duyệt này không hỗ trợ cập nhật tự động. Tải lại trang để lấy bản mới.');
    });

    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      openModal(
        'Xác nhận đặt lại tiến độ',
        '<p style="margin-top:0">Thao tác này sẽ xóa thống kê và lịch sử làm bài (giữ lại Sổ tay lỗi sai và Yêu thích). Bạn chắc chắn muốn tiếp tục?</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '  <button type="button" class="btn btn-secondary" id="rs-cancel">Hủy</button>' +
          '  <button type="button" class="btn btn-danger" id="rs-ok">Đặt lại</button>' +
          '</div>',
        (root) => {
          root.querySelector('#rs-cancel').addEventListener('click', closeModal);
          root.querySelector('#rs-ok').addEventListener('click', () => {
            global.ENG8_STORAGE.resetProgress();
            closeModal();
            updateGlobalBadges();
            showToast('Đã đặt lại tiến độ và lịch sử học tập.');
            renderSettings();
          });
        }
      );
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
      openModal(
        'Xác nhận xóa toàn bộ dữ liệu',
        '<p style="margin-top:0">Thao tác này sẽ xóa toàn bộ tiến độ, lịch sử, lỗi sai, câu yêu thích, thẻ từ và các bộ tài liệu trên thiết bị này. Không thể hoàn tác.</p>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
          '  <button type="button" class="btn btn-secondary" id="ra-cancel">Hủy</button>' +
          '  <button type="button" class="btn btn-danger" id="ra-ok">Xóa toàn bộ</button>' +
          '</div>',
        (root) => {
          root.querySelector('#ra-cancel').addEventListener('click', closeModal);
          root.querySelector('#ra-ok').addEventListener('click', () => {
            global.ENG8_STORAGE.resetAllData();
            global.ENG8_BANK.clearAll();
            closeModal();
            applySettingsToDom();
            updateGlobalBadges();
            showToast('Đã xóa toàn bộ dữ liệu học tập.');
            renderSettings();
          });
        }
      );
    });
  }

  // Phần dùng chung cho tools.js và docs.js
  global.ENG8_APP = {
    mainEl,
    navigate,
    goBack,
    openModal,
    closeModal,
    showToast,
    speakText,
    escapeHtml,
    formatDate,
    speakerIconSvg,
    startIds,
    openStudyTimerModal
  };

  /* ========================================================================
     KHỞI TẠO ỨNG DỤNG
     ======================================================================== */
  function initApp() {
    applySettingsToDom();
    updateGlobalBadges();

    document.getElementById('btn-brand-home').addEventListener('click', () => navigate('home'));
    headerInstallBtn.addEventListener('click', handleInstallClick);
    headerTimerBtn.addEventListener('click', openStudyTimerModal);
    document.getElementById('btn-header-settings').addEventListener('click', () => {
      if (currentView !== 'settings') navigate('settings');
    });

    document.querySelectorAll('.bottom-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigate(btn.getAttribute('data-nav'));
      });
    });

    global.ENG8_INSTALL.init((installState) => {
      updateInstallUi(installState);
      if (currentView === 'home' || currentView === 'settings') {
        renderCurrentView();
      }
    });

    // Mở lại trang khi đang ở lớp Back cũ thì đưa về trạng thái đầu
    if (hasBackGuard()) global.history.replaceState(null, '');
    global.addEventListener('popstate', handleBackButton);

    renderHome();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})(window);
