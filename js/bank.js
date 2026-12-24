/* ==========================================================================
   ENGLISH 8 MASTER - Kho câu hỏi: ngữ pháp, từ vựng, động từ bất quy tắc,
   bộ tài liệu của người dùng và lịch ôn thẻ từ (lưu trên máy)
   Mã câu: g1-1 ngữ pháp | v-, w-, c- từ vựng | iv-, iw- động từ | s-<bộ>-<số> tài liệu
   ========================================================================== */
(function (global) {
  'use strict';

  const SETS_KEY = 'eng8_sets_v1';
  const SRS_KEY = 'eng8_srs_v1';
  const DRAFT_KEY = 'eng8_draft_v1';
  const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
  const DATA = global.ENG8_DATA;
  const VOCAB = global.ENG8_VOCAB;
  const GRAMMAR = global.ENG8_GRAMMAR;
  const POS_VI = { n: 'Danh từ', v: 'Động từ', adj: 'Tính từ', adv: 'Trạng từ', np: 'Cụm danh từ', vp: 'Cụm động từ', prep: 'Giới từ', conj: 'Liên từ', phr: 'Cụm từ' };

  function readJson(key, fallback) {
    try {
      const v = JSON.parse(global.localStorage.getItem(key));
      return v && typeof v === 'object' ? v : fallback;
    } catch (err) {
      return fallback;
    }
  }
  function writeJson(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  /* ------------------------------ Bộ tài liệu ------------------------------ */
  let setCache = null;
  function listSets() {
    if (!setCache) {
      const raw = readJson(SETS_KEY, []);
      setCache = Array.isArray(raw) ? raw.filter((s) => s && /^[a-z0-9]+$/.test(s.id) && Array.isArray(s.items)) : [];
    }
    return setCache;
  }
  const getSet = (id) => listSets().find((s) => s.id === id) || null;

  function saveSet(set) {
    const sets = listSets().slice();
    const i = sets.findIndex((s) => s.id === set.id);
    // Mỗi câu giữ một số riêng, sửa hoặc xóa câu khác không làm lệch điểm đã lưu
    let next = set.items.reduce((m, it) => Math.max(m, it.k || 0), (i >= 0 && sets[i].next) || 0);
    const clean = Object.assign({}, set, {
      items: set.items.map((it) => {
        const copy = Object.assign({}, it);
        if (!copy.k) copy.k = ++next;
        return copy;
      })
    });
    clean.next = next;
    if (i >= 0) sets[i] = clean;
    else sets.unshift(clean);
    if (!writeJson(SETS_KEY, sets)) return null;
    setCache = sets;
    return clean;
  }

  function removeSet(id) {
    const sets = listSets().filter((s) => s.id !== id);
    writeJson(SETS_KEY, sets);
    setCache = sets;
    const prefix = 's-' + id + '-';
    global.ENG8_STORAGE.forgetQuestions((qid) => qid.startsWith(prefix));
    const srs = loadSrs();
    Object.keys(srs).forEach((k) => k.startsWith(prefix) && delete srs[k]);
    writeJson(SRS_KEY, srs);
  }

  const newSetId = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const hasAnswer = (it) => (it.t === 'mcq' ? it.a >= 0 && it.a < it.o.length : it.t === 'fill' ? Boolean(it.a) : Boolean(it.w && it.m));

  function setWords(set) {
    return set.items
      .filter((it) => it.t === 'vocab' && it.w && it.m)
      .map((it) => ({
        id: 's-' + set.id + '-' + it.k,
        unit: 's-' + set.id,
        word: it.w,
        pos: it.p || '',
        posVi: POS_VI[it.p] || it.p || '',
        ipa: it.i || '',
        meaning: it.m,
        ex: it.x || '',
        exVi: ''
      }));
  }

  /* ------------------------------ Tạo câu trắc nghiệm từ vựng ------------------------------ */
  // Số ngẫu nhiên cố định theo mã câu, để cùng một câu luôn có cùng phương án
  function seeded(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
    return () => {
      h = Math.imul(h ^ (h >>> 15), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  }

  const pieces = (m) => m.toLowerCase().split(/[,;/()]/).map((x) => x.trim()).filter(Boolean);

  function pickOthers(word, pool, rand) {
    const mine = pieces(word.meaning);
    const usable = pool.filter(
      (w) => w.word.toLowerCase() !== word.word.toLowerCase() && !pieces(w.meaning).some((p) => mine.some((m) => m === p || m.includes(p) || p.includes(m)))
    );
    const samePos = usable.filter((w) => w.pos === word.pos);
    const list = samePos.length >= 3 ? samePos : usable;
    const out = [];
    const used = new Set();
    let guard = 0;
    while (out.length < 3 && list.length && guard++ < 200) {
      const c = list[Math.floor(rand() * list.length)];
      if (used.has(c.word) || used.has(c.meaning)) continue;
      used.add(c.word);
      used.add(c.meaning);
      out.push(c);
    }
    return out;
  }

  function blankOut(sentence, word) {
    const stem = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return sentence.replace(new RegExp('\\b' + stem + '\\b', 'i'), '________');
  }

  function vocabQuestion(id, kind, word, tag, section, extraPool) {
    // Câu ví dụ dùng dạng biến đổi của từ (số nhiều...) thì hỏi theo nghĩa cho chắc
    if (kind === 'c' && blankOut(word.ex, word.word) === word.ex) kind = 'w';
    const rand = seeded(id);
    const others = pickOthers(word, (extraPool || []).length >= 12 ? extraPool : (extraPool || []).concat(VOCAB.all), rand);
    const spot = Math.floor(rand() * (others.length + 1));
    const all = others.slice();
    all.splice(spot, 0, word);
    const showWord = kind !== 'v';
    const q = {
      id,
      section,
      tag,
      number: 1,
      options: all.map((w, i) => ({ key: KEYS[i], word: showWord ? w.word : w.meaning })),
      answer: KEYS[spot],
      word,
      speakOptions: kind === 'w',
      explanation: ''
    };
    if (kind === 'v') {
      q.instruction = 'Từ này nghĩa là gì?';
      q.sentence = word.word;
      q.note = [word.posVi, word.ipa].filter(Boolean).join(' • ');
      q.say = word.word;
    } else if (kind === 'w') {
      q.instruction = 'Chọn từ tiếng Anh đúng với nghĩa.';
      q.sentence = word.meaning;
      q.note = word.posVi;
    } else {
      q.instruction = 'Chọn từ đúng điền vào chỗ trống.';
      q.sentence = blankOut(word.ex, word.word);
      q.note = word.exVi;
    }
    return q;
  }

  function irregularQuestion(id, form, verb) {
    return {
      id,
      section: 'irregular',
      tag: form === 'v2' ? 'Quá khứ đơn' : 'Quá khứ phân từ',
      number: 1,
      instruction: form === 'v2' ? 'Viết dạng quá khứ đơn (V2) của động từ.' : 'Viết dạng quá khứ phân từ (V3) của động từ.',
      sentence: verb.v1 + ' → ________',
      note: verb.meaning,
      answer: verb[form],
      say: verb.v1,
      verb,
      explanation: verb.v1 + ' – ' + verb.v2 + ' – ' + verb.v3 + ': ' + verb.meaning
    };
  }

  function customQuestion(id, set, it) {
    const base = { id, section: 'custom', tag: set.name, number: set.items.indexOf(it) + 1, sentence: it.q, explanation: it.e || '' };
    if (it.t === 'mcq') {
      return Object.assign(base, {
        instruction: 'Chọn đáp án đúng.',
        options: it.o.map((o, i) => ({ key: KEYS[i], word: o })),
        answer: KEYS[it.a],
        speakOptions: it.o.every((o) => /^[A-Za-z'\-]*\[[A-Za-z]+\][A-Za-z'\-]*$/.test(o))
      });
    }
    return Object.assign(base, {
      instruction: it.r ? 'Viết dạng đúng của từ trong ngoặc.' : 'Điền vào chỗ trống.',
      rootWord: it.r || '',
      answer: it.a
    });
  }

  /* ------------------------------ Tìm câu theo mã ------------------------------ */
  const originalGet = DATA.getById;
  const grammarMap = new Map();
  GRAMMAR.lessons.forEach((l) =>
    l.questions.forEach((q) => grammarMap.set(q.id, Object.assign(q, { tag: 'Unit ' + l.unit.slice(1) + ' • Câu ' + q.number })))
  );
  const wordMap = new Map(VOCAB.all.map((w) => [w.id.slice(2), w]));
  const verbMap = new Map(GRAMMAR.irregular.map((v) => [v.id.slice(3), v]));
  const cache = new Map();

  function build(id) {
    let m;
    if (grammarMap.has(id)) return grammarMap.get(id);
    if ((m = id.match(/^([vwc])-(u\d+-\d+)$/)) && wordMap.has(m[2])) {
      const w = wordMap.get(m[2]);
      return vocabQuestion(id, m[1], w, 'Unit ' + w.unit.slice(1), 'vocab', null);
    }
    if ((m = id.match(/^i([vw])-(\d+)$/)) && verbMap.has(m[2])) return irregularQuestion(id, m[1] === 'v' ? 'v2' : 'v3', verbMap.get(m[2]));
    return null;
  }

  DATA.getById = function (id) {
    const original = originalGet(id);
    if (original) return original;
    const m = String(id).match(/^s-([a-z0-9]+)-(\d+)$/);
    if (m) {
      const set = getSet(m[1]);
      const it = set && set.items.find((x) => x.k === Number(m[2]));
      if (!it || !hasAnswer(it)) return null;
      if (it.t !== 'vocab') return customQuestion(id, set, it);
      const words = setWords(set);
      return vocabQuestion(id, 'v', words.find((w) => w.id === id), set.name, 'custom', words);
    }
    if (!cache.has(id)) cache.set(id, build(String(id)));
    return cache.get(id);
  };

  /* ------------------------------ Lấy danh sách câu theo nguồn ------------------------------ */
  const rnd = (list) => list[Math.floor(Math.random() * list.length)];

  function idsFor(part, unit) {
    const all = !unit || unit === 'all';
    if (part === 'grammar') {
      return GRAMMAR.lessons.filter((l) => all || l.unit === unit).reduce((o, l) => o.concat(l.questions.map((q) => q.id)), []);
    }
    if (part === 'vocab') {
      return VOCAB.all.filter((w) => all || w.unit === unit).map((w) => rnd(['v', 'w', 'c']) + w.id.slice(1));
    }
    if (part === 'irregular') return GRAMMAR.irregular.map((v) => rnd(['iv', 'iw']) + v.id.slice(2));
    if (part.startsWith('s-')) {
      const set = getSet(part.slice(2));
      return set ? set.items.filter(hasAnswer).map((it) => part + '-' + it.k) : [];
    }
    return DATA.getBySection(part).map((q) => q.id);
  }

  // Lấy đều từ mỗi nguồn cho đủ số câu
  function mixIds(parts, unit, count) {
    const shuffle = global.ENG8_QUIZ.shuffleArray;
    const pools = parts.map((p) => shuffle(idsFor(p, unit))).filter((p) => p.length);
    const out = [];
    while (out.length < count && pools.some((p) => p.length)) {
      pools.forEach((p) => {
        if (out.length < count && p.length) out.push(p.pop());
      });
    }
    return shuffle(out);
  }

  /* ------------------------------ Lịch ôn thẻ từ ------------------------------ */
  const GAPS = [0, 1, 2, 4, 8, 16, 32];
  const today = () => {
    const d = new Date();
    return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
  };
  function loadSrs() {
    const raw = readJson(SRS_KEY, {});
    return Array.isArray(raw) ? {} : raw;
  }

  function gradeCard(id, grade) {
    const srs = loadSrs();
    const c = srs[id] || { b: 0, d: 0 };
    if (grade === 'again') c.b = 0;
    else c.b = Math.min(GAPS.length - 1, c.b + (grade === 'easy' ? 2 : 1));
    c.d = today() + GAPS[c.b];
    srs[id] = c;
    writeJson(SRS_KEY, srs);
    return GAPS[c.b];
  }

  function allWords() {
    return VOCAB.all.concat(listSets().reduce((o, s) => o.concat(setWords(s)), []));
  }
  function deckWords(deck) {
    if (!deck || deck === 'all') return allWords();
    if (deck.startsWith('s-')) {
      const set = getSet(deck.slice(2));
      return set ? setWords(set) : [];
    }
    const u = VOCAB.getUnit(deck);
    return u ? u.words : [];
  }
  function deckInfo(deck) {
    const srs = loadSrs();
    const t = today();
    const words = deckWords(deck);
    return {
      total: words.length,
      due: words.filter((w) => srs[w.id] && srs[w.id].d <= t),
      fresh: words.filter((w) => !srs[w.id]),
      learned: words.filter((w) => srs[w.id] && srs[w.id].b >= 1).length
    };
  }

  /* ------------------------------ Sao lưu ------------------------------ */
  function exportAll() {
    return { app: 'ENGLISH 8 MASTER', version: 2, savedAt: new Date().toISOString(), state: global.ENG8_STORAGE.getState(), sets: listSets(), srs: loadSrs() };
  }
  function importAll(obj) {
    if (!obj || !obj.state || !Array.isArray(obj.sets)) return false;
    const ok = global.ENG8_STORAGE.replaceState(obj.state) && writeJson(SETS_KEY, obj.sets) && writeJson(SRS_KEY, obj.srs || {});
    setCache = null;
    return ok;
  }
  function clearAll() {
    [SETS_KEY, SRS_KEY, DRAFT_KEY].forEach((k) => global.localStorage.removeItem(k));
    setCache = null;
  }

  global.ENG8_BANK = {
    KEYS,
    POS_VI,
    listSets,
    getSet,
    saveSet,
    removeSet,
    newSetId,
    hasAnswer,
    setWords,
    idsFor,
    mixIds,
    loadSrs,
    gradeCard,
    deckWords,
    deckInfo,
    allWords,
    getDraft: () => readJson(DRAFT_KEY, null),
    saveDraft: (d) => (d ? writeJson(DRAFT_KEY, d) : global.localStorage.removeItem(DRAFT_KEY)),
    exportAll,
    importAll,
    clearAll
  };
})(window);
