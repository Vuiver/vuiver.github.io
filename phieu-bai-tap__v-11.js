/* =====================================================================
   GÓC PHIẾU BÀI TẬP BẢN IN (PDF A4) — GÓC HỌC TẬP (gochoctap.vn)
   Hỗ trợ chạy headless trong jsc/Node (root.PhieuCore) & trình duyệt.
   20/12/2026: trang thành kho phiếu có bộ lọc Lớp · Môn · Thời điểm · Mức độ, tìm kiếm không dấu, thẻ phiếu,
   xem trước A4 trong hộp thoại (thu phóng, mở tab mới, in / lưu PDF). Danh mục bài Tiếng Việt và phiếu ôn tập
   theo kỳ: /phieu-bai-tap-danh-muc.json (tools/phieu-bai-tap/dung_danh_muc.py).
   27/12/2026: phiếu Tiếng Anh (theo Unit, ôn tập theo kỳ, từ vựng) do /phieu-tieng-anh.js dựng từ kho dạng bài
   /tieng-anh-dang-*.js, chỉ tải khi mở phiếu Tiếng Anh; danh sách từ EN_VOCAB cũ đã bỏ.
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

  function rand(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /* ---------- Tính nhẩm theo kỳ (27/12/2026) ----------
     Đúng các dạng "Tính nhẩm" của SGK Toán Kết nối tri thức ở từng kỳ (ghi chép: tools/de-thi/sgk-toan-1..5.md; phạm vi bài khớp BAI_TOAN_THEO_KY).
     Mỗi kỳ là danh sách [số câu, hàm sinh]; hàm trả {expr, ans}. Tổng 30 câu, không trùng phép tính. */
  function soDep(n) {          // số tự nhiên tách lớp bằng dấu cách không ngắt; số thập phân dùng dấu phẩy
    var p = String(Math.round(n * 1e6) / 1e6).split('.');
    return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (p[1] ? ',' + p[1] : '');
  }
  function motTrong(ds) { return ds[rand(0, ds.length - 1)]; }
  function pt(chu, kq) { return { expr: chu + ' =', ans: typeof kq === 'number' ? soDep(kq) : kq }; }
  function cong(a, b) { return pt(soDep(a) + ' + ' + soDep(b), a + b); }
  function tru(a, b) { return pt(soDep(a) + ' − ' + soDep(b), a - b); }
  function nhan(a, b) { return pt(soDep(a) + ' × ' + soDep(b), a * b); }
  function chia(a, b) { return pt(soDep(a) + ' : ' + soDep(b), a / b); }
  function cong10() { var a = rand(1, 9); return cong(a, rand(a < 4 ? 1 : 0, 10 - a)); }                       // cộng trong phạm vi 10
  function tru10() { var a = rand(3, 10); return tru(a, rand(a < 6 ? 1 : 0, a)); }                              // trừ trong phạm vi 10
  function hai10() {                                                                                        // hai dấu phép tính trong phạm vi 10
    var k = rand(0, 2), a, b, c;
    if (k === 0) { a = rand(1, 5); b = rand(1, 8 - a); c = rand(1, 10 - a - b); return pt(a + ' + ' + b + ' + ' + c, a + b + c); }
    if (k === 1) { a = rand(6, 10); b = rand(1, 4); c = rand(1, a - b); return pt(a + ' − ' + b + ' − ' + c, a - b - c); }
    a = rand(2, 7); b = rand(1, 10 - a); c = rand(1, a + b - 1); return pt(a + ' + ' + b + ' − ' + c, a + b - c);
  }
  function congTron(dv, tong) { return function () { var a = rand(1, tong - 1); return cong(a * dv, rand(1, tong - a) * dv); }; }      // số tròn chục, tròn trăm, tròn nghìn…; tong: tổng lớn nhất (tính theo đơn vị dv)
  function truTron(dv, lon) { return function () { var a = rand(2, lon); return tru(a * dv, rand(1, a - 1) * dv); }; }
  function bangCong() { var a = rand(2, 9), b = rand(11 - a, 9); return cong(a, b); }                                  // bảng cộng (qua 10)
  function bangTru() { var h = rand(2, 9), b = rand(11 - h, 9); return tru(h + b, b); }                                // bảng trừ (qua 10)
  function haiDau20() {
    var a = rand(5, 9), b = rand(11 - a, 9), c = rand(2, 9);
    if (rand(0, 1)) return pt(a + ' + ' + b + ' − ' + c, a + b - c);
    var x = rand(12, 18), d = x - 10, e = rand(1, 7); return pt(x + ' − ' + d + ' − ' + e, 10 - e);
  }
  function bangNhan(ds) { return function () { return nhan(motTrong(ds), rand(2, 10)); }; }
  function bangChia(ds) { return function () { var b = motTrong(ds), c = rand(2, 10); return chia(b * c, b); }; }
  function khongMot() {                                                                                     // nhân, chia với số 0, số 1
    var a = rand(2, 9); return [nhan(a, 1), nhan(1, a), chia(a, 1), nhan(a, 0), nhan(0, a), chia(0, a)][rand(0, 5)];
  }
  function nhanTron(dv, bang, tran) {                                                                       // 20 × 4, 300 × 2, 12 000 × 4: phép tính trong bảng rồi thêm các chữ số 0
    return function () { var a, b, i = 0; do { a = motTrong(bang); b = rand(2, 9); } while (a * b * dv > tran && ++i < 5000); return nhan(a * dv, b); };
  }
  function chiaTron(dv, tran) {                                                                             // 90 : 3, 800 : 4, 15 000 : 5
    return function () { var b, c, i = 0; do { b = rand(2, 9); c = rand(2, 9); } while (b * c * dv > tran && ++i < 5000); return chia(b * c * dv, b); };
  }
  function phanSo(cungMau) {                                                                                  // cộng, trừ hai phân số cùng mẫu số, kết quả là phân số tối giản
    return function () {
      var m, a, b, k, i = 0, u = function (x, y) { return y ? u(y, x % y) : x; };
      do { m = motTrong([5, 7, 9, 11, 13]); k = rand(0, 1); a = rand(1, m - 2); b = rand(1, m - 1 - a); } while (u(k ? a : a + b, m) > 1 && ++i < 60);
      return k ? pt((a + b) + '/' + m + ' − ' + b + '/' + m, a + '/' + m) : pt(a + '/' + m + ' + ' + b + '/' + m, (a + b) + '/' + m);
    };
  }
  function thapPhan(le) { return function () { var n; do { n = rand(11, 999); } while (n % 10 === 0); return n / Math.pow(10, le ? motTrong(le) : rand(1, 2)); }; }
  var MUOI = [10, 100, 1000];
  var TINH_NHAM = {
    1: {
      gk1: ['Cộng trong phạm vi 10', [30, cong10]],
      ck1: ['Cộng, trừ trong phạm vi 10', [12, cong10], [12, tru10], [6, hai10]],
      gk2: ['Ôn cộng, trừ trong phạm vi 10', [10, cong10], [10, tru10], [10, hai10]],
      ck2: ['Cộng, trừ số tròn chục; cộng, trừ không nhớ trong phạm vi 100', [8, congTron(10, 9)], [8, truTron(10, 9)],
        [7, function () { var c = rand(2, 9), a = rand(1, 7); return cong(c * 10 + a, rand(1, 9 - a)); }],
        [7, function () { var c = rand(2, 9), a = rand(2, 9); return tru(c * 10 + a, rand(1, a)); }]]
    },
    2: {
      gk1: ['Bảng cộng, bảng trừ (qua 10) trong phạm vi 20', [11, bangCong], [11, bangTru], [5, haiDau20], [3, congTron(10, 9)]],
      ck1: ['Bảng cộng, bảng trừ (qua 10); cộng, trừ số tròn chục trong phạm vi 100', [8, bangCong], [8, bangTru], [5, congTron(10, 10)], [5, truTron(10, 10)], [4, haiDau20]],
      gk2: ['Bảng nhân 2, 5; bảng chia 2, 5; ôn bảng cộng, bảng trừ', [9, bangNhan([2, 5])], [9, bangChia([2, 5])], [6, bangCong], [6, bangTru]],
      ck2: ['Bảng nhân, chia 2 và 5; cộng, trừ số tròn trăm trong phạm vi 1 000', [7, bangNhan([2, 5])], [7, bangChia([2, 5])], [6, congTron(100, 10)], [6, truTron(100, 10)], [2, bangCong], [2, bangTru]]
    },
    3: {
      gk1: ['Bảng nhân, bảng chia từ 2 đến 9; nhân, chia với số 0, số 1', [13, bangNhan([2, 3, 4, 5, 6, 7, 8, 9])], [13, bangChia([2, 3, 4, 5, 6, 7, 8, 9])], [4, khongMot]],
      ck1: ['Bảng nhân, bảng chia; nhân, chia số tròn chục, tròn trăm', [9, bangNhan([3, 4, 6, 7, 8, 9])], [9, bangChia([3, 4, 6, 7, 8, 9])],
        [3, nhanTron(10, [2, 3, 4, 5, 6, 7, 8, 9], 1000)], [3, nhanTron(100, [1, 2, 3, 4], 1000)], [3, chiaTron(10, 1000)], [3, chiaTron(100, 900)]],
      gk2: ['Cộng, trừ, nhân, chia số tròn nghìn trong phạm vi 10 000', [9, congTron(1000, 10)], [8, truTron(1000, 10)], [5, nhanTron(1000, [1, 2, 3, 4, 5], 10000)], [4, chiaTron(1000, 9000)], [4, congTron(100, 20)]],
      ck2: ['Cộng, trừ, nhân, chia số tròn nghìn trong phạm vi 100 000', [5, function () { var a = rand(4, 9); return cong(a * 1000, rand(11 - a, 9) * 1000); }],
        [4, congTron(10000, 10)], [5, truTron(10000, 10)], [5, function () { var c = rand(2, 9), a = rand(2, 9); return tru((c * 10 + a) * 1000, rand(1, a) * 1000); }],
        [6, nhanTron(1000, [11, 12, 13, 15, 21, 22, 31, 8, 9], 100000)], [5, chiaTron(1000, 81000)]]
    },
    4: {
      gk1: ['Cộng, trừ, nhân, chia số tròn nghìn, tròn trăm trong phạm vi 100 000', [5, congTron(10000, 10)], [5, truTron(10000, 10)],
        [4, function () { var c = rand(2, 8), a = rand(1, 8); return cong((c * 10 + a) * 1000, rand(1, 9 - a) * 1000); }],
        [4, function () { var c = rand(2, 9), a = rand(2, 9); return tru((c * 10 + a) * 1000, rand(1, a) * 1000); }],
        [6, nhanTron(1000, [4, 6, 7, 8, 9, 11, 12, 15], 100000)], [6, chiaTron(1000, 81000)]],
      ck1: ['Cộng, trừ số tròn chục nghìn, trăm nghìn, triệu; nhân, chia số tròn nghìn', [5, function () { var a = rand(4, 9); return cong(a * 10000, rand(11 - a, 9) * 10000); }],
        [5, function () { var h = rand(4, 9), b = rand(11 - h, 9); return tru((h + b) * 10000, b * 10000); }], [5, function () { var a = rand(3, 9); return cong(a * 100000, rand(2, 9) * 100000); }],
        [4, truTron(1000000, 9)], [3, function () { var a = rand(4, 9), b = rand(11 - a, 9), c = rand(2, 9); return pt(soDep(a * 10000) + ' + ' + soDep(b * 10000) + ' − ' + soDep(c * 10000), (a + b - c) * 10000); }],
        [4, nhanTron(10000, [3, 4, 6, 7, 8, 9], 1000000)], [4, chiaTron(10000, 1000000)]],
      gk2: ['Nhân, chia với 10, 100, 1 000; nhân, chia số tròn chục, tròn trăm', [7, function () { return nhan(rand(12, 98), motTrong(MUOI)); }],
        [7, function () { var m = motTrong(MUOI); return chia(rand(12, 98) * m, m); }], [8, function () { return nhan(rand(2, 9) * 10, rand(2, 9) * motTrong([10, 100])); }],
        [8, function () { var b = rand(2, 9), c = rand(2, 9), m = motTrong([10, 100]); return chia(b * c * m * motTrong([1, 10]), b * m); }]],
      ck2: ['Nhân, chia với 10, 100, 1 000; nhân, chia số tròn chục; cộng, trừ phân số cùng mẫu số', [6, function () { return nhan(rand(12, 98), motTrong(MUOI)); }],
        [6, function () { var m = motTrong(MUOI); return chia(rand(12, 98) * m, m); }], [6, function () { return nhan(rand(2, 9) * 10, rand(2, 9) * motTrong([10, 100])); }],
        [6, function () { var b = rand(2, 9), c = rand(2, 9), m = motTrong([10, 100]); return chia(b * c * m * motTrong([1, 10]), b * m); }], [6, phanSo()]]
    },
    5: {
      gk1: ['Ôn nhân, chia số tự nhiên với 10, 100, 1 000 và số tròn chục; cộng, trừ phân số cùng mẫu số', [6, function () { return nhan(rand(12, 98), motTrong(MUOI)); }],
        [6, function () { var m = motTrong(MUOI); return chia(rand(12, 98) * m, m); }], [6, function () { return nhan(rand(2, 9) * 10, rand(2, 9) * motTrong([10, 100])); }],
        [6, function () { var b = rand(2, 9), c = rand(2, 9), m = motTrong([10, 100]); return chia(b * c * m * motTrong([1, 10]), b * m); }], [6, phanSo()]],
      ck1: ['Nhân, chia số thập phân với 10, 100, 1 000 và 0,1; 0,01; 0,001', [8, function () { return nhan(thapPhan([1, 2, 3])(), motTrong(MUOI)); }],
        [8, function () { return chia(thapPhan([1, 1, 0])(), motTrong([10, 100])); }], [5, function () { return nhan(thapPhan([0, 1])(), motTrong([0.1, 0.01])); }],
        [5, function () { return chia(thapPhan([1, 2])(), motTrong([0.1, 0.01, 0.001])); }],
        [4, function () { var a = rand(2, 49), b = rand(2, 49); return rand(0, 1) ? cong(a / 10, b / 10) : tru((a + b) / 10, b / 10); }]],
      gk2: ['Tìm 1%, 10%, 25%, 50% của một số; tính với tỉ số phần trăm; thể tích hình hộp chữ nhật, hình lập phương', [10, function () {
          var p = motTrong([1, 5, 10, 20, 25, 50]), n = rand(2, 12) * ({ 1: 100, 5: 20, 10: 10, 20: 10, 25: 4, 50: 2 })[p]; return pt(p + '% của ' + soDep(n), p * n / 100); }],
        [4, function () { var a = rand(8, 60), b = rand(5, 35); return rand(0, 1) ? pt(a + '% + ' + b + '%', (a + b) + '%') : pt((a + b) + '% − ' + b + '%', a + '%'); }],
        [4, function () { var a = rand(3, 12), b = rand(2, 8); return rand(0, 1) ? pt(a + '% × ' + b, (a * b) + '%') : pt((a * b) + '% : ' + b, a + '%'); }],
        [6, function () { var a = rand(2, 10), b = rand(2, 6), c = motTrong([2, 3, 4, 5, 10]); return pt(a + ' × ' + b + ' × ' + c, a * b * c); }],
        [3, function () { var a = motTrong([2, 3, 4, 5, 10, 20]); return pt(a + ' × ' + a + ' × ' + a, a * a * a); }], [3, function () { return nhan(thapPhan([1, 2])(), motTrong([10, 100])); }]],
      ck2: ['Nhân, chia nhẩm số thập phân; tìm 10%, 25%, 50% của một số; cộng, trừ phân số cùng mẫu số', [7, function () { return nhan(thapPhan([1, 2, 3])(), motTrong(MUOI)); }],
        [6, function () { return chia(thapPhan([1, 1, 0])(), motTrong([10, 100])); }], [4, function () { return nhan(thapPhan([0, 1])(), motTrong([0.1, 0.01])); }],
        [4, function () { return chia(thapPhan([1, 2])(), motTrong([0.1, 0.01])); }],
        [5, function () { var p = motTrong([10, 20, 25, 50]), n = rand(2, 12) * ({ 10: 10, 20: 10, 25: 4, 50: 2 })[p]; return pt(p + '% của ' + soDep(n), p * n / 100); }], [4, phanSo()]]
    }
  };
  function genMath30(grade, ky) {          // 30 phép tính của một lớp, một kỳ; các dạng xếp xen kẽ, dạng nhiều câu rải đều
    var g = Math.max(1, Math.min(5, Number(grade) || 1)), dang = (TINH_NHAM[g][ky] || TINH_NHAM[g].ck2).slice(1), seen = {}, nhom = dang.map(function (d) {
      var ds = [], thu = 0;
      while (ds.length < d[0] && thu < 400) {
        var x = d[1](); thu++;
        if (!seen[x.expr]) { seen[x.expr] = 1; ds.push(x); }
      }
      return ds;
    });
    var ra = [];
    nhom.forEach(function (ds) { ds.forEach(function (x, i) { ra.push([(i + 0.5) / ds.length, x]); }); });
    return ra.sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
  }

  function getMulTables(mode) {
    var tables = [];
    var showMul = mode !== 'div';
    var showDiv = mode !== 'mul';
    if (showMul) {
      for (var n = 2; n <= 9; n++) {
        var rows = [];
        for (var k = 1; k <= 10; k++) rows.push(n + ' × ' + k + ' = ' + (n * k));
        tables.push({ title: 'Bảng nhân ' + n, rows: rows });
      }
    }
    if (showDiv) {
      for (var d = 2; d <= 9; d++) {
        var dRows = [];
        for (var q = 1; q <= 10; q++) dRows.push((d * q) + ' : ' + d + ' = ' + q);
        tables.push({ title: 'Bảng chia ' + d, rows: dRows });
      }
    }
    return tables;
  }

  var PhieuCore = {
    genMath30: genMath30,
    TINH_NHAM: TINH_NHAM,
    getMulTables: getMulTables
  };

  root.PhieuCore = PhieuCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = PhieuCore;

  /* ---------- UI trình duyệt (20/12/2026): kho phiếu có bộ lọc, thẻ phiếu, xem trước A4 trong hộp thoại ----------
     Đường dẫn cũ vẫn mở thẳng phiếu: ?loai=toan-nham|tieng-viet|cuu-chuong|tieng-anh&lop=…&tap=…&bai=…
     Mới: ?loai=on-tap&lop=3&mon=toan&ky=ck1&muc=co-ban (phiếu ôn tập theo kỳ, câu lấy từ ngân hàng Đề cương ôn tập; Tiếng Anh dựng từ kho dạng bài),
          ?loai=ta-unit&lop=3&unit=6&muc=co-ban (phiếu Tiếng Anh theo Unit), ?loai=tieng-anh&lop=3&ky=gk1&kieu=vi2en (từ vựng; link cũ hk=hk1|hk2 vẫn mở được),
          ?loai=cuu-chuong&bang=mul; bộ lọc: ?lop=&mon=&ky=&muc=&q= */
  if (typeof document === 'undefined') return;

  var mount = document.getElementById('pbtApp');
  if (!mount) return;

  var MON = {
    toan: { ten: 'Toán', mau: '#2563eb', nhat: '#eaf2ff' },
    'tieng-viet': { ten: 'Tiếng Việt', mau: '#e11d48', nhat: '#fff0f3' },
    'tieng-anh': { ten: 'Tiếng Anh', mau: '#7c3aed', nhat: '#f4efff' }
  };
  var KY = { gk1: 'Giữa HK1', ck1: 'Cuối HK1', gk2: 'Giữa HK2', ck2: 'Cuối HK2', hk1: 'Học kỳ 1', hk2: 'Học kỳ 2', 'ca-nam': 'Cả năm' };
  var KY_DAI = { gk1: 'Giữa học kỳ 1', ck1: 'Cuối học kỳ 1', gk2: 'Giữa học kỳ 2', ck2: 'Cuối học kỳ 2', hk1: 'Học kỳ 1', hk2: 'Học kỳ 2', 'ca-nam': 'Cả năm' };
  var MUC = { 'co-ban': 'Cơ bản', 'nang-cao': 'Nâng cao' };
  var MOI_LAN = 24;
  var LA_IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* ---------- tiện ích ---------- */
  function boDau(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  }
  function bam(s) {          // băm chuỗi → số 32 bit (hạt giống ổn định)
    var h = 2166136261;
    s = String(s);
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rngTu(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function tron(ds, r) {
    ds = ds.slice();
    for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = ds[i]; ds[i] = ds[j]; ds[j] = t; }
    return ds;
  }
  function kyHienTai() {      // tháng 9–10: giữa kỳ 1 · 11–1: cuối kỳ 1 · 2–3: giữa kỳ 2 · 4–5: cuối kỳ 2 · hè: chuẩn bị năm mới
    var t = new Date().getMonth() + 1;
    return (t >= 11 || t === 1) ? 'ck1' : (t === 2 || t === 3) ? 'gk2' : (t === 4 || t === 5) ? 'ck2' : 'gk1';
  }
  function taiJson(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }
  var BO_NHO = {};
  function taiMot(url) { if (!BO_NHO[url]) BO_NHO[url] = taiJson(url).catch(function (e) { delete BO_NHO[url]; throw e; }); return BO_NHO[url]; }
  function sachTv(lop, tap) { return taiMot('/tieng-viet/lop-' + lop + '-tap-' + tap + '.json'); }
  function nganHang(mon, lop) { return taiMot('/de-cuong/data/bank/' + mon + '-lop-' + lop + '.json'); }

  /* ---------- khung tờ A4 (26/12/2026): đầu trang, chân trang cùng mẫu với tờ Đề kiểm tra (`.dt-to …` trong de-thi.css) ----------
     Sửa kiểu ở một bên thì sửa cả bên kia. Khi in: chân trang và số trang do hộp lề của @page vẽ (cuối phieu-bai-tap.css), dòng .pbt-sheet-foot chỉ hiện ở bản xem trước. */
  var SVG_LOGO = '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="11" fill="#12b886"/><rect x="5.5" y="5.5" width="37" height="37" rx="8" fill="#1a3f9e"/>'
    + '<path d="M24 16c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4z" fill="#fff"/><path d="M24 16v17" stroke="#1a3f9e" stroke-width="1.6"/></svg>';
  /* p = {ten, phu, loi, ma, phut, diem}: tên phiếu; dòng "Môn … · Lớp …"; dòng phạm vi hoặc lời dặn; mã phiếu; số phút làm bài; diem = false: phiếu không chấm điểm */
  function a4Header(p) {
    return '<div class="pbt-to-dau"><div class="pbt-to-logo">' + SVG_LOGO + '<span>gochoctap.vn<small>GÓC HỌC TẬP · PHIẾU BÀI TẬP</small></span></div>'
      + '<div class="pbt-to-ma">Mã phiếu: <b>' + esc(p.ma) + '</b><br>' + (p.phut ? 'Thời gian làm bài: ' + p.phut + ' phút' : 'Khổ in A4 chuẩn') + '</div></div>'
      + '<h2 class="pbt-to-ten">' + esc(p.ten) + '</h2>'
      + '<p class="pbt-to-phu">' + esc(p.phu) + '</p>'
      + (p.loi ? '<p class="pbt-to-phu loi">' + esc(p.loi) + '</p>' : '')
      + '<div class="pbt-to-tt"><span>Trường: <i></i></span><span>Lớp: <i></i></span><span>Họ và tên: <i></i></span><span>Ngày: <i></i></span>'
      + (p.diem === false ? '' : '<div class="pbt-to-diem"><div>Điểm</div><div class="nx">Lời nhận xét của giáo viên / phụ huynh</div></div>') + '</div>';
  }
  function a4Footer(ma, phai) {
    return '<div class="pbt-sheet-foot"><span>gochoctap.vn · Phiếu bài tập · Mã phiếu ' + esc(ma) + '</span><span>' + esc(phai) + '</span></div>';
  }
  /* Vừa trang: tờ phiếu chỉ tràn sang trang mới một đoạn ngắn thì siết khoảng cách giữa các câu (lớp .pbt-gon) nếu nhờ vậy bớt được trang đó;
     tờ nhiều trang mà trang cuối gần đầy (trống dưới 30 mm) cũng siết, vì câu không bị cắt đôi nên cuối mỗi trang có thể còn chỗ trống, dồn lại thành thêm một trang.
     Đo trong khung ẩn .pbt-do rộng đúng phần chữ của trang in; hai số dưới đây khớp @page trong phieu-bai-tap.css: 210 − 2 × 12 và 297 − 11 − 14 (mm). */
  var TRANG_RONG = 186, TRANG_CAO = 272;
  function vuaTrang(html) {
    var k = document.createElement('div'), gon = false;
    k.className = 'pbt-xem-giay pbt-do'; k.setAttribute('aria-hidden', 'true'); k.innerHTML = html;
    document.body.appendChild(k);
    var to = k.querySelector('.pbt-sheet'), mm = k.getBoundingClientRect().width / TRANG_RONG;
    if (to && mm) {
      var cao = to.getBoundingClientRect().height / mm, soTrang = Math.ceil(cao / TRANG_CAO - 0.001);
      if (soTrang > 1) {
        to.classList.add('pbt-gon');
        gon = soTrang * TRANG_CAO - cao < 30 || Math.ceil(to.getBoundingClientRect().height / mm / TRANG_CAO - 0.001) < soTrang;
      }
    }
    document.body.removeChild(k);
    return gon ? html.replace('class="pbt-sheet', 'class="pbt-gon pbt-sheet') : html;
  }
  function dauDapAn(phu) {
    return '<h2 class="pbt-da-ten">Đáp án &amp; hướng dẫn chấm</h2><p class="pbt-da-phu">' + esc(phu) + '</p>';
  }

  /* ---------- 1. Tính nhẩm 5 phút ---------- */
  function buildMathSheet(lop, ky, items, withAns) {
    var cards = items.map(function (it, idx) {
      return '<div class="pbt-math-item"><span><b>' + (idx + 1) + '.</b> ' + esc(it.expr) + '</span><span class="pbt-blank-box"></span></div>';
    }).join('');
    var ma = 'P' + lop + '-T-' + ky.toUpperCase() + '-NHAM', ten = 'Phiếu tính nhẩm Toán 5 phút – Lớp ' + lop + ' ' + KY_DAI[ky].toLowerCase();
    var main = '<article class="pbt-sheet">'
      + a4Header({ ten: ten, phu: 'Môn Toán · Lớp ' + lop + ' · ' + items.length + ' phép tính · Thang điểm 10', loi: 'Phạm vi: ' + TINH_NHAM[lop][ky][0], ma: ma, phut: 5 })
      + '<div class="pbt-block"><h3>Tính nhẩm <small>Viết kết quả vào chỗ chấm.</small></h3></div>'
      + '<div class="pbt-math-grid">' + cards + '</div>'
      + a4Footer(ma, 'Toán lớp ' + lop)
      + '</article>';
    if (!withAns) return main;
    var ans = items.map(function (it, idx) {
      return '<div><b>Câu ' + (idx + 1) + ':</b> ' + esc(it.expr) + ' <b>' + esc(it.ans) + '</b></div>';
    }).join('');
    return main + '<article class="pbt-sheet pbt-ans-sheet">'
      + dauDapAn(ten + ' · Mã phiếu ' + ma)
      + '<div class="pbt-ans-grid">' + ans + '</div>'
      + a4Footer(ma, 'Đáp án · Toán lớp ' + lop)
      + '</article>';
  }

  /* ---------- 2. Bảng cửu chương ---------- */
  function buildMulSheet(mode) {
    var tables = getMulTables(mode);
    var modeTitle = mode === 'mul' ? 'Bảng Nhân 2 – 9' : (mode === 'div' ? 'Bảng Chia 2 – 9' : 'Bảng Cửu Chương Nhân – Chia (2 – 9)');
    var ma = 'P23-T-' + (mode === 'mul' ? 'NHAN' : mode === 'div' ? 'CHIA' : 'NHAN-CHIA');
    var colsStyle = mode === 'both' ? '' : ' style="grid-template-columns:repeat(4,minmax(0,1fr))"';
    var cards = tables.map(function (tb) {
      return '<div class="pbt-mul-card"><h4>' + esc(tb.title) + '</h4>'
        + tb.rows.map(function (r) { return '<div class="pbt-mul-row"><span>' + esc(r.split('=')[0]) + '</span><b>= ' + esc(r.split('=')[1]) + '</b></div>'; }).join('')
        + '</div>';
    }).join('');
    return '<article class="pbt-sheet">'
      + a4Header({ ten: modeTitle, phu: 'Môn Toán · Lớp 2 – 3 · Ghi nhớ bảng nhân chia giúp bé tính nhẩm nhanh và làm toán chính xác', ma: ma, diem: false })
      + '<div class="pbt-mul-grid"' + colsStyle + '>' + cards + '</div>'
      + a4Footer(ma, 'Toán lớp 2 – 3')
      + '</article>';
  }

  /* ---------- 3. Tiếng Anh (27/12/2026): phiếu theo Unit, ôn tập theo kỳ, từ vựng – nội dung do phieu-tieng-anh.js dựng ---------- */
  var BAN_TA = '1', TEP_NHO = {};          // sửa kho dạng bài hoặc phieu-tieng-anh.js thì tăng BAN_TA
  function taiTep(url) {
    if (!TEP_NHO[url]) TEP_NHO[url] = new Promise(function (xong, hong) {
      var t = document.createElement('script'); t.src = url; t.async = false;
      t.onload = xong; t.onerror = function () { delete TEP_NHO[url]; t.remove(); hong(new Error(url)); };
      document.head.appendChild(t);
    });
    return TEP_NHO[url];
  }
  function taiTA(lop) {
    return taiTep('/tieng-anh-dang-chung.js?v=' + BAN_TA).then(function () {
      return Promise.all([taiTep('/tieng-anh-dang-lop-' + lop + '.js?v=' + BAN_TA), taiTep('/phieu-tieng-anh.js?v=' + BAN_TA)]);
    }).then(function () { root.PhieuTA.datViet((DM && DM.ta && DM.ta.viet) || {}); return root.PhieuTA; });
  }
  function maTA(it, o) {
    var m = it.muc === 'co-ban' ? 'CB' : 'NC';
    return it.loai === 'tieng-anh' ? 'P' + it.lop[0] + '-TA-' + it.ky.toUpperCase() + '-' + (it.tham.kieu === 'vi2en' ? 'VA' : 'AV')
      : 'P' + it.lop[0] + '-TA-' + (it.unit ? 'U' + it.unit : it.ky.toUpperCase()) + '-' + m + '-' + (o.seed >>> 0).toString(36).toUpperCase();
  }
  function buildTaSheet(P, it, o) {
    var lop = it.lop[0], ma = maTA(it, o), tu = it.loai === 'tieng-anh', x, ten, phu, loi = '';
    if (tu) {
      x = P.veTu(lop, it.ky, it.tham.kieu);
      ten = 'Phiếu từ vựng Tiếng Anh Lớp ' + lop + ' – ' + it.pham; phu = 'Môn Tiếng Anh · Lớp ' + lop + ' · ' + KY_DAI[it.ky] + ' · ' + x.soTu + ' từ · Sách Global Success';
    } else {
      x = P.ve({ kieu: it.unit ? 'unit' : 'on-tap', lop: lop, unit: it.unit, ky: it.ky, muc: it.muc, hat: o.seed });
      ten = it.unit ? 'Phiếu bài tập Tiếng Anh Lớp ' + lop + ' – Unit ' + it.unit + ': ' + it.tenUnit : 'Phiếu ôn tập ' + KY_DAI[it.ky].toLowerCase() + ' – Tiếng Anh lớp ' + lop;
      phu = 'Môn Tiếng Anh · Lớp ' + lop + ' · Mức độ: ' + MUC[it.muc] + ' · ' + x.soBai + ' bài, ' + x.soCau + ' câu · Sách Global Success'; loi = it.unit ? '' : 'Phạm vi: ' + it.chuDe;
    }
    var html = '<article class="pbt-sheet pbt-ta' + (lop <= 2 ? ' nho' : '') + '">' + a4Header({ ten: ten, phu: phu, loi: loi, ma: ma }) + x.than + a4Footer(ma, 'Tiếng Anh lớp ' + lop) + '</article>';
    if (!o.da) return html;
    return html + '<article class="pbt-sheet pbt-ans-sheet pbt-ta">' + dauDapAn(ten + ' · Mã phiếu ' + ma) + x.dapAn + a4Footer(ma, 'Đáp án · Tiếng Anh lớp ' + lop) + '</article>';
  }

  /* ---------- 4. Phiếu Tiếng Việt theo bài SGK ---------- */
  function flattenTvLessons(book) {
    var arr = [];
    if (!book || !Array.isArray(book.themes)) return arr;
    for (var i = 0; i < book.themes.length; i++) {
      var ls = book.themes[i].lessons || [];
      for (var j = 0; j < ls.length; j++) arr.push(ls[j]);
    }
    return arr;
  }
  /* Lớp 1 tập 2, tuần 24, Bài 4 → P1-TV2-T24-B4; bài không đánh số: Ôn tập OT, Đánh giá DG, Mở đầu MD. Bốn phần ghép lại không trùng trong cả 406 bài. */
  function maBaiTv(cur, lop, tap) {
    var so = /Bài\s*(\d+)/.exec(cur.displayNo || ''), duoi = /-(?:on|dgck)(\d+)$/.exec(cur.id || '');
    return 'P' + lop + '-TV' + tap + '-T' + cur.week + '-' + (so ? 'B' + so[1] : (/Đánh giá/.test(cur.displayNo) ? 'DG' : /Mở đầu/.test(cur.displayNo) ? 'MD' : 'OT') + (duoi ? duoi[1] : ''));
  }
  function buildTvSheet(cur, lop, tap, withAns) {
    if (!cur) return '<article class="pbt-sheet"><p>Chưa có danh sách bài học.</p></article>';
    var ma = maBaiTv(cur, lop, tap);
    if (!cur.ready) {
      return '<article class="pbt-sheet">'
        + a4Header({ ten: 'Phiếu bài tập Tiếng Việt Lớp ' + lop + ' – ' + cur.displayNo + ': ' + cur.title, phu: 'Môn Tiếng Việt · Lớp ' + lop + ' · Tập ' + tap + ' · Tuần ' + cur.week, ma: ma })
        + '<div class="pbt-block"><h3>Khung luyện viết tự do theo bài (Tuần ' + esc(cur.week) + ')</h3>'
        + '<div class="pbt-line"></div><div class="pbt-line"></div><div class="pbt-line"></div><div class="pbt-line"></div><div class="pbt-line"></div></div>'
        + a4Footer(ma, 'Tiếng Việt lớp ' + lop)
        + '</article>';
    }
    var r = cur.reading || {}, soCau = (cur.comprehension || []).length + (cur.practice || []).length;
    var ten = 'Phiếu bài tập Tiếng Việt Lớp ' + lop + ' – ' + cur.displayNo + ': ' + cur.title;
    var body = '<article class="pbt-sheet">'
      + a4Header({ ten: ten, phu: 'Môn Tiếng Việt · Lớp ' + lop + ' · Tập ' + tap + ' · Tuần ' + cur.week + (soCau ? ' · ' + soCau + ' câu' : '') + ' · Sách Kết nối tri thức với cuộc sống (tr. ' + cur.pageStart + '–' + cur.pageEnd + ')', ma: ma });
    body += '<div class="pbt-block"><h3>I. Bài đọc / Âm – Vần ghi nhớ</h3><div class="pbt-box-text">';
    if (r.recognitionSentence) body += '<div><b>Câu nhận biết:</b> ' + esc(r.recognitionSentence) + '</div>';
    if (Array.isArray(r.paragraphs)) {
      body += r.paragraphs.map(function (p) {
        var s = String(p || '');
        if (s.indexOf(' / ') >= 0) {
          return '<div style="margin:4px 0 8px;padding-left:10px;border-left:2px solid #cbd5e1">' + s.split(/\s*\/\s*/).map(esc).join('<br>') + '</div>';
        }
        return '<div>' + esc(s) + '</div>';
      }).join('');
    }
    body += '</div></div>';
    // Xáo thứ tự phương án trên phiếu in (câu Đúng/Sai giữ nguyên) để đáp án không dồn về một chữ cái;
    // hạt giống theo mã câu nên bản xem trước, bản in và trang đáp án luôn cùng một thứ tự.
    var PRINT_ORDER = {};
    function tvPrintOrder(q) {
      var n = (q.options || []).length, base = [];
      for (var i = 0; i < n; i++) base.push(i);
      if (q.type === 'tf' || n < 3) return base;
      if (!PRINT_ORDER[q.id]) PRINT_ORDER[q.id] = tron(base, rngTu(bam(q.id)));
      return PRINT_ORDER[q.id];
    }
    var comp = cur.comprehension || [], prac = cur.practice || [], ansItems = [];
    function cauTv(q, nhan) {
      var h = '<div class="pbt-q-row"><b>' + nhan + ':</b> ' + esc(q.question);
      if (q.type === 'fill') h += '<div class="pbt-line"></div>';
      else h += '<div class="pbt-q-opts">' + tvPrintOrder(q).map(function (j, k) { return '<span>' + String.fromCharCode(65 + k) + '. ' + esc(q.options[j]) + '</span>'; }).join('') + '</div>';
      return h + '</div>';
    }
    if (comp.length) {
      body += '<div class="pbt-block"><h3>II. Đọc hiểu (Khoanh tròn hoặc viết câu trả lời)</h3>';
      comp.forEach(function (q, idx) { ansItems.push({ label: 'Đọc hiểu ' + (idx + 1), q: q }); body += cauTv(q, 'Câu ' + (idx + 1)); });
      body += '</div>';
    }
    if (prac.length) {
      body += '<div class="pbt-block"><h3>III. Chính tả &amp; Luyện tập</h3>';
      prac.forEach(function (q, idx) { ansItems.push({ label: 'Chính tả ' + (idx + 1), q: q }); body += cauTv(q, 'Bài ' + (idx + 1)); });
      body += '</div>';
    }
    body += '<div class="pbt-block"><h3>IV. Luyện viết tay</h3>'
      + '<div class="pbt-line"></div><div class="pbt-line"></div><div class="pbt-line"></div></div>'
      + a4Footer(ma, 'Tiếng Việt lớp ' + lop)
      + '</article>';
    if (!withAns || !ansItems.length) return body;
    var ansHtml = ansItems.map(function (item) {
      var q = item.q;
      var txt = q.type === 'fill'
        ? (Array.isArray(q.answer) ? q.answer[0] : q.answer)
        : (String.fromCharCode(65 + tvPrintOrder(q).indexOf(Number(q.answer))) + '. ' + ((q.options || [])[Number(q.answer)] || ''));
      return '<div style="margin-bottom:8px"><b>' + esc(item.label) + ':</b> ' + esc(txt)
        + (q.explanation ? '<br><small style="color:#475569">' + esc(q.explanation) + '</small>' : '') + '</div>';
    }).join('');
    return body + '<article class="pbt-sheet pbt-ans-sheet">'
      + dauDapAn(ten + ' · Mã phiếu ' + ma)
      + '<div>' + ansHtml + '</div>'
      + a4Footer(ma, 'Đáp án · Tiếng Việt lớp ' + lop)
      + '</article>';
  }

  /* ---------- 5. Phiếu ôn tập theo kỳ (ngân hàng câu của Đề cương ôn tập) ----------
     Luật chọn câu khớp tools/phieu-bai-tap/dung_danh_muc.py (chon_duoc): danh mục chỉ ghi phiếu đủ câu. */
  function chonOnTap(nh, it, seed) {
    var r = rngTu(seed);
    var cau = (nh.cau || []).filter(function (c) { return c.period === it.ky; });
    var khongTl = cau.filter(function (c) { return c.type !== 'essay'; });
    var tl = cau.filter(function (c) { return c.type === 'essay'; });
    if (it.mon === 'toan') {      // chỉ lấy câu bám SGK: bộ đề soạn bằng mã (id "dt-…") và kho dạng bài của trang học (id "sg…", 27/12/2026); kỳ nào dưới 60 câu thì lấy cả ngân hàng
      var chuan = khongTl.filter(function (c) { return /^(dt-|sg\d)/.test(c.id); });
      if (chuan.length >= 60) khongTl = chuan;
    }
    function lv(ds, f) { return tron(ds.filter(f), r); }
    function theoMuc(ds) { return ds.slice().sort(function (a, b) { return a.level - b.level; }); }
    /* Câu hỏi của bài đọc: can = số câu mức 1, 2, 3; thiếu mức nào thì lấy bù ở câu còn lại; giữ thứ tự câu theo mạch bài đọc */
    function cauDoc(ds, can) {
      var tong = can[0] + can[1] + can[2], chon = [];
      if (ds.length <= tong) return ds;
      can.forEach(function (n, i) { chon = chon.concat(lv(ds, function (c) { return c.level === i + 1; }).slice(0, n)); });
      chon = chon.concat(tron(ds.filter(function (c) { return chon.indexOf(c) < 0; }), r).slice(0, tong - chon.length));
      return ds.filter(function (c) { return chon.indexOf(c) >= 0; });
    }
    var phan = [];
    if (it.mon === 'toan') {
      /* 27/12/2026: không để hai câu cùng dạng trong một phiếu. `bai` là số bài SGK của câu; đề bài so sau khi bỏ số liệu (chữ), câu của kho dạng bài
         có đề ngắn dùng chung ("Số thích hợp thay vào dấu ? là:") thì phân biệt thêm theo tên dạng (khuôn).
         Lượt 1 lấy câu của bài chưa có mặt, đề bài chưa gặp; lượt 2 cho gặp lại đề bài ngắn ở dạng khác; lượt 3 cho lặp bài nhưng khác khuôn;
         lượt 4 cho lặp đề bài nếu khác kiểu (trắc nghiệm, điền); lượt 5 (ngân hàng ít câu) lấy cho đủ. */
      var daBai = {}, daKhuon = {}, daChu = {}, daLay = {};
      var chuCau = function (c) { return c.question.replace(/[\d\u00a0]+(,\d+)?/g, '#').replace(/\s+/g, ' ').replace(/ …$/, ''); };
      var khuon = function (c, k) { return /^sg\d/.test(c.id) && k.length < 46 ? k + c.id.replace(/^sg\d-b\d+-|-\d+$/g, '') : k; };
      var lay = function (kho, n) {
        var ra = [];
        for (var luot = 1; luot <= 5; luot++) kho.forEach(function (c) {
          if (ra.length >= n || daLay[c.id]) return;
          var t = chuCau(c), k = khuon(c, t);
          if ((luot < 2 && daChu[t]) || (luot < 3 && c.bai && daBai[c.bai]) || (luot < 4 && daKhuon[k]) || (luot < 5 && daKhuon[c.type + k])) return;
          daLay[c.id] = daChu[t] = daKhuon[k] = daKhuon[c.type + k] = 1; if (c.bai) daBai[c.bai] = 1;
          ra.push(c);
        });
        return ra;
      };
      /* trộn xen kẽ ba câu trắc nghiệm, hai câu điền để phiếu nào cũng có đủ hai phần */
      var xen = function (ds) {
        var tn = ds.filter(function (c) { return c.type === 'mcq'; }), dien = ds.filter(function (c) { return c.type !== 'mcq'; }), ra = [];
        for (var i = 0; tn.length || dien.length; i++) { var x = (i % 5 === 1 || i % 5 === 3 ? dien : tn).shift(); if (x) ra.push(x); }
        return ra;
      };
      /* Phần Giải toán của phiếu Nâng cao: bài toán có lời văn của bộ đề soạn bằng mã (lớp 2–5; SGK lớp 1 chưa trình bày bài giải).
         Điều kiện phải khớp bai_toan() trong tools/phieu-bai-tap/dung_danh_muc.py */
      var loiVan = it.lop[0] < 2 ? [] : khongTl.filter(function (c) { return /^dt-/.test(c.id) && c.type === 'fill' && c.unit && c.level >= 2 && /(^|\s)Hỏi\s/.test(c.question); });
      var giai = [], ds;
      if (it.muc === 'nang-cao' && loiVan.length >= 4) { giai = lay(lv(loiVan, function (c) { return c.level >= 3; }), 2); if (giai.length < 2) giai = giai.concat(lay(tron(loiVan, r), 2 - giai.length)); }
      if (it.muc === 'co-ban') {
        var l1 = xen(lv(khongTl, function (c) { return c.level <= 1; })), l2 = xen(lv(khongTl, function (c) { return c.level === 2; }));
        ds = lay(l1, 7); ds = ds.concat(lay(l2, 12 - ds.length)); ds = ds.concat(lay(l1, 12 - ds.length));
      } else {
        var kho = xen(lv(khongTl, function (c) { return c.level >= 3; })), vua = xen(lv(khongTl, function (c) { return c.level === 2; }));
        ds = lay(kho, 5); ds = ds.concat(lay(vua, 8 - ds.length)); ds = ds.concat(lay(kho, 8 - ds.length));
      }
      var tn = theoMuc(ds.filter(function (c) { return c.type === 'mcq'; }));
      var dien = theoMuc(ds.filter(function (c) { return c.type !== 'mcq'; }));
      if (tn.length) phan.push({ ten: 'Trắc nghiệm', huong: 'Khoanh vào chữ cái đặt trước câu trả lời đúng.', cau: tn });
      if (dien.length) phan.push({ ten: 'Điền kết quả', huong: 'Viết số, phép tính hoặc kết quả thích hợp vào chỗ chấm.', cau: dien });
      if (it.muc === 'nang-cao' && !giai.length && tl.length) giai = tron(tl, r).slice(0, 2);          // kỳ chưa có bộ đề soạn bằng mã: bài tự luận soạn tay
      if (giai.length) phan.push({ ten: 'Giải toán', huong: 'Trình bày bài giải vào chỗ trống.', cau: giai, giai: true });
    } else if (it.mon === 'tieng-viet') {
      /* 27/12/2026: kỳ đã có bộ đề Tiếng Việt soạn theo SGK (bài đọc, câu hỏi, đề viết id "dt-…") thì phiếu chỉ lấy trong bộ đề đó.
         Điều kiện và số câu phải khớp chon_duoc() trong tools/phieu-bai-tap/dung_danh_muc.py */
      var la = function (x) { return /^dt-/.test(x.id); };
      var docs = (nh.doc || []).filter(function (d) { return d.period === it.ky && d.questions && d.questions.length; });
      var coBo = docs.filter(la).length >= 4 && khongTl.filter(la).length >= 20;
      if (coBo) { docs = docs.filter(la); khongTl = khongTl.filter(la); tl = tl.filter(la); }
      var d = docs.length ? docs[Math.floor(r() * docs.length)] : null;
      if (d) phan.push({ ten: 'Đọc hiểu', huong: 'Đọc bài sau rồi trả lời câu hỏi.', doc: d, cau: coBo ? cauDoc(d.questions, it.muc === 'co-ban' ? [3, 2, 1] : [1, 3, 2]) : d.questions });
      /* Câu luyện tập: lượt 1 mỗi chủ đề (bai) một câu, lượt 2 cho lặp chủ đề nhưng khác đề bài, lượt 3 lấy cho đủ;
         chủ đề và đề bài đã có ở phần Đọc hiểu cũng tính là đã có */
      var daChuDe = {}, daDe = {}, daCo = {};
      var chuDe = function (c) { return c.bai ? String(c.bai).replace(/^chính tả .*/, 'chính tả') : ''; };
      var deBai = function (c) { return c.question.split('\n')[0].replace(/“[^”]*”/g, '“”'); };
      if (d && coBo) phan[0].cau.forEach(function (c) { daDe[deBai(c)] = 1; if (chuDe(c)) daChuDe[chuDe(c)] = 1; });
      var layTv = function (kho, n) {
        var ra = [];
        for (var luot = 1; luot <= 3; luot++) kho.forEach(function (c) {
          var cd = chuDe(c), de = deBai(c);
          if (ra.length >= n || daCo[c.id] || (luot < 3 && daDe[de]) || (luot < 2 && cd && daChuDe[cd])) return;
          daCo[c.id] = daDe[de] = 1; if (cd) daChuDe[cd] = 1;
          ra.push(c);
        });
        return ra;
      };
      var tenLt = it.lop[0] === 1 ? (it.ky === 'gk1' || it.ky === 'ck1' ? 'Âm, vần, tiếng' : 'Từ ngữ, câu – Chính tả') : 'Luyện từ và câu' + (it.lop[0] <= 3 || !coBo ? ' – Chính tả' : '');
      if (it.muc === 'co-ban') {
        var b1 = lv(khongTl, function (c) { return c.level <= 1; }), b2 = lv(khongTl, function (c) { return c.level === 2; });
        var bt = coBo ? layTv(b1, 3) : lv(khongTl, function (c) { return c.level <= 2; }).slice(0, 5);
        if (coBo) { bt = bt.concat(layTv(b2, 5 - bt.length)); bt = bt.concat(layTv(b1, 5 - bt.length)); }
        phan.push({ ten: tenLt, huong: 'Làm các bài tập sau.', cau: theoMuc(bt) });
        var ct = coBo ? (nh.chinhTa || []).filter(function (c) { return c.period === it.ky; }) : [];
        if (ct.length) phan.push({ ten: 'Chính tả', huong: '', cau: [], chinhTa: ct[Math.floor(r() * ct.length)] });
      } else {
        var k3 = lv(khongTl, function (c) { return c.level >= 3; }), k2 = lv(khongTl, function (c) { return c.level === 2; });
        var nc = coBo ? layTv(k3, 3) : k3.concat(k2).slice(0, 4);
        if (coBo) { nc = nc.concat(layTv(k2, 4 - nc.length)); nc = nc.concat(layTv(k3, 4 - nc.length)); }
        phan.push({ ten: tenLt, huong: 'Làm các bài tập sau.', cau: theoMuc(nc) });
        if (tl.length) phan.push({ ten: 'Viết', huong: '', cau: tron(tl, r).slice(0, 1), viet: true });
      }
    }
    return phan;
  }
  function maPhieu(it, seed) {
    if (it.mon === 'tieng-anh') return maTA(it, { seed: seed });
    var mon = { toan: 'T', 'tieng-viet': 'TV', 'tieng-anh': 'TA' }[it.mon];
    return 'P' + it.lop[0] + '-' + mon + '-' + it.ky.toUpperCase() + '-' + (it.muc === 'co-ban' ? 'CB' : 'NC') + '-' + (seed >>> 0).toString(36).toUpperCase();
  }
  /* câu điền: dấu … là chỗ trống; phép tính ngắn đi liền chỗ trống và đơn vị, không ngắt dòng giữa chừng. Dấu … khép câu trích (“yêu thương…”)
     hay phần liệt kê (“(a), (b)… trong hình”) vẫn là chữ. Hàm này có ở cả de-cuong-ui.js và phieu-bai-tap.js, sửa thì sửa cả hai */
  function oTrong(x, lop) {
    return x.replace(/\d[^;<>…]{0,28}? = …(?: (?:[kdcm]?m|kg|g|m?l|ha|giờ|phút|giây|đồng|tạ|tấn|yến)[²³]?(?![\wà-ỹ²³]))?/g, '<span class="td-lien">$&</span>')
      .replace(/([,)]…|[a-zà-ỹ]…(?=”))|…/gi, function (_, giu) { return giu || '<span class="' + lop + '"></span>'; });
  }
  /* Toán: phân số a/b in thành phân số viết đứng như sách; hỗn số có khoảng trắng hẹp U+2009 giữa phần nguyên và phân số (27/12/2026).
     Sửa ở đây thì sửa cả psDung trong de-cuong-ui.js */
  function psDung(h) {
    return h.indexOf('/') < 0 ? h : h.replace(/(^|[^\d\/.,])((?:\d{1,3}\u2009)?)(\([^()<>]{3,40}\)|\d{1,3}(?:\u00a0\d{3})+|\d{1,5}|\?)\/(\([^()<>]{3,40}\)|\d{1,3}(?:\u00a0\d{3})+|\d{1,5}|\?)(?![\d\/])([.,;:!?)]*(?=\s|$))?/g, function (_, truoc, nguyen, tu, mau, sau) {
        var bo = function (x) { return x.replace(/^\((.*)\)$/, '$1'); };          // (4 × 6)/(7 × 6): gạch ngang thay cho dấu ngoặc
        var ps = '<span class="td-ps"><i>' + bo(tu) + '</i><i>' + bo(mau) + '</i></span>';
        return truoc + (nguyen || sau ? '<span class="td-lien">' + nguyen + ps + (sau || '') + '</span>' : ps);          // phần nguyên của hỗn số, dấu câu đi liền phân số, không bị ngắt dòng
      });
  }
  function buildOnTapSheet(nh, it, seed, withAns) {
    var phan = chonOnTap(nh, it, seed), so = 0, dapAn = [], la = ['I', 'II', 'III', 'IV'];
    var chu = it.mon === 'toan' ? function (x) { return psDung(esc(x)); } : esc;
    function thuTu(c) {
      var n = (c.options || []).length, base = [];
      for (var i = 0; i < n; i++) base.push(i);
      return (c.giu || n < 3) ? base : tron(base, rngTu(bam(c.id) ^ seed));
    }
    function cot(ops) {
      var dai = Math.max.apply(null, ops.map(function (o) { return String(o).length; }));
      return dai <= 14 ? 4 : dai <= 34 ? 2 : 1;
    }
    function veCau(c, giai, viet) {
      so++;
      /* đề bài có xuống dòng và có hình (câu nhiều ô của đề Tiếng Việt lớp 1): hình đứng sau câu lệnh, trước các chỗ điền */
      var noi = chu(c.question).split('\n'), h = '<div class="pbt-cau"><p><b>Câu ' + so + '.</b> ', sau = c.hinh && noi.length > 1 ? noi.splice(1) : [];
      var coTrong = c.type === 'fill' && oTrong(c.question, '') !== c.question, trong = function (x) { return coTrong ? oTrong(x, 'pbt-trong') : x; };
      h += trong(noi.join('<br>')) + '</p>';
      if (c.hinh) h += '<div class="dc-hinh">' + c.hinh + '</div>';     // hình minh họa sinh từ trang học Toán (SVG, phép tính), hình của câu kho đề
      if (sau.length) h += '<p>' + trong(sau.join('<br>')) + '</p>';
      if (giai && c.type !== 'essay') {          // bài toán có lời văn lấy từ bộ đề: chừa dòng cho bài giải, đáp án ghi đủ lời giải và đáp số
        h += '<p class="pbt-bai-giai">Bài giải</p>' + new Array((String(c.solution).match(/ = /g) || []).length > 2 ? 7 : 6).join('<div class="pbt-line"></div>');
        dapAn.push([so, String(c.solution).replace(/\s*$/, '') + ' Đáp số: ' + (Array.isArray(c.answer) ? c.answer[0] : c.answer) + ' ' + c.unit + '.', '']);
      } else if (c.type === 'mcq') {
        var tt = thuTu(c);
        h += '<div class="pbt-pa" style="--cot:' + cot(c.options) + '">' + tt.map(function (j, k) { return '<span><b>' + String.fromCharCode(65 + k) + '.</b> ' + chu(c.options[j]) + '</span>'; }).join('') + '</div>';
        dapAn.push([so, String.fromCharCode(65 + tt.indexOf(Number(c.answer))) + '. ' + c.options[Number(c.answer)], c.solution]);
      } else if (c.type === 'fill') {
        if (!coTrong) h += '<div class="pbt-line"></div>';
        dapAn.push([so, Array.isArray(c.answer) ? c.answer.join(' / ') : String(c.answer), c.solution]);
      } else {
        var n = c.lines || (viet ? 10 : 5);
        h += (giai ? '<p class="pbt-bai-giai">Bài giải</p>' : '') + dongViet(n, viet);
        dapAn.push([so, Array.isArray(c.answer) ? c.answer.join(' ') : String(c.answer || c.solution || ''), '']);
      }
      return h + '</div>';
    }
    /* Dòng để viết: bài viết, chính tả của lớp 1 dùng dòng kẻ ô li */
    function dongViet(n, viet) { return new Array(n + 1).join(viet && it.lop[0] === 1 ? '<div class="pbt-oli"><i></i><i></i><i></i><i></i></div>' : '<div class="pbt-line"></div>'); }
    /* Chính tả (Tiếng Việt lớp 1–3): nhìn – viết thì in đoạn văn trên phiếu, nghe – viết thì đoạn văn nằm ở trang đáp án cho người lớn đọc */
    function veChinhTa(ct) {
      so++;
      var nhin = ct.kieu === 'nhin-viet';
      dapAn.push([so, nhin ? 'Viết đúng, đủ các chữ trong đoạn văn; chữ đầu câu viết hoa, cuối câu có dấu chấm.' : 'Đoạn văn đọc cho em viết (trích bài “' + ct.ten + '”): ' + ct.doan.replace(/\n/g, ' '), '']);
      return '<div class="pbt-cau"><p><b>Câu ' + so + '.</b> ' + (nhin ? 'Nhìn – viết: Em nhìn và viết lại cho đúng, cho đẹp.' : 'Nghe – viết: Thầy cô hoặc bố mẹ đọc cho em viết (đoạn văn ở trang đáp án).') + '</p>'
        + (nhin ? '<p class="pbt-ct-mau">' + esc(ct.doan).replace(/\n/g, '<br>') + '</p>' : '')
        + dongViet(ct.lines, true) + '</div>';
    }
    var tieuDe = 'Phiếu ôn tập ' + KY_DAI[it.ky].toLowerCase() + ' – ' + MON[it.mon].ten + ' lớp ' + it.lop[0];
    var ma = maPhieu(it, seed), monLop = MON[it.mon].ten + ' lớp ' + it.lop[0], tongCau = phan.reduce(function (n, p) { return n + p.cau.length + (p.chinhTa ? 1 : 0); }, 0);
    var html = '<article class="pbt-sheet pbt-on-tap">'
      + a4Header({ ten: tieuDe, phu: 'Môn ' + MON[it.mon].ten + ' · Lớp ' + it.lop[0] + ' · Mức độ: ' + MUC[it.muc] + ' · ' + tongCau + ' câu · Thang điểm 10', loi: it.chuDe ? 'Phạm vi: ' + it.chuDe : '', ma: ma });
    phan.forEach(function (p, i) {
      html += '<section class="pbt-block"><h3>' + la[i] + '. ' + esc(p.ten) + (p.huong ? ' <small>' + esc(p.huong) + '</small>' : '') + '</h3>';
      if (p.doc) {
        var d = p.doc, tho = d.paragraphs.length > 3 && d.paragraphs.every(function (x) { return x.length < 60; });
        html += '<div class="pbt-box-text pbt-doc' + (tho ? ' tho' : '') + (it.lop[0] === 1 ? ' lop-1' : '') + '"><p class="pbt-doc-ten">' + esc(d.title) + '</p>'
          + d.paragraphs.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join('')
          + (d.source && !/Góc Học Tập/.test(d.source) ? '<p class="pbt-doc-nguon">(' + esc(d.source) + ')</p>' : '') + '</div>';
      }
      if (p.chinhTa) html += veChinhTa(p.chinhTa);
      html += p.cau.map(function (c) { return veCau(c, p.giai, p.viet); }).join('') + '</section>';
    });
    html += a4Footer(ma, monLop) + '</article>';
    if (!withAns) return html;
    return html + '<article class="pbt-sheet pbt-ans-sheet">'
      + dauDapAn(tieuDe + ' · Mã phiếu ' + ma + ' · Thang điểm 10')
      + '<div class="pbt-dap-an">' + dapAn.map(function (x) {
        return '<div><b>Câu ' + x[0] + ':</b> ' + chu(x[1]) + (x[2] && x[2] !== x[1] ? '<br><small>' + chu(x[2]) + '</small>' : '') + '</div>';
      }).join('') + '</div>'
      + a4Footer(ma, 'Đáp án · ' + monLop)
      + '</article>';
  }

  /* ---------- kho phiếu ---------- */
  var KHO = [], THEO_MA = {}, DM = null, TV_BAI = {};
  function themPhieu(p) {
    p.tim = boDau([p.ten, p.phu, p.them || '', MON[p.mon].ten, 'lop ' + p.lop.join(' lop '), KY_DAI[p.ky], MUC[p.muc]].join(' '));
    KHO.push(p); THEO_MA[p.k] = p;
  }
  function dungKho(dm) {
    KHO = []; THEO_MA = {}; TV_BAI = {};
    var lop, hien = kyHienTai(), vongKy = ['gk1', 'ck1', 'gk2', 'ck2'], thuMon = { toan: 0, 'tieng-viet': 1, 'tieng-anh': 2 };
    vongKy = vongKy.slice(vongKy.indexOf(hien)).concat(vongKy.slice(0, vongKy.indexOf(hien)));
    var onTap = ((dm && dm.on_tap) || []).slice().sort(function (a, b) {
      return (vongKy.indexOf(a[2]) - vongKy.indexOf(b[2])) || (a[0] - b[0]) || (thuMon[a[1]] - thuMon[b[1]]) || (a[3] < b[3] ? -1 : a[3] > b[3] ? 1 : 0);
    });
    function themOnTap(x) {
      var n = x[4], tv = x[1] === 'tieng-viet', ta = x[1] === 'tieng-anh';
      themPhieu({ k: 'on-' + x[1] + '-' + x[0] + '-' + x[2] + '-' + x[3], loai: 'on-tap', lop: [x[0]], mon: x[1], ky: x[2], muc: x[3], the: 'on',
        ten: 'Ôn tập ' + KY_DAI[x[2]].toLowerCase() + ' – ' + MON[x[1]].ten + ' ' + x[0] + ' (' + MUC[x[3]] + ')', phu: x[5] || 'Câu hỏi bám sát SGK Kết nối tri thức', chuDe: x[5], them: ta ? x[7] : '',
        so: tv ? (x[3] === 'co-ban' ? 'Bài đọc + 5 câu' + (n === 6 ? ' + chính tả' : '') : 'Bài đọc + 4 câu + bài viết') : ta ? x[6] + ' bài · ' + n + ' câu' : n + ' câu', da: true,
        tham: { loai: 'on-tap', lop: x[0], mon: x[1], ky: x[2], muc: x[3] } });
    }
    onTap.filter(function (x) { return x[2] === hien; }).forEach(themOnTap);
    function themNham(ky) {
      for (lop = 1; lop <= 5; lop++) {
        themPhieu({ k: 'nham-' + lop + '-' + ky, loai: 'toan-nham', lop: [lop], mon: 'toan', ky: ky, muc: 'co-ban', the: 'nham',
          ten: 'Tính nhẩm 5 phút – Toán ' + lop + ' (' + KY[ky] + ')', phu: TINH_NHAM[lop][ky][0], so: '30 phép tính', da: true, tham: { loai: 'toan-nham', lop: lop, ky: ky } });
      }
    }
    themNham(hien);
    [['both', 'Bảng cửu chương nhân & chia 2–9', 'Trọn bộ 16 bảng nhân, chia gọn trên 1 trang A4'],
     ['mul', 'Bảng nhân 2–9', 'Tám bảng nhân 2–9, in to rõ để dán góc học tập'],
     ['div', 'Bảng chia 2–9', 'Tám bảng chia 2–9, in to rõ để dán góc học tập']].forEach(function (b) {
      themPhieu({ k: 'bang-' + b[0], loai: 'cuu-chuong', lop: [2, 3], mon: 'toan', ky: 'ca-nam', muc: 'co-ban', the: 'bang',
        ten: b[1], phu: b[2], so: '1 trang', da: false, tham: { loai: 'cuu-chuong', bang: b[0] } });
    });
    onTap.filter(function (x) { return x[2] !== hien; }).forEach(themOnTap);
    vongKy.slice(1).forEach(themNham);
    /* Tiếng Anh: phiếu theo Unit rồi phiếu từ vựng theo kỳ (danh mục: tools/tieng-anh/danh_muc_phieu.js) */
    var ta = (dm && dm.ta) || {};
    (ta.unit || []).forEach(function (u) {
      [['co-ban', u[6]], ['nang-cao', u[7]]].forEach(function (m) {
        if (!m[1]) return;
        themPhieu({ k: 'tau-' + u[0] + '-' + u[1] + '-' + m[0], loai: 'ta-unit', lop: [u[0]], mon: 'tieng-anh', ky: u[4], muc: m[0], the: 'tau', unit: u[1], tenUnit: u[2],
          ten: 'Unit ' + u[1] + ': ' + u[2] + (m[0] === 'nang-cao' ? ' (Nâng cao)' : ''), phu: u[3].charAt(0).toUpperCase() + u[3].slice(1) + ' · Tiếng Anh ' + u[0] + ' Global Success', them: u[5],
          so: m[1][0] + ' bài · ' + m[1][1] + ' câu', da: true, tham: { loai: 'ta-unit', lop: u[0], unit: u[1], muc: m[0] } });
      });
    });
    (ta.tu || []).forEach(function (t) {
      [['en2vi', 'co-ban', 'Nhìn tranh và từ tiếng Anh, ghi nghĩa rồi chép lại từ'], ['vi2en', 'nang-cao', 'Nhìn tranh và nghĩa tiếng Việt, tự viết từ tiếng Anh']].forEach(function (kieu) {
        themPhieu({ k: 'tu-' + t[0] + '-' + t[1] + '-' + kieu[0], loai: 'tieng-anh', lop: [t[0]], mon: 'tieng-anh', ky: t[1], muc: kieu[1], the: 'tu', pham: t[2],
          ten: 'Từ vựng Tiếng Anh ' + t[0] + ' – ' + t[2] + (kieu[0] === 'vi2en' ? ' (Việt → Anh)' : ''), phu: kieu[2] + ' · Global Success', them: t[4],
          so: t[3] + ' từ', da: true, tham: { loai: 'tieng-anh', lop: t[0], ky: t[1], kieu: kieu[0] } });
      });
    });
    var cd = (dm && dm.chu_diem) || [];
    ((dm && dm.tv) || []).forEach(function (b) {
      var tuan = b[3], ky = tuan <= 9 ? 'gk1' : tuan <= 18 ? 'ck1' : tuan <= 27 ? 'gk2' : 'ck2';
      var p = { k: 'tv-' + b[0], loai: 'tieng-viet', lop: [b[1]], mon: 'tieng-viet', ky: ky, muc: 'co-ban', the: 'tv', tap: b[2], bai: b[0],
        ten: b[4] + ': ' + b[5], phu: 'Tuần ' + tuan + ' · ' + ((cd[b[6]] || [])[0] || 'Tiếng Việt lớp ' + b[1]), them: b[8] + ' tieng viet lop ' + b[1] + ' tap ' + b[2],
        so: b[7] ? b[7] + ' câu' : 'Luyện viết', da: b[7] > 0, tham: { loai: 'tieng-viet', lop: b[1], tap: b[2], bai: b[0] } };
      themPhieu(p);
      TV_BAI[b[0]] = p;
    });
  }

  /* ---------- trạng thái bộ lọc + đường dẫn ---------- */
  var qs = new URLSearchParams(location.search || '');
  var F = { lop: 0, mon: '', ky: '', muc: '', q: '', qn: '' };
  function docBoLoc(p) {
    var l = Number(p.get('lop'));
    F.lop = l >= 1 && l <= 5 ? l : 0;
    F.mon = MON[p.get('mon')] ? p.get('mon') : '';
    F.ky = KY[p.get('ky')] && p.get('ky') !== 'hk1' && p.get('ky') !== 'hk2' ? p.get('ky') : '';
    F.muc = MUC[p.get('muc')] ? p.get('muc') : '';
    F.q = (p.get('q') || '').slice(0, 80); F.qn = boDau(F.q).trim();
  }
  function urlBoLoc() {
    var p = new URLSearchParams();
    if (F.lop) p.set('lop', F.lop);
    if (F.mon) p.set('mon', F.mon);
    if (F.ky) p.set('ky', F.ky);
    if (F.muc) p.set('muc', F.muc);
    if (F.q) p.set('q', F.q);
    var s = p.toString();
    return location.pathname + (s ? '?' + s : '');
  }
  function urlPhieu(it, o) {
    var p = new URLSearchParams(), t = it.tham;
    Object.keys(t).forEach(function (k) { p.set(k, t[k]); });
    if (o && (it.loai === 'on-tap' || it.loai === 'ta-unit') && o.seed !== it.hatMacDinh) p.set('seed', (o.seed >>> 0).toString(36));
    if (o && it.loai === 'cuu-chuong') p.set('bang', o.bang);
    if (o && it.loai === 'tieng-anh') p.set('kieu', o.kieu);
    return location.pathname + '?' + p.toString();
  }
  function timTuUrl(p) {
    var loai = p.get('loai');
    if (!loai) return null;
    var lop = Math.max(1, Math.min(5, Number(p.get('lop')) || 1));
    if (loai === 'toan-nham') return THEO_MA['nham-' + lop + '-' + (/^[gc]k[12]$/.test(p.get('ky') || '') ? p.get('ky') : kyHienTai())];
    if (loai === 'cuu-chuong') return THEO_MA['bang-' + (['mul', 'div'].indexOf(p.get('bang')) >= 0 ? p.get('bang') : 'both')];
    if (loai === 'tieng-anh') {          // link cũ của trang lớp học (không ghi kỳ, học kỳ, kiểu): mở phiếu Unit 1
      if (!p.get('ky') && !p.get('hk') && !p.get('kieu')) return THEO_MA['tau-' + lop + '-1-co-ban'];
      return THEO_MA['tu-' + lop + '-' + (/^[gc]k[12]$/.test(p.get('ky') || '') ? p.get('ky') : p.get('hk') === 'hk2' ? 'gk2' : 'gk1') + '-' + (p.get('kieu') === 'vi2en' ? 'vi2en' : 'en2vi')];
    }
    if (loai === 'ta-unit') return THEO_MA['tau-' + lop + '-' + Number(p.get('unit')) + '-' + p.get('muc')] || THEO_MA['tau-' + lop + '-' + Number(p.get('unit')) + '-co-ban'] || THEO_MA['tau-' + lop + '-1-co-ban'];
    if (loai === 'on-tap') return THEO_MA['on-' + p.get('mon') + '-' + lop + '-' + p.get('ky') + '-' + p.get('muc')] || null;
    if (loai === 'tieng-viet') {
      var tap = Number(p.get('tap')) === 2 ? 2 : 1, bai = p.get('bai');
      if (bai && TV_BAI[bai]) return TV_BAI[bai];
      for (var i = 0; i < KHO.length; i++) if (KHO[i].loai === 'tieng-viet' && KHO[i].lop[0] === lop && KHO[i].tap === tap) return KHO[i];
    }
    return null;
  }
  function hopLoc(it) {
    if (F.lop && it.lop.indexOf(F.lop) < 0) return false;
    if (F.mon && it.mon !== F.mon) return false;
    if (F.ky) {
      if (F.ky === 'ca-nam') { if (it.ky !== 'ca-nam') return false; }
      else if (it.ky !== F.ky && !(it.ky === 'hk1' && (F.ky === 'gk1' || F.ky === 'ck1')) && !(it.ky === 'hk2' && (F.ky === 'gk2' || F.ky === 'ck2'))) return false;
    }
    if (F.muc && it.muc !== F.muc) return false;
    if (F.qn) {
      var tu = F.qn.split(/\s+/);
      for (var i = 0; i < tu.length; i++) if (tu[i] && it.tim.indexOf(tu[i]) < 0) return false;
    }
    return true;
  }

  /* ---------- giao diện kho ---------- */
  var IC = {
    tim: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/></svg>',
    in: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    mat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    moi: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    tab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    trong: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="8" width="36" height="48" rx="5" fill="#fff" stroke="#b9d4f7" stroke-width="3"/><path d="M22 20h20M22 28h20M22 36h12" stroke="#cfe0fb" stroke-width="3" stroke-linecap="round"/><circle cx="44" cy="44" r="9" fill="#fff" stroke="#1668e3" stroke-width="3.5"/><path d="m51 51 6 6" stroke="#1668e3" stroke-width="3.5" stroke-linecap="round"/></svg>'
  };
  function nhanLop(it) { return it.lop.length > 1 ? 'Lớp ' + it.lop[0] + '–' + it.lop[it.lop.length - 1] : 'Lớp ' + it.lop[0]; }
  function anhGiay(it) {
    var nhan = { toan: 'TOÁN', 'tieng-viet': 'TIẾNG VIỆT', 'tieng-anh': 'TIẾNG ANH' }[it.mon] + ' ' + (it.lop.length > 1 ? '2–3' : it.lop[0]);
    var n = { nham: 15, bang: 8, tu: 7, tv: 5, on: 6, tau: 9 }[it.the];
    return '<span class="pbt-giay g-' + it.the + '" aria-hidden="true"><em>' + nhan + '</em><s></s><s></s>'
      + (it.the === 'tv' ? '<b></b>' : '') + '<span class="g-than">' + new Array(n + 1).join('<i></i>') + '</span></span>';
  }
  function theHtml(it) {
    var m = MON[it.mon];
    return '<article class="pbt-the" style="--m:' + m.mau + ';--mn:' + m.nhat + '">'
      + '<button type="button" class="pbt-the-anh" data-xem="' + it.k + '" tabindex="-1" aria-hidden="true">' + anhGiay(it) + '</button>'
      + '<div class="pbt-the-noi">'
      + '<p class="pbt-the-mon"><i></i>' + m.ten + ' · ' + nhanLop(it) + '</p>'
      + '<h3 class="pbt-the-ten">' + esc(it.ten) + '</h3>'
      + '<p class="pbt-the-phu">' + esc(it.phu) + '</p>'
      + '<p class="pbt-the-nhan"><span class="ky">' + KY[it.ky] + '</span><span class="muc-' + it.muc + '">' + MUC[it.muc] + '</span><span>' + esc(it.so) + '</span>'
      + (it.da ? '<span class="da">Có đáp án</span>' : '') + '</p>'
      + '<div class="pbt-the-nut"><button type="button" class="pbt-nut vien" data-xem="' + it.k + '">' + IC.mat + '<span>Xem trước</span></button>'
      + '<button type="button" class="pbt-nut chinh" data-in="' + it.k + '" aria-label="In hoặc tải PDF: ' + esc(it.ten) + '">' + IC.in + '<span>In / PDF</span></button></div>'
      + '</div></article>';
  }
  function chip(nhom, gt, nhan, mau) {
    var chon = String(F[nhom] || '') === String(gt);
    return '<button type="button" class="pbt-chip' + (chon ? ' chon' : '') + '" data-loc="' + nhom + '" data-gt="' + gt + '" aria-pressed="' + chon + '"'
      + (mau ? ' style="--c:' + mau + '"' : '') + '>' + (mau ? '<i></i>' : '') + nhan + '</button>';
  }
  function luaChon(nhom, ds) {
    return ds.map(function (x) { return '<option value="' + x[0] + '"' + (F[nhom] === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('');
  }
  function dungKhung() {
    mount.innerHTML = '<div class="pbt-loc no-print" id="pbtLoc">'
      + '<div class="pbt-loc-hang h1" role="search" aria-label="Tìm và lọc phiếu bài tập">'
      + '<label class="pbt-tim"><span class="pbt-an">Tìm phiếu</span>' + IC.tim
      + '<input type="search" id="pbtTim" placeholder="Tìm: phân số, Bài 12, Unit 5…" autocomplete="off" enterkeyhint="search" value="' + esc(F.q) + '">'
      + '<button type="button" class="pbt-tim-xoa" id="pbtTimXoa" aria-label="Xóa từ khóa"' + (F.q ? '' : ' hidden') + '>×</button></label>'
      + '<div class="pbt-nhom" role="group" aria-label="Lớp" id="pbtLop"></div>'
      + '</div><div class="pbt-loc-hang h2">'
      + '<div class="pbt-nhom pbt-mon-chip" role="group" aria-label="Môn học" id="pbtMon"></div>'
      + '<label class="pbt-chon pbt-mon-chon"><span>Môn</span><select id="pbtMonChon">' + luaChon('mon', [['', 'Mọi môn'], ['toan', 'Toán'], ['tieng-viet', 'Tiếng Việt'], ['tieng-anh', 'Tiếng Anh']]) + '</select></label>'
      + '<label class="pbt-chon"><span>Thời điểm</span><select id="pbtKy">' + luaChon('ky', [['', 'Mọi kỳ'], ['gk1', 'Giữa HK1'], ['ck1', 'Cuối HK1'], ['gk2', 'Giữa HK2'], ['ck2', 'Cuối HK2'], ['ca-nam', 'Cả năm']]) + '</select></label>'
      + '<label class="pbt-chon"><span>Mức độ</span><select id="pbtMuc">' + luaChon('muc', [['', 'Mọi mức độ'], ['co-ban', 'Cơ bản'], ['nang-cao', 'Nâng cao']]) + '</select></label>'
      + '</div></div>'
      + '<div class="pbt-kq-dau no-print"><p class="pbt-dem" id="pbtDem" aria-live="polite">Đang tải kho phiếu…</p><div class="pbt-dang-loc" id="pbtDangLoc"></div></div>'
      + '<div class="pbt-luoi no-print" id="pbtLuoi"></div>'
      + '<div class="pbt-them no-print"><button type="button" class="pbt-nut vien lon" id="pbtThem" hidden>Xem thêm phiếu</button></div>';
  }
  var daHien = MOI_LAN, ketQua = [];
  function veChip() {
    document.getElementById('pbtLop').innerHTML = '<span class="pbt-nhom-ten">Lớp</span>' + chip('lop', 0, 'Tất cả') + [1, 2, 3, 4, 5].map(function (l) { return chip('lop', l, String(l)); }).join('');
    document.getElementById('pbtMon').innerHTML = '<span class="pbt-nhom-ten">Môn</span>' + chip('mon', '', 'Tất cả') + Object.keys(MON).map(function (m) { return chip('mon', m, MON[m].ten, MON[m].mau); }).join('');
    document.getElementById('pbtMonChon').value = F.mon;
    document.getElementById('pbtKy').value = F.ky;
    document.getElementById('pbtMuc').value = F.muc;
  }
  function veKetQua(giuSo) {
    ketQua = KHO.filter(hopLoc);
    if (!giuSo) daHien = MOI_LAN;
    var luoi = document.getElementById('pbtLuoi'), dem = document.getElementById('pbtDem'), them = document.getElementById('pbtThem');
    if (!ketQua.length) {
      luoi.innerHTML = '<div class="pbt-rong">' + IC.trong + '<h3>Chưa có phiếu khớp bộ lọc</h3>'
        + '<p>Thử bỏ bớt điều kiện hoặc đổi từ khóa. Cần đề ôn trọn kỳ có tóm tắt kiến thức? Dùng <a href="/de-cuong-on-tap">Đề cương ôn tập</a>.</p>'
        + '<button type="button" class="pbt-nut chinh" data-xoa-loc>Xóa bộ lọc</button></div>';
      them.hidden = true;
    } else {
      luoi.innerHTML = ketQua.slice(0, daHien).map(theHtml).join('');
      them.hidden = ketQua.length <= daHien;
      them.textContent = 'Xem thêm phiếu (còn ' + (ketQua.length - daHien) + ')';
    }
    dem.innerHTML = ketQua.length ? '<b>' + ketQua.length.toLocaleString('vi-VN') + '</b> phiếu' + (ketQua.length > daHien ? ' · đang hiện ' + Math.min(daHien, ketQua.length) : '') : 'Không có phiếu phù hợp';
    var dl = [];
    if (F.lop) dl.push(['lop', 'Lớp ' + F.lop]);
    if (F.mon) dl.push(['mon', MON[F.mon].ten]);
    if (F.ky) dl.push(['ky', KY[F.ky]]);
    if (F.muc) dl.push(['muc', MUC[F.muc]]);
    if (F.q) dl.push(['q', '“' + F.q + '”']);
    document.getElementById('pbtDangLoc').innerHTML = dl.length ? dl.map(function (x) {
      return '<button type="button" class="pbt-bo" data-bo="' + x[0] + '" aria-label="Bỏ lọc ' + esc(x[1]) + '">' + esc(x[1]) + ' <span aria-hidden="true">×</span></button>';
    }).join('') + '<button type="button" class="pbt-xoa-loc" data-xoa-loc>Xóa bộ lọc</button>' : '';
  }
  function doiLoc(giuSo) {
    veChip(); veKetQua(giuSo);
    if (!XEM.it) try { history.replaceState(history.state, '', urlBoLoc()); } catch (e) { }
  }
  function capNhatSoLieu() {
    function dat(id, n) { var el = document.getElementById(id); if (el) el.textContent = n.toLocaleString('vi-VN'); }
    dat('pbtSoPhieu', KHO.length);
    dat('pbtSoDapAn', KHO.filter(function (x) { return x.da; }).length);
    dat('pbtSoBaiTv', KHO.filter(function (x) { return x.loai === 'tieng-viet'; }).length);
  }

  /* ---------- xem trước (hộp thoại) ---------- */
  var XEM = { it: null, o: null, zoom: 0, day: false, cuon: 0, truoc: null };
  var hop = document.createElement('div');
  hop.className = 'pbt-xem'; hop.id = 'pbtXem'; hop.hidden = true;
  hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-modal', 'true'); hop.setAttribute('aria-labelledby', 'pbtXemTen');
  hop.innerHTML = '<div class="pbt-xem-nen" data-dong></div><div class="pbt-xem-hop">'
    + '<div class="pbt-xem-dau"><div class="pbt-xem-tde"><p class="pbt-xem-mon" id="pbtXemMon"></p><h2 id="pbtXemTen" tabindex="-1"></h2></div>'
    + '<button type="button" class="pbt-xem-dong" data-dong aria-label="Đóng xem trước (Esc)">×</button></div>'
    + '<div class="pbt-xem-cu"><div class="pbt-xem-tuy" id="pbtXemTuy"></div>'
    + '<div class="pbt-xem-zoom" role="group" aria-label="Thu phóng"><button type="button" data-zoom="-1" aria-label="Thu nhỏ">−</button><output id="pbtZoomSo">100%</output>'
    + '<button type="button" data-zoom="1" aria-label="Phóng to">+</button><button type="button" data-zoom="0" class="vua">Vừa khổ</button></div></div>'
    + '<div class="pbt-xem-than" id="pbtXemThan"><div class="pbt-xem-giay" id="pbtXemGiay"></div></div>'
    + '<div class="pbt-xem-chan"><button type="button" class="pbt-nut vien" data-chep>' + IC.link + '<span>Sao chép link</span></button>'
    + '<button type="button" class="pbt-nut vien" data-tab>' + IC.tab + '<span>Mở tab mới</span></button>'
    + '<button type="button" class="pbt-nut chinh lon" data-in-xem>' + IC.in + '<span>In / Lưu PDF A4</span></button></div>'
    + '</div>';
  document.body.appendChild(hop);
  var IN = document.createElement('div');
  IN.className = 'pbt-in'; IN.id = 'pbtIn';
  document.body.appendChild(IN);
  var tieuDeGoc = document.title;

  function macDinh(it) {
    var o = { da: true, seed: bam(it.k), bang: 'both', kieu: 'en2vi', ds: null };
    if (it.loai === 'cuu-chuong') o.bang = it.tham.bang;
    if (it.loai === 'tieng-anh') o.kieu = it.tham.kieu;
    if (it.loai === 'toan-nham') o.ds = genMath30(it.lop[0], it.ky);
    it.hatMacDinh = o.seed;
    return o;
  }
  function dungPhieu(it, o) {       // → Promise<html>
    if (it.loai === 'toan-nham') return Promise.resolve(buildMathSheet(it.lop[0], it.ky, o.ds || (o.ds = genMath30(it.lop[0], it.ky)), o.da));
    if (it.loai === 'cuu-chuong') return Promise.resolve(buildMulSheet(o.bang));
    if (it.mon === 'tieng-anh') return taiTA(it.lop[0]).then(function (P) { return vuaTrang(buildTaSheet(P, it, o)); });
    if (it.loai === 'tieng-viet') {
      return sachTv(it.lop[0], it.tap).then(function (bk) {
        var ds = flattenTvLessons(bk), cur = null;
        for (var i = 0; i < ds.length; i++) if (ds[i].id === it.bai) { cur = ds[i]; break; }
        return vuaTrang(buildTvSheet(cur, it.lop[0], it.tap, o.da));
      });
    }
    return nganHang(it.mon, it.lop[0]).then(function (nh) { return vuaTrang(buildOnTapSheet(nh, it, o.seed, o.da)); });
  }
  function tieuDeIn(it) { return it.ten + ' – ' + nhanLop(it) + ' – gochoctap.vn'; }
  function veTuyChon() {
    var it = XEM.it, o = XEM.o, h = '';
    function oChon(id, nhan, chon) { return '<label class="pbt-hop"><input type="checkbox" id="' + id + '"' + (chon ? ' checked' : '') + '> ' + nhan + '</label>'; }
    if (it.loai === 'cuu-chuong') {
      h += '<label class="pbt-chon nho"><span>Nội dung</span><select id="pbtXemBang">'
        + [['both', 'Nhân & chia 2–9'], ['mul', 'Chỉ bảng nhân'], ['div', 'Chỉ bảng chia']].map(function (x) { return '<option value="' + x[0] + '"' + (o.bang === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('')
        + '</select></label>';
    } else {
      h += oChon('pbtXemDa', 'Kèm trang đáp án', o.da);
    }
    if (it.loai === 'tieng-anh') {
      h += '<label class="pbt-chon nho"><span>Hình thức</span><select id="pbtXemKieu"><option value="en2vi"' + (o.kieu === 'en2vi' ? ' selected' : '') + '>Anh → Việt &amp; chép từ</option>'
        + '<option value="vi2en"' + (o.kieu === 'vi2en' ? ' selected' : '') + '>Việt → viết từ Anh</option></select></label>';
    }
    if (it.loai === 'toan-nham' || it.loai === 'on-tap' || it.loai === 'ta-unit') {
      h += '<button type="button" class="pbt-nut vien nho" data-doi>' + IC.moi + '<span>' + (it.loai === 'toan-nham' ? 'Tạo 30 câu mới' : 'Đổi bộ câu khác') + '</span></button>';
    }
    if (it.loai === 'on-tap' || it.loai === 'ta-unit') h += '<span class="pbt-ma" id="pbtXemMa">Mã phiếu ' + maPhieu(it, o.seed) + '</span>';
    if (it.loai === 'tieng-viet' || it.loai === 'ta-unit') {
      var ds = KHO.filter(function (x) { return x.loai === it.loai && x.lop[0] === it.lop[0] && x.muc === it.muc; }), i = ds.indexOf(it);
      h += '<span class="pbt-bai-nut">'
        + '<button type="button" class="pbt-nut vien nho" data-sang="' + (i > 0 ? ds[i - 1].k : '') + '"' + (i > 0 ? '' : ' disabled') + ' aria-label="Bài trước">‹ ' + (it.unit ? 'Unit' : 'Bài') + ' trước</button>'
        + '<button type="button" class="pbt-nut vien nho" data-sang="' + (i < ds.length - 1 ? ds[i + 1].k : '') + '"' + (i < ds.length - 1 ? '' : ' disabled') + ' aria-label="Bài sau">' + (it.unit ? 'Unit' : 'Bài') + ' sau ›</button></span>';
    }
    document.getElementById('pbtXemTuy').innerHTML = h;
  }
  function apZoom() {
    var than = document.getElementById('pbtXemThan'), giay = document.getElementById('pbtXemGiay');
    var vua = Math.max(0.3, Math.min(1.25, (than.clientWidth - 24) / 794));
    var z = XEM.zoom || vua;
    giay.style.zoom = z;
    document.getElementById('pbtZoomSo').textContent = Math.round(z * 100) + '%';
  }
  function veXem() {
    var it = XEM.it, giay = document.getElementById('pbtXemGiay');
    document.getElementById('pbtXemMon').textContent = MON[it.mon].ten + ' · ' + nhanLop(it) + ' · ' + KY[it.ky] + ' · ' + MUC[it.muc];
    document.getElementById('pbtXemTen').textContent = it.ten;
    veTuyChon();
    giay.innerHTML = '<div class="pbt-dang-tai">Đang soạn phiếu…</div>';
    var it0 = it, o0 = XEM.o;
    return dungPhieu(it, XEM.o).then(function (html) {
      if (XEM.it !== it0 || XEM.o !== o0) return;
      giay.innerHTML = html; apZoom();
    }).catch(function () {
      if (XEM.it === it0) giay.innerHTML = '<div class="pbt-dang-tai loi">Không tải được dữ liệu phiếu. Kiểm tra kết nối mạng rồi thử lại.</div>';
    });
  }
  function khoaCuon(khoa) {       // khóa cuộn nền an toàn trên iPhone: cố định body tại vị trí đang đứng
    var b = document.body;
    if (khoa) {
      XEM.cuon = window.pageYOffset || document.documentElement.scrollTop || 0;
      b.style.position = 'fixed'; b.style.top = -XEM.cuon + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%';
      b.classList.add('pbt-dang-xem');
    } else {
      b.style.position = ''; b.style.top = ''; b.style.left = ''; b.style.right = ''; b.style.width = '';
      b.classList.remove('pbt-dang-xem');
      window.scrollTo(0, XEM.cuon);
    }
  }
  function moXem(it, o, cachMo) {     // cachMo: 'day' (thêm lịch sử) | 'thay' (thay địa chỉ) | '' (giữ nguyên)
    var dangMo = !!XEM.it;
    XEM.it = it; XEM.o = o || macDinh(it); XEM.zoom = 0;
    if (!dangMo) {
      XEM.truoc = document.activeElement;
      hop.hidden = false; khoaCuon(true);
      document.addEventListener('keydown', phimXem, true);
    }
    try {
      if (cachMo === 'day') { history.pushState({ pbtXem: 1 }, '', urlPhieu(it, XEM.o)); XEM.day = true; }
      else if (cachMo === 'thay') history.replaceState(history.state, '', urlPhieu(it, XEM.o));
    } catch (e) { }
    document.title = it.ten + ' – Phiếu bài tập in A4 – Góc Học Tập';
    veXem();
    setTimeout(function () { document.getElementById('pbtXemTen').focus(); }, 30);
  }
  function dongXem(tuLichSu) {
    if (!XEM.it) return;
    XEM.it = null; XEM.o = null;
    hop.hidden = true; khoaCuon(false);
    document.removeEventListener('keydown', phimXem, true);
    document.getElementById('pbtXemGiay').innerHTML = '';
    document.title = tieuDeGoc;
    if (!tuLichSu) {
      if (XEM.day) { XEM.day = false; try { history.back(); } catch (e) { } }
      else try { history.replaceState(null, '', urlBoLoc()); } catch (e) { }
    } else XEM.day = false;
    if (XEM.truoc && XEM.truoc.focus && document.contains(XEM.truoc)) XEM.truoc.focus();
  }
  function phimXem(e) {
    if (e.key === 'Escape') { e.preventDefault(); dongXem(); return; }
    if (e.key !== 'Tab') return;
    var ds = [].slice.call(hop.querySelectorAll('button:not([disabled]),select,input,[tabindex="-1"]#pbtXemTen')).filter(function (x) { return x.offsetParent !== null; });
    if (!ds.length) return;
    var dau = ds[0], cuoi = ds[ds.length - 1];
    if (e.shiftKey && document.activeElement === dau) { e.preventDefault(); cuoi.focus(); }
    else if (!e.shiftKey && document.activeElement === cuoi) { e.preventDefault(); dau.focus(); }
  }

  /* ---------- in ---------- */
  function inHtml(html, it) {
    IN.innerHTML = html;
    document.body.classList.add('pbt-co-in');
    document.title = tieuDeIn(it);
    choTranh(IN, function () { window.print(); });
  }
  /* Phiếu Tiếng Anh có tranh tải rời (/assets/ta): đợi đủ tranh rồi mới mở hộp in, quá 6 giây thì in luôn */
  function choTranh(o, xong) {
    var ds = [].filter.call(o.querySelectorAll('img'), function (a) { return !a.complete; }), con = ds.length, da = false;
    function het() { if (!da) { da = true; xong(); } }
    if (!con) { het(); return; }
    ds.forEach(function (a) { var f = function () { con--; if (!con) het(); }; a.addEventListener('load', f); a.addEventListener('error', f); });
    setTimeout(het, 6000);
  }
  window.addEventListener('beforeprint', function () {
    if (!IN.innerHTML && XEM.it) {
      IN.innerHTML = document.getElementById('pbtXemGiay').innerHTML;
      document.body.classList.add('pbt-co-in');
    }
  });
  window.addEventListener('afterprint', function () {
    document.body.classList.remove('pbt-co-in');
    IN.innerHTML = '';
    document.title = XEM.it ? XEM.it.ten + ' – Phiếu bài tập in A4 – Góc Học Tập' : tieuDeGoc;
  });
  function inPhieu(it) {
    var o = macDinh(it);
    if (it.loai === 'toan-nham' || it.loai === 'cuu-chuong') {      // dựng ngay: gọi in trong cùng lần bấm
      dungPhieu(it, o).then(function (html) { inHtml(html, it); });
      return;
    }
    if (LA_IOS) { moXem(it, o, 'day'); baoNhanh('Phiếu đã sẵn sàng – bấm “In / Lưu PDF A4” để in.'); return; }
    baoNhanh('Đang chuẩn bị bản in…');
    dungPhieu(it, o).then(function (html) { inHtml(html, it); }).catch(function () { baoNhanh('Không tải được dữ liệu phiếu, vui lòng thử lại.'); });
  }

  var hopBao = null, henBao = 0;
  function baoNhanh(chu) {
    if (!hopBao) { hopBao = document.createElement('div'); hopBao.className = 'pbt-bao'; hopBao.setAttribute('role', 'status'); document.body.appendChild(hopBao); }
    hopBao.textContent = chu; hopBao.classList.add('hien');
    clearTimeout(henBao); henBao = setTimeout(function () { hopBao.classList.remove('hien'); }, 2600);
  }
  function chepLink(url) {
    var day = location.origin + url;
    function ok() { baoNhanh('Đã sao chép đường dẫn phiếu.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(day).then(ok, function () { chepCu(day); ok(); });
    else { chepCu(day); ok(); }
  }
  function chepCu(s) {
    var t = document.createElement('textarea'); t.value = s; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { } document.body.removeChild(t);
  }

  /* ---------- sự kiện ---------- */
  var henTim = 0;
  mount.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-loc')) {
      var nhom = b.getAttribute('data-loc'), gt = b.getAttribute('data-gt');
      F[nhom] = nhom === 'lop' ? Number(gt) : gt;
      doiLoc();
    } else if (b.hasAttribute('data-bo')) {
      var k = b.getAttribute('data-bo');
      F[k] = k === 'lop' ? 0 : '';
      if (k === 'q') { F.qn = ''; document.getElementById('pbtTim').value = ''; document.getElementById('pbtTimXoa').hidden = true; }
      doiLoc();
    } else if (b.hasAttribute('data-xoa-loc')) {
      F = { lop: 0, mon: '', ky: '', muc: '', q: '', qn: '' };
      document.getElementById('pbtTim').value = ''; document.getElementById('pbtTimXoa').hidden = true;
      doiLoc();
    } else if (b.hasAttribute('data-xem')) {
      var it = THEO_MA[b.getAttribute('data-xem')];
      if (it) moXem(it, null, 'day');
    } else if (b.hasAttribute('data-in')) {
      var it2 = THEO_MA[b.getAttribute('data-in')];
      if (it2) inPhieu(it2);
    } else if (b.id === 'pbtThem') {
      daHien += MOI_LAN; veKetQua(true);
      var the = document.querySelectorAll('#pbtLuoi .pbt-the')[daHien - MOI_LAN];
      if (the) { var nut = the.querySelector('.pbt-nut'); if (nut) nut.focus({ preventScroll: true }); }
    } else if (b.id === 'pbtTimXoa') {
      F.q = ''; F.qn = ''; document.getElementById('pbtTim').value = ''; b.hidden = true; doiLoc(); document.getElementById('pbtTim').focus();
    }
  });
  mount.addEventListener('input', function (e) {
    if (e.target.id !== 'pbtTim') return;
    var v = e.target.value;
    document.getElementById('pbtTimXoa').hidden = !v;
    clearTimeout(henTim);
    henTim = setTimeout(function () { F.q = v.trim().slice(0, 80); F.qn = boDau(F.q).trim(); doiLoc(); }, 200);
  });
  mount.addEventListener('change', function (e) {
    if (e.target.id === 'pbtMonChon') { F.mon = e.target.value; doiLoc(); }
    else if (e.target.id === 'pbtKy') { F.ky = e.target.value; doiLoc(); }
    else if (e.target.id === 'pbtMuc') { F.muc = e.target.value; doiLoc(); }
  });
  hop.addEventListener('click', function (e) {
    var b = e.target.closest('[data-dong],[data-zoom],[data-doi],[data-sang],[data-chep],[data-tab],[data-in-xem]');
    if (!b || !XEM.it) return;
    if (b.hasAttribute('data-dong')) dongXem();
    else if (b.hasAttribute('data-zoom')) {
      var bc = Number(b.getAttribute('data-zoom')), giay = document.getElementById('pbtXemGiay');
      var hien = parseFloat(giay.style.zoom) || 1;
      XEM.zoom = bc === 0 ? 0 : Math.max(0.3, Math.min(2, Math.round((hien + bc * 0.1) * 10) / 10));
      apZoom();
    } else if (b.hasAttribute('data-doi')) {
      if (XEM.it.loai === 'toan-nham') XEM.o.ds = genMath30(XEM.it.lop[0], XEM.it.ky);
      else XEM.o.seed = (Math.random() * 4294967296) >>> 0;
      XEM.o = Object.assign({}, XEM.o);
      try { history.replaceState(history.state, '', urlPhieu(XEM.it, XEM.o)); } catch (er) { }
      veXem();
    } else if (b.hasAttribute('data-sang')) {
      var it = THEO_MA[b.getAttribute('data-sang')];
      if (it) moXem(it, Object.assign(macDinh(it), { da: XEM.o.da }), 'thay');
    } else if (b.hasAttribute('data-chep')) chepLink(urlPhieu(XEM.it, XEM.o));
    else if (b.hasAttribute('data-tab')) window.open(urlPhieu(XEM.it, XEM.o), '_blank', 'noopener');
    else if (b.hasAttribute('data-in-xem')) {
      var giayIn = document.getElementById('pbtXemGiay');
      if (giayIn.querySelector('.pbt-sheet')) inHtml(giayIn.innerHTML, XEM.it);
    }
  });
  hop.addEventListener('change', function (e) {
    if (!XEM.it) return;
    var id = e.target.id;
    if (id === 'pbtXemDa') XEM.o = Object.assign({}, XEM.o, { da: e.target.checked });
    else if (id === 'pbtXemBang' || id === 'pbtXemKieu') {       // mỗi bảng, mỗi hình thức là một phiếu riêng trong kho
      var moi = THEO_MA[id === 'pbtXemBang' ? 'bang-' + e.target.value : 'tu-' + XEM.it.lop[0] + '-' + XEM.it.ky + '-' + e.target.value];
      if (moi) moXem(moi, Object.assign(macDinh(moi), { da: XEM.o.da }), 'thay');
      return;
    } else return;
    try { history.replaceState(history.state, '', urlPhieu(XEM.it, XEM.o)); } catch (er) { }
    veXem();
  });
  window.addEventListener('resize', function () { if (XEM.it && !XEM.zoom) apZoom(); datChieuCaoDau(); });
  window.addEventListener('popstate', function () {
    var p = new URLSearchParams(location.search || '');
    var it = timTuUrl(p);
    if (it) {
      if (!XEM.it || XEM.it !== it) moXem(it, moTuUrl(it, p), '');
    } else {
      if (XEM.it) dongXem(true);
      var cu = JSON.stringify(F);
      docBoLoc(p);
      if (JSON.stringify(F) !== cu) {      // chỉ dựng lại lưới khi bộ lọc thật sự đổi (giữ “Xem thêm” và vị trí cuộn)
        var o = document.getElementById('pbtTim'); if (o) o.value = F.q;
        veChip(); veKetQua();
      }
    }
  });
  function moTuUrl(it, p) {
    var o = macDinh(it), s = p.get('seed');
    if ((it.loai === 'on-tap' || it.loai === 'ta-unit') && s && /^[0-9a-z]{1,7}$/i.test(s)) o.seed = parseInt(s, 36) >>> 0;
    return o;
  }
  function datChieuCaoDau() {
    var dau = document.querySelector('header');
    if (dau) document.documentElement.style.setProperty('--pbt-dau', Math.round(dau.getBoundingClientRect().height) + 'px');
  }

  /* ---------- khởi động ---------- */
  docBoLoc(qs);
  dungKhung();
  veChip();
  datChieuCaoDau();
  setTimeout(datChieuCaoDau, 600);
  dungKho(null);
  function batDau(dm) {
    DM = dm; dungKho(dm); capNhatSoLieu();
    var it = timTuUrl(qs);
    if (qs.get('loai')) {       // đường dẫn mở thẳng một phiếu: đóng phiếu thì kho lọc sẵn theo lớp, môn của phiếu đó
      F.ky = ''; F.muc = ''; F.q = ''; F.qn = '';
      if (it) { F.lop = it.lop.length === 1 ? it.lop[0] : 0; F.mon = it.mon; }
    }
    veChip(); veKetQua();
    if (it) moXem(it, moTuUrl(it, qs), '');
    else if (qs.get('loai')) try { history.replaceState(null, '', urlBoLoc()); } catch (e) { }
  }
  taiJson('/phieu-bai-tap-danh-muc.json').then(batDau).catch(function () {
    batDau(null);
    var dem = document.getElementById('pbtDem');
    if (dem) dem.innerHTML += ' <span class="pbt-loi">· Chưa tải được danh mục phiếu Tiếng Việt và phiếu ôn tập theo kỳ, hãy tải lại trang.</span>';
  });
})(typeof window !== 'undefined' ? window : this);
