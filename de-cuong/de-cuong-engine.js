/* =====================================================================
   ĐỘNG CƠ TRỘN ĐỀ – Đề cương ôn tập (gochoctap.vn/de-cuong-on-tap) · 20/12/2026
   Hàm thuần (không đụng DOM) nên chạy được trong Node để kiểm thử.
   - Chọn câu theo “băm điểm hẹn” (rendezvous hashing) trên (hạt giống, ô câu, số lần đổi, id câu):
     cùng hạt giống + cùng cấu hình → ra đúng y hệt đề, thứ tự phương án và đáp án.
   - Mỗi đề là danh sách ô câu (slot) theo ma trận lớp/môn/độ dài/mức độ; ô bị khóa giữ nguyên câu khi trộn đề mới.
   - Câu Toán lấy từ ngân hàng JSON và từ bộ sinh số động MathGen (math-generator.js).
   ===================================================================== */
(function (root) {
  'use strict';
  var MathGen = root.MathGen || (typeof require === 'function' ? require('./math-generator.js') : null);

  /* ---------- băm & số ngẫu nhiên ---------- */
  function bam(s) {          // cyrb53 rút gọn → số nguyên 32 bit không dấu
    var h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h1 ^ h2) >>> 0;
  }
  function mulberry32(a) {
    return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function tron(ds, f) { ds = ds.slice(); for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = ds[i]; ds[i] = ds[j]; ds[j] = t; } return ds; }

  var KY_SAU = { gk1: ['gk1', 'ck1', 'ca-nam'], ck1: ['ck1', 'ca-nam'], gk2: ['gk2', 'ck2', 'ca-nam'], ck2: ['ck2', 'ca-nam'], 'ca-nam': ['ca-nam'] };
  function dungO(period, ky) {
    var ds = Array.isArray(period) ? period : [period];
    for (var i = 0; i < ds.length; i++) if ((KY_SAU[ds[i]] || []).indexOf(ky) >= 0) return true;
    return false;
  }

  var TEN_KY = { gk1: 'Giữa kỳ 1', ck1: 'Cuối kỳ 1', gk2: 'Giữa kỳ 2', ck2: 'Cuối kỳ 2', 'ca-nam': 'Cả năm' };
  var NGAN_KY = { gk1: 'GK1', ck1: 'CK1', gk2: 'GK2', ck2: 'CK2', 'ca-nam': 'CN' };
  var TEN_MUC = { 'co-ban': 'Cơ bản', 'nang-cao': 'Nâng cao', 'tong-hop': 'Tổng hợp' };
  var NGAN_MUC = { 'co-ban': 'CB', 'nang-cao': 'NC', 'tong-hop': 'TH' };
  var TI_LE = { 'co-ban': [0.5, 0.4, 0.1, 0], 'tong-hop': [0.4, 0.4, 0.2, 0], 'nang-cao': [0.1, 0.3, 0.35, 0.25] };
  var SO_HOP = { 'rut-gon': 2, 'tieu-chuan': 4, 'day-du': 8 };
  var MAC_DINH = { lop: 3, mon: 'toan', ky: 'ck1', mucdo: 'co-ban', dodai: 'tieu-chuan' };
  var TUY_CHON_MD = { tt: 1, a: 1, dk: 'o', da: 0, d: 0, cc: 'v' };   // thông tin HS, Phần A, dòng kẻ (n|d|o), đáp án, điểm, cỡ chữ (l|v|g)

  /* ---------- ma trận đề theo môn ---------- */
  function maTran(mon, lop, dodai, mucdo) {
    var D = dodai === 'rut-gon' ? 0 : dodai === 'day-du' ? 2 : 1;
    var ds = [];
    function them(phan, kieu, so, them_) { for (var i = 0; i < so; i++) ds.push(Object.assign({ phan: phan, kieu: kieu }, them_ || {})); }
    if (mon === 'tieng-viet') {
      them('I', 'reading', 1, { soCau: [4, 5, 8][D] });
      them('II', 'ltvc', [4, 5, 9][D]);
      if (D > 0 || lop === 1) them('III', 'viet', 1);
    } else if (mon === 'toan') {
      them('I', 'mcq', [6, 8, 12][D]);
      them('II', 'fill', [3, 5, 8][D] + (lop === 1 ? [1, 2, 3][D] : 0));
      if (lop > 1) them('II', 'essay', [1, 2, 3][D]);     // lớp 1 viết phép tính thích hợp, chưa trình bày bài giải
      them('III', 'nc', [1, 3, 4][D]);
    } else if (mon === 'tieng-anh') {
      them('I', 'mcq', [6, 9, 12][D]);                  // 27/12/2026: thêm bài đọc; phần Viết gồm câu điền, sắp xếp, viết câu, viết đoạn
      them('II', 'reading', 1, { soCau: [3, 4, 5][D] });
      them('III', 'fill', [3, 4, 6][D]);
      them('III', 'tl', [1, 2, 3][D]);
    } else {
      them('I', 'mcq', [6, 8, 10][D]);
      them('II', 'tl', [2, 3, 4][D]);
      them('III', 'essay', [0, 1, 1][D]);
    }
    /* gán mức tăng dần theo thứ tự ô (Phần I nhận biết → Phần III vận dụng) */
    var o = ds.filter(function (s) { return s.kieu !== 'reading'; }), n = o.length, tl = TI_LE[mucdo] || TI_LE['co-ban'];
    var dem = tl.map(function (x) { return Math.floor(x * n); }), con = n - dem.reduce(function (a, b) { return a + b; }, 0);
    var du = tl.map(function (x, i) { return [x * n - dem[i], i]; }).sort(function (a, b) { return b[0] - a[0]; });
    for (var k = 0; k < con; k++) dem[du[k % du.length][1]]++;
    var muc = [];
    dem.forEach(function (c, i) { for (var j = 0; j < c; j++) muc.push(i + 1); });
    o.forEach(function (s, i) { s.muc = muc[i] || 2; });
    ds.forEach(function (s) {
      if (s.kieu === 'reading') s.muc = mucdo === 'nang-cao' ? 3 : mucdo === 'tong-hop' ? 2 : 1;
      if (s.kieu === 'viet') s.muc = mucdo === 'nang-cao' ? 4 : 3;
      if (s.phan === 'III' && (s.kieu === 'nc' || mon === 'tieng-anh' && s.kieu === 'tl') && mucdo !== 'nang-cao' && s.muc < 3) s.muc = 3;
    });
    var dm = {};
    ds.forEach(function (s) { dm[s.phan] = (dm[s.phan] || 0) + 1; s.key = s.phan + dm[s.phan]; });
    return ds;
  }

  var TIEU_DE_PHAN = {
    'toan': { I: 'Trắc nghiệm khách quan', II: 'Tự luận', III: 'Vận dụng – nâng cao' },
    'tieng-viet': { I: 'Đọc hiểu', II: 'Luyện từ và câu – Chính tả', III: 'Viết' },
    'tieng-anh': { I: 'Từ vựng – Mẫu câu (Vocabulary & Grammar)', II: 'Đọc hiểu (Reading)', III: 'Viết (Writing)' },
    'khac': { I: 'Trắc nghiệm khách quan', II: 'Tự luận', III: 'Vận dụng' }
  };

  /* ---------- kiểm tra kiểu câu có vừa ô không ---------- */
  function vuaO(q, kieu) {
    var t = q.type;
    if (kieu === 'mcq') return t === 'mcq';
    if (kieu === 'fill') return t === 'fill';
    if (kieu === 'essay') return t === 'essay' || laBaiToanLoiVan(q);
    if (kieu === 'ltvc') return t === 'mcq' || t === 'fill';
    if (kieu === 'viet') return t === 'essay';
    if (kieu === 'tl') return t === 'fill' || t === 'essay' || t === 'matching';
    if (kieu === 'nc') return t === 'mcq' || t === 'fill' || t === 'essay';
    return false;
  }
  /* bài giải in kèm dòng kẻ và cần lời giải ở trang đáp án: câu lấy từ kho dạng bài của trang học (chỉ có đáp số) không vào ô này (27/12/2026) */
  function laBaiToanLoiVan(q) { return q.type === 'fill' && q.level >= 3 && !!q.solution && !/\n/.test(q.question) && q.question.length > 60 && /\bHỏi\b|\?$/.test(q.question); }
  function mauVuaO(m, kieu) {        // mẫu sinh số: fill dùng được cho mcq nếu có đủ phương án sai (kiểm tra sau khi sinh)
    if (kieu === 'reading' || kieu === 'viet' || kieu === 'ltvc') return false;
    return true;
  }

  /* ---------- chuẩn hóa câu sinh số → dạng câu đề cương ---------- */
  function tuMau(g, kieu) {
    if (!g) return null;
    if (g.loai === 'essay') {
      if (kieu !== 'essay' && kieu !== 'nc' && kieu !== 'tl') return null;
      return { id: g.id, type: 'essay', level: g.muc, topic: g.cd, question: g.cau, answer: g.buoc, solution: g.giai, lines: g.dong, sinh: 1 };
    }
    if (kieu === 'mcq') {
      var pa = g.pa ? g.pa.slice() : [g.dap].concat(g.nhieu.slice(0, 3));
      if (pa.length < 3 && !g.pa) return null;
      return { id: g.id, type: 'mcq', level: g.muc, topic: g.cd, question: g.cau, options: pa, answer: pa.indexOf(g.dap), giu: g.giu || 0, solution: g.giai, sinh: 1 };
    }
    if (kieu === 'essay') return null;
    return { id: g.id, type: 'fill', level: g.muc, topic: g.cd, question: g.cau, answer: g.dap, solution: g.giai, lines: g.dong || 1, sinh: 1 };
  }

  /* ---------- dựng đề ---------- */
  var KHUON = {};          // khuôn đề bài đã tính của từng câu Toán (nhớ lại cho lần dựng sau)
  function dungDe(cfg, du) {
    var lop = +cfg.lop, mon = cfg.mon, ky = cfg.ky, seed = cfg.seed >>> 0, ch = cfg.ch || {};
    var doiLan = ch.r || {}, khoa = ch.k || {}, an = ch.a || [], thuTu = ch.o || {};
    var cau = (du.bank && du.bank.cau) || [], docs = (du.bank && du.bank.doc) || [];
    var coSinh = !!(du.bank && du.bank.sinh && MathGen);
    var mau = coSinh ? MathGen.mau(lop, ky) : [];
    var theoId = {};
    cau.forEach(function (q) { theoId[q.id] = q; });
    docs.forEach(function (d) { theoId[d.id] = d; });
    var slots = maTran(mon, lop, cfg.dodai, cfg.mucdo);
    var daDung = {}, mauDaDung = {};
    /* Toán (27/12/2026): thứ tự xét câu để một đề cương ôn được nhiều bài, nhiều dạng – 0: bài SGK chưa có mặt, câu hỏi chưa gặp; 1: bài chưa có mặt nhưng
       câu hỏi ngắn đã gặp ở dạng khác ("Số thích hợp thay vào dấu ? là:"); 2: bài đã có mặt; 3: đề bài trùng khuôn, chỉ khác số liệu.
       Chỉ ghi theo thứ tự ô của đề gốc nên khóa câu, đổi câu không kéo theo ô khác. */
    var daBai = {}, daKhuon = {}, daChu = {}, daDang = {};
    function khuon(q) {                 // c: đề bài bỏ số liệu; k: thêm tên dạng nếu đề ngắn (câu của kho dạng bài, id "sg…")
      if (KHUON[q.id] && KHUON[q.id].q === q) return KHUON[q.id];
      var c = q.question.replace(/[\d\u00a0]+(,\d+)?/g, '#').replace(/\s+/g, ' ').replace(/ …$/, ''), k = c;
      if (/^sg\d/.test(q.id) && c.length < 46) k += q.id.replace(/^sg\d-b\d+-|-\d+$/g, '');
      return (KHUON[q.id] = { q: q, c: c, k: k });
    }
    /* Tiếng Anh (27/12/2026): ưu tiên Unit chưa có mặt, dạng bài chưa gặp; một dạng nhiều nhất hai câu (viết đoạn một câu), hết dạng khác mới lấy thêm */
    function hang(q) { if (mon === 'tieng-anh') { var n = daDang[q.dang] || 0; return n > (q.dang === 'viet' ? 0 : 1) ? 3 : (daBai[q.bai] ? 1 : 0) + (n ? 1 : 0); } if (mon !== 'toan') return 0; var x = khuon(q); return daKhuon[x.k] ? 3 : q.bai && daBai[q.bai] ? 2 : daChu[x.c] ? 1 : 0; }
    function ghiBai(q) { if (mon === 'tieng-anh' && q && q.dang) { daDang[q.dang] = (daDang[q.dang] || 0) + 1; daBai[q.bai] = 1; } if (mon === 'toan' && q) { var x = khuon(q); daKhuon[x.k] = daChu[x.c] = 1; if (q.bai) daBai[q.bai] = 1; } }
    var ghiChu = [];

    /* giá trị khóa: "id câu@hạt giống (cơ số 36)@số lần đổi" → giữ đúng câu và đúng thứ tự phương án lúc bấm khóa */
    function tachKhoa(v) {
      if (!v) return null;
      var p = String(v).split('@');
      return { ref: p[0], hg: p.length > 1 ? (parseInt(p[1], 36) >>> 0) : 0, lan: p.length > 2 ? (parseInt(p[2], 10) || 0) : 0 };
    }
    function diem(slot, id, lan) { return bam(seed + '|' + slot.key + '|' + (lan == null ? 0 : lan) + '|' + id); }

    function layTheoRef(ref, slot) {
      if (!ref) return null;
      if (ref.indexOf('g:') === 0 && MathGen) {
        var p = ref.split(':'), g = MathGen.sinh(p[1], +p[2]);
        return tuMau(g, slot.kieu) || tuMau(g, 'fill');
      }
      return theoId[ref] || null;
    }

    /* lan: số lần đổi câu của ô; tranh: id câu ô này đã từng có (khi đổi câu thì không quay lại câu cũ) */
    function chonCau(slot, lan, tranh, mauRieng) {
      var loai = [];                   // các mức chấp nhận, ưu tiên đúng mức
      [0, 1, -1, 2, -2, 3, -3].forEach(function (d) { var m = slot.muc + d; if (m >= 1 && m <= 4) loai.push(m); });
      /* Toán, khi đổi câu: mỗi ô có phần câu dự trữ riêng (chia theo băm) để hai ô cùng đổi không chọn trúng một câu, ô đổi trước không phải đổi lại */
      var cung = lan && mon === 'toan' ? slots.filter(function (s) { return s.kieu === slot.kieu; }) : [], viTri = cung.indexOf(slot);
      function duTru(id) { return cung.length > 1 && bam('o|' + seed + '|' + id) % cung.length !== viTri ? 1 : 0; }
      for (var vong = 0; vong < 2; vong++) {          // vòng 2: hết mẫu chưa dùng thì cho dùng lại mẫu (số liệu khác)
        for (var li = 0; li < loai.length; li++) {
          var muc = loai[li], ung = [];
          cau.forEach(function (q) {
            if (daDung[q.id] || (tranh && tranh[q.id]) || q.level !== muc || !vuaO(q, slot.kieu) || !dungO(q.period, ky)) return;
            var hq = hang(q);
            if (hq > 2 && !vong && mon === 'tieng-anh') return;          // dạng đã đủ câu: xét mức khác trước
            ung.push({ id: q.id, q: q, h: hq, o: duTru(q.id), d: diem(slot, q.id, lan) });
          });
          mau.forEach(function (m) {
            if (m.muc !== muc || !mauVuaO(m, slot.kieu)) return;
            if (mauDaDung[m.id] && !vong && m.id !== mauRieng) return;
            ung.push({ id: 'g:' + m.id, m: m, h: 0, o: duTru('g:' + m.id), d: diem(slot, 'g:' + m.id, lan) });
          });
          ung.sort(function (a, b) { return (a.h > 2) - (b.h > 2) || a.o - b.o || a.h - b.h || a.d - b.d; });
          for (var i = 0; i < ung.length; i++) {
            var u = ung[i];
            if (u.q) return u.q;
            var g = MathGen.sinh(u.m.id, bam(seed + '|' + slot.key + '|' + lan + '|' + vong + '|' + u.m.id));
            var q2 = tuMau(g, slot.kieu);
            if (q2 && !daDung[q2.id] && !(tranh && tranh[q2.id]) && (vong || hang(q2) < 3)) return q2;          // câu sinh số trùng khuôn với câu đã có: để lượt sau
          }
        }
      }
      return null;
    }

    function chonDoc(slot, lan) {
      var minQ = Math.min(3, slot.soCau);
      var ung = docs.filter(function (d) { return !daDung[d.id] && dungO(d.period, ky) && d.questions.length >= minQ; });
      if (!ung.length) ung = docs.filter(function (d) { return !daDung[d.id] && d.questions.length >= 1; });
      if (slot.soCau <= 4) {         // đề rút gọn: ưu tiên bài đọc ngắn
        var ngan = ung.filter(function (d) { return d.paragraphs.join(' ').length <= 1100; });
        if (ngan.length) ung = ngan;
      }
      ung.sort(function (a, b) { return diem(slot, a.id, lan) - diem(slot, b.id, lan); });
      return ung[0] || null;
    }

    /* ô đang khóa: thứ tự phương án, câu con của bài đọc không phụ thuộc hạt giống → đổi đề vẫn giữ y nguyên */
    function hatO(key) { var k = tachKhoa(khoa[key]); return k ? k.hg : seed; }
    function lanO(key) { var k = tachKhoa(khoa[key]); return k ? k.lan : (doiLan[key] || 0); }
    function cauCuaDoc(d, slot) {
      var k = slot.soCau, mucdo = cfg.mucdo, ds = d.questions.slice(), hg = hatO(slot.key);
      var thu = ds.map(function (q, i) { return { q: q, i: i, h: bam(hg + '|' + slot.key + '|0|' + d.id + '#' + q.id) }; });
      thu.sort(function (a, b) {
        if (mucdo === 'nang-cao' && a.q.level !== b.q.level) return b.q.level - a.q.level;
        if (mucdo === 'co-ban' && a.q.level !== b.q.level) return a.q.level - b.q.level;
        return a.h - b.h;
      });
      var chon = thu.slice(0, k);
      if (mucdo === 'tong-hop' && !chon.some(function (x) { return x.q.level >= 3; })) {
        var cao = thu.filter(function (x) { return x.q.level >= 3; })[0];
        if (cao && chon.length) chon[chon.length - 1] = cao;
      }
      chon.sort(function (a, b) { return a.i - b.i; });     // giữ thứ tự câu theo mạch bài đọc
      /* đổi từng câu trong bài đọc: ô con có số lần đổi riêng */
      var kq = chon.map(function (x) { return x.q; });
      kq.forEach(function (q, idx) {
        var keyCon = slot.key + '.' + (idx + 1);
        var kk = tachKhoa(khoa[keyCon]);
        if (kk) { var qk = ds.filter(function (z) { return d.id + '#' + z.id === kk.ref; })[0]; if (qk) { kq[idx] = qk; return; } }
        var lan = doiLan[keyCon] || 0;
        if (!lan) return;
        var conLai = ds.filter(function (z) { return kq.indexOf(z) < 0; });
        if (!conLai.length) return;
        conLai.sort(function (a, b) { return bam(hg + '|' + keyCon + '|' + lan + '|' + a.id) - bam(hg + '|' + keyCon + '|' + lan + '|' + b.id); });
        kq[idx] = conLai[0];
      });
      return kq;
    }

    /* 1) ô bị khóa lấy câu trước (giữ nguyên khi trộn đề mới) */
    var theoSlot = {};
    slots.forEach(function (s) {
      var kk = tachKhoa(khoa[s.key]);
      if (!kk) return;
      var ref = kk.ref;
      var q = s.kieu === 'reading' ? theoId[ref] : layTheoRef(ref, s);
      if (q) { theoSlot[s.key] = q; daDung[q.id] = 1; if (q.sinh) mauDaDung[q.id.split(':')[1]] = 1; }
    });
    /* 2) các ô còn lại với lượt 0 (đề gốc của hạt giống) */
    function ghiNhan(s, q) { theoSlot[s.key] = q; daDung[q.id] = 1; if (q.sinh) mauDaDung[q.id.split(':')[1]] = 1; }
    slots.forEach(function (s) {
      if (theoSlot[s.key]) { ghiBai(theoSlot[s.key]); return; }          // câu khóa: ghi đúng lượt của ô, khóa xong các ô khác vẫn như cũ
      var q = s.kieu === 'reading' ? chonDoc(s, 0) : chonCau(s, 0, null);
      if (q) { ghiNhan(s, q); ghiBai(q); }
    });
    /* 3) ô đã bấm “Đổi câu khác”: chọn lại sau cùng, tránh mọi câu đang có trong đề và các câu ô đó từng có,
       nhờ vậy chỉ đúng ô đó thay đổi */
    slots.forEach(function (s) {
      var n = doiLan[s.key] || 0;
      if (!n || khoa[s.key] || s.kieu === 'reading') return;
      var tranh = {}, goc = theoSlot[s.key];
      if (goc) tranh[goc.id] = 1;
      for (var lan = 1; lan <= n; lan++) {
        var mauCu = theoSlot[s.key] && theoSlot[s.key].sinh ? theoSlot[s.key].id.split(':')[1] : null;
        var q = chonCau(s, lan, tranh, mauCu);
        if (!q) break;
        tranh[q.id] = 1;
        theoSlot[s.key] = q; daDung[q.id] = 1; if (q.sinh) mauDaDung[q.id.split(':')[1]] = 1;
      }
    });
    slots.forEach(function (s) {                    // bài đọc đổi bài: tránh bài cũ
      var n = doiLan[s.key] || 0;
      if (!n || khoa[s.key] || s.kieu !== 'reading') return;
      var q = chonDoc(s, n);
      if (q) ghiNhan(s, q);
    });

    /* 3) dựng phần, đánh số, đảo phương án */
    var phanDs = [], soThuTu = 0, tongTrongSo = 0, dsCau = [];
    ['I', 'II', 'III'].forEach(function (p) {
      var o = slots.filter(function (s) { return s.phan === p; });
      if (!o.length) return;
      var td = thuTu[p];
      if (td && td.length) {
        o.sort(function (a, b) { var ia = td.indexOf(a.key), ib = td.indexOf(b.key); return (ia < 0 ? 99 + slots.indexOf(a) : ia) - (ib < 0 ? 99 + slots.indexOf(b) : ib); });
      }
      var muc = [];
      o.forEach(function (s) {
        var q = theoSlot[s.key];
        if (!q) return;
        var item = { key: s.key, phan: p, kieu: s.kieu, mucO: s.muc, an: an.indexOf(s.key) >= 0, khoa: !!khoa[s.key] };
        if (s.kieu === 'reading') {
          item.doc = q;
          item.ref = q.id; item.hg = hatO(s.key); item.lan = 0;
          item.cauCon = cauCuaDoc(q, s).map(function (c, i) {
            var keyCon = s.key + '.' + (i + 1);
            var con = dangIn(c, khoa[keyCon] ? hatO(keyCon) : hatO(s.key), keyCon, lanO(keyCon));
            con.key = keyCon; con.an = an.indexOf(keyCon) >= 0; con.khoa = !!khoa[keyCon]; con.ref = q.id + '#' + c.id;
            return con;
          });
        } else {
          Object.assign(item, dangIn(q, hatO(s.key), s.key, lanO(s.key)));
          item.ref = q.id;
          if (s.kieu === 'essay' && q.type === 'fill') { item.baiGiai = 1; item.lines = Math.max(q.lines || 1, 4); }
        }
        muc.push(item);
      });
      if (!muc.length) return;
      phanDs.push({ phan: p, tieuDe: (TIEU_DE_PHAN[mon] || TIEU_DE_PHAN.khac)[p], muc: muc });
    });
    /* đánh số câu (bỏ câu ẩn) và trọng số điểm */
    phanDs.forEach(function (ph) {
      ph.muc.forEach(function (it) {
        if (it.an) return;
        if (it.cauCon) {
          it.cauCon.forEach(function (c) { if (c.an) return; c.so = ++soThuTu; c.trongSo = trongSo(c); tongTrongSo += c.trongSo; dsCau.push(c); });
        } else { it.so = ++soThuTu; it.trongSo = trongSo(it); tongTrongSo += it.trongSo; dsCau.push(it); }
      });
    });
    chiaDiem(dsCau, tongTrongSo);
    var soSlotTrong = slots.filter(function (s) { return !theoSlot[s.key]; }).length;
    if (soSlotTrong) ghiChu.push('Ngân hàng câu hỏi hiện có của môn này chưa đủ cho mọi ô của ma trận: đề có ' + soThuTu + ' câu.');

    var hop = chonHop(((du.summary && du.summary.hop) || []).filter(function (h) { return h.ky.indexOf(ky) >= 0; }), cfg.dodai);
    return {
      cfg: cfg, maDe: maDe(cfg), tenKy: TEN_KY[ky], tenMuc: TEN_MUC[cfg.mucdo], hop: hop, phan: phanDs, soCau: soThuTu, ghiChu: ghiChu,
      tieuDe: 'ĐỀ CƯƠNG ÔN TẬP ' + (ky === 'ca-nam' ? 'CẢ NĂM' : TEN_KY[ky].toUpperCase()) + ' — ' + (du.tenMon || mon).toUpperCase() + ' LỚP ' + lop + ' (' + TEN_MUC[cfg.mucdo].toUpperCase() + ')'
    };
  }

  /* Phần A theo độ dài: rút gọn 2 hộp gọn (bỏ bảng nhiều cột); tiêu chuẩn 4 hộp, tối đa 1 hộp rộng; đầy đủ 8 hộp */
  function hopRong(h) { return !!h.rong || !!(h.bang && h.bang[0].length > 2) || (h.dong || []).join(' ').length > 420; }
  function chonHop(ds, dodai) {
    var toiDa = SO_HOP[dodai] || 4, rongToiDa = dodai === 'rut-gon' ? 0 : dodai === 'tieu-chuan' ? 1 : 8, kq = [], soRong = 0;
    ds.forEach(function (h) {
      if (h.dodai && h.dodai.indexOf(dodai) < 0) return;      // hộp chỉ dành cho một số độ dài (bản gọn / bản chi tiết)
      if (h.luon) { kq.push(h); return; }          // hộp “Phạm vi ôn tập” theo SGK: luôn có, không tính vào số hộp
      if (kq.length - kq.filter(function (x) { return x.luon; }).length >= toiDa) return;
      var r = hopRong(h) || (dodai === 'rut-gon' && (h.bang || (h.dong || []).join(' ').length > 300));
      if (r && soRong >= rongToiDa) return;
      if (r) soRong++;
      kq.push(h);
    });
    return kq;
  }
  function trongSo(c) {
    var w = [0, 0.5, 1, 1.5, 2][c.level || 2] || 1;
    if (c.type === 'essay') w *= c.lines >= 9 ? 3 : 1.5;
    if (c.type === 'matching') w = Math.max(w, 1);
    return w;
  }
  function chiaDiem(ds, tong) {
    if (!ds.length || !tong) return;
    var da = 0;
    ds.forEach(function (c) { c.diem = Math.max(0.25, Math.round(c.trongSo / tong * 10 * 4) / 4); da += c.diem; });
    var lech = Math.round((10 - da) * 4) / 4, i = 0, theoTs = ds.slice().sort(function (a, b) { return b.trongSo - a.trongSo; });
    while (Math.abs(lech) >= 0.25 && i < 400) {
      var c = theoTs[i % theoTs.length];
      if (lech > 0) { c.diem += 0.25; lech -= 0.25; } else if (c.diem > 0.25) { c.diem -= 0.25; lech += 0.25; }
      i++;
    }
  }

  /* Câu ở dạng in: đảo phương án theo hạt giống (câu Đúng/Sai và phương án cố định giữ nguyên), nối cột đảo cột B */
  function dangIn(q, seed, key, lan) {
    var c = { id: q.id, type: q.type, level: q.level, topic: q.topic, question: q.question, hinh: q.hinh, anh: q.anh, solution: q.solution, lines: q.lines, sinh: q.sinh, nguon: q.nguon, unit: q.unit,
      hg: seed >>> 0, lan: lan || 0 };
    var f = mulberry32(bam(seed + '|' + key + '|' + lan + '|pa|' + q.id));
    if (q.type === 'mcq') {
      var thu = q.options.map(function (_, i) { return i; });
      if (!q.giu) thu = tron(thu, f);
      c.options = thu.map(function (i) { return q.options[i]; });
      c.answer = thu.indexOf(q.answer);
    } else if (q.type === 'matching') {
      var cot = q.pairs.map(function (_, i) { return i; }), dao = tron(cot, f);
      c.trai = q.pairs.map(function (p) { return p[0]; });
      c.phai = dao.map(function (i) { return q.pairs[i][1]; });
      c.answer = q.pairs.map(function (_, i) { return dao.indexOf(i); });
    } else {
      c.answer = q.answer;
    }
    return c;
  }

  /* ---------- mã đề, bộ đề cố định ---------- */
  var MA_MON = { 'toan': 'T', 'tieng-viet': 'TV', 'tieng-anh': 'TA', 'tnxh': 'XH', 'khoa-hoc': 'KH', 'ls-dl': 'SD', 'tin-cn': 'TC' };
  function maDe(cfg) {
    return (MA_MON[cfg.mon] || 'DC') + cfg.lop + '-' + NGAN_KY[cfg.ky] + '-' + NGAN_MUC[cfg.mucdo] + '-' + ((cfg.seed >>> 0).toString(36).toUpperCase().slice(-5)).padStart(5, '0');
  }
  function hatBoDe(cfg, so) { return bam('bo-de|' + cfg.lop + '|' + cfg.mon + '|' + cfg.ky + '|' + cfg.mucdo + '|' + cfg.dodai + '|' + so) & 0x7fffffff; }
  function boDeCua(cfg) { for (var i = 1; i <= 3; i++) if ((cfg.seed >>> 0) === hatBoDe(cfg, i)) return i; return 0; }

  /* ---------- mã hóa cấu hình lên URL ---------- */
  function b64(s) {
    var b = typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unb64(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return typeof atob === 'function' ? decodeURIComponent(escape(atob(s))) : Buffer.from(s, 'base64').toString('utf8');
  }
  function maHoaCauHinh(ch, tc) {
    var o = {};
    var t = Object.assign({}, TUY_CHON_MD, tc || {});
    var khacMd = Object.keys(TUY_CHON_MD).filter(function (k) { return t[k] !== TUY_CHON_MD[k]; });
    if (khacMd.length) o.t = khacMd.reduce(function (m, k) { m[k] = t[k]; return m; }, {});
    if (ch && ch.r && Object.keys(ch.r).length) o.r = ch.r;
    if (ch && ch.k && Object.keys(ch.k).length) o.k = ch.k;
    if (ch && ch.a && ch.a.length) o.a = ch.a;
    if (ch && ch.o && Object.keys(ch.o).length) o.o = ch.o;
    return Object.keys(o).length ? b64(JSON.stringify(o)) : '';
  }
  function giaiMaCauHinh(s) {
    var kq = { ch: { r: {}, k: {}, a: [], o: {} }, tc: Object.assign({}, TUY_CHON_MD) };
    if (!s) return kq;
    try {
      var o = JSON.parse(unb64(s));
      if (o.t) Object.keys(o.t).forEach(function (k) { if (k in TUY_CHON_MD) kq.tc[k] = o.t[k]; });
      if (o.r && typeof o.r === 'object') kq.ch.r = o.r;
      if (o.k && typeof o.k === 'object') kq.ch.k = o.k;
      if (Array.isArray(o.a)) kq.ch.a = o.a;
      if (o.o && typeof o.o === 'object') kq.ch.o = o.o;
    } catch (e) { /* link hỏng: dùng mặc định */ }
    return kq;
  }
  function thamSoUrl(cfg, tc) {
    var p = 'lop=' + cfg.lop + '&mon=' + cfg.mon + '&ky=' + cfg.ky + '&mucdo=' + cfg.mucdo + '&dodai=' + cfg.dodai + '&seed=' + (cfg.seed >>> 0);
    var c = maHoaCauHinh(cfg.ch, tc);
    return p + (c ? '&cauhinh=' + c : '');
  }

  var DCEngine = { bam: bam, mulberry32: mulberry32, dungO: dungO, maTran: maTran, dungDe: dungDe, maDe: maDe, hatBoDe: hatBoDe, boDeCua: boDeCua,
    maHoaCauHinh: maHoaCauHinh, giaiMaCauHinh: giaiMaCauHinh, thamSoUrl: thamSoUrl, TEN_KY: TEN_KY, TEN_MUC: TEN_MUC, MAC_DINH: MAC_DINH, TUY_CHON_MD: TUY_CHON_MD };
  root.DCEngine = DCEngine;
  if (typeof module !== 'undefined' && module.exports) module.exports = DCEngine;
})(typeof window !== 'undefined' ? window : this);
