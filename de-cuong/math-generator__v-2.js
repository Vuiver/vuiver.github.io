/* =====================================================================
   BỘ SINH ĐỀ TOÁN ĐỘNG – Đề cương ôn tập (gochoctap.vn/de-cuong-on-tap) · 20/12/2026
   Mỗi mẫu (template) sinh một câu theo tham số ngẫu nhiên có ràng buộc sư phạm của từng lớp, từng kỳ
   (SGK Kết nối tri thức với cuộc sống): không ra số âm, không chia có dư trước bài “Phép chia có dư” (Toán 3, bài 25),
   không cộng trừ có nhớ ở lớp 1, số thập phân chỉ từ lớp 5… Mỗi mẫu tự kiểm tra lại phép tính (hàm chac);
   tham số vi phạm thì sinh lại với hạt giống khác. Chạy được trong Node (module.exports) để kiểm thử hàng loạt.
   Mẫu: { id, lop, tu (kỳ bắt đầu dùng được), muc (1–4), cd (chủ đề), sinh(r) }
   sinh trả về: { loai: 'fill'|'mcq'|'essay', cau, dap, nhieu: [phương án sai], giai, buoc?, dong?, pa? (phương án cố định), giu? }
   ===================================================================== */
(function (root) {
  'use strict';

  /* ---------- số ngẫu nhiên có hạt giống ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function R(seed) {
    var f = mulberry32(seed >>> 0);
    var r = {
      f: f,
      int: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      pick: function (ds) { return ds[Math.floor(f() * ds.length)]; },
      bool: function (p) { return f() < (p == null ? 0.5 : p); },
      tron: function (ds) { ds = ds.slice(); for (var i = ds.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = ds[i]; ds[i] = ds[j]; ds[j] = t; } return ds; }
    };
    return r;
  }

  /* ---------- định dạng số kiểu SGK: 1 000; 12 345; số thập phân dùng dấu phẩy ---------- */
  var NB = '\u00a0';
  function so(n) {
    var am = n < 0; n = Math.abs(n);
    var p = String(n).split('.'), s = p[0];
    if (n >= 1000) s = s.replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    return (am ? '−' : '') + s + (p[1] ? ',' + p[1] : '');          // 67.5 → "67,5" (số thập phân dùng dấu phẩy)
  }
  /* số thập phân lưu dạng nguyên × 10^k: tp(1234, 2) = "12,34" (bỏ số 0 thừa ở cuối) */
  function tp(nguyen, k) {
    var am = nguyen < 0; nguyen = Math.abs(nguyen);
    var s = String(nguyen);
    while (s.length <= k) s = '0' + s;
    var p = s.slice(0, s.length - k), q = s.slice(s.length - k).replace(/0+$/, '');
    return (am ? '−' : '') + so(+p) + (q ? ',' + q : '');
  }
  function chac(dk, thong_bao) { if (!dk) throw new Error('kiểm tra sai: ' + (thong_bao || '')); }
  function ucln(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  function ps(t, m) { return t + '/' + m; }
  function rutGon(t, m) { var g = ucln(t, m); return [t / g, m / g]; }

  /* phương án sai dạng số, không trùng, không âm, khác đáp án */
  function nhieuSo(dung, ung, them) {
    var kq = [], da = {}; da[dung] = 1;
    (ung || []).concat(them || [dung + 1, dung - 1, dung + 10, dung - 10, dung + 2, dung + 100, dung - 2]).forEach(function (x) {
      if (kq.length >= 3 || typeof x !== 'number' || !isFinite(x) || x < 0 || x !== Math.round(x) || da[x]) return;
      da[x] = 1; kq.push(x);
    });
    return kq;
  }
  function nhieuChu(dung, ds) {
    var kq = [], da = {}; da[dung] = 1;
    ds.forEach(function (x) { if (kq.length < 3 && x != null && !da[x]) { da[x] = 1; kq.push(String(x)); } });
    return kq;
  }
  /* câu điền (dùng được cả dạng trắc nghiệm nhờ phương án sai) */
  function F(cau, dap, nhieu, giai, them) {
    var o = { loai: 'fill', cau: cau, dap: String(dap), nhieu: (nhieu || []).map(String), giai: giai };
    for (var k in (them || {})) o[k] = them[k];
    return o;
  }
  /* câu điền số: dap là số nguyên, đơn vị (nếu có) nối sau */
  function FS(cau, dap, ung, giai, dv) {
    var hau = dv ? ' ' + dv : '';
    return F(cau, so(dap) + hau, nhieuSo(dap, ung).map(function (x) { return so(x) + hau; }), giai);
  }
  /* bài giải có lời văn */
  function E(cau, buoc, dapSo, dong) {
    return { loai: 'essay', cau: cau, dap: dapSo, buoc: buoc.concat(['Đáp số: ' + dapSo + '.']), giai: buoc.join(' ') + ' Đáp số: ' + dapSo + '.', dong: dong || (buoc.length + 2) };
  }
  var DAU = ['>', '<', '='];
  function dauSS(a, b) { return a > b ? '>' : a < b ? '<' : '='; }
  function FDau(cau, a, b, giai) {
    var d = dauSS(a, b);
    return F(cau, d, DAU.filter(function (x) { return x !== d; }), giai, { pa: DAU.slice(), giu: 1 });
  }
  var THU = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'];
  var LA_MA = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  function laMaTheKi(n) {
    var bang = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']], s = '';
    bang.forEach(function (p) { while (n >= p[0]) { s += p[1]; n -= p[0]; } });
    return s;
  }
  var DOVAT = [['quả cam', 'quả'], ['quyển vở', 'quyển'], ['bông hoa', 'bông'], ['viên bi', 'viên'], ['cái kẹo', 'cái'], ['con gà', 'con'], ['cây bút', 'cây'], ['quả táo', 'quả']];
  var TEN = ['An', 'Bình', 'Lan', 'Mai', 'Hà', 'Minh', 'Nam', 'Linh', 'Khôi', 'Ngọc'];

  var MAU = [];
  function T(id, lop, tu, muc, cd, sinh) { MAU.push({ id: id, lop: lop, tu: tu, muc: muc, cd: cd, sinh: sinh }); }

  /* =================================================================== LỚP 1 */
  T('l1-lien', 1, 'gk1', 1, 'Các số từ 0 đến 10', function (r) {
    if (r.bool()) { var a = r.int(0, 9); return FS('Khi đếm từ 0 đến 10, số đứng ngay sau số ' + a + ' là số nào?', a + 1, [a - 1, a + 2 > 10 ? a - 2 : a + 2, a], a + ' thêm 1 được ' + (a + 1) + '.'); }
    var b = r.int(1, 10); return FS('Khi đếm từ 0 đến 10, số đứng ngay trước số ' + b + ' là số nào?', b - 1, [b + 1 > 10 ? b - 3 : b + 1, b - 2, b], b + ' bớt 1 còn ' + (b - 1) + '.');
  });
  T('l1-ss10', 1, 'gk1', 1, 'So sánh số', function (r) {
    var a = r.int(0, 10), b = r.bool(0.15) ? a : r.int(0, 10);
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + a + ' … ' + b, a, b, a + ' ' + dauSS(a, b) + ' ' + b + '.');
  });
  T('l1-lon-nhat', 1, 'gk1', 1, 'So sánh số', function (r) {
    var ds = r.tron([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, 4), lon = r.bool();
    var d = lon ? Math.max.apply(null, ds) : Math.min.apply(null, ds);
    return F('Số ' + (lon ? 'lớn' : 'bé') + ' nhất trong các số ' + ds.join(', ') + ' là số nào?', d, nhieuChu(d, ds), 'So sánh các số: số ' + (lon ? 'lớn' : 'bé') + ' nhất là ' + d + '.');
  });
  T('l1-tach', 1, 'gk1', 1, 'Mấy và mấy', function (r) {
    var n = r.int(4, 10), a = r.int(1, n - 1);
    return FS(n + ' gồm ' + a + ' và mấy?', n - a, [n - a + 1, n - a - 1, a], n + ' gồm ' + a + ' và ' + (n - a) + ' vì ' + a + ' + ' + (n - a) + ' = ' + n + '.');
  });
  T('l1-cong10', 1, 'gk1', 1, 'Phép cộng trong phạm vi 10', function (r) {
    var a = r.int(1, 9), b = r.int(0, 10 - a);
    chac(a + b <= 10);
    return FS(a + ' + ' + b + ' = …', a + b, [a + b + 1, a + b - 1, Math.abs(a - b)], a + ' + ' + b + ' = ' + (a + b) + '.');
  });
  T('l1-tru10', 1, 'ck1', 1, 'Phép trừ trong phạm vi 10', function (r) {
    var a = r.int(2, 10), b = r.int(0, a);
    chac(a - b >= 0 && a - b + b === a);
    return FS(a + ' − ' + b + ' = …', a - b, [a - b + 1, a - b - 1, a + b], a + ' − ' + b + ' = ' + (a - b) + ' (thử lại: ' + (a - b) + ' + ' + b + ' = ' + a + ').');
  });
  T('l1-tim-so', 1, 'ck1', 2, 'Bảng cộng, bảng trừ trong phạm vi 10', function (r) {
    var c = r.int(4, 10), b = r.int(1, c - 1), a = c - b;
    if (r.bool()) return FS('Điền số thích hợp: … + ' + b + ' = ' + c, a, [c + b, a + 1, a - 1], 'Ta có ' + a + ' + ' + b + ' = ' + c + '. Số cần điền là ' + a + '.');
    return FS('Điền số thích hợp: ' + c + ' − … = ' + a, b, [b + 1, b - 1, c + a], 'Ta có ' + c + ' − ' + b + ' = ' + a + '. Số cần điền là ' + b + '.');
  });
  T('l1-ba-so', 1, 'ck1', 2, 'Phép cộng, phép trừ trong phạm vi 10', function (r) {
    var a = r.int(2, 8), b = r.int(1, 10 - a), c = r.int(1, a + b);
    chac(a + b <= 10 && a + b - c >= 0);
    return FS('Tính: ' + a + ' + ' + b + ' − ' + c + ' = …', a + b - c, [a + b + c, a + b - c + 1, a + b - c - 1], a + ' + ' + b + ' = ' + (a + b) + '; ' + (a + b) + ' − ' + c + ' = ' + (a + b - c) + '.');
  });
  T('l1-van10', 1, 'ck1', 3, 'Bài toán có lời văn', function (r) {
    var dv = r.pick(DOVAT), ten = r.pick(TEN), cong = r.bool();
    if (cong) {
      var a = r.int(2, 7), b = r.int(1, 10 - a);
      return F(ten + ' có ' + a + ' ' + dv[0] + ', mẹ cho ' + ten + ' thêm ' + b + ' ' + dv[1] + '. Viết phép tính để tìm số ' + dv[0] + ' ' + ten + ' có tất cả.',
        a + ' + ' + b + ' = ' + (a + b), [a + ' − ' + b + ' = ' + (a - b >= 0 ? a - b : b - a), (a + b) + ' − ' + b + ' = ' + a, a + ' + ' + (b + 1) + ' = ' + (a + b + 1)].filter(function (x) { return x.indexOf('-') < 0; }),
        '“Cho thêm” nên làm tính cộng: ' + a + ' + ' + b + ' = ' + (a + b) + ' (' + dv[1] + ').', { dong: 1 });
    }
    var c = r.int(5, 10), d = r.int(1, c - 1);
    return F('Trên bàn có ' + c + ' ' + dv[0] + ', ' + ten + ' lấy đi ' + d + ' ' + dv[1] + '. Viết phép tính để tìm số ' + dv[0] + ' còn lại.',
      c + ' − ' + d + ' = ' + (c - d), [c + ' + ' + d + ' = ' + (c + d), (c - d) + ' + ' + d + ' = ' + c, c + ' − ' + (c - d) + ' = ' + d],
      '“Lấy đi … còn lại” nên làm tính trừ: ' + c + ' − ' + d + ' = ' + (c - d) + ' (' + dv[1] + ').', { dong: 1 });
  });
  T('l1-nc-bang', 1, 'gk1', 4, 'Tư duy – nâng cao', function (r) {
    var x = r.int(1, 5), y = r.int(1, 5), s = x + y, a = r.int(1, s - 1);
    chac(s <= 10 && s - a >= 0);
    return FS('Điền số thích hợp: ' + a + ' + … = ' + x + ' + ' + y, s - a, [s, a, s - a + 1], x + ' + ' + y + ' = ' + s + '; ' + a + ' + ' + (s - a) + ' = ' + s + '. Số cần điền là ' + (s - a) + '.');
  });
  T('l1-so2cs', 1, 'gk2', 1, 'Các số đến 100', function (r) {
    var c = r.int(1, 9), d = r.int(0, 9), n = c * 10 + d;
    if (r.bool()) return FS('Số gồm ' + c + ' chục và ' + d + ' đơn vị viết là:', n, [d * 10 + c, n + 10, c + d], c + ' chục và ' + d + ' đơn vị là ' + n + '.');
    return F('Số ' + n + ' gồm mấy chục và mấy đơn vị?', c + ' chục và ' + d + ' đơn vị', [d + ' chục và ' + c + ' đơn vị', n + ' chục và 0 đơn vị', (c + 1) + ' chục và ' + d + ' đơn vị'].filter(function (x, i) { return i !== 0 || c !== d; }),
      n + ' = ' + (c * 10) + ' + ' + d + ': ' + c + ' chục và ' + d + ' đơn vị.');
  });
  T('l1-ss100', 1, 'gk2', 1, 'So sánh số có hai chữ số', function (r) {
    var a = r.int(10, 99), b = r.bool(0.4) ? (a % 10) * 10 + Math.floor(a / 10) : r.int(10, 99);
    if (b < 10) b += 10;
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + a + ' … ' + b, a, b, 'So sánh hàng chục trước, hàng chục bằng nhau thì so sánh hàng đơn vị: ' + a + ' ' + dauSS(a, b) + ' ' + b + '.');
  });
  T('l1-tron-chuc', 1, 'gk2', 2, 'Các số đến 100', function (r) {
    var c = r.int(2, 8), sau = r.bool();
    var d = sau ? (c + 1) * 10 : (c - 1) * 10;
    return FS('Khi đếm theo chục từ 10 đến 90, số đứng ngay ' + (sau ? 'sau' : 'trước') + ' số ' + (c * 10) + ' là số nào?', d, [sau ? c * 10 + 1 : c * 10 - 1, sau ? (c - 1) * 10 : (c + 1) * 10, c * 10],
      'Các số tròn chục: …, ' + ((c - 1) * 10) + ', ' + (c * 10) + ', ' + ((c + 1) * 10) + ', … Số cần tìm là ' + d + '.');
  });
  T('l1-do-dai', 1, 'ck2', 2, 'Độ dài và đo độ dài', function (r) {
    var c1 = r.int(1, 4), d1 = r.int(3, 9), a = c1 * 10 + d1, d2 = r.int(0, d1), c2 = r.int(0, c1), b = c2 * 10 + d2;
    if (b < 5 || b === a) { b = d2 + 5 <= d1 ? d2 + 5 : 5; }
    chac(a > b && (a % 10) >= (b % 10));
    var vat = r.pick([['Thước kẻ', 'bút chì'], ['Sợi dây đỏ', 'sợi dây xanh'], ['Quyển sách', 'hộp bút']]);
    return FS(vat[0] + ' dài ' + a + ' cm, ' + vat[1] + ' dài ' + b + ' cm. ' + vat[0] + ' dài hơn ' + vat[1] + ' bao nhiêu xăng-ti-mét?', a - b, [a + b, a - b + 1, a - b + 10], a + ' − ' + b + ' = ' + (a - b) + ' (cm).', 'cm');
  });
  T('l1-cong100', 1, 'ck2', 1, 'Phép cộng (không nhớ) trong phạm vi 100', function (r) {
    var a1 = r.int(1, 8), a0 = r.int(0, 8), b1 = r.bool(0.3) ? 0 : r.int(1, 9 - a1), b0 = r.int(0, 9 - a0);
    var a = a1 * 10 + a0, b = b1 * 10 + b0;
    if (b === 0) b = 9 - a0 > 0 ? 1 : 10;
    chac(a0 + (b % 10) <= 9 && a + b <= 99, 'không nhớ');
    return FS(a + ' + ' + b + ' = …', a + b, [a + b + 10, a + b - 1, a + b + 1], 'Cộng đơn vị với đơn vị, chục với chục: ' + a + ' + ' + b + ' = ' + (a + b) + '.');
  });
  T('l1-tru100', 1, 'ck2', 1, 'Phép trừ (không nhớ) trong phạm vi 100', function (r) {
    var a1 = r.int(2, 9), a0 = r.int(1, 9), b1 = r.int(0, a1), b0 = r.int(0, a0), a = a1 * 10 + a0, b = b1 * 10 + b0;
    if (b === 0) b = 1;
    chac(a0 >= b % 10 && a - b >= 0, 'không nhớ');
    return FS(a + ' − ' + b + ' = …', a - b, [a - b + 10, a + b, a - b - 1], 'Trừ đơn vị cho đơn vị, chục cho chục: ' + a + ' − ' + b + ' = ' + (a - b) + '.');
  });
  T('l1-gio', 1, 'ck2', 1, 'Xem giờ đúng', function (r) {
    var h = r.int(1, 12);
    return F('Kim ngắn của đồng hồ chỉ số ' + h + ', kim dài chỉ số 12. Đồng hồ chỉ mấy giờ?', h + ' giờ', nhieuChu(h + ' giờ', [(h % 12 + 1) + ' giờ', (h === 1 ? 12 : h - 1) + ' giờ', '12 giờ', ((h + 1) % 12 + 1) + ' giờ']),
      'Kim dài chỉ số 12 là giờ đúng; kim ngắn chỉ số ' + h + ': ' + h + ' giờ.');
  });
  T('l1-thu', 1, 'ck2', 2, 'Các ngày trong tuần', function (r) {
    var i = r.int(0, 6), mai = r.bool(), k = r.pick([1, 1, 2]);
    var j = (i + (mai ? k : -k) + 7) % 7, cum = mai ? (k === 1 ? 'Ngày mai' : 'Hai ngày nữa') : (k === 1 ? 'Hôm qua' : 'Hôm kia');
    return F('Hôm nay là ' + THU[i] + '. ' + cum + ' là thứ mấy?', THU[j].replace(/^t/, 'T'), nhieuChu(THU[j].replace(/^t/, 'T'), [THU[(j + 1) % 7], THU[(j + 6) % 7], THU[i]].map(function (x) { return x.replace(/^t/, 'T'); })),
      'Thứ tự các ngày: thứ Hai, thứ Ba, …, Chủ nhật. ' + cum + ' là ' + THU[j] + '.');
  });
  T('l1-van100', 1, 'ck2', 3, 'Bài toán có lời văn', function (r) {
    var ten = r.pick(['lớp 1A', 'tổ Một', 'nhà bạn Hà']), a1 = r.int(1, 6), a0 = r.int(0, 5), b1 = r.int(1, 8 - a1), b0 = r.int(0, 9 - a0 - 1);
    var a = a1 * 10 + a0, b = b1 * 10 + b0;
    chac(a0 + b0 <= 9 && a + b <= 99);
    var vat = r.pick([['cây', 'trồng được'], ['quyển sách', 'góp được'], ['bông hoa', 'làm được']]);
    return E('Ngày thứ nhất ' + ten + ' ' + vat[1] + ' ' + a + ' ' + vat[0] + ', ngày thứ hai ' + vat[1] + ' ' + b + ' ' + vat[0] + '. Hỏi cả hai ngày ' + ten + ' ' + vat[1] + ' bao nhiêu ' + vat[0] + '?',
      ['Phép tính: ' + a + ' + ' + b + ' = ' + (a + b) + ' (' + vat[0] + ').'], (a + b) + ' ' + vat[0], 3);
  });
  T('l1-nc-chu-so', 1, 'gk2', 4, 'Tư duy – nâng cao', function (r) {
    var s = r.int(3, 9), lon = r.bool();
    var d = lon ? s * 10 : 10 + (s - 1);
    chac(Math.floor(d / 10) + d % 10 === s);
    return FS('Tìm số ' + (lon ? 'lớn' : 'bé') + ' nhất có hai chữ số mà tổng hai chữ số của nó bằng ' + s + '.', d, [lon ? (s - 1) * 10 + 1 : 20 + s - 2, s * 11 > 99 ? s : s * 10 + s, d + 9],
      lon ? 'Chữ số hàng chục lớn nhất có thể là ' + s + ', hàng đơn vị là 0: số ' + d + '.' : 'Chữ số hàng chục bé nhất là 1, hàng đơn vị là ' + (s - 1) + ': số ' + d + '.');
  });

  /* =================================================================== LỚP 2 */
  T('l2-lien', 2, 'gk1', 1, 'Tia số. Số liền trước, số liền sau', function (r) {
    var a = r.int(11, 98), sau = r.bool();
    return FS('Số liền ' + (sau ? 'sau' : 'trước') + ' của ' + a + ' là số nào?', sau ? a + 1 : a - 1, [sau ? a - 1 : a + 1, a + 10, a], 'Số liền ' + (sau ? 'sau thêm 1' : 'trước bớt 1') + ': ' + (sau ? a + 1 : a - 1) + '.');
  });
  T('l2-thanh-phan', 2, 'gk1', 1, 'Các thành phần của phép cộng, phép trừ', function (r) {
    var a = r.int(21, 60), b = r.int(11, 35);
    if (r.bool()) {
      var hoiTong = r.bool();
      return F('Trong phép cộng ' + a + ' + ' + b + ' = ' + (a + b) + ', số ' + (hoiTong ? (a + b) : a) + ' được gọi là gì?', hoiTong ? 'Tổng' : 'Số hạng', ['Hiệu', 'Số bị trừ', hoiTong ? 'Số hạng' : 'Tổng'],
        'Số hạng + Số hạng = Tổng.', { pa: ['Số hạng', 'Tổng', 'Số bị trừ', 'Hiệu'], giu: 1 });
    }
    var c = a + b, k = r.int(0, 2), ten = ['Số bị trừ', 'Số trừ', 'Hiệu'][k], gt = [c, b, a][k];
    return F('Trong phép trừ ' + c + ' − ' + b + ' = ' + a + ', số ' + gt + ' được gọi là gì?', ten, ['Số bị trừ', 'Số trừ', 'Hiệu', 'Tổng'].filter(function (x) { return x !== ten; }),
      'Số bị trừ − Số trừ = Hiệu.', { pa: ['Số bị trừ', 'Số trừ', 'Hiệu', 'Tổng'], giu: 1 });
  });
  T('l2-hon-kem', 2, 'gk1', 2, 'Hơn, kém nhau bao nhiêu', function (r) {
    var a1 = r.int(3, 9), a0 = r.int(2, 9), b1 = r.int(1, a1 - 1), b0 = r.int(0, a0), a = a1 * 10 + a0, b = b1 * 10 + b0;
    chac(a > b && a0 >= b0);
    return FS(a + ' hơn ' + b + ' bao nhiêu đơn vị?', a - b, [a + b, a - b + 1, a - b - 10], 'Lấy số lớn trừ số bé: ' + a + ' − ' + b + ' = ' + (a - b) + '.');
  });
  T('l2-cong-qua10', 2, 'gk1', 1, 'Phép cộng (qua 10) trong phạm vi 20', function (r) {
    var a = r.int(2, 9), b = r.int(Math.max(2, 11 - a), 9);
    chac(a + b > 10 && a + b <= 18);
    return FS(a + ' + ' + b + ' = …', a + b, [a + b - 1, a + b + 1, a + b - 10], 'Tách để làm tròn 10: ' + a + ' + ' + (10 - a) + ' = 10; 10 + ' + (b - (10 - a)) + ' = ' + (a + b) + '.');
  });
  T('l2-tru-qua10', 2, 'gk1', 1, 'Phép trừ (qua 10) trong phạm vi 20', function (r) {
    var c = r.int(11, 18), b = r.int(c - 9, 9);
    chac(c - b > 0 && c - b < 10 && b > c - 10);
    return FS(c + ' − ' + b + ' = …', c - b, [c - b + 1, c - b - 1, c - b + 10], c + ' − ' + (c - 10) + ' = 10; 10 − ' + (b - (c - 10)) + ' = ' + (c - b) + '.');
  });
  T('l2-them-bot', 2, 'ck1', 3, 'Bài toán về nhiều hơn, ít hơn một số đơn vị', function (r) {
    var dv = r.pick(DOVAT), t1 = r.pick(TEN), t2 = r.pick(TEN.filter(function (x) { return x !== t1; })), a = r.int(12, 45), k = r.int(3, 9), nhieu = r.bool();
    var b = nhieu ? a + k : a - k;
    chac(b > 0 && (nhieu ? (a % 10) + k : 0) >= 0);
    return E(t1 + ' có ' + a + ' ' + dv[0] + ', ' + t2 + ' có ' + (nhieu ? 'nhiều' : 'ít') + ' hơn ' + t1 + ' ' + k + ' ' + dv[1] + '. Hỏi ' + t2 + ' có bao nhiêu ' + dv[0] + '?',
      ['Số ' + dv[0] + ' ' + t2 + ' có là: ' + a + ' ' + (nhieu ? '+' : '−') + ' ' + k + ' = ' + b + ' (' + dv[1] + ').'], b + ' ' + dv[0], 4);
  });
  T('l2-kg-l', 2, 'gk1', 2, 'Ki-lô-gam, lít', function (r) {
    if (r.bool()) {
      var a = r.int(15, 40), b = r.int(5, 30);
      chac(a % 10 + b % 10 < 10);                          // dùng từ giữa kỳ 1: chưa học phép cộng có nhớ
      return FS('Bao gạo thứ nhất cân nặng ' + a + ' kg, bao gạo thứ hai cân nặng ' + b + ' kg. Cả hai bao cân nặng bao nhiêu ki-lô-gam?', a + b, [a - b > 0 ? a - b : a + b + 1, a + b + 10, a + b - 1], a + ' + ' + b + ' = ' + (a + b) + ' (kg).', 'kg');
    }
    var c = r.int(10, 20), d = r.int(2, c - 2);
    return FS('Can to đựng ' + c + ' l nước mắm. Mẹ rót ra ' + d + ' l. Trong can còn lại bao nhiêu lít?', c - d, [c + d, c - d + 1, c - d - 1], c + ' − ' + d + ' = ' + (c - d) + ' (l).', 'l');
  });
  T('l2-co-nho', 2, 'ck1', 1, 'Phép cộng, phép trừ (có nhớ) trong phạm vi 100', function (r) {
    if (r.bool()) {
      var a0 = r.int(3, 9), b0 = r.int(10 - a0, 9), a1 = r.int(1, 6), b1 = r.int(1, 8 - a1), a = a1 * 10 + a0, b = b1 * 10 + b0;
      chac(a0 + b0 >= 10 && a + b <= 100);
      return FS(a + ' + ' + b + ' = …', a + b, [a + b - 10, a + b + 10, a + b - 1], a0 + ' + ' + b0 + ' = ' + (a0 + b0) + ', viết ' + ((a0 + b0) % 10) + ' nhớ 1; ' + a1 + ' + ' + b1 + ' + 1 = ' + (a1 + b1 + 1) + '. Kết quả ' + (a + b) + '.');
    }
    var c1 = r.int(3, 9), c0 = r.int(0, 7), d0 = r.int(c0 + 1, 9), d1 = r.int(1, c1 - 1), c = c1 * 10 + c0, d = d1 * 10 + d0;
    chac(c0 < d0 && c - d > 0);
    return FS(c + ' − ' + d + ' = …', c - d, [c - d + 10, c - d - 10, d0 - c0 + (c1 - d1) * 10], (c0 + 10) + ' − ' + d0 + ' = ' + (c0 + 10 - d0) + ', viết ' + (c0 + 10 - d0) + ' nhớ 1; ' + d1 + ' thêm 1 bằng ' + (d1 + 1) + ', ' + c1 + ' − ' + (d1 + 1) + ' = ' + (c1 - d1 - 1) + '. Kết quả ' + (c - d) + '.');
  });
  T('l2-tim-x', 2, 'ck1', 2, 'Tìm thành phần chưa biết', function (r) {
    var a = r.int(18, 49), b = r.int(15, 45), c = a + b;
    chac(c <= 100);
    var k = r.int(0, 2);
    if (k === 0) return FS('Tìm số thích hợp: … + ' + b + ' = ' + c, a, [c + b, a + 10, a - 1], 'Lấy tổng trừ số hạng đã biết: ' + c + ' − ' + b + ' = ' + a + '.');
    if (k === 1) return FS('Tìm số thích hợp: ' + c + ' − … = ' + a, b, [c + a, b + 10, b - 1], 'Số trừ = Số bị trừ − Hiệu: ' + c + ' − ' + a + ' = ' + b + '.');
    return FS('Tìm số thích hợp: … − ' + b + ' = ' + a, c, [a - b > 0 ? a - b : c + 1, c - 10, c + 10], 'Số bị trừ = Hiệu + Số trừ: ' + a + ' + ' + b + ' = ' + c + '.');
  });
  T('l2-gio', 2, 'ck1', 1, 'Ngày – giờ, giờ – phút', function (r) {
    var k = r.int(0, 2);
    if (k === 0) { var h = r.int(13, 22), b = h <= 18 ? 'chiều' : 'tối'; return F(h + ' giờ còn gọi là mấy giờ ' + b + '?', (h - 12) + ' giờ ' + b, [(h - 10) + ' giờ ' + b, (h - 12) + ' giờ sáng', (h - 11) + ' giờ ' + b], h + ' − 12 = ' + (h - 12) + ': ' + h + ' giờ là ' + (h - 12) + ' giờ ' + b + '.'); }
    if (k === 1) { var n = r.int(2, 3); return FS(n + ' ngày = … giờ', n * 24, [n * 12, n * 60, n * 10], '1 ngày = 24 giờ nên ' + n + ' ngày = ' + n + ' × 24 = ' + n * 24 + ' giờ.'); }
    var g = r.int(6, 10), p = r.pick([15, 30]);
    return F('Bạn Hà bắt đầu học lúc ' + g + ' giờ và học trong ' + p + ' phút. Hà học xong lúc mấy giờ?', g + ' giờ ' + p + ' phút', [(g + 1) + ' giờ', g + ' giờ ' + (60 - p === p ? 45 : 60 - p) + ' phút', (g + 1) + ' giờ ' + p + ' phút'],
      g + ' giờ thêm ' + p + ' phút là ' + g + ' giờ ' + p + ' phút.');
  });
  T('l2-gap-khuc', 2, 'ck1', 2, 'Đường gấp khúc', function (r) {
    var a = r.int(5, 25), b = r.int(5, 25), c = r.int(5, 25);
    return FS('Đường gấp khúc ABCD gồm ba đoạn thẳng: AB = ' + a + ' cm, BC = ' + b + ' cm, CD = ' + c + ' cm. Độ dài đường gấp khúc ABCD là:', a + b + c, [a + b, a + b + c + 10, a + b + c - 1],
      'Độ dài đường gấp khúc là tổng độ dài các đoạn: ' + a + ' + ' + b + ' + ' + c + ' = ' + (a + b + c) + ' (cm).', 'cm');
  });
  T('l2-nhan', 2, 'gk2', 1, 'Bảng nhân 2, bảng nhân 5', function (r) {
    var a = r.pick([2, 5]), b = r.int(1, 10);
    if (r.bool(0.35)) return FS(a + ' × ' + b + ' bằng tổng nào dưới đây? Viết kết quả của phép nhân.', a * b, [a + b, a * b + a, a * b - a], a + ' được lấy ' + b + ' lần: ' + a + ' × ' + b + ' = ' + a * b + '.');
    return FS(a + ' × ' + b + ' = …', a * b, [a * b + a, a * b - a, a + b], 'Theo bảng nhân ' + a + ': ' + a + ' × ' + b + ' = ' + (a * b) + '.');
  });
  T('l2-chia', 2, 'gk2', 1, 'Bảng chia 2, bảng chia 5', function (r) {
    var a = r.pick([2, 5]), q = r.int(1, 10), c = a * q;
    chac(c / a === q);
    return FS(c + ' : ' + a + ' = …', q, [q + 1, q - 1 > 0 ? q - 1 : q + 2, c - a], 'Vì ' + a + ' × ' + q + ' = ' + c + ' nên ' + c + ' : ' + a + ' = ' + q + '.');
  });
  T('l2-nhan-van', 2, 'gk2', 3, 'Phép nhân', function (r) {
    var a = r.pick([2, 5]), b = r.int(3, 10), v = r.pick([['đôi đũa', 'chiếc đũa', 'đôi'], ['túi', 'quả cam', 'túi'], ['hộp', 'cái bánh', 'hộp'], ['bình', 'bông hoa', 'bình']]);
    return E('Mỗi ' + v[0] + ' có ' + a + ' ' + v[1] + '. Hỏi ' + b + ' ' + v[2] + ' như thế có bao nhiêu ' + v[1] + '?',
      ['Số ' + v[1] + ' có tất cả là: ' + a + ' × ' + b + ' = ' + (a * b) + ' (' + v[1] + ').'], (a * b) + ' ' + v[1], 4);
  });
  T('l2-chia-van', 2, 'gk2', 3, 'Phép chia', function (r) {
    var a = r.pick([2, 5]), q = r.int(2, 10), c = a * q, v = r.pick([['quyển vở', 'bạn'], ['cái kẹo', 'em bé'], ['quả cam', 'đĩa']]);
    return E('Có ' + c + ' ' + v[0] + ' chia đều cho ' + a + ' ' + v[1] + '. Hỏi mỗi ' + v[1] + ' được bao nhiêu ' + v[0] + '?',
      ['Số ' + v[0] + ' mỗi ' + v[1] + ' được là: ' + c + ' : ' + a + ' = ' + q + ' (' + v[0] + ').'], q + ' ' + v[0], 4);
  });
  T('l2-so3cs', 2, 'gk2', 1, 'Số có ba chữ số', function (r) {
    var t = r.int(1, 9), c = r.int(0, 9), d = r.int(0, 9), n = t * 100 + c * 10 + d, k = r.int(0, 2);
    if (k === 0) return FS('Số gồm ' + t + ' trăm, ' + c + ' chục và ' + d + ' đơn vị viết là:', n, [t * 100 + d * 10 + c, t * 10 + c * 100 + d, n + 100], n + ' = ' + (t * 100) + ' + ' + (c * 10) + ' + ' + d + '.');
    if (k === 1) return F('Viết số ' + n + ' thành tổng các trăm, chục, đơn vị.', (t * 100) + ' + ' + (c * 10) + ' + ' + d, [t + ' + ' + c + ' + ' + d, (t * 100) + ' + ' + c + ' + ' + d, (t * 10) + ' + ' + (c * 10) + ' + ' + d],
      n + ' gồm ' + t + ' trăm, ' + c + ' chục, ' + d + ' đơn vị.');
    var m = r.bool() ? t * 100 + d * 10 + c : n + r.pick([-10, 10, 1, -1, 100]);
    if (m < 100 || m > 999) m = n;
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + n + ' … ' + m, n, m, 'So sánh lần lượt hàng trăm, hàng chục, hàng đơn vị: ' + n + ' ' + dauSS(n, m) + ' ' + m + '.');
  });
  T('l2-do-dai', 2, 'ck2', 1, 'Đề-xi-mét. Mét. Ki-lô-mét', function (r) {
    var k = r.int(0, 3), a = r.int(2, 9);
    if (k === 0) return FS(a + ' m = … dm', a * 10, [a * 100, a, a * 1000], '1 m = 10 dm nên ' + a + ' m = ' + (a * 10) + ' dm.');
    if (k === 1) return FS(a + ' dm = … cm', a * 10, [a * 100, a, a + 10], '1 dm = 10 cm nên ' + a + ' dm = ' + (a * 10) + ' cm.');
    if (k === 2) return FS(a + ' m = … cm', a * 100, [a * 10, a * 1000, a], '1 m = 100 cm nên ' + a + ' m = ' + (a * 100) + ' cm.');
    var b = r.int(1, 9);
    return FS(a + ' m ' + b + ' dm = … dm', a * 10 + b, [a + b, a * 100 + b, (a + b) * 10], a + ' m = ' + (a * 10) + ' dm; ' + (a * 10) + ' + ' + b + ' = ' + (a * 10 + b) + ' (dm).');
  });
  T('l2-cong-1000', 2, 'ck2', 1, 'Phép cộng, phép trừ trong phạm vi 1 000', function (r) {
    if (r.bool()) {
      var a = r.int(105, 650), b = r.int(105, 989 - a);
      chac(a + b <= 999);
      return FS(a + ' + ' + b + ' = …', a + b, [a + b - 10, a + b + 100, a + b + 10], 'Đặt tính thẳng hàng rồi cộng từ phải sang trái: ' + a + ' + ' + b + ' = ' + (a + b) + '.');
    }
    var c = r.int(300, 999), d = r.int(101, c - 100);
    return FS(c + ' − ' + d + ' = …', c - d, [c - d + 10, c - d - 10, c - d + 100], 'Đặt tính thẳng hàng rồi trừ từ phải sang trái: ' + c + ' − ' + d + ' = ' + (c - d) + '.');
  });
  T('l2-tien', 2, 'ck2', 2, 'Tiền Việt Nam', function (r) {         // SGK Toán 2 giới thiệu các tờ 100, 200, 500 và 1 000 đồng
    var gia = r.pick([200, 300, 400, 600, 700, 800]);
    if (r.bool()) return FS(r.pick(TEN) + ' có tờ 1 000 đồng, mua một nhãn vở hết ' + gia + ' đồng. Cô bán hàng trả lại bao nhiêu tiền?', 1000 - gia, [1000 + gia, 1000 - gia + 100, gia],
      so(1000) + ' − ' + gia + ' = ' + (1000 - gia) + ' (đồng).', 'đồng');
    var a = r.pick([1, 2]), b = r.pick([1, 2]), t = 500 + a * 200 + b * 100;
    chac(t < 1000);
    return FS('Một tờ 500 đồng, ' + a + ' tờ 200 đồng và ' + b + ' tờ 100 đồng có tất cả bao nhiêu tiền?', t, [t - 100, t + 100, 500 + a * 200],
      '500 + ' + (a * 200) + ' + ' + (b * 100) + ' = ' + t + ' (đồng).', 'đồng');
  });
  T('l2-van-1000', 2, 'ck2', 3, 'Bài toán có lời văn', function (r) {
    var a = r.int(150, 480), b = r.int(120, 450), noi = r.pick(['Trường Tiểu học Hoà Bình', 'Một trường tiểu học', 'Trường em']);
    chac(a + b <= 999);
    return E(noi + ' có ' + a + ' học sinh nam và ' + b + ' học sinh nữ. Hỏi trường có tất cả bao nhiêu học sinh?',
      ['Số học sinh của trường là: ' + a + ' + ' + b + ' = ' + (a + b) + ' (học sinh).'], (a + b) + ' học sinh', 4);
  });
  T('l2-nc-dem', 2, 'gk1', 4, 'Tư duy – nâng cao', function (r) {
    var a = r.int(10, 60), b = a + r.int(5, 30);
    return FS('Có bao nhiêu số có hai chữ số lớn hơn ' + a + ' và bé hơn ' + b + '?', b - a - 1, [b - a, b - a + 1, b - a - 2], 'Các số đó là ' + (a + 1) + ', ' + (a + 2) + ', …, ' + (b - 1) + ': có ' + (b - 1) + ' − ' + a + ' = ' + (b - a - 1) + ' số.');
  });
  T('l2-nc-tong', 2, 'ck1', 4, 'Tư duy – nâng cao', function (r) {
    var s = r.int(40, 90), x = r.int(3, 9), y = r.int(2, x - 1), tang = r.bool();
    var moi = tang ? s + x - y : s - x + y;
    return FS('Tổng của hai số là ' + s + '. Nếu ' + (tang ? 'tăng' : 'giảm') + ' số hạng thứ nhất ' + x + ' đơn vị và ' + (tang ? 'giảm' : 'tăng') + ' số hạng thứ hai ' + y + ' đơn vị thì tổng mới là bao nhiêu?',
      moi, [s + x + y, s - x - y, s], 'Tổng ' + (tang ? 'tăng ' + x + ' rồi giảm ' + y : 'giảm ' + x + ' rồi tăng ' + y) + ': ' + s + (tang ? ' + ' + x + ' − ' + y : ' − ' + x + ' + ' + y) + ' = ' + moi + '.');
  });

  /* =================================================================== LỚP 3 */
  T('l3-cong-tru-1000', 3, 'gk1', 1, 'Ôn tập phép cộng, phép trừ trong phạm vi 1 000', function (r) {
    if (r.bool()) { var a = r.int(128, 587), b = r.int(124, 998 - a); chac(a + b < 1000); return FS(a + ' + ' + b + ' = …', a + b, [a + b - 10, a + b + 10, a + b - 100], 'Đặt tính rồi tính: ' + a + ' + ' + b + ' = ' + (a + b) + '.'); }
    var c = r.int(400, 999), d = r.int(118, c - 100); return FS(c + ' − ' + d + ' = …', c - d, [c - d + 10, c - d - 10, c - d + 100], 'Đặt tính rồi tính: ' + c + ' − ' + d + ' = ' + (c - d) + ' (thử lại: ' + (c - d) + ' + ' + d + ' = ' + c + ').');
  });
  T('l3-tim-cong-tru', 3, 'gk1', 2, 'Tìm thành phần trong phép cộng, phép trừ', function (r) {
    var a = r.int(120, 480), b = r.int(110, 450), c = a + b, k = r.int(0, 2);
    if (k === 0) return FS('Tìm số thích hợp: … + ' + b + ' = ' + c, a, [c + b, a + 10, a - 100], 'Số hạng = Tổng − Số hạng kia: ' + c + ' − ' + b + ' = ' + a + '.');
    if (k === 1) return FS('Tìm số thích hợp: … − ' + b + ' = ' + a, c, [a - b > 0 ? a - b : c + 10, c - 10, c + 100], 'Số bị trừ = Hiệu + Số trừ: ' + a + ' + ' + b + ' = ' + c + '.');
    return FS('Tìm số thích hợp: ' + c + ' − … = ' + a, b, [c + a, b + 10, b - 10], 'Số trừ = Số bị trừ − Hiệu: ' + c + ' − ' + a + ' = ' + b + '.');
  });
  T('l3-bang-nhan', 3, 'gk1', 1, 'Bảng nhân 6, 7, 8, 9', function (r) {
    var a = r.int(3, 9), b = r.int(2, 9);
    if (a < 6 && r.bool(0.7)) a = r.int(6, 9);
    return FS(a + ' × ' + b + ' = …', a * b, [a * b + a, a * b - b, a * (b + 1) - 1], 'Theo bảng nhân ' + a + ': ' + a + ' × ' + b + ' = ' + (a * b) + '.');
  });
  T('l3-bang-chia', 3, 'gk1', 1, 'Bảng chia 6, 7, 8, 9', function (r) {
    var a = r.int(6, 9), q = r.int(2, 9), c = a * q;
    return FS(c + ' : ' + a + ' = …', q, [q + 1, q - 1, a], 'Vì ' + a + ' × ' + q + ' = ' + c + ' nên ' + c + ' : ' + a + ' = ' + q + '.');
  });
  T('l3-tim-nhan-chia', 3, 'gk1', 2, 'Tìm thành phần trong phép nhân, phép chia', function (r) {
    var a = r.int(3, 9), b = r.int(3, 9), c = a * b, k = r.int(0, 2);
    if (k === 0) return FS('Tìm số thích hợp: … × ' + a + ' = ' + c, b, [c - a, b + 1, c + a], 'Thừa số = Tích : Thừa số kia: ' + c + ' : ' + a + ' = ' + b + '.');
    if (k === 1) return FS('Tìm số thích hợp: … : ' + a + ' = ' + b, c, [b - a > 0 ? b - a : c + a, c + a, c - a], 'Số bị chia = Thương × Số chia: ' + b + ' × ' + a + ' = ' + c + '.');
    return FS('Tìm số thích hợp: ' + c + ' : … = ' + b, a, [a + 1, c - b, a - 1], 'Số chia = Số bị chia : Thương: ' + c + ' : ' + b + ' = ' + a + '.');
  });
  T('l3-mot-phan', 3, 'gk1', 1, 'Một phần mấy', function (r) {
    var n = r.int(2, 9), q = r.int(2, 9), m = n * q, v = r.pick([['kg gạo', 'kg'], ['quả cam', 'quả'], ['m vải', 'm'], ['l nước', 'l']]);
    return FS('1/' + n + ' của ' + m + ' ' + v[0] + ' là bao nhiêu?', q, [m - q, q + 1, q * 2], 'Muốn tìm 1/' + n + ' của ' + m + ' ta lấy ' + m + ' : ' + n + ' = ' + q + ' (' + v[1] + ').', v[1]);
  });
  T('l3-duong-kinh', 3, 'gk1', 1, 'Hình tròn, tâm, bán kính, đường kính', function (r) {
    var bk = r.int(2, 9);
    if (r.bool()) return FS('Hình tròn tâm O có bán kính ' + bk + ' cm. Đường kính của hình tròn đó dài bao nhiêu xăng-ti-mét?', bk * 2, [bk, bk + 2, bk * 4], 'Đường kính = 2 × bán kính = ' + bk + ' × 2 = ' + (bk * 2) + ' (cm).', 'cm');
    return FS('Hình tròn tâm O có đường kính ' + (bk * 2) + ' cm. Bán kính của hình tròn đó dài bao nhiêu xăng-ti-mét?', bk, [bk * 4, bk * 2, bk + 2], 'Bán kính bằng một nửa đường kính: ' + (bk * 2) + ' : 2 = ' + bk + ' (cm).', 'cm');
  });
  T('l3-nhan-2cs', 3, 'ck1', 1, 'Nhân số có hai chữ số với số có một chữ số', function (r) {
    var b = r.int(2, 6), a = r.int(11, Math.floor(99 / b));
    chac(a * b <= 99);
    return FS(a + ' × ' + b + ' = …', a * b, [a * b - 10, a * b + b, a + b], 'Nhân từ phải sang trái: ' + a + ' × ' + b + ' = ' + (a * b) + '.');
  });
  T('l3-gap-giam', 3, 'ck1', 2, 'Gấp, giảm một số lần', function (r) {
    var n = r.int(2, 9), a = r.int(4, 12);
    if (r.bool()) return FS('Gấp ' + a + ' lên ' + n + ' lần thì được bao nhiêu?', a * n, [a + n, a * n + n, a * (n + 1)], 'Gấp ' + a + ' lên ' + n + ' lần: ' + a + ' × ' + n + ' = ' + (a * n) + '.');
    var m = a * n;
    return FS('Giảm ' + m + ' đi ' + n + ' lần thì được bao nhiêu?', a, [m - n, a + 1, m + n], 'Giảm ' + m + ' đi ' + n + ' lần: ' + m + ' : ' + n + ' = ' + a + '.');
  });
  T('l3-chia-du', 3, 'ck1', 2, 'Phép chia hết và phép chia có dư', function (r) {
    var b = r.int(3, 9), q = r.int(3, 9), du = r.int(1, b - 1), a = b * q + du;
    chac(du < b && q * b + du === a);
    if (r.bool()) return F(a + ' : ' + b + ' = …', q + ' (dư ' + du + ')', [(q + 1) + ' (dư ' + (b - du) + ')', q + ' (dư ' + (du + 1 < b ? du + 1 : du - 1) + ')', (q - 1) + ' (dư ' + (du + b) + ')'],
      b + ' × ' + q + ' = ' + (b * q) + '; ' + a + ' − ' + (b * q) + ' = ' + du + '. Vậy ' + a + ' : ' + b + ' = ' + q + ' (dư ' + du + '); số dư ' + du + ' < ' + b + '.');
    return FS('Số dư của phép chia ' + a + ' : ' + b + ' là bao nhiêu?', du, [q, du + 1, b], a + ' : ' + b + ' = ' + q + ' (dư ' + du + ').');
  });
  T('l3-chia-2cs', 3, 'ck1', 1, 'Chia số có hai chữ số cho số có một chữ số', function (r) {
    var b = r.int(2, 6), q = r.int(11, Math.floor(99 / b)), a = b * q;
    return FS(a + ' : ' + b + ' = …', q, [q + 1, q - 10, a - b], 'Chia từ trái sang phải: ' + a + ' : ' + b + ' = ' + q + ' (thử lại: ' + q + ' × ' + b + ' = ' + a + ').');
  });
  T('l3-don-vi', 3, 'ck1', 1, 'Mi-li-mét, gam, mi-li-lít', function (r) {
    var k = r.int(0, 4), a = r.int(2, 9);
    if (k === 0) return FS(a + ' cm = … mm', a * 10, [a * 100, a, a * 1000], '1 cm = 10 mm nên ' + a + ' cm = ' + (a * 10) + ' mm.');
    if (k === 1) return FS(a + ' kg = … g', a * 1000, [a * 100, a * 10, a], '1 kg = 1 000 g nên ' + a + ' kg = ' + so(a * 1000) + ' g.');
    if (k === 2) return FS(a + ' l = … ml', a * 1000, [a * 100, a * 10, a], '1 l = 1 000 ml nên ' + a + ' l = ' + so(a * 1000) + ' ml.');
    if (k === 3) return FS(a + ' m = … mm', a * 1000, [a * 100, a * 10, a], '1 m = 1 000 mm nên ' + a + ' m = ' + so(a * 1000) + ' mm.');
    var b = r.int(100, 900);
    return FS('1 kg − ' + b + ' g = … g', 1000 - b, [b, 1000 + b, 100 - b > 0 ? 100 - b : 1000 - b + 100], '1 kg = 1 000 g; 1 000 − ' + b + ' = ' + (1000 - b) + ' (g).', 'g');
  });
  T('l3-nhan-3cs', 3, 'ck1', 1, 'Nhân số có ba chữ số với số có một chữ số', function (r) {
    var b = r.int(2, 8), a = r.int(101, Math.floor(999 / b));
    chac(a * b <= 999);
    return FS(a + ' × ' + b + ' = …', a * b, [a * b - 10, a * b + 100, a * b + b], a + ' × ' + b + ' = ' + (a * b) + '.');
  });
  T('l3-chia-3cs', 3, 'ck1', 2, 'Chia số có ba chữ số cho số có một chữ số', function (r) {
    var b = r.int(2, 9), q = r.int(Math.ceil(100 / b), Math.floor(999 / b)), du = r.bool(0.35) ? r.int(1, b - 1) : 0, a = b * q + du;
    if (a > 999) { du = 0; a = b * q; }
    chac(a >= 100 && a <= 999 && du < b);
    if (du) return F(a + ' : ' + b + ' = …', q + ' (dư ' + du + ')', [q + ' (dư ' + (du + 1 < b ? du + 1 : 0) + ')', (q + 1) + ' (dư ' + du + ')', (q - 1) + ' (dư ' + du + ')'],
      a + ' : ' + b + ' = ' + q + ' (dư ' + du + ') vì ' + q + ' × ' + b + ' + ' + du + ' = ' + a + '.');
    return FS(a + ' : ' + b + ' = …', q, [q + 1, q - 1, q + 10], a + ' : ' + b + ' = ' + q + ' (thử lại: ' + q + ' × ' + b + ' = ' + a + ').');
  });
  T('l3-bieu-thuc', 3, 'ck1', 2, 'Biểu thức số. Tính giá trị của biểu thức số', function (r) {
    var k = r.int(0, 3), a = r.int(20, 90), b = r.int(2, 9), c = r.int(2, 9);
    if (k === 0) return FS('Tính giá trị biểu thức: ' + a + ' + ' + b + ' × ' + c, a + b * c, [(a + b) * c, a + b + c, a * c + b], 'Nhân trước, cộng sau: ' + b + ' × ' + c + ' = ' + (b * c) + '; ' + a + ' + ' + (b * c) + ' = ' + (a + b * c) + '.');
    if (k === 1) { var x = r.int(2, 9), y = r.int(2, 9); return FS('Tính giá trị biểu thức: (' + x + ' + ' + y + ') × ' + c, (x + y) * c, [x + y * c, (x + y) + c, x * c + y], 'Tính trong ngoặc trước: ' + x + ' + ' + y + ' = ' + (x + y) + '; ' + (x + y) + ' × ' + c + ' = ' + ((x + y) * c) + '.'); }
    if (k === 2) { var q = r.int(2, 9), m = q * c; chac(a - q >= 0); return FS('Tính giá trị biểu thức: ' + a + ' − ' + m + ' : ' + c, a - q, [Math.floor((a - m) / c) > 0 && (a - m) % c === 0 ? (a - m) / c : a - q + 1, a - m > 0 ? a - m : a + q, a + q], 'Chia trước, trừ sau: ' + m + ' : ' + c + ' = ' + q + '; ' + a + ' − ' + q + ' = ' + (a - q) + '.'); }
    var d = r.int(10, 60), e = r.int(5, d); return FS('Tính giá trị biểu thức: ' + a + ' + ' + d + ' − ' + e, a + d - e, [a + d + e, a - d + e > 0 ? a - d + e : a + d - e + 10, a + d - e + 1], 'Biểu thức chỉ có cộng, trừ: tính từ trái sang phải: ' + a + ' + ' + d + ' = ' + (a + d) + '; ' + (a + d) + ' − ' + e + ' = ' + (a + d - e) + '.');
  });
  T('l3-gap-may-lan', 3, 'ck1', 2, 'So sánh số lớn gấp mấy lần số bé', function (r) {
    var b = r.int(3, 12), k = r.int(2, 9), a = b * k;
    return FS(a + ' gấp mấy lần ' + b + '?', k, [a - b, k + 1, a + b], 'Lấy số lớn chia cho số bé: ' + a + ' : ' + b + ' = ' + k + '. Vậy ' + a + ' gấp ' + k + ' lần ' + b + '.');
  });
  T('l3-hai-buoc', 3, 'ck1', 3, 'Bài toán giải bằng hai bước tính', function (r) {
    var k = r.int(0, 2), t = r.pick(TEN);
    if (k === 0) {
      var a = r.int(12, 40), n = r.int(2, 4);
      return E('Thùng thứ nhất có ' + a + ' l dầu, thùng thứ hai có số dầu gấp ' + n + ' lần thùng thứ nhất. Hỏi cả hai thùng có bao nhiêu lít dầu?',
        ['Thùng thứ hai có: ' + a + ' × ' + n + ' = ' + (a * n) + ' (l).', 'Cả hai thùng có: ' + a + ' + ' + (a * n) + ' = ' + (a + a * n) + ' (l).'], (a + a * n) + ' l dầu', 5);
    }
    if (k === 1) {
      var n2 = r.int(3, 6), q = r.int(6, 15), m = n2 * q, cho = r.int(2, q - 1);
      return E(t + ' có ' + m + ' viên bi, ' + t + ' chia đều vào ' + n2 + ' túi rồi cho bạn ' + cho + ' viên bi ở một túi. Hỏi túi đó còn lại bao nhiêu viên bi?',
        ['Mỗi túi có: ' + m + ' : ' + n2 + ' = ' + q + ' (viên bi).', 'Túi đó còn lại: ' + q + ' − ' + cho + ' = ' + (q - cho) + ' (viên bi).'], (q - cho) + ' viên bi', 5);
    }
    var tong = r.int(150, 400), ban = r.int(40, 120), them = r.int(30, 90);
    chac(tong - ban > 0);
    return E('Một cửa hàng có ' + tong + ' kg gạo. Buổi sáng bán được ' + ban + ' kg, buổi chiều cửa hàng nhập thêm ' + them + ' kg. Hỏi cuối ngày cửa hàng có bao nhiêu ki-lô-gam gạo?',
      ['Sau buổi sáng còn: ' + tong + ' − ' + ban + ' = ' + (tong - ban) + ' (kg).', 'Cuối ngày có: ' + (tong - ban) + ' + ' + them + ' = ' + (tong - ban + them) + ' (kg).'], (tong - ban + them) + ' kg gạo', 5);
  });
  T('l3-so4cs', 3, 'gk2', 1, 'Các số có bốn chữ số. Số 10 000', function (r) {
    var n = r.int(1000, 9999), k = r.int(0, 2);
    var s = String(n), c = [+s[0], +s[1], +s[2], +s[3]];
    if (k === 0) return F('Viết số ' + so(n) + ' thành tổng các nghìn, trăm, chục, đơn vị.', so(c[0] * 1000) + ' + ' + (c[1] * 100) + ' + ' + (c[2] * 10) + ' + ' + c[3],
      [c[0] + ' + ' + c[1] + ' + ' + c[2] + ' + ' + c[3], so(c[0] * 1000) + ' + ' + (c[1] * 10) + ' + ' + (c[2] * 100) + ' + ' + c[3], (c[0] * 100) + ' + ' + (c[1] * 100) + ' + ' + (c[2] * 10) + ' + ' + c[3]],
      so(n) + ' gồm ' + c[0] + ' nghìn, ' + c[1] + ' trăm, ' + c[2] + ' chục, ' + c[3] + ' đơn vị.');
    if (k === 1) { var m = n + r.pick([-100, 100, -10, 10, 1000, -1000, 1]); if (m < 1000 || m > 9999) m = n + 1; if (m > 9999) m = n - 1; return FDau('Điền dấu >, <, = vào chỗ chấm: ' + so(n) + ' … ' + so(m), n, m, 'So sánh từ hàng nghìn: ' + so(n) + ' ' + dauSS(n, m) + ' ' + so(m) + '.'); }
    return FS('Số liền sau của ' + so(n === 9999 ? 9998 : n) + ' là:', (n === 9999 ? 9998 : n) + 1, [(n === 9999 ? 9998 : n) - 1, (n === 9999 ? 9998 : n) + 10, (n === 9999 ? 9998 : n) + 100], 'Thêm 1 đơn vị.');
  });
  T('l3-la-ma', 3, 'gk2', 1, 'Làm quen với chữ số La Mã', function (r) {
    var n = r.int(1, 20);
    if (r.bool()) return F('Số ' + LA_MA[n] + ' viết bằng chữ số La Mã có giá trị là bao nhiêu?', n, nhieuChu(String(n), [n + 1, n === 4 || n === 9 || n === 14 || n === 19 ? n + 2 : n - 1, n + 5 > 20 ? n - 5 : n + 5].map(String)),
      'I = 1, V = 5, X = 10; chữ số I đứng trước V hoặc X thì bớt đi 1. ' + LA_MA[n] + ' = ' + n + '.');
    return F('Viết số ' + n + ' bằng chữ số La Mã.', LA_MA[n], nhieuChu(LA_MA[n], [LA_MA[n % 20 + 1], LA_MA[n > 1 ? n - 1 : 2], n === 4 ? 'IIII' : n === 9 ? 'VIIII' : LA_MA[n > 10 ? n - 10 : n + 10]]),
      n + ' viết bằng chữ số La Mã là ' + LA_MA[n] + '.');
  });
  T('l3-lam-tron', 3, 'gk2', 1, 'Làm tròn số đến hàng chục, hàng trăm', function (r) {
    var n = r.int(1001, 9989), tram = r.bool();
    var b = tram ? 100 : 10, d = Math.round(n / b) * b;
    if (n % b === b / 2) d = n + b / 2;
    chac(d % b === 0);
    return FS('Làm tròn số ' + so(n) + ' đến hàng ' + (tram ? 'trăm' : 'chục') + ' ta được số nào?', d, [Math.floor(n / b) * b === d ? Math.ceil(n / b) * b : Math.floor(n / b) * b, tram ? Math.round(n / 10) * 10 : Math.round(n / 100) * 100, Math.round(n / 1000) * 1000],
      'Chữ số hàng ' + (tram ? 'chục' : 'đơn vị') + ' là ' + (tram ? Math.floor(n / 10) % 10 : n % 10) + (((tram ? Math.floor(n / 10) % 10 : n % 10) >= 5) ? ' ≥ 5 nên làm tròn lên: ' : ' < 5 nên làm tròn xuống: ') + so(d) + '.');
  });
  T('l3-chu-vi', 3, 'gk2', 2, 'Chu vi hình chữ nhật, hình vuông', function (r) {
    if (r.bool()) { var d = r.int(6, 25), w = r.int(2, d - 1); return FS('Một hình chữ nhật có chiều dài ' + d + ' cm, chiều rộng ' + w + ' cm. Chu vi hình chữ nhật đó là:', (d + w) * 2, [d + w, d * w, d * 2 + w], 'Chu vi = (dài + rộng) × 2 = (' + d + ' + ' + w + ') × 2 = ' + ((d + w) * 2) + ' (cm).', 'cm'); }
    var a = r.int(3, 25); return FS('Một hình vuông có cạnh ' + a + ' cm. Chu vi hình vuông đó là:', a * 4, [a * a, a * 2, a + 4], 'Chu vi = cạnh × 4 = ' + a + ' × 4 = ' + (a * 4) + ' (cm).', 'cm');
  });
  T('l3-dien-tich', 3, 'gk2', 2, 'Diện tích hình chữ nhật, hình vuông', function (r) {
    if (r.bool()) { var d = r.int(5, 15), w = r.int(2, d - 1); return FS('Một hình chữ nhật có chiều dài ' + d + ' cm, chiều rộng ' + w + ' cm. Diện tích hình chữ nhật đó là:', d * w, [(d + w) * 2, d + w, d * w + 1], 'Diện tích = dài × rộng = ' + d + ' × ' + w + ' = ' + (d * w) + ' (cm²).', 'cm²'); }
    var a = r.int(3, 12); return FS('Một hình vuông có cạnh ' + a + ' cm. Diện tích hình vuông đó là:', a * a, [a * 4, a * 2, a * a + a], 'Diện tích = cạnh × cạnh = ' + a + ' × ' + a + ' = ' + (a * a) + ' (cm²).', 'cm²');
  });
  T('l3-cv-dt-van', 3, 'gk2', 3, 'Chu vi, diện tích một số hình phẳng', function (r) {
    var dm = r.int(1, 3), w = r.int(3, 9), d = dm * 10;
    chac(d > w);
    return E('Một tấm bìa hình chữ nhật có chiều dài ' + dm + ' dm, chiều rộng ' + w + ' cm. Tính diện tích tấm bìa đó.',
      ['Đổi ' + dm + ' dm = ' + d + ' cm.', 'Diện tích tấm bìa là: ' + d + ' × ' + w + ' = ' + (d * w) + ' (cm²).'], (d * w) + ' cm²', 5);
  });
  T('l3-cong-tru-10000', 3, 'gk2', 1, 'Phép cộng, phép trừ trong phạm vi 10 000', function (r) {
    if (r.bool()) { var a = r.int(1205, 6500), b = r.int(1105, 9990 - a); return FS(so(a) + ' + ' + so(b) + ' = …', a + b, [a + b - 100, a + b + 10, a + b - 1000], 'Đặt tính thẳng hàng: ' + so(a) + ' + ' + so(b) + ' = ' + so(a + b) + '.'); }
    var c = r.int(3000, 9999), d = r.int(1001, c - 500); return FS(so(c) + ' − ' + so(d) + ' = …', c - d, [c - d + 100, c - d - 10, c - d + 1000], 'Đặt tính thẳng hàng: ' + so(c) + ' − ' + so(d) + ' = ' + so(c - d) + '.');
  });
  T('l3-nhan-chia-4cs', 3, 'gk2', 2, 'Nhân, chia số có bốn chữ số với số có một chữ số', function (r) {
    var b = r.int(2, 5);
    if (r.bool()) { var a = r.int(1012, Math.floor(9999 / b)); return FS(so(a) + ' × ' + b + ' = …', a * b, [a * b - 100, a * b + b, a * b + 1000], so(a) + ' × ' + b + ' = ' + so(a * b) + '.'); }
    var q = r.int(Math.ceil(1000 / b), Math.floor(9999 / b)), c = q * b;
    return FS(so(c) + ' : ' + b + ' = …', q, [q + 1, q - 10, q + 100], so(c) + ' : ' + b + ' = ' + so(q) + ' (thử lại: ' + so(q) + ' × ' + b + ' = ' + so(c) + ').');
  });
  T('l3-so5cs', 3, 'ck2', 1, 'Các số có năm chữ số. Số 100 000', function (r) {
    var n = r.int(10000, 99999), s = String(n), i = r.int(0, 4), hang = ['chục nghìn', 'nghìn', 'trăm', 'chục', 'đơn vị'][i], gt = +s[i] * Math.pow(10, 4 - i);
    if (+s[i] === 0) return FS('Số lớn nhất có năm chữ số là số nào?', 99999, [10000, 99990, 90000], 'Số lớn nhất có năm chữ số là 99 999.');
    return FS('Trong số ' + so(n) + ', chữ số ' + s[i] + ' ở hàng ' + hang + ' có giá trị là bao nhiêu?', gt, [+s[i], gt * 10, gt / 10 >= 1 ? gt / 10 : gt + 1], 'Chữ số ' + s[i] + ' ở hàng ' + hang + ' nên có giá trị ' + so(gt) + '.');
  });
  T('l3-lam-tron-nghin', 3, 'ck2', 2, 'Làm tròn số đến hàng nghìn, hàng chục nghìn', function (r) {
    var n = r.int(10001, 99499), chucNghin = r.bool(0.4), b = chucNghin ? 10000 : 1000, d = Math.round(n / b) * b;
    if (n % b === b / 2) d = n + b / 2;
    return FS('Làm tròn số ' + so(n) + ' đến hàng ' + (chucNghin ? 'chục nghìn' : 'nghìn') + ':', d, [Math.floor(n / b) * b === d ? Math.ceil(n / b) * b : Math.floor(n / b) * b, Math.round(n / 100) * 100, chucNghin ? Math.round(n / 1000) * 1000 : Math.round(n / 10000) * 10000],
      'Nhìn chữ số ngay sau hàng cần làm tròn: ' + (Math.floor(n / (b / 10)) % 10) + ((Math.floor(n / (b / 10)) % 10) >= 5 ? ' ≥ 5 nên làm tròn lên' : ' < 5 nên làm tròn xuống') + ': ' + so(d) + '.');
  });
  T('l3-cong-tru-100000', 3, 'ck2', 1, 'Phép cộng, phép trừ trong phạm vi 100 000', function (r) {
    if (r.bool()) { var a = r.int(12000, 60000), b = r.int(10000, 99999 - a); return FS(so(a) + ' + ' + so(b) + ' = …', a + b, [a + b - 1000, a + b + 100, a + b - 10000], so(a) + ' + ' + so(b) + ' = ' + so(a + b) + '.'); }
    var c = r.int(40000, 99999), d = r.int(10000, c - 5000); return FS(so(c) + ' − ' + so(d) + ' = …', c - d, [c - d + 1000, c - d - 100, c - d + 10000], so(c) + ' − ' + so(d) + ' = ' + so(c - d) + '.');
  });
  T('l3-thang', 3, 'ck2', 1, 'Tháng – năm', function (r) {
    var NG = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], t = r.int(1, 12);
    if (t === 2) return F('Tháng 2 có bao nhiêu ngày?', '28 hoặc 29 ngày', ['30 ngày', '31 ngày', '27 ngày'], 'Tháng 2 có 28 ngày (năm nhuận có 29 ngày).');
    if (r.bool()) return F('Tháng ' + t + ' có bao nhiêu ngày?', NG[t - 1] + ' ngày', [(NG[t - 1] === 31 ? 30 : 31) + ' ngày', '28 ngày', '29 ngày'], 'Các tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; tháng 4, 6, 9, 11 có 30 ngày.');
    var thu = r.int(0, 6), tSau = t % 12 + 1, j = (thu + 1) % 7;
    return F('Ngày ' + NG[t - 1] + ' tháng ' + t + ' là ' + THU[thu] + '. Ngày 1 tháng ' + tSau + ' là thứ mấy?', THU[j].replace(/^t/, 'T'), nhieuChu(THU[j].replace(/^t/, 'T'), [THU[(j + 1) % 7], THU[thu], THU[(j + 2) % 7]].map(function (x) { return x.replace(/^t/, 'T'); })),
      'Tháng ' + t + ' có ' + NG[t - 1] + ' ngày nên ngày 1 tháng ' + tSau + ' là ngày liền sau: ' + THU[j] + '.');
  });
  T('l3-dong-ho', 3, 'ck2', 1, 'Xem đồng hồ', function (r) {
    var h = r.int(2, 11), p = r.pick([5, 10, 15, 20]);
    return F(h + ' giờ kém ' + p + ' phút còn gọi là mấy giờ?', (h - 1) + ' giờ ' + (60 - p) + ' phút', [h + ' giờ ' + p + ' phút', (h - 1) + ' giờ ' + p + ' phút', h + ' giờ ' + (60 - p) + ' phút'],
      h + ' giờ kém ' + p + ' phút nghĩa là còn ' + p + ' phút nữa thì đến ' + h + ' giờ: ' + (h - 1) + ' giờ ' + (60 - p) + ' phút.');
  });
  T('l3-tien', 3, 'ck2', 2, 'Tiền Việt Nam', function (r) {
    var gia = r.pick([12000, 15000, 18000, 23000, 35000, 42000]), dua = gia < 20000 ? 20000 : 50000;
    var mon = r.pick(['một hộp bút', 'một quyển truyện', 'một quả bóng', 'một hộp màu']);
    return FS('Mẹ mua ' + mon + ' giá ' + so(gia) + ' đồng và đưa cô bán hàng tờ ' + so(dua) + ' đồng. Cô bán hàng phải trả lại mẹ bao nhiêu tiền?', dua - gia, [dua + gia, dua - gia + 1000, gia - 10000 > 0 ? gia - 10000 : dua - gia - 1000],
      so(dua) + ' − ' + so(gia) + ' = ' + so(dua - gia) + ' (đồng).', 'đồng');
  });
  T('l3-nhan-chia-5cs', 3, 'ck2', 2, 'Nhân, chia số có năm chữ số với số có một chữ số', function (r) {
    var b = r.int(2, 4);
    if (r.bool()) { var a = r.int(10120, Math.floor(99999 / b)); return FS(so(a) + ' × ' + b + ' = …', a * b, [a * b - 1000, a * b + b, a * b + 100], so(a) + ' × ' + b + ' = ' + so(a * b) + '.'); }
    var q = r.int(Math.ceil(10000 / b), Math.floor(99999 / b)), c = q * b;
    return FS(so(c) + ' : ' + b + ' = …', q, [q + 1, q - 100, q + 1000], so(c) + ' : ' + b + ' = ' + so(q) + '.');
  });
  T('l3-nc-tim-x', 3, 'ck1', 4, 'Tư duy – nâng cao', function (r) {
    var a = r.int(3, 9), x = r.int(4, 12), b = r.int(10, 60), c = x * a + b;
    return FS('Tìm số thích hợp: … × ' + a + ' + ' + b + ' = ' + c, x, [c - b, x + 1, (c + b) / a === Math.round((c + b) / a) ? (c + b) / a : x + 2], '… × ' + a + ' = ' + c + ' − ' + b + ' = ' + (c - b) + '; số cần tìm: ' + (c - b) + ' : ' + a + ' = ' + x + '.');
  });
  T('l3-nc-chia-du', 3, 'ck1', 4, 'Tư duy – nâng cao', function (r) {
    var b = r.int(4, 9), q = r.int(5, 15), du = b - 1, a = q * b + du;
    return FS('Trong một phép chia có số chia là ' + b + ', thương là ' + q + ' và số dư là số dư lớn nhất có thể. Số bị chia là bao nhiêu?', a, [q * b, q * b + b, q * b + 1],
      'Số dư lớn nhất bé hơn ' + b + ' là ' + du + '. Số bị chia = ' + q + ' × ' + b + ' + ' + du + ' = ' + a + '.');
  });
  T('l3-nc-tuoi', 3, 'ck1', 4, 'Tư duy – nâng cao', function (r) {
    var con = r.int(5, 10), k = r.int(3, 5), me = con * k, sau = r.int(2, 6);
    return E('Năm nay con ' + con + ' tuổi, tuổi mẹ gấp ' + k + ' lần tuổi con. Hỏi ' + sau + ' năm nữa mẹ hơn con bao nhiêu tuổi?',
      ['Tuổi mẹ năm nay: ' + con + ' × ' + k + ' = ' + me + ' (tuổi).', 'Mẹ hơn con: ' + me + ' − ' + con + ' = ' + (me - con) + ' (tuổi).', 'Hiệu số tuổi không đổi theo thời gian nên ' + sau + ' năm nữa mẹ vẫn hơn con ' + (me - con) + ' tuổi.'], (me - con) + ' tuổi', 6);
  });

  /* =================================================================== LỚP 4 */
  T('l4-chan-le', 4, 'gk1', 1, 'Số chẵn, số lẻ', function (r) {
    var ds = r.tron([r.int(100, 999) * 2, r.int(100, 999) * 2, r.int(100, 999) * 2 + 1, r.int(100, 999) * 2]);
    var le = ds.filter(function (x) { return x % 2 === 1; })[0];
    if (r.bool()) return F('Trong các số ' + ds.map(so).join('; ') + ', số nào là số lẻ?', so(le), ds.filter(function (x) { return x !== le; }).map(so), 'Số lẻ có chữ số tận cùng là 1, 3, 5, 7, 9: ' + so(le) + '.');
    var n = r.int(4, 6), chan = r.bool();
    var d = chan ? Math.pow(10, n) - 2 : Math.pow(10, n - 1) + 1;
    return FS('Số ' + (chan ? 'chẵn lớn nhất' : 'lẻ bé nhất') + ' có ' + n + ' chữ số là số nào?', d, chan ? [Math.pow(10, n) - 1, Math.pow(10, n) - 10, Math.pow(10, n - 1) * 9] : [Math.pow(10, n - 1), Math.pow(10, n - 1) + 3, Math.pow(10, n - 1) - 1],
      chan ? 'Số lớn nhất có ' + n + ' chữ số là ' + so(Math.pow(10, n) - 1) + ' (lẻ); số chẵn liền trước là ' + so(d) + '.' : 'Số bé nhất có ' + n + ' chữ số là ' + so(Math.pow(10, n - 1)) + ' (chẵn); số lẻ liền sau là ' + so(d) + '.');
  });
  T('l4-bieu-thuc-chu', 4, 'gk1', 2, 'Biểu thức chứa chữ', function (r) {
    var a = r.int(3, 12), k = r.int(0, 2), b = r.int(10, 90), c = r.int(2, 9);
    if (k === 0) return FS('Tính giá trị của biểu thức ' + b + ' + a × ' + c + ' với a = ' + a + '.', b + a * c, [(b + a) * c, b + a + c, b * c + a], 'Thay a = ' + a + ': ' + b + ' + ' + a + ' × ' + c + ' = ' + b + ' + ' + (a * c) + ' = ' + (b + a * c) + '.');
    if (k === 1) { var m = a * c + r.int(1, 50); return FS('Tính giá trị của biểu thức ' + m + ' − a × ' + c + ' với a = ' + a + '.', m - a * c, [(m - a) * c > 0 ? (m - a) * c : m + a * c, m - a - c, m - a * c + 1], 'Thay a = ' + a + ': ' + m + ' − ' + (a * c) + ' = ' + (m - a * c) + '.'); }
    var x = r.int(20, 80), y = r.int(5, 19);
    return FS('Với m = ' + x + ', n = ' + y + ', giá trị của biểu thức (m + n) × 2 là:', (x + y) * 2, [x + y * 2, (x - y) * 2, x + y + 2], '(' + x + ' + ' + y + ') × 2 = ' + (x + y) + ' × 2 = ' + ((x + y) * 2) + '.');
  });
  T('l4-gia-tri-cs', 4, 'gk1', 1, 'Hàng và lớp', function (r) {
    var n = r.int(1000000, 99999999), s = String(n), i = r.int(0, s.length - 4);
    var hangTen = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu'], vt = s.length - 1 - i, gt = +s[i] * Math.pow(10, vt);
    if (+s[i] === 0) { s = s.slice(0, i) + '7' + s.slice(i + 1); n = +s; gt = 7 * Math.pow(10, vt); }
    return FS('Trong số ' + so(n) + ', chữ số ' + s[i] + ' thuộc hàng ' + hangTen[vt] + ' có giá trị là:', gt, [+s[i], gt * 10, gt / 10 >= 1 ? gt / 10 : gt + 1], 'Chữ số ' + s[i] + ' ở hàng ' + hangTen[vt] + ' có giá trị ' + so(gt) + '.');
  });
  T('l4-doc-so', 4, 'gk1', 1, 'Các số trong phạm vi lớp triệu', function (r) {
    var tr = r.int(1, 9), tn = r.int(0, 9), ng = r.int(1, 9), ch = r.int(1, 9), n = tr * 1000000 + tn * 100000 + ng * 1000 + ch * 10;
    return FS('Số gồm ' + tr + ' triệu, ' + tn + ' trăm nghìn, ' + ng + ' nghìn và ' + ch + ' chục viết là:', n, [tr * 1000000 + tn * 10000 + ng * 1000 + ch * 10, tr * 1000000 + tn * 100000 + ng * 100 + ch * 10, tr * 100000 + tn * 10000 + ng * 1000 + ch],
      'Viết các chữ số theo từng hàng (hàng nào thiếu viết 0): ' + so(n) + '.');
  });
  T('l4-lam-tron', 4, 'gk1', 1, 'Làm tròn số đến hàng trăm nghìn', function (r) {
    var n = r.int(1000000, 9899999), b = 100000, d = Math.round(n / b) * b;
    if (n % b === b / 2) d = n + b / 2;
    return FS('Làm tròn số ' + so(n) + ' đến hàng trăm nghìn ta được:', d, [Math.floor(n / b) * b === d ? Math.ceil(n / b) * b : Math.floor(n / b) * b, Math.round(n / 1000000) * 1000000, Math.round(n / 10000) * 10000],
      'Chữ số hàng chục nghìn là ' + (Math.floor(n / 10000) % 10) + ((Math.floor(n / 10000) % 10) >= 5 ? ' ≥ 5 nên làm tròn lên: ' : ' < 5 nên làm tròn xuống: ') + so(d) + '.');
  });
  T('l4-ss-nhieu-cs', 4, 'gk1', 1, 'So sánh các số có nhiều chữ số', function (r) {
    var a = r.int(100000, 9999999), b = r.bool(0.5) ? a + r.pick([-1000, 1000, -100000, 100000, 10, -10]) : r.int(100000, 9999999);
    if (b < 0) b = a + 1;
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + so(a) + ' … ' + so(b), a, b, 'Số nào nhiều chữ số hơn thì lớn hơn; cùng số chữ số thì so từng hàng từ trái sang phải: ' + so(a) + ' ' + dauSS(a, b) + ' ' + so(b) + '.');
  });
  T('l4-don-vi', 4, 'gk1', 1, 'Yến, tạ, tấn; dm², m², mm²; giây, thế kỉ', function (r) {
    var k = r.int(0, 6), a = r.int(2, 9), b = r.int(1, 9);
    if (k === 0) return FS(a + ' tạ = … kg', a * 100, [a * 10, a * 1000, a], '1 tạ = 100 kg nên ' + a + ' tạ = ' + (a * 100) + ' kg.');
    if (k === 1) return FS(a + ' tấn ' + b + ' tạ = … kg', a * 1000 + b * 100, [a * 1000 + b * 10, a * 100 + b * 10, a * 1000 + b], a + ' tấn = ' + so(a * 1000) + ' kg; ' + b + ' tạ = ' + (b * 100) + ' kg; cộng lại ' + so(a * 1000 + b * 100) + ' kg.');
    if (k === 2) return FS(a + ' yến = … kg', a * 10, [a * 100, a, a * 1000], '1 yến = 10 kg nên ' + a + ' yến = ' + (a * 10) + ' kg.');
    if (k === 3) return FS(a + ' m² = … dm²', a * 100, [a * 10, a * 1000, a * 10000], '1 m² = 100 dm² nên ' + a + ' m² = ' + (a * 100) + ' dm².');
    if (k === 4) return FS(a + ' dm² = … cm²', a * 100, [a * 10, a * 1000, a], '1 dm² = 100 cm² nên ' + a + ' dm² = ' + (a * 100) + ' cm².');
    if (k === 5) return FS(a + ' phút ' + (b * 5) + ' giây = … giây', a * 60 + b * 5, [a * 100 + b * 5, a * 60, a + b * 5], '1 phút = 60 giây: ' + a + ' × 60 + ' + (b * 5) + ' = ' + (a * 60 + b * 5) + ' (giây).');
    return FS(a + ' thế kỉ = … năm', a * 100, [a * 10, a * 1000, a * 100 + 1], '1 thế kỉ = 100 năm nên ' + a + ' thế kỉ = ' + (a * 100) + ' năm.');
  });
  T('l4-the-ki', 4, 'gk1', 2, 'Giây, thế kỉ', function (r) {
    var y = r.int(1001, 2100), tk = Math.ceil(y / 100);
    return F('Năm ' + y + ' thuộc thế kỉ nào?', 'Thế kỉ ' + laMaTheKi(tk), ['Thế kỉ ' + laMaTheKi(tk - 1), 'Thế kỉ ' + laMaTheKi(tk + 1), 'Thế kỉ ' + laMaTheKi(tk === 20 ? 19 : 20)].filter(function (x, i, ds) { return ds.indexOf(x) === i && x !== 'Thế kỉ ' + laMaTheKi(tk); }),
      'Thế kỉ ' + laMaTheKi(tk) + ' tính từ năm ' + ((tk - 1) * 100 + 1) + ' đến năm ' + (tk * 100) + '.');
  });
  T('l4-cong-tru', 4, 'ck1', 1, 'Phép cộng, phép trừ các số có nhiều chữ số', function (r) {
    if (r.bool()) { var a = r.int(102345, 698765), b = r.int(100000, 999999 - a); return FS(so(a) + ' + ' + so(b) + ' = …', a + b, [a + b - 10000, a + b + 1000, a + b - 100], so(a) + ' + ' + so(b) + ' = ' + so(a + b) + '.'); }
    var c = r.int(300000, 999999), d = r.int(100000, c - 50000); return FS(so(c) + ' − ' + so(d) + ' = …', c - d, [c - d + 10000, c - d - 1000, c - d + 100], so(c) + ' − ' + so(d) + ' = ' + so(c - d) + '.');
  });
  T('l4-tinh-nhanh', 4, 'ck1', 2, 'Tính chất giao hoán và kết hợp của phép cộng', function (r) {
    var b = r.pick([100, 1000]), a = r.int(11, 89) * (b / 100) * 1, x = b - a, c = r.int(12, 88) * (b / 100), y = b - c;
    chac(x > 0 && y > 0);
    var ds = r.tron([a, c, x, y]);
    return FS('Tính bằng cách thuận tiện: ' + ds.map(so).join(' + '), 2 * b, [2 * b + 10, 2 * b - 10, b], 'Nhóm thành từng cặp tròn ' + (b === 100 ? 'trăm' : 'nghìn') + ': (' + so(a) + ' + ' + so(x) + ') + (' + so(c) + ' + ' + so(y) + ') = ' + so(b) + ' + ' + so(b) + ' = ' + so(2 * b) + '.');
  });
  T('l4-tong-hieu', 4, 'ck1', 3, 'Tìm hai số biết tổng và hiệu của hai số đó', function (r) {
    var be = r.int(20, 300), hieu = r.int(8, 120), lon = be + hieu, tong = be + lon, v = r.pick([['Hai lớp', 'lớp 4A', 'lớp 4B', 'cây', 'trồng được', 'cây'], ['Hai thùng', 'thùng thứ nhất', 'thùng thứ hai', 'l dầu', 'chứa', 'lít dầu'], ['Hai đội', 'đội Một', 'đội Hai', 'm đường', 'làm được', 'mét đường']]);
    return E(v[0] + ' ' + v[4] + ' tất cả ' + so(tong) + ' ' + v[3] + '. ' + v[2].charAt(0).toUpperCase() + v[2].slice(1) + ' ' + v[4] + ' nhiều hơn ' + v[1] + ' ' + hieu + ' ' + v[3] + '. Hỏi mỗi ' + (v[0].split(' ')[1]) + ' ' + v[4] + ' bao nhiêu ' + v[5] + '?',
      [v[2].charAt(0).toUpperCase() + v[2].slice(1) + ': (' + so(tong) + ' + ' + hieu + ') : 2 = ' + so(lon) + ' (' + v[3] + ').', v[1].charAt(0).toUpperCase() + v[1].slice(1) + ': ' + so(lon) + ' − ' + hieu + ' = ' + so(be) + ' (' + v[3] + ').'],
      v[2] + ' ' + so(lon) + ' ' + v[3] + '; ' + v[1] + ' ' + so(be) + ' ' + v[3], 6);
  });
  T('l4-nhan-1cs', 4, 'gk2', 1, 'Nhân với số có một chữ số', function (r) {
    var b = r.int(2, 9), a = r.int(10234, Math.floor(999999 / b));
    return FS(so(a) + ' × ' + b + ' = …', a * b, [a * b - 1000, a * b + b, a * b + 10000], so(a) + ' × ' + b + ' = ' + so(a * b) + '.');
  });
  T('l4-chia-1cs', 4, 'gk2', 2, 'Chia cho số có một chữ số', function (r) {
    var b = r.int(2, 9), q = r.int(1234, 99999), c = q * b;
    return FS(so(c) + ' : ' + b + ' = …', q, [q + 1, q - 100, q * 10], so(c) + ' : ' + b + ' = ' + so(q) + ' (thử lại: ' + so(q) + ' × ' + b + ' = ' + so(c) + ').');
  });
  T('l4-nhan-chia-10', 4, 'gk2', 1, 'Nhân, chia với 10, 100, 1 000', function (r) {
    var m = r.pick([10, 100, 1000]), a = r.int(12, 985);
    if (r.bool()) return FS(so(a) + ' × ' + so(m) + ' = …', a * m, [a * m * 10, a * m / 10, a + m], 'Nhân với ' + so(m) + ': viết thêm ' + (String(m).length - 1) + ' chữ số 0 vào bên phải: ' + so(a * m) + '.');
    return FS(so(a * m) + ' : ' + so(m) + ' = …', a, [a * 10, a * 10 === a * m ? a + 1 : Math.max(1, Math.floor(a / 10)), a + 1], 'Chia số tròn ' + (m === 10 ? 'chục' : m === 100 ? 'trăm' : 'nghìn') + ' cho ' + so(m) + ': bỏ bớt chữ số 0 ở tận cùng: ' + so(a) + '.');
  });
  T('l4-phan-phoi', 4, 'gk2', 2, 'Tính chất phân phối của phép nhân đối với phép cộng', function (r) {
    var a = r.int(12, 98), b = r.int(11, 89), c = 100 - b, cong = r.bool();
    if (cong) return FS('Tính bằng cách thuận tiện: ' + a + ' × ' + b + ' + ' + a + ' × ' + c, a * 100, [a * 100 + a, a * b + c, a * 10], a + ' × (' + b + ' + ' + c + ') = ' + a + ' × 100 = ' + so(a * 100) + '.');
    var x = r.int(102, 160), y = x - 100;
    return FS('Tính bằng cách thuận tiện: ' + a + ' × ' + x + ' − ' + a + ' × ' + y, a * 100, [a * (x + y) > 0 ? a * (x + y) : a, a * 10, a * 100 - a], a + ' × (' + x + ' − ' + y + ') = ' + a + ' × 100 = ' + so(a * 100) + '.');
  });
  T('l4-nhan-2cs', 4, 'gk2', 1, 'Nhân với số có hai chữ số', function (r) {
    var a = r.int(102, 987), b = r.int(12, 89);
    return FS(a + ' × ' + b + ' = …', a * b, [a * b - a, a * (b % 10) + a * Math.floor(b / 10), a * b + 10 * a], 'Nhân lần lượt với hàng đơn vị và hàng chục rồi cộng hai tích riêng: ' + a + ' × ' + b + ' = ' + so(a * b) + '.');
  });
  T('l4-chia-2cs', 4, 'gk2', 2, 'Chia cho số có hai chữ số', function (r) {
    var b = r.int(12, 64), q = r.int(12, 245), c = q * b;
    return FS(so(c) + ' : ' + b + ' = …', q, [q + 1, q - 10, q * 10], so(c) + ' : ' + b + ' = ' + q + ' (thử lại: ' + q + ' × ' + b + ' = ' + so(c) + ').');
  });
  T('l4-tbc', 4, 'gk2', 2, 'Tìm số trung bình cộng', function (r) {
    var n = r.int(3, 4), tb = r.int(20, 90), ds = [], tong = tb * n;
    for (var i = 0; i < n - 1; i++) ds.push(tb + r.int(-15, 15));
    var cuoi = tong - ds.reduce(function (s, x) { return s + x; }, 0);
    chac(cuoi > 0);
    ds.push(cuoi); ds = r.tron(ds);
    return FS('Tìm số trung bình cộng của các số: ' + ds.join('; ') + '.', tb, [tong, tb + 1, Math.round(tong / (n + 1))], 'Tổng các số là ' + tong + '; trung bình cộng: ' + tong + ' : ' + n + ' = ' + tb + '.');
  });
  T('l4-rut-ve', 4, 'gk2', 3, 'Bài toán liên quan đến rút về đơn vị', function (r) {
    var n = r.int(3, 8), gia = r.int(3, 15) * 1000, m = r.int(2, 12);
    if (m === n) m++;
    var vat = r.pick(['quyển vở', 'cây bút', 'hộp sữa', 'gói bánh']);
    return E('Mua ' + n + ' ' + vat + ' hết ' + so(n * gia) + ' đồng. Hỏi mua ' + m + ' ' + vat + ' như thế hết bao nhiêu tiền?',
      ['Giá một ' + vat + ': ' + so(n * gia) + ' : ' + n + ' = ' + so(gia) + ' (đồng).', 'Mua ' + m + ' ' + vat + ' hết: ' + so(gia) + ' × ' + m + ' = ' + so(gia * m) + ' (đồng).'], so(gia * m) + ' đồng', 5);
  });
  T('l4-rut-gon', 4, 'gk2', 1, 'Rút gọn phân số', function (r) {
    var t = r.int(1, 8), m = r.int(t + 1, 9), g0 = rutGon(t, m); t = g0[0]; m = g0[1];
    var k = r.int(2, 9), T2 = t * k, M2 = m * k;
    return F('Rút gọn phân số ' + ps(T2, M2) + ' ta được phân số tối giản nào?', ps(t, m), nhieuChu(ps(t, m), [ps(T2 / 1, M2 / 1) !== ps(t, m) && k % 2 === 0 && T2 % 2 === 0 && M2 % 2 === 0 ? ps(T2 / 2, M2 / 2) : ps(t + 1, m), ps(m, t), ps(t, m + 1)]),
      'Chia cả tử số và mẫu số cho ' + k + ': ' + ps(T2, M2) + ' = ' + ps(t, m) + '.');
  });
  T('l4-so-sanh-ps', 4, 'gk2', 2, 'So sánh phân số', function (r) {
    var m1 = r.pick([2, 3, 4, 5, 6]), m2 = r.pick([3, 4, 5, 6, 8]);
    if (m1 === m2) m2 = m1 + 1;
    var t1 = r.int(1, m1 - 1), t2 = r.int(1, m2 - 1), a = t1 * m2, b = t2 * m1;
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + ps(t1, m1) + ' … ' + ps(t2, m2), a, b, 'Quy đồng mẫu số ' + (m1 * m2) + ': ' + ps(t1, m1) + ' = ' + ps(a, m1 * m2) + '; ' + ps(t2, m2) + ' = ' + ps(b, m1 * m2) + '. Vậy ' + ps(t1, m1) + ' ' + dauSS(a, b) + ' ' + ps(t2, m2) + '.');
  });
  T('l4-cong-tru-ps', 4, 'ck2', 1, 'Phép cộng, phép trừ phân số', function (r) {
    var m = r.pick([5, 6, 7, 8, 9, 10, 12]), a = r.int(1, m - 2), b = r.int(1, m - a - 1);
    if (r.bool()) { var g = rutGon(a + b, m); return F(ps(a, m) + ' + ' + ps(b, m) + ' = …', ps(g[0], g[1]), nhieuChu(ps(g[0], g[1]), [ps(a + b, m + m), ps(a + b + 1, m), ps(a * b, m)]), 'Cộng tử số, giữ nguyên mẫu số: ' + ps(a + b, m) + (g[1] !== m ? ' = ' + ps(g[0], g[1]) : '') + '.'); }
    var c = a + b, g2 = rutGon(c - a, m);
    return F(ps(c, m) + ' − ' + ps(a, m) + ' = …', ps(g2[0], g2[1]), nhieuChu(ps(g2[0], g2[1]), [ps(c - a, 0 + m - a > 0 ? m - a : m + 1), ps(c + a, m), ps(c - a + 1, m)]), 'Trừ tử số, giữ nguyên mẫu số: ' + ps(c - a, m) + (g2[1] !== m ? ' = ' + ps(g2[0], g2[1]) : '') + '.');
  });
  T('l4-nhan-chia-ps', 4, 'ck2', 2, 'Phép nhân, phép chia phân số', function (r) {
    var a = r.int(1, 5), b = r.int(a + 1, 7), c = r.int(1, 5), d = r.int(c + 1, 8);
    if (r.bool()) { var g = rutGon(a * c, b * d); return F(ps(a, b) + ' × ' + ps(c, d) + ' = …', ps(g[0], g[1]), nhieuChu(ps(g[0], g[1]), [ps(a + c, b + d), ps(a * d, b * c), ps(a * c, b + d)]), 'Tử nhân tử, mẫu nhân mẫu: ' + ps(a * c, b * d) + (g[1] !== b * d ? ' = ' + ps(g[0], g[1]) : '') + '.'); }
    var g2 = rutGon(a * d, b * c);
    return F(ps(a, b) + ' : ' + ps(c, d) + ' = …', ps(g2[0], g2[1]), nhieuChu(ps(g2[0], g2[1]), [ps(a * c, b * d), ps(b * c, a * d), ps(a + d, b + c)]), 'Nhân với phân số đảo ngược: ' + ps(a, b) + ' × ' + ps(d, c) + ' = ' + ps(a * d, b * c) + (g2[1] !== b * c ? ' = ' + ps(g2[0], g2[1]) : '') + '.');
  });
  T('l4-ps-cua-so', 4, 'ck2', 2, 'Tìm phân số của một số', function (r) {
    var m = r.pick([3, 4, 5, 6, 8]), t = r.int(1, m - 1), k = r.int(3, 12), n = m * k;
    while (ucln(t, m) !== 1) t = r.int(1, m - 1);
    var v = r.pick([['Lớp 4A có ' + n + ' học sinh, trong đó ' + ps(t, m) + ' số học sinh là học sinh nữ. Hỏi lớp 4A có bao nhiêu học sinh nữ?', 'học sinh'],
      ['Một tấm vải dài ' + n + ' m. Mẹ đã cắt ' + ps(t, m) + ' tấm vải để may áo. Hỏi mẹ đã cắt bao nhiêu mét vải?', 'm'],
      ['Một bao gạo nặng ' + n + ' kg. Nhà Lan đã ăn hết ' + ps(t, m) + ' bao gạo. Hỏi nhà Lan đã ăn hết bao nhiêu ki-lô-gam gạo?', 'kg']]);
    return FS(v[0], t * k, [n - t * k, k, t * k + m], ps(t, m) + ' của ' + n + ' là ' + n + ' × ' + t + ' : ' + m + ' = ' + (t * k) + '.', v[1]);
  });
  T('l4-nc-tong-hieu', 4, 'ck1', 4, 'Tư duy – nâng cao', function (r) {
    var con = r.int(6, 12), hieu = r.int(24, 32), me = con + hieu, sau = r.int(2, 5), tongSau = con + me + 2 * sau;
    return E('Hiện nay tổng số tuổi của mẹ và con là ' + (con + me) + ' tuổi. Mẹ hơn con ' + hieu + ' tuổi. Hỏi sau ' + sau + ' năm nữa tổng số tuổi của hai mẹ con là bao nhiêu và tuổi con khi đó là bao nhiêu?',
      ['Tuổi con hiện nay: (' + (con + me) + ' − ' + hieu + ') : 2 = ' + con + ' (tuổi).', 'Sau ' + sau + ' năm, mỗi người thêm ' + sau + ' tuổi: tổng số tuổi là ' + (con + me) + ' + ' + sau + ' × 2 = ' + tongSau + ' (tuổi).', 'Tuổi con khi đó: ' + con + ' + ' + sau + ' = ' + (con + sau) + ' (tuổi).'],
      'tổng ' + tongSau + ' tuổi; con ' + (con + sau) + ' tuổi', 7);
  });
  T('l4-nc-tbc', 4, 'gk2', 4, 'Tư duy – nâng cao', function (r) {
    var tb = r.int(30, 80), a = tb + r.int(-12, 12), b = tb + r.int(-12, 12), c = 3 * tb - a - b;
    chac(c > 0);
    return FS('Trung bình cộng của ba số là ' + tb + '. Số thứ nhất là ' + a + ', số thứ hai là ' + b + '. Tìm số thứ ba.', c, [tb, 3 * tb, c + 1], 'Tổng ba số: ' + tb + ' × 3 = ' + (3 * tb) + '. Số thứ ba: ' + (3 * tb) + ' − ' + a + ' − ' + b + ' = ' + c + '.');
  });

  /* =================================================================== LỚP 5 */
  T('l5-hon-so', 5, 'gk1', 1, 'Hỗn số', function (r) {
    var m = r.int(2, 9), t = r.int(1, m - 1), n = r.int(1, 5);
    while (ucln(t, m) !== 1) t = r.int(1, m - 1);
    if (r.bool()) return F('Viết hỗn số ' + n + ' ' + ps(t, m) + ' thành phân số.', ps(n * m + t, m), nhieuChu(ps(n * m + t, m), [ps(n + t, m), ps(n * t + m, m), ps(n * m + t, m + n)]), '(' + n + ' × ' + m + ' + ' + t + ')/' + m + ' = ' + ps(n * m + t, m) + '.');
    return F('Viết phân số ' + ps(n * m + t, m) + ' thành hỗn số.', n + ' ' + ps(t, m), nhieuChu(n + ' ' + ps(t, m), [(n + 1) + ' ' + ps(t, m), n + ' ' + ps(m - t === t ? t + 1 : m - t, m), t + ' ' + ps(n, m)]), (n * m + t) + ' : ' + m + ' = ' + n + ' (dư ' + t + '): ' + n + ' ' + ps(t, m) + '.');
  });
  T('l5-ps-thap-phan', 5, 'gk1', 1, 'Phân số thập phân', function (r) {
    var m = r.pick([2, 4, 5, 20, 25, 50]), t = r.int(1, m - 1), M = m <= 5 ? (m === 4 ? 100 : 10) : 100, k = M / m;
    chac(M % m === 0);
    return F('Viết phân số ' + ps(t, m) + ' thành phân số thập phân.', ps(t * k, M), nhieuChu(ps(t * k, M), [ps(t, M), ps(t * k, M * 10), ps(t + k, M)]), 'Nhân cả tử và mẫu với ' + k + ': ' + ps(t, m) + ' = ' + ps(t * k, M) + '.');
  });
  T('l5-cong-ps-khac-mau', 5, 'gk1', 2, 'Cộng, trừ hai phân số khác mẫu số', function (r) {
    var m1 = r.pick([2, 3, 4, 5]), m2 = r.pick([3, 4, 6, 8, 10]);
    if (m1 === m2) m2 = m1 * 2;
    var t1 = r.int(1, m1 - 1), t2 = r.int(1, m2 - 1), M = m1 * m2 / ucln(m1, m2), a = t1 * (M / m1), b = t2 * (M / m2);
    if (r.bool() || a <= b) { var g = rutGon(a + b, M); return F(ps(t1, m1) + ' + ' + ps(t2, m2) + ' = …', ps(g[0], g[1]), nhieuChu(ps(g[0], g[1]), [ps(t1 + t2, m1 + m2), ps(a + b + 1, M), ps(t1 + t2, M)]), 'Quy đồng mẫu số ' + M + ': ' + ps(a, M) + ' + ' + ps(b, M) + ' = ' + ps(a + b, M) + (g[1] !== M ? ' = ' + ps(g[0], g[1]) : '') + '.'); }
    var g2 = rutGon(a - b, M);
    return F(ps(t1, m1) + ' − ' + ps(t2, m2) + ' = …', ps(g2[0], g2[1]), nhieuChu(ps(g2[0], g2[1]), [ps(Math.abs(t1 - t2) || 1, Math.abs(m1 - m2) || 1), ps(a + b, M), ps(a - b + 1, M)]), 'Quy đồng mẫu số ' + M + ': ' + ps(a, M) + ' − ' + ps(b, M) + ' = ' + ps(a - b, M) + (g2[1] !== M ? ' = ' + ps(g2[0], g2[1]) : '') + '.');
  });
  T('l5-stp-viet', 5, 'gk1', 1, 'Khái niệm số thập phân', function (r) {
    var k = r.int(0, 2);
    if (k === 0) { var t = r.int(1, 999), M = r.pick([10, 100, 1000]); if (t >= M) t = t % M || 1; var kk = String(M).length - 1; return F('Viết phân số thập phân ' + ps(t, M) + ' thành số thập phân.', tp(t, kk), nhieuChu(tp(t, kk), [tp(t, kk + 1), tp(t, Math.max(1, kk - 1)), tp(t * 10, kk)]), ps(t, M) + ' = ' + tp(t, kk) + '.'); }
    if (k === 1) { var n = r.int(1, 99), a = r.int(0, 9), b = r.int(1, 9); return F('Số thập phân gồm ' + n + ' đơn vị, ' + a + ' phần mười và ' + b + ' phần trăm viết là:', tp(n * 100 + a * 10 + b, 2), nhieuChu(tp(n * 100 + a * 10 + b, 2), [tp(n * 1000 + a * 10 + b, 3), tp(n * 100 + b * 10 + a, 2), n + a + ',' + b]), 'Viết phần nguyên ' + n + ', sau dấu phẩy lần lượt ' + a + ' (phần mười), ' + b + ' (phần trăm).'); }
    var x = r.int(1001, 99999), s = tp(x, 3), cs = String(x % 1000).padStart(3, '0');
    var i = r.int(0, 2), ten = ['phần mười', 'phần trăm', 'phần nghìn'][i];
    if (cs[i] === '0') return F('Trong số thập phân ' + s + ', phần nguyên là bao nhiêu?', so(Math.floor(x / 1000)), nhieuChu(so(Math.floor(x / 1000)), [cs, String(x % 10), so(Math.floor(x / 100))]), 'Phần nguyên đứng trước dấu phẩy: ' + so(Math.floor(x / 1000)) + '.');
    return F('Trong số ' + tp(x, 3) + ', chữ số ' + cs[i] + ' thuộc hàng nào?', 'Hàng ' + ten, ['Hàng phần mười', 'Hàng phần trăm', 'Hàng phần nghìn', 'Hàng đơn vị'].filter(function (z) { return z !== 'Hàng ' + ten; }),
      'Sau dấu phẩy lần lượt là hàng phần mười, phần trăm, phần nghìn.', { pa: ['Hàng đơn vị', 'Hàng phần mười', 'Hàng phần trăm', 'Hàng phần nghìn'], giu: 1 });
  });
  T('l5-stp-ss', 5, 'gk1', 1, 'So sánh các số thập phân', function (r) {
    var a = r.int(1000, 9999), b = r.bool() ? a + r.pick([-1, 1, -10, 10, 100, -100]) : r.int(1000, 9999), ka = r.pick([2, 3]), kb = ka;
    if (r.bool(0.3)) { b = a * 10; kb = ka + 1; }
    var va = a * Math.pow(10, 3 - ka), vb = b * Math.pow(10, 3 - kb);
    return FDau('Điền dấu >, <, = vào chỗ chấm: ' + tp(a, ka) + ' … ' + tp(b, kb), va, vb, 'So sánh phần nguyên, rồi lần lượt hàng phần mười, phần trăm, phần nghìn: ' + tp(a, ka) + ' ' + dauSS(va, vb) + ' ' + tp(b, kb) + '.');
  });
  T('l5-stp-lam-tron', 5, 'gk1', 2, 'Làm tròn số thập phân', function (r) {
    var x = r.int(10001, 99999), hang = r.pick([0, 1, 2]);   // làm tròn đến hàng đơn vị / phần mười / phần trăm; x có 3 chữ số thập phân
    var b = Math.pow(10, 3 - hang), d = Math.round(x / b) * b;
    if (x % b === b / 2) d = x + b / 2;
    var ten = ['số tự nhiên gần nhất', 'hàng phần mười', 'hàng phần trăm'][hang];
    var dd = d / b;
    return F('Làm tròn số ' + tp(x, 3) + ' đến ' + ten + '.', tp(dd, hang), nhieuChu(tp(dd, hang), [tp((Math.floor(x / b) * b === d ? Math.ceil(x / b) : Math.floor(x / b)), hang), tp(Math.floor(x / (b / 10)), hang + 1), tp(dd + 1, hang), tp(dd - 1, hang), tp(x, 3)]),
      'Nhìn chữ số ngay sau ' + (hang === 0 ? 'hàng đơn vị' : ten) + ': ' + (Math.floor(x / (b / 10)) % 10) + ((Math.floor(x / (b / 10)) % 10) >= 5 ? ' ≥ 5, làm tròn lên: ' : ' < 5, làm tròn xuống: ') + tp(d / b, hang) + '.');
  });
  T('l5-dt-don-vi', 5, 'gk1', 2, 'Các đơn vị đo diện tích', function (r) {
    var k = r.int(0, 3), a = r.int(2, 9), b = r.int(10, 95);
    if (k === 0) return FS(a + ' km² = … ha', a * 100, [a * 10, a * 1000, a * 10000], '1 km² = 100 ha nên ' + a + ' km² = ' + (a * 100) + ' ha.');
    if (k === 1) return FS(a + ' ha = … m²', a * 10000, [a * 100, a * 1000, a * 100000], '1 ha = 10 000 m² nên ' + a + ' ha = ' + so(a * 10000) + ' m².');
    if (k === 2) return FS(a + ' km² ' + b + ' ha = … ha', a * 100 + b, [a * 10 + b, a * 1000 + b, a + b], a + ' km² = ' + (a * 100) + ' ha; ' + (a * 100) + ' + ' + b + ' = ' + (a * 100 + b) + ' (ha).');
    return F(a + ' m² ' + b + ' dm² = … m²', tp(a * 100 + b, 2), nhieuChu(tp(a * 100 + b, 2), [tp(a * 10 + b, 1), tp(a * 1000 + b, 3), a + b + '']), b + ' dm² = ' + tp(b, 2) + ' m² nên ' + a + ' m² ' + b + ' dm² = ' + tp(a * 100 + b, 2) + ' m².');
  });
  T('l5-do-dai-stp', 5, 'gk1', 2, 'Viết số đo đại lượng dưới dạng số thập phân', function (r) {
    var k = r.int(0, 2), a = r.int(1, 9), b = r.int(1, 99), c = r.int(1, 999);
    if (k === 0) return F(a + ' m ' + b + ' cm = … m', tp(a * 100 + b, 2), nhieuChu(tp(a * 100 + b, 2), [tp(a * 10 + b, 1), a + ',' + b, tp(a * 1000 + b, 3), tp((a + 1) * 100 + b, 2), tp(a * 100 + b, 3), String(a * 100 + b)]), b + ' cm = ' + tp(b, 2) + ' m nên ' + a + ' m ' + b + ' cm = ' + tp(a * 100 + b, 2) + ' m.');
    if (k === 1) return F(a + ' kg ' + c + ' g = … kg', tp(a * 1000 + c, 3), nhieuChu(tp(a * 1000 + c, 3), [a + ',' + c, tp(a * 100 + c, 2), tp(a * 10000 + c, 4), tp((a + 1) * 1000 + c, 3), so(a * 1000 + c)]), c + ' g = ' + tp(c, 3) + ' kg nên ' + a + ' kg ' + c + ' g = ' + tp(a * 1000 + c, 3) + ' kg.');
    return F(a + ' tấn ' + b + ' kg = … tấn', tp(a * 1000 + b, 3), nhieuChu(tp(a * 1000 + b, 3), [a + ',' + b, tp(a * 100 + b, 2), tp(a * 1000 + b * 10, 3), tp((a + 1) * 1000 + b, 3), so(a * 1000 + b)]), b + ' kg = ' + tp(b, 3) + ' tấn nên ' + a + ' tấn ' + b + ' kg = ' + tp(a * 1000 + b, 3) + ' tấn.');
  });
  T('l5-cong-tru-stp', 5, 'ck1', 1, 'Phép cộng, phép trừ số thập phân', function (r) {
    var a = r.int(105, 9999), b = r.int(101, 9999), ka = r.pick([1, 2]), kb = r.pick([1, 2]);
    var A = a * (ka === 1 ? 10 : 1), B = b * (kb === 1 ? 10 : 1);   // quy về phần trăm
    if (r.bool() || A < B) return F(tp(a, ka) + ' + ' + tp(b, kb) + ' = …', tp(A + B, 2), nhieuChu(tp(A + B, 2), [tp(a + b, Math.max(ka, kb)), tp(A + B + 10, 2), tp(A + B - 1, 2)]), 'Đặt tính thẳng dấu phẩy: ' + tp(a, ka) + ' + ' + tp(b, kb) + ' = ' + tp(A + B, 2) + '.');
    return F(tp(a, ka) + ' − ' + tp(b, kb) + ' = …', tp(A - B, 2), nhieuChu(tp(A - B, 2), [tp(Math.abs(a - b), Math.max(ka, kb)), tp(A - B + 10, 2), tp(A + B, 2)]), 'Đặt tính thẳng dấu phẩy: ' + tp(a, ka) + ' − ' + tp(b, kb) + ' = ' + tp(A - B, 2) + '.');
  });
  T('l5-nhan-stp', 5, 'ck1', 1, 'Phép nhân số thập phân', function (r) {
    var a = r.int(12, 999), ka = r.pick([1, 2]), b = r.int(2, 25), kb = r.pick([0, 0, 1]);
    var k = ka + kb, kq = a * b;
    return F(tp(a, ka) + ' × ' + tp(b, kb) + ' = …', tp(kq, k), nhieuChu(tp(kq, k), [tp(kq, k + 1), tp(kq, Math.max(0, k - 1)), tp(kq + a, k)]), 'Nhân như số tự nhiên: ' + a + ' × ' + b + ' = ' + so(kq) + '; phần thập phân có ' + k + ' chữ số: ' + tp(kq, k) + '.');
  });
  T('l5-chia-stp', 5, 'ck1', 2, 'Phép chia số thập phân', function (r) {
    var b = r.int(2, 9), q = r.int(11, 999), kq = r.pick([1, 2]), a = q * b;
    return F(tp(a, kq) + ' : ' + b + ' = …', tp(q, kq), nhieuChu(tp(q, kq), [tp(q, kq + 1), tp(q, Math.max(0, kq - 1)), tp(q + 1, kq)]), 'Chia như số tự nhiên rồi đặt dấu phẩy ở thương khi chia đến phần thập phân: ' + tp(a, kq) + ' : ' + b + ' = ' + tp(q, kq) + '.');
  });
  T('l5-nhan-chia-10', 5, 'ck1', 1, 'Nhân, chia số thập phân với 10; 100; 0,1; …', function (r) {
    var a = r.int(101, 99999), ka = r.pick([1, 2, 3]), k = r.int(0, 3);
    if (k === 0) { var m = r.pick([10, 100]), d = String(m).length - 1; return F(tp(a, ka) + ' × ' + m + ' = …', tp(a, ka - d < 0 ? 0 : ka - d) + (ka - d < 0 ? '0'.repeat(d - ka) : ''), nhieuChu(tp(a, ka - d < 0 ? 0 : ka - d) + (ka - d < 0 ? '0'.repeat(d - ka) : ''), [tp(a, ka + d), tp(a, ka), tp(a * 10, ka)]), 'Nhân với ' + m + ': dời dấu phẩy sang phải ' + d + ' chữ số.'); }
    if (k === 1) { var m2 = r.pick([10, 100]), d2 = String(m2).length - 1; return F(tp(a, ka) + ' : ' + m2 + ' = …', tp(a, ka + d2), nhieuChu(tp(a, ka + d2), [tp(a, Math.max(0, ka - d2)), tp(a, ka), tp(a, ka + d2 + 1)]), 'Chia cho ' + m2 + ': dời dấu phẩy sang trái ' + d2 + ' chữ số.'); }
    if (k === 2) return F(tp(a, ka) + ' × 0,1 = …', tp(a, ka + 1), nhieuChu(tp(a, ka + 1), [tp(a, Math.max(0, ka - 1)), tp(a, ka), tp(a, ka + 2)]), 'Nhân với 0,1: dời dấu phẩy sang trái 1 chữ số.');
    return F(tp(a, ka) + ' × 0,01 = …', tp(a, ka + 2), nhieuChu(tp(a, ka + 2), [tp(a, ka + 1), tp(a, Math.max(0, ka - 2)), tp(a, ka)]), 'Nhân với 0,01: dời dấu phẩy sang trái 2 chữ số.');
  });
  T('l5-tam-giac', 5, 'ck1', 2, 'Diện tích hình tam giác', function (r) {
    var d = r.int(4, 30), h = r.int(3, 20);
    if ((d * h) % 2) d++;
    return FS('Một hình tam giác có độ dài đáy ' + d + ' cm, chiều cao ' + h + ' cm. Diện tích hình tam giác đó là:', d * h / 2, [d * h, (d + h) * 2, d + h], 'S = đáy × chiều cao : 2 = ' + d + ' × ' + h + ' : 2 = ' + (d * h / 2) + ' (cm²).', 'cm²');
  });
  T('l5-hinh-thang', 5, 'ck1', 2, 'Diện tích hình thang', function (r) {
    var a = r.int(8, 30), b = r.int(4, a - 2), h = r.int(4, 16);
    if (((a + b) * h) % 2) h++;
    return FS('Một hình thang có đáy lớn ' + a + ' m, đáy bé ' + b + ' m, chiều cao ' + h + ' m. Diện tích hình thang đó là:', (a + b) * h / 2, [(a + b) * h, a * b * h / (a * b * h % 2 ? 1 : 2), (a + b + h) * 2], 'S = (đáy lớn + đáy bé) × chiều cao : 2 = (' + a + ' + ' + b + ') × ' + h + ' : 2 = ' + ((a + b) * h / 2) + ' (m²).', 'm²');
  });
  T('l5-hinh-tron', 5, 'ck1', 2, 'Chu vi và diện tích hình tròn', function (r) {
    var bk = r.int(2, 10);
    if (r.bool()) return F('Một hình tròn có bán kính ' + bk + ' cm. Chu vi hình tròn đó là:', tp(bk * 2 * 314, 2) + ' cm', nhieuChu(tp(bk * 2 * 314, 2) + ' cm', [tp(bk * 314, 2) + ' cm', tp(bk * bk * 314, 2) + ' cm', tp(bk * 4 * 314, 2) + ' cm']),
      'C = r × 2 × 3,14 = ' + bk + ' × 2 × 3,14 = ' + tp(bk * 2 * 314, 2) + ' (cm).');
    return F('Một hình tròn có bán kính ' + bk + ' cm. Diện tích hình tròn đó là:', tp(bk * bk * 314, 2) + ' cm²', nhieuChu(tp(bk * bk * 314, 2) + ' cm²', [tp(bk * 2 * 314, 2) + ' cm²', tp(bk * 314, 2) + ' cm²', tp(4 * bk * bk * 314, 2) + ' cm²']),
      'S = r × r × 3,14 = ' + bk + ' × ' + bk + ' × 3,14 = ' + tp(bk * bk * 314, 2) + ' (cm²).');
  });
  T('l5-ti-so-pt', 5, 'gk2', 2, 'Tỉ số phần trăm', function (r) {
    var b = r.pick([20, 25, 40, 50, 80, 200, 400]), pt = r.pick([5, 10, 15, 20, 25, 30, 40, 45, 60, 75]), a = b * pt / 100;
    if (a !== Math.round(a)) { b = 100; a = pt; }
    return F('Tỉ số phần trăm của ' + a + ' và ' + b + ' là:', pt + '%', nhieuChu(pt + '%', [(100 - pt) + '%', (pt * 10) + '%', tp(pt, 2) + '%']), a + ' : ' + b + ' = ' + tp(pt, 2) + ' = ' + pt + '%.');
  });
  T('l5-gia-tri-pt', 5, 'gk2', 2, 'Tìm giá trị phần trăm của một số', function (r) {
    var pt = r.pick([5, 10, 15, 20, 25, 30, 40, 50]), n = r.pick([80, 120, 200, 240, 300, 360, 400, 500, 800]), d = n * pt / 100;
    chac(d === Math.round(d));
    var v = r.pick([['Trường có ' + n + ' học sinh, trong đó số học sinh tham gia câu lạc bộ đọc sách chiếm ' + pt + '%. Hỏi có bao nhiêu học sinh tham gia câu lạc bộ?', 'học sinh'],
      ['Cửa hàng có ' + n + ' kg gạo, trong đó gạo tẻ chiếm ' + pt + '%. Hỏi cửa hàng có bao nhiêu ki-lô-gam gạo tẻ?', 'kg'],
      ['Vườn nhà bác Ba có ' + n + ' cây ăn quả, trong đó số cây cam chiếm ' + pt + '%. Hỏi vườn có bao nhiêu cây cam?', 'cây']]);
    return FS(v[0], d, [n - d, d * 10, pt === d ? d + 5 : pt], pt + '% của ' + n + ' là ' + n + ' × ' + pt + ' : 100 = ' + d + '.', v[1]);
  });
  T('l5-tong-ti', 5, 'gk2', 3, 'Tìm hai số khi biết tổng (hiệu) và tỉ số', function (r) {
    var p = r.int(1, 4), q = r.int(p + 1, 7), k = r.int(4, 30), be = p * k, lon = q * k;
    if (r.bool()) return E('Tổng của hai số là ' + (be + lon) + '. Tỉ số của số bé và số lớn là ' + ps(p, q) + '. Tìm hai số đó.',
      ['Tổng số phần bằng nhau: ' + p + ' + ' + q + ' = ' + (p + q) + ' (phần).', 'Số bé: ' + (be + lon) + ' : ' + (p + q) + ' × ' + p + ' = ' + be + '.', 'Số lớn: ' + (be + lon) + ' − ' + be + ' = ' + lon + '.'], 'số bé ' + be + '; số lớn ' + lon, 6);
    return E('Hiệu của hai số là ' + (lon - be) + '. Tỉ số của số bé và số lớn là ' + ps(p, q) + '. Tìm hai số đó.',
      ['Hiệu số phần bằng nhau: ' + q + ' − ' + p + ' = ' + (q - p) + ' (phần).', 'Số bé: ' + (lon - be) + ' : ' + (q - p) + ' × ' + p + ' = ' + be + '.', 'Số lớn: ' + be + ' + ' + (lon - be) + ' = ' + lon + '.'], 'số bé ' + be + '; số lớn ' + lon, 6);
  });
  T('l5-ti-le-ban-do', 5, 'gk2', 2, 'Tỉ lệ bản đồ và ứng dụng', function (r) {
    var tl = r.pick([1000, 10000, 100000, 500000]), cm = r.int(2, 9), thuc = cm * tl;
    var dv = tl >= 100000 ? ['km', thuc / 100000] : ['m', thuc / 100];
    return F('Trên bản đồ tỉ lệ 1 : ' + so(tl) + ', quãng đường từ A đến B đo được ' + cm + ' cm. Độ dài thật của quãng đường đó là bao nhiêu ' + (dv[0] === 'km' ? 'ki-lô-mét' : 'mét') + '?',
      so(dv[1]) + ' ' + dv[0], nhieuChu(so(dv[1]) + ' ' + dv[0], [so(dv[1] * 10) + ' ' + dv[0], so(dv[1] / 10 >= 1 ? dv[1] / 10 : dv[1] + 1) + ' ' + dv[0], so(cm * tl) + ' ' + dv[0]]),
      'Độ dài thật: ' + cm + ' × ' + so(tl) + ' = ' + so(thuc) + ' (cm) = ' + so(dv[1]) + ' ' + dv[0] + '.');
  });
  T('l5-the-tich-dv', 5, 'gk2', 1, 'Xăng-ti-mét khối. Đề-xi-mét khối. Mét khối', function (r) {
    var k = r.int(0, 2), a = r.int(2, 9);
    if (k === 0) return FS(a + ' dm³ = … cm³', a * 1000, [a * 100, a * 10, a * 10000], '1 dm³ = 1 000 cm³ nên ' + a + ' dm³ = ' + so(a * 1000) + ' cm³.');
    if (k === 1) return FS(a + ' m³ = … dm³', a * 1000, [a * 100, a * 10, a * 1000000], '1 m³ = 1 000 dm³ nên ' + a + ' m³ = ' + so(a * 1000) + ' dm³.');
    return FS(a + ' dm³ = … lít', a, [a * 10, a * 1000, a * 100], '1 dm³ = 1 lít nên ' + a + ' dm³ = ' + a + ' lít.');
  });
  T('l5-hhcn', 5, 'gk2', 2, 'Diện tích và thể tích hình hộp chữ nhật, hình lập phương', function (r) {
    var k = r.int(0, 3), a = r.int(3, 12), b = r.int(2, a), c = r.int(2, 10);
    if (k === 0) return FS('Một hình hộp chữ nhật có chiều dài ' + a + ' cm, chiều rộng ' + b + ' cm, chiều cao ' + c + ' cm. Thể tích hình hộp chữ nhật đó là:', a * b * c, [(a + b) * 2 * c, a * b + c, a + b + c], 'V = a × b × c = ' + a + ' × ' + b + ' × ' + c + ' = ' + so(a * b * c) + ' (cm³).', 'cm³');
    if (k === 1) return FS('Một hình hộp chữ nhật có chiều dài ' + a + ' dm, chiều rộng ' + b + ' dm, chiều cao ' + c + ' dm. Diện tích xung quanh là:', (a + b) * 2 * c, [a * b * c, (a + b) * 2 * c + 2 * a * b, (a + b) * c], 'Sxq = (a + b) × 2 × c = (' + a + ' + ' + b + ') × 2 × ' + c + ' = ' + ((a + b) * 2 * c) + ' (dm²).', 'dm²');
    if (k === 2) return FS('Một hình lập phương có cạnh ' + a + ' cm. Thể tích hình lập phương đó là:', a * a * a, [a * a * 6, a * a * 4, a * 3], 'V = a × a × a = ' + a + ' × ' + a + ' × ' + a + ' = ' + so(a * a * a) + ' (cm³).', 'cm³');
    return FS('Một hình lập phương có cạnh ' + a + ' cm. Diện tích toàn phần của hình lập phương đó là:', a * a * 6, [a * a * 4, a * a * a, a * 6], 'Stp = a × a × 6 = ' + a + ' × ' + a + ' × 6 = ' + (a * a * 6) + ' (cm²).', 'cm²');
  });
  T('l5-thoi-gian', 5, 'ck2', 1, 'Cộng, trừ số đo thời gian', function (r) {
    var g1 = r.int(1, 6), p1 = r.int(15, 55), g2 = r.int(1, 4), p2 = r.int(20, 55);
    if (r.bool()) { var t = g1 * 60 + p1 + g2 * 60 + p2; return F(g1 + ' giờ ' + p1 + ' phút + ' + g2 + ' giờ ' + p2 + ' phút = …', Math.floor(t / 60) + ' giờ ' + (t % 60) + ' phút', nhieuChu(Math.floor(t / 60) + ' giờ ' + (t % 60) + ' phút', [(g1 + g2) + ' giờ ' + (p1 + p2) + ' phút', (g1 + g2) + ' giờ ' + (t % 60) + ' phút', (Math.floor(t / 60) + 1) + ' giờ ' + (t % 60) + ' phút', Math.floor(t / 60) + ' giờ ' + ((t + 10) % 60) + ' phút', (Math.floor(t / 60) - 1) + ' giờ ' + (t % 60) + ' phút']), 'Cộng giờ với giờ, phút với phút: ' + (g1 + g2) + ' giờ ' + (p1 + p2) + ' phút' + (p1 + p2 >= 60 ? ' = ' + Math.floor(t / 60) + ' giờ ' + (t % 60) + ' phút' : '') + '.'); }
    var A = (g1 + g2 + 1) * 60 + r.int(0, 14), B = g2 * 60 + p2, h = A - B;
    chac(h > 0);
    return F(Math.floor(A / 60) + ' giờ ' + (A % 60) + ' phút − ' + g2 + ' giờ ' + p2 + ' phút = …', Math.floor(h / 60) + ' giờ ' + (h % 60) + ' phút', nhieuChu(Math.floor(h / 60) + ' giờ ' + (h % 60) + ' phút', [(Math.floor(A / 60) - g2) + ' giờ ' + Math.abs(A % 60 - p2) + ' phút', Math.floor(h / 60) + ' giờ ' + ((h % 60 + 40) % 60) + ' phút', (Math.floor(h / 60) + 1) + ' giờ ' + (h % 60) + ' phút', Math.floor(h / 60) + ' giờ ' + ((h % 60 + 10) % 60) + ' phút', (Math.floor(h / 60) + 2) + ' giờ ' + (h % 60) + ' phút']),
      'Số phút bị trừ bé hơn nên đổi 1 giờ = 60 phút: kết quả ' + Math.floor(h / 60) + ' giờ ' + (h % 60) + ' phút.');
  });
  T('l5-van-toc', 5, 'ck2', 2, 'Vận tốc, quãng đường, thời gian', function (r) {
    var v = r.pick([12, 15, 36, 40, 42, 45, 48, 50, 54, 60]), t = r.pick([2, 3, 4, 1.5, 2.5]), s = v * t, k = r.int(0, 2), tStr = t === Math.round(t) ? t + ' giờ' : Math.floor(t) + ' giờ 30 phút';
    if (k === 0) return FS('Một ô tô đi quãng đường ' + so(s) + ' km hết ' + tStr + '. Vận tốc của ô tô là bao nhiêu ki-lô-mét trên giờ?', v, [s * t, v + 10, s - v], (t !== Math.round(t) ? 'Đổi ' + tStr + ' = ' + tp(t * 10, 1) + ' giờ. ' : '') + 'v = s : t = ' + so(s) + ' : ' + tp(t * 10, 1) + ' = ' + v + ' (km/h).', 'km/h');
    if (k === 1) return FS('Một người đi xe máy với vận tốc ' + v + ' km/h trong ' + tStr + '. Quãng đường người đó đi được là:', s, [v + t * 10, s + v, v * 2], 's = v × t = ' + v + ' × ' + tp(t * 10, 1) + ' = ' + so(s) + ' (km).', 'km');
    return F('Một ca nô đi quãng đường ' + so(s) + ' km với vận tốc ' + v + ' km/h. Thời gian ca nô đi hết quãng đường là:', tStr, nhieuChu(tStr, [tp((t + 1) * 10, 1) + ' giờ', tp(t * 10, 1) + ' phút', Math.floor(t) + ' giờ ' + (t === Math.round(t) ? '30' : '15') + ' phút']), 't = s : v = ' + so(s) + ' : ' + v + ' = ' + tp(t * 10, 1) + ' (giờ) = ' + tStr + '.');
  });
  T('l5-nc-gap-nhau', 5, 'ck2', 4, 'Tư duy – nâng cao', function (r) {
    var v1 = r.pick([30, 35, 40, 45]), v2 = r.pick([40, 45, 50, 55, 60]), t = r.pick([2, 3, 1.5, 2.5]), s = (v1 + v2) * t;
    var tStr = t === Math.round(t) ? t + ' giờ' : Math.floor(t) + ' giờ 30 phút';
    return E('Quãng đường AB dài ' + so(s) + ' km. Cùng một lúc, một xe máy đi từ A với vận tốc ' + v1 + ' km/h và một ô tô đi từ B với vận tốc ' + v2 + ' km/h, đi ngược chiều nhau. Hỏi sau bao lâu hai xe gặp nhau?',
      ['Sau mỗi giờ hai xe đi được: ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' (km).', 'Thời gian để hai xe gặp nhau: ' + so(s) + ' : ' + (v1 + v2) + ' = ' + tp(t * 10, 1) + ' (giờ)' + (t === Math.round(t) ? '' : ' = ' + tStr) + '.'], tStr, 5);
  });
  T('l5-nc-pt', 5, 'gk2', 4, 'Tư duy – nâng cao', function (r) {
    var gia = r.pick([200000, 250000, 300000, 400000, 500000]), giam = r.pick([10, 20, 25]), tang = r.pick([10, 20]);
    var sau = gia * (100 - giam) / 100, cuoi = sau * (100 + tang) / 100;
    chac(cuoi === Math.round(cuoi));
    return E('Một chiếc cặp giá ' + so(gia) + ' đồng. Cửa hàng giảm giá ' + giam + '%, sau đó lại tăng giá mới thêm ' + tang + '%. Hỏi giá cuối cùng của chiếc cặp là bao nhiêu tiền?',
      ['Giá sau khi giảm: ' + so(gia) + ' × ' + (100 - giam) + ' : 100 = ' + so(sau) + ' (đồng).', 'Giá cuối cùng: ' + so(sau) + ' × ' + (100 + tang) + ' : 100 = ' + so(cuoi) + ' (đồng).'], so(cuoi) + ' đồng', 5);
  });

  /* ---------- API ---------- */
  var KY_SAU = { gk1: ['gk1', 'ck1', 'ca-nam'], ck1: ['ck1', 'ca-nam'], gk2: ['gk2', 'ck2', 'ca-nam'], ck2: ['ck2', 'ca-nam'], 'ca-nam': ['ca-nam'] };
  function dungDuoc(m, ky) { return (KY_SAU[m.tu] || []).indexOf(ky) >= 0; }
  function mau(lop, ky) { return MAU.filter(function (m) { return m.lop === lop && dungDuoc(m, ky); }); }
  function timMau(id) { for (var i = 0; i < MAU.length; i++) if (MAU[i].id === id) return MAU[i]; return null; }
  /* Sinh một câu từ mẫu với hạt giống; tham số không đạt kiểm tra thì thử hạt giống kế tiếp (tối đa 40 lần) */
  function sinh(id, hatGiong) {
    var m = typeof id === 'string' ? timMau(id) : id;
    if (!m) return null;
    for (var lan = 0; lan < 40; lan++) {
      try {
        var q = m.sinh(R((hatGiong + lan * 7919) >>> 0));
        if (!q) continue;
        if (q.loai !== 'essay') {
          chac(q.dap !== '' && q.dap != null && String(q.dap).indexOf('NaN') < 0 && String(q.dap).indexOf('undefined') < 0, 'đáp án rỗng');
          q.nhieu = (q.nhieu || []).filter(function (x, i, ds) { return x !== q.dap && ds.indexOf(x) === i && String(x).indexOf('NaN') < 0 && !/−\d/.test(String(x)) && String(x).indexOf('undefined') < 0; });
        }
        q.id = 'g:' + m.id + ':' + (hatGiong >>> 0);
        q.mau = m.id; q.muc = m.muc; q.cd = m.cd; q.lop = m.lop;
        return q;
      } catch (e) { /* thử lại */ }
    }
    return null;
  }

  var MathGen = { MAU: MAU, mau: mau, sinh: sinh, timMau: timMau, R: R, so: so, tp: tp, mulberry32: mulberry32 };
  root.MathGen = MathGen;
  if (typeof module !== 'undefined' && module.exports) module.exports = MathGen;
})(typeof window !== 'undefined' ? window : this);
