/* =====================================================================
   ENGINE HỌC TIẾNG VIỆT LỚP 1–5 (KẾT NỐI TRI THỨC VỚI CUỘC SỐNG)
   Hỗ trợ chạy headless trong jsc/Node (root.TiengVietCore) & trình duyệt.
   ===================================================================== */
(function (root) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeText(s) {
    return String(s == null ? '' : s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  /* So câu trả lời gõ tay: không phân biệt hoa thường, bỏ dấu câu, chấp nhận
     cả kiểu gõ dựng sẵn lẫn tổ hợp, cả "hoà" lẫn "hòa" (vị trí dấu thanh). */
  var TONE_MARKS = { '\u0300': 1, '\u0301': 2, '\u0309': 3, '\u0303': 4, '\u0323': 5 };
  function normAnswer(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    if (t.normalize) t = t.normalize('NFD');
    t = t.replace(/[.,!?;:"'“”‘’…()\[\]–—-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!t) return '';
    return t.split(' ').map(function (w) {
      var tone = 0, base = '';
      for (var i = 0; i < w.length; i++) {
        var c = w.charAt(i);
        if (TONE_MARKS[c]) tone = TONE_MARKS[c]; else base += c;
      }
      if (base.normalize) base = base.normalize('NFC');
      return base + (tone ? '#' + tone : '');
    }).join(' ');
  }

  function checkAnswer(item, userAnswer) {
    if (!item) return false;
    if (item.type === 'fill') {
      var u = normAnswer(userAnswer);
      if (!u) return false;
      var ansList = Array.isArray(item.answer) ? item.answer : [item.answer];
      for (var i = 0; i < ansList.length; i++) {
        if (normAnswer(ansList[i]) === u) return true;
      }
      return false;
    }
    if (userAnswer === null || userAnswer === undefined || userAnswer === '') return false;
    return Number(userAnswer) === Number(item.answer);
  }

  function calcStars(correct, total) {
    if (!total || total <= 0) return 0;
    var ratio = correct / total;
    if (ratio >= 0.9) return 3;
    if (ratio >= 0.7) return 2;
    if (ratio >= 0.4) return 1;
    return 0;
  }

  function gradeLesson(lesson, userMap) {
    var items = [];
    if (lesson && Array.isArray(lesson.comprehension)) items = items.concat(lesson.comprehension);
    if (lesson && Array.isArray(lesson.practice)) items = items.concat(lesson.practice);
    var map = userMap || {};
    var correct = 0;
    var details = {};
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var ok = checkAnswer(it, map[it.id]);
      if (ok) correct++;
      details[it.id] = ok;
    }
    var total = items.length;
    return {
      correct: correct,
      total: total,
      stars: calcStars(correct, total),
      details: details
    };
  }

  function sdtGon(s) {
    var d = String(s == null ? '' : s).replace(/\D/g, '');
    if (d.indexOf('84') === 0 && d.length >= 11) d = '0' + d.slice(2);
    return d;
  }

  /* Tài khoản đang đăng nhập (sessionStorage trước, rồi localStorage). Khoá lưu
     tiến độ chỉ dùng số điện thoại, không gắn passcode, nên đổi passcode
     không làm mất tiến độ. */
  function readLogin(storage) {
    var stores = storage ? [storage] : [];
    if (!storage) {
      try { if (typeof sessionStorage !== 'undefined') stores.push(sessionStorage); } catch (e) { }
      try { if (typeof localStorage !== 'undefined') stores.push(localStorage); } catch (e) { }
    }
    for (var i = 0; i < stores.length; i++) {
      try {
        var dn = JSON.parse(stores[i].getItem('toan_dn') || 'null');
        if (dn && dn.sdt) return dn;
      } catch (e) { }
    }
    return null;
  }

  function getStudentKey(storage) {
    var ls = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!ls) return 'guest';
    var dn = readLogin(storage);
    if (dn && dn.sdt) return sdtGon(dn.sdt);
    return 'guest';
  }

  function storageKey(grade, storage) {
    return 'tv_prog_g' + grade + '_' + getStudentKey(storage);
  }

  function mergeProg(a, b) {
    var out = {}, k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      var x = out[k], y = b[k];
      if (!x || Number(y.stars || 0) > Number(x.stars || 0)
        || (Number(y.stars || 0) === Number(x.stars || 0) && Number(y.correct || 0) > Number(x.correct || 0))) out[k] = y;
    }
    return out;
  }

  function loadProgress(grade, storage) {
    var ls = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!ls) return {};
    var key = storageKey(grade, ls);
    var cur = {};
    try { cur = JSON.parse(ls.getItem(key) || '{}') || {}; } catch (e) { cur = {}; }
    /* Bản cũ lưu theo "sđt:passcode" -> gộp sang khoá mới một lần rồi xoá */
    var gon = getStudentKey(storage);
    if (gon !== 'guest') {
      try {
        var keys = [];
        for (var i = 0; i < ls.length; i++) keys.push(ls.key(i));
        var prefix = 'tv_prog_g' + grade + '_';
        var moved = false;
        keys.forEach(function (k) {
          if (!k || k.indexOf(prefix) !== 0 || k.indexOf(':') < 0) return;
          var mid = k.slice(prefix.length, k.indexOf(':'));
          if (sdtGon(mid) !== gon) return;
          try { cur = mergeProg(cur, JSON.parse(ls.getItem(k) || '{}') || {}); } catch (e) { }
          try { ls.removeItem(k); } catch (e) { }
          moved = true;
        });
        if (moved) ls.setItem(key, JSON.stringify(cur));
      } catch (e) { }
    }
    return cur;
  }

  function saveProgress(grade, lessonId, result, storage) {
    var ls = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    if (!ls || !lessonId) return {};
    var cur = loadProgress(grade, ls);
    var prev = cur[lessonId] || {};
    var bestStars = Math.max(Number(prev.stars || 0), Number(result.stars || 0));
    cur[lessonId] = {
      stars: bestStars,
      correct: result.correct,
      total: result.total,
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    try {
      ls.setItem(storageKey(grade, ls), JSON.stringify(cur));
    } catch (e) { }
    return cur;
  }

  var TiengVietCore = {
    normalizeText: normalizeText,
    normAnswer: normAnswer,
    mergeProg: mergeProg,
    checkAnswer: checkAnswer,
    calcStars: calcStars,
    gradeLesson: gradeLesson,
    getStudentKey: getStudentKey,
    loadProgress: loadProgress,
    saveProgress: saveProgress
  };

  root.TiengVietCore = TiengVietCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = TiengVietCore;

  /* ---------- UI Trình duyệt ---------- */
  if (typeof document === 'undefined') return;

  var mount = document.getElementById('tvApp');
  if (!mount) return;

  var IC = {
    speaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>',
    spark: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>',
    clap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8H4z"/><path d="m4 11-.88-2.87a2 2 0 0 1 1.33-2.5l11.48-3.5a2 2 0 0 1 2.5 1.32l.87 2.87L4 11.01z"/><path d="m6.6 4.99 3.38 4.2"/><path d="m11.86 3.38 3.38 4.2"/></svg>',
    bookOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16" /><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" fill="#fbbf24"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    login: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>',
    tia: '<svg viewBox="0 0 28 28" fill="none" stroke="#facc15" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 17 2 15.5"/><path d="M9 10 7 5"/><path d="M16 8.5 19 4"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>'
  };
  function icSpan(name) {
    return '<i class="tv-ic">' + (IC[name] || '') + '</i>';
  }

  var GRADE = Number(mount.getAttribute('data-grade')) || 1;
  var VOLUME = 1;
  var BOOK_CACHE = {};
  var ACTIVE_LESSON = null;
  var USER_ANSWERS = {};
  var GRADED = null;
  var OPT_ORDER = {};   // id câu -> thứ tự hiển thị các phương án (xáo mỗi lần làm bài)

  /* Bật bằng thuộc tính trên #tvApp: data-khoa="1" (cần đăng nhập, khoá khi hết hạn),
     data-kt="1" (bài kiểm tra cuối chủ đề) */
  var CAN_KHOA = mount.getAttribute('data-khoa') === '1';
  var CO_KT = mount.getAttribute('data-kt') === '1';
  var SO_BAI_THU = 30;           // khách chưa đăng nhập được làm thử 30 bài đầu mỗi tập (03/12: 3 → 10; 25/12: 10 → 30)
  var LIEN_HE = { ten: 'Mr Hiền', so: '0941835567' };
  var KT_MD = { soCau: 20, phut: 10 };
  var TK = null;                 // { sdt, pass, tenHs, hanDen, conNgay, gioiTinh }
  var HET_HAN = null;            // { tenHs, hanDen } khi tài khoản đã hết hạn
  var DANG_KIEM_TK = false;      // đang hỏi máy chủ lúc mở trang
  var KT_CFG = {};               // cấu hình kiểm tra từ máy chủ (mã tv1_t1_1 ...)
  var KT = null;                 // bài kiểm tra đang làm: { themeId, themeNo, title, items, phut, endAt, started, graded }
  var KT_TIMER = 0;
  var SEARCH_Q = '';
  var OPEN_THEMES = {};

  /* ===================== ĐỌC MẪU =====================
     Giống Toán 1: xin máy chủ (Apps Script, việc docTieng) giọng Google đã
     thu sẵn thành mp3 lưu trong Drive; câu nào đã thu thì lần sau lấy lại,
     không tốn lượt thu. Máy chủ hỏng / mất mạng thì đọc bằng giọng của máy.
     Văn bản chia thành từng đoạn ≤ 380 chữ (máy chủ nhận tối đa 400). */
  function supportsSpeech() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
  }
  function canSpeak() {
    if (GRADE >= 2) return false;   // 02/12: Lớp 2–5 bỏ phần đọc âm thanh (Nghe đọc mẫu, loa từng đoạn, loa câu hỏi, loa từ ngữ)
    return typeof window !== 'undefined' && (typeof window.Audio === 'function' || supportsSpeech());
  }

  var VI_VOICE = null;
  function pickViVoice() {
    if (!supportsSpeech()) return null;
    var vs = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
    var vi = vs.filter(function (v) { return v.lang && /^vi/i.test(v.lang); });
    return vi.filter(function (v) { return /google/i.test(v.name); })[0]
      || vi.filter(function (v) { return !/compact|eloquence/i.test(v.name); })[0]
      || vi[0] || null;
  }
  if (supportsSpeech()) {
    VI_VOICE = pickViVoice();
    try { window.speechSynthesis.addEventListener('voiceschanged', function () { VI_VOICE = pickViVoice(); }); } catch (e) { }
  }

  // Cách đọc âm khi chữ cái / âm đứng riêng (đọc theo âm như trong lớp 1)
  var AM_DOC = {
    ngh: 'ngờ kép', gh: 'gờ kép', ng: 'ngờ', nh: 'nhờ', ch: 'chờ', kh: 'khờ', ph: 'phờ', th: 'thờ', tr: 'trờ',
    gi: 'di', qu: 'quờ', b: 'bờ', c: 'cờ', d: 'dờ', 'đ': 'đờ', g: 'gờ', h: 'hờ', k: 'ca', l: 'lờ', m: 'mờ',
    n: 'nờ', p: 'pờ', q: 'cu', r: 'rờ', s: 'sờ', t: 'tờ', v: 'vờ', x: 'xờ', 'ă': 'á', 'â': 'ớ'
  };
  var AM_RE = new RegExp('(^|[^0-9A-Za-zÀ-ỹ])(' + Object.keys(AM_DOC).sort(function (a, b) { return b.length - a.length; }).join('|') + ')(?![0-9A-Za-zÀ-ỹ])', 'gi');
  function docAm(s) {
    return String(s).replace(AM_RE, function (m, a, w) { return a + (AM_DOC[w.toLowerCase()] || w); });
  }

  // Bỏ các kí hiệu dấu thanh rời (` ´ ˀ ~), số thứ tự đầu dòng; thơ đọc ngắt theo dòng
  function cleanSpeech(t, isQuestion) {
    var s = String(t == null ? '' : t)
      .replace(/\(\s*[`´ˀ~.^]\s*\)/g, '')
      .replace(/[`´ˀ]/g, '')
      .replace(/(^|\s)~(?=\s|$)/g, ' ')
      .replace(/^\s*\d+\.\s*/, '')
      .replace(/([.,!?;:…])\s*\/\s*/g, '$1 ')
      .replace(/\s*\/\s*/g, ', ')
      .replace(/→/g, ',').replace(/\s*·\s*/g, '. ');
    if (isQuestion) s = s.replace(/…+|\.{3,}/g, ' chỗ trống ');
    return s.replace(/\s{2,}/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
  }
  function chamCau(s) { return /[.!?…"”)]$/.test(s) ? s : s + '.'; }

  // Chia văn bản dài thành đoạn ≤ n chữ, ưu tiên cắt ở cuối câu rồi ở dấu phẩy
  function chiaDoan(s, n) {
    n = n || 380;
    s = String(s || '').trim();
    if (s.length <= n) return s ? [s] : [];
    var cau = (s.match(/[^.!?]+(?:[.!?]+["”)]*|$)/g) || [s]).map(function (x) { return x.trim(); }).filter(Boolean), out = [], cur = '';
    cau.forEach(function (p) {
      while (p.length > n) {
        var k = p.lastIndexOf(', ', n);
        if (k <= 0) k = p.lastIndexOf(' ', n);
        if (k <= 0) k = n;
        if (cur) { out.push(cur); cur = ''; }
        out.push(p.slice(0, k + 1).trim()); p = p.slice(k + 1).trim();
      }
      if (cur && cur.length + p.length + 1 > n) { out.push(cur); cur = p; }
      else cur = (cur ? cur + ' ' : '') + p;
    });
    if (cur) out.push(cur);
    return out;
  }

  var TTS = { kho: {}, dang: {}, tat: false, hong: 0, audio: null, luot: 0 };
  /** Xin mp3 (base64) của một đoạn; null nếu hỏng. Gọi trùng thì dùng chung lần gọi dở. */
  function xinTieng(chu) {
    if (TTS.tat || !chu || !TKHS()) return Promise.resolve(null);
    if (TTS.kho[chu]) return Promise.resolve(TTS.kho[chu]);
    if (TTS.dang[chu]) return TTS.dang[chu];
    var p = goiMayTV('docTieng', { chu: chu }).then(function (d) {
      if (!d || !d.ok || !d.mp3) throw new Error((d && d.loi) || 'không có âm thanh');
      TTS.kho[chu] = d.mp3;
      TTS.hong = 0;
      return d.mp3;
    }).catch(function () {
      // Hỏng ba lần liên tiếp thì coi như mất mạng: chuyển hẳn sang giọng máy
      if (++TTS.hong >= 3) TTS.tat = true;
      return null;
    }).then(function (v) { delete TTS.dang[chu]; return v; });
    TTS.dang[chu] = p;
    return p;
  }

  // Tạo sẵn một thẻ âm thanh và "mở khoá" ngay trong lần chạm (iPhone chỉ cho
  // phát tiếng trên thẻ đã được phát trong lần chạm của người dùng)
  var WAV_IM = null;
  function wavIm() {
    if (WAV_IM) return WAV_IM;
    var n = 800, b = new Uint8Array(44 + n), dv = new DataView(b.buffer);
    function str(o, s) { for (var i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); }
    str(0, 'RIFF'); dv.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
    str(36, 'data'); dv.setUint32(40, n, true);
    for (var i = 0; i < n; i++) b[44 + i] = 128;
    var s = ''; for (var j = 0; j < b.length; j++) s += String.fromCharCode(b[j]);
    WAV_IM = 'data:audio/wav;base64,' + btoa(s);
    return WAV_IM;
  }
  function moKhoaAudio() {
    if (typeof window.Audio !== 'function') return null;
    if (!TTS.audio) TTS.audio = new window.Audio();
    var a = TTS.audio;
    try { a.src = wavIm(); var pr = a.play(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { }
    return a;
  }

  var SPEAK_BTN = null;
  var SPEAK_BTN_HTML = '';
  function resetSpeakBtn() {
    if (SPEAK_BTN) {
      SPEAK_BTN.classList.remove('speaking');
      if (SPEAK_BTN_HTML) SPEAK_BTN.innerHTML = SPEAK_BTN_HTML;
    }
    SPEAK_BTN = null;
    SPEAK_BTN_HTML = '';
  }
  function showSpeechNote(btn) {
    var box = btn && btn.closest ? (btn.closest('.tv-q-card') || btn.closest('.tv-ls-banner')) : null;
    if (!box || box.querySelector('.tv-voice-note')) return;
    var n = document.createElement('div');
    n.className = 'tv-voice-note';
    n.textContent = 'Chưa tải được giọng đọc và máy này cũng chưa có giọng tiếng Việt. Bố mẹ vui lòng đọc giúp bé.';
    box.appendChild(n);
  }

  // Đọc một đoạn bằng giọng của máy (dự phòng)
  function docBangMay(chu, luot, xong, btn) {
    if (!supportsSpeech()) return false;
    if (!VI_VOICE) VI_VOICE = pickViVoice();
    if (!VI_VOICE) return false;
    var u = new window.SpeechSynthesisUtterance(chu);
    u.lang = VI_VOICE.lang || 'vi-VN';
    u.voice = VI_VOICE;
    u.rate = 0.85;
    var daXong = false;
    u.onend = u.onerror = function () { if (daXong) return; daXong = true; if (luot === TTS.luot) xong(); };
    window.speechSynthesis.speak(u);
    return true;
  }

  /** Đọc lần lượt các đoạn; bấm lại đúng nút đang đọc thì dừng */
  function speakChunks(chunks, btn, stopHtml, moiDoan) {
    var same = SPEAK_BTN && SPEAK_BTN === btn;
    stopSpeech();
    if (same) return;
    chunks = (chunks || []).filter(function (c) { return c && /[0-9A-Za-zÀ-ỹ]/.test(c); });
    if (!chunks.length) return;
    TTS.moiDoan = typeof moiDoan === 'function' ? moiDoan : null;
    var luot = TTS.luot;
    var a = moKhoaAudio();
    if (btn) {
      SPEAK_BTN = btn;
      SPEAK_BTN_HTML = btn.innerHTML;
      btn.classList.add('speaking');
      if (stopHtml) btn.innerHTML = stopHtml;
    }
    function het() {
      if (luot !== TTS.luot) return;
      if (TTS.moiDoan) { try { TTS.moiDoan(-1); } catch (e) { } TTS.moiDoan = null; }
      if (SPEAK_BTN === btn) resetSpeakBtn();
    }
    function khongDoc() { showSpeechNote(btn); het(); }
    var i = 0;
    xinTieng(chunks[0]);
    function tiep() {
      if (luot !== TTS.luot) return;
      if (i >= chunks.length) { het(); return; }
      var chu = chunks[i++];
      if (TTS.moiDoan) { try { TTS.moiDoan(i - 1); } catch (e) { } }
      if (chunks[i]) xinTieng(chunks[i]);              // tải trước đoạn sau trong lúc đọc
      xinTieng(chu).then(function (mp3) {
        if (luot !== TTS.luot) return;
        function duPhong() { if (!docBangMay(chu, luot, tiep, btn)) khongDoc(); }
        if (!mp3 || !a) { duPhong(); return; }
        a.onended = function () { if (luot === TTS.luot) tiep(); };
        a.onerror = null;
        a.src = 'data:audio/mpeg;base64,' + mp3;
        var pr;
        try { pr = a.play(); } catch (e) { duPhong(); return; }
        if (pr && pr.catch) pr.catch(function () { if (luot === TTS.luot) duPhong(); });
      });
    }
    tiep();
  }
  function speakText(text, btn, stopHtml) {
    speakChunks(chiaDoan(text), btn, stopHtml);
  }

  function stopSpeech() {
    TTS.luot++;
    if (TTS.moiDoan) { try { TTS.moiDoan(-1); } catch (e) { } TTS.moiDoan = null; }
    if (TTS.audio) { try { TTS.audio.onended = null; TTS.audio.pause(); } catch (e) { } }
    if (supportsSpeech()) { try { window.speechSynthesis.cancel(); } catch (e) { } }
    resetSpeakBtn();
  }

  // Nội dung đọc mẫu của bài: ưu tiên reading.speech (đã chuẩn hoá sẵn trong dữ liệu)
  function lessonSpeech(lesson) {
    var r = lesson.reading || {};
    var parts = [];
    if (Array.isArray(r.doc) && r.doc.length) parts = r.doc.map(function (it) { return it.doc; });
    else if (Array.isArray(r.speech) && r.speech.length) parts = r.speech.slice();
    else {
      if (r.heading) parts.push(chamCau(cleanSpeech(r.heading)));
      if (r.recognitionSentence && lesson.kind === 'lesson') parts.push(chamCau(cleanSpeech(r.recognitionSentence)));
      (r.paragraphs || []).forEach(function (p) { var c = cleanSpeech(p); if (c) parts.push(chamCau(c)); });
    }
    var out = [];
    parts.forEach(function (p) { out = out.concat(chiaDoan(p)); });
    return out;
  }
  function speakLesson(lesson, btn) {
    if (!lesson || !lesson.reading) return;
    speakChunks(lessonSpeech(lesson), btn, icSpan('stop') + '<span>Dừng đọc</span>');
  }

  // Thứ tự hiển thị phương án: câu Đúng/Sai giữ nguyên, câu chọn đáp án thì xáo
  function optOrder(q) {
    var n = (q.options || []).length;
    var base = [];
    for (var i = 0; i < n; i++) base.push(i);
    if (q.type === 'tf' || n < 3) return base;
    var o = OPT_ORDER[q.id];
    if (!o || o.length !== n) {
      o = base.slice();
      for (var k = n - 1; k > 0; k--) {
        var r = Math.floor(Math.random() * (k + 1));
        var t = o[k]; o[k] = o[r]; o[r] = t;
      }
      OPT_ORDER[q.id] = o;
    }
    return o;
  }

  // Câu hỏi đọc thành từng đoạn cố định (đề bài, rồi từng phương án) để mp3
  // đã thu dùng lại được dù thứ tự phương án được xáo
  function questionSpeech(q, num) {
    var out = chiaDoan('Câu ' + num + '. ' + chamCau(docAm(cleanSpeech(q.question, true))));
    if (q.type !== 'fill') {
      var order = optOrder(q);
      for (var k = 0; k < order.length; k++) {
        var o = docAm(cleanSpeech(q.options[order[k]], true)).replace(/[.!?…]+$/, '');
        out.push(String.fromCharCode(65 + k) + '. ' + o + '.');
      }
    }
    return out;
  }

  function flattenLessons(book) {
    var list = [];
    if (!book || !Array.isArray(book.themes)) return list;
    for (var i = 0; i < book.themes.length; i++) {
      var th = book.themes[i];
      var ls = th.lessons || [];
      for (var j = 0; j < ls.length; j++) {
        list.push({ lesson: ls[j], themeId: th.id });
      }
    }
    return list;
  }

  function pickDefaultLesson(book) {
    var flat = flattenLessons(book);
    for (var i = 0; i < flat.length; i++) {
      if (flat[i].lesson.ready) return flat[i].lesson;
    }
    return flat.length ? flat[0].lesson : null;
  }

  function findThemeOfLesson(book, lessonId) {
    if (!book || !Array.isArray(book.themes) || !lessonId) return null;
    for (var i = 0; i < book.themes.length; i++) {
      var lsList = book.themes[i].lessons || [];
      for (var j = 0; j < lsList.length; j++) {
        if (lsList[j].id === lessonId) return book.themes[i].id;
      }
    }
    return null;
  }

  function findLessonById(book, id) {
    if (!book || !Array.isArray(book.themes) || !id) return null;
    for (var i = 0; i < book.themes.length; i++) {
      var lsList = book.themes[i].lessons || [];
      for (var j = 0; j < lsList.length; j++) {
        if (lsList[j].id === id) return lsList[j];
      }
    }
    return null;
  }

  function fetchBook(grade, vol) {
    var key = grade + '-' + vol;
    if (BOOK_CACHE[key]) return Promise.resolve(BOOK_CACHE[key]);
    return fetch('/tieng-viet/lop-' + grade + '-tap-' + vol + '.json')
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        BOOK_CACHE[key] = data;
        return data;
      });
  }

  function starsStr(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < n ? '★' : '☆';
    return s;
  }

  /* Trình bày văn bản đọc:
     - Tự động tách thơ chứa " / " thành các dòng thơ ngay ngắn trong khung sách kem
     - Tự động định dạng các mục đánh số (1. Nhận biết: ..., 2. Đọc âm: ...) thành thẻ hoạt động gọn đẹp */
  function renderReadingBody(paragraphs) {
    if (!Array.isArray(paragraphs) || !paragraphs.length) return '';
    var hasNumbered = /^\d+\.\s*[^:]{2,40}:/.test(String(paragraphs[0]).trim());
    if (hasNumbered) {
      return '<div class="tv-act-list">' + paragraphs.map(function (p) {
        var m = /^\s*\d+\.\s*([^:]{2,40}):\s*(.*)$/.exec(String(p));
        if (!m) return '<div class="tv-act-item tv-act-cont"><span class="tv-act-text">' + esc(p) + '</span></div>';
        return '<div class="tv-act-item"><span class="tv-act-badge">' + esc(m[1].trim()) + '</span><span class="tv-act-text">' + esc(m[2].trim()) + '</span></div>';
      }).join('') + '</div>';
    }

    var blocks = [];
    for (var i = 0; i < paragraphs.length; i++) {
      var raw = String(paragraphs[i] || '').trim();
      if (!raw) continue;
      if (raw.indexOf(' / ') >= 0) {
        var author = '';
        var clean = raw.replace(/\s*\(([^()]{2,50})\)\s*$/, function (_, a) {
          author = a.trim();
          return '';
        });
        var lines = clean.split(/\s*\/\s*/).filter(Boolean);
        blocks.push('<div class="tv-stanza">' + lines.map(esc).join('<br>') + (author ? '<div class="tv-poem-author">— ' + esc(author) + '</div>' : '') + '</div>');
      } else {
        blocks.push('<p class="tv-prose">' + esc(raw) + '</p>');
      }
    }
    return '<div class="tv-book-page">' + blocks.join('') + '</div>';
  }

  function renderQuestions(secId, secNum, secClass, title, badge, badgeCls, items) {
    if (!Array.isArray(items) || !items.length) return '';
    var html = '<section class="tv-section ' + secClass + '" id="' + secId + '">'
      + '<div class="tv-section-title"><h3><span class="tv-sec-num">' + secNum + '</span>' + esc(title) + '</h3>'
      + '<span class="tv-ls-tag ' + badgeCls + '">' + esc(badge) + '</span></div>'
      + '<div class="tv-q-list">';
    for (var i = 0; i < items.length; i++) {
      var q = items[i];
      var cls = 'tv-q-card';
      if (GRADED && GRADED.details && GRADED.details[q.id] !== undefined) {
        cls += GRADED.details[q.id] ? ' correct' : ' wrong';
      }
      html += '<div class="' + cls + '" data-qid="' + esc(q.id) + '">'
        + '<div class="tv-q-stem">'
        + (canSpeak() ? '<button type="button" class="tv-q-spk" data-spk-q="' + esc(q.id) + '" data-spk-n="' + (i + 1) + '" aria-label="Nghe đọc câu ' + (i + 1) + '" title="Nghe đọc câu hỏi và các phương án">' + IC.speaker + '</button>' : '')
        + '<span>' + (q._src ? '<small class="tv-q-src">' + esc(q._src) + '</small>' : '') + 'Câu ' + (i + 1) + ': ' + esc(q.question)
        + (q.needs === 'ke-chuyen' ? ' <em class="tv-need" title="Truyện kể in trong sách giáo viên. Nhờ thầy cô hoặc bố mẹ kể cho bé nghe trước.">Nghe kể chuyện trước</em>' : '')
        + (q.needs === 'sgk' ? ' <em class="tv-need" title="Câu này cần xem sách giáo khoa giấy.">Cần sách giáo khoa</em>' : '')
        + '</span></div>';
      if (q.type === 'fill') {
        var val = USER_ANSWERS[q.id] != null ? USER_ANSWERS[q.id] : '';
        html += '<div class="tv-fill-row"><input class="tv-fill-in" type="text" data-fill="' + esc(q.id) + '" value="' + esc(val) + '" placeholder="Nhập câu trả lời của bé…"></div>';
      } else {
        html += '<div class="tv-opts">';
        var opts = q.options || [];
        var order = optOrder(q);
        for (var oi = 0; oi < order.length; oi++) {
          var j = order[oi];
          var oCls = 'tv-opt';
          var picked = USER_ANSWERS[q.id] !== undefined && Number(USER_ANSWERS[q.id]) === j;
          if (GRADED) {
            if (j === Number(q.answer)) oCls += ' is-right';
            else if (picked) oCls += ' is-wrong';
          } else if (picked) {
            oCls += ' picked';
          }
          html += '<button type="button" class="' + oCls + '" data-opt-q="' + esc(q.id) + '" data-opt-i="' + j + '">'
            + '<span class="tv-opt-k">' + String.fromCharCode(65 + oi) + '</span>'
            + '<span>' + esc(opts[j]) + '</span></button>';
        }
        html += '</div>';
      }
      html += '<div class="tv-q-actions">'
        + (q.hint ? '<button type="button" class="tv-hint-btn" data-hint-q="' + esc(q.id) + '">' + icSpan('bulb') + '<span>Gợi ý</span></button>' : '')
        + '</div>'
        + (q.hint ? '<div class="tv-hint-box" id="hint-' + esc(q.id) + '" hidden>' + esc(q.hint) + '</div>' : '')
        + (GRADED && q.explanation ? '<div class="tv-exp-box"><b>Giải thích:</b> ' + esc(q.explanation) + '</div>' : '')
        + '</div>';
    }
    html += '</div></section>';
    return html;
  }

  /* ===================== TÀI KHOẢN HỌC SINH ===================== */
  function TKHS() { return (typeof window !== 'undefined' && window.TaiKhoanHS) || null; }
  function goiMayTV(viec, du) {
    var api = TKHS();
    if (!api) return Promise.reject(new Error('Chưa tải được mô-đun tài khoản'));
    return api.goiMay(null, viec, du);
  }
  function ngayVN(han) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(han || '').trim());
    return m ? m[3] + '/' + m[2] + '/' + m[1] : String(han || '');
  }
  function soNgayCon(han) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(han || '').trim());
    if (!m) return null;
    var d = new Date();
    var homNay = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - homNay) / 86400000);
  }

  /* Được làm bài hay không: đã đăng nhập còn hạn, hoặc khách làm thử vài bài đầu */
  function laBaiThu(lessonId) {
    var flat = flattenLessons(BOOK_CACHE[GRADE + '-' + VOLUME]);
    for (var i = 0; i < flat.length && i < SO_BAI_THU; i++) if (flat[i].lesson.id === lessonId) return true;
    return false;
  }
  function duocLamBai(lessonId) {
    if (!CAN_KHOA) return true;
    if (HET_HAN) return false;
    if (TK) return true;
    return laBaiThu(lessonId);
  }

  function nhanTaiKhoan(sdt, pass, d) {
    HET_HAN = null;
    TK = { sdt: sdt, pass: pass, tenHs: d.tenHs || '', hanDen: d.hanDen || '', conNgay: d.conNgay, gioiTinh: d.gioiTinh || '' };
    KT_CFG = d.kt || {};
    var td = d.tienDoTV;
    if (td && Array.isArray(td.ngayHoc)) BST.ngayHoc = td.ngayHoc.slice();
    if (td && td.ok) {
      var server = {};
      var k;
      for (k in td.bai) if (Object.prototype.hasOwnProperty.call(td.bai, k)) server[k] = td.bai[k];
      for (k in td.kt) if (Object.prototype.hasOwnProperty.call(td.kt, k)) server[k] = td.kt[k];
      var local = loadProgress(GRADE);
      var gop = mergeProg(local, server);
      try { localStorage.setItem(storageKey(GRADE), JSON.stringify(gop)); } catch (e) { }
      /* Bài học trên máy này mà máy chủ chưa có (hoặc ít sao hơn) thì đẩy lên, tối đa 30 bài */
      var day = [];
      for (k in local) {
        if (!Object.prototype.hasOwnProperty.call(local, k)) continue;
        var sv = server[k];
        if (!sv || Number(local[k].stars || 0) > Number(sv.stars || 0)) day.push(k);
      }
      day.slice(0, 30).forEach(function (id) {
        var r = local[id];
        goiMayTV('luuTienDoTV', {
          sdt: sdt, pass: pass, lop: GRADE, tap: 0, maBai: id, tenBai: '', loai: id.indexOf('kt-') === 0 ? 'kt' : 'bai',
          soDung: r.correct || 0, tongCau: r.total || 0, soSao: r.stars || 0
        }).catch(function () { });
      });
    }
  }

  function dangXuat() {
    try { sessionStorage.removeItem('toan_dn'); } catch (e) { }
    try { localStorage.removeItem('toan_dn'); } catch (e) { }
    try { localStorage.removeItem('gc_hoc_sinh'); } catch (e) { }
    TK = null; HET_HAN = null; KT_CFG = {};
    BST.ngayHoc = [];
    huyKT();
    USER_ANSWERS = {}; GRADED = null; OPT_ORDER = {};
    renderApp();
  }

  /* Máy đã nhớ đăng nhập: nút tài khoản báo "đang vào" rồi tự vào, lời chào nhỏ. Hết hạn: nút đỏ và hộp gia hạn
     (một lần mỗi phiên). Máy chủ từ chối: quên thông tin đã nhớ, mở hộp đăng nhập kèm lời báo. Mất mạng: học như khách.
     13/12: mọi lớp có tài khoản; lớp 3–5 không khoá bài, đăng nhập để lưu sao trên mọi máy. */
  function kiemTaiKhoanLucMo() {
    var dn = readLogin();
    var api = TKHS();
    if (!dn || !dn.pass || !api) return Promise.resolve();
    DANG_KIEM_TK = true;
    return goiMayTV('dangNhapHoc', { sdt: dn.sdt, pass: dn.pass, lop: GRADE, can: 'tv' }).then(function (d) {
      if (d && d.ok && d.hetHan) {
        HET_HAN = { tenHs: d.tenHs || '', hanDen: d.hanDen || '', gioiTinh: d.gioiTinh || '', sdt: dn.sdt };
        if (api.baoHetHanMotLan) api.baoHetHanMotLan(d, dn.sdt);
      } else if (d && d.ok) {
        nhanTaiKhoan(dn.sdt, dn.pass, d);
        if (api.chaoBe) api.chaoBe(d.tenHs);
      } else if (d) {
        try { sessionStorage.removeItem('toan_dn'); } catch (e) { }
        try { localStorage.removeItem('toan_dn'); } catch (e) { }
        DANG_KIEM_TK = false;
        moHopDangNhap(false, dn.sdt, d.loi || 'Cần đăng nhập lại (passcode đã thay đổi)');
      }
    }).catch(function () { }).then(function () { DANG_KIEM_TK = false; });
  }

  function luuLenMay(id, ten, loai, res) {
    if (!TK) return;
    goiMayTV('luuTienDoTV', {
      sdt: TK.sdt, pass: TK.pass, lop: GRADE, tap: VOLUME, maBai: id, tenBai: ten, loai: loai,
      soDung: res.correct, tongCau: res.total, soSao: res.stars
    }).then(function (d) {
      if (d && d.hetHan) { HET_HAN = { tenHs: TK.tenHs, hanDen: d.hanDen || TK.hanDen, gioiTinh: TK.gioiTinh, sdt: TK.sdt }; renderApp(); }
    }).catch(function () { });
  }

  /* 13/12: thẻ tài khoản ở cột trái đã thay bằng nút tài khoản chung ở đầu trang (veNutTKTV) */
  function tienDoTVHtml() {
    var book = BOOK_CACHE[GRADE + '-' + VOLUME];
    if (!book) return '';
    var flat = flattenLessons(book), prog = loadProgress(GRADE), xong = 0, sao = 0;
    flat.forEach(function (fl) { if (prog[fl.id]) { xong++; sao += Number(prog[fl.id].stars || 0); } });
    return 'Tiếng Việt ' + GRADE + ' · Tập ' + VOLUME + ': <b>' + xong + '/' + flat.length + ' bài</b> · <b>★ ' + sao + '</b>';
  }
  /* Nút tài khoản góc phải đầu trang (nút chung TaiKhoanHS), đặt trong .tv-top-in trước nút menu điện thoại */
  function veNutTKTV() {
    var api = TKHS();
    if (!api || !api.veNutTK || typeof document === 'undefined') return;
    var nut = document.getElementById('tvNutTK');
    if (!nut) {
      var dau = document.querySelector('.tv-top-in');
      if (!dau) return;
      nut = document.createElement('button');
      nut.id = 'tvNutTK';
      var menu = dau.querySelector('.mdt-nut');
      if (menu) dau.insertBefore(nut, menu); else dau.appendChild(nut);
      nut.onclick = moTaiKhoanTV;
    }
    var nho = DANG_KIEM_TK ? readLogin() : null;
    var tk = HET_HAN ? { tenHs: HET_HAN.tenHs, gioiTinh: HET_HAN.gioiTinh || (TK && TK.gioiTinh), hanDen: HET_HAN.hanDen, hetHan: true }
      : TK ? { tenHs: TK.tenHs, gioiTinh: TK.gioiTinh, hanDen: TK.hanDen, conNgay: TK.conNgay }
      : nho ? (function () { var t = api.tenDaNho(nho.sdt); t.dangVao = true; return t; })() : null;
    api.veNutTK(nut, tk, { thu: CAN_KHOA ? 'Học thử ' + SO_BAI_THU + ' bài/tập' : '' });
  }
  function moTaiKhoanTV() {
    var api = TKHS();
    if (!api || DANG_KIEM_TK) return;
    if (!TK && !HET_HAN) { moHopDangNhap(false); return; }
    var dn = readLogin() || {};
    var sdt = (TK && TK.sdt) || (HET_HAN && HET_HAN.sdt) || dn.sdt || '';
    var c = api.tenDaNho(sdt);
    if (HET_HAN) {
      api.moBangTK({ tk: { sdt: sdt, tenHs: HET_HAN.tenHs, tenPh: c.tenPh, email: c.email, gioiTinh: HET_HAN.gioiTinh || c.gioiTinh, hanDen: HET_HAN.hanDen, hetHan: true }, onDangXuat: dangXuat });
      return;
    }
    api.moBangTK({
      tk: { sdt: TK.sdt, tenHs: TK.tenHs, tenPh: c.tenPh, email: c.email, gioiTinh: TK.gioiTinh, hanDen: TK.hanDen, conNgay: TK.conNgay },
      tienDo: tienDoTVHtml(),
      onCapNhat: function () {
        api.moCapNhatThongTin({
          sdt: TK.sdt, pass: TK.pass, tenPh: c.tenPh, tenHs: TK.tenHs, email: c.email,
          onThanhCong: function (d) { TK.tenHs = d.tenHs || TK.tenHs; veNutTKTV(); moTaiKhoanTV(); }
        });
      },
      onDoiPass: function () {
        api.moDoiPasscode({ sdt: TK.sdt, pass: TK.pass, tenHs: TK.tenHs, onThanhCong: function (p) { TK.pass = p; } });
      },
      onDangXuat: dangXuat
    });
  }

  /* Thẻ khoá thay cho phần câu hỏi */
  function theKhoaHtml(loai) {
    var tkApi = TKHS();
    var kt = loai === 'kt';
    if (tkApi && tkApi.htmlTheMoi) {
      /* Thẻ trong trang dùng chung mọi môn (TaiKhoanHS.htmlTheMoi, cùng kiểu thẻ mời của Toán) */
      if (HET_HAN) {
        return tkApi.htmlTheMoi({
          kieu: 'het', tieuDe: '⏰ Hết hạn sử dụng',
          loi: 'Tài khoản của bé <b>' + esc(HET_HAN.tenHs) + '</b> đã hết hạn'
            + (HET_HAN.hanDen ? ' từ sau ngày <b>' + esc(ngayVN(HET_HAN.hanDen)) + '</b>' : '')
            + '. Bé vẫn đọc bài được; để ' + (kt ? 'làm bài kiểm tra' : 'làm bài tập') + ' và lưu sao, phụ huynh liên hệ <b>'
            + esc(LIEN_HE.ten) + ' – ' + esc(LIEN_HE.so) + '</b> để gia hạn.',
          nutHtml: '<a class="tkn-moi-goi" href="tel:' + LIEN_HE.so + '" target="_top">📞 Gọi ' + LIEN_HE.so + ' để gia hạn</a>'
        });
      }
      return tkApi.htmlTheMoi({
        tieuDe: '🔒 ' + (kt ? 'Đăng ký để làm bài kiểm tra' : 'Đăng ký để làm bài tập'),
        nhan: 'Học thử ' + SO_BAI_THU + ' bài/tập',
        loi: kt ? 'Bài kiểm tra cuối chủ đề dành cho bé đã đăng ký. Đăng ký cho con (hoàn toàn miễn phí) để làm bài kiểm tra, bài tập của mọi bài và lưu sao trên mọi máy.'
          : 'Khách được làm bài tập thử <b>' + SO_BAI_THU + ' bài đầu</b> mỗi tập, còn bài đọc thì xem được tất cả. Đăng ký cho con (hoàn toàn miễn phí) để làm bài tập của mọi bài và lưu sao trên mọi máy.',
        attrDk: ' data-mo-dk="1"', attrDn: ' data-mo-dn="1"'
      });
    }
    if (HET_HAN) {
      return '<div class="tv-lock"><b>Tài khoản của bé ' + esc(HET_HAN.tenHs) + ' đã hết hạn ngày ' + esc(ngayVN(HET_HAN.hanDen)) + '.</b>'
        + '<p>Bé vẫn đọc được bài. Để làm bài tập, chấm điểm và lưu sao, bố mẹ vui lòng liên hệ ' + esc(LIEN_HE.ten) + ' để gia hạn.</p>'
        + '<div class="tv-lock-act"><a class="tv-btn primary" href="tel:' + LIEN_HE.so + '" target="_top">Gọi ' + LIEN_HE.so + '</a></div></div>';
    }
    return '<div class="tv-lock"><b>' + (loai === 'kt' ? 'Đăng nhập để làm bài kiểm tra cuối chủ đề.' : 'Đăng nhập để làm bài tập của bài này.') + '</b>'
      + '<p>Khách được làm thử ' + SO_BAI_THU + ' bài đầu mỗi tập. Đăng nhập để làm tất cả bài, chấm điểm và lưu sao trên mọi máy.</p>'
      + '<div class="tv-lock-act"><button type="button" class="tv-btn primary" data-mo-dn="1">Đăng nhập</button>'
      + '<button type="button" class="tv-btn" data-mo-dk="1">Đăng ký học</button></div></div>';
  }

  /* Hộp đăng nhập / đăng ký */
  function luaChonDangNhapTV() {
    var api = TKHS();
    var xong = function (sdt, pass, d) {
      if (d.hetHan) { HET_HAN = { tenHs: d.tenHs || '', hanDen: d.hanDen || '', gioiTinh: d.gioiTinh || '', sdt: sdt }; TK = null; }
      else nhanTaiKhoan(sdt, pass, d);
      USER_ANSWERS = {}; GRADED = null;
      renderApp();
    };
    return {
      lop: GRADE, can: 'tv',
      onHetHan: function (d, sdt, pass) { if (sdt && api && api.ghiTen) api.ghiTen(sdt, d); xong(sdt || '', pass || '', d); },
      onThanhCong: function (sdt, pass, d) { xong(sdt, pass, d); }
    };
  }
  function moHopDangNhap(dangKy, sdtSan, loiNhan) {
    /* Hộp đăng nhập / đăng ký dùng chung mọi môn (TaiKhoanHS.moDangNhapHS trong tai-khoan-hs.js, theo mẫu trang chủ) */
    var api = TKHS();
    if (!api || !api.moDangNhapHS) return;
    var o = luaChonDangNhapTV();
    o.dangKy = !!dangKy; o.sdtSan = sdtSan; o.loiNhan = loiNhan;
    api.moDangNhapHS(o);
  }
  /* Hộp mời đăng ký dùng chung mọi môn (TaiKhoanHS.moiDangKy): khách mở bài tập ngoài phần học thử
     hoặc bài kiểm tra cuối chủ đề */
  function moiDangKyTV(loai) {
    var api = TKHS();
    if (!api || !api.moiDangKy) { moHopDangNhap(true); return; }
    var kt = loai === 'kt';
    api.moiDangKy({
      tieuDe: kt ? 'Đăng ký để làm bài kiểm tra' : 'Đăng ký để học tiếp',
      loi: kt ? 'Bài kiểm tra cuối chủ đề dành cho bé đã đăng ký. Đăng ký cho con (hoàn toàn miễn phí) để làm bài kiểm tra, bài tập của mọi bài và lưu sao trên mọi máy.'
        : 'Khách được làm bài tập thử <b>' + SO_BAI_THU + ' bài đầu</b> mỗi tập. Đăng ký cho con (hoàn toàn miễn phí) để làm bài tập của mọi bài và lưu sao trên mọi máy.',
      dangNhap: luaChonDangNhapTV()
    });
  }

  /* ===================== KIỂM TRA CUỐI CHỦ ĐỀ ===================== */
  function ktKhoa(book, themeIdx) { return 'tv' + GRADE + '_t' + VOLUME + '_' + (themeIdx + 1); }
  function ktId(themeId) { return 'kt-' + themeId; }
  function ktCauHinh(themeIdx) {
    var c = KT_CFG[ktKhoa(null, themeIdx)];
    return { soCau: (c && Number(c.soCau)) || KT_MD.soCau, phut: (c && Number(c.phut)) || KT_MD.phut };
  }
  function tronMang(a) {
    for (var k = a.length - 1; k > 0; k--) { var r = Math.floor(Math.random() * (k + 1)); var t = a[k]; a[k] = a[r]; a[r] = t; }
    return a;
  }
  /* Lấy câu đều từ các bài trong chủ đề, bỏ câu cần nghe kể chuyện / cần sách giấy */
  function taoDeKT(theme, soCau) {
    var nhom = [];
    (theme.lessons || []).forEach(function (l) {
      if (!l.ready) return;
      var ds = (l.comprehension || []).concat(l.practice || []).filter(function (q) { return !q.needs; });
      if (!ds.length) return;
      nhom.push(tronMang(ds.map(function (q) {
        var c = JSON.parse(JSON.stringify(q));
        c.id = l.id + '__' + q.id;
        c._src = l.displayNo + ': ' + l.title;
        return c;
      })));
    });
    tronMang(nhom);
    var out = [];
    var con = true;
    while (out.length < soCau && con) {
      con = false;
      for (var i = 0; i < nhom.length && out.length < soCau; i++) {
        if (nhom[i].length) { out.push(nhom[i].shift()); con = true; }
      }
    }
    return tronMang(out);
  }
  function moKT(themeId) {
    var bk = BOOK_CACHE[GRADE + '-' + VOLUME];
    var idx = -1;
    for (var i = 0; i < bk.themes.length; i++) if (bk.themes[i].id === themeId) idx = i;
    if (idx < 0) return;
    stopSpeech();
    huyKT();
    var th = bk.themes[idx];
    var cfg = ktCauHinh(idx);
    KT = { themeId: themeId, themeIdx: idx, title: th.title, soCau: cfg.soCau, phut: cfg.phut, items: [], started: false, endAt: 0 };
    ACTIVE_LESSON = null;
    USER_ANSWERS = {}; GRADED = null; OPT_ORDER = {};
    if (typeof datLaiQuiz === 'function') datLaiQuiz();
    OPEN_THEMES[themeId] = true;
    renderApp();
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { }
  }
  function batDauKT() {
    var bk = BOOK_CACHE[GRADE + '-' + VOLUME];
    KT.items = taoDeKT(bk.themes[KT.themeIdx], KT.soCau);
    KT.started = true;
    KT.endAt = Date.now() + KT.phut * 60000;
    USER_ANSWERS = {}; GRADED = null; OPT_ORDER = {};
    clearInterval(KT_TIMER);
    KT_TIMER = setInterval(tickKT, 1000);
    renderApp();
  }
  function tickKT() {
    if (!KT || !KT.started || GRADED) { clearInterval(KT_TIMER); return; }
    var con = Math.max(0, Math.round((KT.endAt - Date.now()) / 1000));
    var el = document.getElementById('tvKtClock');
    if (el) {
      el.textContent = String(Math.floor(con / 60)).padStart(2, '0') + ':' + String(con % 60).padStart(2, '0');
      el.classList.toggle('gap', con <= 60);
    }
    if (con <= 0) nopKT(true);
  }
  function nopKT(hetGio) {
    if (!KT || GRADED) return;
    clearInterval(KT_TIMER);
    stopSpeech();
    GRADED = gradeLesson({ comprehension: KT.items, practice: [] }, USER_ANSWERS);
    GRADED.hetGio = !!hetGio;
    saveProgress(GRADE, ktId(KT.themeId), GRADED);
    luuLenMay(ktId(KT.themeId), 'Kiểm tra: ' + KT.title, 'kt', GRADED);
    ghiThanhTich(GRADED);
    renderApp();
  }
  function huyKT() {
    clearInterval(KT_TIMER);
    KT = null;
  }

  function stageKTHtml(prog) {
    var p = prog[ktId(KT.themeId)];
    var html = '<div class="tv-stage">'
      + '<div class="tv-ls-banner tv-kt-banner"><div class="tv-ls-header"><div>'
      + '<span class="tv-ls-tag">Kiểm tra cuối chủ đề</span>'
      + '<h2>' + esc(KT.title) + '</h2>'
      + '<p>' + KT.soCau + ' câu · ' + KT.phut + ' phút. Câu hỏi lấy ngẫu nhiên từ các bài trong chủ đề. Hết giờ, bài tự nộp.'
      + (p ? ' Kết quả cao nhất: ' + starsStr(p.stars) + ' (' + p.correct + '/' + p.total + ' câu).' : '') + '</p></div></div></div>';
    if (CAN_KHOA && (HET_HAN || !TK)) return html + theKhoaHtml('kt') + '</div>';
    if (!KT.started) {
      return html + '<div class="tv-kt-start"><button type="button" class="tv-btn primary" id="tvKtStart">Bắt đầu làm bài</button></div></div>';
    }
    if (!GRADED) {
      html += '<div class="tv-kt-bar"><span>Thời gian còn lại</span><b id="tvKtClock">'
        + String(KT.phut).padStart(2, '0') + ':00</b></div>';
    }
    html += renderQuestions('sec-kt', '✓', 's-comp', 'Bài kiểm tra', KT.items.length + ' câu', 'green', KT.items);
    html += '<div class="tv-score-bar"><div class="tv-score-res">'
      + (GRADED
        ? (GRADED.hetGio ? 'Hết giờ, bài đã tự nộp. ' : '') + 'Kết quả: ' + GRADED.correct + '/' + GRADED.total + ' câu đúng · ' + starsStr(GRADED.stars)
        : 'Làm xong thì bấm Nộp bài nhé!')
      + '</div><div class="tv-ls-tools">'
      + (GRADED
        ? '<button type="button" class="tv-btn primary" id="tvKtAgain">' + icSpan('refresh') + '<span>Làm bài khác</span></button>'
        : '<button type="button" class="tv-btn primary" id="tvKtSubmit">' + icSpan('spark') + '<span>Nộp bài</span></button>')
      + '</div></div></div>';
    if (!GRADED) setTimeout(tickKT, 0);
    return html;
  }

  /* ===================== LUỒNG HỌC THEO VIDEO (Lớp 1, 01/12) =====================
     Giống Tiếng Anh 1: mỗi bài có 2 tab
       1. Video bài giảng (YouTube, chỉ tải trình phát khi bé bấm ▶) + bài đọc, nghe đọc mẫu ngay dưới video
       2. Bài tập: từng câu một, chấm tròn tiến độ, chọn xong báo đúng/sai ngay,
          hết bài ra màn kết quả 3 sao → Làm lại / Xem lại video / Bài tiếp theo
     Bật bằng data-flow="video" trên #tvApp. Lớp 2–5 giữ luồng cũ. */
  var FLOW = mount.getAttribute('data-flow') === 'video';
  if (FLOW && document.body) document.body.classList.add('tv-flow-on');
  var TAB = 'video';                    // 'video' | 'baitap'
  var VID_IDX = 0;                      // video đang chọn trong bài (bài có nhiều video)
  var QZ = { i: 0, xong: {}, hen: 0 };  // câu đang làm, kết quả từng câu đã trả lời
  var YTP = null;                       // trình phát YouTube hiện tại
  var YT_NAP = { dang: false, cho: [] };

  function dsVideo(ls) { return (ls && Array.isArray(ls.videos)) ? ls.videos : []; }
  function dsCau(ls) { return ((ls && ls.comprehension) || []).concat((ls && ls.practice) || []); }
  function anhBia(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }

  function datLaiQuiz() {
    if (QZ.hen) clearTimeout(QZ.hen);
    QZ = { i: 0, xong: {}, hen: 0 };
  }
  function ytHuy() {
    if (YTP && YTP.destroy) { try { YTP.destroy(); } catch (e) { } }
    YTP = null;
  }
  function ytDung() {
    if (YTP && YTP.pauseVideo) { try { YTP.pauseVideo(); } catch (e) { } }
  }

  // Nạp thư viện YouTube một lần, gọi cb khi sẵn sàng
  function napYT(cb, loi) {
    if (window.YT && window.YT.Player) { cb(); return; }
    YT_NAP.cho.push(cb);
    if (YT_NAP.dang) return;
    YT_NAP.dang = true;
    var cu = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof cu === 'function') { try { cu(); } catch (e) { } }
      var ds = YT_NAP.cho; YT_NAP.cho = [];
      ds.forEach(function (f) { f(); });
    };
    var s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.onerror = function () {
      YT_NAP.dang = false; YT_NAP.cho = []; s.remove();
      if (loi) loi();
    };
    document.head.appendChild(s);
  }

  // Âm báo đúng / sai ngắn bằng Web Audio (không tải tệp)
  var AC = null;
  function amBao(dung) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      var t = AC.currentTime;
      var notes = dung ? [660, 880] : [330, 247];
      notes.forEach(function (f, k) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = dung ? 'triangle' : 'sine';
        o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t + k * 0.13);
        g.gain.exponentialRampToValueAtTime(0.18, t + k * 0.13 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.13 + 0.22);
        o.connect(g); g.connect(AC.destination);
        o.start(t + k * 0.13); o.stop(t + k * 0.13 + 0.25);
      });
    } catch (e) { }
  }

  function chuDocHtml(t) {
    t = String(t || '');
    if (t.indexOf(' / ') >= 0) {
      var tg = '';
      var c = t.replace(/\s*\(([^()]{2,60})\)\s*$/, function (_, a) { tg = a.trim(); return ''; });
      return '<div class="tv-stanza">' + c.split(/\s*\/\s*/).filter(Boolean).map(esc).join('<br>') + (tg ? '<div class="tv-poem-author">— ' + esc(tg) + '</div>' : '') + '</div>';
    }
    return esc(t);
  }

  function phanDocHtml(cur) {
    var r = cur.reading || {};
    var coDoc = Array.isArray(r.doc) && r.doc.length;
    var h = '<section class="tv-section s-read tv-flow-read" id="sec-read">'
      + '<div class="tv-section-title"><h3><span class="tv-sec-num">' + IC.book + '</span>Bài đọc trong sách</h3>'
      + (canSpeak() ? '<button type="button" class="tv-btn blue tv-btn-sm" id="tvSpeakBtn">' + icSpan('speaker') + '<span>Nghe đọc mẫu</span></button>' : '')
      + '</div>';
    if (Array.isArray(r.phonics) && r.phonics.length) {
      h += '<div class="tv-phonics-row">' + r.phonics.map(function (ph) { return '<span class="tv-phonic-chip">' + esc(ph) + '</span>'; }).join('') + '</div>';
    }
    if (coDoc) {
      // Mỗi đoạn hiện đúng chữ trong sách; "Nghe đọc mẫu" đọc lần lượt đúng các đoạn này (đoạn đang đọc được tô sáng)
      h += '<div class="tv-doc-list">' + r.doc.map(function (it, k) {
        return '<div class="tv-doc-it" data-doc="' + k + '">'
          + '<div class="tv-doc-top">' + (it.nhan ? '<span class="tv-act-badge">' + esc(it.nhan) + '</span>' : '<span></span>')
          + (canSpeak() ? '<button type="button" class="tv-doc-spk" data-doc-spk="' + k + '" aria-label="Nghe đọc đoạn này" title="Nghe đọc đoạn này">' + IC.speaker + '</button>' : '')
          + '</div>'
          + '<div class="tv-doc-txt">' + chuDocHtml(it.hien) + '</div>'
          + (it.docLa ? '<div class="tv-doc-la"><b>Đọc là:</b> ' + esc(it.doc) + '</div>' : '')
          + '</div>';
      }).join('') + '</div>';
    } else {
      if (r.recognitionSentence && cur.kind === 'lesson') {
        h += '<div class="tv-recog-box">' + icSpan('target') + '<span>Câu nhận biết: ' + esc(r.recognitionSentence) + '</span></div>';
      }
      h += renderReadingBody(r.paragraphs);
    }
    if (Array.isArray(r.keywords) && r.keywords.length) {
      h += '<div class="tv-kw-grid">' + r.keywords.map(function (kw) {
        return '<div class="tv-kw-card"><b>' + esc(kw.word) + '</b><span>' + esc(kw.syllable || '') + '</span><small>' + esc(kw.meaning || '') + '</small></div>';
      }).join('') + '</div>';
    }
    if (Array.isArray(r.glossary) && r.glossary.length) {
      h += '<div class="tv-glossary"><b>Giải nghĩa từ khó:</b><ul>' + r.glossary.map(function (g) {
        return '<li><b>' + esc(g.term) + ':</b> ' + esc(g.meaning) + '</li>';
      }).join('') + '</ul></div>';
    }
    h += '</section>';
    if (Array.isArray(r.hoatDong) && r.hoatDong.length) {
      h += '<details class="tv-section tv-flow-write"><summary class="tv-section-title"><h3><span class="tv-sec-num">★</span>Hoạt động cùng thầy cô, bố mẹ</h3><span class="tv-ls-tag">' + r.hoatDong.length + ' hoạt động</span></summary>'
        + '<div class="tv-act-list">' + r.hoatDong.map(function (a) {
          return '<div class="tv-act-item">' + (a.nhan ? '<span class="tv-act-badge">' + esc(a.nhan) + '</span>' : '') + '<span class="tv-act-text">' + esc(a.hien) + '</span></div>';
        }).join('') + '</div></details>';
    }
    if (cur.writing) {
      var w = cur.writing;
      h += '<details class="tv-section s-write tv-flow-write"><summary class="tv-section-title"><h3><span class="tv-sec-num">✎</span>' + esc(w.title || 'Góc Viết / Luyện nói') + '</h3><span class="tv-ls-tag">Bấm để xem</span></summary>';
      if (Array.isArray(w.steps) && w.steps.length) h += '<ol class="tv-steps">' + w.steps.map(function (st) { return '<li>' + esc(st) + '</li>'; }).join('') + '</ol>';
      if (Array.isArray(w.vocabBank) && w.vocabBank.length) h += '<div class="tv-bank">' + w.vocabBank.map(function (vb) { return '<span>' + esc(vb) + '</span>'; }).join('') + '</div>';
      if (w.sampleText) h += '<div class="tv-sample-box"><b>Gợi ý thực hành:</b> ' + esc(w.sampleText) + '</div>';
      h += '</details>';
    }
    return h;
  }

  // Đọc các đoạn của bài (tất cả, hoặc một đoạn), tô sáng đoạn đang đọc
  function docBaiDoc(chiSo, btn, stopHtml) {
    var r = (ACTIVE_LESSON && ACTIVE_LESSON.reading) || {};
    if (!Array.isArray(r.doc) || !r.doc.length) { speakLesson(ACTIVE_LESSON, btn); return; }
    var chunks = [], mapK = [];
    r.doc.forEach(function (it, k) {
      if (chiSo !== null && k !== chiSo) return;
      chiaDoan(it.doc).forEach(function (c) { chunks.push(c); mapK.push(k); });
    });
    speakChunks(chunks, btn, stopHtml, function (ci) {
      mount.querySelectorAll('.tv-doc-it.dang-doc').forEach(function (e) { e.classList.remove('dang-doc'); });
      if (ci < 0) return;
      var el = mount.querySelector('.tv-doc-it[data-doc="' + mapK[ci] + '"]');
      if (el) {
        el.classList.add('dang-doc');
        // Chỉ cuộn khung bài đọc (máy tính) hoặc trang (điện thoại) vừa đủ để thấy đoạn đang đọc
        var khung = el.closest('.tv-mot-man .tv-rcol');
        var r = el.getBoundingClientRect();
        if (khung) {
          var k = khung.getBoundingClientRect();
          if (r.top < k.top || r.bottom > k.bottom) khung.scrollTop += (r.top - k.top) - 12;
        } else if (r.top < 80 || r.bottom > window.innerHeight) {
          try { window.scrollBy({ top: r.top - 140, behavior: 'smooth' }); } catch (e) { window.scrollBy(0, r.top - 140); }
        }
      }
    });
  }

  /* ---------- Thành tích (Bộ sưu tập Sticker · Danh hiệu · Huy hiệu) dùng chung mô-đun với Toán, Tiếng Anh ---------- */
  var BST = { daKhoi: false, kq: null, khoaTK: null, ngayHoc: [] };
  function maMonBST() { return 'tv-' + GRADE; }
  function coBST() {
    return FLOW && typeof window !== 'undefined' && window.BoSuuTap && window.BoSuuTap.DANH_MUC_MON && !!window.BoSuuTap.DANH_MUC_MON[maMonBST()];
  }
  function duLieuBST() {
    var prog = loadProgress(GRADE), sao = 0, soBai = 0, baSao = 0, kt = 0;
    Object.keys(prog).forEach(function (k) {
      var st = Number((prog[k] && prog[k].stars) || 0);
      sao += st;
      if (k.indexOf('kt-') === 0) { if (st > 0) kt++; }
      else if (st > 0) soBai++;
      if (st >= 3) baSao++;
    });
    var cfg = window.BoSuuTap.DANH_MUC_MON[maMonBST()];
    return {
      tk: TK ? { sdt: TK.sdt, pass: TK.pass, tenHs: TK.tenHs, gioiTinh: TK.gioiTinh } : null,
      sao: sao, soBai: soBai, tongBai: cfg.tongBai, soBaSao: baSao, soThuThach: kt,
      thongKe: { ngayHoc: BST.ngayHoc || [] }
    };
  }
  function capNhatBST(imLang) {
    if (!coBST()) return;
    var dl = duLieuBST();
    try {
      if (!BST.daKhoi) {
        BST.daKhoi = true;
        window.BoSuuTap.khoiTao({ mon: maMonBST(), nutId: '', nutPhuId: '', tk: dl.tk, duLieu: dl });
        BST.kq = window.BoSuuTap.capNhat(dl, { imLang: true });
      } else {
        BST.kq = window.BoSuuTap.capNhat(dl, { imLang: !!imLang });
      }
    } catch (e) { }
    BST.khoaTK = TK ? TK.sdt + '|' + TK.pass : '';
    var dem = mount.querySelector('.tv-bst-dem');
    if (dem && BST.kq) dem.textContent = BST.kq.soStickerMo + '/' + BST.kq.tongSticker;
  }
  // Chấm xong một bài / bài kiểm tra: ghi ngày học rồi tính lại, có sticker / huy hiệu mới thì chúc mừng
  function ghiThanhTich(kq) {
    if (!coBST()) return;
    try { window.BoSuuTap.ghiNhanLuotHoc({ diemToiDa: !!(kq && kq.total && kq.correct === kq.total) }); } catch (e) { }
    capNhatBST(false);
  }

  var PANE_ID = { video: 'tvPaneVideo', doc: 'tvPaneDoc', baitap: 'tvPaneQuiz', lop: 'tvPaneLop' };

  function stageFlowHtml(cur, flat, activeIdx, prog) {
    var vids = dsVideo(cur);
    if (VID_IDX >= vids.length) VID_IDX = 0;
    if (TAB === 'video' && !vids.length) TAB = 'doc';
    var v = vids[VID_IDX];
    var cau = dsCau(cur);
    var p = prog[cur.id];
    var r = cur.reading || {};
    var printUrl = '/phieu-bai-tap?loai=tieng-viet&lop=' + GRADE + '&tap=' + VOLUME + '&bai=' + encodeURIComponent(cur.id);
    var choLam = duocLamBai(cur.id);
    var prevLs = activeIdx > 0 ? flat[activeIdx - 1].lesson : null;
    var nextLs = (activeIdx >= 0 && activeIdx < flat.length - 1) ? flat[activeIdx + 1].lesson : null;
    function saoTab(n) {
      var s = '';
      for (var i = 0; i < 3; i++) s += '<i class="' + (i < n ? 'co' : 'chua') + '">★</i>';
      return '<span class="tv-sao3" title="' + (n ? 'Bé đã đạt ' + n + '/3 sao' : 'Chưa làm bài') + '">' + s + '</span>';
    }
    function tab(ma, ic, dai, ngan, badge) {
      return '<button type="button" role="tab" class="tv-ftab' + (TAB === ma ? ' active' : '') + '" data-ftab="' + ma + '">'
        + '<span class="tv-ftab-ic">' + ic + '</span><span class="tv-ftab-dai">' + dai + '</span><span class="tv-ftab-ngan">' + ngan + '</span>'
        + (badge ? '<span class="tv-ftab-badge' + (badge.indexOf('tv-sao3') >= 0 ? ' tv-ftab-sao' : '') + '">' + badge + '</span>' : '') + '</button>';
    }

    var h = '<div class="tv-stage tv-flow">';
    // Thanh tab trên cùng như Tiếng Anh 1
    h += '<div class="tv-ftabs' + (vids.length ? '' : ' hai') + '" role="tablist">'
      + (vids.length ? tab('video', IC.clap, 'Video bài giảng', 'Video') : '')
      + tab('doc', IC.bookOpen, 'Bài đọc', 'Bài đọc')
      + tab('baitap', IC.pencil, 'Bài tập', 'Bài tập', saoTab(p ? p.stars : 0))
      + tab('lop', IC.printer, 'Lớp khác &amp; Phiếu in', 'Lớp')
      + (coBST() ? '<button type="button" class="tv-ftab tv-ftab-bst" id="tvTabBst" title="Bộ sưu tập Sticker, Danh hiệu, Huy hiệu">'
        + '<span class="tv-ftab-ic">' + IC.trophy + '</span><span class="tv-ftab-dai">Thành tích</span><span class="tv-ftab-ngan">Thành tích</span>'
        + '<span class="tv-ftab-badge tv-bst-dem">' + (BST.kq ? BST.kq.soStickerMo + '/' + BST.kq.tongSticker : '…') + '</span></button>' : '')
      + '</div>';

    // Khung bài học: đầu bài gọn 1 dòng + nội dung từng tab
    h += '<div class="tv-fcard">'
      + '<div class="tv-fhead"><span class="tv-fhead-ic">' + IC.bookOpen + '</span><div class="tv-fhead-ten">'
      + '<h2>' + esc(cur.displayNo) + ': ' + esc(cur.title) + '<i class="tv-tia">' + IC.tia + '</i></h2>'
      + '<small>' + (cur.themeNo ? 'Chủ điểm ' + esc(cur.themeNo) + ' · ' : '') + 'Tuần ' + esc(cur.week) + ' · Trang ' + esc(cur.pageStart) + '–' + esc(cur.pageEnd)
      + (cur.summary ? ' · ' + esc(cur.summary) : '') + '</small></div>'
      + '<div class="tv-fhead-nut">'
      + (cau.length ? '<button type="button" class="tv-btn primary tv-lam-ngay" data-ftab="baitap"' + (TAB === 'baitap' ? ' hidden' : '') + '>' + IC.pencil + '<span>Làm bài tập ngay</span><i class="tv-tia tv-tia-nut">' + IC.tia + '</i></button>' : '')
      + '</div></div>';

    // Tab Video
    if (vids.length) {
      h += '<div class="tv-fpane tv-pane-video" id="tvPaneVideo"' + (TAB === 'video' ? '' : ' hidden') + '>'
        + '<div class="tv-vwrap"><div id="tvYt"></div>'
        + '<button type="button" class="tv-vcover" id="tvVCover" aria-label="Phát video bài giảng">'
        + '<img src="' + anhBia(v.id) + '" alt="" decoding="async" onerror="this.style.display=\'none\'">'
        + '<span class="tv-vplay">' + IC.play + '</span><span class="tv-vten">' + esc(cur.displayNo + ': ' + cur.title + (vids.length > 1 ? ' · ' + v.ten : '')) + '</span></button>'
        + '<div class="tv-vdone tv-vdone-phu" id="tvVDone" hidden><span>🎉 <b>Bé đã xem xong video!</b> Giờ cùng làm bài tập để nhận sao nhé.</span>'
        + (cau.length ? '<button type="button" class="tv-btn primary" data-ftab="baitap">⭐ Làm bài tập ngay</button>' : '') + '</div></div>'
        + '<div class="tv-vctl">'
        + '<div class="tv-vctl-trai">'
        + '<button type="button" class="tv-btn tv-btn-sm" id="tvPrevTop"' + (prevLs ? '' : ' disabled') + ' title="' + (prevLs ? esc(prevLs.displayNo + ': ' + prevLs.title) : '') + '">← Bài trước</button>'
        + '<button type="button" class="tv-btn tv-btn-sm tv-nut-tiep" id="tvNextTop"' + (nextLs ? '' : ' disabled') + ' title="' + (nextLs ? esc(nextLs.displayNo + ': ' + nextLs.title) : '') + '">Bài tiếp →</button>'
        + '</div>'
        + (vids.length > 1 ? '<div class="tv-vchips">' + vids.map(function (x, k) {
          return '<button type="button" class="tv-vchip' + (k === VID_IDX ? ' active' : '') + '" data-vid="' + k + '">' + esc(x.ten) + '</button>';
        }).join('') + '</div>' : '')
        + '</div>'
        ;
      if (Array.isArray(r.keywords) && r.keywords.length) {
        h += '<div class="tv-kwbox"><div class="tv-kwbox-t">' + (canSpeak() ? '🔊 Từ ngữ trọng tâm trong bài (bấm để nghe):' : 'Từ ngữ trọng tâm trong bài:') + '</div><div class="tv-kwrow">'
          + r.keywords.map(function (kw, k) {
            return canSpeak()
              ? '<button type="button" class="tv-kwbtn" data-kw="' + k + '"><b>' + esc(kw.word) + '</b><small>' + esc(kw.meaning || kw.syllable || '') + '</small><i>' + IC.speaker + '</i></button>'
              : '<div class="tv-kwbtn tv-kw-tinh" style="cursor:default;padding-right:12px"><b>' + esc(kw.word) + '</b><small>' + esc(kw.meaning || kw.syllable || '') + '</small></div>';
          }).join('') + '</div></div>';
      }
      h += '</div>';
    }

    // Tab Bài đọc
    h += '<div class="tv-fpane tv-pane-doc" id="tvPaneDoc"' + (TAB === 'doc' ? '' : ' hidden') + '>' + phanDocHtml(cur) + '</div>';

    // Tab Bài tập
    h += '<div class="tv-fpane" id="tvPaneQuiz"' + (TAB === 'baitap' ? '' : ' hidden') + '>';
    if (!choLam) {
      h += theKhoaHtml('bai');
    } else {
      if (CAN_KHOA && !TK && !HET_HAN) {
        h += '<div class="tv-trial-note">Bài làm thử: bé làm và chấm điểm được, nhưng sao chỉ lưu trên máy này. '
          + '<button type="button" class="tv-link" data-mo-dn="1">Đăng nhập</button> để lưu tiến độ và làm tất cả bài.</div>';
      }
      h += '<div id="tvQuiz" class="tv-qz"></div>';
    }
    h += '</div>';

    // Tab Lớp khác & Phiếu in: thay khung "Chọn nhanh theo lớp" cũ nằm dưới trang
    var mauLop = ['', 'Âm, vần, tập đọc', 'Đọc hiểu, chính tả', 'Từ – câu, viết đoạn', 'Từ loại, tập làm văn', 'Câu ghép, văn tả'];
    h += '<div class="tv-fpane tv-pane-lop" id="tvPaneLop"' + (TAB === 'lop' ? '' : ' hidden') + '>'
      + '<h3 class="tv-lop-t">Chọn lớp Tiếng Việt</h3><div class="tv-lop-luoi">';
    for (var g = 1; g <= 5; g++) {
      h += '<a class="tv-lop-the g' + g + (g === GRADE ? ' active' : '') + '" href="/tieng-viet-lop-' + g + '"><i>' + g + '</i><span><b>Lớp ' + g + '</b><small>' + (g === GRADE ? 'Đang học' : mauLop[g]) + '</small></span></a>';
    }
    h += '</div><h3 class="tv-lop-t">Phiếu bài tập</h3><div class="tv-lop-in">'
      + '<a class="tv-btn primary" href="' + esc(printUrl) + '">' + icSpan('printer') + '<span>In phiếu bài này (' + esc(cur.displayNo) + ')</span></a>'
      + '<a class="tv-btn" href="/phieu-bai-tap?loai=tieng-viet&amp;lop=' + GRADE + '">' + icSpan('printer') + '<span>Kho phiếu bài tập Tiếng Việt Lớp ' + GRADE + '</span></a>'
      + '</div></div>';
    h += '</div>';

    // Bài trước / Bài tiếp + In phiếu (dưới cùng)
    h += '<div class="tv-pager">'
      + '<button type="button" class="tv-btn" id="tvPrevBtn"' + (prevLs ? '' : ' disabled') + '>← ' + (prevLs ? esc(prevLs.displayNo) : 'Đầu tập') + '</button>'
      + '<a class="tv-btn" href="' + esc(printUrl) + '">' + icSpan('printer') + '<span>In phiếu A4</span></a>'
      + '<button type="button" class="tv-btn blue" id="tvNextBtn"' + (nextLs ? '' : ' disabled') + '>' + (nextLs ? esc(nextLs.displayNo + ': ' + nextLs.title) : 'Cuối tập') + ' →</button>'
      + '</div></div>';
    return h;
  }

  /* ---------- Bài tập từng câu ---------- */
  function veQuiz() {
    var box = document.getElementById('tvQuiz');
    if (!box || !ACTIVE_LESSON) return;
    var cau = dsCau(ACTIVE_LESSON);
    if (!cau.length) {
      box.innerHTML = '<div class="tv-vnone">Bài này không có câu hỏi trắc nghiệm. Bé luyện đọc và làm phần Góc Viết cùng bố mẹ nhé.</div>';
      return;
    }
    if (GRADED) { box.innerHTML = ketQuaHtml(cau); ganKetQua(); return; }
    var i = Math.min(QZ.i, cau.length - 1);
    var q = cau[i];
    var daTL = QZ.xong[q.id] !== undefined;
    var dots = cau.map(function (x, k) {
      var c = 'tv-qz-dot';
      if (QZ.xong[x.id] === true) c += ' ok';
      else if (QZ.xong[x.id] === false) c += ' bad';
      if (k === i) c += ' cur';
      return '<span class="' + c + '"></span>';
    }).join('');
    var h = '<div class="tv-qz-head"><b>Câu ' + (i + 1) + '/' + cau.length + '</b><div class="tv-qz-dots">' + dots + '</div></div>'
      + '<div class="tv-qz-card">'
      + '<div class="tv-qz-stem">'
      + (canSpeak() ? '<button type="button" class="tv-q-spk tv-qz-spk" data-spk-q="' + esc(q.id) + '" data-spk-n="' + (i + 1) + '" aria-label="Nghe đọc câu hỏi">' + IC.speaker + '</button>' : '')
      + '<span>' + esc(q.question)
      + (q.needs === 'ke-chuyen' ? ' <em class="tv-need" title="Truyện kể in trong sách giáo viên. Xem video bài giảng hoặc nhờ bố mẹ kể cho bé nghe trước.">Nghe kể chuyện trước</em>' : '')
      + (q.needs === 'sgk' ? ' <em class="tv-need" title="Câu này cần xem sách giáo khoa giấy.">Cần sách giáo khoa</em>' : '')
      + '</span></div>';
    if (q.type === 'fill') {
      var val = USER_ANSWERS[q.id] != null ? USER_ANSWERS[q.id] : '';
      h += '<div class="tv-qz-fill"><input class="tv-fill-in" id="tvQzFill" type="text" autocomplete="off" value="' + esc(val) + '"' + (daTL ? ' disabled' : '') + ' placeholder="Bé gõ câu trả lời…">'
        + (daTL ? '' : '<button type="button" class="tv-btn primary" id="tvQzCheck">Kiểm tra</button>') + '</div>';
    } else {
      var opts = q.options || [], order = optOrder(q);
      h += '<div class="tv-qz-opts">';
      for (var oi = 0; oi < order.length; oi++) {
        var j = order[oi], c = 'tv-opt tv-qz-opt';
        if (daTL) {
          if (j === Number(q.answer)) c += ' is-right';
          else if (Number(USER_ANSWERS[q.id]) === j) c += ' is-wrong';
        }
        h += '<button type="button" class="' + c + '" data-qz-i="' + j + '"' + (daTL ? ' disabled' : '') + '>'
          + '<span class="tv-opt-k">' + String.fromCharCode(65 + oi) + '</span><span>' + esc(opts[j]) + '</span></button>';
      }
      h += '</div>';
    }
    if (daTL) {
      var ok = QZ.xong[q.id];
      var dung = q.type === 'fill' ? (Array.isArray(q.answer) ? q.answer[0] : q.answer) : (q.options || [])[Number(q.answer)];
      h += '<div class="tv-qz-fb ' + (ok ? 'ok' : 'bad') + '">'
        + (ok ? '🎉 <b>Đúng rồi! Bé giỏi lắm!</b> ' : '⚠️ <b>Chưa đúng.</b> Đáp án đúng là <b>' + esc(dung) + '</b>. ')
        + esc(q.explanation || '') + '</div>';
    } else if (q.hint) {
      h += '<button type="button" class="tv-hint-btn" data-hint-q="' + esc(q.id) + '">' + icSpan('bulb') + '<span>Gợi ý</span></button>'
        + '<div class="tv-hint-box" id="hint-' + esc(q.id) + '" hidden>' + esc(q.hint) + '</div>';
    }
    h += '<div class="tv-qz-act">'
      + (i > 0 ? '<button type="button" class="tv-btn" id="tvQzPrev">← Câu trước</button>' : '<span></span>')
      + (daTL ? '<button type="button" class="tv-btn primary" id="tvQzNext">' + (i < cau.length - 1 ? 'Câu tiếp →' : 'Xem kết quả ⭐') + '</button>' : '')
      + '</div></div>';
    box.innerHTML = h;
    ganQuiz(q, i, cau);
  }

  function traLoi(q, i, cau, giaTri) {
    if (QZ.xong[q.id] !== undefined) return;
    stopSpeech();
    USER_ANSWERS[q.id] = giaTri;
    var ok = checkAnswer(q, giaTri);
    QZ.xong[q.id] = ok;
    amBao(ok);
    veQuiz();
    // Đúng thì tự sang câu sau như Tiếng Anh; sai thì để bé đọc giải thích rồi bấm Câu tiếp
    if (ok) {
      if (QZ.hen) clearTimeout(QZ.hen);
      QZ.hen = setTimeout(function () { QZ.hen = 0; sangCau(i + 1, cau); }, 1500);
    }
  }
  function sangCau(k, cau) {
    if (QZ.hen) { clearTimeout(QZ.hen); QZ.hen = 0; }
    stopSpeech();
    if (k >= cau.length) {
      // Hết bài: chấm theo câu trả lời đầu tiên của từng câu, lưu sao như luồng cũ
      GRADED = gradeLesson(ACTIVE_LESSON, USER_ANSWERS);
      saveProgress(GRADE, ACTIVE_LESSON.id, GRADED);
      luuLenMay(ACTIVE_LESSON.id, ACTIVE_LESSON.displayNo + ': ' + ACTIVE_LESSON.title, 'bai', GRADED);
      ghiThanhTich(GRADED);
      TAB = 'baitap';
      renderApp();
      cuonToiTab();
      if (GRADED.stars > 0) amBao(true);
      return;
    }
    QZ.i = Math.max(0, k);
    veQuiz();
    cuonToiTab();
  }

  function ganQuiz(q, i, cau) {
    var box = document.getElementById('tvQuiz');
    box.querySelectorAll('[data-qz-i]').forEach(function (b) {
      b.onclick = function () { traLoi(q, i, cau, Number(b.getAttribute('data-qz-i'))); };
    });
    var inp = document.getElementById('tvQzFill');
    var chk = document.getElementById('tvQzCheck');
    function nopFill() {
      var v = inp ? String(inp.value || '').trim() : '';
      if (!v) { if (inp) inp.focus(); return; }
      traLoi(q, i, cau, v);
    }
    if (chk) chk.onclick = nopFill;
    if (inp && !inp.disabled) inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); nopFill(); } };
    var hb = box.querySelector('[data-hint-q]');
    if (hb) hb.onclick = function () { var x = document.getElementById('hint-' + q.id); if (x) x.hidden = !x.hidden; };
    var sp = box.querySelector('[data-spk-q]');
    if (sp) sp.onclick = function () { speakChunks(questionSpeech(q, i + 1), sp, IC.stop); };
    var nx = document.getElementById('tvQzNext');
    if (nx) nx.onclick = function () { sangCau(i + 1, cau); };
    var pv = document.getElementById('tvQzPrev');
    if (pv) pv.onclick = function () { sangCau(i - 1, cau); };
  }

  function ketQuaHtml(cau) {
    var g = GRADED;
    var pct = g.total ? Math.round(g.correct * 100 / g.total) : 0;
    var loi = ['💪 Bé chưa đạt sao nào. Xem lại video rồi làm lại để nhận sao nhé!',
      '👍 Bé đạt 1 sao! Ôn lại bài để được nhiều sao hơn nhé!',
      '👏 Bé làm rất tốt! Cố gắng thêm chút nữa để đạt 3 sao nhé!',
      '🌟 Xuất sắc! Bé đạt trọn 3 sao vàng!'][g.stars] || '';
    var sai = cau.filter(function (q) { return g.details[q.id] === false; });
    var h = '<div class="tv-kq">'
      + '<div class="tv-kq-sao">' + [0, 1, 2].map(function (k) { return '<span class="' + (k < g.stars ? 'on' : '') + '" style="animation-delay:' + (0.25 + k * 0.35) + 's">★</span>'; }).join('') + '</div>'
      + '<h3>' + loi + '</h3>'
      + '<div class="tv-kq-so"><div><b>' + g.correct + '/' + g.total + '</b><small>Câu đúng</small></div><div><b>' + pct + '%</b><small>Chính xác</small></div><div><b>+' + g.stars + ' ★</b><small>Sao đạt được</small></div></div>'
      + '<div class="tv-kq-nut">'
      + '<button type="button" class="tv-btn" id="tvKqLai">' + icSpan('refresh') + '<span>Làm lại bài này</span></button>'
      + (dsVideo(ACTIVE_LESSON).length ? '<button type="button" class="tv-btn" id="tvKqVideo">🎬 Xem lại video</button>' : '')
      + '<button type="button" class="tv-btn primary" id="tvKqTiep">Học bài tiếp theo →</button>'
      + '</div>';
    if (sai.length) {
      h += '<div class="tv-kq-sai"><b>Các câu bé cần xem lại:</b>' + sai.map(function (q) {
        var dung = q.type === 'fill' ? (Array.isArray(q.answer) ? q.answer[0] : q.answer) : (q.options || [])[Number(q.answer)];
        return '<div class="tv-kq-cau"><div>' + esc(q.question) + '</div><div class="tv-kq-dung">Đáp án đúng: <b>' + esc(dung) + '</b></div>'
          + (q.explanation ? '<small>' + esc(q.explanation) + '</small>' : '') + '</div>';
      }).join('') + '</div>';
    }
    return h + '</div>';
  }
  function ganKetQua() {
    var lai = document.getElementById('tvKqLai');
    if (lai) lai.onclick = function () { USER_ANSWERS = {}; GRADED = null; OPT_ORDER = {}; datLaiQuiz(); TAB = 'baitap'; renderApp(); cuonToiTab(); };
    var vd = document.getElementById('tvKqVideo');
    if (vd) vd.onclick = function () { TAB = 'video'; renderApp(); cuonToiTab(); };
    var tp = document.getElementById('tvKqTiep');
    if (tp) tp.onclick = function () {
      var bk = BOOK_CACHE[GRADE + '-' + VOLUME], flat = flattenLessons(bk);
      for (var k = 0; k < flat.length; k++) if (flat[k].lesson.id === ACTIVE_LESSON.id) {
        if (k < flat.length - 1) selectLesson(flat[k + 1].lesson);
        else window.alert('🎉 Bé đã học hết Tập ' + VOLUME + '!');
        return;
      }
    };
  }

  /* ---------- Gắn sự kiện cho tab, video ---------- */
  function moTabFlow(t) {
    if (t === TAB) return;
    TAB = t;
    stopSpeech();
    if (t !== 'video') ytDung();
    mount.querySelectorAll('.tv-ftab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-ftab') === t); });
    Object.keys(PANE_ID).forEach(function (k) { var el = document.getElementById(PANE_ID[k]); if (el) el.hidden = k !== t; });
    var ln = mount.querySelector('.tv-lam-ngay'); if (ln) ln.hidden = t === 'baitap';
    if (t === 'video') vuaVideo();
    cuonToiTab();
  }
  // Đang cuộn quá xuống dưới thì kéo lên đầu khung tab đang mở (thanh tab dính dưới menu trên cùng)
  function cuonToiTab() {
    var sh = mount.querySelector('.tv-app-shell.tv-mot-man');
    if (sh) { var pn = document.getElementById(PANE_ID[TAB]); if (pn) pn.scrollTop = 0; return; }
    var tabs = mount.querySelector('.tv-ftabs');
    var pane = document.getElementById(PANE_ID[TAB]);
    if (!tabs || !pane) return;
    var hdr = document.querySelector('.tv-top');
    var cao = (hdr ? hdr.getBoundingClientRect().height : 0) + tabs.offsetHeight + 24;
    var y = pane.getBoundingClientRect().top + window.scrollY - cao;
    if (window.scrollY > y + 4) { try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); } }
  }
  function phatVideo() {
    var vids = dsVideo(ACTIVE_LESSON), v = vids[VID_IDX];
    var cover = document.getElementById('tvVCover');
    if (!v) return;
    if (YTP && YTP.loadVideoById) { YTP.loadVideoById(v.id); return; }
    if (cover) cover.classList.add('dang-tai');
    var lessonId = ACTIVE_LESSON.id;
    napYT(function () {
      if (!ACTIVE_LESSON || ACTIVE_LESSON.id !== lessonId || !document.getElementById('tvYt')) return;
      ytHuy();
      YTP = new window.YT.Player('tvYt', {
        videoId: v.id,
        playerVars: { playsinline: 1, rel: 0, modestbranding: 1, autoplay: 1 },
        events: {
          onReady: function (e) {
            var c = document.getElementById('tvVCover'); if (c) c.remove();
            try { e.target.playVideo(); } catch (er) { }
          },
          onStateChange: function (e) {
            var dn = document.getElementById('tvVDone');
            if (e.data === 0 && dn) { dn.hidden = false; amBao(true); }
            else if (e.data === 1 && dn) dn.hidden = true;
          }
        }
      });
    }, function () {
      if (cover) {
        cover.classList.remove('dang-tai');
        var tn = cover.querySelector('.tv-vten');
        if (tn) tn.textContent = 'Chưa tải được video, bé kiểm tra mạng rồi bấm ▶ lại nhé';
      }
    });
  }
  function doiVideo(k) {
    var vids = dsVideo(ACTIVE_LESSON);
    if (!vids[k]) return;
    VID_IDX = k;
    var v = vids[k];
    mount.querySelectorAll('.tv-vchip').forEach(function (b) { b.classList.toggle('active', Number(b.getAttribute('data-vid')) === k); });
    var dn = document.getElementById('tvVDone'); if (dn) dn.hidden = true;
    if (YTP && YTP.loadVideoById) { YTP.loadVideoById(v.id); return; }
    var c = document.getElementById('tvVCover');
    if (c) {
      var im = c.querySelector('img'); if (im) { im.style.display = ''; im.src = anhBia(v.id); }
      var tn = c.querySelector('.tv-vten'); if (tn) tn.textContent = ACTIVE_LESSON.displayNo + ': ' + ACTIVE_LESSON.title + ' · ' + v.ten;
    }
  }
  function ganFlow() {
    mount.querySelectorAll('[data-ftab]').forEach(function (b) {
      b.onclick = function () {
        var t = b.getAttribute('data-ftab');
        moTabFlow(t);
        // Khách mở bài tập của bài ngoài phần học thử: hộp mời đăng ký dùng chung mọi môn
        if (t === 'baitap' && ACTIVE_LESSON && CAN_KHOA && !TK && !HET_HAN && !duocLamBai(ACTIVE_LESSON.id)) moiDangKyTV('bai');
      };
    });
    var nb2 = document.getElementById('tvTabBst');
    if (nb2) nb2.onclick = function () { stopSpeech(); ytDung(); if (window.BoSuuTap && window.BoSuuTap.mo) window.BoSuuTap.mo(); };
    // Lần đầu, hoặc vừa đăng nhập / đăng xuất: nạp lại thành tích theo đúng học sinh (không bật chúc mừng)
    if (coBST() && (!BST.daKhoi || BST.khoaTK !== (TK ? TK.sdt + '|' + TK.pass : ''))) capNhatBST(true);
    var cv = document.getElementById('tvVCover');
    if (cv) cv.onclick = phatVideo;
    mount.querySelectorAll('.tv-vchip').forEach(function (b) {
      b.onclick = function () { doiVideo(Number(b.getAttribute('data-vid'))); };
    });
    var sp = document.getElementById('tvSpeakBtn');
    if (sp) sp.onclick = function () { docBaiDoc(null, sp, icSpan('stop') + '<span>Dừng đọc</span>'); };
    mount.querySelectorAll('[data-kw]').forEach(function (b) {
      b.onclick = function () {
        var kw = ((ACTIVE_LESSON.reading || {}).keywords || [])[Number(b.getAttribute('data-kw'))];
        if (kw) speakChunks([chamCau(String(kw.word).replace(/\s*\/\s*/g, ', '))], b);
      };
    });
    mount.querySelectorAll('[data-doc-spk]').forEach(function (b) {
      b.onclick = function () { docBaiDoc(Number(b.getAttribute('data-doc-spk')), b, IC.stop); };
    });
    var pt = document.getElementById('tvPrevTop'), nt = document.getElementById('tvNextTop');
    var pb = document.getElementById('tvPrevBtn'), nb = document.getElementById('tvNextBtn');
    if (pt && pb && !pt.disabled) pt.onclick = function () { pb.click(); };
    if (nt && nb && !nt.disabled) nt.onclick = function () { nb.click(); };
    veQuiz();
    vuaManHinh();
  }

  /* Máy tính: cả khung học (danh sách bài + bài học) gói vừa một màn hình, không phải cuộn trang;
     phần video / bài đọc / bài tập tự cuộn bên trong. Điện thoại giữ cuộn trang bình thường. */
  function vuaManHinh() {
    var shell = mount.querySelector('.tv-app-shell');
    if (!shell) return;
    var bat = FLOW && !KT && window.innerWidth >= 1100 && window.innerHeight >= 600 && !!mount.querySelector('.tv-flow');
    document.body.classList.toggle('tv-flow-on', FLOW);
    if (!bat) { shell.classList.remove('tv-mot-man'); shell.style.height = ''; return; }
    shell.classList.add('tv-mot-man');
    var tren = shell.getBoundingClientRect().top + window.scrollY;
    var cao = Math.max(500, window.innerHeight - tren - 12);
    shell.style.height = cao + 'px';
    shell.style.setProperty('--tv-cao', cao + 'px');
    vuaVideo();
  }
  /* Màn một khung: đo đúng chỗ còn trống trong tab Video (đầu bài cao thấp tuỳ độ dài mô tả)
     để khung video to nhất mà nút Bài trước / Bài tiếp vẫn nằm trong màn hình */
  function vuaVideo() {
    var pane = document.getElementById('tvPaneVideo');
    if (!pane) return;
    var wrap = pane.querySelector('.tv-vwrap');
    if (!wrap) return;
    if (pane.hidden || !mount.querySelector('.tv-app-shell.tv-mot-man')) { wrap.style.maxWidth = ''; return; }
    var ctl = pane.querySelector('.tv-vctl');
    var ctlCao = ctl ? ctl.offsetHeight + (parseFloat(getComputedStyle(ctl).marginTop) || 0) : 0;
    var conLai = pane.clientHeight - ctlCao - 4;
    if (conLai > 0) wrap.style.maxWidth = Math.max(380, Math.floor(conLai * 16 / 9)) + 'px';
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { vuaVideo(); });
  var VMH_HEN = 0;
  window.addEventListener('resize', function () { clearTimeout(VMH_HEN); VMH_HEN = setTimeout(vuaManHinh, 150); });

  function renderApp() {
    veNutTKTV();
    ytHuy();
    if (typeof document !== 'undefined' && document.body) document.body.classList.remove('tv-sb-mo');
    var book = BOOK_CACHE[GRADE + '-' + VOLUME];
    if (!book) {
      mount.innerHTML = '<div class="tv-stage"><p>Đang tải dữ liệu Tiếng Việt Lớp ' + GRADE + ' – Tập ' + VOLUME + '…</p></div>';
      return;
    }
    var prog = loadProgress(GRADE);
    var normQ = normalizeText(SEARCH_Q);
    var activeThemeId = ACTIVE_LESSON ? findThemeOfLesson(book, ACTIVE_LESSON.id) : null;

    var flat = flattenLessons(book);
    var doneCount = 0;
    var totalStars = 0;
    var activeIdx = -1;
    for (var fi = 0; fi < flat.length; fi++) {
      var fl = flat[fi].lesson;
      if (ACTIVE_LESSON && fl.id === ACTIVE_LESSON.id) activeIdx = fi;
      if (prog[fl.id]) {
        doneCount++;
        totalStars += Number(prog[fl.id].stars || 0);
      }
    }
    var pctDone = flat.length ? Math.round((doneCount * 100) / flat.length) : 0;

    var treeHtml = '';
    for (var t = 0; t < book.themes.length; t++) {
      var th = book.themes[t];
      var lsHtml = '';
      var matchCount = 0;
      for (var l = 0; l < th.lessons.length; l++) {
        var ls = th.lessons[l];
        if (normQ && normalizeText(ls.displayNo + ' ' + ls.title + ' tuần ' + ls.week).indexOf(normQ) < 0) continue;
        matchCount++;
        var isAct = ACTIVE_LESSON && ACTIVE_LESSON.id === ls.id;
        var p = prog[ls.id];
        var shortNum = String(ls.badge || ls.lessonNo || (l + 1));
        lsHtml += '<button type="button" class="tv-ls-btn' + (isAct ? ' active' : '') + (p ? ' done' : '') + '" data-ls="' + esc(ls.id) + '">'
          + '<span class="tv-ls-num' + (FLOW && isAct ? ' tv-ls-dang' : '') + '">' + (FLOW && isAct ? IC.play : esc(shortNum)) + '</span>'
          + '<span class="tv-ls-meta"><span class="tv-ls-title">' + esc(ls.displayNo) + ': ' + esc(ls.title) + '</span>'
          + '<span class="tv-ls-sub">Tuần ' + esc(ls.week) + ' · Trang ' + esc(ls.pageStart) + '–' + esc(ls.pageEnd) + (FLOW && dsVideo(ls).length ? ' · <i class="tv-ls-vid">▶ Video</i>' : '') + '</span></span>'
          + (p ? '<span class="tv-ls-star">' + starsStr(p.stars) + '</span>' : '')
          + '</button>';
      }
      if (CO_KT && (!normQ || normalizeText('kiểm tra cuối chủ đề').indexOf(normQ) >= 0 || matchCount)) {
        var kp = prog[ktId(th.id)];
        var ktAct = KT && KT.themeId === th.id;
        var kc = ktCauHinh(t);
        lsHtml += '<button type="button" class="tv-ls-btn tv-ls-kt' + (ktAct ? ' active' : '') + (kp ? ' done' : '') + '" data-kt-th="' + esc(th.id) + '">'
          + '<span class="tv-ls-num">KT</span>'
          + '<span class="tv-ls-meta"><span class="tv-ls-title">Kiểm tra cuối chủ đề</span>'
          + '<span class="tv-ls-sub">' + kc.soCau + ' câu · ' + kc.phut + ' phút</span></span>'
          + (kp ? '<span class="tv-ls-star">' + starsStr(kp.stars) + '</span>' : '')
          + '</button>';
      }
      if (!lsHtml) continue;
      var isOpen = normQ ? true : (OPEN_THEMES[th.id] !== undefined ? OPEN_THEMES[th.id] : (th.id === activeThemeId || !!(KT && KT.themeId === th.id)));
      treeHtml += '<div class="tv-theme-box' + (isOpen ? '' : ' collapsed') + '" data-th="' + esc(th.id) + '">'
        + '<button type="button" class="tv-theme-head">' + (FLOW ? '<i class="tv-th-ic">' + IC.bookOpen + '</i>' : '') + '<span><b>' + esc(th.title) + '</b><small>' + esc(th.weeks) + ' · ' + matchCount + ' bài</small></span><i class="tv-chev">' + IC.chev + '</i></button>'
        + '<div class="tv-lesson-list">' + lsHtml + '</div></div>';
    }

    var stageHtml = '';
    var cur = ACTIVE_LESSON;
    if (KT) {
      stageHtml = stageKTHtml(prog);
    } else if (!cur) {
      stageHtml = '<div class="tv-stage"><p>Chưa có bài học được chọn.</p></div>';
    } else if (!cur.ready) {
      stageHtml = '<div class="tv-stage"><p>Bài học đang được cập nhật.</p></div>';
    } else if (FLOW) {
      stageHtml = stageFlowHtml(cur, flat, activeIdx, prog);
    } else {
      var r = cur.reading || {};
      var printUrl = '/phieu-bai-tap?loai=tieng-viet&lop=' + GRADE + '&tap=' + VOLUME + '&bai=' + encodeURIComponent(cur.id);
      stageHtml = '<div class="tv-stage">'
        + '<div class="tv-ls-banner">'
        + '<div class="tv-ls-header">'
        + '<div>' + (cur.themeNo ? '<span class="tv-ls-tag blue">Chủ điểm ' + esc(cur.themeNo) + '</span> ' : '')
        + '<span class="tv-ls-tag">Tuần ' + esc(cur.week) + ' · Trang ' + esc(cur.pageStart) + '–' + esc(cur.pageEnd) + '</span>'
        + '<h2>' + esc(cur.displayNo) + ': ' + esc(cur.title) + '</h2>'
        + '<p>' + esc(cur.summary || '') + '</p></div>'
        + '<div class="tv-ls-tools">'
        + (canSpeak() ? '<button type="button" class="tv-btn blue" id="tvSpeakBtn">' + icSpan('speaker') + '<span>Nghe đọc mẫu</span></button>' : '')
        + '<a class="tv-btn" href="' + esc(printUrl) + '">' + icSpan('printer') + '<span>In phiếu A4 bài này</span></a>'
        + '</div></div>'
        + '<div class="tv-jump-pills">'
        + '<a href="#sec-read">1. Bài đọc</a>'
        + '<a href="#sec-comp">2. Đọc hiểu</a>'
        + '<a href="#sec-prac">3. Chính tả &amp; Từ–Câu</a>'
        + '<a href="#sec-write">4. Góc Viết</a>'
        + '</div></div>';

      // 1. Bài đọc / Âm - Vần
      stageHtml += '<section class="tv-section s-read" id="sec-read">'
        + '<div class="tv-section-title"><h3><span class="tv-sec-num">1</span>Bài đọc / Âm – Vần</h3><span class="tv-ls-tag blue">SGK Kết nối tri thức</span></div>';
      if (Array.isArray(r.phonics) && r.phonics.length) {
        stageHtml += '<div class="tv-phonics-row">' + r.phonics.map(function (ph) {
          return '<span class="tv-phonic-chip">' + esc(ph) + '</span>';
        }).join('') + '</div>';
      }
      if (r.recognitionSentence && cur.kind === 'lesson') {
        stageHtml += '<div class="tv-recog-box">' + icSpan('target') + '<span>Câu nhận biết: ' + esc(r.recognitionSentence) + '</span></div>';
      }
      stageHtml += renderReadingBody(r.paragraphs);
      if (Array.isArray(r.keywords) && r.keywords.length) {
        stageHtml += '<div class="tv-kw-grid">' + r.keywords.map(function (kw) {
          return '<div class="tv-kw-card"><b>' + esc(kw.word) + '</b><span>' + esc(kw.syllable || '') + '</span><small>' + esc(kw.meaning || '') + '</small></div>';
        }).join('') + '</div>';
      }
      if (Array.isArray(r.glossary) && r.glossary.length) {
        stageHtml += '<div class="tv-glossary"><b>Giải nghĩa từ khó:</b><ul>' + r.glossary.map(function (g) {
          return '<li><b>' + esc(g.term) + ':</b> ' + esc(g.meaning) + '</li>';
        }).join('') + '</ul></div>';
      }
      stageHtml += '</section>';

      var choLam = duocLamBai(cur.id);
      // Bé lớp 1 mới làm quen chữ: nhắc phụ huynh đọc cùng
      if (choLam && GRADE === 1 && VOLUME === 1 && Number(cur.lessonNo) <= 30) {
        stageHtml += '<div class="tv-parent-note">' + icSpan('speaker')
          + '<span><b>Bé mới làm quen với chữ.</b> Bố mẹ đọc câu hỏi cùng bé, hoặc bấm nút loa cạnh mỗi câu để bé nghe đọc câu hỏi và các phương án.</span></div>';
      }

      if (choLam) {
        if (CAN_KHOA && !TK && !HET_HAN) {
          stageHtml += '<div class="tv-trial-note">Bài làm thử: bé làm và chấm điểm được, nhưng sao chỉ lưu trên máy này. '
            + '<button type="button" class="tv-link" data-mo-dn="1">Đăng nhập</button> để lưu tiến độ và làm tất cả bài.</div>';
        }
        // 2. Đọc hiểu
        stageHtml += renderQuestions('sec-comp', '2', 's-comp', 'Trả lời câu hỏi đọc hiểu', 'Tương tác', 'green', cur.comprehension);

        // 3. Luyện tập Chính tả & Luyện từ - câu
        stageHtml += renderQuestions('sec-prac', '3', 's-prac', 'Luyện tập Chính tả & Từ – Câu', 'Thực hành', 'amber', cur.practice);
      } else {
        stageHtml += theKhoaHtml('bai');
      }

      // 4. Góc Viết / Tập làm văn
      if (cur.writing) {
        var w = cur.writing;
        stageHtml += '<section class="tv-section s-write" id="sec-write">'
          + '<div class="tv-section-title"><h3><span class="tv-sec-num">4</span>' + esc(w.title || 'Góc Viết / Luyện nói') + '</h3><span class="tv-ls-tag">Hướng dẫn</span></div>';
        if (Array.isArray(w.steps) && w.steps.length) {
          stageHtml += '<ol class="tv-steps">' + w.steps.map(function (st) {
            return '<li>' + esc(st) + '</li>';
          }).join('') + '</ol>';
        }
        if (Array.isArray(w.vocabBank) && w.vocabBank.length) {
          stageHtml += '<div class="tv-bank">' + w.vocabBank.map(function (vb) {
            return '<span>' + esc(vb) + '</span>';
          }).join('') + '</div>';
        }
        if (w.sampleText) {
          stageHtml += '<div class="tv-sample-box"><b>Gợi ý thực hành:</b> ' + esc(w.sampleText) + '</div>';
        }
        stageHtml += '</section>';
      }

      // 5. Thanh chấm điểm & lưu sao
      var totalQ = (cur.comprehension ? cur.comprehension.length : 0) + (cur.practice ? cur.practice.length : 0);
      if (choLam) stageHtml += '<div class="tv-score-bar">'
        + '<div class="tv-score-res">'
        + (GRADED
          ? 'Kết quả: ' + GRADED.correct + '/' + GRADED.total + ' câu đúng · ' + starsStr(GRADED.stars) + ' (' + GRADED.stars + ' sao đã lưu)'
          : 'Hoàn thành ' + totalQ + ' câu hỏi phía trên rồi bấm chấm điểm nhé!')
        + '</div>'
        + '<div class="tv-ls-tools">'
        + (GRADED ? '<button type="button" class="tv-btn" id="tvRetryBtn">' + icSpan('refresh') + '<span>Làm lại bài này</span></button>' : '')
        + '<button type="button" class="tv-btn primary" id="tvGradeBtn">' + icSpan('spark') + '<span>Chấm điểm &amp; Nhận sao</span></button>'
        + '</div></div>';

      // 6. Điều hướng Bài trước / Bài tiếp theo
      var prevLs = activeIdx > 0 ? flat[activeIdx - 1].lesson : null;
      var nextLs = (activeIdx >= 0 && activeIdx < flat.length - 1) ? flat[activeIdx + 1].lesson : null;
      stageHtml += '<div class="tv-pager">'
        + '<button type="button" class="tv-btn" id="tvPrevBtn"' + (prevLs ? '' : ' disabled') + '>← ' + (prevLs ? esc(prevLs.displayNo) : 'Đầu tập') + '</button>'
        + '<span style="font-size:13px;color:#64748b;font-weight:700">Bài ' + (activeIdx + 1) + ' / ' + flat.length + '</span>'
        + '<button type="button" class="tv-btn blue" id="tvNextBtn"' + (nextLs ? '' : ' disabled') + '>' + (nextLs ? esc(nextLs.displayNo + ': ' + nextLs.title) : 'Cuối tập') + ' →</button>'
        + '</div></div>';
    }

    mount.innerHTML = '<div class="tv-mob-bar">'
      + '<button type="button" class="tv-mob-toggle" id="tvMobToggle">' + icSpan('book') + '<span>Chọn bài học (' + esc(cur ? cur.displayNo : (KT ? 'Kiểm tra' : '')) + ')</span></button>'
      + '<span style="font-size:13px;color:#475569;font-weight:700">Lớp ' + GRADE + ' · Tập ' + VOLUME + '</span>'
      + '</div>'
      + '<div class="tv-app-shell">'
      + '<div class="tv-sb-mask" id="tvSbMask"></div>'
      + '<aside class="tv-sidebar" id="tvSidebar">'
      + '<button type="button" class="tv-sb-close" id="tvSbClose">Đóng danh sách ✕</button>'
      + '<div class="tv-vol-switch">'
      + '<button type="button" class="tv-vol-btn' + (VOLUME === 1 ? ' active' : '') + '" data-vol="1">Tập 1 (HK1)</button>'
      + '<button type="button" class="tv-vol-btn' + (VOLUME === 2 ? ' active' : '') + '" data-vol="2">Tập 2 (HK2)</button>'
      + '</div>'
      + '<div class="tv-prog-card">'
      + '<div class="tv-prog-top"><span>Tiến độ Tập ' + VOLUME + ': ' + doneCount + '/' + flat.length + ' bài</span><span class="tv-prog-sao">★ ' + totalStars + '</span></div>'
      + '<div class="tv-prog-track"><div class="tv-prog-fill" style="width:' + pctDone + '%"></div></div>'
      + '<div class="tv-prog-note">Số tuần chỉ là nhịp học gợi ý, sách giáo khoa không ghi số tuần.</div>'
      + (FLOW ? '<img class="tv-prog-anh" src="/assets/giaodien/gt-lh-books.webp" alt="" width="64" height="57" decoding="async" onerror="this.style.display=\'none\'">' : '')
      + '</div>'
      + '<div class="tv-search-wrap">'
      + '<i class="tv-search-ic">' + IC.search + '</i>'
      + '<input type="search" class="tv-search" id="tvSearch" value="' + esc(SEARCH_Q) + '" placeholder="Tìm tên bài hoặc tuần…">'
      + '</div>'
      + '<div class="tv-tree">' + (treeHtml || '<p style="font-size:13px;color:#64748b;padding:8px">Không tìm thấy bài phù hợp.</p>') + '</div>'
      + '</aside>'
      + '<div class="tv-main-col">' + stageHtml + '</div>'
      + '</div>';

    bindEvents(flat, activeIdx);
  }

  function selectLesson(ls) {
    if (!ls) return;
    stopSpeech();
    huyKT();
    ACTIVE_LESSON = ls;
    USER_ANSWERS = {};
    GRADED = null;
    OPT_ORDER = {};
    TAB = 'video';
    VID_IDX = 0;
    datLaiQuiz();
    var bk = BOOK_CACHE[GRADE + '-' + VOLUME];
    var thId = findThemeOfLesson(bk, ls.id);
    if (thId) OPEN_THEMES[thId] = true;
    renderApp();
    if (typeof window !== 'undefined' && window.scrollTo) {
      try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
    }
  }

  function bindEvents(flat, activeIdx) {
    var sb = document.getElementById('tvSidebar');
    var mobBtn = document.getElementById('tvMobToggle');
    var sbMask = document.getElementById('tvSbMask');
    // Danh sách bài trên điện thoại: mở thành lớp phủ nằm ngay dưới thanh menu trên cùng,
    // không đè lên menu; chạm ra ngoài hoặc nút Đóng để tắt
    function dongSb() {
      if (sb) sb.classList.remove('open');
      if (sbMask) sbMask.classList.remove('open');
      document.body.classList.remove('tv-sb-mo');
    }
    if (mobBtn && sb) {
      mobBtn.onclick = function () {
        if (sb.classList.contains('open')) { dongSb(); return; }
        var top = document.querySelector('.tv-top');
        var day = top ? Math.round(top.getBoundingClientRect().bottom) : 0;
        sb.style.top = Math.max(day, 0) + 10 + 'px';
        if (sbMask) sbMask.style.top = Math.max(day, 0) + 'px';
        sb.classList.add('open');
        if (sbMask) sbMask.classList.add('open');
        document.body.classList.add('tv-sb-mo');
      };
    }
    if (sbMask) sbMask.onclick = dongSb;
    var sbClose = document.getElementById('tvSbClose');
    if (sbClose) sbClose.onclick = dongSb;
    mount.querySelectorAll('.tv-vol-btn').forEach(function (b) {
      b.onclick = function () {
        var v = Number(b.getAttribute('data-vol'));
        if (v === VOLUME) return;
        stopSpeech();
        VOLUME = v;
        huyKT();
        USER_ANSWERS = {};
        GRADED = null;
        OPT_ORDER = {};
        OPEN_THEMES = {};
        TAB = 'video';
        VID_IDX = 0;
        datLaiQuiz();
        fetchBook(GRADE, VOLUME).then(function (bk) {
          ACTIVE_LESSON = pickDefaultLesson(bk);
          renderApp();
        });
      };
    });
    var searchEl = document.getElementById('tvSearch');
    if (searchEl) {
      searchEl.oninput = function () {
        SEARCH_Q = searchEl.value || '';
        var pos = searchEl.selectionStart;
        renderApp();
        var el2 = document.getElementById('tvSearch');
        if (el2) { el2.focus(); try { el2.setSelectionRange(pos, pos); } catch (e) { } }
      };
    }
    mount.querySelectorAll('.tv-theme-head').forEach(function (h) {
      h.onclick = function () {
        var box = h.parentElement;
        var thId = box.getAttribute('data-th');
        var willCollapse = !box.classList.contains('collapsed');
        box.classList.toggle('collapsed');
        if (thId) OPEN_THEMES[thId] = !willCollapse;
      };
    });
    mount.querySelectorAll('.tv-ls-btn').forEach(function (b) {
      b.onclick = function () {
        var bk = BOOK_CACHE[GRADE + '-' + VOLUME];
        selectLesson(findLessonById(bk, b.getAttribute('data-ls')));
      };
    });
    mount.querySelectorAll('[data-opt-q]').forEach(function (b) {
      b.onclick = function () {
        if (GRADED) return;
        stopSpeech();
        USER_ANSWERS[b.getAttribute('data-opt-q')] = Number(b.getAttribute('data-opt-i'));
        renderApp();
      };
    });
    mount.querySelectorAll('[data-fill]').forEach(function (inp) {
      inp.oninput = function () {
        USER_ANSWERS[inp.getAttribute('data-fill')] = inp.value;
      };
    });
    mount.querySelectorAll('[data-hint-q]').forEach(function (b) {
      b.onclick = function () {
        var box = document.getElementById('hint-' + b.getAttribute('data-hint-q'));
        if (box) box.hidden = !box.hidden;
      };
    });
    mount.querySelectorAll('[data-spk-q]').forEach(function (b) {
      b.onclick = function () {
        var qid = b.getAttribute('data-spk-q');
        var all = KT ? KT.items : (ACTIVE_LESSON.comprehension || []).concat(ACTIVE_LESSON.practice || []);
        var q = null;
        for (var i = 0; i < all.length; i++) if (all[i].id === qid) { q = all[i]; break; }
        if (q) speakChunks(questionSpeech(q, b.getAttribute('data-spk-n')), b, IC.stop);
      };
    });
    mount.querySelectorAll('[data-mo-dn]').forEach(function (b) { b.onclick = function () { moHopDangNhap(false); }; });
    mount.querySelectorAll('[data-mo-dk]').forEach(function (b) { b.onclick = function () { moHopDangNhap(true); }; });
    mount.querySelectorAll('[data-dang-xuat]').forEach(function (b) { b.onclick = dangXuat; });
    mount.querySelectorAll('[data-kt-th]').forEach(function (b) {
      b.onclick = function () {
        dongSb();
        moKT(b.getAttribute('data-kt-th'));
        if (CAN_KHOA && !TK && !HET_HAN) moiDangKyTV('kt');
      };
    });
    var ktStart = document.getElementById('tvKtStart');
    if (ktStart) ktStart.onclick = batDauKT;
    var ktSubmit = document.getElementById('tvKtSubmit');
    if (ktSubmit) ktSubmit.onclick = function () {
      var chua = KT.items.filter(function (q) { var v = USER_ANSWERS[q.id]; return v === undefined || v === null || v === ''; }).length;
      if (chua && !window.confirm('Bé còn ' + chua + ' câu chưa làm. Nộp bài luôn nhé?')) return;
      nopKT(false);
    };
    var ktAgain = document.getElementById('tvKtAgain');
    if (ktAgain) ktAgain.onclick = function () { moKT(KT.themeId); };
    var speakBtn = document.getElementById('tvSpeakBtn');
    if (speakBtn) {
      speakBtn.onclick = function () { speakLesson(ACTIVE_LESSON, speakBtn); };
    }
    var gradeBtn = document.getElementById('tvGradeBtn');
    if (gradeBtn) {
      gradeBtn.onclick = function () {
        GRADED = gradeLesson(ACTIVE_LESSON, USER_ANSWERS);
        saveProgress(GRADE, ACTIVE_LESSON.id, GRADED);
        luuLenMay(ACTIVE_LESSON.id, ACTIVE_LESSON.displayNo + ': ' + ACTIVE_LESSON.title, 'bai', GRADED);
        renderApp();
      };
    }
    var retryBtn = document.getElementById('tvRetryBtn');
    if (retryBtn) {
      retryBtn.onclick = function () {
        stopSpeech();
        USER_ANSWERS = {};
        GRADED = null;
        OPT_ORDER = {};
        renderApp();
      };
    }
    var prevBtn = document.getElementById('tvPrevBtn');
    if (prevBtn && activeIdx > 0) {
      prevBtn.onclick = function () { selectLesson(flat[activeIdx - 1].lesson); };
    }
    var nextBtn = document.getElementById('tvNextBtn');
    if (nextBtn && activeIdx >= 0 && activeIdx < flat.length - 1) {
      nextBtn.onclick = function () { selectLesson(flat[activeIdx + 1].lesson); };
    }
    if (FLOW && !KT && document.querySelector('.tv-ftabs')) ganFlow();
  }

  var qs = new URLSearchParams(location.search || '');
  var qTap = Number(qs.get('tap'));
  if (qTap === 1 || qTap === 2) VOLUME = qTap;
  var qBai = qs.get('bai') || '';

  if (readLogin()) DANG_KIEM_TK = true;
  veNutTKTV();
  fetchBook(GRADE, VOLUME).then(function (bk) {
    ACTIVE_LESSON = (qBai && findLessonById(bk, qBai)) || pickDefaultLesson(bk);
    renderApp();
    return kiemTaiKhoanLucMo().then(renderApp);
  }).catch(function (err) {
    mount.innerHTML = '<div class="tv-stage"><p>Không tải được dữ liệu Tiếng Việt Lớp ' + GRADE + ': ' + esc(err && err.message) + '</p></div>';
  });
})(typeof window !== 'undefined' ? window : this);
