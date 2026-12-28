/* =====================================================================
   TIỆN ÍCH – LÕI TIẾNG VIỆT DÙNG CHUNG (gochoctap.vn/tien-ich), 25/12/2026
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Kiểm bằng tools/tien-ich/kiem/kiem_tv.py.
   TITV.tach(s)            → [{ t, k }]  k: 'tieng' (dãy chữ cái), 'so' (số viết bằng chữ số), 'trang' (khoảng trắng), 'dau' (dấu câu, kí hiệu)
                             Ghép lại các t thì ra đúng chuỗi ban đầu.
   TITV.demTieng(s)        → { tieng, chu, so, dong }  số tiếng khi đọc thành tiếng (số viết bằng chữ số được đọc ra chữ rồi mới đếm, cần TISO)
   TITV.boDau(s)           → chữ thường không dấu (đ → d), dùng để tìm kiếm
   TITV.tachThanh(tieng)   → { goc, thanh }  goc: tiếng đã bỏ dấu thanh (vẫn giữ â, ă, ê, ô, ơ, ư, đ), thanh: 0 ngang, 1 huyền, 2 hỏi, 3 ngã, 4 sắc, 5 nặng
   TITV.khoa(tieng)        → khóa so sánh không phân biệt hoa thường và vị trí đặt dấu thanh (hòa = hoà, thủy = thuỷ)
   TITV.giong(a, b)        → hai tiếng có giống nhau theo khóa trên không
   TITV.soSanh(a, b)       → thứ tự từ điển tiếng Việt: so từng tiếng, trong mỗi tiếng so chữ cái trước (a ă â b c d đ e ê …), rồi tới dấu thanh
   TITV.khop(a[], b[])     → so khớp hai dãy khóa (dãy con chung dài nhất): [{ k: '=', i, j } | { k: '-', i } | { k: '+', j }]
   TITV.cau(s)             → tách đoạn văn thành câu
   TITV.ngau(hạt)          → bộ sinh ngẫu nhiên có hạt giống: f(), f.nguyen(a, b), f.chon(ds), f.tron(ds)
   ===================================================================== */
(function (goc) {
  'use strict';
  var V = {};
  var S = goc.TISO || (typeof require !== 'undefined' ? require('./tien-ich-so.js') : null);

  var RE_TACH = /([\p{L}\p{M}]+)|(\d+(?:[.,]\d+)*)|(\s+)|([\s\S])/gu;
  V.tach = function (s) {
    var ra = [], m; s = String(s == null ? '' : s); RE_TACH.lastIndex = 0;
    while ((m = RE_TACH.exec(s))) ra.push({ t: m[0], k: m[1] != null ? 'tieng' : m[2] != null ? 'so' : m[3] != null ? 'trang' : 'dau' });
    return ra;
  };

  /* Số viết bằng chữ số đọc thành mấy tiếng. "1.000", "12.500" (nhóm 3 chữ số sau dấu chấm) là số tự nhiên có dấu tách lớp;
     "3,5" là số thập phân; các dạng khác (3.5, 1,2,3) đếm từng nhóm chữ số như những số tự nhiên đọc liền nhau. */
  function tiengCuaChuoi(c) { return c ? c.split(/\s+/).filter(Boolean).length : 0; }
  V.tiengCuaSo = function (t) {
    if (!S) return 1;
    var m;
    if (/^\d+$/.test(t)) return t.length > 18 ? t.length : tiengCuaChuoi(S.doc(S.bo0(t)));
    if (/^\d{1,3}(\.\d{3})+$/.test(t)) return tiengCuaChuoi(S.doc(S.bo0(t.replace(/\./g, ''))));
    if ((m = /^(\d{1,3}(?:\.\d{3})+|\d+),(\d+)$/.exec(t))) {
      var ng = S.bo0(m[1].replace(/\./g, '')), le = m[2];
      if (ng.length <= 15 && le.length <= 6) return tiengCuaChuoi(S.docTP(ng, le).chinh);
    }
    return t.split(/[.,]/).reduce(function (n, x) { return n + V.tiengCuaSo(x); }, 0);
  };
  V.demTieng = function (s) {
    var tk = typeof s === 'string' ? V.tach(s) : s, chu = 0, so = 0, tiengSo = 0, dong = 0, coChu = false, i;
    for (i = 0; i < tk.length; i++) {
      if (tk[i].k === 'tieng') { chu++; coChu = true; }
      else if (tk[i].k === 'so') { so++; tiengSo += V.tiengCuaSo(tk[i].t); coChu = true; }
      else if (tk[i].k === 'trang' && tk[i].t.indexOf('\n') >= 0) { if (coChu) dong++; coChu = false; }
    }
    if (coChu) dong++;
    return { tieng: chu + tiengSo, chu: chu, so: so, dong: dong };
  };

  V.boDau = function (s) {
    return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
  };

  var THANH = { '\u0300': 1, '\u0309': 2, '\u0303': 3, '\u0301': 4, '\u0323': 5 };
  V.TEN_THANH = ['ngang', 'huyền', 'hỏi', 'ngã', 'sắc', 'nặng'];
  V.tachThanh = function (tieng) {
    var d = String(tieng).normalize('NFD'), goc2 = '', thanh = 0, i, c;
    for (i = 0; i < d.length; i++) { c = d.charAt(i); if (THANH[c]) { if (!thanh) thanh = THANH[c]; } else goc2 += c; }
    return { goc: goc2.normalize('NFC'), thanh: thanh };
  };
  V.khoa = function (tieng) { var x = V.tachThanh(String(tieng).toLowerCase()); return x.goc + (x.thanh ? x.thanh : ''); };
  V.giong = function (a, b) { return V.khoa(a) === V.khoa(b); };

  /* ---------- Thứ tự từ điển ---------- */
  var BANG = 'aăâbcdđeêfghijklmnoôơpqrstuưvwxyz', HANG = {};
  (function () { for (var i = 0; i < BANG.length; i++) HANG[BANG.charAt(i)] = i + 1; })();
  function khoaTieng(t) {   /* [dãy thứ hạng chữ cái, dấu thanh] của một tiếng */
    var x = V.tachThanh(t.toLowerCase()), ds = [], i, c;
    for (i = 0; i < x.goc.length; i++) { c = x.goc.charAt(i); ds.push(HANG[c] || (100 + c.charCodeAt(0))); }
    return { ds: ds, thanh: x.thanh };
  }
  function tachTieng(s) { return String(s).trim().split(/[\s\-–]+/).filter(Boolean); }
  V.soSanh = function (a, b) {
    var x = tachTieng(a), y = tachTieng(b), n = Math.min(x.length, y.length), i, j, p, q;
    for (i = 0; i < n; i++) {
      p = khoaTieng(x[i]); q = khoaTieng(y[i]);
      for (j = 0; j < Math.min(p.ds.length, q.ds.length); j++) if (p.ds[j] !== q.ds[j]) return p.ds[j] < q.ds[j] ? -1 : 1;
      if (p.ds.length !== q.ds.length) return p.ds.length < q.ds.length ? -1 : 1;
      if (p.thanh !== q.thanh) return p.thanh < q.thanh ? -1 : 1;
    }
    if (x.length !== y.length) return x.length < y.length ? -1 : 1;
    a = String(a); b = String(b);
    return a === b ? 0 : a.toLowerCase() === b.toLowerCase() ? (a > b ? -1 : 1) : (a < b ? -1 : 1);   /* cùng chữ: viết thường đứng trước viết hoa */
  };

  /* ---------- So khớp hai dãy (dãy con chung dài nhất) ----------
     Khi có nhiều cách khớp, ưu tiên khớp sớm nhất ở dãy a rồi tới dãy b. */
  V.khop = function (a, b) {
    var n = a.length, m = b.length, i, j, W = m + 1, L = new Uint16Array((n + 1) * W), ra = [];
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i * W + j] = a[i] === b[j] ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
    i = 0; j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { ra.push({ k: '=', i: i, j: j }); i++; j++; }
      else if (L[(i + 1) * W + j] >= L[i * W + j + 1]) { ra.push({ k: '-', i: i }); i++; }
      else { ra.push({ k: '+', j: j }); j++; }
    }
    while (i < n) ra.push({ k: '-', i: i++ });
    while (j < m) ra.push({ k: '+', j: j++ });
    return ra;
  };
  V.doDaiChung = function (a, b) { return V.khop(a, b).filter(function (x) { return x.k === '='; }).length; };

  /* ---------- Tách câu ----------
     Câu kết thúc ở . ! ? … (kể cả dấu đóng ngoặc, ngoặc kép đi liền sau) khi theo sau là khoảng trắng hoặc hết đoạn; xuống dòng cũng ngắt câu. */
  V.cau = function (s) {
    var ra = [], KET = '.!?…', DONG = '"”’»)]';
    String(s == null ? '' : s).split(/\n+/).forEach(function (dong) {
      var i = 0, dau = 0, n = dong.length, j, c;
      while (i < n) {
        if (KET.indexOf(dong.charAt(i)) < 0) { i++; continue; }
        j = i + 1;
        while (j < n && KET.indexOf(dong.charAt(j)) >= 0) j++;
        while (j < n && DONG.indexOf(dong.charAt(j)) >= 0) j++;
        if (j >= n || /\s/.test(dong.charAt(j))) { c = dong.slice(dau, j).trim(); if (c) ra.push(c); dau = j; }
        i = j;
      }
      c = dong.slice(dau).trim(); if (c) ra.push(c);
    });
    return ra;
  };

  /* ---------- Bộ sinh ngẫu nhiên có hạt giống (cùng thuật toán với TISO.ngau) để đề lặp lại được khi kiểm ---------- */
  V.ngau = function (hat) {
    var h = (hat >>> 0) || 1;
    function f() { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return ((h >>> 8) & 0xffffff) / 16777216; }
    f.nguyen = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.chon = function (ds) { return ds[Math.floor(f() * ds.length)]; };
    f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    return f;
  };
  V.hatMoi = function () { return Math.floor(Math.random() * 2e9) + 1; };

  goc.TITV = V;
  if (typeof module !== 'undefined' && module.exports) module.exports = V;
})(typeof window !== 'undefined' ? window : globalThis);
