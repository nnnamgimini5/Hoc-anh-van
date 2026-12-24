/* ==========================================================================
   ENGLISH 8 MASTER - Đọc tài liệu đầu vào và tách thành câu hỏi, thẻ từ vựng
   Nguồn: dán chữ, Word (.docx), PDF, Excel (.xlsx), CSV, TXT, ảnh.
   Mọi tệp được đọc ngay trên máy, không gửi đi đâu.
   ========================================================================== */
(function (global) {
  'use strict';

  const BLANK = '________';
  const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  /* ------------------------------ Tệp nén (docx, xlsx) ------------------------------ */
  async function unzip(buffer) {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    let eocd = -1;
    for (let i = bytes.length - 22; i >= 0 && i > bytes.length - 66000; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) throw new Error('Tệp bị hỏng hoặc không đúng định dạng.');
    const total = view.getUint16(eocd + 10, true);
    let p = view.getUint32(eocd + 16, true);
    const files = {};
    const dec = new TextDecoder();
    for (let i = 0; i < total; i++) {
      const method = view.getUint16(p + 10, true);
      const size = view.getUint32(p + 20, true);
      const nameLen = view.getUint16(p + 28, true);
      const extraLen = view.getUint16(p + 30, true);
      const cmtLen = view.getUint16(p + 32, true);
      const local = view.getUint32(p + 42, true);
      const name = dec.decode(bytes.subarray(p + 46, p + 46 + nameLen));
      const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
      files[name] = { method, data: bytes.subarray(start, start + size) };
      p += 46 + nameLen + extraLen + cmtLen;
    }
    return {
      names: Object.keys(files),
      async text(name) {
        const f = files[name];
        if (!f) return '';
        if (f.method === 0) return dec.decode(f.data);
        if (typeof global.DecompressionStream === 'undefined') {
          throw new Error('Trình duyệt này quá cũ để đọc tệp Word, Excel. Hãy cập nhật Chrome.');
        }
        const stream = new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
        return new Response(stream).text();
      }
    };
  }

  const parseXml = (text) => new DOMParser().parseFromString(text, 'application/xml');
  const kids = (el, name) => Array.from(el.childNodes).filter((n) => n.localName === name);
  const attr = (el, name) => (el ? el.getAttribute('w:' + name) || el.getAttribute(name) : null);

  /* ------------------------------ Word ------------------------------ */
  async function readDocx(buffer) {
    const zip = await unzip(buffer);
    const xml = await zip.text('word/document.xml');
    if (!xml) throw new Error('Không thấy nội dung trong tệp Word này.');
    const doc = parseXml(xml);

    // Danh sách đánh số tự động: Word không lưu số thứ tự trong chữ nên phải tự đếm
    const numbering = {};
    const numXml = await zip.text('word/numbering.xml');
    if (numXml) {
      const nd = parseXml(numXml);
      const abs = {};
      Array.from(nd.getElementsByTagName('*'))
        .filter((n) => n.localName === 'abstractNum')
        .forEach((a) => {
          abs[attr(a, 'abstractNumId')] = kids(a, 'lvl').map((l) => ({
            fmt: attr(kids(l, 'numFmt')[0], 'val'),
            start: parseInt(attr(kids(l, 'start')[0], 'val') || '1', 10)
          }));
        });
      Array.from(nd.getElementsByTagName('*'))
        .filter((n) => n.localName === 'num')
        .forEach((n) => {
          const a = kids(n, 'abstractNumId')[0];
          numbering[attr(n, 'numId')] = abs[attr(a, 'val')] || [];
        });
    }
    // Số thứ tự có thể nằm trong kiểu đoạn (style) thay vì trong từng đoạn
    const styleNum = {};
    const styleXml = await zip.text('word/styles.xml');
    if (styleXml) {
      Array.from(parseXml(styleXml).getElementsByTagName('*'))
        .filter((n) => n.localName === 'style')
        .forEach((st) => {
          const pp = kids(st, 'pPr')[0];
          const np = pp && kids(pp, 'numPr')[0];
          if (np) styleNum[attr(st, 'styleId')] = np;
        });
    }
    const counters = {};
    function listPrefix(pPr) {
      const style = pPr && kids(pPr, 'pStyle')[0];
      const numPr = pPr && (kids(pPr, 'numPr')[0] || (style && styleNum[attr(style, 'val')]));
      if (!numPr) return '';
      const id = attr(kids(numPr, 'numId')[0], 'val');
      const lvl = parseInt(attr(kids(numPr, 'ilvl')[0], 'val') || '0', 10);
      const def = (numbering[id] || [])[lvl];
      if (!def || !id || id === '0') return '';
      counters[id] = counters[id] || [];
      counters[id].length = lvl + 1;
      counters[id][lvl] = counters[id][lvl] === undefined ? def.start : counters[id][lvl] + 1;
      const n = counters[id][lvl];
      if (def.fmt === 'decimal') return n + '. ';
      if (def.fmt === 'upperLetter' || def.fmt === 'lowerLetter') return (LETTERS[n - 1] || '') + '. ';
      return '';
    }

    function paragraphText(p) {
      const pPr = kids(p, 'pPr')[0];
      const runs = [];
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.localName === 'r') {
            const rPr = kids(n, 'rPr')[0];
            const u = rPr && kids(rPr, 'u')[0];
            const color = rPr && kids(rPr, 'color')[0];
            const hl = rPr && kids(rPr, 'highlight')[0];
            let t = '';
            Array.from(n.childNodes).forEach((c) => {
              if (c.localName === 't') t += c.textContent;
              else if (c.localName === 'tab') t += '\t';
              else if (c.localName === 'br' || c.localName === 'cr') t += '\n';
              else if (c.localName === 'noBreakHyphen') t += '-';
            });
            if (!t) return;
            const under = Boolean(u && attr(u, 'val') !== 'none');
            const red = Boolean(color && /^(ff0000|c00000|ee0000)$/i.test(attr(color, 'val') || ''));
            const mark = red || Boolean(hl && attr(hl, 'val') !== 'none');
            const last = runs[runs.length - 1];
            if (last && last.under === under && last.mark === mark) last.t += t;
            else runs.push({ t, under, mark });
          } else if (['hyperlink', 'smartTag', 'ins', 'sdt', 'sdtContent'].includes(n.localName)) {
            walk(n);
          }
        });
      };
      walk(p);
      let out = '';
      runs.forEach((r, i) => {
        const next = runs[i + 1] ? runs[i + 1].t : '';
        if (r.under && /^[\s\u00a0]+$/.test(r.t)) {
          out += r.t.length > 2 ? BLANK : r.t; // chỗ trống kẻ bằng gạch chân
        } else if ((r.under || r.mark) && /^\s*[A-F]\s*[.)]?/.test(r.t) && /(^|\s)$/.test(out) && /^\s*[.)]|^\s*[A-F]\s*[.)]/.test(r.t.trim().length === 1 ? next : r.t)) {
          out += r.t.replace(/([A-F])/, '*$1'); // chữ cái đáp án được gạch chân hoặc tô đỏ
        } else if (r.under && /^[A-Za-z]+$/.test(r.t) && (/[A-Za-z]$/.test(out) || /^[A-Za-z]/.test(next))) {
          out += '[' + r.t + ']'; // phần gạch chân trong một từ
        } else {
          out += r.t;
        }
      });
      return listPrefix(pPr) + out;
    }

    const lines = [];
    const body = Array.from(doc.getElementsByTagName('*')).find((n) => n.localName === 'body');
    const blocks = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.localName === 'p') lines.push(paragraphText(n));
        else if (n.localName === 'tbl') {
          kids(n, 'tr').forEach((tr) => {
            const cells = kids(tr, 'tc').map((tc) => kids(tc, 'p').map(paragraphText).join('\n').trim());
            lines.push(cells.some((c) => c.includes('\n')) ? cells.join('\n') : cells.join('\t'));
          });
        } else if (n.localName === 'sdt' || n.localName === 'sdtContent') blocks(n);
      });
    };
    if (body) blocks(body);
    return lines.join('\n');
  }

  /* ------------------------------ Excel, CSV ------------------------------ */
  async function readXlsx(buffer) {
    const zip = await unzip(buffer);
    const strings = [];
    const ss = await zip.text('xl/sharedStrings.xml');
    if (ss) {
      Array.from(parseXml(ss).getElementsByTagName('si')).forEach((si) => {
        strings.push(
          Array.from(si.getElementsByTagName('t'))
            .filter((t) => t.parentNode.localName !== 'rPh')
            .map((t) => t.textContent)
            .join('')
        );
      });
    }
    const sheets = zip.names
      .filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n))
      .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
    let rows = [];
    for (const name of sheets) {
      const doc = parseXml(await zip.text(name));
      Array.from(doc.getElementsByTagName('row')).forEach((r) => {
        const row = [];
        Array.from(r.getElementsByTagName('c')).forEach((c) => {
          const ref = (c.getAttribute('r') || '').replace(/\d+/g, '');
          let col = 0;
          for (const ch of ref) col = col * 26 + ch.charCodeAt(0) - 64;
          const v = c.getElementsByTagName('v')[0];
          const type = c.getAttribute('t');
          let val = '';
          if (type === 's') val = strings[parseInt(v ? v.textContent : '-1', 10)] || '';
          else if (type === 'inlineStr') val = Array.from(c.getElementsByTagName('t')).map((t) => t.textContent).join('');
          else val = v ? v.textContent : '';
          row[ref ? col - 1 : row.length] = val.trim();
        });
        const full = Array.from(row, (x) => x || '');
        if (full.some(Boolean)) rows.push(full);
      });
    }
    return rows;
  }

  function parseCsv(text) {
    const head = text.split('\n')[0] || '';
    const sep = ['\t', ';', ','].sort((a, b) => head.split(b).length - head.split(a).length)[0];
    const rows = [];
    let row = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"' && text[i + 1] === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') quoted = false;
        else cell += ch;
      } else if (ch === '"' && !cell) quoted = true;
      else if (ch === sep) {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n') {
        row.push(cell.trim());
        rows.push(row);
        row = [];
        cell = '';
      } else if (ch !== '\r') cell += ch;
    }
    row.push(cell.trim());
    rows.push(row);
    return rows.filter((r) => r.some(Boolean));
  }

  const HEAD = {
    q: /^(câu hỏi|question|đề bài|nội dung|sentence)/i,
    a: /^(đáp án|answer|key|trả lời)/i,
    e: /^(giải thích|explanation|lời giải)/i,
    w: /^(từ|từ vựng|word|vocabulary|tiếng anh|english)$/i,
    i: /^(phiên âm|ipa|pronunciation)/i,
    p: /^(từ loại|loại từ|part of speech|pos)/i,
    m: /^(nghĩa|meaning|tiếng việt|vietnamese)/i,
    x: /^(ví dụ|câu ví dụ|example)/i,
    r: /^(từ gốc|từ cho sẵn|root)/i
  };

  function rowsToItems(rows) {
    if (!rows.length) return [];
    const map = {};
    const opts = [];
    rows[0].forEach((h, i) => {
      const t = String(h).trim();
      if (/^(đáp án |phương án |option )?[A-F]$/i.test(t)) {
        opts.push(i);
        return;
      }
      Object.keys(HEAD).some((k) => {
        if (map[k] === undefined && HEAD[k].test(t)) {
          map[k] = i;
          return true;
        }
        return false;
      });
    });
    const get = (r, k) => (map[k] === undefined ? '' : r[map[k]] || '');
    if (map.q !== undefined && (opts.length >= 2 || map.a !== undefined)) {
      return rows
        .slice(1)
        .filter((r) => get(r, 'q') || opts.some((i) => r[i]))
        .map((r) => {
          const o = opts.map((i) => r[i] || '').filter(Boolean);
          const a = get(r, 'a');
          if (o.length >= 2) {
            let idx = /^[A-F]$/i.test(a) ? a.toUpperCase().charCodeAt(0) - 65 : o.findIndex((x) => x.toLowerCase() === a.toLowerCase());
            if (idx >= o.length) idx = -1;
            return { t: 'mcq', q: normalize(get(r, 'q')).trim(), o, a: idx, e: get(r, 'e') };
          }
          const part = splitRoot(normalize(get(r, 'q')));
          return { t: 'fill', q: part.q, r: get(r, 'r').toUpperCase() || part.r, a, e: get(r, 'e') };
        });
    }
    if (map.w !== undefined && map.m !== undefined) {
      return rows
        .slice(1)
        .filter((r) => get(r, 'w'))
        .map((r) => ({ t: 'vocab', w: get(r, 'w'), i: get(r, 'i'), p: get(r, 'p'), m: get(r, 'm'), x: get(r, 'x') }));
    }
    return null;
  }

  /* ------------------------------ PDF, ảnh ------------------------------ */
  let pdfLib = null;
  async function loadPdfLib() {
    if (!pdfLib) {
      pdfLib = await import(new URL('./lib/pdf/pdf.min.js', document.baseURI).href);
      pdfLib.GlobalWorkerOptions.workerSrc = new URL('./lib/pdf/pdf.worker.min.js', document.baseURI).href;
    }
    return pdfLib;
  }

  async function readPdf(buffer, onProgress, viet) {
    onProgress('Đang mở tệp PDF...');
    const lib = await loadPdfLib();
    const pdf = await lib.getDocument({
      data: new Uint8Array(buffer),
      wasmUrl: new URL('./lib/pdf/wasm/', document.baseURI).href
    }).promise;
    const pages = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      onProgress('Đang đọc trang ' + n + '/' + pdf.numPages + '...');
      const page = await pdf.getPage(n);
      const content = await page.getTextContent();
      const rows = [];
      content.items.forEach((it) => {
        if (!it.str) return;
        const x = it.transform[4];
        const y = it.transform[5];
        const h = Math.abs(it.transform[3]) || it.height || 10;
        let row = rows.find((r) => Math.abs(r.y - y) < h * 0.5);
        if (!row) {
          row = { y, parts: [] };
          rows.push(row);
        }
        row.parts.push({ x, w: it.width, h, s: it.str });
      });
      let text = rows
        .sort((a, b) => b.y - a.y)
        .map((r) => {
          let line = '';
          let end = null;
          r.parts
            .sort((a, b) => a.x - b.x)
            .forEach((p) => {
              if (end !== null) {
                const gap = p.x - end;
                if (gap > p.h * 1.2) line += '\t';
                else if (gap > p.h * 0.15 && !/\s$/.test(line) && !/^\s/.test(p.s)) line += ' ';
              }
              line += p.s;
              end = p.x + p.w;
            });
          return line;
        })
        .join('\n');
      if (text.replace(/\s/g, '').length < 20) {
        // Trang quét (chỉ có ảnh): chuyển sang đọc chữ từ ảnh
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: Math.min(3, 1800 / base.width) });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        await page.render({ canvasContext: canvas.getContext('2d'), canvas, viewport }).promise;
        text = await ocr(canvas, (m) => onProgress('Trang ' + n + '/' + pdf.numPages + ' là ảnh quét. ' + m), viet);
      }
      pages.push(text);
    }
    await stopOcr();
    return pages.join('\n');
  }

  let tessReady = null;
  let ocrWorker = null;
  let ocrLang = '';
  let ocrReport = () => {};
  function loadTesseract() {
    if (!tessReady) {
      tessReady = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = './lib/ocr/tesseract.min.js';
        s.onload = () => (global.Tesseract ? resolve() : reject(new Error('Chưa tải được bộ đọc ảnh.')));
        s.onerror = () => {
          tessReady = null;
          reject(new Error('Chưa tải được bộ đọc ảnh. Hãy kiểm tra mạng rồi thử lại.'));
        };
        document.head.appendChild(s);
      });
    }
    return tessReady;
  }

  async function ocr(source, onProgress, viet) {
    ocrReport = onProgress;
    onProgress('Đang tải bộ đọc ảnh (lần đầu khoảng 5 MB)...');
    await loadTesseract();
    const lang = viet ? 'eng+vie' : 'eng';
    if (ocrWorker && ocrLang !== lang) await stopOcr();
    if (!ocrWorker) {
      const at = (p) => new URL('./lib/ocr/' + p, document.baseURI).href;
      ocrWorker = await global.Tesseract.createWorker(lang, 1, {
        workerPath: at('worker.min.js'),
        corePath: at('tesseract-core-simd-lstm.wasm.js'),
        langPath: at('lang').replace(/\/$/, ''),
        workerBlobURL: false,
        logger: (m) => {
          if (m.status === 'recognizing text') ocrReport('Đang nhận dạng chữ ' + Math.round(m.progress * 100) + '%');
        }
      });
      ocrLang = lang;
    }
    const res = await ocrWorker.recognize(source, {}, { text: true, blocks: true });
    return restoreBlanks(source, res.data);
  }

  // Bộ nhận chữ bỏ qua đường kẻ chỗ trống, nên tự dò nét kẻ ngang giữa hai từ rồi điền lại
  function restoreBlanks(canvas, data) {
    if (!data.blocks || !canvas.getContext) return data.text;
    const ctx = canvas.getContext('2d');
    const hasRule = (x0, x1, base, h) => {
      const left = Math.max(0, Math.round(x0));
      const width = Math.min(canvas.width, Math.round(x1)) - left;
      const top = Math.max(0, Math.round(base - h * 0.35));
      const height = Math.min(canvas.height, Math.round(base + h * 0.45)) - top;
      if (width < h * 1.3 || height < 2) return false;
      const px = ctx.getImageData(left, top, width, height).data;
      const lum = (i) => px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11;
      let light = 0;
      for (let i = 0; i < px.length; i += 16) light = Math.max(light, lum(i));
      let run = 0;
      let best = 0;
      let skip = 0;
      for (let x = 0; x < width; x++) {
        let dark = false;
        for (let y = 0; y < height && !dark; y++) dark = lum((y * width + x) * 4) < light - 70;
        if (dark) {
          run += 1 + skip;
          skip = 0;
        } else if (run && skip < h * 0.25) skip += 1; // đường chấm chấm có khoảng hở
        else {
          run = 0;
          skip = 0;
        }
        best = Math.max(best, run);
      }
      return best >= h * 1.3 && best >= width * 0.45;
    };
    const out = [];
    data.blocks.forEach((b) => {
      b.paragraphs.forEach((p) => {
        p.lines.forEach((line) => {
          const list = line.words.filter((w) => /[\p{L}\p{N}.,?!:;()'"/-]/u.test(w.text));
          if (!list.length) return;
          const tall = list.map((w) => w.bbox.y1 - w.bbox.y0).sort((a, c) => a - c);
          const h = tall[Math.floor(tall.length / 2)];
          const bottoms = list.map((w) => w.bbox.y1).sort((a, c) => a - c);
          let text = '';
          list.forEach((w, i) => {
            const prev = list[i - 1];
            if (prev) {
              const base = (Math.min(prev.bbox.y1, bottoms[bottoms.length - 1]) + w.bbox.y1) / 2;
              if (!/_{2,}|\.{4,}|…/.test(prev.text + w.text) && hasRule(prev.bbox.x1 + 2, w.bbox.x0 - 2, base, h)) text += ' ____';
              text += ' ';
            }
            text += w.text;
          });
          const end = list[list.length - 1];
          if (!/[.?!_…]$/.test(end.text) && hasRule(end.bbox.x1 + 3, end.bbox.x1 + h * 5, end.bbox.y1, h)) text += ' ____';
          out.push(text);
        });
      });
      out.push('');
    });
    return out.join('\n');
  }

  async function stopOcr() {
    if (ocrWorker) {
      const w = ocrWorker;
      ocrWorker = null;
      await w.terminate();
    }
  }

  async function readImage(file, onProgress, viet) {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
    const up = Math.max(bmp.width, bmp.height) < 1000 ? 2 : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale * up);
    canvas.height = Math.round(bmp.height * scale * up);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    return ocr(canvas, onProgress, viet);
  }

  async function readFiles(files, onProgress, viet) {
    const texts = [];
    let items = [];
    for (const file of files) {
      const name = file.name.toLowerCase();
      if (name.endsWith('.docx')) {
        onProgress('Đang đọc tệp Word...');
        texts.push(await readDocx(await file.arrayBuffer()));
      } else if (name.endsWith('.doc')) {
        throw new Error('Tệp .doc đời cũ chưa đọc được. Hãy mở bằng Word và lưu lại dạng .docx.');
      } else if (name.endsWith('.pdf') || file.type === 'application/pdf') {
        texts.push(await readPdf(await file.arrayBuffer(), onProgress, viet));
      } else if (/\.(xlsx|csv|tsv)$/.test(name)) {
        onProgress('Đang đọc bảng tính...');
        const rows = name.endsWith('.xlsx') ? await readXlsx(await file.arrayBuffer()) : parseCsv((await file.text()).replace(/^\ufeff/, ''));
        const got = rowsToItems(rows);
        if (got) items = items.concat(got);
        else texts.push(rows.map((r) => r.join('\t')).join('\n'));
      } else if (name.endsWith('.xls')) {
        throw new Error('Tệp .xls đời cũ chưa đọc được. Hãy mở bằng Excel và lưu lại dạng .xlsx.');
      } else if (file.type.startsWith('image/')) {
        texts.push(await readImage(file, onProgress, viet));
      } else if (file.type.startsWith('text/') || /\.(txt|md)$/.test(name)) {
        texts.push(await file.text());
      } else {
        throw new Error('Chưa đọc được loại tệp này. Hãy dùng Word, PDF, Excel, CSV, TXT hoặc ảnh.');
      }
    }
    await stopOcr();
    return { text: texts.join('\n\n').trim(), items };
  }

  /* ------------------------------ Tách câu hỏi từ chữ ------------------------------ */
  const RE_Q = /^\s*(?:question|câu|bài|q)?\s*(\d{1,3})\s*[.):/]\s*(.*)$/i;
  const RE_KEY_HEAD = /^\s*[*#\s]*(?:bảng\s+)?(?:đáp án|answer key|answer keys|answers|keys?)(?:\s+(?:tham khảo|chi tiết))?\s*[*#\s]*[:：]?\s*$/i;
  const RE_INLINE_KEY = /(?:^|\s)(?:đáp án(?: đúng)?|answer|key|đ\/a)\s*[:：]\s*/i;
  const RE_EXPLAIN = /(?:^|\s)(?:giải thích|explanation|lời giải)\s*[:：]\s*/i;
  const RE_SECTION = /^\s*(?:[IVX]{1,4}\s*[.)]|part\s|phần\s|section\s|exercise\s|bài tập|unit\s)/i;
  const RE_CAPS = /^\s*[A-Z]\s*[.)]\s*[A-ZĐ][A-ZĐ ]{5,}$/;
  const RE_INSTR = /^\s*(?:choose|complete|give|fill|read|rewrite|write|put|mark|supply|find|circle|use|chọn|điền|viết|đọc|hoàn thành|cho dạng|khoanh)\s+\S+\s+\S+/i;
  const VI = /[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/i;

  function normalize(text) {
    return String(text || '')
      .normalize('NFC')
      .replace(/\r\n?/g, '\n')
      .replace(/[\u00a0\u2007\u202f]/g, ' ')
      .replace(/[\u200b-\u200d\ufeff]/g, '')
      .replace(/[“”]/g, '"')
      .replace(/[‘’]/g, "'")
      .replace(/\*\*/g, '')
      .replace(/_{2,}|\.{4,}|…+/g, BLANK)
      .replace(new RegExp('(?:' + BLANK + '\\s?){2,}', 'g'), BLANK + ' ');
  }

  // Tìm các phương án A, B, C, D theo đúng thứ tự trong một khối chữ
  function findOptions(block) {
    const marks = [];
    let from = 0;
    for (let i = 0; i < LETTERS.length; i++) {
      const re = new RegExp('(^|[\\s])(\\*?)\\(?' + LETTERS[i] + '\\s?[.):]\\s*', 'g');
      re.lastIndex = from;
      const m = re.exec(block);
      if (!m) break;
      marks.push({ start: m.index + m[1].length, end: re.lastIndex, star: m[2] === '*' });
      from = re.lastIndex;
    }
    return marks.length >= 2 ? marks : null;
  }

  function parseKeys(text) {
    // Trả về danh sách { n, v } theo thứ tự xuất hiện: "1A 2B", "1. A", "3. went"
    const out = [];
    text.split(/[\n\t]/).forEach((cell) => {
      if (!cell.trim()) return;
      const letters = [];
      const rest = cell.replace(/(\d{1,3})\s*[.):\-–]?\s*([A-F])(?![A-Za-z'])/g, (all, n, v) => {
        letters.push({ n: parseInt(n, 10), v });
        return '';
      });
      if (letters.length && !/[A-Za-z]/.test(rest)) {
        out.push(...letters);
        return;
      }
      const re = /(?:^|\s)(\d{1,3})\s*[.):\-–]\s*(.+?)(?=\s+\d{1,3}\s*[.):\-–]\s*\S|\s*$)/g;
      const found = [];
      let m;
      while ((m = re.exec(cell))) found.push({ n: parseInt(m[1], 10), v: m[2].trim() });
      out.push(...(found.length ? found : letters));
    });
    return out;
  }

  function segments(list) {
    let seg = 0;
    let prev = 0;
    return list.map((x) => {
      if (x.n <= prev) seg += 1;
      prev = x.n;
      return Object.assign({ seg }, x);
    });
  }

  function parseVocabLine(line) {
    const cells = line.split('\t').map((c) => c.trim()).filter(Boolean);
    if (cells.length >= 2 && /^[A-Za-z][A-Za-z' ()\-]*$/.test(cells[0]) && cells[0].length <= 40) {
      const ipa = cells.slice(1).find((c) => /^[/[].+[/\]]$/.test(c)) || '';
      const pos = cells.slice(1).find((c) => /^\(?(n|v|adj|adv|np|vp|prep|conj|phr)\.?\)?$/i.test(c)) || '';
      const rest = cells.slice(1).filter((c) => c !== ipa && c !== pos);
      if (rest[0] && (VI.test(rest[0]) || ipa)) return { t: 'vocab', w: cells[0], i: ipa, p: pos.replace(/[().]/g, ''), m: rest[0], x: rest[1] || '' };
    }
    const t = line.replace(/^\s*(?:\d{1,3}\s*[.)]\s*|[-•+*]\s+)/, '').trim();
    const POS_RE = /^\s*\(?\s*(n\.?\s?phr|v\.?\s?phr|phr\.?\s?v|n|v|adj|adv|np|vp|prep|conj|phr)\s*\.?\s*\)/i;
    const cut = t.search(/\s*\(\s*(?:n|v|adj|adv|np|vp|prep|conj|phr)[^)]{0,5}\)|\s*\/[^/]+\/|\s*[:：=–—\t]|\s-\s/i);
    if (cut < 1) return null;
    const word = t.slice(0, cut).trim();
    if (!/^[A-Za-z][A-Za-z' \-]{0,40}$/.test(word) || word.split(' ').length > 5) return null;
    if (/^(note|unit|part|ex|example|page|lesson|exercise|question|answer|key|name|class|[a-f])$/i.test(word)) return null;
    let rest = t.slice(cut);
    let ipa = '';
    let pos = '';
    for (let k = 0; k < 2; k++) {
      const a = rest.match(/^\s*[:：]?\s*(\/[^/]+\/)/);
      if (a && !ipa) {
        ipa = a[1];
        rest = rest.slice(a[0].length);
      }
      const b = rest.match(POS_RE);
      if (b && !pos) {
        pos = b[1].toLowerCase();
        rest = rest.slice(b[0].length);
      }
    }
    rest = rest.replace(/^\s*[:：=\-–—\t]*\s*/, '');
    const parts = rest.split(/\s*\|\s*/);
    if (!parts[0] || !(ipa || pos || VI.test(parts[0]))) return null;
    return { t: 'vocab', w: word, i: ipa, p: pos, m: parts[0], x: parts[1] || '' };
  }

  // Tách từ gốc trong ngoặc ra khỏi câu biến đổi từ
  function splitRoot(text) {
    let q = text.replace(/\s+/g, ' ').trim();
    const m = q.match(/\(\s*([A-Za-z\- ]{2,30})\s*\)\s*\.?$/) || q.match(/\(\s*([A-Z\-]{2,30})\s*\)/) || q.match(/\s([A-Z\-]{3,30})\s*$/);
    if (!m) return { q, r: '' };
    q = q.replace(m[0], m[0].startsWith(' ') && !m[0].includes('(') ? ' ' : '').replace(/\s+/g, ' ').trim();
    return { q, r: m[1].trim().toUpperCase() };
  }

  function parseText(raw) {
    const lines = normalize(raw).split('\n');

    // 1. Tách bảng đáp án ở cuối
    let keyText = '';
    let cut = lines.findIndex((l) => RE_KEY_HEAD.test(l));
    if (cut >= 0 && lines.slice(cut + 1).some((l) => l.trim())) {
      keyText = lines.slice(cut + 1).join('\n');
    } else {
      cut = lines.length;
      for (let i = lines.length - 1; i >= 0; i--) {
        if (!lines[i].trim()) continue;
        const hits = lines[i].match(/\d{1,3}\s*[.):\-–]?\s*[A-F](?![A-Za-z'.)])/g);
        if (hits && hits.length >= 3) cut = i;
        else break;
      }
      keyText = lines.slice(cut).join('\n');
    }
    const body = lines.slice(0, cut);

    // 2. Chia khối theo số câu
    const blocks = [];
    const loose = [];
    let heading = '';
    let cur = null;
    let auto = 0;
    body.forEach((line, i) => {
      if (!line.trim()) return;
      const m = line.match(RE_Q);
      // Câu không đánh số: dòng này là câu hỏi, dòng kế tiếp là các phương án
      const next = body.slice(i + 1).find((x) => x.trim()) || '';
      if (!m && (!cur || findOptions(cur.text)) && !findOptions(line) && /^\s*\*?\(?A\s*[.):]/.test(next) && (line.includes(BLANK) || /\?\s*$/.test(line))) {
        cur = { n: ++auto, text: line, heading };
        blocks.push(cur);
        return;
      }
      if (m) {
        const v = !findOptions(m[2]) && !m[2].includes(BLANK) ? parseVocabLine(line) : null;
        if (v) {
          loose.push(v);
          cur = null;
          return;
        }
        cur = { n: parseInt(m[1], 10), text: m[2], heading };
        auto = cur.n;
        blocks.push(cur);
      } else if (
        !findOptions(line) &&
        !line.includes(BLANK) &&
        (RE_SECTION.test(line) || RE_CAPS.test(line) || (RE_INSTR.test(line) && (!cur || findOptions(cur.text) || cur.text.includes(BLANK))))
      ) {
        heading = line.trim().replace(/^[IVX]{1,4}\s*[.)]\s*/i, '');
        cur = null;
      } else if (cur && !(findOptions(cur.text) && parseVocabLine(line))) {
        cur.text += '\n' + line;
      } else {
        const v = parseVocabLine(line);
        if (v) {
          loose.push(v);
          cur = null;
        } else if (!cur) heading = line.trim();
      }
    });

    // 3. Ghép đáp án theo số câu, tính cả khi mỗi phần đánh số lại từ 1
    const qs = segments(blocks);
    const ks = segments(parseKeys(keyText));
    const sameParts = (qs.length ? qs[qs.length - 1].seg : 0) === (ks.length ? ks[ks.length - 1].seg : 0);
    const keyOf = (q) => {
      const k = ks.find((x) => x.n === q.n && (sameParts ? x.seg === q.seg : ks.filter((y) => y.n === q.n).length === 1 && qs.filter((y) => y.n === q.n).length === 1));
      return k ? k.v : '';
    };

    const items = [];
    qs.forEach((b) => {
      let text = b.text;
      let explain = '';
      let inline = '';
      const ex = text.match(RE_EXPLAIN);
      if (ex) {
        explain = text.slice(ex.index + ex[0].length).replace(/\s+/g, ' ').trim();
        text = text.slice(0, ex.index);
      }
      const ik = text.match(RE_INLINE_KEY);
      if (ik) {
        inline = text.slice(ik.index + ik[0].length).split('\n')[0].trim();
        text = text.slice(0, ik.index);
      }
      const clean = (s) => s.replace(/\s+/g, ' ').trim();
      const marks = findOptions(text);
      if (marks) {
        const o = marks.map((m, i) => clean(text.slice(m.end, i + 1 < marks.length ? marks[i + 1].start : text.length)));
        const star = marks.findIndex((m) => m.star);
        const key = inline || keyOf(b);
        const lm = key.match(/^\(?([A-F])(?![A-Za-z])/);
        let a = star;
        if (a < 0 && lm) a = lm[1].charCodeAt(0) - 65;
        if (a < 0 && key) a = o.findIndex((x) => x.toLowerCase() === key.toLowerCase());
        if (a >= o.length) a = -1;
        const stem = clean(text.slice(0, marks[0].start));
        items.push({ t: 'mcq', q: stem || b.heading || '', o, a, e: explain });
      } else if (text.includes(BLANK) || inline) {
        const part = splitRoot(text);
        const key = inline || keyOf(b);
        items.push({ t: 'fill', q: part.q, r: part.r, a: /^[A-F]$/.test(key) ? '' : key, e: explain });
      } else {
        loose.push(...b.text.split('\n').map(parseVocabLine).filter(Boolean));
      }
    });
    return items.concat(loose);
  }

  /* ------------------------------ Xuất lại dạng chữ, câu lệnh cho Gemini ------------------------------ */
  function itemsToText(items) {
    const out = [];
    let n = 0;
    items.forEach((it) => {
      if (it.t === 'vocab') {
        out.push([it.w, it.p ? '(' + it.p + ')' : '', it.i].filter(Boolean).join(' ') + ': ' + it.m + (it.x ? ' | ' + it.x : ''));
        return;
      }
      n += 1;
      out.push(n + '. ' + it.q + (it.r ? ' (' + it.r + ')' : ''));
      if (it.t === 'mcq') it.o.forEach((o, i) => out.push(LETTERS[i] + '. ' + o));
      const a = it.t === 'mcq' ? LETTERS[it.a] || '' : it.a;
      if (a) out.push('Đáp án: ' + a);
      if (it.e) out.push('Giải thích: ' + it.e);
      out.push('');
    });
    return out.join('\n').trim();
  }

  function geminiPrompt({ kind, count, topic, source }) {
    const formats = {
      mcq:
        'Mỗi câu viết đúng mẫu sau, không thêm gì khác:\n1. Câu hỏi, chỗ trống ghi ____\nA. phương án\nB. phương án\nC. phương án\nD. phương án\nĐáp án: A\nGiải thích: một câu ngắn bằng tiếng Việt',
      fill:
        'Dạng biến đổi từ. Mỗi câu viết đúng mẫu sau, không thêm gì khác:\n1. Câu có chỗ trống ____ (TỪ GỐC VIẾT HOA)\nĐáp án: từ đúng\nGiải thích: một câu ngắn bằng tiếng Việt',
      vocab: 'Mỗi từ viết trên một dòng đúng mẫu sau, không thêm gì khác:\nword (n) /phiên âm IPA/: nghĩa tiếng Việt | An example sentence.'
    };
    return (
      'Bạn là giáo viên tiếng Anh lớp 8 ở Việt Nam. Hãy soạn ' +
      count +
      (kind === 'vocab' ? ' từ vựng' : ' câu hỏi') +
      (topic ? ' về chủ đề "' + topic + '"' : '') +
      ', mức độ lớp 8.\n' +
      (source ? 'Chỉ dựa vào tài liệu ở cuối tin nhắn.\n' : '') +
      'Mỗi câu chỉ có một đáp án đúng. Trải đều đáp án A, B, C, D.\n'.repeat(kind === 'mcq' ? 1 : 0) +
      formats[kind] +
      '\nViết dạng chữ thường, không dùng bảng, không in đậm.' +
      (source ? '\n\nTÀI LIỆU:\n' + source.slice(0, 12000) : '')
    );
  }

  global.ENG8_IMPORT = { BLANK, LETTERS, readFiles, parseText, parseKeys, itemsToText, geminiPrompt };
})(window);
