/* Engine Kho Đề Kiểm Tra Định Kỳ & Phòng Thi Thử — Góc Học Tập */
(function () {
  'use strict';

  var KHOA_DN = 'toan_dn';
  var KHOA_HS = 'gc_hoc_sinh';
  var KHOA_TAM = 'gc_dethi_tam_v1';   // bài đang làm dở (sessionStorage): tải lại trang không mất bài
  var BAN_DL = 14;                     // tăng khi sửa lop-*.json để trình duyệt tải bản mới
  var CACHE = {};
  var LOI_TAI = {};

  var LABELS_MON = {
    all: 'Tất cả môn',
    toan: 'Toán',
    'tieng-anh': 'Tiếng Anh',
    'tieng-viet': 'Tiếng Việt'
  };
  var LABELS_KY = {
    all: 'Tất cả kỳ thi',
    gk1: 'Giữa kỳ 1',
    ck1: 'Cuối kỳ 1',
    gk2: 'Giữa kỳ 2',
    ck2: 'Cuối kỳ 2'
  };

  /* Dạng đề (25/12/2026): cùng ba dạng với Đề cương ôn tập. Đề chưa gắn dạng (exam.dang) chỉ hiện ở "Tất cả dạng". */
  var LABELS_DANG = { 'all': 'Tất cả dạng', 'co-ban': 'Bám sát SGK', 'tong-hop': 'Tổng hợp', 'nang-cao': 'Nâng cao' };

  var SVG_CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>';
  var SVG_LIST = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>';
  var SVG_STAR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m12 2 2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
  var SVG_PRINT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>';
  var SVG_PLAY = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* Chữ của đề hiện ra trang: số có lớp nghìn viết liền một khối ("115 000 000"), không bị ngắt giữa số khi xuống dòng */
  function escSo(s) {
    return esc(s).replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');
  }

  /* Số kèm đơn vị: "24 cm²", nhưng "40%", "60°" viết liền */
  function kemDonVi(so, dv) {
    return so + (dv ? (/^[°%]/.test(dv) ? '' : ' ') + dv : '');
  }

  /* Hai cách đặt dấu thanh ở tiếng có vần oa, oe, uy đều chấm là đúng: "hoá" = "hóa", "khoẻ" = "khỏe", "thuỷ" = "thủy" */
  var DAU_THANH = { 'òa': 'oà', 'óa': 'oá', 'ỏa': 'oả', 'õa': 'oã', 'ọa': 'oạ', 'òe': 'oè', 'óe': 'oé', 'ỏe': 'oẻ', 'õe': 'oẽ', 'ọe': 'oẹ', 'ùy': 'uỳ', 'úy': 'uý', 'ủy': 'uỷ', 'ũy': 'uỹ', 'ụy': 'uỵ' };

  function normText(s) {
    var v = String(s == null ? '' : s);
    if (v.normalize) v = v.normalize('NFC');
    return v
      .trim()
      .toLowerCase()
      .replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'")                   // I’m, don’t gõ bằng dấu nháy cong
      .replace(/[òóỏõọ][ae]|[ùúủũụ]y/g, function (x) { return DAU_THANH[x] || x; })
      .replace(/[.!?]+$/g, '')
      .replace(/\s+/g, ' ');
  }

  function matchFill(userVal, acceptedList) {
    var raw = normText(userVal);
    if (!raw) return false;
    var variants = [raw];
    if (raw.indexOf(',') !== -1) variants.push(raw.replace(/,/g, '.'));
    if (raw.indexOf('.') !== -1) variants.push(raw.replace(/\./g, ','));
    /* Số thập phân viết thừa chữ số 0 ở tận cùng phần thập phân vẫn là số đó: 2,800 = 2,8; 4,00 = 4 */
    if (/^\d[\d ]*,\d*0$/.test(raw)) variants.push(raw.replace(/0+$/, '').replace(/,$/, ''));

    var list = Array.isArray(acceptedList) ? acceptedList : [];
    for (var i = 0; i < list.length; i++) {
      var target = normText(list[i]);
      if (!target) continue;
      for (var j = 0; j < variants.length; j++) {
        if (variants[j] === target) return true;
      }
    }
    return false;
  }

  /* Câu nhiều ô điền (type 'fillm', 25/12/2026): q.o = [{nhan, sau, acceptedAnswers}], câu trả lời là mảng chuỗi theo từng ô.
     Chấm từng ô, điểm của câu chia đều theo số ô đúng; câu tính là đúng khi đúng hết các ô. */
  function oCuaCau(q) { return Array.isArray(q && q.o) ? q.o : []; }
  function chamNhieuO(q, ans) {
    var o = oCuaCau(q), a = Array.isArray(ans) ? ans : [], dung = 0, co = 0, tung = [];
    for (var i = 0; i < o.length; i++) {
      var v = typeof a[i] === 'string' ? a[i] : '';
      var c = normText(v) !== '';
      var d = c && matchFill(v, o[i].acceptedAnswers);
      if (c) co++;
      if (d) dung++;
      tung.push(d);
    }
    return { dung: dung, co: co, tong: o.length, tung: tung };
  }
  /* Câu đã trả lời xong chưa (câu nhiều ô: phải điền đủ các ô) */
  function daTraLoi(q, a) {
    if (q.type === 'mcq') return typeof a === 'number' && a >= 0;
    if (q.type === 'fill') return typeof a === 'string' && normText(a) !== '';
    if (q.type === 'tf') return typeof a === 'boolean';
    if (q.type === 'fillm') { var r = chamNhieuO(q, a); return r.tong > 0 && r.co === r.tong; }
    return false;
  }
  /* Câu Tiếng Việt (bai là tên chủ đề) có nhãn chừa chỗ trống "…": ghép luôn đáp án vào chỗ trống ("…ỉ hè" + "ngh" → "nghỉ hè").
     Câu đánh số thứ tự các việc: chỉ ghi dãy số theo thứ tự các ô, việc nào trước việc nào sau đã có ở phần giải thích. */
  function dapAnNhieuO(q) {
    if (q.phai) return oCuaCau(q).map(function (o, i) { return (i + 1) + ' – ' + o.acceptedAnswers[0]; }).join(';  ');
    if (q.dangBai && oCuaCau(q)[0] && oCuaCau(q)[0].anh) return 'Số ghi dưới các tranh, từ trái sang phải: ' + oCuaCau(q).map(function (o) { return o.acceptedAnswers[0]; }).join(', ');
    if (typeof q.bai !== 'number' && /^Đánh số /.test(q.prompt || '')) {
      return 'Số điền lần lượt: ' + oCuaCau(q).map(function (o) { return (o.acceptedAnswers && o.acceptedAnswers[0]) || ''; }).join(', ');
    }
    return oCuaCau(q).map(function (o) {
      var da = kemDonVi((o.acceptedAnswers && o.acceptedAnswers[0]) || '', o.sau);
      if (typeof q.bai === 'string' && o.nhan && o.nhan.indexOf('…') !== -1) return o.nhan.replace('…', da);
      return (o.nhan ? o.nhan + ' ' : '') + da;
    }).join(';  ');
  }

  /* Đáp án câu điền ở trang đáp án của bản in: đáp số là số có đơn vị, số có lớp nghìn, số thập phân, phân số, hỗn số thì chỉ in cách viết thứ nhất kèm đơn vị
     ("4,03 cm²", "1 344", "3/4", "60 km/h"); còn lại (từ, câu, số viết được bằng chữ) in tối đa ba cách viết được chấp nhận */
  function dapAnDien(q) {
    if (q.dangBai) return (q.acceptedAnswers || [])[0] || '';                // đề Tiếng Anh: các cách viết đủ, viết tắt đều chấm đúng, chỉ in cách thứ nhất
    var ds = (q.acceptedAnswers || []).slice(0, 3);
    if (/^\d/.test(ds[0] || '') && (q.unit || /[,\/]|\d \d{3}/.test(ds.join(' ')))) {
      return kemDonVi(ds[0], q.unit);
    }
    return ds.join(' / ');
  }

  function gradeExam(exam, answers) {
    var qs = Array.isArray(exam && exam.questions) ? exam.questions : [];
    var totalPts = 0;
    var earnedPts = 0;
    var correctCount = 0;
    var items = [];

    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var pts = Number(q.points) > 0 ? Number(q.points) : 1;
      totalPts += pts;
      var ans = answers ? answers[q.id] : undefined;
      var isAnswered = false;
      var isCorrect = false;
      var motPhan = null;

      if (q.type === 'fillm') {
        motPhan = chamNhieuO(q, ans);
        isAnswered = motPhan.co > 0;
        isCorrect = motPhan.tong > 0 && motPhan.dung === motPhan.tong;
      } else if (q.type === 'mcq') {
        isAnswered = typeof ans === 'number' && ans >= 0;
        isCorrect = isAnswered && ans === q.answer;
      } else if (q.type === 'fill') {
        isAnswered = typeof ans === 'string' && normText(ans) !== '';
        isCorrect = isAnswered && matchFill(ans, q.acceptedAnswers);
      } else if (q.type === 'tf') {
        isAnswered = typeof ans === 'boolean';
        isCorrect = isAnswered && ans === Boolean(q.answer);
      }

      var duoc = isCorrect ? pts : (motPhan && motPhan.tong ? pts * motPhan.dung / motPhan.tong : 0);
      earnedPts += duoc;
      if (isCorrect) correctCount += 1;
      items.push({
        id: q.id,
        isAnswered: isAnswered,
        isCorrect: isCorrect,
        userAnswer: ans,
        points: pts,
        earned: Math.round(duoc * 100) / 100,
        tung: motPhan ? motPhan.tung : null,
        soDung: motPhan ? motPhan.dung : null
      });
    }

    var score10 = totalPts > 0 ? Math.round((earnedPts / totalPts) * 100) / 10 : 0;
    var badge = 'Cần cố gắng thêm';
    var praise = 'Không sao đâu! Mỗi lần luyện đề là một bước tiến bộ. Bé hãy đọc kỹ lời giải bên dưới nhé.';
    if (score10 >= 9) {
      badge = 'Xuất sắc';
      praise = 'Tuyệt vời! Bé nắm rất chắc kiến thức và làm bài cực kỳ cẩn thận.';
    } else if (score10 >= 7.5) {
      badge = 'Giỏi lắm';
      praise = 'Kết quả rất tốt! Bé chỉ cần xem lại vài lỗi nhỏ để đạt điểm 10 tròn nhé.';
    } else if (score10 >= 5) {
      badge = 'Hoàn thành tốt';
      praise = 'Bé đã hoàn thành bài thi! Hãy xem phần giải thích các câu sai để ghi nhớ lâu hơn.';
    }

    return {
      score10: score10,
      earnedPts: Math.round(earnedPts * 100) / 100,
      totalPts: Math.round(totalPts * 100) / 100,
      correctCount: correctCount,
      totalCount: qs.length,
      badge: badge,
      praise: praise,
      items: items
    };
  }

  // Cho phép test thuần logic trong JSC / Unit Test mà không cần DOM
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (typeof globalThis !== 'undefined') {
      globalThis.DeThiCore = {
        chamNhieuO: chamNhieuO,
        daTraLoi: daTraLoi,
        normText: normText,
        matchFill: matchFill,
        gradeExam: gradeExam
      };
    }
    return;
  }

  function docNhoHS() {
    try {
      var dn = JSON.parse(localStorage.getItem(KHOA_DN) || 'null');
      var hs = JSON.parse(localStorage.getItem(KHOA_HS) || 'null');
      return { dn: dn, hs: hs };
    } catch (e) {
      return { dn: null, hs: null };
    }
  }

  function khoaLuuKetQua() {
    var st = docNhoHS();
    if (st.dn && st.dn.sdt && st.dn.pass) {
      var sdtGon = String(st.dn.sdt).replace(/\D/g, '').replace(/^0+/, '');
      var pass = String(st.dn.pass).trim().toUpperCase();
      if (sdtGon && pass) return 'gc_dethi_v1_' + sdtGon + '_' + pass;
    }
    return 'gc_dethi_v1_guest';
  }

  function docKetQua() {
    try {
      return JSON.parse(localStorage.getItem(khoaLuuKetQua()) || '{}') || {};
    } catch (e) {
      return {};
    }
  }

  function luuKetQua(examId, result, spentSeconds) {
    var key = khoaLuuKetQua();
    var all = docKetQua();
    var prev = all[examId] || { bestScore: 0, attempts: 0, history: [] };
    var entry = {
      score10: result.score10,
      correct: result.correctCount,
      total: result.totalCount,
      spentSeconds: spentSeconds,
      at: new Date().toISOString()
    };
    prev.attempts = (prev.attempts || 0) + 1;
    prev.lastScore = result.score10;
    prev.lastAt = entry.at;
    prev.bo = state.bo || 1;                 // bộ số vừa làm: lần sau "Bắt đầu làm đề" mở bộ kế tiếp
    prev.bestScore = Math.max(Number(prev.bestScore) || 0, result.score10);
    prev.history = [entry].concat(Array.isArray(prev.history) ? prev.history : []).slice(0, 20);
    all[examId] = prev;
    try {
      localStorage.setItem(key, JSON.stringify(all));
    } catch (e) {}
    return prev;
  }

  /* Bản 07/12: học sinh đã đăng nhập thì gửi điểm lên máy chủ (sheet DeThi_LichSu),
     phụ huynh / quản trị xem trong /update. Khách chưa đăng nhập chỉ lưu trên máy. */
  function guiDiemLenMay(exam, res, spent) {
    var hien = function (html) {
      state.luuMay = html;
      var el = document.getElementById('dtLuuMay');
      if (el) el.innerHTML = html;
    };
    var st = docNhoHS();
    var api = window.TaiKhoanHS;
    if (!st.dn || !st.dn.sdt || !st.dn.pass || !api || typeof api.goiMay !== 'function') {
      hien('Điểm mới lưu trên máy này. <a href="/">Đăng nhập tài khoản học sinh</a> để lưu vào tài khoản.');
      return;
    }
    hien('Đang lưu điểm vào tài khoản…');
    api.goiMay(null, 'luuKetQuaDeThi', {
      sdt: st.dn.sdt, pass: st.dn.pass, maDe: exam.id, tenDe: exam.title || '',
      lop: exam.grade, mon: exam.subject, ky: exam.term,
      diem: res.score10, soDung: res.correctCount, tongCau: res.totalCount, thoiGianLam: spent
    }).then(function (d) {
      if (d && d.ok && d.daLuu) hien('✓ Đã lưu điểm vào tài khoản của bé.');
      else if (d && d.ok && d.hetHan) hien('Tài khoản đã hết hạn nên điểm chỉ lưu trên máy này.');
      else hien(esc('Chưa lưu được điểm lên tài khoản' + (d && d.loi ? ': ' + d.loi : '') + '. Điểm vẫn lưu trên máy này.'));
    }).catch(function (err) {
      hien(esc('Chưa lưu được điểm lên tài khoản (' + (err && err.message ? err.message : 'lỗi mạng') + '). Điểm vẫn lưu trên máy này.'));
    });
  }

  function fmtTime(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function fmtDurationText(sec) {
    var s = Math.max(0, Math.floor(sec));
    var m = Math.floor(s / 60);
    var r = s % 60;
    if (m === 0) return r + ' giây';
    if (r === 0) return m + ' phút';
    return m + ' phút ' + r + ' giây';
  }

  function taiLopJson(lop) {
    if (CACHE[lop]) return Promise.resolve(CACHE[lop]);
    return fetch('/de-thi/lop-' + lop + '.json?v=' + BAN_DL)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var list = Array.isArray(data && data.exams) ? data.exams : [];
        CACHE[lop] = list;
        delete LOI_TAI[lop];
        return list;
      })
      .catch(function () {
        LOI_TAI[lop] = true;
        return [];
      });
  }

  function taiTheoBoLoc(lop) {
    if (lop && lop !== 'all') {
      return taiLopJson(Number(lop));
    }
    return Promise.all([1, 2, 3, 4, 5].map(taiLopJson)).then(function (groups) {
      var merged = [];
      for (var i = 0; i < groups.length; i++) {
        merged = merged.concat(groups[i] || []);
      }
      return merged;
    });
  }

  var state = {
    lop: 'all',
    mon: 'all',
    ky: 'all',
    dang: 'all',
    bo: 1,
    boUrl: 0,
    deId: '',
    exams: [],
    loading: true,
    mode: 'hub', // 'hub' | 'taking' | 'review'
    activeExam: null,
    answers: {},
    activeQ: 0,
    remainingSec: 0,
    totalSec: 0,
    paused: false,
    timerId: null,
    endAt: 0,
    goc: null,
    inId: '',
    loiTai: false,
    result: null
  };

  function docUrl() {
    var sp = new URLSearchParams(window.location.search || '');
    var l = sp.get('lop');
    if (l && /^[1-5]$/.test(l)) state.lop = l;
    var m = sp.get('mon');
    if (m && LABELS_MON[m]) state.mon = m;
    var k = sp.get('ky');
    if (k && LABELS_KY[k]) state.ky = k;
    var dg = sp.get('dang');
    if (dg && LABELS_DANG[dg]) state.dang = dg;
    var b = sp.get('bo');
    if (b && /^[1-9]$/.test(b)) state.boUrl = Number(b);
    var d = sp.get('de');
    if (d) state.deId = d;
    var xi = sp.get('in');
    if (xi) state.inId = xi;
  }

  function dongBoUrl() {
    if (!window.history || !window.history.replaceState) return;
    var sp = new URLSearchParams();
    if (state.lop !== 'all') sp.set('lop', state.lop);
    if (state.mon !== 'all') sp.set('mon', state.mon);
    if (state.ky !== 'all') sp.set('ky', state.ky);
    if (state.dang !== 'all') sp.set('dang', state.dang);
    if (state.mode === 'print' && state.activeExam) sp.set('in', state.activeExam.id);
    else if (state.mode !== 'hub' && state.activeExam) sp.set('de', state.activeExam.id);
    if (state.mode !== 'hub' && state.activeExam && state.bo > 1) sp.set('bo', state.bo);
    var qs = sp.toString();
    var target = window.location.pathname + (qs ? '?' + qs : '');
    try {
      window.history.replaceState(null, '', target);
    } catch (e) {}
  }

  function dungDongHo() {
    if (state.timerId) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  /* Đồng hồ tính theo mốc giờ kết thúc (endAt) chứ không đếm từng nhịp:
     trình duyệt làm chậm setInterval khi tab ẩn hoặc máy tạm ngủ thì giờ vẫn đúng. */
  function tinhConLai() {
    if (state.mode === 'taking' && !state.paused && state.endAt) {
      state.remainingSec = Math.max(0, Math.round((state.endAt - Date.now()) / 1000));
    }
    return state.remainingSec;
  }

  function datTamDung(dung) {
    if (dung) {
      tinhConLai();
      state.paused = true;
    } else {
      state.paused = false;
      state.endAt = Date.now() + state.remainingSec * 1000;
    }
    luuTam();
  }

  function luuTam() {
    if (state.mode !== 'taking' || !state.activeExam) return;
    tinhConLai();
    var thuTu = {};
    (state.activeExam.questions || []).forEach(function (q) { if (q._thuTu) thuTu[q.id] = q._thuTu; });
    try {
      sessionStorage.setItem(KHOA_TAM, JSON.stringify({
        id: state.activeExam.id, answers: state.answers, remainingSec: state.remainingSec,
        paused: state.paused, thuTu: thuTu, bo: state.bo || 1, at: Date.now()
      }));
    } catch (e) {}
  }

  function xoaTam() {
    try { sessionStorage.removeItem(KHOA_TAM); } catch (e) {}
  }

  function docTam(id) {
    try {
      var t = JSON.parse(sessionStorage.getItem(KHOA_TAM) || 'null');
      if (t && t.id === id && Date.now() - (t.at || 0) < 12 * 3600 * 1000) return t;
    } catch (e) {}
    return null;
  }

  function batDongHo() {
    dungDongHo();
    var nhip = 0;
    state.timerId = setInterval(function () {
      if (state.paused || state.mode !== 'taking') return;
      tinhConLai();
      if (++nhip % 10 === 0) luuTam();
      var el = document.getElementById('dtTimerText');
      var wrap = document.getElementById('dtTimerVal');
      if (el) el.textContent = fmtTime(state.remainingSec);
      if (wrap && state.remainingSec <= 300) wrap.classList.add('low');
      if (state.remainingSec <= 0) {
        state.remainingSec = 0;
        nopBai(true);
      }
    }, 1000);
  }

  function demDaLam(exam, answers) {
    var qs = exam.questions || [];
    var n = 0;
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var a = answers[q.id];
      if (daTraLoi(q, a)) n++;
    }
    return n;
  }

  /* Mỗi lượt làm bài xáo thứ tự phương án trắc nghiệm (đáp án được tính lại theo thứ tự mới),
     để bé không quen vị trí đáp án. Phương án dạng "Không so sánh được / Không có ai" giữ ở cuối.
     thuTuCo: thứ tự đã lưu khi khôi phục bài làm dở. */
  function xaoDe(exam, thuTuCo) {
    var ban = {};
    for (var k in exam) if (Object.prototype.hasOwnProperty.call(exam, k)) ban[k] = exam[k];
    ban.questions = (exam.questions || []).map(function (q) {
      if (q.type !== 'mcq' || !Array.isArray(q.options) || q.options.length < 2) return q;
      var n = q.options.length, thuTu = null;
      var cu = thuTuCo && thuTuCo[q.id];
      /* Phương án là nhãn đã ghi trong hình vẽ, đang xếp đúng thứ tự (Hình A, Kho B, Điểm C…): giữ nguyên, để chữ A của phương án không đi với Hình C.
         Cùng luật với giu của Đề cương (doi_cau trong tools/de-cuong/dung_du_lieu.py) */
      var tenHinh = q.options.every(function (o) { return /(^|\s)[A-Z]{1,2}$/.test(String(o)) && String(o).replace(/[A-Z]{1,2}$/, '') === String(q.options[0]).replace(/[A-Z]{1,2}$/, ''); }) &&
        q.options.slice().sort().join('|') === q.options.join('|');
      if (Array.isArray(cu) && cu.length === n && cu.slice().sort().join() === Array.apply(null, Array(n)).map(function (_, i) { return i; }).join()) {
        thuTu = cu.slice();
      } else if (tenHinh || q.giu) {
        thuTu = q.options.map(function (_, i) { return i; });
      } else {
        var giua = [], cuoi = [];
        for (var i = 0; i < n; i++) (/^Không (so sánh|có)/.test(String(q.options[i])) ? cuoi : giua).push(i);
        for (var j = giua.length - 1; j > 0; j--) {
          var r = Math.floor(Math.random() * (j + 1)), t = giua[j]; giua[j] = giua[r]; giua[r] = t;
        }
        thuTu = giua.concat(cuoi);
      }
      var q2 = {};
      for (var kk in q) if (Object.prototype.hasOwnProperty.call(q, kk)) q2[kk] = q[kk];
      q2.options = thuTu.map(function (i) { return q.options[i]; });
      if (Array.isArray(q.optAnh)) q2.optAnh = thuTu.map(function (i) { return q.optAnh[i]; });
      q2.answer = thuTu.indexOf(q.answer);
      q2._thuTu = thuTu;
      return q2;
    });
    return ban;
  }

  /* Bộ số (25/12/2026): đề có soBo > 1 thì cùng dạng câu nhưng có nhiều bộ số liệu. Bộ 1 nằm sẵn trong lop-N.json (questions);
     bộ 2 trở đi ở /de-thi/bo-<mã đề>.json, chỉ tải khi cần. state.goc luôn là đề gốc (bộ 1), state.bo là bộ đang mở.
     Đề Tiếng Việt (27/12/2026): mỗi bộ là {questions, baiDoc, phanViet} – đổi cả bài đọc, câu hỏi và phần Viết; trên trang gọi là "bộ đề". */
  var BO = {};
  var CHU_BO = {
    so: { ten: 'Bộ số', nho: 'bộ số', doi: 'Đổi số liệu', khac: 'Làm bộ số khác', goi: 'Cùng dạng câu, đổi số liệu', the: 'Cùng dạng câu, mỗi bộ một số liệu khác' },
    de: { ten: 'Bộ đề', nho: 'bộ đề', doi: 'Đổi bài đọc', khac: 'Làm bộ đề khác', goi: 'Cùng dạng đề, đổi bài đọc và câu hỏi', the: 'Cùng dạng đề, mỗi bộ một bài đọc và câu hỏi khác' },
    ta: { ten: 'Bộ đề', nho: 'bộ đề', doi: 'Đổi câu hỏi', khac: 'Làm bộ đề khác', goi: 'Cùng dạng đề, đổi bài nghe, tranh, bài đọc và câu hỏi', the: 'Cùng dạng đề, mỗi bộ một bài nghe, bài đọc và câu hỏi khác' }
  };
  function chuBo(exam) { return exam && exam.subject === 'tieng-viet' ? CHU_BO.de : exam && exam.subject === 'tieng-anh' ? CHU_BO.ta : CHU_BO.so; }
  function soBo(exam) { return Number(exam && exam.soBo) > 1 ? Number(exam.soBo) : 1; }
  function taiBo(exam) {
    if (soBo(exam) < 2 || BO[exam.id]) return Promise.resolve(BO[exam.id] || null);
    return fetch('/de-thi/bo-' + exam.id + '.json?v=' + BAN_DL)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { BO[exam.id] = (d && d.bo) || {}; return BO[exam.id]; })
      .catch(function () { return null; });
  }
  function deTheoBo(exam, bo) {
    var n = Number(bo) || 1, ban = {};
    for (var k in exam) if (Object.prototype.hasOwnProperty.call(exam, k)) ban[k] = exam[k];
    var b = n > 1 && n <= soBo(exam) && BO[exam.id] && BO[exam.id][n];
    if (Array.isArray(b)) ban.questions = b;
    else if (b && Array.isArray(b.questions)) {
      ban.questions = b.questions;
      if (b.baiDoc) ban.baiDoc = b.baiDoc;
      if (b.phanViet) ban.phanViet = b.phanViet;
      if (b.phanNoi) ban.phanNoi = b.phanNoi;
    } else n = 1;                                            // chưa tải được bộ khác (mất mạng): dùng bộ 1
    ban._bo = n;
    return ban;
  }
  /* Bộ số sẽ mở khi bấm "Bắt đầu làm đề": chưa làm lần nào thì bộ 1, đã làm thì bộ kế tiếp bộ vừa làm */
  function boKeTiep(exam, rec) {
    var n = soBo(exam), cu = Number(rec && rec.bo) || 0;
    return n < 2 || !cu ? 1 : cu % n + 1;
  }

  function moDe(goc, tam, bo) {
    var n = Number(tam && tam.bo) || Number(bo) || 1;
    if (n > 1 && soBo(goc) > 1 && !BO[goc.id]) {
      taiBo(goc).then(function () { batDauDe(goc, tam, n); });
      return;
    }
    batDauDe(goc, tam, n);
  }

  function batDauDe(goc, tam, bo) {
    var exam = deTheoBo(goc, bo);
    var defaultMin = (exam.grade <= 2) ? 35 : 40;
    var mins = Number(exam.durationMinutes) > 0 ? Number(exam.durationMinutes) : defaultMin;
    state.goc = goc;
    state.bo = exam._bo;
    state.activeExam = xaoDe(exam, tam && tam.thuTu);
    state.answers = (tam && tam.answers && typeof tam.answers === 'object') ? tam.answers : {};
    state.activeQ = 0;
    state.totalSec = mins * 60;
    state.remainingSec = tam ? Math.max(1, Math.min(mins * 60, Number(tam.remainingSec) || mins * 60)) : mins * 60;
    state.paused = !!(tam && tam.paused);
    state.endAt = Date.now() + state.remainingSec * 1000;
    state.result = null;
    state.luuMay = '';
    state.mode = 'taking';
    dongBoUrl();
    render();
    batDongHo();
    luuTam();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* Xem trước & in đề (không bấm giờ): phụ huynh in đề trống cho bé làm trên giấy, in kèm đáp án để chấm. */
  function moXem(goc, bo) {
    var n = Number(bo) || 1;
    if (n > 1 && soBo(goc) > 1 && !BO[goc.id]) {
      taiBo(goc).then(function () { batDauXem(goc, n); });
      return;
    }
    batDauXem(goc, n);
  }

  function batDauXem(goc, bo) {
    var exam = deTheoBo(goc, bo);
    dungDongHo();
    state.goc = goc;
    state.bo = exam._bo;
    state.activeExam = exam;
    state.answers = {};
    state.activeQ = 0;
    state.paused = false;
    state.result = null;
    state.mode = 'print';
    dongBoUrl();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function inTrang(kemDapAn) {
    document.body.classList.toggle('in-dap-an', !!kemDapAn);
    choTranh(function () { window.print(); });
  }
  /* Đề Tiếng Anh có tranh tải rời (/assets/ta): đợi đủ tranh rồi mới mở hộp in, quá 6 giây thì in luôn */
  function choTranh(xong) {
    var ds = Array.prototype.filter.call(document.querySelectorAll('img[src^="/assets/ta/"]'), function (a) { return !a.complete; }), con = ds.length, da = false;
    function het() { if (!da) { da = true; xong(); } }
    if (!con) { het(); return; }
    ds.forEach(function (a) { var f = function () { con--; if (!con) het(); }; a.addEventListener('load', f); a.addEventListener('error', f); });
    setTimeout(het, 6000);
  }
  window.addEventListener('afterprint', function () { document.body.classList.remove('in-dap-an'); });

  function nopBai(tuDong) {
    var exam = state.activeExam;
    if (!exam) return;
    var qs = exam.questions || [];
    var daLam = demDaLam(exam, state.answers);
    if (!tuDong && daLam < qs.length) {
      var conLai = qs.length - daLam;
      if (!window.confirm('Bé mới làm ' + daLam + '/' + qs.length + ' câu (còn ' + conLai + ' câu chưa trả lời). Chắc chắn nộp bài ngay chứ?')) {
        return;
      }
    }
    tinhConLai();
    dungDongHo();
    xoaTam();
    state.paused = false;
    state.mode = 'review';
    var spent = Math.max(1, state.totalSec - state.remainingSec);
    var res = gradeExam(exam, state.answers);
    luuKetQua(exam.id, res, spent);
    res.spentSeconds = spent;
    res.autoSubmitted = Boolean(tuDong);
    state.result = res;
    render();
    guiDiemLenMay(exam, res, spent);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function capNhatPalette() {
    var exam = state.activeExam;
    if (!exam) return;
    var qs = exam.questions || [];
    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      var btn = document.querySelector('.dt-pbtn[data-qi="' + i + '"]');
      if (!btn) continue;
      var a = state.answers[q.id];
      var hasAns = daTraLoi(q, a);
      btn.classList.toggle('done', hasAns);
    }
    var doneCount = demDaLam(exam, state.answers);
    var prog = document.getElementById('dtProgressLabel');
    if (prog) {
      prog.textContent = 'Đã làm ' + doneCount + '/' + qs.length + ' câu';
    }
    var fill = document.getElementById('dtProgFill');
    if (fill) {
      fill.style.width = (qs.length > 0 ? Math.round((doneCount / qs.length) * 100) : 0) + '%';
    }
  }

  function renderAccountBox() {
    var st = docNhoHS();
    if (st.dn && st.hs && st.hs.ten) {
      return '<div class="dt-acc-box">'
        + '<span>Đang lưu điểm cho <b>Bé ' + esc(st.hs.ten) + '</b> (' + esc(st.dn.sdt || '') + ')</span>'
        + '</div>';
    }
    return '<div class="dt-acc-box">'
      + '<span>Chế độ tự do · Điểm lưu trên máy này.</span>'
      + '<a class="dt-acc-link" href="/">Đăng nhập tài khoản học sinh →</a>'
      + '</div>';
  }

  function examCardIcon(ex) {
    var g = Number(ex.grade) || 1;
    if (g < 1 || g > 5) g = 1;
    var mon = ex.subject === 'tieng-anh' || ex.subject === 'tieng-viet' ? ex.subject : 'toan';
    return '/assets/giaodien/icon-' + mon + '-' + g + '.png';
  }

  function renderHub(root) {
    var theoLoc = state.exams.filter(function (ex) {
      if (state.lop !== 'all' && String(ex.grade) !== String(state.lop)) return false;
      if (state.mon !== 'all' && ex.subject !== state.mon) return false;
      if (state.ky !== 'all' && ex.term !== state.ky) return false;
      return true;
    });
    /* Hàng "Dạng đề" chỉ hiện khi nhóm đề đang lọc có đề đã gắn dạng; đổi sang nhóm chưa có thì trả về "Tất cả dạng" */
    var coDang = theoLoc.some(function (ex) { return !!LABELS_DANG[ex.dang]; });
    if (!state.loading && !coDang && state.dang !== 'all') { state.dang = 'all'; dongBoUrl(); }
    var filtered = theoLoc.filter(function (ex) { return state.dang === 'all' || ex.dang === state.dang; });
    var saved = docKetQua();
    var artLop = /^[1-5]$/.test(String(state.lop)) ? String(state.lop) : '3';

    var html = ''
      + '<nav class="dt-crumb" aria-label="Đường dẫn"><a href="/">Trang chủ</a> <span>›</span> <span>Kho đề kiểm tra định kỳ</span></nav>'
      + '<section class="dt-hero">'
      + '<div class="dt-hero-left">'
      + '<div class="dt-hero-badges">'
      + '<span class="dt-hbadge">Lớp 1 – Lớp 5</span>'
      + '<span class="dt-hbadge">Chấm điểm thang 10</span>'
      + '<span class="dt-hbadge">In phiếu A4</span>'
      + '</div>'
      + '<h1>Kho Đề Kiểm Tra Định Kỳ Tiểu Học</h1>'
      + '<p>Luyện đề Giữa kỳ 1, Cuối kỳ 1, Giữa kỳ 2 và Cuối kỳ 2 môn Toán, Tiếng Việt (Kết nối tri thức với cuộc sống) và Tiếng Anh (Global Success). Đồng hồ bấm giờ 35–40 phút, lời giải chi tiết từng câu, in đề A4 kèm đáp án.</p>'
      + renderAccountBox()
      + '</div>'
      + '<div class="dt-hero-art" aria-hidden="true">'
      + '<img src="/assets/giaodien/ht-be-toan-lop-' + artLop + '.png" alt="">'
      + '<img class="sub" src="/assets/giaodien/ht-be-tieng-anh-lop-' + artLop + '.png" alt="">'
      + '</div>'
      + '</section>'
      + '<section class="dt-filters" aria-label="Bộ lọc kho đề">'
      + '<div class="dt-filter-row"><span class="dt-filter-label">Khối lớp:</span>'
      + ['all', '1', '2', '3', '4', '5'].map(function (l) {
        if (l === 'all') {
          return '<button type="button" class="dt-chip' + (state.lop === 'all' ? ' active' : '') + '" data-filter="lop" data-val="all">Tất cả lớp</button>';
        }
        return '<button type="button" class="dt-chip has-dot l' + l + (state.lop === l ? ' active' : '') + '" data-filter="lop" data-val="' + l + '"><i>' + l + '</i><span>Lớp ' + l + '</span></button>';
      }).join('')
      + '</div>'
      + '<div class="dt-filter-row"><span class="dt-filter-label">Môn học:</span>'
      + ['all', 'toan', 'tieng-viet', 'tieng-anh'].map(function (m) {
        return '<button type="button" class="dt-chip' + (state.mon === m ? ' active' : '') + '" data-filter="mon" data-val="' + m + '">'
          + esc(LABELS_MON[m]) + '</button>';
      }).join('')
      + '</div>'
      + '<div class="dt-filter-row"><span class="dt-filter-label">Kỳ thi:</span>'
      + ['all', 'gk1', 'ck1', 'gk2', 'ck2'].map(function (k) {
        return '<button type="button" class="dt-chip' + (state.ky === k ? ' active' : '') + '" data-filter="ky" data-val="' + k + '">'
          + esc(LABELS_KY[k]) + '</button>';
      }).join('')
      + '</div>'
      + (coDang ? ('<div class="dt-filter-row"><span class="dt-filter-label">Dạng đề:</span>'
        + ['all', 'co-ban', 'tong-hop', 'nang-cao'].map(function (g) {
          return '<button type="button" class="dt-chip' + (g !== 'all' ? ' dang-' + g : '') + (state.dang === g ? ' active' : '') + '" data-filter="dang" data-val="' + g + '">'
            + esc(LABELS_DANG[g]) + '</button>';
        }).join('')
        + '</div>') : '')
      + '</section>'
      + '<div class="dt-sub-bar">'
      + '<div class="dt-count-note">' + (state.loading ? 'Đang tải kho đề...' : ('Hiển thị <b>' + filtered.length + '</b> đề kiểm tra')) + '</div>'
      + '<div class="dt-grade-hubs">'
      + '<span>Góc ôn tập:</span>'
      + [1, 2, 3, 4, 5].map(function (n) { return '<a href="/lop-' + n + '">Lớp ' + n + '</a>'; }).join('')
      + '</div>'
      + '</div>';

    if (state.loading) {
      html += '<div class="dt-loading">Đang tải danh sách đề thi...</div>';
    } else if (state.loiTai && !filtered.length) {
      html += '<div class="dt-empty">'
        + '<h3>Chưa tải được kho đề</h3>'
        + '<p>Có thể mạng đang chập chờn. Bé kiểm tra kết nối Internet rồi bấm <b>Tải lại</b> nhé.</p>'
        + '<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
        + '<button type="button" class="dt-btn" id="dtReloadData">Tải lại</button>'
        + '</div>'
        + '</div>';
    } else if (!filtered.length) {
      html += '<div class="dt-empty">'
        + '<h3>Chưa có đề kiểm tra khớp bộ lọc này</h3>'
        + '<p>Kho hiện có đề Giữa kỳ 1, Cuối kỳ 1, Giữa kỳ 2 và Cuối kỳ 2 cho Lớp 1–5 (Toán, Tiếng Việt &amp; Tiếng Anh). Bé hãy chuyển bộ lọc hoặc bấm nút bên dưới để xem tất cả đề hiện có.</p>'
        + '<div style="margin-top:16px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">'
        + '<button type="button" class="dt-btn" id="dtResetFilter">Xem tất cả đề hiện có</button>'
        + '<a class="dt-btn sec" style="text-decoration:none" href="/hoc-tap">Về trang Học tập</a>'
        + '</div>'
        + '</div>';
    } else {
      html += '<section class="dt-grid" aria-label="Danh sách đề kiểm tra">';
      for (var i = 0; i < filtered.length; i++) {
        var ex = filtered[i];
        var rec = saved[ex.id];
        var monMa = ex.subject === 'tieng-anh' ? 'ta' : ex.subject === 'tieng-viet' ? 'tv' : 'toan';
        var monCls = 'mon-' + monMa;
        var cardSub = 'sub-' + monMa;
        var qLen = Array.isArray(ex.questions) ? ex.questions.length : 0;
        var mins = Number(ex.durationMinutes) || (ex.grade <= 2 ? 35 : 40);
        html += '<article class="dt-card ' + cardSub + '">'
          + '<div class="dt-card-top">'
          + '<img class="dt-card-img" src="' + examCardIcon(ex) + '" alt="" loading="lazy">'
          + '<div>'
          + '<div class="dt-card-badges">'
          + '<span class="dt-tag">Lớp ' + esc(ex.grade) + '</span>'
          + '<span class="dt-tag ' + monCls + '">' + esc(ex.subjectLabel || LABELS_MON[ex.subject] || ex.subject) + '</span>'
          + '<span class="dt-tag ky">' + esc(ex.termLabel || LABELS_KY[ex.term] || ex.term) + '</span>'
          + (LABELS_DANG[ex.dang] ? '<span class="dt-tag dang dang-' + esc(ex.dang) + '">' + esc(LABELS_DANG[ex.dang]) + '</span>' : '')
          + '</div>'
          + '<h2>' + esc(ex.title) + '</h2>'
          + '</div>'
          + '</div>'
          + '<p>' + escSo(ex.subtitle || '') + '</p>'
          + '<div class="dt-meta-row">'
          + '<span class="dt-meta-item">' + SVG_CLOCK + ' ' + mins + ' phút</span>'
          + '<span class="dt-meta-item">' + SVG_LIST + ' ' + qLen + ' câu hỏi</span>'
          + '<span class="dt-meta-item">' + SVG_STAR + ' Thang điểm ' + esc(ex.totalPoints || 10) + '</span>'
          + (soBo(ex) > 1 ? '<span class="dt-meta-item dt-meta-bo" title="' + chuBo(ex).the + '">' + SVG_LIST + ' ' + soBo(ex) + ' ' + chuBo(ex).nho + '</span>' : '')
          + '</div>'
          + (rec ? '<div class="dt-best-score">' + SVG_STAR + ' Điểm cao nhất: <b>' + esc(rec.bestScore) + '/10</b> · Đã làm ' + esc(rec.attempts) + ' lần</div>' : '')
          + '<div class="dt-card-actions">'
          + '<button type="button" class="dt-btn" data-start-exam="' + esc(ex.id) + '"><span>Bắt đầu làm đề</span>' + SVG_PLAY + '</button>'
          + '<button type="button" class="dt-btn sec" data-print-exam="' + esc(ex.id) + '" title="Xem trước, in đề trống hoặc in kèm đáp án (không bấm giờ)">' + SVG_PRINT + '<span>In đề</span></button>'
          + '</div>'
          + '</article>';
      }
      html += '</section>';
    }

    root.innerHTML = html;

    root.querySelectorAll('[data-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-filter');
        var val = btn.getAttribute('data-val');
        if (kind === 'lop' && state.lop !== val) {
          state.lop = val;
          dongBoUrl();
          napDuLieuVaVe();
        } else {
          state[kind] = val;
          dongBoUrl();
          render();
        }
      });
    });

    var reloadBtn = document.getElementById('dtReloadData');
    if (reloadBtn) reloadBtn.addEventListener('click', function () { napDuLieuVaVe(); });

    root.querySelectorAll('[data-print-exam]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-print-exam');
        for (var j = 0; j < state.exams.length; j++) {
          if (state.exams[j].id === id) { moXem(state.exams[j]); return; }
        }
      });
    });

    var resetBtn = document.getElementById('dtResetFilter');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.lop = 'all';
        state.mon = 'all';
        state.ky = 'all';
        state.dang = 'all';
        dongBoUrl();
        napDuLieuVaVe();
      });
    }

    root.querySelectorAll('[data-start-exam]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-start-exam');
        for (var j = 0; j < state.exams.length; j++) {
          if (state.exams[j].id === id) {
            moDe(state.exams[j], null, boKeTiep(state.exams[j], docKetQua()[id]));
            return;
          }
        }
      });
    });
  }

  /* Tờ đề (25/12/2026): đầu trang, khung thông tin, chân trang theo mẫu tờ Đề cương ôn tập (de-cuong.css .dc-dau-de, .dc-thong-tin, .dc-chan-trang) */
  var SVG_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="11" fill="#12b886"/><rect x="5.5" y="5.5" width="37" height="37" rx="8" fill="#1a3f9e"/>'
    + '<path d="M24 16c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4z" fill="#fff"/><path d="M24 16v17" stroke="#1a3f9e" stroke-width="1.6"/></svg>';
  function fmtDiem(p) { return String(Number(p) > 0 ? Number(p) : 1).replace('.', ','); }
  /* Mã đề in trên tờ đề: toan-lop2-ck1-de3 → T2-CK1-03 */
  function maDe(ex) {
    var mon = ex.subject === 'tieng-viet' ? 'TV' : ex.subject === 'tieng-anh' ? 'TA' : 'T';
    var so = /de(\d+)$/.exec(String(ex.id || ''));
    return mon + esc(ex.grade) + '-' + String(ex.term || '').toUpperCase() + '-' + (so ? (so[1].length < 2 ? '0' : '') + so[1] : '01')
      + (soBo(ex) > 1 ? '-B' + (Number(ex._bo) || 1) : '');
  }

  function ansDisplayFill(q, val) {
    if (typeof val !== 'string' || !normText(val)) return '<i>Chưa trả lời</i>';
    return esc(val) + (q.unit ? ' ' + esc(q.unit) : '');
  }

  /* Bài đọc chung cho nhiều câu (đề Tiếng Việt): hiện trên đầu danh sách câu hỏi, cả khi làm, xem lại và in */
  function htmlBaiDoc(ex) {
    var bd = ex && ex.baiDoc;
    if (!bd || !bd.noiDung) return '';
    return '<section class="dt-bai-doc' + (Number(ex.grade) === 1 ? ' lop-1' : '') + '">'
      + '<div class="dt-bai-doc-nhan">Bài đọc</div>'
      + (bd.tieuDe ? '<h3>' + esc(bd.tieuDe) + '</h3>' : '')
      + '<div class="dt-bai-doc-nd">' + bd.noiDung.split('\n').map(function (d) { return '<p>' + esc(d) + '</p>'; }).join('') + '</div>'
      + (bd.nguon ? '<div class="dt-bai-doc-nguon">' + esc(bd.nguon) + '</div>' : '')
      + '</section>';
  }

  /* Phần Viết của đề Tiếng Việt trên tờ in (27/12/2026): 1. Chính tả (lớp 1–3), 2. Viết câu, viết đoạn văn; lớp 4–5 chỉ có bài viết chọn một trong hai đề.
     chinhTa.kieu 'nghe-viet': đoạn văn chỉ in ở trang đáp án để người lớn đọc; 'nhin-viet': in ngay trên tờ đề để em chép. Lớp 1 dùng dòng kẻ ô li. */
  function dongKe(ex, n) {
    var oLi = Number(ex.grade) === 1;
    return '<div class="dt-viet-dong' + (oLi ? ' oli' : '') + '">' + new Array((Number(n) || 8) + 1).join(oLi ? '<i><u></u><u></u><u></u><u></u></i>' : '<i></i>') + '</div>';
  }
  function htmlPhanViet(ex) {
    var v = ex.phanViet, ct = v.chinhTa, nhin = ct && ct.kieu === 'nhin-viet';
    var dau = '<h3 class="dt-phan">' + esc(v.tieuDe || 'Phần Viết') + '</h3>'
      + '<p class="dt-viet-note">Phần này làm trên giấy, thầy cô hoặc phụ huynh chấm riêng (không tính vào điểm chấm tự động).</p>';
    var khoi2 = '<div class="dt-viet-de">' + (ct && ct.doan ? '2. ' : '') + esc(v.de) + '</div>' + dongKe(ex, v.soDong);
    if (!ct || !ct.doan) return '<section class="dt-viet"><div class="dt-viet-khoi">' + dau + khoi2 + '</div></section>';
    return '<section class="dt-viet"><div class="dt-viet-khoi">' + dau
      + '<div class="dt-viet-de">1. Chính tả (' + (nhin ? 'nhìn – viết' : 'nghe – viết') + '): '
      + (nhin ? 'Em nhìn và viết lại cho đúng, cho đẹp.' : 'Thầy cô hoặc bố mẹ đọc cho em viết (đoạn văn in ở trang đáp án).') + '</div>'
      + (nhin ? '<div class="dt-viet-mau">' + esc(ct.doan) + '</div>' : '')
      + dongKe(ex, ct.soDong) + '</div><div class="dt-viet-khoi">' + khoi2 + '</div></section>';
  }
  /* Trang đáp án của đề Tiếng Việt: đoạn văn đọc cho em viết chính tả, gợi ý chấm phần Viết, cách kiểm tra đọc thành tiếng.
     Tốc độ đọc theo yêu cầu cần đạt cuối mỗi lớp của Chương trình Ngữ văn 2018. */
  var TOC_DO_DOC = { 1: '40–60', 2: '60–70', 3: '70–80', 4: '80–90', 5: '90–100' };
  function htmlDapAnViet(ex) {
    var v = ex.phanViet, ct = v && v.chinhTa, html = '';
    if (!v) return '';
    if (ct && ct.doan && ct.kieu !== 'nhin-viet') {
      html += '<div class="dt-key-viet"><b>Đoạn văn đọc cho em viết chính tả' + (ct.ten ? ' (trích bài “' + esc(ct.ten) + '”)' : '') + ':</b><p class="dt-key-doan">' + esc(ct.doan) + '</p></div>';
    }
    if (Array.isArray(v.goiY) && v.goiY.length) {
      html += '<div class="dt-key-viet"><b>Gợi ý chấm ' + esc(v.tieuDe || 'Phần Viết') + ':</b><ul>'
        + v.goiY.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>';
    }
    if (ex.baiDoc && soBo(ex) > 1 && TOC_DO_DOC[ex.grade]) {
      html += '<div class="dt-key-viet"><b>Đọc thành tiếng (kiểm tra riêng):</b> em đọc to bài “' + esc(ex.baiDoc.tieuDe) + '”, '
        + (Number(ex.grade) === 1 && (ex.term === 'gk1' || ex.term === 'ck1') ? 'đọc rõ từng tiếng, đúng dấu thanh, nghỉ hơi ở dấu chấm.'
          : 'đọc rõ ràng, ngắt nghỉ đúng dấu câu; cuối lớp ' + esc(ex.grade) + ' cần đạt khoảng ' + TOC_DO_DOC[ex.grade] + ' tiếng trong 1 phút.') + '</div>';
    }
    return html;
  }

  /* ===== Đề Tiếng Anh (27/12/2026) =====
     Câu có thêm: nghe [[người, câu]…] máy đọc, lời in ở trang đáp án · anh: tên hình /assets/ta/<tên>.svg · cau: câu tiếng Anh in to · goi: gợi ý chữ cái
     optAnh: tên hình của từng phương án (optChu: kèm chữ) · doan {t, a, v, xd}: bài đọc · hop: từ trong khung · bang: thẻ thông tin · phai [{t|a}]: vế phải của câu nối · o[].anh: tranh của từng ô
     Câu và tranh do tools/tieng-anh dựng từ kho dạng bài Data/hoc/tieng-anh-dang-*.js. */
  function chuTF(q, d) { return q.dangBai && q.dangBai !== 'nghe_dungsai' ? (d ? 'True' : 'False') : (d ? 'Đúng' : 'Sai'); }
  function anhTA(a, alt) { return '<img class="dt-ta-img" src="/assets/ta/' + esc(a) + '.svg" alt="' + esc(alt || 'Tranh') + '" width="120" height="120">'; }
  function chuTA(s) { return esc(s).replace(/_{3,}/g, '<span class="dt-ta-trong"></span>').replace(/\n/g, '<br>'); }
  function dongDoanTA(x, ta) {
    if (x.xd) return x.v.map(function (s) { var m = /^([^:]{1,16}): (.*)$/.exec(s); return '<p>' + (m ? '<b>' + esc(m[1]) + ':</b> ' + ta(m[2]) : ta(s)) + '</p>'; }).join('');
    return '<p>' + x.v.map(ta).join(' ') + '</p>';
  }
  /* Bài đọc đứng trước câu đầu tiên hỏi về nó */
  function htmlDoanTA(x) {
    return '<section class="dt-bai-doc ta">' + (x.a ? anhTA(x.a) : '') + (x.t ? '<h3>' + esc(x.t) + '</h3>' : '') + '<div class="dt-ta-doan">' + dongDoanTA(x, esc) + '</div></section>';
  }
  /* Phần đứng giữa lời dặn và chỗ trả lời; mở khối, renderRunner đóng khối sau chỗ trả lời */
  function moKhoiTA(q, i, che, ans, itemRes) {
    var h = '';
    if (q.nghe && che !== 'in') {
      h += '<div class="dt-ta-nghe no-print"><button type="button" class="dt-btn dt-ta-loa" data-nghe="' + i + '">🔊 Nghe</button><button type="button" class="dt-btn sec dt-ta-loa" data-nghe="' + i + '" data-cham="1">🐢 Nghe chậm</button></div>';
    }
    if (q.bang) h += '<table class="dt-ta-bang">' + q.bang.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table>';
    if (q.hop) h += '<div class="dt-ta-hop">' + q.hop.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>';
    if (q.type === 'fillm' && q.doan) {                                      // đoạn văn có chỗ trống: ô điền nằm ngay trong đoạn
      var daDien = Array.isArray(ans) ? ans : [];
      h += '<div class="dt-ta-khuyet">' + (q.doan.a ? anhTA(q.doan.a) : '') + (q.doan.t ? '<h4>' + esc(q.doan.t) + '</h4>' : '') + dongDoanTA(q.doan, function (s) {
        return esc(s).replace(/\((\d+)\) _{3,}/g, function (m, k) {
          var o = Number(k) - 1, lop = 'dt-fill-input dt-fillm-o' + (itemRes && itemRes.tung ? (itemRes.tung[o] ? ' ok' : ' err') : '');
          return '<span class="dt-ta-cho">(' + k + ')&nbsp;<input type="text" class="' + lop + '" data-fillm-idx="' + i + '" data-o="' + o + '" aria-label="Chỗ trống ' + k + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(typeof daDien[o] === 'string' ? daDien[o] : '') + '"' + (che ? ' disabled' : '') + '></span>';
        });
      }) + '</div>';
    }
    h += '<div class="dt-ta-khoi' + (q.anh ? ' co-anh' : '') + '">' + (q.anh ? '<div class="dt-ta-anh">' + anhTA(q.anh) + '</div>' : '') + '<div class="dt-ta-lam">';
    if (q.cau) h += '<div class="dt-ta-cau">' + chuTA(q.cau) + '</div>';
    if (q.goi) h += '<div class="dt-ta-goi">' + esc(q.goi) + '</div>';
    if (q.phai && q.phai[0].a) h += '<div class="dt-ta-phai-anh">' + q.phai.map(function (p, j) { return '<span><b>' + 'abcdef'.charAt(j) + '</b>' + anhTA(p.a, 'Tranh ' + 'abcdef'.charAt(j)) + '</span>'; }).join('') + '</div>';
    return h;
  }
  /* Đọc bài nghe bằng giọng máy của trình duyệt; lời A, B đọc bằng hai giọng nếu máy có */
  var luotNghe = 0;
  function docNghe(ds, cham, nut) {
    var noi = window.speechSynthesis;
    if (!noi || !window.SpeechSynthesisUtterance) { window.alert('Trình duyệt này chưa đọc được tiếng Anh. Mở “Xem trước & in”, chọn “In kèm đáp án”: lời bài nghe in ở trang đáp án để người lớn đọc.'); return; }
    var v = (noi.getVoices() || []).filter(function (x) { return /^en([-_]|$)/i.test(x.lang) && !/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|grandma|grandpa/i.test(x.name); });
    var nhat = function (re, bo) { return v.filter(function (x) { return x !== bo; }).map(function (x) { return [(re.test(x.name) ? 5 : 0) + (/en[-_]US/i.test(x.lang) ? 3 : /en[-_]GB/i.test(x.lang) ? 2 : 0), x]; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) { return x[1]; })[0]; };
    var a = nhat(/samantha|aria|jenny|ava|allison|susan|karen|zira|google us english|female/i), b = nhat(/daniel|\balex\b|aaron|\bguy\b|david|\bmark\b|uk english male|\bmale\b/i, a) || a, nguoi = [], n = ++luotNghe;
    noi.cancel();
    document.querySelectorAll('.dt-ta-loa.dang').forEach(function (x) { x.classList.remove('dang'); });
    if (nut) nut.classList.add('dang');
    ds.forEach(function (l, i) {
      var so = /^\d+$/.test(l[0]);
      if (l[0] && !so && nguoi.indexOf(l[0]) < 0) nguoi.push(l[0]);
      var hai = !so && l[0] && nguoi.indexOf(l[0]) % 2 === 1, u = new window.SpeechSynthesisUtterance((so ? 'Number ' + l[0] + '. ' : '') + l[1]), g = hai ? b : a;
      u.lang = g ? g.lang : 'en-US'; if (g) u.voice = g;
      u.rate = cham ? 0.6 : 0.82; u.pitch = hai && a === b ? 0.8 : 1.05;
      if (i === ds.length - 1) u.onend = u.onerror = function () { if (n === luotNghe && nut) nut.classList.remove('dang'); };
      noi.speak(u);
    });
    if (noi.resume) noi.resume();                                             // iPhone hay tự tạm dừng ngay sau khi bắt đầu đọc
  }
  /* Trang đáp án: lời bài nghe để người lớn đọc, câu hỏi kiểm tra Nói */
  function htmlDapAnNghe(ex) {
    var ds = (ex.questions || []).map(function (q, i) { return q.nghe ? '<li><b>Câu ' + (i + 1) + ':</b> ' + q.nghe.map(function (l) { return (l[0] ? '<i>' + esc(l[0]) + (/^\d+$/.test(l[0]) ? '.' : ':') + '</i> ' : '') + esc(l[1]); }).join(' &nbsp; ') + '</li>' : ''; }).join('');
    return ds ? '<div class="dt-key-viet dt-key-nghe"><b>Lời bài nghe (người lớn đọc cho em, mỗi câu hai lần; hoặc bấm “Nghe” khi làm trên trang):</b><ul>' + ds + '</ul></div>' : '';
  }
  function htmlDapAnNoi(ex) {
    if (!Array.isArray(ex.phanNoi) || !ex.phanNoi.length) return '';
    return '<div class="dt-key-viet dt-key-noi"><b>Nói (Speaking) – kiểm tra riêng: người lớn chỉ tranh hoặc hỏi, em trả lời; câu trả lời khác mà đúng mẫu câu vẫn được điểm:</b><ul>'
      + ex.phanNoi.map(function (n) { return '<li>' + (n[2] ? anhTA(n[2]) : '') + '<span>' + esc(n[0]) + (n[1] ? ' <i>– ' + esc(n[1]) + '</i>' : '') + '</span></li>'; }).join('') + '</ul></div>';
  }

  function renderRunner(root) {
    var ex = state.activeExam;
    var qs = Array.isArray(ex.questions) ? ex.questions : [];
    var isReview = state.mode === 'review';
    var isPrint = state.mode === 'print';
    var res = state.result;
    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    var doneCount = demDaLam(ex, state.answers);
    var pct = qs.length > 0 ? Math.round((doneCount / qs.length) * 100) : 0;

    var printHeader = ''
      + '<div class="dt-print-sheet">'
      + '<div class="dt-to-dau"><div class="dt-to-logo">' + SVG_LOGO + '<span>gochoctap.vn<small>GÓC HỌC TẬP · ĐỀ KIỂM TRA</small></span></div>'
      + '<div class="dt-to-ma">Mã đề: <b>' + maDe(ex) + '</b><br>Thời gian làm bài: ' + esc(ex.durationMinutes || 35) + ' phút</div></div>'
      + '<h1 class="dt-to-ten">' + esc(String(ex.title || '').replace(/\s*\([^)]*\)/g, '')) + '</h1>'
      + '<p class="dt-to-phu">Môn ' + esc(ex.subjectLabel || '') + ' · Lớp ' + esc(ex.grade)
      + (LABELS_DANG[ex.dang] ? ' · Dạng đề: ' + esc(LABELS_DANG[ex.dang]) : '') + (soBo(ex) > 1 ? ' · ' + chuBo(ex).ten + ' ' + (Number(ex._bo) || 1) : '') + ' · ' + qs.length + ' câu · Thang điểm ' + esc(ex.totalPoints || 10) + '</p>'
      + '<div class="dt-to-tt"><span>Trường: <i></i></span><span>Lớp: <i></i></span><span>Họ và tên: <i></i></span><span>Ngày: <i></i></span>'
      + '<div class="dt-to-diem"><div>Điểm</div><div class="nx">Lời nhận xét của giáo viên / phụ huynh</div></div></div>'
      + '</div>';
    var chanTo = '<div class="dt-to-chan"><span>gochoctap.vn · Kho đề kiểm tra · Mã đề ' + maDe(ex) + '</span><span>' + esc(ex.subjectLabel || '') + ' lớp ' + esc(ex.grade) + '</span></div>';

    var topBar = ''
      + '<div class="dt-runner-bar no-print">'
      + '<div class="dt-runner-title">'
      + '<b>' + esc(ex.title) + (soBo(ex) > 1 && !isPrint ? ' <span class="dt-bo-nhan">' + chuBo(ex).ten + ' ' + (Number(ex._bo) || 1) + '</span>' : '') + '</b>'
      + (isPrint && soBo(ex) > 1 ? ('<div class="dt-bo-chon"><span>' + chuBo(ex).ten + ':</span>'
        + Array.apply(null, Array(soBo(ex))).map(function (_, i) {
          return '<button type="button" class="dt-bo-nut' + ((Number(ex._bo) || 1) === i + 1 ? ' active' : '') + '" data-bo="' + (i + 1) + '" title="' + chuBo(ex).goi + '">' + (i + 1) + '</button>';
        }).join('')
        + '<button type="button" class="dt-bo-doi" id="dtDoiBoBtn">' + chuBo(ex).doi + '</button></div>') : '')
      + '<div class="dt-prog-row">'
      + (!isReview && !isPrint ? '<div class="dt-prog"><i id="dtProgFill" style="width:' + pct + '%"></i></div>' : '')
      + '<span id="dtProgressLabel">' + (isPrint
        ? ('Xem trước đề · ' + qs.length + ' câu · ' + esc(ex.durationMinutes || 35) + ' phút · không bấm giờ')
        : isReview
        ? ('Hoàn thành ' + res.correctCount + '/' + res.totalCount + ' câu đúng · Thời gian làm: ' + fmtDurationText(res.spentSeconds))
        : ('Đã làm ' + doneCount + '/' + qs.length + ' câu')) + '</span>'
      + '</div>'
      + '</div>'
      + '<div class="dt-timer-group">';

    if (isPrint) {
      topBar += '<button type="button" class="dt-btn sec" id="dtPrintBlankBtn">' + SVG_PRINT + '<span>In đề trống</span></button>'
        + '<button type="button" class="dt-btn sec" id="dtPrintKeyBtn">' + SVG_PRINT + '<span>In kèm đáp án</span></button>'
        + '<button type="button" class="dt-btn green" id="dtStartFromPrintBtn">Làm đề này</button>';
    } else if (!isReview) {
      topBar += '<div class="dt-timer' + (state.remainingSec <= 300 ? ' low' : '') + '" id="dtTimerVal">' + SVG_CLOCK + '<span id="dtTimerText">' + fmtTime(state.remainingSec) + '</span></div>'
        + '<button type="button" class="dt-btn sec" id="dtPauseBtn">' + (state.paused ? 'Tiếp tục' : 'Tạm dừng') + '</button>'
        + '<button type="button" class="dt-btn green" id="dtSubmitBtn">Nộp bài</button>';
    } else {
      topBar += '<button type="button" class="dt-btn" id="dtRetryBtn">Làm lại đề này</button>'
        + (soBo(ex) > 1 ? '<button type="button" class="dt-btn green" id="dtBoKhacBtn" title="' + chuBo(ex).goi + '">' + chuBo(ex).khac + '</button>' : '');
    }

    topBar += (isPrint ? '' : '<button type="button" class="dt-btn sec" id="dtPrintBtn">' + SVG_PRINT + '<span>In đề (A4)</span></button>')
      + '<button type="button" class="dt-btn warn" id="dtBackHubBtn">← Kho đề</button>'
      + '</div></div>';

    var resultBanner = '';
    if (isReview && res) {
      resultBanner = ''
        + '<section class="dt-result">'
        + '<div class="dt-score-circle"><b>' + esc(res.score10) + '</b><span>trên 10 điểm</span></div>'
        + '<div class="dt-result-info">'
        + '<h2>' + esc(res.badge) + (res.autoSubmitted ? ' (Hết giờ tự động nộp)' : '') + '</h2>'
        + '<p>' + esc(res.praise) + '</p>'
        + '<div style="font-size:13.5px;font-weight:700;color:#164ea8">'
        + 'Đúng ' + res.correctCount + '/' + res.totalCount + ' câu · Tổng điểm thô: ' + res.earnedPts + '/' + res.totalPts + ' · Thời gian: ' + fmtDurationText(res.spentSeconds)
        + '</div>'
        + '<div class="dt-diem-nguyen">Quy đổi điểm số nguyên như bài kiểm tra định kỳ ở trường (không cho điểm thập phân): <b>' + Math.floor(res.score10 + 0.5) + ' điểm</b></div>'
        + '<div class="dt-luu-may no-print" id="dtLuuMay" aria-live="polite">' + (state.luuMay || '') + '</div>'
        + '</div>'
        + '</section>';
    }

    var questionsHtml = '';
    if (!isReview && state.paused) {
      questionsHtml = '<div class="dt-paused-mask">'
        + '<h3>Bài thi đang tạm dừng</h3>'
        + '<p>Đồng hồ đã dừng lại để bé nghỉ mắt hoặc uống nước. Bấm <b>Tiếp tục</b> khi sẵn sàng làm bài tiếp nhé.</p>'
        + '<button type="button" class="dt-btn" id="dtResumeInnerBtn">Tiếp tục làm bài</button>'
        + '</div>';
    } else {
      questionsHtml = '<div class="dt-questions">' + htmlBaiDoc(ex);
      for (var i = 0; i < qs.length; i++) {
        var q = qs[i];
        var ans = state.answers[q.id];
        var itemRes = isReview && res ? res.items[i] : null;
        var cardCls = 'dt-q';
        if (!isReview && !isPrint && state.activeQ === i) cardCls += ' is-active';
        if (itemRes) cardCls += itemRes.isCorrect ? ' review-ok' : ' review-err';

        if (q.phan) questionsHtml += '<h3 class="dt-phan">' + esc(q.phan) + '</h3>'
          + (q.nghe && isPrint ? '<p class="dt-viet-note dt-ta-note">Người lớn đọc lời bài nghe ở trang đáp án (chọn “In kèm đáp án”), mỗi câu đọc hai lần.</p>' : '');
        var ta = !!q.dangBai, cheTA = isPrint ? 'in' : isReview ? 'xem' : '';
        if (ta && q.doan && q.type !== 'fillm') questionsHtml += htmlDoanTA(q.doan);
        questionsHtml += '<article class="' + cardCls + '" id="dt-q-' + i + '">';
        questionsHtml += '<div class="dt-q-head">'
          + '<span class="dt-q-num">Câu ' + (i + 1) + '</span>'
          + '<div style="display:flex;gap:8px;align-items:center">'
          + '<span class="dt-q-pts">(' + fmtDiem(q.points) + ' điểm)</span>'
          + (itemRes ? ('<span class="dt-q-status ' + (itemRes.isCorrect ? 'ok' : (itemRes.soDung ? 'nua' : 'err')) + '">'
            + (itemRes.isCorrect ? '✓ Đúng' : (itemRes.soDung ? ('Đúng ' + itemRes.soDung + '/' + oCuaCau(q).length + ' ô') : '✕ Chưa đúng')) + '</span>') : '')
          + '</div></div>';
        /* thang-le: đề bài một đoạn thì mọi dòng thẳng lề với dòng đầu trên tờ đề; đề bài kèm đoạn văn (có xuống dòng) giữ cả chiều rộng trang */
        questionsHtml += '<div class="dt-q-prompt' + (/\n/.test(q.prompt || '') ? '' : ' thang-le') + '">' + escSo(q.prompt) + '</div>';
        /* Hình minh hoạ của câu hỏi: SVG do bộ dựng đề (tools/de-thi) ghi sẵn trong lop-N.json */
        if (q.hinh) questionsHtml += '<div class="dt-q-hinh">' + q.hinh + '</div>';
        if (ta) questionsHtml += moKhoiTA(q, i, cheTA, ans, itemRes);

        if (q.type === 'fillm' && !(ta && q.doan)) {
          var cacO = oCuaCau(q), daDien = Array.isArray(ans) ? ans : [];
          if (ta && q.phai) questionsHtml += '<div class="dt-ta-noi' + (q.phai[0].a ? ' tranh' : '') + '">';
          questionsHtml += '<div class="dt-fillm' + (ta ? ' ta' : '') + (q.cot ? ' cot-' + esc(q.cot) : '') + (typeof q.bai !== 'number' ? ' tv' : '') + '">';      // tv: nhãn là chữ, được xuống dòng
          for (var oi2 = 0; oi2 < cacO.length; oi2++) {
            var oCls = 'dt-fill-input dt-fillm-o';
            if (itemRes && itemRes.tung) oCls += itemRes.tung[oi2] ? ' ok' : ' err';
            questionsHtml += '<label class="dt-fillm-muc' + (cacO[oi2].anh ? ' co-anh' : '') + '">' + (cacO[oi2].anh ? anhTA(cacO[oi2].anh, 'Tranh ' + (oi2 + 1)) : '') + (ta && q.phai ? '<span class="dt-ta-stt">' + (oi2 + 1) + '.</span>' : '')
              + (cacO[oi2].nhan ? '<span class="dt-fillm-nhan">' + escSo(cacO[oi2].nhan).replace(/(\S)…/g, '$1\u2060…').replace(/…(?=\S)/g, '…\u2060') + '</span>' : '')
              + '<input type="text" class="' + oCls + '" data-fillm-idx="' + i + '" data-o="' + oi2 + '" aria-label="' + esc((cacO[oi2].nhan || 'Ô') + ' – ô ' + (oi2 + 1)) + '"'
              + ' value="' + esc(typeof daDien[oi2] === 'string' ? daDien[oi2] : '') + '"' + (isReview || isPrint ? ' disabled' : '') + '>'
              + (cacO[oi2].sau ? '<span class="dt-fill-unit">' + esc(cacO[oi2].sau) + '</span>' : '')
              + '</label>';
          }
          questionsHtml += '</div>';
          if (ta && q.phai) questionsHtml += (q.phai[0].a ? '' : '<ul class="dt-ta-ve">' + q.phai.map(function (p, j) { return '<li><b>' + 'abcdef'.charAt(j) + '.</b> ' + esc(p.t) + '</li>'; }).join('') + '</ul>') + '</div>';
        } else if (q.type === 'mcq') {
          var opts = q.options || [];
          // Bản in: phương án ngắn xếp 4 cột trên một dòng, dài thì 2 cột
          var doDai = opts.reduce(function (m, x) { return Math.max(m, String(x).length); }, 0);
          questionsHtml += '<div class="dt-opts ' + (q.optAnh ? 'ta-anh cot-' + opts.length : (ta && opts.length === 3 && doDai <= 26 ? 'in-3' : doDai <= 16 ? 'in-4' : 'in-2') + (ta && opts.length === 3 ? ' ba' : '')) + '">';
          for (var j = 0; j < opts.length; j++) {
            var optCls = 'dt-opt';
            if (!isReview && !isPrint && ans === j) optCls += ' selected';
            if (isReview) {
              if (j === q.answer) optCls += ' correct';
              else if (ans === j && j !== q.answer) optCls += ' wrong';
            }
            questionsHtml += '<button type="button" class="' + optCls + '" data-q-idx="' + i + '" data-opt-idx="' + j + '"' + (isReview || isPrint ? ' disabled' : '') + '>'
              + '<span class="dt-opt-letter">' + letters[j] + '</span>'
              + (q.optAnh ? '<span class="dt-opt-anh">' + anhTA(q.optAnh[j], 'Tranh ' + letters[j]) + (q.optChu ? '<em>' + esc(opts[j]) + '</em>' : '') + '</span>' : '<span>' + escSo(opts[j]) + '</span>')
              + '</button>';
          }
          questionsHtml += '</div>';
        } else if (q.type === 'fill') {
          var fillCls = 'dt-fill-input';
          if (itemRes) fillCls += itemRes.isCorrect ? ' ok' : ' err';
          questionsHtml += '<div class="dt-fill-wrap' + (ta && /^Viết cả câu/.test(q.placeholder || '') ? ' dai' : '') + '">'
            + '<input type="text" class="' + fillCls + '" data-fill-idx="' + i + '" value="' + esc(typeof ans === 'string' ? ans : '') + '"'
            + ' placeholder="' + esc(isPrint ? '' : (q.placeholder || 'Nhập câu trả lời...')) + '"' + (isReview || isPrint ? ' disabled' : '') + '>'
            + (q.unit ? '<span class="dt-fill-unit">' + esc(q.unit) + '</span>' : '')
            + '</div>';
        } else if (q.type === 'tf') {
          questionsHtml += '<div class="dt-tf-row">';
          var tfVals = [
            { val: true, text: (isPrint ? '' : '✓ ') + chuTF(q, true) },
            { val: false, text: (isPrint ? '' : '✕ ') + chuTF(q, false) }
          ];
          for (var t = 0; t < tfVals.length; t++) {
            var tv = tfVals[t];
            var tfCls = 'dt-tf-btn';
            if (!isReview && ans === tv.val) tfCls += ' selected';
            if (isReview) {
              if (Boolean(q.answer) === tv.val) tfCls += ' correct';
              else if (ans === tv.val && Boolean(q.answer) !== tv.val) tfCls += ' wrong';
            }
            questionsHtml += '<button type="button" class="' + tfCls + '" data-tf-idx="' + i + '" data-tf-val="' + (tv.val ? '1' : '0') + '"' + (isReview || isPrint ? ' disabled' : '') + '>'
              + tv.text + '</button>';
          }
          questionsHtml += '</div>';
        }
        if (ta) questionsHtml += '</div></div>';

        if (isReview && itemRes) {
          var correctText = '';
          if (q.type === 'mcq') {
            correctText = letters[q.answer] + '. ' + ((q.options && q.options[q.answer]) || '');
          } else if (q.type === 'fill') {
            correctText = (q.acceptedAnswers && q.acceptedAnswers[0]) || '';
          } else if (q.type === 'tf') {
            correctText = chuTF(q, q.answer);
          } else if (q.type === 'fillm') {
            correctText = dapAnNhieuO(q);
          }
          questionsHtml += '<div class="dt-explain">'
            + '<div class="dt-ans-line">Đáp án đúng: ' + escSo(correctText)
            + (q.type === 'fill' ? (' · Câu trả lời của bé: ' + ansDisplayFill(q, ans)) : '') + '</div>'
            + '<div><b>Giải thích:</b> ' + escSo(q.explanation || 'Chưa có giải thích.') + '</div>'
            + '</div>';
        }

        questionsHtml += '</article>';
      }
      questionsHtml += '</div>';
    }

    if (isPrint && ex.phanViet && ex.phanViet.de) {
      questionsHtml += htmlPhanViet(ex);
    }

    if (isPrint) {
      questionsHtml += '<section class="dt-key' + (ex.subject === 'tieng-viet' ? ' tv' + (qs.length > 14 ? ' dai' : '') : ex.subject === 'tieng-anh' ? ' ta' + (qs.length > 14 ? ' dai' : '') : '') + '" aria-hidden="true">'
        + '<h2>Đáp án &amp; hướng dẫn chấm</h2>'
        + '<p class="dt-key-sub">' + esc(ex.title) + ' · Mã đề ' + maDe(ex) + ' · Thang điểm ' + esc(ex.totalPoints || 10) + '</p>'
        + htmlDapAnNghe(ex)
        + '<ol>' + qs.map(function (q) {
          var da = q.type === 'mcq' ? (letters[q.answer] + '. ' + ((q.options && q.options[q.answer]) || ''))
            : q.type === 'tf' ? chuTF(q, q.answer)
            : q.type === 'fillm' ? dapAnNhieuO(q)
            : dapAnDien(q);
          return '<li><b>' + escSo(da) + '</b> <span>(' + fmtDiem(q.points) + ' điểm)</span>' + (q.dangBai === 'nghe_so' || (q.dangBai && q.type === 'fillm' && q.doan) ? '' : '<div>' + escSo(q.nghe ? String(q.explanation || '').replace(/^Lời bài nghe: /, '') : (q.explanation || '')) + '</div>') + '</li>';
        }).join('') + '</ol>'
        + htmlDapAnViet(ex) + htmlDapAnNoi(ex)
        + '</section>';
    }

    var paletteHtml = isPrint ? '' : ''
      + '<aside class="dt-palette-card no-print" aria-label="Bảng câu hỏi">'
      + '<h3>Danh sách câu hỏi</h3>'
      + '<div class="dt-palette-grid">';
    for (var p = 0; p < qs.length; p++) {
      var pq = qs[p];
      var pa = state.answers[pq.id];
      var pDone = daTraLoi(pq, pa);
      var pCls = 'dt-pbtn';
      if (isReview && res) {
        pCls += res.items[p].isCorrect ? ' ok' : (res.items[p].soDung ? ' nua' : ' err');
      } else if (pDone) {
        pCls += ' done';
      }
      if (!isReview && state.activeQ === p) pCls += ' active';
      paletteHtml += '<button type="button" class="' + pCls + '" data-qi="' + p + '">' + (p + 1) + '</button>';
    }
    if (!isPrint) paletteHtml += '</div>'
      + '<div class="dt-legend">'
      + (isReview
        ? '<span><i style="background:#16a34a"></i>Câu trả lời đúng</span><span><i style="background:#dc2626"></i>Câu chưa đúng / bỏ trống</span>'
        : '<span><i style="background:#1668e3"></i>Đã trả lời</span><span><i style="background:#f8fbff;border:1px solid #cde0ff"></i>Chưa trả lời</span>')
      + '</div>'
      + '</aside>';
    if (isPrint) paletteHtml = '';

    /* Xem trước & in: cả đề nằm trên một "tờ giấy" (.dt-to) có đầu trang, chân trang; đang làm / xem lại: giữ bố cục thẻ câu hỏi */
    root.innerHTML = isPrint
      ? topBar + '<div class="dt-to">' + printHeader + '<div class="dt-layout dt-layout-in">' + questionsHtml + '</div>' + chanTo + '</div>'
      : printHeader + topBar + resultBanner + '<div class="dt-layout">' + questionsHtml + paletteHtml + '</div>';

    root.querySelectorAll('.dt-ta-loa[data-nghe]').forEach(function (nut) {
      nut.addEventListener('click', function () { docNghe(qs[Number(nut.getAttribute('data-nghe'))].nghe, nut.getAttribute('data-cham') === '1', nut); });
    });
    if (window.speechSynthesis && !isPrint) { if (state.mode !== 'taking' || state.paused) window.speechSynthesis.cancel(); else window.speechSynthesis.getVoices(); }

    var pauseBtn = document.getElementById('dtPauseBtn');
    if (pauseBtn) pauseBtn.onclick = function () {
      datTamDung(!state.paused);
      render();
    };
    var resumeBtn = document.getElementById('dtResumeInnerBtn');
    if (resumeBtn) resumeBtn.onclick = function () {
      datTamDung(false);
      render();
    };
    var submitBtn = document.getElementById('dtSubmitBtn');
    if (submitBtn) submitBtn.onclick = function () { nopBai(false); };

    var retryBtn = document.getElementById('dtRetryBtn');
    if (retryBtn) retryBtn.onclick = function () { moDe(state.goc || state.activeExam, null, state.bo); };
    var boKhacBtn = document.getElementById('dtBoKhacBtn');
    if (boKhacBtn) boKhacBtn.onclick = function () { moDe(state.goc, null, (state.bo || 1) % soBo(state.goc) + 1); };
    root.querySelectorAll('.dt-bo-nut[data-bo]').forEach(function (nut) {
      nut.addEventListener('click', function () { moXem(state.goc, Number(nut.getAttribute('data-bo'))); });
    });
    var doiBoBtn = document.getElementById('dtDoiBoBtn');
    if (doiBoBtn) doiBoBtn.onclick = function () { moXem(state.goc, (state.bo || 1) % soBo(state.goc) + 1); };

    var printBlankBtn = document.getElementById('dtPrintBlankBtn');
    if (printBlankBtn) printBlankBtn.onclick = function () { inTrang(false); };
    var printKeyBtn = document.getElementById('dtPrintKeyBtn');
    if (printKeyBtn) printKeyBtn.onclick = function () { inTrang(true); };
    var startFromPrintBtn = document.getElementById('dtStartFromPrintBtn');
    if (startFromPrintBtn) startFromPrintBtn.onclick = function () { moDe(state.goc || state.activeExam, null, state.bo); };

    var printBtn = document.getElementById('dtPrintBtn');
    if (printBtn) printBtn.onclick = function () {
      if (state.mode === 'taking' && state.paused) {
        datTamDung(false);
        render();
      }
      inTrang(false);
    };

    var backBtn = document.getElementById('dtBackHubBtn');
    if (backBtn) backBtn.onclick = function () {
      if (state.mode === 'taking' && demDaLam(state.activeExam, state.answers) > 0) {
        if (!window.confirm('Bé đang làm dở bài kiểm tra. Quay lại kho đề sẽ không lưu lượt thi này nhé?')) return;
      }
      dungDongHo();
      xoaTam();
      state.mode = 'hub';
      state.activeExam = null;
      state.goc = null;
      state.result = null;
      dongBoUrl();
      render();
    };

    root.querySelectorAll('.dt-pbtn[data-qi]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-qi'));
        state.activeQ = idx;
        if (!isReview && !isPrint && state.paused) {
          datTamDung(false);
          render();
        } else {
          root.querySelectorAll('.dt-pbtn').forEach(function (b) { b.classList.remove('active'); });
          btn.classList.add('active');
          root.querySelectorAll('.dt-q').forEach(function (c) { c.classList.remove('is-active'); });
          var card = document.getElementById('dt-q-' + idx);
          if (card) {
            card.classList.add('is-active');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    });

    if (!isReview && !isPrint) {
      root.querySelectorAll('.dt-opt[data-q-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var qi = Number(btn.getAttribute('data-q-idx'));
          var oi = Number(btn.getAttribute('data-opt-idx'));
          var q = qs[qi];
          state.activeQ = qi;
          state.answers[q.id] = oi;
          luuTam();
          var card = document.getElementById('dt-q-' + qi);
          if (card) {
            card.querySelectorAll('.dt-opt').forEach(function (o, idx) {
              o.classList.toggle('selected', idx === oi);
            });
          }
          capNhatPalette();
        });
      });

      root.querySelectorAll('.dt-fill-input[data-fill-idx]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var qi = Number(inp.getAttribute('data-fill-idx'));
          var q = qs[qi];
          state.activeQ = qi;
          state.answers[q.id] = inp.value;
          luuTam();
          capNhatPalette();
        });
      });

      root.querySelectorAll('.dt-fillm-o[data-fillm-idx]').forEach(function (inp) {
        inp.addEventListener('input', function () {
          var qi = Number(inp.getAttribute('data-fillm-idx'));
          var q = qs[qi];
          var mang = Array.isArray(state.answers[q.id]) ? state.answers[q.id].slice() : [];
          var soO = oCuaCau(q).length;
          while (mang.length < soO) mang.push('');
          mang[Number(inp.getAttribute('data-o'))] = inp.value;
          state.activeQ = qi;
          state.answers[q.id] = mang;
          luuTam();
          capNhatPalette();
        });
      });

      root.querySelectorAll('.dt-tf-btn[data-tf-idx]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var qi = Number(btn.getAttribute('data-tf-idx'));
          var val = btn.getAttribute('data-tf-val') === '1';
          var q = qs[qi];
          state.activeQ = qi;
          state.answers[q.id] = val;
          luuTam();
          var card = document.getElementById('dt-q-' + qi);
          if (card) {
            card.querySelectorAll('.dt-tf-btn').forEach(function (b) {
              b.classList.toggle('selected', (b.getAttribute('data-tf-val') === '1') === val);
            });
          }
          capNhatPalette();
        });
      });
    }
  }

  function render() {
    var root = document.getElementById('dtApp');
    if (!root) return;
    if (state.mode === 'hub' || !state.activeExam) {
      renderHub(root);
    } else {
      renderRunner(root);
    }
  }

  function napDuLieuVaVe() {
    state.loading = true;
    render();
    taiTheoBoLoc(state.lop).then(function (list) {
      state.exams = list;
      state.loading = false;
      state.loiTai = Object.keys(LOI_TAI).length > 0;
      var i;
      if (state.deId) {
        for (i = 0; i < list.length; i++) {
          if (list[i].id === state.deId) {
            state.deId = '';
            moDe(list[i], docTam(list[i].id), state.boUrl);   // tải lại trang giữa chừng: làm tiếp bài cũ (đúng bộ số đang làm)
            return;
          }
        }
        state.deId = '';
      }
      if (state.inId) {
        for (i = 0; i < list.length; i++) {
          if (list[i].id === state.inId) {
            state.inId = '';
            moXem(list[i], state.boUrl);
            return;
          }
        }
        state.inId = '';
      }
      render();
    });
  }

  // Lỡ tay đóng/tải lại trang khi đang làm bài: trình duyệt hỏi lại trước khi rời
  window.addEventListener('beforeunload', function (e) {
    if (state.mode === 'taking' && state.activeExam && demDaLam(state.activeExam, state.answers) > 0) {
      luuTam();
      e.preventDefault();
      e.returnValue = '';
    }
  });

  // Thanh menu máy tính: mục "Đề kiểm tra" luôn nằm trong tầm nhìn nếu menu phải cuộn ngang
  function hienMucMenu() {
    var nav = document.querySelector('.dt-nav');
    var a = nav && nav.querySelector('a.active');
    if (!a || nav.scrollWidth <= nav.clientWidth + 1) return;
    var du = a.getBoundingClientRect().right - nav.getBoundingClientRect().right;
    if (du > 0) nav.scrollLeft += du + 8;
  }

  window.addEventListener('storage', function (e) {
    if (!e.key || e.key === KHOA_DN || e.key === KHOA_HS) {
      if (state.mode === 'hub') render();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    docUrl();
    napDuLieuVaVe();
    hienMucMenu();
    window.addEventListener('resize', hienMucMenu);
  });
})();
