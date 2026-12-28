/* =====================================================================
   TIỆN ÍCH – TÍNH GIÁ TRỊ BIỂU THỨC, TÌM THÀNH PHẦN CHƯA BIẾT: phần tính toán và lời giải (25/12/2026)
   Cần tien-ich-so.js (TISO). Không đụng tới giao diện, chạy được trong Node để kiểm thử (kiem/kiem_bieu_thuc.py).
   Mọi phép tính làm trên phân số chính xác { am, t, m } của TISO; số tự nhiên, số thập phân, phân số, hỗn số đều quy về đó.

   TIBT.doc(chuoi)                 → { loi } | { kieu: 'bt' | 'tim', … } (đã phân tích cú pháp)
   TIBT.tinh(chuoi, giaTri, o)     → { loi } | { canGiaTri: ['a', …] } | { dong: [ … ], kq, kqHien, kqThem, che }
        giaTri: { a: '5', b: '2,5' } cho biểu thức chứa chữ; o.tung = true: mỗi bước chỉ một phép tính
        dong[i] = { tk: [mục hiển thị], giai: lời giải thích bước dẫn tới dòng i, tinh: ['25 + 15 = 40', …], ct: [[mục…]] chi tiết phân số }
   TIBT.timAn(chuoi)               → { loi } | { an, dong: [{ trai, phai, giai, tinh }], x, xHien, thu }
   Mục hiển thị: { t: 'so', d: { k: 'tn' | 'tp' | 'ps' | 'hs', chu, ng, tu, mau }, moi, lam } · { t: 'op', ch, lam } · { t: 'ng', ch } · { t: 'chu', ten } · { t: 'an', ten } · { t: 'bang' }
   TIBT.taoCau(bo, cap, thu, ngau) → đề luyện tập: bo 'bt' (5 cấp) hoặc 'tim' (4 cấp)
   ===================================================================== */
(function (goc) {
  'use strict';
  var S = goc.TISO || (typeof require !== 'undefined' ? require('./tien-ich-so.js') : null);
  var B = {};
  var DAU = { '+': '+', '-': '−', '*': '×', ':': ':' };
  var TEN = { '+': 'cộng', '-': 'trừ', '*': 'nhân', ':': 'chia' };
  var MOT = S.ps('1', '1'), KHONG = S.ps('0', '1');
  B.DAU = DAU; B.TEN = TEN;

  /* ================= 1. Giá trị và cách hiển thị ================= */
  function laNguyen(v) { return v.m === '1'; }
  function bang(a, b) { return S.psSS(a, b) === 0; }
  function ucln(a, b) { return S.ucln(a, b); }
  function bcnn(a, b) { return S.chia(S.nhan(a, b), ucln(a, b)).t; }
  /* giá trị → mục hiển thị: che 'ps' (đề có phân số) thì kết quả để dạng phân số; còn lại viết số thập phân khi viết được (đến 6 chữ số thập phân) */
  function hien(v, che) {
    if (laNguyen(v)) return { k: 'tn', chu: S.nhom(v.t) };
    if (che !== 'ps') { var p = S.psRaTP(v); if (p && p.k <= 6) return { k: 'tp', chu: S.viet(p) }; }
    return { k: 'ps', tu: S.nhom(v.t), mau: S.nhom(v.m) };
  }
  function chuD(d) {   /* mục hiển thị → chữ thường (dùng trong câu văn và trong kiểm thử) */
    function np(x) { return x.indexOf(' × ') >= 0 ? '(' + x + ')' : x; }   /* tử hoặc mẫu đang viết dạng tích */
    return d.k === 'ps' ? np(d.tu) + '/' + np(d.mau) : d.k === 'hs' ? d.ng + ' ' + d.tu + '/' + d.mau : d.chu;
  }
  B.hien = hien; B.chuD = chuD;
  function honSo(v) {   /* phân số lớn hơn 1 và không nguyên → hỗn số */
    if (laNguyen(v) || S.ss(v.t, v.m) < 0) return null;
    var q = S.chia(v.t, v.m);
    return { k: 'hs', ng: S.nhom(q.t), tu: q.d, mau: v.m };
  }

  /* ================= 2. Tách từ ================= */
  var MO = { '(': 1, '[': 1, '{': 1 }, DONG = { ')': 1, ']': 1, '}': 1 };
  function tachTu(s) {
    var tk = [], i = 0, m, canSo = true;   /* canSo: đang chờ một số (đầu biểu thức, sau dấu phép tính, sau dấu ngoặc mở, sau dấu =) */
    s = String(s == null ? '' : s).replace(/[\u00a0\u2009\u202f\t\r\n]/g, ' ');
    s = s.replace(/^\s*(tính giá trị( của)?( biểu thức)?|tính nhẩm|tính|tìm\s+[a-zA-Z?](\s*,)?(\s+biết)?|tìm thành phần chưa biết|đặt tính rồi tính)\s*[:.\-]?\s*/i, '');
    if (s.length > 160) return { loi: 'Biểu thức dài quá. Em hãy nhập biểu thức ngắn hơn (không quá 160 ký tự).' };
    while (i < s.length) {
      var c = s.charAt(i), con = s.slice(i);
      if (c === ' ') { i++; continue; }
      if (/\d/.test(c)) {
        if (!canSo) return { loi: 'Thiếu dấu phép tính trước số “' + /^[\d.,]+/.exec(con)[0] + '”.' };
        var d = null;
        m = /^(\d+) +(\d+) *\/ *(\d+)/.exec(con);
        if (m && m[2].charAt(0) !== '0' && S.ss(m[2], m[3]) < 0 && !/^\d{3}(?!\d)/.test(m[2] + (con.charAt(m[0].length) || ''))) {
          /* hỗn số: 2 1/3 */
          d = { v: S.psCong(S.ps(m[1], '1'), S.ps(m[2], m[3])), d: { k: 'hs', ng: S.nhom(S.bo0(m[1])), tu: m[2], mau: m[3] }, dang: 'hs' };
        } else {
          m = /^(?:\d{1,3}(?: \d{3})+(?!\d)|\d+(?:\.\d+)*)(?:,\d+)?/.exec(con);
          var n = S.docNhap(m[0], { toiDaNg: 12, toiDaLe: 4 });
          if (!n) return { loi: 'Số “' + m[0] + '” viết chưa đúng hoặc dài quá (tối đa 12 chữ số ở phần nguyên, 4 chữ số ở phần thập phân).' };
          var sau = /^ *\/ *(\d+)/.exec(con.slice(m[0].length));
          if (sau && !n.le) {
            /* phân số: 3/4 */
            if (S.bo0(sau[1]) === '0') return { loi: 'Mẫu số của phân số phải khác 0.' };
            if (sau[1].length > 9) return { loi: 'Mẫu số dài quá.' };
            d = { v: S.ps(n.ng, sau[1]), d: { k: 'ps', tu: S.nhom(n.ng), mau: S.nhom(S.bo0(sau[1])) }, dang: 'ps' };
            m = [m[0] + sau[0]];
          } else d = { v: S.psTuTP(n.so), d: n.le ? { k: 'tp', chu: S.nhom(n.ng) + ',' + n.le } : { k: 'tn', chu: S.nhom(n.ng) }, dang: n.le ? 'tp' : 'tn' };
        }
        tk.push({ t: 'so', v: d.v, d: d.d, dang: d.dang }); i += m[0].length; canSo = false; continue;
      }
      if (MO[c]) { if (!canSo) return { loi: 'Thiếu dấu phép tính trước dấu ngoặc mở.' }; tk.push({ t: '(' }); i++; continue; }
      if (DONG[c]) { if (canSo) return { loi: 'Trước dấu ngoặc đóng còn thiếu một số.' }; tk.push({ t: ')' }); i++; continue; }
      if (c === '=') { if (canSo) return { loi: 'Trước dấu = còn thiếu một số.' }; tk.push({ t: '=' }); i++; canSo = true; continue; }
      if (c === '?' || c === '…' || c === '□' || c === '_' || con.slice(0, 3) === '...') {
        if (!canSo) return { loi: 'Thiếu dấu phép tính trước chỗ chưa biết.' };
        tk.push({ t: 'an', ten: '?' }); i += con.slice(0, 3) === '...' ? 3 : 1; while (s.charAt(i) === '_' || s.charAt(i) === '.') i++; canSo = false; continue;
      }
      var op = c === '+' ? '+' : /[-−–—]/.test(c) ? '-' : /[*×·•]/.test(c) ? '*' : /[:÷\/]/.test(c) ? ':' : null;
      if (!op && /[xX]/.test(c) && !canSo) op = '*';   /* chữ x đứng ở chỗ của dấu phép tính là dấu nhân */
      if (op) {
        if (canSo) return { loi: op === '-' ? 'Ở tiểu học chưa học số âm: trước dấu trừ phải có một số.' : 'Trước dấu ' + DAU[op] + ' còn thiếu một số.' };
        tk.push({ t: 'op', op: op }); i++; canSo = true; continue;
      }
      if (/[a-zA-Z]/.test(c)) {
        if (/^[a-zA-Z]{2}/.test(con)) return { loi: 'Trang chỉ hiểu các chữ đơn như a, b, x, y. Em xem lại chỗ “' + /^[a-zA-Z]+/.exec(con)[0] + '” nhé.' };
        if (!canSo) return { loi: 'Thiếu dấu phép tính trước chữ ' + c + '.' };
        tk.push({ t: 'chu', ten: c.toLowerCase() }); i++; canSo = false; continue;
      }
      if (c === '<' || c === '>') return { loi: 'Em hãy nhập một biểu thức để tính, hoặc một phép tính có dấu = và một chỗ chưa biết (ví dụ x + 25 = 60).' };
      return { loi: 'Trang không hiểu ký tự “' + c + '”. Em chỉ dùng số, các dấu + − × : ( ) và dấu phẩy thập phân nhé.' };
    }
    if (!tk.length) return { loi: 'Em hãy nhập một biểu thức, ví dụ 30 + 5 × 4.' };
    if (canSo) return { loi: 'Biểu thức đang dừng ở một dấu phép tính: phía sau còn thiếu một số.' };
    return tk;
  }

  /* ================= 3. Dựng cây ================= */
  function dungCay(tk) {
    var i = 0;
    function nhanTu() {
      var t = tk[i];
      if (!t) throw 'Biểu thức còn thiếu một số ở cuối.';
      if (t.t === 'so') { i++; return { k: 'so', v: t.v, d: t.d, dang: t.dang }; }
      if (t.t === 'chu') { i++; return { k: 'chu', ten: t.ten }; }
      if (t.t === 'an') { i++; return { k: 'an', ten: t.ten }; }
      if (t.t === '(') {
        i++; var e = bieuThuc();
        if (!tk[i] || tk[i].t !== ')') throw 'Thiếu dấu ngoặc đóng.';
        i++;
        return e.k === 'op' ? { k: 'ng', e: e } : e;   /* ngoặc quanh một số thì bỏ */
      }
      throw t.t === ')' ? 'Thừa dấu ngoặc đóng.' : 'Biểu thức viết chưa đúng.';
    }
    function tich() { var a = nhanTu(); while (tk[i] && tk[i].t === 'op' && (tk[i].op === '*' || tk[i].op === ':')) { var op = tk[i++].op; a = { k: 'op', op: op, a: a, b: nhanTu() }; } return a; }
    function bieuThuc() { var a = tich(); while (tk[i] && tk[i].t === 'op' && (tk[i].op === '+' || tk[i].op === '-')) { var op = tk[i++].op; a = { k: 'op', op: op, a: a, b: tich() }; } return a; }
    var e = bieuThuc();
    if (i < tk.length) throw tk[i].t === ')' ? 'Thừa dấu ngoặc đóng.' : 'Biểu thức viết chưa đúng.';
    return e;
  }
  function duyet(n, f) { f(n); if (n.k === 'op') { duyet(n.a, f); duyet(n.b, f); } else if (n.k === 'ng') duyet(n.e, f); }
  function demOp(n) { var d = 0; duyet(n, function (x) { if (x.k === 'op') d++; }); return d; }
  function boNgoac(n) { return n.k === 'ng' ? n.e : n; }
  function sao(n) {   /* bản sao sạch: chỉ giữ cấu trúc, không mang cờ của lần tính trước */
    if (n.k === 'op') return { k: 'op', op: n.op, a: sao(n.a), b: sao(n.b) };
    if (n.k === 'ng') return { k: 'ng', e: sao(n.e) };
    if (n.k === 'so') return { k: 'so', v: n.v, d: n.d, dang: n.dang };
    return { k: n.k, ten: n.ten };
  }

  B.doc = function (chuoi) {
    var tk = tachTu(chuoi);
    if (tk.loi) return tk;
    var vt = [], k;
    for (k = 0; k < tk.length; k++) if (tk[k].t === '=') vt.push(k);
    if (vt.length > 1) return { loi: 'Em chỉ viết một dấu = thôi nhé.' };
    try {
      if (!vt.length) {
        var cay = dungCay(tk), chu = [], an = 0;
        duyet(cay, function (x) { if (x.k === 'chu' && chu.indexOf(x.ten) < 0) chu.push(x.ten); if (x.k === 'an') an++; });
        if (an) return { loi: 'Biểu thức có chỗ chưa biết thì cần thêm dấu = và kết quả, ví dụ ? + 25 = 60.' };
        if (demOp(cay) > 12) return { loi: 'Biểu thức có nhiều phép tính quá (tối đa 12 phép tính).' };
        return { kieu: 'bt', cay: cay, chu: chu.sort(), che: coPS(cay) ? 'ps' : 'tp' };
      }
      var trai = dungCay(tk.slice(0, vt[0])), phai = dungCay(tk.slice(vt[0] + 1)), ds = [];
      [trai, phai].forEach(function (c, ve) { duyet(c, function (x) { if (x.k === 'chu' || x.k === 'an') ds.push({ n: x, ve: ve }); }); });
      if (!ds.length) return { kieu: 'ss', trai: trai, phai: phai, che: coPS(trai) || coPS(phai) ? 'ps' : 'tp' };
      if (ds.length > 1) return { loi: 'Bài tìm thành phần chưa biết chỉ có một chỗ chưa biết (một chữ x hoặc một dấu ?), ví dụ x × 5 − 10 = 40.' };
      if (demOp(trai) + demOp(phai) > 12) return { loi: 'Phép tính có nhiều bước quá (tối đa 12 phép tính).' };
      ds[0].n.k = 'an';
      return { kieu: 'tim', trai: trai, phai: phai, an: ds[0].n.ten, veAn: ds[0].ve, che: coPS(trai) || coPS(phai) ? 'ps' : 'tp' };
    } catch (e) {
      if (typeof e === 'string') return { loi: e };
      throw e;
    }
  };
  function coPS(n) { var co = false; duyet(n, function (x) { if (x.k === 'so' && (x.dang === 'ps' || x.dang === 'hs')) co = true; }); return co; }

  /* ================= 4. Hiển thị một cây thành dãy mục ================= */
  function muc(n, ra) {
    if (n.k === 'so') ra.push({ t: 'so', d: n.d, moi: !!n.moi, lam: !!n.lamSo });
    else if (n.k === 'chu') ra.push({ t: 'chu', ten: n.ten });
    else if (n.k === 'an') ra.push({ t: 'an', ten: n.ten });
    else if (n.k === 'ng') { ra.push({ t: 'ng', ch: '(' }); muc(n.e, ra); ra.push({ t: 'ng', ch: ')' }); }
    else { muc(n.a, ra); ra.push({ t: 'op', ch: DAU[n.op], lam: !!n.lam }); muc(n.b, ra); }
    return ra;
  }
  function chuMuc(tk) {   /* dãy mục → chuỗi chữ thường */
    return tk.map(function (x) { return x.t === 'so' ? chuD(x.d) : x.t === 'op' ? ' ' + x.ch + ' ' : x.t === 'ng' ? x.ch : x.t === 'bang' ? ' = ' : x.ten; }).join('');
  }
  B.chuMuc = chuMuc;
  function chuCay(n) { return chuMuc(muc(n, [])); }
  /* dãy mục của đề bài như người dùng gõ (biểu thức, hoặc vế trái = vế phải) */
  B.mucDe = function (chuoi) {
    var p = B.doc(chuoi);
    if (p.loi) return [];
    return p.kieu === 'bt' ? muc(p.cay, []) : muc(p.trai, []).concat([{ t: 'bang' }], muc(p.phai, []));
  };

  /* ================= 5. Một phép tính ================= */
  /* → { v } hoặc { loi } */
  function lamTinh(op, a, b) {
    if (op === '+') return { v: S.psCong(a, b) };
    if (op === '*') return { v: S.psNhan(a, b) };
    if (op === '-') {
      if (S.psSS(a, b) < 0) return { loi: 'am' };
      return { v: S.psTru(a, b) };
    }
    if (b.t === '0') return { loi: 'chia0' };
    return { v: S.psChia(a, b) };
  }
  function loiTinh(ma, a, op, b, che) {
    var x = chuD(hien(a, che)), y = chuD(hien(b, che));
    return ma === 'am' ? 'Phép trừ ' + x + ' − ' + y + ' không thực hiện được vì số bị trừ bé hơn số trừ (ở tiểu học chưa học số âm). Em kiểm tra lại đề nhé.'
      : 'Phép chia ' + x + ' : ' + y + ' không thực hiện được vì không có phép chia cho 0. Em kiểm tra lại đề nhé.';
  }
  function psThuan(v) { return { k: 'ps', tu: S.nhom(v.t), mau: S.nhom(v.m) }; }
  function soD(d) { return { t: 'so', d: d }; }
  function opD(ch) { return { t: 'op', ch: ch }; }
  var BANG = { t: 'bang' };
  /* chi tiết cách tính với phân số: dãy mục "a + b = a' + b' = c" */
  function chiTietPS(op, a, b, na, nb, v) {
    var ra = [soD(na.d), opD(DAU[op]), soD(nb.d)];
    function them(ds) { ra.push(BANG); ds.forEach(function (x) { ra.push(x); }); }
    function tho(tu, mau) { return soD({ k: 'ps', tu: S.nhom(tu), mau: S.nhom(mau) }); }
    function gon(nd, x) { return nd.d.k === 'tn' || nd.d.k === 'ps' ? soD(nd.d) : soD(psThuan(x)); }   /* hỗn số, số thập phân: viết lại thành phân số */
    var canDoi = !/^(tn|ps)$/.test(na.d.k) || !/^(tn|ps)$/.test(nb.d.k);
    if (op === '+' || op === '-') {
      if (canDoi) them([gon(na, a), opD(DAU[op]), gon(nb, b)]);
      /* quy đồng theo mẫu số đang viết (mẫu của phân số chưa rút gọn), không theo mẫu đã rút gọn */
      var ma = na.d.k === 'ps' ? na.d.mau.replace(/\D/g, '') : a.m, mb = nb.d.k === 'ps' ? nb.d.mau.replace(/\D/g, '') : b.m;
      var tuA = na.d.k === 'ps' ? na.d.tu.replace(/\D/g, '') : a.t, tuB = nb.d.k === 'ps' ? nb.d.tu.replace(/\D/g, '') : b.t;
      var msc = bcnn(ma, mb), ta = S.nhan(tuA, S.chia(msc, ma).t), tb = S.nhan(tuB, S.chia(msc, mb).t);
      if (ma !== mb) them([tho(ta, msc), opD(DAU[op]), tho(tb, msc)]);
      var tu = op === '+' ? S.cong(ta, tb) : S.tru(ta, tb);
      them([tho(tu, msc)]);
      if (tu !== v.t || msc !== v.m) them([soD(hien(v, 'ps'))]);
    } else {
      var x = a, y = b, dx = gon(na, a), dy = gon(nb, b);
      if (op === ':') { y = { t: b.m, m: b.t }; dy = y.m === '1' ? soD({ k: 'tn', chu: S.nhom(y.t) }) : tho(y.t, y.m); them([dx, opD('×'), dy]); }
      else if (canDoi) them([dx, opD('×'), dy]);
      /* tử nhân tử, mẫu nhân mẫu – theo các số đang viết */
      function tm(d, p) { return d.d.k === 'ps' ? [d.d.tu.replace(/\D/g, ''), d.d.mau.replace(/\D/g, '')] : [p.t, p.m]; }
      var X = tm(dx, x), Y = tm(dy, y), tu2 = S.nhan(X[0], Y[0]), mau2 = S.nhan(X[1], Y[1]);
      if (mau2 !== '1') {
        ra.push(BANG);
        ra.push(soD({ k: 'ps', tu: S.nhom(X[0]) + ' × ' + S.nhom(Y[0]), mau: X[1] === '1' ? S.nhom(Y[1]) : Y[1] === '1' ? S.nhom(X[1]) : S.nhom(X[1]) + ' × ' + S.nhom(Y[1]) }));
        them([tho(tu2, mau2)]);
      }
      if (S.bo0(tu2) !== v.t || mau2 !== v.m) them([soD(hien(v, 'ps'))]);
    }
    return ra;
  }

  /* ================= 6. Tính từng bước ================= */
  function chuaNgoac(n) { return n.k === 'ng' || (n.k === 'op' && (chuaNgoac(n.a) || chuaNgoac(n.b))); }
  function ngoacTrongCung(n, ra) {
    if (n.k === 'ng') { if (chuaNgoac(n.e)) ngoacTrongCung(n.e, ra); else ra.push(n); }
    else if (n.k === 'op') { ngoacTrongCung(n.a, ra); ngoacTrongCung(n.b, ra); }
    return ra;
  }
  function laCong(n) { return n.k === 'op' && (n.op === '+' || n.op === '-'); }
  function laNhan(n) { return n.k === 'op' && (n.op === '*' || n.op === ':'); }
  /* trong một cây không còn ngoặc: chọn các phép tính làm ở lượt này */
  function chonOp(T) {
    var coNhan = false, coCong = false, soOp = 0, ra = [];
    duyet(T, function (x) { if (laNhan(x)) coNhan = true; if (laCong(x)) coCong = true; if (x.k === 'op') soOp++; });
    function trai(n) { while (n.a.k === 'op') n = n.a; return n; }
    if (coNhan) (function soHang(n) { if (laCong(n)) { soHang(n.a); soHang(n.b); } else if (laNhan(n)) ra.push(trai(n)); })(T);
    else if (coCong) ra.push(trai(T));
    return { ds: ra, tron: coNhan && coCong, soOp: soOp };
  }
  /* thay các nút đã tính bằng kết quả; bỏ ngoặc khi bên trong chỉ còn một số */
  function dungLai(n) {
    if (n.kq) return { k: 'so', v: n.kq, d: n.kqD, moi: true, dang: 'kq' };
    if (n.k === 'op') return { k: 'op', op: n.op, a: dungLai(n.a), b: dungLai(n.b) };
    if (n.k === 'ng') { var e = dungLai(n.e); return e.k === 'op' ? { k: 'ng', e: e } : e; }
    if (n.k === 'so') return { k: 'so', v: n.v, d: n.d, dang: n.dang };
    return n;
  }
  /* tính trọn một cây số: → { dong: […], kq } hoặc { loi } */
  function tinhCay(cay, che, tung) {
    var dong = [], lan = 0;
    while (cay.k !== 'so') {
      if (lan++ > 40) return { loi: 'Biểu thức phức tạp quá.' };
      var nhom = ngoacTrongCung(cay, []), trongNgoac = nhom.length > 0, chon = [], tron = false, nhieu = false;
      (trongNgoac ? nhom.map(function (g) { return g.e; }) : [cay]).forEach(function (T) {
        var c = chonOp(T); c.ds.forEach(function (x) { chon.push(x); }); if (c.tron) tron = true; if (c.soOp > 1) nhieu = true;
      });
      if (tung) chon = chon.slice(0, 1);
      var tinh = [], ct = [], loi = null;
      chon.forEach(function (n) {
        if (loi) return;
        var r = lamTinh(n.op, n.a.v, n.b.v);
        if (r.loi) { loi = loiTinh(r.loi, n.a.v, n.op, n.b.v, che); return; }
        n.lam = true; n.a.lamSo = true; n.b.lamSo = true; n.kq = r.v; n.kqD = hien(r.v, che);
        tinh.push(chuD(n.a.d) + ' ' + DAU[n.op] + ' ' + chuD(n.b.d) + ' = ' + chuD(n.kqD));
        if ((!laNguyen(n.a.v) || !laNguyen(n.b.v)) && (che === 'ps' || n.kqD.k === 'ps')) ct.push(chiTietPS(n.op, n.a.v, n.b.v, n.a, n.b, r.v));
      });
      if (loi) return { loi: loi };
      var giai = trongNgoac ? (tron ? 'Tính trong ngoặc trước; trong ngoặc thì nhân, chia trước, cộng, trừ sau.' : 'Tính trong ngoặc trước.')
        : tron ? 'Nhân, chia trước; cộng, trừ sau.' : nhieu ? 'Tính lần lượt từ trái sang phải.' : dong.length ? 'Thực hiện phép tính còn lại.' : 'Thực hiện phép tính.';
      var truoc = muc(cay, []);
      cay = dungLai(cay);
      dong.push({ truoc: truoc, tk: muc(cay, []), giai: giai, tinh: tinh, ct: ct, soPhep: chon.length });
    }
    return { dong: dong, kq: cay.v, cay: cay };
  }
  B._tinhCay = tinhCay;

  function docGiaTri(s) {   /* giá trị của một chữ: một số tự nhiên, số thập phân, phân số hoặc hỗn số */
    var tk = tachTu(s);
    if (tk.loi || tk.length !== 1 || tk[0].t !== 'so') return null;
    return tk[0];
  }
  B.tinh = function (chuoi, giaTri, o) {
    o = o || {};
    var p = typeof chuoi === 'string' ? B.doc(chuoi) : chuoi;
    if (p.loi) return p;
    if (p.kieu === 'tim') return { loi: 'Đây là bài tìm thành phần chưa biết.', laTim: true };
    if (p.kieu === 'ss') return B.soSanh(p);
    var cay = sao(p.cay), che = p.che, dong = [{ tk: muc(cay, []), giai: '', tinh: [], ct: [] }], thay = '';
    if (p.chu.length) {
      var thieu = p.chu.filter(function (c) { return !giaTri || giaTri[c] == null || String(giaTri[c]).trim() === ''; });
      if (thieu.length) return { canGiaTri: p.chu, chu: p.chu, goc: chuCay(cay) };
      var gt = {}, hong = null;
      p.chu.forEach(function (c) { var t = docGiaTri(giaTri[c]); if (!t) hong = c; else { gt[c] = t; if (t.dang === 'ps' || t.dang === 'hs') che = 'ps'; } });
      if (hong) return { loi: 'Giá trị của ' + hong + ' phải là một số (ví dụ 5 hoặc 2,5 hoặc 3/4).', canGiaTri: p.chu };
      cay = (function the(n) {
        if (n.k === 'chu') return { k: 'so', v: gt[n.ten].v, d: gt[n.ten].d, dang: gt[n.ten].dang, moi: true };
        if (n.k === 'op') return { k: 'op', op: n.op, a: the(n.a), b: the(n.b) };
        if (n.k === 'ng') return { k: 'ng', e: the(n.e) };
        return n;
      })(cay);
      thay = p.chu.map(function (c) { return c + ' = ' + chuD(gt[c].d); }).join(p.chu.length > 2 ? ', ' : ' và ');
      dong.push({ tk: muc(cay, []), giai: 'Thay ' + thay + ' vào biểu thức.', tinh: [], ct: [], thay: true });
      cay = dungLai(cay);
    }
    var r = tinhCay(cay, che, !!o.tung);
    if (r.loi) return { loi: r.loi };
    /* đánh dấu trên dòng trước những phép tính sắp làm */
    r.dong.forEach(function (d) {
      var cuoi = dong[dong.length - 1];
      cuoi.tk.forEach(function (x, i) { if (d.truoc[i].lam) x.lam = true; });   /* cùng một dòng, d.truoc có thêm dấu của những phép tính sắp làm */
      dong.push({ tk: d.tk, giai: d.giai, tinh: d.tinh, ct: d.ct, soPhep: d.soPhep });
    });
    var kqHien = hien(r.kq, che), them = [];
    if (kqHien.k === 'ps') { var hs = honSo(r.kq); if (hs) them.push({ nhan: 'Hỗn số', d: hs }); var tp = S.psRaTP(r.kq); if (tp && tp.k <= 6) them.push({ nhan: 'Số thập phân', d: { k: 'tp', chu: S.viet(tp) } }); }
    return { kieu: 'bt', dong: dong, kq: r.kq, kqHien: kqHien, kqThem: them, che: che, chu: p.chu, thay: thay, goc: chuCay(p.cay), soPhep: demOp(p.cay) };
  };
  /* hai vế đều là số: tính từng vế rồi so sánh (ví dụ 3 × 4 = 2 × 6) */
  B.soSanh = function (p) {
    var a = tinhCay(sao(p.trai), p.che, false), b = tinhCay(sao(p.phai), p.che, false);
    if (a.loi || b.loi) return { loi: a.loi || b.loi };
    return { kieu: 'ss', trai: chuCay(p.trai), phai: chuCay(p.phai), gtTrai: hien(a.kq, p.che), gtPhai: hien(b.kq, p.che), bang: bang(a.kq, b.kq) };
  };

  /* ================= 7. Tìm thành phần chưa biết ================= */
  var QUY = {
    sh: ['số hạng', 'Muốn tìm một số hạng, ta lấy tổng trừ đi số hạng kia.'],
    sbt: ['số bị trừ', 'Muốn tìm số bị trừ, ta lấy hiệu cộng với số trừ.'],
    st: ['số trừ', 'Muốn tìm số trừ, ta lấy số bị trừ trừ đi hiệu.'],
    ts: ['thừa số', 'Muốn tìm một thừa số, ta lấy tích chia cho thừa số kia.'],
    sbc: ['số bị chia', 'Muốn tìm số bị chia, ta lấy thương nhân với số chia.'],
    sc: ['số chia', 'Muốn tìm số chia, ta lấy số bị chia chia cho thương.']
  };
  B.QUY = QUY;
  function coAn(n) { var co = false; duyet(n, function (x) { if (x.k === 'an') co = true; }); return co; }
  function tenAn(an) { return an === '?' ? 'số cần tìm' : an; }
  B.timAn = function (chuoi) {
    var p = typeof chuoi === 'string' ? B.doc(chuoi) : chuoi;
    if (p.loi) return p;
    if (p.kieu !== 'tim') return { loi: 'Bài tìm thành phần chưa biết cần có dấu = và một chỗ chưa biết, ví dụ x + 25 = 60.' };
    var che = p.che, an = p.an, U = sao(p.veAn === 0 ? p.trai : p.phai), C = sao(p.veAn === 0 ? p.phai : p.trai), dong = [], r, R;
    function dongMoi(u, phaiTk, giai, tinh, ct) { dong.push({ trai: muc(u, []), phai: phaiTk, giai: giai || '', tinh: tinh || [], ct: ct || [] }); }
    function soMoi(v) { return { k: 'so', v: v, d: hien(v, che), moi: true }; }
    dong.push(p.veAn === 0 ? { trai: muc(p.trai, []), phai: muc(p.phai, []), giai: '', tinh: [], ct: [] } : { trai: muc(p.trai, []), phai: muc(p.phai, []), giai: '', tinh: [], ct: [], dao: true });
    /* a) vế đã biết: tính thành một số */
    if (C.k !== 'so') {
      r = tinhCay(dungLai(C), che, false);
      if (r.loi) return { loi: r.loi };
      R = r.kq;
      dongMoi(U, [{ t: 'so', d: hien(R, che), moi: true }], 'Tính vế ' + (p.veAn === 0 ? 'phải' : 'trái') + ' trước: ' + chuCay(C) + ' = ' + chuD(hien(R, che)) + '.');
    } else {
      R = C.v;
      if (p.veAn === 1) dongMoi(U, muc(C, []), 'Viết lại để phần có ' + tenAn(an) + ' đứng ở bên trái dấu =.');
    }
    /* b) các phần đã biết nằm cùng vế với chỗ chưa biết: tính trước */
    var tinhTruoc = [], loi = null;
    U = (function gon(n) {
      if (n.k === 'so' || n.k === 'an') return n;
      if (!coAn(n)) {
        var t = tinhCay(dungLai(boNgoac(n)), che, false);
        if (t.loi) { loi = loi || t.loi; return n; }
        tinhTruoc.push(chuCay(boNgoac(n)) + ' = ' + chuD(hien(t.kq, che)));
        return soMoi(t.kq);
      }
      if (n.k === 'ng') { var e = gon(n.e); return e.k === 'op' ? { k: 'ng', e: e } : e; }
      return { k: 'op', op: n.op, a: gon(n.a), b: gon(n.b) };
    })(U);
    if (loi) return { loi: loi };
    if (tinhTruoc.length) dongMoi(U, [{ t: 'so', d: hien(R, che) }], 'Tính phần đã biết trước: ' + tinhTruoc.join('; ') + '.');
    /* c) bóc dần từng lớp phép tính */
    var quy = [], lan = 0;
    U = boNgoac(dungLai(U));
    while (U.k !== 'an') {
      if (lan++ > 30) return { loi: 'Phép tính phức tạp quá.' };
      var anTrai = coAn(U.a), con = anTrai ? U.a : U.b, c = (anTrai ? U.b : U.a).v, op = U.op, vai, phep, moi, x = chuD(hien(R, che)), y = chuD(hien(c, che));
      var conGon = boNgoac(con), coi = conGon.k === 'an' ? '' : 'Coi ' + chuCay(conGon) + ' là ';
      if (op === '+') {
        vai = 'sh'; phep = '-';
        if (S.psSS(R, c) < 0) return { loi: 'Tổng (' + x + ') bé hơn số hạng đã biết (' + y + ') nên không có số nào đã học ở tiểu học thỏa mãn. Em kiểm tra lại đề nhé.' };
        moi = S.psTru(R, c);
      } else if (op === '-' && anTrai) { vai = 'sbt'; phep = '+'; moi = S.psCong(R, c); }
      else if (op === '-') {
        vai = 'st'; phep = '-d';
        if (S.psSS(c, R) < 0) return { loi: 'Hiệu (' + x + ') lớn hơn số bị trừ (' + y + ') nên không có số nào đã học ở tiểu học thỏa mãn. Em kiểm tra lại đề nhé.' };
        moi = S.psTru(c, R);
      } else if (op === '*') {
        vai = 'ts'; phep = ':';
        if (c.t === '0') return { loi: R.t === '0' ? 'Số nào nhân với 0 cũng bằng 0, nên mọi số đều thỏa mãn.' : 'Số nào nhân với 0 cũng bằng 0, không thể bằng ' + x + ': không có số nào thỏa mãn.' };
        moi = S.psChia(R, c);
      } else if (anTrai) {
        vai = 'sbc'; phep = '*';
        if (c.t === '0') return { loi: 'Không có phép chia cho 0. Em kiểm tra lại đề nhé.' };
        moi = S.psNhan(R, c);
      } else {
        vai = 'sc'; phep = ':d';
        if (R.t === '0') return { loi: c.t === '0' ? '0 chia cho số nào khác 0 cũng bằng 0, nên mọi số khác 0 đều thỏa mãn.' : 'Thương bằng 0 thì số bị chia phải bằng 0, mà số bị chia là ' + y + ': không có số nào thỏa mãn.' };
        if (c.t === '0') return { loi: '0 chia cho số nào khác 0 cũng bằng 0, không thể bằng ' + x + ': không có số nào thỏa mãn.' };
        moi = S.psChia(c, R);
      }
      var dao = phep === '-d' || phep === ':d', pop = phep.charAt(0), a1 = dao ? c : R, b1 = dao ? R : c;
      var nA = { t: 'so', d: hien(a1, che) }, nB = { t: 'so', d: hien(b1, che) }, ct = [];
      if ((!laNguyen(a1) || !laNguyen(b1)) && (che === 'ps' || hien(moi, che).k === 'ps')) ct.push(chiTietPS(pop, a1, b1, nA, nB, moi));
      quy.push(vai);
      dongMoi(conGon, [nA, { t: 'op', ch: DAU[pop] }, nB], (coi ? coi + QUY[vai][0] + ' chưa biết. ' : '') + QUY[vai][1], [], []);
      dong[dong.length - 1].vai = vai;
      dongMoi(conGon, [{ t: 'so', d: hien(moi, che), moi: true }], '', [chuD(nA.d) + ' ' + DAU[pop] + ' ' + chuD(nB.d) + ' = ' + chuD(hien(moi, che))], ct);
      R = moi; U = conGon;
    }
    /* d) thử lại: thay vào vế có chỗ chưa biết của đề */
    var goc = sao(p.veAn === 0 ? p.trai : p.phai), kia = sao(p.veAn === 0 ? p.phai : p.trai);
    var the = (function thayAn(n) {
      if (n.k === 'an') return { k: 'so', v: R, d: hien(R, che), moi: true };
      if (n.k === 'op') return { k: 'op', op: n.op, a: thayAn(n.a), b: thayAn(n.b) };
      if (n.k === 'ng') return { k: 'ng', e: thayAn(n.e) };
      return { k: 'so', v: n.v, d: n.d, dang: n.dang };
    })(goc);
    var t1 = tinhCay(dungLai(the), che, false), t2 = tinhCay(dungLai(kia), che, false), thu = null;
    if (!t1.loi && !t2.loi) thu = { tk: muc(the, []), gt: hien(t1.kq, che), kia: chuCay(kia), gtKia: hien(t2.kq, che), kiaLaSo: kia.k === 'so', dung: bang(t1.kq, t2.kq) };
    var xHien = hien(R, che), them = [];
    if (xHien.k === 'ps') { var hs = honSo(R); if (hs) them.push({ nhan: 'Hỗn số', d: hs }); var tp = S.psRaTP(R); if (tp && tp.k <= 6) them.push({ nhan: 'Số thập phân', d: { k: 'tp', chu: S.viet(tp) } }); }
    return { kieu: 'tim', an: an, dong: dong, x: R, xHien: xHien, xThem: them, thu: thu, quy: quy, che: che, goc: chuCay(p.trai) + ' = ' + chuCay(p.phai) };
  };

  /* cửa vào chung: tự nhận biểu thức hay bài tìm thành phần chưa biết */
  B.giai = function (chuoi, giaTri, o) {
    var p = B.doc(chuoi);
    if (p.loi) return p;
    return p.kieu === 'tim' ? B.timAn(p) : B.tinh(p, giaTri, o);
  };

  /* so đáp án người gõ (số tự nhiên, số thập phân, phân số, hỗn số) với một giá trị */
  B.bangDap = function (go, v) {
    var t = docGiaTri(String(go).replace(/^\s*[a-zA-Z?]\s*=\s*/, ''));
    return !!t && bang(t.v, v);
  };

  /* ================= 8. Đề luyện tập ================= */
  B.CAP_BT = [
    { id: '1', ten: 'Cấp 1', phu: 'Chỉ cộng, trừ hoặc chỉ nhân, chia' },
    { id: '2', ten: 'Cấp 2', phu: 'Nhân, chia trước; cộng, trừ sau' },
    { id: '3', ten: 'Cấp 3', phu: 'Biểu thức có dấu ngoặc' },
    { id: '4', ten: 'Cấp 4', phu: 'Nhiều phép tính, biểu thức chứa chữ' },
    { id: '5', ten: 'Cấp 5', phu: 'Phân số và số thập phân' }
  ];
  B.CAP_TIM = [
    { id: '1', ten: 'Cấp 1', phu: 'Tìm số hạng, số bị trừ, số trừ' },
    { id: '2', ten: 'Cấp 2', phu: 'Tìm thừa số, số bị chia, số chia' },
    { id: '3', ten: 'Cấp 3', phu: 'Hai bước tính' },
    { id: '4', ten: 'Cấp 4', phu: 'Có ngoặc, phân số, số thập phân' }
  ];
  function ngauMacDinh() { var f = function () { return Math.random(); }; f.nguyen = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }; f.chon = function (ds) { return ds[Math.floor(Math.random() * ds.length)]; }; f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }; return f; }
  function tpC(n, k) { return S.viet(S.tp(String(n), k, false), ''); }   /* (1250, 2) → "12,5" */
  function tpLe(R, lo, hi, k) { var n; do { n = R.nguyen(lo, hi); } while (n % 10 === 0); return tpC(n, k); }   /* số thập phân có đúng k chữ số ở phần thập phân */
  function psToiGian(R, mau) { var t; do { t = R.nguyen(1, mau - 1); } while (ucln(String(t), String(mau)) !== '1'); return t + '/' + mau; }
  function trungSo(s) { var d = {}, tr = false; s.replace(/\d+(?:,\d+)?(?:\/\d+)?/g, function (x) { if (d[x]) tr = true; d[x] = 1; }); return tr; }
  /* mẫu biểu thức: chữ A–D là chỗ đặt số; sinh số theo khoảng rồi lọc bằng chính bộ giải (mọi kết quả trung gian phải là số tự nhiên trong phạm vi) */
  var MAU_BT = {
    '1': ['A + B - C', 'A - B + C', 'A - B - C', 'A + B + C', 'M * N : P', 'Q : P * N', 'M * N * K'],
    '2': ['A + M * N', 'A - M * N', 'M * N + A', 'M * N - A', 'A + Q : P', 'A - Q : P', 'Q : P + A', 'M * N - Q : P', 'M * N + K * P'],
    '3': ['(A + B) * P', 'P * (A - B)', '(A - B) : P', 'A - (B + C)', 'A - (B - C)', 'Q : (M + N)', '(A + B) * (M - N)', 'A + (B - C) * P', '(A + M * N) : P', 'A - (Q : P + B)'],
    '4': ['A * M + B * N', 'A + B * M - C', '(A + B * M) : P', 'A * M - (B + C)', 'A : P + B * M - C', '(A - B) * M + C : P', 'A + B * (C - D)']
  };
  function sinhBT(cap, thu, R) {
    var nho = thu < 5, ds = MAU_BT[cap], mau = ds[(thu + R.nguyen(0, ds.length - 1)) % ds.length], lan = 0;
    /* số lớn nhất được xuất hiện ở đề và ở mọi dòng lời giải */
    var tran = cap === '1' ? (nho ? 100 : 1000) : cap === '4' ? 99999 : nho ? 1000 : 10000;
    var soTo = cap === '1' ? (nho ? 60 : 400) : cap === '4' ? 900 : nho ? 200 : 900, nhanTo = cap === '4' || (!nho && cap !== '1') ? 25 : 9;
    while (lan++ < 600) {
      var gt = {}, P = R.nguyen(2, 9);
      gt.P = P; gt.N = R.nguyen(2, 9); gt.M = R.nguyen(2, nhanTo); gt.K = R.nguyen(2, 5); gt.Q = P * R.nguyen(2, nhanTo + 5);
      ['A', 'B', 'C', 'D'].forEach(function (c) { gt[c] = R.nguyen(cap === '4' ? 12 : 5, soTo); });
      var s = mau.replace(/[A-Z]/g, function (c) { return gt[c]; }), r = B.tinh(s), ok = true, soTrung = {};
      if (r.loi || !laNguyen(r.kq) || r.kq.t === '0') continue;
      r.dong.forEach(function (d) { d.tk.forEach(function (x) { if (x.t === 'so' && (x.d.k !== 'tn' || S.ss(x.d.chu.replace(/\D/g, ''), String(tran)) > 0)) ok = false; }); });
      s.replace(/\d+/g, function (x) { soTrung[x] = (soTrung[x] || 0) + 1; });
      for (var k in soTrung) if (soTrung[k] > 1) ok = false;   /* các số trong đề khác nhau để lời giải không gây nhầm */
      if (ok) return s;
    }
    return '30 + 5 * 4';
  }
  function sinhBT5(thu, R) {
    var lan = 0;
    while (lan++ < 400) {
      var s, ps = thu % 2 === 0, m1, m2, a, b, c;
      if (ps) {
        m1 = R.chon([2, 3, 4, 5, 6, 8, 10]); m2 = R.chon([2, 3, 4, 5, 6, 8, 10, 12]);
        var f1 = psToiGian(R, m1), f2 = psToiGian(R, m2), f3 = psToiGian(R, R.chon([2, 3, 4, 5, 6, 10])), n = R.nguyen(2, 5);
        s = R.chon([f1 + ' + ' + f2, f1 + ' - ' + f2, f1 + ' * ' + f2, f1 + ' : ' + f2, f1 + ' + ' + f2 + ' * ' + n, '(' + f1 + ' + ' + f2 + ') * ' + n, f1 + ' - ' + f2 + ' : ' + n, f1 + ' * ' + f2 + ' + ' + f3, n + ' - ' + f1 + ' - ' + f2, f1 + ' : ' + n + ' + ' + f2]);
      } else {
        a = tpLe(R, 11, 999, R.chon([1, 1, 2])); b = tpLe(R, 11, 99, R.chon([1, 2])); c = tpLe(R, 2, 95, 1);
        var k = R.chon([2, 4, 5, 8, 10]);
        s = R.chon([a + ' + ' + b + ' - ' + c, a + ' - ' + b + ' + ' + c, a + ' + ' + b + ' * ' + k, '(' + a + ' + ' + b + ') * ' + k, a + ' * ' + k + ' - ' + b, '(' + a + ' - ' + b + ') : ' + k, a + ' : ' + k + ' + ' + c, b + ' * ' + c + ' + ' + a]);
      }
      var r = B.tinh(s);
      if (r.loi || r.kq.t === '0') continue;
      var d = r.kqHien, ok = true;
      r.dong.forEach(function (x) { x.tk.forEach(function (y) { if (y.t === 'so') { if (y.d.k === 'ps' && (+y.d.mau.replace(/\D/g, '') > 60 || +y.d.tu.replace(/\D/g, '') > 200)) ok = false; if (y.d.k === 'tp' && y.d.chu.split(',')[1].length > 3) ok = false; } }); });
      if (!ok || (ps ? d.k === 'tp' : d.k === 'ps')) continue;
      if (trungSo(s)) continue;
      return s;
    }
    return '1/2 + 1/4';
  }
  /* giá trị khi tính sai thứ tự: lần lượt từ trái sang phải, bỏ qua ngoặc và thứ tự ưu tiên (hoặc từ phải sang trái ở cấp 1) */
  function tinhSai(s, phaiTruoc) {
    var tk = tachTu(s.replace(/[()]/g, ''));
    if (tk.loi) return null;
    var so = tk.filter(function (x) { return x.t === 'so'; }).map(function (x) { return x.v; }), op = tk.filter(function (x) { return x.t === 'op'; }).map(function (x) { return x.op; }), v, i, r;
    if (phaiTruoc) {
      v = so[so.length - 1];
      for (i = op.length - 1; i >= 0; i--) { r = lamTinh(op[i], so[i], v); if (r.loi) return null; v = r.v; }
    } else {
      v = so[0];
      for (i = 0; i < op.length; i++) { r = lamTinh(op[i], v, so[i + 1]); if (r.loi) return null; v = r.v; }
    }
    return v;
  }
  B._tinhSai = tinhSai;
  var CHU_CAI = [['a', 'b'], ['m', 'n'], ['a', 'b', 'c'], ['m', 'n', 'p']];
  B.taoCau = function (bo, cap, thu, ng) {
    var R = ng || ngauMacDinh(), lan = 0, s, r, q;
    if (bo === 'bt') {
      var kieu = thu === 0 || thu === 5 ? 'truoc' : thu === 9 ? 'dungsai' : 'gt';
      while (lan++ < 300) {
        s = cap === '5' ? sinhBT5(thu, R) : sinhBT(cap, thu, R);
        r = B.tinh(s);
        if (r.loi) continue;
        q = { bo: bo, cap: cap, kieu: kieu, chuoi: s, de: chuMuc(r.dong[0].tk), kq: r.kq, dap: chuD(r.kqHien) };
        if (cap === '4' && (thu === 3 || thu === 4 || thu === 7 || thu === 8)) {
          /* biểu thức chứa chữ: thay hai hoặc ba số bằng chữ */
          var so = s.match(/\d+/g), chu = R.chon(CHU_CAI).slice(0, Math.min(so.length - 1, thu >= 7 ? 3 : 2)), vt = R.tron(so.map(function (_, i) { return i; })).slice(0, chu.length).sort(function (a, b) { return a - b; }), gt = {}, dem = -1, k2 = 0;
          var s2 = s.replace(/\d+/g, function (x) { dem++; if (vt.indexOf(dem) >= 0) { gt[chu[k2]] = x; return chu[k2++]; } return x; });
          var r2 = B.tinh(s2, gt);
          if (r2.loi || !bang(r2.kq, r.kq)) continue;
          q.kieu = 'chu'; q.chuoi = s2; q.giaTri = gt; q.de = r2.goc; q.thay = r2.thay;
          return q;
        }
        if (kieu === 'truoc') {
          /* phép tính nào làm trước? → nhãn theo thứ tự xuất hiện trong biểu thức */
          var ops = [], dau = r.dong[0].tk, demLoai = {}, tong = {};
          dau.forEach(function (x) { if (x.t === 'op') tong[x.ch] = (tong[x.ch] || 0) + 1; });
          if (r.dong[1].soPhep !== 1) continue;   /* lượt đầu có hai phép tính làm cùng lúc thì câu hỏi không có một đáp án duy nhất */
          var dungVT = -1;
          dau.forEach(function (x) {
            if (x.t !== 'op') return;
            demLoai[x.ch] = (demLoai[x.ch] || 0) + 1;
            var ten = 'Phép ' + { '+': 'cộng', '−': 'trừ', '×': 'nhân', ':': 'chia' }[x.ch] + (tong[x.ch] > 1 ? ' thứ ' + ['nhất', 'hai', 'ba', 'tư'][demLoai[x.ch] - 1] + ' (từ trái sang)' : '');
            if (x.lam && dungVT < 0) dungVT = ops.length;
            ops.push(ten);
          });
          if (ops.length < 2 || dungVT < 0) continue;
          q.luaChon = ops; q.dung = dungVT; q.giai = r.dong[1].giai;
          return q;
        }
        if (kieu === 'dungsai') {
          var sai = tinhSai(s, cap === '1'), noiDung = R() < .5;
          if (!sai || bang(sai, r.kq) || (cap !== '5' && !laNguyen(sai))) { if (lan < 250) continue; noiDung = true; }
          q.neu = noiDung ? r.kq : sai; q.neuChu = chuD(hien(q.neu, r.che)); q.laDung = noiDung;
          return q;
        }
        return q;
      }
    }
    /* ---- tìm thành phần chưa biết ---- */
    var an = thu % 3 === 2 ? '?' : 'x', kieuT = thu === 0 || thu === 5 ? 'quytac' : 'gt';
    while (lan++ < 600) {
      var lon = thu >= 5, a = R.nguyen(lon ? 20 : 4, lon ? 600 : 60), b = R.nguyen(lon ? 20 : 4, lon ? 400 : 40), p = R.nguyen(2, 9), k = R.nguyen(2, lon ? 40 : 10), x = R.nguyen(lon ? 12 : 3, lon ? 300 : 50);
      if (cap === '1') s = R.chon(['X + ' + a + ' = ' + (x + a), a + ' + X = ' + (x + a), 'X - ' + a + ' = ' + x, (x + a) + ' - X = ' + a]);
      else if (cap === '2') s = R.chon(['X * ' + p + ' = ' + (k * p), p + ' * X = ' + (k * p), 'X : ' + p + ' = ' + k, (k * p) + ' : X = ' + p]);
      else if (cap === '3') {
        var mau3 = ['X * ' + p + ' + ' + a + ' = ' + (k * p + a), 'X : ' + p + ' + ' + a + ' = ' + (k + a), (k * p + a) + ' - X * ' + p + ' = ' + a, a + ' + X : ' + p + ' = ' + (a + k),
          'X - ' + a + ' = ' + k + ' * ' + p, 'X + ' + a + ' = ' + (x + a) + ' * ' + p, 'X : ' + p + ' = ' + a + ' + ' + b, 'X - ' + a + ' = ' + (k * p) + ' : ' + p];
        if (k * p > a) { mau3.push('X * ' + p + ' - ' + a + ' = ' + (k * p - a)); mau3.push('X * ' + p + ' = ' + a + ' + ' + (k * p - a)); }
        if (k > a) mau3.push('X : ' + p + ' - ' + a + ' = ' + (k - a));
        s = R.chon(mau3);
      }
      else {
        var m = R.chon([2, 4, 5, 8, 10]), f1 = psToiGian(R, m), m2 = R.chon([2, 3, 4, 6]), f2 = psToiGian(R, m2), t1 = tpLe(R, 11, 99, 1), t2 = tpLe(R, 105, 999, R.chon([1, 2]));
        s = R.chon(['(X + ' + a + ') * ' + p + ' = ' + ((x + a) * p), '(X - ' + a + ') : ' + p + ' = ' + k, (k * p) + ' : (X - ' + a + ') = ' + p, p + ' * (X + ' + a + ') = ' + ((x + a) * p),
          'X + ' + f1 + ' = ' + f1 + ' + ' + f2, 'X - ' + f1 + ' = ' + f2, 'X * ' + p + ' = ' + f1, 'X + ' + t1 + ' = ' + t2, 'X - ' + t1 + ' = ' + t2, 'X * ' + m + ' = ' + t1, 'X : ' + p + ' = ' + t1]);
      }
      if (trungSo(s)) continue;   /* các số trong đề khác nhau để câu hỏi và lời giải không gây nhầm */
      s = s.replace(/X/g, an);
      r = B.timAn(s);
      if (r.loi || !r.thu || !r.thu.dung || r.x.t === '0') continue;
      var d = r.xHien, hop = true;
      if (cap !== '4' && d.k !== 'tn') continue;
      if (d.k === 'ps' && (+d.mau.replace(/\D/g, '') > 60 || +d.tu.replace(/\D/g, '') > 200)) continue;
      if (d.k === 'tp' && d.chu.split(',')[1].length > 3) continue;
      r.dong.forEach(function (dg) { dg.phai.forEach(function (y) { if (y.t === 'so' && y.d.k === 'tn' && y.d.chu.replace(/\D/g, '').length > 5) hop = false; }); });
      if (!hop) continue;
      q = { bo: bo, cap: cap, kieu: kieuT, chuoi: s, de: r.goc, an: an, kq: r.x, dap: chuD(d), quy: r.quy };
      if (kieuT === 'quytac') {
        /* bước đầu tiên: chọn phép tính đúng để tìm phần chưa biết */
        var d1 = null;
        r.dong.forEach(function (dg) { if (!d1 && dg.vai) d1 = dg; });
        var dungChu = chuMuc(d1.phai), so2 = d1.phai.filter(function (y) { return y.t === 'so'; }).map(function (y) { return chuD(y.d); }), u = so2[0], v = so2[1], tat = [u + ' + ' + v, u + ' − ' + v, v + ' − ' + u, u + ' × ' + v, u + ' : ' + v, v + ' : ' + u];
        var gtDung = B.tinh(dungChu).kq;
        var khac = R.tron(tat.filter(function (t, vt2) { if (t === dungChu || tat.indexOf(t) !== vt2) return false; var g = B.tinh(t); return g.loi || !bang(g.kq, gtDung); })).slice(0, 3), lc = R.tron([dungChu].concat(khac));
        if (khac.length < 2) continue;
        q.luaChon = lc; q.dung = lc.indexOf(dungChu); q.vai = d1.vai; q.veTrai = chuMuc(d1.trai);
      }
      return q;
    }
    return { bo: bo, cap: cap, kieu: 'gt', chuoi: 'x + 25 = 60', de: 'x + 25 = 60', an: 'x', kq: S.ps('35', '1'), dap: '35', quy: ['sh'] };
  };

  goc.TIBT = B;
  if (typeof module !== 'undefined' && module.exports) module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
