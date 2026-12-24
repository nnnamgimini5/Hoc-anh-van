/* ==========================================================================
   ENGLISH 8 MASTER - Tiện ích: chủ đề, thẻ từ, từ điển, nghe chép, luyện nói,
   ngữ pháp, động từ bất quy tắc, tạo đề và in
   ========================================================================== */
(function (global) {
  'use strict';

  const BANK = global.ENG8_BANK;
  const VOCAB = global.ENG8_VOCAB;
  const GRAMMAR = global.ENG8_GRAMMAR;
  const app = () => global.ENG8_APP;
  const esc = (s) => global.ENG8_APP.escapeHtml(s);
  const $ = (sel) => app().mainEl.querySelector(sel);
  const $$ = (sel) => Array.from(app().mainEl.querySelectorAll(sel));

  /* ------------------------------ Khung chung ------------------------------ */
  function page(title, pill, body) {
    app().mainEl.innerHTML =
      '<div class="quiz-topbar">' +
      '  <button type="button" class="btn btn-secondary btn-sm" data-back>← Quay lại</button>' +
      (pill ? '  <span class="pill pill-primary">' + pill + '</span>' : '') +
      '</div>' +
      '<div class="section-heading" style="margin-top:0"><h2>' + title + '</h2></div>' +
      body;
    $('[data-back]').addEventListener('click', app().goBack);
    bindSpeak();
  }
  function bindSpeak(root) {
    (root || app().mainEl).querySelectorAll('[data-speak]').forEach((b) => {
      if (b.dataset.bound) return;
      b.dataset.bound = '1';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        app().speakText(b.getAttribute('data-speak'));
      });
    });
  }
  const speakBtn = (text) =>
    '<button type="button" class="tts-btn" data-speak="' + esc(text) + '" aria-label="Nghe ' + esc(text) + '">' + app().speakerIconSvg() + '</button>';
  const on = (sel, fn) => $$(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
  const tile = (icon, title, sub, attr) =>
    '<button type="button" class="utility-tile" ' + attr + '>' +
    '<span class="utility-title"><span aria-hidden="true">' + icon + '</span> ' + title + '</span>' +
    '<span class="utility-sub">' + sub + '</span></button>';

  function deckOptions(selected) {
    const opt = (v, label) => '<option value="' + esc(v) + '"' + (v === selected ? ' selected' : '') + '>' + esc(label) + '</option>';
    const sets = BANK.listSets().filter((s) => BANK.setWords(s).length);
    return (
      opt('all', 'Tất cả từ vựng') +
      '<optgroup label="Chủ đề lớp 8">' + VOCAB.units.map((u) => opt(u.id, 'Unit ' + u.no + ': ' + u.vi)).join('') + '</optgroup>' +
      (sets.length ? '<optgroup label="Tài liệu của bạn">' + sets.map((s) => opt('s-' + s.id, s.name)).join('') + '</optgroup>' : '')
    );
  }
  function segmented(name, options, value) {
    return (
      '<div class="segmented" data-seg="' + name + '">' +
      options.map((o) => '<button type="button" data-val="' + o[0] + '" class="' + (o[0] === value ? 'active' : '') + '">' + o[1] + '</button>').join('') +
      '</div>'
    );
  }
  function bindSeg(name, fn) {
    on('[data-seg="' + name + '"] button', (b) => {
      $$('[data-seg="' + name + '"] button').forEach((x) => x.classList.toggle('active', x === b));
      fn(b.getAttribute('data-val'));
    });
  }

  function download(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function copyText(text, doneMsg) {
    try {
      await navigator.clipboard.writeText(text);
      app().showToast(doneMsg);
      return true;
    } catch (err) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {
        ok = false;
      }
      ta.remove();
      app().showToast(ok ? doneMsg : 'Trình duyệt không cho chép tự động. Hãy chạm giữ để chép.');
      return ok;
    }
  }

  /* ------------------------------ Trang Tiện ích ------------------------------ */
  function renderTools() {
    const info = BANK.deckInfo('all');
    app().mainEl.innerHTML =
      '<div class="section-heading" style="margin-top:0"><h2>Từ vựng &amp; ngữ pháp</h2></div>' +
      '<div class="utility-grid">' +
      tile('🃏', 'Thẻ từ vựng', info.due.length ? info.due.length + ' thẻ cần ôn hôm nay' : 'Lật thẻ, app tự nhắc ngày ôn', 'data-go="cards"') +
      tile('🔎', 'Từ điển', 'Tra nghĩa, phiên âm, câu ví dụ', 'data-go="dict"') +
      tile('📘', 'Ngữ pháp', '12 bài giảng ngắn, 96 câu', 'data-go="grammar"') +
      tile('🔁', 'Động từ bất quy tắc', '93 động từ, che cột để tự thử', 'data-go="verbs"') +
      tile('🌳', 'Họ từ', 'Danh, động, tính, trạng từ', 'data-go="wordfamily"') +
      '</div>' +
      '<div class="section-heading"><h2>Nghe &amp; nói</h2></div>' +
      '<div class="utility-grid">' +
      tile('🎧', 'Nghe chép', 'Nghe rồi gõ lại, chỉ ra chỗ sai', 'data-go="dictation"') +
      tile('🎤', 'Luyện nói', 'Đọc to, app chấm từng từ', 'data-go="speaking"') +
      '</div>' +
      '<div class="section-heading"><h2>Ôn thi</h2></div>' +
      '<div class="utility-grid">' +
      tile('📝', 'Tạo đề &amp; in', 'Chọn phần, số câu, in kèm đáp án', 'data-go="maker"') +
      tile('⏱️', 'Đồng hồ học tập', 'Đếm ngược từ 5 đến 30 phút', 'data-timer') +
      '</div>';
    on('[data-go]', (b) => app().navigate(b.getAttribute('data-go')));
    on('[data-timer]', () => app().openStudyTimerModal());
  }

  /* ------------------------------ Một chủ đề ------------------------------ */
  function wordRow(w) {
    return (
      '<div class="word-row"><div><strong>' + esc(w.word) + '</strong> <span class="ipa-code">' + esc(w.ipa) + '</span>' +
      '<div class="word-mean">' + (w.pos ? '<em>' + esc(w.pos) + '</em> ' : '') + esc(w.meaning) + '</div>' +
      (w.ex ? '<div class="word-ex">' + esc(w.ex) + (w.exVi ? '<br>' + esc(w.exVi) : '') + '</div>' : '') +
      '</div>' + speakBtn(w.word) + '</div>'
    );
  }

  function renderUnit(p) {
    const u = VOCAB.getUnit(p.id) || VOCAB.units[0];
    const lesson = GRAMMAR.lessons.find((l) => l.unit === u.id);
    const info = BANK.deckInfo(u.id);
    page(
      u.icon + ' Unit ' + u.no + ': ' + esc(u.vi),
      'Đã nhớ ' + info.learned + '/' + info.total + ' từ',
      '<div class="utility-grid">' +
        tile('🃏', 'Thẻ từ', u.words.length + ' từ của bài', 'data-go="cards"') +
        tile('📘', 'Ngữ pháp', esc(lesson.title), 'data-go="lesson"') +
        tile('🎧', 'Nghe chép', 'Nghe và gõ lại', 'data-go="dictation"') +
        tile('🎤', 'Luyện nói', 'Đọc to từng câu', 'data-go="speaking"') +
        '</div>' +
        '<div class="card" style="margin-top:14px"><h3 class="card-title"><span aria-hidden="true">✏️</span> Bài tập Unit ' + u.no + '</h3>' +
        '<p class="card-note">8 câu ngữ pháp và 12 câu từ vựng.</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-primary" data-run="practice">Luyện tập</button>' +
        '<button type="button" class="btn btn-secondary" data-run="exam">Kiểm tra</button></div></div>' +
        '<div class="section-heading"><h2>Từ vựng</h2><span>' + esc(u.title) + '</span></div>' +
        '<div class="card word-list">' + u.words.map(wordRow).join('') + '</div>'
    );
    on('[data-go]', (b) => {
      const v = b.getAttribute('data-go');
      app().navigate(v, v === 'lesson' ? { id: lesson.id } : { deck: u.id, start: v === 'cards' });
    });
    on('[data-run]', (b) => {
      const ids = BANK.idsFor('grammar', u.id).concat(BANK.mixIds(['vocab'], u.id, 12));
      const mode = b.getAttribute('data-run');
      app().startIds(ids, (mode === 'exam' ? 'Kiểm tra Unit ' : 'Bài tập Unit ') + u.no + ': ' + u.vi, mode);
    });
  }

  /* ------------------------------ Thẻ từ vựng ------------------------------ */
  let cards = null; // { deck, queue, done, total, open }
  let cardSide = 'en';

  function renderCards(p) {
    if (p.start) {
      p.start = false;
      startCards(p.deck);
      return;
    }
    cards = null;
    const deck = p.deck || 'all';
    const info = BANK.deckInfo(deck);
    page(
      '🃏 Thẻ từ vựng',
      'Đã nhớ ' + info.learned + '/' + info.total,
      '<div class="card">' +
        '<label class="field"><span>Bộ thẻ</span><select id="cards-deck" class="search-input">' + deckOptions(deck) + '</select></label>' +
        '<div class="field"><span>Mặt trước</span>' + segmented('side', [['en', 'Tiếng Anh'], ['vi', 'Tiếng Việt']], cardSide) + '</div>' +
        '<div class="stat-line"><span><b>' + info.due.length + '</b> cần ôn</span><span><b>' + info.fresh.length + '</b> chưa học</span><span><b>' + info.learned + '</b> đã nhớ</span></div>' +
        '<button type="button" class="btn btn-primary btn-block" id="cards-start">' + (info.due.length ? 'Ôn ngay' : info.fresh.length ? 'Học từ mới' : 'Ôn lại tất cả') + '</button>' +
        '</div>' +
        '<div class="card"><p class="card-note" style="margin:0">Nhớ càng tốt thì lần ôn sau càng xa: 1, 2, 4, 8, 16 rồi 32 ngày. Bấm Quên thì thẻ quay lại ngay.</p></div>'
    );
    $('#cards-deck').addEventListener('change', (e) => {
      p.deck = e.target.value;
      renderCards(p);
    });
    bindSeg('side', (v) => (cardSide = v));
    on('#cards-start', () => startCards(deck));
  }

  function startCards(deck) {
    deck = deck || 'all';
    const info = BANK.deckInfo(deck);
    let queue = info.due.concat(info.fresh.slice(0, deck === 'all' ? 10 : 20));
    if (!queue.length) queue = global.ENG8_QUIZ.shuffleArray(BANK.deckWords(deck)).slice(0, 20);
    if (!queue.length) {
      app().showToast('Bộ này chưa có từ nào.');
      app().goBack();
      return;
    }
    cards = { deck, queue, total: queue.length, done: 0, open: false };
    renderCardSession();
  }

  function renderCardSession() {
    const c = cards;
    if (!c.queue.length) {
      const left = BANK.deckInfo(c.deck);
      page(
        '🎉 Xong ' + c.total + ' thẻ',
        '',
        '<div class="card" style="text-align:center"><p>Đã nhớ <strong>' + left.learned + '/' + left.total + '</strong> từ trong bộ này.</p>' +
          (left.fresh.length ? '<button type="button" class="btn btn-primary btn-block" id="cards-more">Học thêm từ mới (' + left.fresh.length + ' từ còn lại)</button>' : '') +
          '</div>'
      );
      on('#cards-more', () => startCards(c.deck));
      return;
    }
    const w = c.queue[0];
    const front =
      cardSide === 'en'
        ? '<strong class="flash-word">' + esc(w.word) + '</strong><span class="ipa-code">' + esc(w.ipa) + '</span>'
        : '<strong class="flash-word vi">' + esc(w.meaning) + '</strong><span>' + esc(w.posVi) + '</span>';
    const back =
      cardSide === 'en'
        ? '<strong class="flash-mean">' + esc(w.meaning) + '</strong><span>' + esc(w.posVi) + '</span>'
        : '<strong class="flash-mean">' + esc(w.word) + '</strong><span class="ipa-code">' + esc(w.ipa) + '</span>';
    page(
      '🃏 Thẻ từ vựng',
      'Còn ' + c.queue.length + ' thẻ',
      '<div class="progress-track" style="margin-bottom:14px"><div class="progress-fill" style="width:' + Math.round((c.done / c.total) * 100) + '%"></div></div>' +
        '<div class="flash-card" id="flash" role="button" tabindex="0" aria-label="Lật thẻ">' + front +
        (c.open
          ? '<hr>' + back + (w.ex ? '<p class="word-ex">' + esc(w.ex) + (w.exVi ? '<br>' + esc(w.exVi) : '') + '</p>' : '')
          : '<span class="flash-hint">Chạm để xem mặt sau</span>') +
        '</div>' +
        (cardSide === 'en' || c.open ? '<div style="text-align:center;margin:12px 0">' + speakBtn(w.word) + '</div>' : '') +
        (c.open
          ? '<div class="grade-row"><button type="button" class="btn btn-danger-soft" data-grade="again">Quên</button>' +
            '<button type="button" class="btn btn-secondary" data-grade="good">Nhớ</button>' +
            '<button type="button" class="btn btn-success" data-grade="easy">Dễ</button></div>'
          : '<button type="button" class="btn btn-primary btn-block" data-flip>Lật thẻ</button>')
    );
    const flip = () => {
      if (c.open) return;
      c.open = true;
      renderCardSession();
    };
    $('#flash').addEventListener('click', flip);
    $('#flash').addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), flip()));
    on('[data-flip]', flip);
    on('[data-grade]', (b) => {
      const g = b.getAttribute('data-grade');
      BANK.gradeCard(w.id, g);
      c.queue.shift();
      if (g === 'again') c.queue.push(w);
      else c.done += 1;
      c.open = false;
      renderCardSession();
    });
  }

  /* ------------------------------ Từ điển ------------------------------ */
  function dictEntries() {
    const map = new Map();
    const add = (word, e) => {
      const k = word.toLowerCase();
      if (!map.has(k)) map.set(k, Object.assign({ word, ipa: '', pos: '', meaning: '', ex: '', exVi: '' }, e));
    };
    BANK.allWords().forEach((w) => add(w.word, w));
    global.ENG8_DATA.ipaVocabulary.forEach((w) => add(w.word, { ipa: w.ipa, meaning: w.meaning }));
    const tags = { noun: 'n', verb: 'v', adj: 'adj', adv: 'adv' };
    global.ENG8_DATA.wordFamilies.forEach((f) =>
      Object.keys(f.forms).forEach((k) =>
        f.forms[k].forEach((s) => {
          const m = s.match(/^(.+?)\s*(\/[^/]+\/)\s*\((.+)\)\s*$/);
          if (m) add(m[1], { ipa: m[2], pos: tags[k], meaning: m[3] });
        })
      )
    );
    GRAMMAR.irregular.forEach((v) => add(v.v1, { pos: 'v', meaning: v.meaning, ex: 'V2: ' + v.v2 + ' • V3: ' + v.v3 }));
    return Array.from(map.values()).sort((a, b) => a.word.localeCompare(b.word));
  }

  const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

  function renderDict(p) {
    const list = dictEntries();
    page(
      '🔎 Từ điển',
      list.length + ' từ',
      '<input type="search" id="dict-q" class="search-input" placeholder="Gõ tiếng Anh hoặc tiếng Việt..." autocomplete="off" autocapitalize="none" value="' + esc(p.q || '') + '" />' +
        '<div id="dict-list" class="card word-list"></div>'
    );
    const box = $('#dict-list');
    const input = $('#dict-q');
    const show = () => {
      p.q = input.value;
      const raw = input.value.trim();
      const q = plain(raw);
      const accented = /[^\x00-\x7f]/.test(raw);
      const hits = !q
        ? list
        : list
            .map((w) => {
              const word = w.word.toLowerCase();
              const inMeaning = accented ? w.meaning.toLowerCase().includes(raw.toLowerCase()) : plain(w.meaning).includes(q);
              return { w, s: word === q ? 0 : word.startsWith(q) ? 1 : word.includes(q) ? 2 : inMeaning ? 3 : 9 };
            })
            .filter((x) => x.s < 9)
            .sort((a, b) => a.s - b.s)
            .map((x) => x.w);
      box.innerHTML =
        hits.slice(0, 60).map(wordRow).join('') +
        (hits.length > 60 ? '<p class="card-note" style="margin:12px 0 0">Còn ' + (hits.length - 60) + ' từ nữa. Gõ vài chữ để tìm nhanh.</p>' : '') +
        (!hits.length ? '<div class="empty-state" style="padding:16px">Chưa có từ này trong kho lớp 8.</div>' : '') +
        (raw
          ? '<a class="btn btn-secondary btn-block" style="margin-top:12px" target="_blank" rel="noopener" href="https://translate.google.com/?sl=' + (accented ? 'vi&amp;tl=en' : 'en&amp;tl=vi') + '&amp;op=translate&amp;text=' +
            encodeURIComponent(raw) + '">Dịch "' + esc(raw) + '" bằng Google (cần mạng)</a>'
          : '');
      bindSpeak(box);
    };
    input.addEventListener('input', show);
    show();
  }

  /* ------------------------------ So từng từ (dùng cho nghe chép và luyện nói) ------------------------------ */
  const NUM = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve' };
  const words = (s) =>
    s.replace(/[‘’]/g, "'").split(/[^A-Za-z0-9']+/).filter(Boolean).map((w) => ({ raw: w, key: NUM[w] || w.toLowerCase().replace(/^'+|'+$/g, '') }));

  function compare(target, typed) {
    const a = words(target);
    const b = words(typed);
    const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i].key === b[j].key ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const ok = new Array(a.length).fill(false);
    const extra = [];
    let i = 0;
    let j = 0;
    while (i < a.length && j < b.length) {
      if (a[i].key === b[j].key) {
        ok[i] = true;
        i += 1;
        j += 1;
      } else if (t[i + 1][j] >= t[i][j + 1]) i += 1;
      else extra.push(b[j++].raw);
    }
    while (j < b.length) extra.push(b[j++].raw);
    const right = ok.filter(Boolean).length;
    return {
      percent: a.length ? Math.round((right / Math.max(a.length, right + extra.length)) * 100) : 0,
      html: a.map((w, k) => '<span class="' + (ok[k] ? 'w-ok' : 'w-bad') + '">' + esc(w.raw) + '</span>').join(' ')
    };
  }

  /* ------------------------------ Nghe chép và luyện nói ------------------------------ */
  let drill = null; // { kind, deck, unit, list, i, score, result }
  let recog = null;

  function drillList(deck, unit) {
    const list = BANK.deckWords(deck).filter((w) => (unit === 'sentence' ? w.ex : true));
    return global.ENG8_QUIZ.shuffleArray(list).slice(0, 10);
  }

  function renderDrill(kind, p) {
    const speaking = kind === 'speaking';
    if (!drill || drill.kind !== kind || p.fresh !== false) {
      let deck = p.deck || (drill && drill.deck) || 'all';
      if (!BANK.deckWords(deck).length) deck = 'all';
      const unit = (drill && drill.unit) || (speaking ? 'sentence' : 'word');
      drill = { kind, deck, unit, list: drillList(deck, unit), i: 0, score: 0, result: null };
      p.fresh = false;
    }
    const d = drill;
    const w = d.list[d.i];
    const target = w && (d.unit === 'sentence' ? w.ex : w.word);
    const Speech = global.SpeechRecognition || global.webkitSpeechRecognition;
    let body =
      '<div class="card"><label class="field"><span>Bộ từ</span><select id="dr-deck" class="search-input">' + deckOptions(d.deck) + '</select></label>' +
      '<div class="field"><span>Luyện theo</span>' + segmented('unit', [['word', 'Từ'], ['sentence', 'Câu']], d.unit) + '</div></div>';

    if (!d.list.length) {
      body += '<div class="card"><div class="empty-state">Bộ này chưa có ' + (d.unit === 'sentence' ? 'câu ví dụ' : 'từ') + ' nào.</div></div>';
    } else if (d.i >= d.list.length) {
      body +=
        '<div class="card" style="text-align:center"><h3 class="card-title">Đúng ' + d.score + '/' + d.list.length + '</h3>' +
        '<button type="button" class="btn btn-primary btn-block" id="dr-again">Làm lượt khác</button></div>';
    } else if (speaking) {
      body +=
        '<div class="card drill"><p class="drill-text">' + (d.result ? d.result.html : esc(target)) + '</p>' +
        (d.unit === 'word' ? '<p class="ipa-code">' + esc(w.ipa) + '</p>' : '') +
        '<p class="card-note">' + esc(d.unit === 'sentence' ? w.exVi || w.meaning : w.meaning) + '</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-secondary" data-speak="' + esc(target) + '">🔊 Nghe mẫu</button>' +
        '<button type="button" class="btn btn-primary" id="dr-mic"' + (Speech ? '' : ' disabled') + '>🎤 Bấm rồi đọc</button></div>' +
        (d.result
          ? '<div class="feedback-box ' + (d.result.percent >= 80 ? 'correct' : 'wrong') + '"><div class="feedback-title">' + d.result.percent + '% đúng</div>' +
            '<div style="font-size:0.88rem">App nghe được: <em>' + esc(d.result.heard) + '</em></div></div>'
          : '<p class="card-note" id="dr-note">' + (Speech ? 'Cần mạng và cho phép dùng micro.' : 'Trình duyệt này chưa nghe được giọng nói. Hãy mở app bằng Google Chrome.') + '</p>') +
        '<button type="button" class="btn btn-secondary btn-block" id="dr-next">Câu tiếp →</button></div>';
    } else {
      body +=
        '<div class="card drill"><div class="btn-row"><button type="button" class="btn btn-primary" id="dr-play">🔊 Nghe</button>' +
        '<button type="button" class="btn btn-secondary" id="dr-slow">🐢 Nghe chậm</button></div>' +
        '<input type="text" id="dr-input" class="wf-input" placeholder="Gõ lại ' + (d.unit === 'sentence' ? 'câu' : 'từ') + ' nghe được..." autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false"' +
        (d.result ? ' disabled value="' + esc(d.result.typed) + '"' : '') + ' />' +
        (d.result
          ? '<div class="feedback-box ' + (d.result.percent === 100 ? 'correct' : 'wrong') + '"><div class="feedback-title">' + (d.result.percent === 100 ? '✓ Chính xác!' : 'Xem lại chỗ tô đỏ') + '</div>' +
            '<p class="drill-text">' + d.result.html + '</p><div style="font-size:0.88rem">' + esc(d.unit === 'sentence' ? w.exVi || w.meaning : w.meaning) + '</div></div>' +
            '<button type="button" class="btn btn-primary btn-block" id="dr-next">Câu tiếp →</button>'
          : '<button type="button" class="btn btn-secondary btn-block" id="dr-check">Kiểm tra</button>') +
        '</div>';
    }

    page(speaking ? '🎤 Luyện nói' : '🎧 Nghe chép', d.list.length && d.i < d.list.length ? 'Câu ' + (d.i + 1) + '/' + d.list.length : '', body);

    const redo = (patch) => {
      stopRecog();
      Object.assign(d, patch, { i: 0, score: 0, result: null });
      d.list = drillList(d.deck, d.unit);
      renderDrill(kind, p);
    };
    $('#dr-deck').addEventListener('change', (e) => redo({ deck: e.target.value }));
    bindSeg('unit', (v) => redo({ unit: v }));
    on('#dr-again', () => redo({}));
    on('#dr-play', () => app().speakText(target));
    on('#dr-slow', () => app().speakText(target, 0.65));
    on('#dr-next', () => {
      stopRecog();
      d.i += 1;
      d.result = null;
      renderDrill(kind, p);
      if (!speaking && d.i < d.list.length) $('#dr-play').click();
    });
    const input = $('#dr-input');
    const check = () => {
      if (!input.value.trim()) {
        app().showToast('Nghe rồi gõ lại trước đã nhé.');
        input.focus();
        return;
      }
      d.result = Object.assign(compare(target, input.value), { typed: input.value });
      if (d.result.percent === 100) d.score += 1;
      renderDrill(kind, p);
    };
    if (input && !d.result) {
      input.addEventListener('keydown', (e) => e.key === 'Enter' && check());
      on('#dr-check', check);
    }
    on('#dr-mic', (btn) => {
      if (recog) {
        recog.stop();
        return;
      }
      global.speechSynthesis && global.speechSynthesis.cancel();
      recog = new Speech();
      recog.lang = 'en-US';
      recog.maxAlternatives = 5;
      btn.textContent = '⏺ Đang nghe... bấm để dừng';
      const mine = recog;
      let got = false;
      mine.onresult = (e) => {
        got = true;
        const heard = Array.from(e.results[0]).map((r) => Object.assign(compare(target, r.transcript), { heard: r.transcript }));
        heard.sort((x, y) => y.percent - x.percent);
        const before = d.result ? d.result.percent : 0;
        d.result = heard[0];
        if (d.result.percent >= 80 && before < 80) d.score += 1;
      };
      mine.onerror = (e) => {
        if (e.error === 'aborted') return;
        app().showToast(
          e.error === 'not-allowed' || e.error === 'service-not-allowed'
            ? 'Chưa có quyền dùng micro. Hãy bật micro cho trang này trong cài đặt trình duyệt.'
            : e.error === 'network'
              ? 'Luyện nói cần có mạng.'
              : 'Chưa nghe rõ. Bấm rồi đọc to lại nhé.'
        );
      };
      mine.onend = () => {
        if (recog !== mine) return;
        recog = null;
        if (got) renderDrill(kind, p);
        else btn.textContent = '🎤 Bấm rồi đọc';
      };
      try {
        mine.start();
      } catch (err) {
        recog = null;
        btn.textContent = '🎤 Bấm rồi đọc';
        app().showToast('Chưa mở được micro. Hãy thử lại.');
      }
    });
  }
  function stopRecog() {
    if (!recog) return;
    const r = recog;
    recog = null;
    try {
      r.abort();
    } catch (err) {
      /* đã dừng rồi */
    }
  }

  /* ------------------------------ Ngữ pháp ------------------------------ */
  function lessonStats(l) {
    const st = global.ENG8_STORAGE.getState().questionStats;
    return l.questions.filter((q) => st[q.id] && st[q.id].lastCorrect).length;
  }
  function renderGrammar() {
    page(
      '📘 Ngữ pháp lớp 8',
      '12 bài',
      GRAMMAR.lessons
        .map((l) => {
          const u = VOCAB.getUnit(l.unit);
          return (
            '<button type="button" class="list-row" data-lesson="' + l.id + '"><span class="unit-icon" aria-hidden="true">' + u.icon + '</span>' +
            '<span class="unit-text"><small>Unit ' + u.no + ': ' + esc(u.vi) + '</small><strong>' + esc(l.title) + '</strong></span>' +
            '<span class="pill ' + (lessonStats(l) === 8 ? 'pill-success' : '') + '">' + lessonStats(l) + '/8</span></button>'
          );
        })
        .join('')
    );
    on('[data-lesson]', (b) => app().navigate('lesson', { id: b.getAttribute('data-lesson') }));
  }
  function renderLesson(p) {
    const l = GRAMMAR.getLesson(p.id) || GRAMMAR.lessons[0];
    const u = VOCAB.getUnit(l.unit);
    page(
      esc(l.title),
      'Unit ' + u.no,
      l.points.map((pt) => '<div class="card point"><h3 class="card-title">' + esc(pt[0]) + '</h3><p>' + pt[1] + '</p></div>').join('') +
        '<div class="btn-row"><button type="button" class="btn btn-primary" data-run="practice">Luyện 8 câu</button>' +
        '<button type="button" class="btn btn-secondary" data-run="exam">Kiểm tra</button></div>'
    );
    on('[data-run]', (b) => app().startIds(l.questions.map((q) => q.id), 'Ngữ pháp Unit ' + u.no + ': ' + l.title, b.getAttribute('data-run')));
  }

  /* ------------------------------ Động từ bất quy tắc ------------------------------ */
  let hideForms = false;
  function renderVerbs() {
    page(
      '🔁 Động từ bất quy tắc',
      GRAMMAR.irregular.length + ' động từ',
      '<div class="btn-row" style="margin-bottom:12px"><button type="button" class="btn btn-primary" data-run="20">Làm 20 câu</button>' +
        '<button type="button" class="btn btn-secondary" data-hide>' + (hideForms ? 'Hiện V2, V3' : 'Che V2, V3') + '</button></div>' +
        '<input type="search" id="vb-q" class="search-input" placeholder="Tìm động từ hoặc nghĩa..." autocapitalize="none" autocomplete="off" />' +
        '<div class="card table-card"><table class="verb-table"><thead><tr><th>V1</th><th>V2</th><th>V3</th><th>Nghĩa</th></tr></thead><tbody id="vb-body"></tbody></table></div>'
    );
    const show = () => {
      const q = plain($('#vb-q').value.trim());
      const list = GRAMMAR.irregular.filter((v) => !q || [v.v1, v.v2, v.v3].join(' ').includes(q) || plain(v.meaning).includes(q));
      const cell = (t) => '<td>' + (hideForms ? '<button type="button" class="cover" aria-label="Hiện đáp án" data-t="' + esc(t) + '">•••</button>' : esc(t.replace('/', ', '))) + '</td>';
      $('#vb-body').innerHTML =
        list
          .map((v) => '<tr><td><button type="button" class="verb-say" data-speak="' + esc([v.v1, v.v2, v.v3].join(', ').replace(/\//g, ', ')) + '">' + esc(v.v1) + '</button></td>' + cell(v.v2) + cell(v.v3) + '<td>' + esc(v.meaning) + '</td></tr>')
          .join('') || '<tr><td colspan="4" class="empty-state">Không tìm thấy động từ này.</td></tr>';
      bindSpeak($('#vb-body'));
      on('.cover', (b) => {
        b.replaceWith(document.createTextNode(b.dataset.t.replace('/', ', ')));
      });
    };
    $('#vb-q').addEventListener('input', show);
    show();
    on('[data-hide]', () => {
      hideForms = !hideForms;
      renderVerbs();
    });
    on('[data-run]', () => app().startIds(BANK.mixIds(['irregular'], 'all', 20), 'Động từ bất quy tắc: 20 câu', 'practice'));
  }

  /* ------------------------------ Tạo đề và in ------------------------------ */
  const PARTS = [
    ['pronunciation', 'Phát âm', 10],
    ['stress', 'Nhấn âm', 10],
    ['wordform', 'Biến đổi từ', 21],
    ['grammar', 'Ngữ pháp', 96],
    ['vocab', 'Từ vựng', 192],
    ['irregular', 'Động từ bất quy tắc', 93]
  ];
  const mk = { parts: ['pronunciation', 'stress', 'wordform', 'grammar', 'vocab'], unit: 'all', count: 20, key: true };

  function renderMaker(p) {
    if (p.parts) {
      mk.parts = p.parts;
      p.parts = null;
    }
    const sets = BANK.listSets().filter((s) => s.items.some(BANK.hasAnswer));
    mk.parts = mk.parts.filter((x) => !x.startsWith('s-') || sets.some((s) => 's-' + s.id === x));
    const chip = (id, label, n) =>
      '<button type="button" class="chip ' + (mk.parts.includes(id) ? 'on' : '') + '" data-part="' + id + '" aria-pressed="' + mk.parts.includes(id) + '">' + esc(label) + ' <small>' + n + '</small></button>';
    const max = () => mk.parts.reduce((s, x) => s + BANK.idsFor(x, mk.unit).length, 0);
    page(
      '📝 Tạo đề &amp; in',
      '',
      '<div class="card"><h3 class="card-title">Phần muốn ôn</h3><div class="chip-row">' + PARTS.map((x) => chip(x[0], x[1], BANK.idsFor(x[0], mk.unit).length)).join('') +
        sets.map((s) => chip('s-' + s.id, s.name, s.items.filter(BANK.hasAnswer).length)).join('') + '</div>' +
        '<label class="field"><span>Chủ đề (cho ngữ pháp, từ vựng)</span><select id="mk-unit" class="search-input"><option value="all">Cả 12 chủ đề</option>' +
        VOCAB.units.map((u) => '<option value="' + u.id + '"' + (mk.unit === u.id ? ' selected' : '') + '>Unit ' + u.no + ': ' + esc(u.vi) + '</option>').join('') + '</select></label>' +
        '<label class="field"><span>Số câu</span><select id="mk-count" class="search-input">' +
        [10, 15, 20, 30, 40, 50].map((n) => '<option' + (n === mk.count ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></label>' +
        '<p class="card-note" id="mk-max"></p></div>' +
        '<div class="btn-row"><button type="button" class="btn btn-primary" data-run="practice">Luyện tập</button><button type="button" class="btn btn-secondary" data-run="exam">Kiểm tra</button></div>' +
        '<div class="card" style="margin-top:14px"><h3 class="card-title"><span aria-hidden="true">🖨️</span> In ra giấy</h3>' +
        '<div class="setting-row"><div class="setting-label"><strong>In kèm đáp án</strong><span>Đáp án nằm ở trang riêng cuối đề</span></div>' +
        '<button type="button" class="switch ' + (mk.key ? 'on' : '') + '" id="mk-key" aria-label="In kèm đáp án"></button></div>' +
        '<button type="button" class="btn btn-secondary btn-block" id="mk-print">In hoặc lưu PDF</button></div>'
    );
    const note = () => {
      const n = max();
      $('#mk-max').textContent = n ? 'Đang có ' + n + ' câu để chọn' + (n < mk.count ? ', đề sẽ gồm ' + n + ' câu.' : '.') : 'Hãy chọn ít nhất một phần.';
    };
    note();
    on('[data-part]', (b) => {
      const id = b.getAttribute('data-part');
      mk.parts = mk.parts.includes(id) ? mk.parts.filter((x) => x !== id) : mk.parts.concat(id);
      b.classList.toggle('on', mk.parts.includes(id));
      b.setAttribute('aria-pressed', String(mk.parts.includes(id)));
      note();
    });
    $('#mk-unit').addEventListener('change', (e) => {
      mk.unit = e.target.value;
      renderMaker(p);
    });
    $('#mk-count').addEventListener('change', (e) => {
      mk.count = Number(e.target.value);
      note();
    });
    on('#mk-key', (b) => {
      mk.key = !mk.key;
      b.classList.toggle('on', mk.key);
    });
    const make = () => BANK.mixIds(mk.parts, mk.unit, mk.count);
    on('[data-run]', (b) => {
      const ids = make();
      app().startIds(ids, 'Đề tự tạo ' + ids.length + ' câu', b.getAttribute('data-run'));
    });
    on('#mk-print', () => {
      const qs = make().map((id) => global.ENG8_DATA.getById(id));
      printQuestions('Đề ôn Tiếng Anh 8', qs, mk.key);
    });
  }

  /* In: gom câu cùng dạng vào một phần, đáp án sang trang riêng */
  function printQuestions(title, questions, withKey) {
    if (!questions.length) {
      app().showToast('Chưa có câu nào để in.');
      return;
    }
    const order = ['pronunciation', 'stress', 'wordform', 'grammar', 'vocab', 'irregular', 'custom'];
    const groups = new Map();
    questions
      .slice()
      .sort((a, b) => order.indexOf(a.section) - order.indexOf(b.section))
      .forEach((q) => {
        const k = q.section === 'grammar' ? 'Chọn đáp án đúng.' : q.instruction || '';
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(q);
      });
    const mark = (s) => esc(s).replace(/\[([^\]]+)\]/g, '<u>$1</u>');
    const optHtml = (q, o) => (q.section === 'pronunciation' ? esc(o.before || '') + '<u>' + esc(o.underlined || '') + '</u>' + esc(o.after || '') : mark(o.word));
    let n = 0;
    const keys = [];
    let html = '<h1>' + esc(title) + '</h1><p class="p-head">Họ và tên: ................................................ Lớp: ............ Điểm: ............</p>';
    let part = 0;
    groups.forEach((list, ins) => {
      part += 1;
      html += '<h2>' + part + '. ' + esc(ins) + '</h2>';
      list.forEach((q) => {
        n += 1;
        const long = q.options && Math.max(...q.options.map((o) => o.word.length));
        html +=
          '<div class="p-q"><b>Câu ' + n + '.</b> ' + (q.sentence ? mark(q.sentence) : '') + (q.rootWord ? ' <b>(' + esc(q.rootWord) + ')</b>' : '') +
          (q.note && q.section !== 'vocab' ? ' <i>(' + esc(q.note) + ')</i>' : '') +
          (q.options ? '<div class="p-opts c' + (long > 32 ? 1 : long > 15 ? 2 : 4) + '">' + q.options.map((o) => '<span><b>' + o.key + '.</b> ' + optHtml(q, o) + '</span>').join('') + '</div>' : '') +
          '</div>';
        keys.push('<span><b>' + n + '.</b> ' + esc(q.answer || '...') + '</span>');
      });
    });
    if (withKey) html += '<div class="p-key"><h2>Đáp án</h2><div class="p-keys">' + keys.join('') + '</div></div>';
    const root = document.getElementById('print-root');
    root.innerHTML = html;
    const old = document.title;
    document.title = title;
    if (typeof global.print !== 'function') {
      app().showToast('Trình duyệt này không hỗ trợ in.');
      return;
    }
    global.addEventListener('afterprint', () => (document.title = old), { once: true });
    global.print();
  }

  global.ENG8_TOOLS = {
    views: {
      tools: renderTools,
      unit: renderUnit,
      cards: renderCards,
      dict: renderDict,
      dictation: (p) => renderDrill('dictation', p),
      speaking: (p) => renderDrill('speaking', p),
      grammar: renderGrammar,
      lesson: renderLesson,
      verbs: renderVerbs,
      maker: renderMaker
    },
    leave: stopRecog,
    page,
    bindSpeak,
    tile,
    download,
    copyText,
    wordRow,
    printQuestions,
    compare
  };
})(window);
