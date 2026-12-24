/* ==========================================================================
   ENGLISH 8 MASTER - Tài liệu: nhập đề từ chữ dán, Word, PDF, Excel, ảnh, Gemini;
   xem lại, sửa, lưu thành bộ để luyện, in, chia sẻ
   ========================================================================== */
(function (global) {
  'use strict';

  const BANK = global.ENG8_BANK;
  const IMP = global.ENG8_IMPORT;
  const TOOLS = global.ENG8_TOOLS;
  const GEMINI_URL = 'https://gemini.google.com/app';
  const app = () => global.ENG8_APP;
  const esc = (s) => global.ENG8_APP.escapeHtml(s);
  const $ = (sel) => app().mainEl.querySelector(sel);
  const on = (sel, fn, root) => (root || app().mainEl).querySelectorAll(sel).forEach((el) => el.addEventListener('click', () => fn(el)));
  const L = IMP.LETTERS;

  const countText = (items) => {
    const q = items.filter((it) => it.t !== 'vocab').length;
    const v = items.length - q;
    return [q ? q + ' câu hỏi' : '', v ? v + ' từ' : ''].filter(Boolean).join(', ') || 'chưa có câu nào';
  };

  /* ------------------------------ Danh sách bộ, chọn nguồn ------------------------------ */
  function renderDocs() {
    const sets = BANK.listSets();
    const draft = BANK.getDraft();
    app().mainEl.innerHTML =
      '<div class="section-heading" style="margin-top:0"><h2>Thêm tài liệu</h2></div>' +
      (draft
        ? '<div class="card continue-card"><div><strong>Đang soạn dở: ' + esc(draft.name || 'Bộ mới') + '</strong><div class="card-note" style="margin:0">' + countText(draft.items) + '</div></div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-draft>Mở tiếp</button></div>'
        : '') +
      '<div class="utility-grid">' +
      TOOLS.tile('📋', 'Dán chữ', 'Từ Zalo, web, tin nhắn', 'data-src="paste"') +
      TOOLS.tile('📷', 'Ảnh chụp đề', 'Chụp mới hoặc chọn ảnh', 'data-src="image"') +
      TOOLS.tile('📄', 'Word', 'Tệp .docx', 'data-src="word"') +
      TOOLS.tile('📕', 'PDF', 'Cả bản quét', 'data-src="pdf"') +
      TOOLS.tile('📊', 'Excel, CSV', 'Theo cột, có tệp mẫu', 'data-src="excel"') +
      TOOLS.tile('✨', 'Nhờ Gemini', 'Soạn đề mới, giải đề', 'data-src="gemini"') +
      '</div>' +
      '<input type="file" id="doc-file" class="hidden" multiple />' +
      '<div class="section-heading"><h2>Bộ của bạn</h2><span>' + sets.length + ' bộ</span></div>' +
      (sets.length
        ? sets
            .map(
              (s) =>
                '<button type="button" class="list-row" data-set="' + s.id + '"><span class="unit-icon" aria-hidden="true">🗂️</span><span class="unit-text"><strong>' + esc(s.name) + '</strong><small>' +
                countText(s.items) + ' • ' + esc(app().formatDate(s.createdAt)) + '</small></span><span aria-hidden="true">›</span></button>'
            )
            .join('')
        : '<div class="card"><div class="empty-state"><strong>Chưa có bộ nào</strong>Chọn một nguồn ở trên. App tự tách thành câu hỏi hoặc thẻ từ vựng để bạn xem lại rồi lưu.</div></div>');

    on('[data-draft]', () => app().navigate('docedit', { draft: BANK.getDraft() }));
    on('[data-set]', (b) => app().navigate('doc', { id: b.getAttribute('data-set') }));
    const input = $('#doc-file');
    input.addEventListener('change', () => {
      const files = Array.from(input.files);
      if (files.length) importFiles(files, input.dataset.viet === '1');
      input.value = '';
    });
    const pick = (accept) => {
      input.accept = accept;
      input.click();
    };
    on('[data-src]', (b) => {
      const src = b.getAttribute('data-src');
      if (src === 'paste') openPaste();
      else if (src === 'word') pick('.docx,.txt');
      else if (src === 'excel') openExcel(pick);
      else if (src === 'gemini') openGemini();
      else openScan(src, input, pick);
    });
  }

  function openPaste() {
    app().openModal(
      'Dán chữ',
      '<textarea id="paste-text" class="search-input" rows="9" placeholder="1. She enjoys ____ books.\nA. read   B. reading   C. to read\nĐáp án: B\n\nharvest (n) /ˈhɑːvɪst/: vụ thu hoạch"></textarea>' +
        '<p class="card-note">Dán đề trắc nghiệm, biến đổi từ hoặc danh sách từ vựng. Bảng đáp án để ở cuối cũng được.</p>' +
        '<button type="button" class="btn btn-primary btn-block" id="paste-go">Tách câu</button>',
      (root) => {
        root.querySelector('#paste-go').addEventListener('click', () => {
          const text = root.querySelector('#paste-text').value;
          if (!text.trim()) {
            app().showToast('Hãy dán nội dung vào ô trước.');
            return;
          }
          app().closeModal();
          openResult(text, [], 'Bộ dán chữ');
        });
      }
    );
  }

  function openExcel(pick) {
    app().openModal(
      'Excel hoặc CSV',
      '<p class="card-note" style="margin-top:0">Tệp câu hỏi có các cột: Câu hỏi, A, B, C, D, Đáp án, Giải thích. Tệp từ vựng có các cột: Từ, Loại từ, Phiên âm, Nghĩa, Ví dụ.</p>' +
        '<div class="btn-row"><button type="button" class="btn btn-secondary" data-tpl="q">Tải mẫu câu hỏi</button><button type="button" class="btn btn-secondary" data-tpl="v">Tải mẫu từ vựng</button></div>' +
        '<button type="button" class="btn btn-primary btn-block" id="xl-go" style="margin-top:10px">Chọn tệp</button>',
      (root) => {
        on('[data-tpl]', (b) => {
          const q = b.getAttribute('data-tpl') === 'q';
          const rows = q
            ? ['Câu hỏi,A,B,C,D,Đáp án,Giải thích', 'She enjoys ____ books.,read,reading,to read,reads,B,enjoy + V-ing', 'The villagers wear ____ costumes. (TRADITION),,,,,traditional,Trước danh từ cần tính từ']
            : ['Từ,Loại từ,Phiên âm,Nghĩa,Ví dụ', 'harvest,n,/ˈhɑːvɪst/,vụ thu hoạch,The rice harvest is in May.', 'peaceful,adj,/ˈpiːsfl/,yên bình,The village is peaceful.'];
          TOOLS.download(q ? 'mau-cau-hoi.csv' : 'mau-tu-vung.csv', '\ufeff' + rows.join('\r\n'), 'text/csv;charset=utf-8');
          app().showToast('Đã tải tệp mẫu. Mở bằng Excel, điền thêm dòng rồi lưu.');
        }, root);
        root.querySelector('#xl-go').addEventListener('click', () => {
          app().closeModal();
          pick('.xlsx,.csv,.tsv,text/csv');
        });
      }
    );
  }

  function openScan(src, input, pick) {
    const image = src === 'image';
    app().openModal(
      image ? 'Ảnh chụp đề' : 'Tệp PDF',
      '<div class="setting-row"><div class="setting-label"><strong>Trong đề có tiếng Việt</strong><span>Bật khi có nghĩa hoặc lời giải tiếng Việt</span></div>' +
        '<button type="button" class="switch" id="scan-vi" aria-label="Có tiếng Việt"></button></div>' +
        '<p class="card-note">' + (image ? 'Chụp thẳng, đủ sáng, mỗi ảnh một trang. ' : 'PDF có chữ đọc được ngay, bản quét thì app nhận dạng chữ. ') + 'Lần đầu nhận dạng ảnh cần mạng để tải khoảng 5 MB, sau đó dùng không cần mạng. Tệp chỉ đọc trên máy, không gửi đi đâu.</p>' +
        '<button type="button" class="btn btn-primary btn-block" id="scan-go">' + (image ? 'Chụp hoặc chọn ảnh' : 'Chọn tệp PDF') + '</button>',
      (root) => {
        const sw = root.querySelector('#scan-vi');
        sw.addEventListener('click', () => sw.classList.toggle('on'));
        root.querySelector('#scan-go').addEventListener('click', () => {
          input.dataset.viet = sw.classList.contains('on') ? '1' : '';
          app().closeModal();
          pick(image ? 'image/*' : '.pdf,application/pdf');
        });
      }
    );
  }

  let importing = 0;
  async function importFiles(files, viet) {
    const job = ++importing;
    app().openModal('Đang đọc tài liệu', '<div class="loading"><span class="spinner" aria-hidden="true"></span><p id="imp-msg">Đang mở tệp...</p></div>');
    const report = (msg) => {
      const el = document.getElementById('imp-msg');
      if (el && job === importing) el.textContent = msg;
    };
    let res = null;
    let error = '';
    try {
      res = await IMP.readFiles(files, report, viet);
    } catch (err) {
      const known = err && /[À-ỹ]/.test(err.message || '');
      error = known ? err.message : navigator.onLine ? 'Không đọc được tệp này. Hãy thử lưu lại tệp hoặc chụp ảnh rõ hơn.' : 'Lần đầu đọc PDF hoặc ảnh cần có mạng.';
    }
    // Người dùng đã đóng hộp thoại hoặc chọn tệp khác
    if (job !== importing || !document.getElementById('imp-msg')) return;
    app().closeModal();
    if (error) {
      app().openModal('Chưa đọc được', '<p style="margin-top:0">' + esc(error) + '</p>');
      return;
    }
    openResult(res.text, res.items, files[0].name.replace(/\.[a-z0-9]+$/i, '').slice(0, 60));
  }

  function openResult(text, items, name) {
    const all = (items || []).concat(text ? IMP.parseText(text) : []);
    if (!all.length && !text.trim()) {
      app().openModal('Chưa thấy chữ nào', '<p style="margin-top:0">Tài liệu này không có chữ đọc được. Hãy thử ảnh rõ hơn hoặc dán chữ.</p>');
      return;
    }
    const draft = { id: '', name, items: all, text };
    BANK.saveDraft(draft);
    app().navigate('docedit', { draft });
  }

  /* ------------------------------ Nhờ Gemini ------------------------------ */
  function openGemini(preset) {
    const topics = global.ENG8_VOCAB.units.map((u) => '<option value="' + esc(u.title) + '">Unit ' + u.no + ': ' + esc(u.vi) + '</option>').join('');
    app().openModal(
      'Nhờ Gemini soạn đề',
      '<label class="field"><span>Dạng bài</span><select id="gm-kind" class="search-input"><option value="mcq">Trắc nghiệm 4 đáp án</option><option value="fill">Biến đổi từ</option><option value="vocab">Danh sách từ vựng</option></select></label>' +
        '<label class="field"><span>Chủ đề</span><select id="gm-topic" class="search-input"><option value="">Tổng hợp lớp 8</option>' + topics + '</select></label>' +
        '<label class="field"><span>Số câu</span><select id="gm-count" class="search-input"><option>10</option><option selected>20</option><option>30</option></select></label>' +
        '<label class="field"><span>Dựa vào tài liệu (không bắt buộc)</span><textarea id="gm-src" class="search-input" rows="3" placeholder="Dán bài đọc hoặc ghi chú trên lớp">' + esc((preset && preset.source) || '') + '</textarea></label>' +
        '<button type="button" class="btn btn-primary btn-block" id="gm-open">1. Chép câu lệnh và mở Gemini</button>' +
        '<label class="field" style="margin-top:12px"><span>2. Dán câu trả lời của Gemini vào đây</span><textarea id="gm-back" class="search-input" rows="4"></textarea></label>' +
        '<button type="button" class="btn btn-success btn-block" id="gm-go">3. Tách câu</button>',
      (root) => {
        const v = (id) => root.querySelector(id).value;
        root.querySelector('#gm-open').addEventListener('click', () => {
          sendToGemini(IMP.geminiPrompt({ kind: v('#gm-kind'), count: v('#gm-count'), topic: v('#gm-topic'), source: v('#gm-src').trim() }));
        });
        root.querySelector('#gm-go').addEventListener('click', () => {
          const text = v('#gm-back');
          if (!text.trim()) {
            app().showToast('Hãy dán câu trả lời của Gemini vào ô số 2.');
            return;
          }
          const sel = root.querySelector('#gm-topic');
          const name = 'Gemini: ' + (sel.value ? sel.options[sel.selectedIndex].text : 'tổng hợp lớp 8');
          app().closeModal();
          openResult(text, [], name);
        });
      }
    );
  }

  function sendToGemini(prompt) {
    // Mở trang trước khi chờ chép xong, nếu không điện thoại sẽ chặn cửa sổ mới
    const copied = TOOLS.copyText(prompt, 'Đã chép câu lệnh. Dán vào Gemini rồi gửi.');
    global.open(GEMINI_URL, '_blank', 'noopener');
    return copied;
  }

  /* ------------------------------ Xem lại và sửa ------------------------------ */
  let edit = null; // bản đang sửa

  function renderEdit(p) {
    if (p.draft && (!edit || edit.token !== p)) {
      edit = { token: p, id: p.draft.id || '', name: p.draft.name, items: p.draft.items.map((it) => JSON.parse(JSON.stringify(it))), text: p.draft.text || '', createdAt: p.draft.createdAt };
    }
    if (!edit) {
      app().navigate('docs');
      return;
    }
    const e = edit;
    const missing = e.items.filter((it) => !BANK.hasAnswer(it));
    TOOLS.page(
      'Xem lại trước khi lưu',
      countText(e.items),
      '<label class="field"><span>Tên bộ</span><input type="text" id="ed-name" class="search-input" maxlength="80" value="' + esc(e.name) + '" /></label>' +
        (missing.length
          ? '<div class="card notice"><strong>' + missing.length + ' mục chưa có đáp án</strong><p class="card-note">Chạm vào chữ cái đúng ở từng câu, hoặc nhờ Gemini giải giúp. Câu thiếu đáp án vẫn in được nhưng chưa luyện được.</p>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="ed-solve">✨ Nhờ Gemini giải</button></div>'
          : '') +
        (e.items.some((it) => it.t === 'mcq' && /underlined|gạch chân/i.test(it.q) && !it.o.some((o) => o.includes('[')))
          ? '<div class="card notice"><strong>Phần gạch chân bị mất khi nhập</strong><p class="card-note" style="margin:0">Hãy đặt phần gạch chân trong ngoặc vuông, ví dụ c[oo]k.</p></div>'
          : '') +
        (!e.items.length ? '<div class="card notice"><strong>Chưa tách được câu nào</strong><p class="card-note">Mở phần chữ gốc bên dưới, đánh số từng câu (1., 2.) và phương án (A., B.) rồi bấm Tách lại. Hoặc gửi phần chữ này cho Gemini soạn đề.</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="ed-gemini">✨ Gửi cho Gemini</button></div>' : '') +
        '<div id="ed-list">' + e.items.map(editCard).join('') + '</div>' +
        '<div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" data-add="mcq">+ Trắc nghiệm</button><button type="button" class="btn btn-secondary btn-sm" data-add="fill">+ Điền từ</button><button type="button" class="btn btn-secondary btn-sm" data-add="vocab">+ Từ vựng</button></div>' +
        (e.text
          ? '<details class="card" style="margin-top:14px"' + (e.items.length ? '' : ' open') + '><summary>Chữ gốc đọc được</summary><textarea id="ed-text" class="search-input" rows="10" style="margin-top:10px">' + esc(e.text) + '</textarea>' +
            '<button type="button" class="btn btn-secondary btn-block" id="ed-resplit">Tách lại từ phần chữ này</button></details>'
          : '') +
        '<div class="sticky-save"><button type="button" class="btn btn-primary btn-block" id="ed-save">Lưu bộ này</button></div>'
    );
    const keep = () => BANK.saveDraft({ id: e.id, name: e.name, items: e.items, text: e.text, createdAt: e.createdAt });
    const redraw = () => {
      keep();
      const y = global.scrollY;
      renderEdit(p);
      global.scrollTo(0, y);
    };
    $('#ed-name').addEventListener('input', (ev) => {
      e.name = ev.target.value;
      keep();
    });
    app().mainEl.querySelectorAll('[data-f]').forEach((el) =>
      el.addEventListener('input', () => {
        const it = e.items[Number(el.dataset.i)];
        if (el.dataset.f === 'o') it.o[Number(el.dataset.o)] = el.value;
        else it[el.dataset.f] = el.value;
        keep();
      })
    );
    on('[data-key]', (b) => {
      const it = e.items[Number(b.dataset.i)];
      it.a = Number(b.dataset.key);
      redraw();
    });
    on('[data-del]', (b) => {
      const i = Number(b.dataset.del);
      e.items.splice(i, 1);
      redraw();
      app().showToast('Đã bỏ mục ' + (i + 1) + '.');
    });
    on('[data-add]', (b) => {
      const t = b.dataset.add;
      e.items.push(t === 'mcq' ? { t, q: '', o: ['', '', '', ''], a: -1, e: '' } : t === 'fill' ? { t, q: '', r: '', a: '', e: '' } : { t, w: '', i: '', p: '', m: '', x: '' });
      redraw();
      const cards = app().mainEl.querySelectorAll('.edit-card');
      cards[cards.length - 1].scrollIntoView({ block: 'center' });
      cards[cards.length - 1].querySelector('textarea,input').focus();
    });
    on('#ed-gemini', () => openGemini({ source: e.text }));
    on('#ed-solve', () => openSolve(redraw));
    on('#ed-resplit', () => {
      const items = IMP.parseText($('#ed-text').value);
      if (!items.length) {
        app().showToast('Vẫn chưa tách được. Kiểm tra số câu và chữ A, B, C, D.');
        return;
      }
      e.text = $('#ed-text').value;
      e.items = items;
      redraw();
      global.scrollTo(0, 0);
    });
    on('#ed-save', () => {
      const items = e.items
        .map((it) => (it.t === 'mcq' ? trimOptions(it) : it))
        .filter((it) => (it.t === 'vocab' ? it.w.trim() && it.m.trim() : it.t === 'fill' ? it.q.trim() : it.o.length >= 2));
      if (!items.length) {
        app().showToast('Bộ này chưa có câu nào để lưu.');
        return;
      }
      const saved = BANK.saveSet({ id: e.id || BANK.newSetId(), name: e.name.trim() || 'Bộ mới', createdAt: e.createdAt || new Date().toISOString(), items });
      if (!saved) {
        app().showToast('Máy hết chỗ lưu. Hãy xóa bớt bộ cũ.');
        return;
      }
      BANK.saveDraft(null);
      edit = null;
      app().showToast('Đã lưu ' + countText(saved.items) + '.');
      app().navigate('docs');
      app().navigate('doc', { id: saved.id });
    });
  }

  // Bỏ phương án trống mà vẫn giữ đúng đáp án
  function trimOptions(it) {
    const right = it.o[it.a];
    const o = it.o.map((x) => x.trim()).filter(Boolean);
    return Object.assign({}, it, { o, a: right === undefined ? -1 : o.indexOf(right.trim()) });
  }

  function editCard(it, i) {
    const area = (f, val, ph, rows) => '<textarea class="edit-in" rows="' + (rows || 1) + '" data-f="' + f + '" data-i="' + i + '" placeholder="' + ph + '">' + esc(val) + '</textarea>';
    const line = (f, val, ph) => '<input type="text" class="edit-in" data-f="' + f + '" data-i="' + i + '" placeholder="' + ph + '" value="' + esc(val) + '" autocapitalize="none" />';
    const kind = it.t === 'mcq' ? 'Trắc nghiệm' : it.t === 'fill' ? 'Điền từ' : 'Từ vựng';
    let body;
    if (it.t === 'mcq') {
      body =
        area('q', it.q, 'Câu hỏi, chỗ trống ghi ____', it.q.length > 60 ? 2 : 1) +
        it.o
          .map(
            (o, k) =>
              '<div class="edit-opt"><button type="button" class="opt-key ' + (it.a === k ? 'on' : '') + '" data-key="' + k + '" data-i="' + i + '" aria-pressed="' + (it.a === k) + '" aria-label="Chọn ' + L[k] + ' là đáp án đúng">' + L[k] + '</button>' +
              '<input type="text" class="edit-in" data-f="o" data-o="' + k + '" data-i="' + i + '" value="' + esc(o) + '" placeholder="Phương án ' + L[k] + '" autocapitalize="none" /></div>'
          )
          .join('') +
        line('e', it.e, 'Giải thích (không bắt buộc)');
    } else if (it.t === 'fill') {
      body = area('q', it.q, 'Câu có chỗ trống ____', it.q.length > 60 ? 2 : 1) + '<div class="edit-two">' + line('r', it.r, 'Từ gốc') + line('a', it.a, 'Đáp án') + '</div>' + line('e', it.e, 'Giải thích (không bắt buộc)');
    } else {
      body = '<div class="edit-two">' + line('w', it.w, 'Từ tiếng Anh') + line('m', it.m, 'Nghĩa tiếng Việt') + '</div><div class="edit-two">' + line('p', it.p, 'Loại từ: n, v, adj') + line('i', it.i, 'Phiên âm') + '</div>' + line('x', it.x, 'Câu ví dụ (không bắt buộc)');
    }
    return (
      '<article class="card edit-card' + (BANK.hasAnswer(it) ? '' : ' lack') + '"><div class="edit-head"><span class="pill">' + (i + 1) + ' • ' + kind + '</span>' +
      (BANK.hasAnswer(it) ? '' : '<span class="pill pill-warning">Chưa có đáp án</span>') +
      '<button type="button" class="icon-btn" data-del="' + i + '" aria-label="Bỏ mục ' + (i + 1) + '">✕</button></div>' + body + '</article>'
    );
  }

  function openSolve(done) {
    const list = edit.items.filter((it) => it.t !== 'vocab' && !BANK.hasAnswer(it));
    if (!list.length) {
      app().showToast('Các mục thiếu là từ vựng, hãy điền thêm nghĩa.');
      return;
    }
    const prompt =
      'Bạn là giáo viên tiếng Anh lớp 8 ở Việt Nam. Hãy giải các câu dưới đây. Chỉ trả lời mỗi câu một dòng, đúng mẫu "1. A" với câu trắc nghiệm hoặc "1. từ đúng" với câu điền từ. Phần trong ngoặc vuông là phần gạch chân. Không viết thêm gì khác.\n\n' +
      IMP.itemsToText(list);
    app().openModal(
      'Nhờ Gemini giải ' + list.length + ' câu',
      '<button type="button" class="btn btn-primary btn-block" id="sv-open">1. Chép đề và mở Gemini</button>' +
        '<label class="field" style="margin-top:12px"><span>2. Dán câu trả lời của Gemini vào đây</span><textarea id="sv-back" class="search-input" rows="6" placeholder="1. B&#10;2. A"></textarea></label>' +
        '<button type="button" class="btn btn-success btn-block" id="sv-go">3. Điền đáp án</button>' +
        '<p class="card-note" style="margin-bottom:0">Gemini có thể giải sai, bạn nên xem lại các câu vừa điền.</p>',
      (root) => {
        root.querySelector('#sv-open').addEventListener('click', () => sendToGemini(prompt));
        root.querySelector('#sv-go').addEventListener('click', () => {
          let n = 0;
          IMP.parseKeys(root.querySelector('#sv-back').value.replace(/\*/g, '')).forEach((k) => {
            const it = list[k.n - 1];
            if (!it || BANK.hasAnswer(it)) return;
            if (it.t === 'fill') it.a = k.v;
            else if (/^[A-F](?![A-Za-z])/.test(k.v)) it.a = L.indexOf(k.v[0]);
            if (BANK.hasAnswer(it)) n += 1;
          });
          if (!n) {
            app().showToast('Chưa đọc được đáp án. Mỗi dòng cần dạng "1. B".');
            return;
          }
          app().closeModal();
          done();
          app().showToast('Đã điền đáp án cho ' + n + ' câu.');
        });
      }
    );
  }

  /* ------------------------------ Một bộ đã lưu ------------------------------ */
  function renderDoc(p) {
    const s = BANK.getSet(p.id);
    if (!s) {
      app().navigate('docs');
      return;
    }
    const ready = s.items.filter(BANK.hasAnswer);
    const vocab = BANK.setWords(s);
    const quiz = s.items.filter((it) => it.t !== 'vocab');
    let n = 0;
    TOOLS.page(
      esc(s.name),
      countText(s.items),
      '<div class="utility-grid">' +
        TOOLS.tile('✏️', 'Luyện tập', ready.length + ' câu, xem đáp án ngay', 'data-act="practice"') +
        TOOLS.tile('⏱️', 'Kiểm tra', 'Có giờ, chấm thang 10', 'data-act="exam"') +
        (vocab.length ? TOOLS.tile('🃏', 'Thẻ từ', vocab.length + ' từ', 'data-act="cards"') + TOOLS.tile('🎧', 'Nghe chép', 'Nghe và gõ lại', 'data-act="dictation"') : '') +
        (quiz.length ? TOOLS.tile('🖨️', 'In', 'In hoặc lưu PDF', 'data-act="print"') : '') +
        TOOLS.tile('📤', 'Chia sẻ', 'Gửi dạng chữ qua Zalo', 'data-act="share"') +
        '</div>' +
        '<div class="card" style="margin-top:14px">' +
        s.items
          .map((it) => {
            if (it.t === 'vocab') return '';
            n += 1;
            const a = it.t === 'mcq' ? (it.a >= 0 ? L[it.a] + '. ' + it.o[it.a] : '') : it.a;
            return '<div class="word-row"><div><strong>' + n + '.</strong> ' + mark(it.q) + (it.r ? ' <span class="q-root-badge">(' + esc(it.r) + ')</span>' : '') +
              '<div class="word-mean">' + (a ? 'Đáp án: ' + mark(a) : 'Chưa có đáp án') + '</div></div></div>';
          })
          .join('') +
        vocab.map(TOOLS.wordRow).join('') +
        '</div>' +
        '<div class="btn-row"><button type="button" class="btn btn-secondary" data-act="edit">Sửa bộ này</button><button type="button" class="btn btn-danger-soft" data-act="remove">Xóa bộ</button></div>'
    );
    on('[data-act]', (b) => {
      const act = b.dataset.act;
      if (act === 'practice' || act === 'exam') app().startIds(BANK.idsFor('s-' + s.id), s.name, act);
      else if (act === 'cards') app().navigate('cards', { deck: 's-' + s.id, start: true });
      else if (act === 'dictation') app().navigate('dictation', { deck: 's-' + s.id });
      else if (act === 'edit') app().navigate('docedit', { draft: s });
      else if (act === 'share') shareSet(s);
      else if (act === 'print') askPrint(s);
      else
        app().openModal(
          'Xóa bộ tài liệu',
          '<p style="margin-top:0">Xóa <strong>' + esc(s.name) + '</strong> cùng điểm và thẻ từ của bộ này? Không khôi phục được.</p>' +
            '<div class="btn-row"><button type="button" class="btn btn-secondary" id="rm-no">Hủy</button><button type="button" class="btn btn-danger" id="rm-yes">Xóa bộ</button></div>',
          (root) => {
            root.querySelector('#rm-no').addEventListener('click', app().closeModal);
            root.querySelector('#rm-yes').addEventListener('click', () => {
              BANK.removeSet(s.id);
              app().closeModal();
              app().showToast('Đã xóa bộ tài liệu.');
              app().navigate('docs');
            });
          }
        );
    });
  }
  const mark = (t) => esc(t).replace(/\[([^\]]+)\]/g, '<u class="phonetic-u">$1</u>');

  function askPrint(s) {
    app().openModal(
      'In ' + s.name,
      '<div class="btn-row"><button type="button" class="btn btn-primary" data-key="1">In kèm đáp án</button><button type="button" class="btn btn-secondary" data-key="">Chỉ in đề</button></div>',
      (root) =>
        on('[data-key]', (b) => {
          app().closeModal();
          const qs = s.items
            .filter((it) => it.t !== 'vocab')
            .map((it) => ({
              section: 'custom',
              instruction: it.t === 'mcq' ? 'Chọn đáp án đúng.' : it.r ? 'Viết dạng đúng của từ trong ngoặc.' : 'Điền vào chỗ trống.',
              sentence: it.q,
              rootWord: it.r || '',
              options: it.t === 'mcq' ? it.o.map((o, i) => ({ key: L[i], word: o })) : null,
              answer: it.t === 'mcq' ? L[it.a] || '' : it.a
            }));
          TOOLS.printQuestions(s.name, qs, Boolean(b.dataset.key));
        }, root)
    );
  }

  async function shareSet(s) {
    const text = s.name + '\n\n' + IMP.itemsToText(s.items);
    if (navigator.share) {
      try {
        await navigator.share({ title: s.name, text });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    TOOLS.copyText(text, 'Đã chép cả bộ. Người nhận dán vào mục Dán chữ là dùng được.');
  }

  Object.assign(TOOLS.views, { docs: renderDocs, docedit: renderEdit, doc: renderDoc });
})(window);
