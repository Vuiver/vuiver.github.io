/* Luyện thi TIMO lớp 1 – Góc Học Tập (gochoctap.vn) · BỘ SINH CÂU HỎI (bản 2, 10/12/2026)
 * 5 chủ đề × 7 dạng bài × 2 mức (Cơ bản, Nâng cao). Mọi câu do máy sinh từ hạt giống (seed):
 * cùng mã đề luôn ra cùng một đề. Chạy được trong trình duyệt (window.TIMO) và Node (module.exports).
 */
(function (root) {
  'use strict';

  var BAN = 2;
  var SO_CAU = 25, PHUT = 90, DIEM_CAU = 4, CAU_BAI = 10, PHUT_KT = 15;
  var CD = [
    { ma: 'lt', vi: 'Tư duy lô-gic', en: 'Logical Thinking', mau: '#7c3aed', mau2: '#a78bfa', mo: 'Dãy số, tuổi, thứ ngày, xếp hàng, so sánh' },
    { ma: 'sh', vi: 'Số học', en: 'Arithmetic', mau: '#1668e3', mau2: '#60a5fa', mo: 'Cộng trừ nhiều số, tính nhanh, tìm số thiếu' },
    { ma: 'ls', vi: 'Lý thuyết số', en: 'Number Theory', mau: '#0d9488', mau2: '#2dd4bf', mo: 'Chẵn lẻ, chữ số, dãy xen kẽ, điền dấu' },
    { ma: 'hh', vi: 'Hình học', en: 'Geometry', mau: '#ea580c', mau2: '#fb923c', mo: 'Đếm hình, đếm cạnh, khối lập phương' },
    { ma: 'th', vi: 'Tổ hợp', en: 'Combinatorics', mau: '#db2777', mau2: '#f472b6', mo: 'Lập số, chọn bộ, bắt tay, cách trả tiền' }
  ];
  var TEN = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Minh', 'Nam', 'Mai', 'Vy'];
  var THU = [['Thứ Hai', 'Monday'], ['Thứ Ba', 'Tuesday'], ['Thứ Tư', 'Wednesday'], ['Thứ Năm', 'Thursday'],
    ['Thứ Sáu', 'Friday'], ['Thứ Bảy', 'Saturday'], ['Chủ nhật', 'Sunday']];
  var HINH = [
    { ma: 'tron', vi: 'hình tròn', en: 'circle', ens: 'circles', mau: '#ffd43b' },
    { ma: 'vuong', vi: 'hình vuông', en: 'square', ens: 'squares', mau: '#74c0fc' },
    { ma: 'tamgiac', vi: 'hình tam giác', en: 'triangle', ens: 'triangles', mau: '#ff8787' },
    { ma: 'sao', vi: 'ngôi sao', en: 'star', ens: 'stars', mau: '#8ce99a' }
  ];
  var NET = '#10326b';

  /* ---------- Tiện ích ---------- */
  function taoRng(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function mkR(seed) {
    var f = taoRng(seed);
    var R = {
      cao: false,
      n: function (a, b) { return a + Math.floor(f() * (b - a + 1)); },
      chon: function (a) { return a[Math.floor(f() * a.length)]; },
      tron: function (a) {
        a = a.slice();
        for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
        return a;
      }
    };
    R.ten = function (k) { return R.tron(TEN).slice(0, k); };
    return R;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hoa(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function thuTu(n) { return n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'); }
  function lap(x, k) { var a = []; for (var i = 0; i < k; i++) a.push(x); return a; }
  function day(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function tong(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function vaEn(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function vaVi(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
  function tinhDan(s) { // lời giải cộng dồn từng bước
    var b = [], t = s[0], i;
    for (i = 1; i < s.length; i++) { b.push(t + ' + ' + s[i] + ' = ' + (t + s[i])); t += s[i]; }
    return b.join('; ');
  }

  /* Bốn đáp án số, xếp tăng dần. them = các đáp số sai dễ mắc. */
  function cauSo(R, o, x, them, chiThem) {
    var ds = [x], i;
    var c = R.tron((them || []).filter(function (v) { return v >= 0 && v !== x && v === Math.floor(v); }));
    var toiDa = chiThem ? 3 : 2;
    for (i = 0; i < c.length && ds.length < 1 + toiDa; i++) if (ds.indexOf(c[i]) < 0) ds.push(c[i]);
    var gan = R.tron([x + 1, x - 1, x + 2, x - 2]).concat([x + 3, x - 3, x + 4, x + 5, x + 6]);
    for (i = 0; i < gan.length && ds.length < 4; i++) if (gan[i] >= 0 && ds.indexOf(gan[i]) < 0) ds.push(gan[i]);
    ds.sort(function (a, b) { return a - b; });
    o.opts = ds.map(String); o.dung = ds.indexOf(x);
    return o;
  }
  /* Bốn đáp án chữ, xáo trộn. */
  function cauChu(R, o, dung, khac) {
    var ds = R.tron([dung].concat(khac.slice(0, 3)));
    o.opts = ds; o.dung = ds.indexOf(dung);
    return o;
  }

  /* ---------- Vẽ hình SVG ---------- */
  function svg(w, h, than, nhan) {
    return '<svg class="tm-hinh" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h +
      '" role="img" aria-label="' + esc(nhan) + '" xmlns="http://www.w3.org/2000/svg">' + than + '</svg>';
  }
  function net(mau) { return 'fill="' + mau + '" stroke="' + NET + '" stroke-width="2.5" stroke-linejoin="round"'; }
  function veHinh(ma, cx, cy, r, mau) {
    var a = net(mau);
    if (ma === 'tron') return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" ' + a + '/>';
    if (ma === 'vuong') return '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" ' + a + '/>';
    if (ma === 'tamgiac') return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + r) + ',' + (cy + r) + ' ' + (cx - r) + ',' + (cy + r) + '" ' + a + '/>';
    var p = [], i, g, rr;
    for (i = 0; i < 10; i++) {
      g = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.48 : r * 1.12;
      p.push((cx + rr * Math.cos(g)).toFixed(1) + ',' + (cy + rr * Math.sin(g)).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" ' + a + '/>';
  }

  /* ================= NGÂN HÀNG DẠNG BÀI: DANG[chủ đề][dạng] = { ten, f(R) }, R.cao = mức Nâng cao ================= */
  var DANG = [[], [], [], [], []];
  function them(cd, ten, f) { DANG[cd].push({ ten: ten, f: f }); }

  /* ----- 1. Tư duy lô-gic ----- */
  them(0, 'Dãy số theo quy luật', function (R) {
    var ds = [], i, kq, d, a;
    if (R.cao) { // khoảng cách tăng dần
      a = R.n(1, 6); d = R.n(1, 3); ds = [a];
      for (i = 0; i < 4; i++) ds.push(ds[i] + d + i);
      kq = ds[4] + d + 4;
      return cauSo(R, {
        vi: 'Tìm số tiếp theo của dãy số: ' + ds.join(', ') + ', ...',
        en: 'Find the next number in the sequence: ' + ds.join(', ') + ', ...',
        gt: 'Khoảng cách giữa hai số liền nhau tăng dần: ' + [d, d + 1, d + 2, d + 3].join(', ') + '. Khoảng cách tiếp theo là ' + (d + 4) +
          ' nên số cần tìm là ' + ds[4] + ' + ' + (d + 4) + ' = ' + kq + '.'
      }, kq, [ds[4] + d + 3, ds[4] + d + 5]);
    }
    d = R.n(2, 5); a = R.n(1, 9);
    var giam = R.n(0, 2) === 0;
    if (giam) { for (i = 4; i >= 1; i--) ds.push(a + i * d); kq = a; }
    else { for (i = 0; i < 4; i++) ds.push(a + i * d); kq = a + 4 * d; }
    return cauSo(R, {
      vi: 'Tìm số tiếp theo của dãy số: ' + ds.join(', ') + ', ...',
      en: 'Find the next number in the sequence: ' + ds.join(', ') + ', ...',
      gt: 'Mỗi số đứng sau ' + (giam ? 'kém' : 'hơn') + ' số đứng trước ' + d + ' đơn vị. Số tiếp theo là ' +
        ds[3] + (giam ? ' − ' : ' + ') + d + ' = ' + kq + '.'
    }, kq, [giam ? ds[3] - 1 : ds[3] + 1, giam ? kq + d + 1 : kq + d]);
  });
  them(0, 'Bài toán tính tuổi', function (R) {
    var t = R.ten(3), x = R.n(5, 9), p = R.n(2, 4), q = R.n(1, 3), c = x + p - q;
    var de = t[0] + ' ' + x + ' tuổi. ' + t[1] + ' hơn ' + t[0] + ' ' + p + ' tuổi. ' + t[2] + ' kém ' + t[1] + ' ' + q + ' tuổi. ';
    var deEn = t[0] + ' is ' + x + ' years old. ' + t[1] + ' is ' + p + ' years older than ' + t[0] + '. ' + t[2] + ' is ' + q + (q === 1 ? ' year' : ' years') + ' younger than ' + t[1] + '. ';
    var gt = t[1] + ': ' + x + ' + ' + p + ' = ' + (x + p) + ' tuổi. ' + t[2] + ': ' + (x + p) + ' − ' + q + ' = ' + c + ' tuổi.';
    if (R.cao) {
      var kq = x + x + p + c;
      return cauSo(R, {
        vi: de + 'Hỏi tổng số tuổi của ba bạn là bao nhiêu?', en: deEn + 'What is the total age of the three children?',
        gt: gt + ' Tổng số tuổi: ' + x + ' + ' + (x + p) + ' + ' + c + ' = ' + kq + ' tuổi.'
      }, kq, [x + p + c, x + x + p, kq - q]);
    }
    return cauSo(R, { vi: de + 'Hỏi ' + t[2] + ' bao nhiêu tuổi?', en: deEn + 'How old is ' + t[2] + '?', gt: gt }, c, [x + p, x + p + q, x - q]);
  });
  them(0, 'Thứ trong tuần', function (R) {
    var i = R.n(0, 6), k = R.cao ? R.n(8, 12) : R.n(2, 5), sau = R.n(0, 1) === 1, j = ((i + (sau ? k : -k)) % 7 + 7) % 7;
    var ten = function (z) { return THU[z][0] + ' (' + THU[z][1] + ')'; };
    var buoc = [], z, dem = R.cao ? k - 7 : k;
    for (z = 1; z <= dem; z++) buoc.push(THU[((i + (sau ? z : -z)) % 7 + 7) % 7][0]);
    return cauChu(R, {
      vi: 'Hôm nay là ' + THU[i][0] + '. ' + (sau ? k + ' ngày nữa là thứ mấy?' : k + ' ngày trước là thứ mấy?'),
      en: 'Today is ' + THU[i][1] + '. ' + (sau ? 'What day will it be in ' + k + ' days?' : 'What day was it ' + k + ' days ago?'),
      gt: (R.cao ? 'Cứ 7 ngày lại là ' + THU[i][0] + '. ' + k + ' ngày gồm 7 ngày và ' + dem + ' ngày nữa, nên chỉ cần đếm ' : 'Đếm ') +
        (sau ? 'tới' : 'lùi') + ' ' + dem + ' ngày từ ' + THU[i][0] + ': ' + buoc.join(' → ') + '. Đáp án: ' + THU[j][0] + '.'
    }, ten(j), R.tron([ten((j + 1) % 7), ten((j + 6) % 7), ten((j + 2) % 7), ten((j + 5) % 7)]));
  });
  them(0, 'Vị trí trong hàng', function (R) {
    var t = R.ten(2), a, b, m, kq;
    if (R.cao) {
      a = R.n(2, 5); b = R.n(2, 5); m = R.n(1, 4); kq = a + m + b;
      return cauSo(R, {
        vi: 'Các bạn xếp thành một hàng dọc. ' + t[0] + ' đứng thứ ' + a + ' tính từ đầu hàng. ' + t[1] + ' đứng sau ' + t[0] + ' và đứng thứ ' + b +
          ' tính từ cuối hàng. Giữa ' + t[0] + ' và ' + t[1] + ' có ' + m + ' bạn. Hỏi hàng đó có bao nhiêu bạn?',
        en: 'Some children stand in a line. ' + t[0] + ' is ' + thuTu(a) + ' from the front. ' + t[1] + ' stands behind ' + t[0] + ' and is ' + thuTu(b) +
          ' from the back. There ' + (m === 1 ? 'is 1 child' : 'are ' + m + ' children') + ' between ' + t[0] + ' and ' + t[1] + '. How many children are there in the line?',
        gt: 'Từ đầu hàng đến ' + t[0] + ' có ' + a + ' bạn, từ ' + t[1] + ' đến cuối hàng có ' + b + ' bạn, ở giữa có ' + m + ' bạn: ' + a + ' + ' + m + ' + ' + b + ' = ' + kq + ' bạn.'
      }, kq, [kq - 1, kq - 2, kq + 1]);
    }
    a = R.n(3, 7); b = R.n(3, 7); kq = a + b - 1;
    return cauSo(R, {
      vi: 'Các bạn xếp thành một hàng dọc. ' + t[0] + ' đứng thứ ' + a + ' tính từ đầu hàng và đứng thứ ' + b + ' tính từ cuối hàng. Hỏi hàng đó có bao nhiêu bạn?',
      en: 'Some children stand in a line. ' + t[0] + ' is ' + thuTu(a) + ' from the front and ' + thuTu(b) + ' from the back. How many children are there in the line?',
      gt: 'Trước ' + t[0] + ' có ' + (a - 1) + ' bạn, sau ' + t[0] + ' có ' + (b - 1) + ' bạn. Cả hàng: ' + (a - 1) + ' + ' + (b - 1) + ' + 1 = ' + kq + ' bạn.'
    }, kq, [a + b, a + b + 1, a + b - 2]);
  });
  them(0, 'Thay thế tương đương', function (R) {
    var bo = R.chon([['quả dưa', 'quả cam', 'quả mận', 'melon', 'oranges', 'plums', 'orange', 'melons'],
      ['con gà', 'con vịt con', 'con chim sẻ', 'hen', 'ducklings', 'sparrows', 'duckling', 'hens'],
      ['hộp to', 'hộp vừa', 'hộp nhỏ', 'big box', 'medium boxes', 'small boxes', 'medium box', 'big boxes']]);
    var a = R.n(2, 3), b = R.n(2, 3), mot = a * b, sl = R.cao ? 2 : 1, kq = mot * sl;
    return cauSo(R, {
      vi: '1 ' + bo[0] + ' nặng bằng ' + a + ' ' + bo[1] + '. 1 ' + bo[1] + ' nặng bằng ' + b + ' ' + bo[2] + '. Hỏi ' + sl + ' ' + bo[0] + ' nặng bằng bao nhiêu ' + bo[2] + '?',
      en: '1 ' + bo[3] + ' weighs the same as ' + a + ' ' + bo[4] + '. 1 ' + bo[6] + ' weighs the same as ' + b + ' ' + bo[5] + '. How many ' + bo[5] + ' weigh the same as ' + sl + ' ' + (sl === 1 ? bo[3] : bo[7]) + '?',
      gt: 'Thay mỗi ' + bo[1] + ' bằng ' + b + ' ' + bo[2] + ': 1 ' + bo[0] + ' nặng bằng ' + lap(b, a).join(' + ') + ' = ' + mot + ' ' + bo[2] + '.' +
        (R.cao ? ' 2 ' + bo[0] + ' nặng bằng ' + mot + ' + ' + mot + ' = ' + kq + ' ' + bo[2] + '.' : '')
    }, kq, R.cao ? [mot, a + b, kq - b] : [a + b, kq + b, kq - 1]);
  });
  them(0, 'So sánh cao thấp', function (R) {
    var t = R.ten(4), manh = R.tron([[0, 1], [1, 2], [2, 3]]);
    var hoi = R.cao ? R.chon([1, 2]) : R.chon([0, 3]);
    var cauVi = ['cao nhất', 'cao thứ hai', 'cao thứ ba', 'thấp nhất'][hoi], cauEn = ['the tallest', 'the second tallest', 'the third tallest', 'the shortest'][hoi];
    return cauChu(R, {
      vi: manh.map(function (m) { return t[m[0]] + ' cao hơn ' + t[m[1]] + '.'; }).join(' ') + ' Hỏi bạn nào ' + cauVi + '?',
      en: manh.map(function (m) { return t[m[0]] + ' is taller than ' + t[m[1]] + '.'; }).join(' ') + ' Who is ' + cauEn + '?',
      gt: 'Xếp từ cao đến thấp: ' + t.join(', ') + '. Bạn ' + cauVi + ' là ' + t[hoi] + '.'
    }, t[hoi], t.filter(function (x, i) { return i !== hoi; }));
  });
  them(0, 'Quy luật hình', function (R) {
    var h = R.tron(HINH), mau, n;
    if (R.cao) { mau = R.chon([[0, 1, 2, 1], [0, 0, 1, 2], [0, 1, 1, 2], [0, 1, 2, 2]]); n = R.n(8, 10); }
    else { mau = R.chon([[0, 1], [0, 1, 2], [0, 0, 1], [0, 1, 1]]); n = mau.length === 2 ? 5 : 6 + R.n(0, 1); }
    var than = '', i, k;
    for (i = 0; i < n; i++) { k = h[mau[i % mau.length]]; than += veHinh(k.ma, 26 + i * 46, 30, 15, k.mau); }
    than += '<text x="' + (26 + n * 46) + '" y="40" text-anchor="middle" font-size="30" font-weight="800" fill="' + NET + '" font-family="Arial,sans-serif">?</text>';
    var kq = h[mau[n % mau.length]];
    var nhan = function (z) { return hoa(z.vi) + ' (' + hoa(z.en) + ')'; };
    return cauChu(R, {
      vi: 'Các hình được xếp theo quy luật. Hình nào thay cho dấu hỏi?',
      en: 'The shapes follow a pattern. Which shape replaces the question mark?',
      hinh: svg(52 + n * 46, 60, than, 'Dãy hình xếp theo quy luật'),
      gt: 'Các hình lặp lại theo nhóm ' + mau.length + ' hình: ' + mau.map(function (m) { return h[m].vi; }).join(', ') + '. Hình tiếp theo là ' + kq.vi + '.'
    }, nhan(kq), HINH.filter(function (z) { return z !== kq; }).map(nhan));
  });

  /* ----- 2. Số học ----- */
  them(1, 'Cộng nhiều số', function (R) {
    var s = R.cao ? [R.n(6, 19), R.n(6, 19), R.n(6, 19), R.n(6, 19), R.n(6, 19)] : [R.n(4, 15), R.n(4, 15), R.n(3, 12), R.n(3, 12)], kq = tong(s);
    return cauSo(R, { vi: 'Tính: ' + s.join(' + '), en: 'Calculate: ' + s.join(' + '), gt: tinhDan(s) + '.' }, kq, [kq + 10, kq - 10]);
  });
  them(1, 'Cộng trừ liên tiếp', function (R) {
    var a = R.cao ? R.n(45, 70) : R.n(20, 40), b = R.cao ? R.n(6, 19) : R.n(3, 9), c = R.cao ? R.n(8, 25) : R.n(5, 15), d = R.cao ? R.n(6, 19) : R.n(3, 9);
    var t1 = a - b, t2 = t1 + c, kq = t2 - d, bt = a + ' − ' + b + ' + ' + c + ' − ' + d;
    return cauSo(R, {
      vi: 'Tính: ' + bt, en: 'Calculate: ' + bt,
      gt: 'Tính lần lượt từ trái sang phải: ' + a + ' − ' + b + ' = ' + t1 + '; ' + t1 + ' + ' + c + ' = ' + t2 + '; ' + t2 + ' − ' + d + ' = ' + kq + '.'
    }, kq, [a - b - c - d, a - (b + c) + d, kq + 10]);
  });
  them(1, 'Tìm số còn thiếu', function (R) {
    var kieu, a, b, c, d, bt, kq, gt, sai;
    if (R.cao) {
      if (R.n(0, 1)) {
        kq = R.n(5, 15); b = R.n(6, 15); c = R.n(2, 9); d = kq + b - c; bt = '□ + ' + b + ' − ' + c + ' = ' + d;
        gt = 'Trước khi trừ ' + c + ', tổng □ + ' + b + ' bằng ' + d + ' + ' + c + ' = ' + (d + c) + '. Số cần tìm là ' + (d + c) + ' − ' + b + ' = ' + kq + '.'; sai = [d + c, d - b + c + 2, Math.abs(d - b)];
      } else {
        a = R.n(20, 40); kq = R.n(4, 12); c = R.n(3, 12); d = a - kq + c; bt = a + ' − □ + ' + c + ' = ' + d;
        gt = 'Trước khi cộng ' + c + ', hiệu ' + a + ' − □ bằng ' + d + ' − ' + c + ' = ' + (d - c) + '. Số cần tìm là ' + a + ' − ' + (d - c) + ' = ' + kq + '.'; sai = [d - c, kq + c, Math.abs(a - d)];
      }
    } else {
      kieu = R.n(0, 2);
      if (kieu === 0) { kq = R.n(4, 12); b = R.n(5, 15); c = kq + b; bt = '□ + ' + b + ' = ' + c; gt = 'Số cần tìm là ' + c + ' − ' + b + ' = ' + kq + '.'; sai = [c + b]; }
      else if (kieu === 1) { a = R.n(15, 30); kq = R.n(4, 12); c = a - kq; bt = a + ' − □ = ' + c; gt = 'Số cần tìm là ' + a + ' − ' + c + ' = ' + kq + '.'; sai = [a + c]; }
      else { b = R.n(4, 12); c = R.n(5, 15); kq = b + c; bt = '□ − ' + b + ' = ' + c; gt = 'Số cần tìm là ' + c + ' + ' + b + ' = ' + kq + '.'; sai = [Math.abs(c - b)]; }
    }
    return cauSo(R, { vi: 'Tìm số thích hợp điền vào ô trống: ' + bt, en: 'Find the missing number: ' + bt, gt: gt }, kq, sai);
  });
  them(1, 'Cộng các số giống nhau', function (R) {
    var a = R.cao ? R.n(3, 6) : R.n(2, 5), k = R.cao ? R.n(6, 8) : R.n(4, 6), kq = a * k, dem = [];
    for (var i = 1; i <= k; i++) dem.push(a * i);
    return cauSo(R, {
      vi: 'Tính: ' + lap(a, k).join(' + '), en: 'Calculate: ' + lap(a, k).join(' + '),
      gt: 'Có ' + k + ' số ' + a + '. Đếm thêm ' + a + ': ' + dem.join(', ') + '. Kết quả là ' + kq + '.'
    }, kq, [kq - a, kq + a, a + k]);
  });
  them(1, 'Tính nhanh ghép tròn chục', function (R) {
    var a, b, c = R.cao ? R.n(3, 9) : R.n(2, 9), s, kq, gt;
    if (R.cao) {
      a = R.n(11, 18); b = R.n(21, 28); s = R.tron([a, 20 - a, b, 30 - b, c]); kq = 50 + c;
      gt = 'Ghép các cặp tròn chục: ' + a + ' + ' + (20 - a) + ' = 20; ' + b + ' + ' + (30 - b) + ' = 30. Tổng: 20 + 30 + ' + c + ' = ' + kq + '.';
    } else {
      a = R.chon([1, 2, 3, 4]); b = R.chon([6, 7, 8, 9].filter(function (v) { return v !== 10 - a; })); s = R.tron([a, b, 10 - a, 10 - b, c]); kq = 20 + c;
      gt = 'Ghép các cặp tròn chục: ' + a + ' + ' + (10 - a) + ' = 10; ' + b + ' + ' + (10 - b) + ' = 10. Tổng: 10 + 10 + ' + c + ' = ' + kq + '.';
    }
    return cauSo(R, { vi: 'Tính bằng cách thuận tiện nhất: ' + s.join(' + '), en: 'Calculate in the most convenient way: ' + s.join(' + '), gt: gt }, kq, [kq + 10, kq - 10]);
  });
  them(1, 'So sánh kết quả', function (R) {
    var ds = [], gt = [], a, b, c, cong, v, lon = R.n(0, 1) === 1, dem = 0;
    while (ds.length < 4 && dem++ < 300) {
      cong = R.n(0, 1) === 1;
      if (R.cao) { a = R.n(10, 25); b = R.n(3, 9); c = R.n(3, 9); v = cong ? a + b - c : a - b + c; }
      else { a = R.n(8, 20); b = R.n(2, 9); v = cong ? a + b : a - b; }
      if (gt.indexOf(v) < 0) { gt.push(v); ds.push(R.cao ? a + (cong ? ' + ' : ' − ') + b + (cong ? ' − ' : ' + ') + c : a + (cong ? ' + ' : ' − ') + b); }
    }
    var m = lon ? Math.max.apply(null, gt) : Math.min.apply(null, gt);
    return {
      vi: 'Phép tính nào có kết quả ' + (lon ? 'lớn nhất?' : 'nhỏ nhất?'),
      en: 'Which calculation has the ' + (lon ? 'greatest' : 'smallest') + ' result?',
      opts: ds, dung: gt.indexOf(m),
      gt: ds.map(function (x, k) { return x + ' = ' + gt[k]; }).join('; ') + '. Kết quả ' + (lon ? 'lớn' : 'nhỏ') + ' nhất là ' + m + '.'
    };
  });
  them(1, 'Bài toán có lời văn', function (R) {
    var t = R.ten(2), vat = R.chon([['viên bi', 'marbles'], ['cái kẹo', 'sweets'], ['nhãn vở', 'stickers'], ['quyển truyện', 'storybooks']]), a, b, c, kq;
    if (R.cao) {
      a = R.n(8, 15); b = R.n(3, 8); kq = a + a + b;
      return cauSo(R, {
        vi: t[0] + ' có ' + a + ' ' + vat[0] + '. ' + t[1] + ' có nhiều hơn ' + t[0] + ' ' + b + ' ' + vat[0] + '. Hỏi cả hai bạn có tất cả bao nhiêu ' + vat[0] + '?',
        en: t[0] + ' has ' + a + ' ' + vat[1] + '. ' + t[1] + ' has ' + b + ' more ' + vat[1] + ' than ' + t[0] + '. How many ' + vat[1] + ' do they have altogether?',
        gt: t[1] + ' có ' + a + ' + ' + b + ' = ' + (a + b) + ' ' + vat[0] + '. Cả hai bạn có ' + a + ' + ' + (a + b) + ' = ' + kq + ' ' + vat[0] + '.'
      }, kq, [a + b, a + a, kq + b]);
    }
    a = R.n(10, 20); b = R.n(3, 8); c = R.n(4, 9); kq = a - b + c;
    return cauSo(R, {
      vi: t[0] + ' có ' + a + ' ' + vat[0] + '. ' + t[0] + ' cho bạn ' + b + ' ' + vat[0] + ', sau đó được mẹ cho thêm ' + c + ' ' + vat[0] + '. Hỏi bây giờ ' + t[0] + ' có bao nhiêu ' + vat[0] + '?',
      en: t[0] + ' has ' + a + ' ' + vat[1] + '. ' + t[0] + ' gives away ' + b + ' ' + vat[1] + ', then gets ' + c + ' more from Mum. How many ' + vat[1] + ' does ' + t[0] + ' have now?',
      gt: 'Sau khi cho: ' + a + ' − ' + b + ' = ' + (a - b) + '. Được cho thêm: ' + (a - b) + ' + ' + c + ' = ' + kq + ' ' + vat[0] + '.'
    }, kq, [a + b + c, a - b, a - b - c]);
  });

  /* ----- 3. Lý thuyết số ----- */
  them(2, 'Dãy số xen kẽ', function (R) {
    var a = R.n(1, 5), p = R.cao ? R.n(2, 4) : R.n(1, 3), sg = R.cao ? 1 : -1, b = R.cao ? R.n(10, 15) : R.n(18, 26), q = R.cao ? R.n(2, 5) : R.n(1, 3);
    var n = R.cao ? R.n(7, 8) : R.n(6, 7), ds = [], i;
    var so = function (k) { return k % 2 === 0 ? a + (k / 2) * p : b + sg * ((k - 1) / 2) * q; };
    for (i = 0; i < n; i++) ds.push(so(i));
    var kq = so(n), le = ds.filter(function (v, k) { return k % 2 === 0; }), chan = ds.filter(function (v, k) { return k % 2 === 1; });
    return cauSo(R, {
      vi: 'Tìm số tiếp theo của dãy số: ' + ds.join(', ') + ', ...',
      en: 'Find the next number in the sequence: ' + ds.join(', ') + ', ...',
      gt: 'Dãy gồm hai dãy xen kẽ nhau. Dãy thứ nhất: ' + le.join(', ') + ' (mỗi lần thêm ' + p + '). Dãy thứ hai: ' + chan.join(', ') +
        ' (mỗi lần ' + (sg > 0 ? 'thêm ' : 'bớt ') + q + '). Số tiếp theo thuộc dãy thứ ' + (n % 2 === 0 ? 'nhất' : 'hai') + ' nên là ' + kq + '.'
    }, kq, [n % 2 === 0 ? b + sg * (n / 2) * q : a + ((n + 1) / 2) * p, ds[n - 1] + 1, ds[n - 1] - 1]);
  });
  them(2, 'Số chẵn, số lẻ', function (R) {
    var lo = R.cao ? R.n(17, 40) : R.n(8, 15), hi = lo + (R.cao ? R.n(14, 24) : R.n(8, 14)), chan = R.n(0, 1) === 1;
    var ds = day(lo, hi).filter(function (v) { return (v % 2 === 0) === chan; });
    return cauSo(R, {
      vi: 'Từ ' + lo + ' đến ' + hi + ' có bao nhiêu số ' + (chan ? 'chẵn?' : 'lẻ?'),
      en: 'How many ' + (chan ? 'even' : 'odd') + ' numbers are there from ' + lo + ' to ' + hi + '?',
      gt: 'Các số ' + (chan ? 'chẵn' : 'lẻ') + ' là: ' + ds.join(', ') + '. Có ' + ds.length + ' số.'
    }, ds.length, [hi - lo + 1 - ds.length, hi - lo]);
  });
  them(2, 'Lập số lớn nhất, nhỏ nhất', function (R) {
    var cs = R.tron(day(1, 9)).slice(0, 3);
    if (R.cao || R.n(0, 1) === 1) cs.push(0);
    cs.sort(function (a, b) { return a - b; });
    var tat = [], i, j;
    for (i = 0; i < cs.length; i++) for (j = 0; j < cs.length; j++) if (i !== j && cs[i] !== 0) tat.push(cs[i] * 10 + cs[j]);
    tat.sort(function (a, b) { return a - b; });
    var L = tat[tat.length - 1], S = tat[0], dau = 'Dùng các chữ số ' + cs.join(', ') + ' để lập các số có hai chữ số khác nhau. ';
    var dauEn = 'Use the digits ' + vaEn(cs) + ' to form 2-digit numbers with different digits. ';
    if (R.cao) {
      return cauSo(R, {
        vi: dau + 'Hiệu của số lớn nhất và số nhỏ nhất lập được là bao nhiêu?',
        en: dauEn + 'What is the difference between the greatest and the smallest numbers that can be formed?',
        gt: 'Số lớn nhất là ' + L + ', số nhỏ nhất là ' + S + ' (chữ số 0 không đứng ở hàng chục). Hiệu: ' + L + ' − ' + S + ' = ' + (L - S) + '.'
      }, L - S, [L - tat[1], L - S + 10, L - S - 10]);
    }
    var lon = R.n(0, 1) === 1, kq = lon ? L : S;
    return cauSo(R, {
      vi: dau + 'Số ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + ' lập được là số nào?',
      en: dauEn + 'What is the ' + (lon ? 'greatest' : 'smallest') + ' number that can be formed?',
      gt: (lon ? 'Chọn chữ số lớn nhất làm hàng chục, chữ số lớn thứ hai làm hàng đơn vị'
        : 'Chọn chữ số nhỏ nhất khác 0 làm hàng chục, chữ số nhỏ nhất còn lại làm hàng đơn vị') + ': ' + kq + '.'
    }, kq, lon ? [tat[tat.length - 2], tat[tat.length - 3], S] : [tat[1], tat[2], L], true);
  });
  them(2, 'Chữ số hàng chục, hàng đơn vị', function (R) {
    var t, u, k, kq;
    if (R.cao) {
      t = R.n(2, 9); u = R.n(0, t - 1); kq = t * 10 + u;
      return cauSo(R, {
        vi: 'Một số có hai chữ số. Tổng hai chữ số bằng ' + (t + u) + '. Chữ số hàng chục lớn hơn chữ số hàng đơn vị ' + (t - u) + ' đơn vị. Số đó là số nào?',
        en: 'A 2-digit number has digits that add up to ' + (t + u) + '. Its tens digit is ' + (t - u) + ' more than its ones digit. What is the number?',
        gt: 'Trong các cặp chữ số có tổng bằng ' + (t + u) + ', cặp ' + t + ' và ' + u + ' có hiệu bằng ' + (t - u) + '. Chữ số lớn hơn đứng ở hàng chục nên số cần tìm là ' + kq + '.'
      }, kq, [u * 10 + t, (t - 1) * 10 + u + 1, t < 9 && u > 0 ? (t + 1) * 10 + u - 1 : -1, t * 10 + (t - u)].filter(function (v) { return v >= 10 && v <= 99; }), true);
    }
    t = R.n(1, 6); k = R.n(1, 3); u = t + k; kq = t * 10 + u;
    return cauSo(R, {
      vi: 'Một số có hai chữ số. Chữ số hàng chục là ' + t + '. Chữ số hàng đơn vị lớn hơn chữ số hàng chục ' + k + ' đơn vị. Số đó là số nào?',
      en: 'A 2-digit number has tens digit ' + t + '. Its ones digit is ' + k + ' more than its tens digit. What is the number?',
      gt: 'Chữ số hàng đơn vị là ' + t + ' + ' + k + ' = ' + u + '. Số cần tìm là ' + kq + '.'
    }, kq, [u * 10 + t, t * 10 + k, t * 10 + t], true);
  });
  them(2, 'Điền dấu cộng, trừ', function (R) {
    var a, b, c, d, s, r, dem = 0, dau = function (x) { return x ? '+' : '−'; };
    if (R.cao) {
      do {
        a = R.n(15, 30); b = R.n(2, 9); c = R.n(2, 9); d = R.n(2, 9); s = [R.n(0, 1), R.n(0, 1), R.n(0, 1)];
        r = a + (s[0] ? b : -b) + (s[1] ? c : -c) + (s[2] ? d : -d);
      } while ((b === c || b === d || c === d || b === c + d || c === b + d || d === b + c || r < 0) && dem++ < 300);
      var nhan = function (x) { return dau(x[0]) + ' , ' + dau(x[1]) + ' , ' + dau(x[2]); }, khac = [], i;
      for (i = 0; i < 8; i++) { var x = [i >> 2 & 1, i >> 1 & 1, i & 1]; if (nhan(x) !== nhan(s)) khac.push(nhan(x)); }
      return cauChu(R, {
        vi: 'Điền dấu + hoặc − vào ba ô trống để được phép tính đúng: ' + a + ' □ ' + b + ' □ ' + c + ' □ ' + d + ' = ' + r + '. Ba dấu lần lượt là:',
        en: 'Fill in + or − to make the equation true: ' + a + ' □ ' + b + ' □ ' + c + ' □ ' + d + ' = ' + r + '. The three signs, in order, are:',
        gt: 'Thử lần lượt các cách điền, chỉ có một cách đúng: ' + a + ' ' + dau(s[0]) + ' ' + b + ' ' + dau(s[1]) + ' ' + c + ' ' + dau(s[2]) + ' ' + d + ' = ' + r + '.'
      }, nhan(s), R.tron(khac));
    }
    do {
      a = R.n(10, 20); b = R.n(2, 8); c = R.n(2, 8); s = [R.n(0, 1), R.n(0, 1)];
      r = a + (s[0] ? b : -b) + (s[1] ? c : -c);
    } while ((b === c || r < 0) && dem++ < 100);
    return {
      vi: 'Điền dấu + hoặc − vào hai ô trống để được phép tính đúng: ' + a + ' □ ' + b + ' □ ' + c + ' = ' + r + '. Hai dấu lần lượt là:',
      en: 'Fill in + or − to make the equation true: ' + a + ' □ ' + b + ' □ ' + c + ' = ' + r + '. The two signs, in order, are:',
      opts: ['+ và +', '+ và −', '− và +', '− và −'], dung: (s[0] ? 0 : 2) + (s[1] ? 0 : 1),
      gt: 'Thử lần lượt các cách điền, chỉ có một cách đúng: ' + a + ' ' + dau(s[0]) + ' ' + b + ' ' + dau(s[1]) + ' ' + c + ' = ' + r + '.'
    };
  });
  them(2, 'Số liền trước, số liền sau', function (R) {
    var x;
    if (R.cao) {
      x = R.n(11, 40);
      return cauSo(R, {
        vi: 'Tổng của số liền trước và số liền sau của ' + x + ' là bao nhiêu?',
        en: 'What is the sum of the number just before ' + x + ' and the number just after ' + x + '?',
        gt: 'Số liền trước của ' + x + ' là ' + (x - 1) + ', số liền sau là ' + (x + 1) + '. Tổng: ' + (x - 1) + ' + ' + (x + 1) + ' = ' + 2 * x + '.'
      }, 2 * x, [2 * x - 1, 2 * x + 1, 2 * x + 2, 2 * x - 2], true);
    }
    x = R.n(11, 88);
    return cauSo(R, {
      vi: 'Số liền trước của một số là ' + (x - 1) + '. Số liền sau của số đó là số nào?',
      en: 'The number just before a certain number is ' + (x - 1) + '. What is the number just after that number?',
      gt: 'Số đó là ' + (x - 1) + ' + 1 = ' + x + '. Số liền sau của ' + x + ' là ' + (x + 1) + '.'
    }, x + 1, [x, x - 1, x + 2], true);
  });
  them(2, 'Đếm số theo chữ số', function (R) {
    var kieu = R.n(0, 1), s, ds = [], x, t, u, vi, en, ok;
    if (kieu === 0) {
      s = R.cao ? R.n(10, 16) : R.n(2, 9);
      vi = 'tổng hai chữ số của số đó bằng ' + s; en = 'have digits that add up to ' + s;
      ok = function () { return t + u === s; };
    } else if (R.cao) {
      s = R.n(1, 6);
      vi = 'chữ số hàng đơn vị lớn hơn chữ số hàng chục đúng ' + s + ' đơn vị'; en = 'have a ones digit that is exactly ' + s + ' more than the tens digit';
      ok = function () { return u - t === s; };
    } else {
      s = R.n(3, 8);
      vi = 'chữ số hàng chục lớn hơn chữ số hàng đơn vị đúng ' + s + ' đơn vị'; en = 'have a tens digit that is exactly ' + s + ' more than the ones digit';
      ok = function () { return t - u === s; };
    }
    for (x = 10; x <= 99; x++) { t = Math.floor(x / 10); u = x % 10; if (ok()) ds.push(x); }
    return cauSo(R, {
      vi: 'Có bao nhiêu số có hai chữ số mà ' + vi + '?', en: 'How many 2-digit numbers ' + en + '?',
      gt: 'Xét lần lượt chữ số hàng chục từ 1 đến 9, các số thoả mãn là: ' + ds.join(', ') + '. Có ' + ds.length + ' số.'
    }, ds.length, [ds.length - 1, ds.length + 1]);
  });

  /* ----- 4. Hình học ----- */
  them(3, 'Đếm hình tam giác', function (R) {
    var kt = R.cao ? R.chon([[2, 1], [3, 1], [4, 1], [2, 2], [3, 2], [6, 0]]) : [R.n(2, 5), 0], n = kt[0], h = kt[1], lat = R.n(0, 1) === 1, nen = R.chon(['#fff3bf', '#d0ebff', '#ffe3e3']);
    var mot = n * (n + 1) / 2, kq = (h + 1) * mot, i, bc = [], dy = lat ? 150 : 14, yd = lat ? 14 : 150;
    var than = '<polygon points="150,' + dy + ' 30,' + yd + ' 270,' + yd + '" ' + net(nen) + '/>';
    for (i = 1; i < n; i++) than += '<line x1="150" y1="' + dy + '" x2="' + (30 + 240 * i / n) + '" y2="' + yd + '" stroke="' + NET + '" stroke-width="2.5"/>';
    (h === 1 ? [0.54] : h === 2 ? [0.4, 0.72] : []).forEach(function (f) {
      var y = (dy + f * (yd - dy)).toFixed(1);
      than += '<line x1="' + (150 - 120 * f).toFixed(1) + '" y1="' + y + '" x2="' + (150 + 120 * f).toFixed(1) + '" y2="' + y + '" stroke="' + NET + '" stroke-width="2.5"/>';
    });
    for (i = n; i >= 1; i--) bc.push(i);
    return cauSo(R, {
      vi: 'Hình dưới đây có bao nhiêu hình tam giác?', en: 'How many triangles are there in the figure below?',
      hinh: svg(300, 164, than, 'Tam giác lớn được chia bởi các đoạn thẳng'),
      gt: h
        ? 'Tính từ đỉnh chung đến mỗi đường ngang đều có ' + bc.join(' + ') + ' = ' + mot + ' hình tam giác. Có ' + (h + 1) + ' đường ngang (kể cả cạnh đối diện với đỉnh chung): ' + lap(mot, h + 1).join(' + ') + ' = ' + kq + ' hình.'
        : 'Tam giác gồm 1 phần: ' + n + ' hình; gồm 2 phần liền nhau: ' + (n - 1) + ' hình' + (n > 2 ? '; cứ thế tiếp tục' : '') + '. Tổng: ' + bc.join(' + ') + ' = ' + kq + ' hình tam giác.'
    }, kq, h ? [mot, kq - n, kq + 2] : [n, n + 1, kq - 1]);
  });
  them(3, 'Đếm hình chữ nhật', function (R) {
    var n = R.cao ? R.n(2, 3) : R.n(2, 4), mot = n * (n + 1) / 2, kq = R.cao ? 3 * mot : mot, rong = R.tron([50, 64, 78, 92]).slice(0, n), x = 20, than = '', bc = [], i;
    for (i = 0; i < n; i++) {
      than += '<rect x="' + x + '" y="16" width="' + rong[i] + '" height="' + (R.cao ? 32 : 40) + '" ' + net('#d0ebff') + '/>';
      if (R.cao) than += '<rect x="' + x + '" y="48" width="' + rong[i] + '" height="46" ' + net('#d0ebff') + '/>';
      x += rong[i];
    }
    for (i = n; i >= 1; i--) bc.push(i);
    return cauSo(R, {
      vi: 'Hình dưới đây có bao nhiêu hình chữ nhật?', en: 'How many rectangles are there in the figure below?',
      hinh: svg(x + 20, R.cao ? 110 : 72, than, 'Một hình chữ nhật lớn được chia thành các hình chữ nhật nhỏ'),
      gt: R.cao
        ? 'Hàng trên có ' + bc.join(' + ') + ' = ' + mot + ' hình chữ nhật, hàng dưới có ' + mot + ' hình, ghép cả hai hàng có thêm ' + mot + ' hình. Tổng: ' + mot + ' + ' + mot + ' + ' + mot + ' = ' + kq + ' hình.'
        : 'Hình chữ nhật gồm 1 ô: ' + n + ' hình; gồm 2 ô liền nhau: ' + (n - 1) + ' hình' + (n > 2 ? '; cứ thế tiếp tục' : '') + '. Tổng: ' + bc.join(' + ') + ' = ' + kq + ' hình chữ nhật.'
    }, kq, R.cao ? [2 * n, 2 * mot, kq - 1] : [n, n + 1, kq - 1]);
  });
  them(3, 'Đếm hình vuông', function (R) {
    var kt = R.cao ? R.chon([[2, 4, 0], [4, 2, 0], [3, 3, 0], [3, 4, 0], [4, 3, 0], [3, 3, 1], [2, 4, 1], [3, 4, 1]])
      : R.chon([[1, 3, 0], [1, 4, 0], [1, 5, 0], [2, 2, 0], [2, 3, 0], [3, 2, 0], [2, 3, 1], [3, 2, 1]]);
    var r = kt[0], c = kt[1], bo = kt[2] ? R.chon([[0, 0], [0, c - 1], [r - 1, 0], [r - 1, c - 1]]) : null, o = 40, than = '', i, j, k, v, kq = 0, bc = [], soO = 0;
    var co = function (y, x) { return y >= 0 && x >= 0 && y < r && x < c && !(bo && bo[0] === y && bo[1] === x); };
    for (i = 0; i < r; i++) for (j = 0; j < c; j++) if (co(i, j)) { soO++; than += '<rect x="' + (20 + j * o) + '" y="' + (14 + i * o) + '" width="' + o + '" height="' + o + '" ' + net('#d3f9d8') + '/>'; }
    for (k = 1; k <= Math.min(r, c); k++) {
      v = 0;
      for (i = 0; i + k <= r; i++) for (j = 0; j + k <= c; j++) {
        var du = true, y, x;
        for (y = i; y < i + k; y++) for (x = j; x < j + k; x++) if (!co(y, x)) du = false;
        if (du) v++;
      }
      if (v) { kq += v; bc.push('cạnh ' + k + ' ô: ' + v + ' hình'); }
    }
    return cauSo(R, {
      vi: 'Hình dưới đây có bao nhiêu hình vuông?', en: 'How many squares are there in the figure below?',
      hinh: svg(40 + c * o, 28 + r * o, than, 'Hình ghép từ ' + soO + ' ô vuông nhỏ'),
      gt: 'Đếm theo kích thước: ' + bc.join('; ') + '. Tổng cộng ' + kq + ' hình vuông.'
    }, kq, [soO, kq - 1, kq + 2]);
  });
  them(3, 'Đếm khối lập phương', function (R) {
    var cot = R.cao ? R.n(4, 5) : R.n(3, 4), toiDa = R.cao ? 4 : 3, cao = [], i, j, s = 36, than = '', x, y, kq;
    for (i = 0; i < cot; i++) cao.push(R.n(1, toiDa));
    kq = tong(cao);
    var dayHinh = 18 + toiDa * s;
    for (i = 0; i < cot; i++) for (j = 0; j < cao[i]; j++) {
      x = 20 + i * s; y = dayHinh - (j + 1) * s;
      than += '<polygon points="' + (x + s) + ',' + y + ' ' + (x + s + 13) + ',' + (y - 13) + ' ' + (x + s + 13) + ',' + (y + s - 13) + ' ' + (x + s) + ',' + (y + s) + '" ' + net('#f08c00') + '/>' +
        '<polygon points="' + x + ',' + y + ' ' + (x + 13) + ',' + (y - 13) + ' ' + (x + s + 13) + ',' + (y - 13) + ' ' + (x + s) + ',' + y + '" ' + net('#ffe066') + '/>' +
        '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" ' + net('#ffc078') + '/>';
    }
    return cauSo(R, {
      vi: 'Các khối lập phương xếp thành một hàng như hình dưới đây, không có khối nào bị che khuất. Hỏi có tất cả bao nhiêu khối?',
      en: 'The cubes below are stacked in one row and no cube is hidden. How many cubes are there in total?',
      hinh: svg(54 + cot * s, dayHinh + 14, than, 'Các cột khối lập phương xếp cạnh nhau'),
      gt: 'Đếm từng cột từ trái sang phải: ' + cao.join(' + ') + ' = ' + kq + ' khối.'
    }, kq, [kq - 1, kq + 1, cot]);
  });
  them(3, 'Đếm số cạnh', function (R) {
    var p = [], n, i, g, rr, g0;
    if (R.cao) {
      var mau = R.chon([
        [[20, 20], [70, 20], [70, 100], [140, 100], [140, 150], [20, 150]],
        [[20, 20], [160, 20], [160, 65], [112, 65], [112, 150], [68, 150], [68, 65], [20, 65]],
        [[20, 20], [65, 20], [65, 105], [115, 105], [115, 20], [160, 20], [160, 150], [20, 150]],
        [[70, 20], [110, 20], [110, 65], [160, 65], [160, 105], [110, 105], [110, 150], [70, 150], [70, 105], [20, 105], [20, 65], [70, 65]],
        [[20, 150], [20, 110], [65, 110], [65, 65], [110, 65], [110, 20], [160, 20], [160, 150]],
        [[20, 65], [100, 65], [100, 25], [165, 85], [100, 145], [100, 105], [20, 105]],
        [[20, 20], [110, 20], [110, 65], [160, 65], [160, 150], [70, 150], [70, 105], [20, 105]],
        [[20, 20], [60, 20], [60, 70], [120, 70], [120, 20], [160, 20], [160, 150], [120, 150], [120, 105], [60, 105], [60, 150], [20, 150]]
      ]), lx = R.n(0, 1), ly = R.n(0, 1);
      n = mau.length; p = mau.map(function (m) { return (lx ? 184 - m[0] : m[0]) + ',' + (ly ? 170 - m[1] : m[1]); });
    } else {
      n = R.n(4, 8); g0 = R.n(0, 5) / 10;
      for (i = 0; i < n; i++) { g = g0 + i * 2 * Math.PI / n; rr = 46 + R.n(0, 16); p.push((90 + rr * Math.cos(g)).toFixed(1) + ',' + (84 + rr * Math.sin(g)).toFixed(1)); }
    }
    return cauSo(R, {
      vi: 'Hình dưới đây có bao nhiêu cạnh?', en: 'How many sides does the shape below have?',
      hinh: svg(184, 170, '<polygon points="' + p.join(' ') + '" ' + net('#e5dbff') + '/>', 'Một hình có nhiều cạnh'),
      gt: 'Đánh dấu một cạnh rồi đếm lần lượt quanh hình, mỗi đoạn thẳng là một cạnh: có ' + n + ' cạnh.'
    }, n, R.cao ? [n - 2, n + 2] : [n + 1, n + 2]);
  });
  them(3, 'Nhận biết và đếm hình', function (R) {
    var tongO = R.cao ? 16 : 12, cotO = 4, o, i, k, dem, than = '', hai = R.tron(HINH), A = hai[0], B = hai[1], lan = 0;
    var soLuong = function (z) { return o.filter(function (v) { return v === z; }).length; };
    do {
      o = []; for (i = 0; i < tongO; i++) o.push(R.chon(HINH));
      dem = soLuong(A);
    } while ((R.cao ? !(dem - soLuong(B) >= 1 && dem - soLuong(B) <= 4 && soLuong(B) >= 1) : (dem < 3 || dem > 6)) && lan++ < 500);
    for (i = 0; i < tongO; i++) { k = o[i]; than += veHinh(k.ma, 30 + (i % cotO) * 56, 30 + Math.floor(i / cotO) * 54, 17, k.mau); }
    var hinh = svg(228, 6 + (tongO / cotO) * 54, than, 'Nhiều hình gồm hình tròn, hình vuông, hình tam giác và ngôi sao');
    if (R.cao) {
      var b = soLuong(B);
      return cauSo(R, {
        vi: 'Trong hình dưới đây, số ' + A.vi + ' nhiều hơn số ' + B.vi + ' bao nhiêu hình?',
        en: 'In the picture below, how many more ' + A.ens + ' than ' + B.ens + ' are there?',
        hinh: hinh, gt: 'Có ' + dem + ' ' + A.vi + ' và ' + b + ' ' + B.vi + '. Số ' + A.vi + ' nhiều hơn: ' + dem + ' − ' + b + ' = ' + (dem - b) + ' hình.'
      }, dem - b, [dem, b, dem + b]);
    }
    return cauSo(R, {
      vi: 'Trong hình dưới đây có bao nhiêu ' + A.vi + '?', en: 'How many ' + A.ens + ' are there in the picture below?',
      hinh: hinh, gt: 'Đếm lần lượt từng hàng, chỉ đếm ' + A.vi + ': có ' + dem + ' hình.'
    }, dem, []);
  });
  them(3, 'Đếm đoạn thẳng', function (R) {
    var chu = R.chon(['ABCDEFG', 'MNPQRST', 'EGHIKLM', 'CDEGHIK', 'OPQRSTU']), vong = R.cao && R.n(0, 1) === 1, n = vong ? R.n(4, 6) : R.cao ? R.n(6, 7) : R.n(3, 5);
    var kq = n * (n - 1) / 2, than = '', i, j, ds = [], g, x, y;
    var diem = function (px, py, tx, ty, c) {
      return '<circle cx="' + px + '" cy="' + py + '" r="5" fill="#e03131"/><text x="' + tx + '" y="' + ty + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + NET + '" font-family="Arial,sans-serif">' + c + '</text>';
    };
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) ds.push(chu[i] + chu[j]);
    if (vong) {
      for (i = 0; i < n; i++) {
        g = -Math.PI / 2 + i * 2 * Math.PI / n; x = 110 + 66 * Math.cos(g); y = 96 + 66 * Math.sin(g);
        than += diem(x.toFixed(1), y.toFixed(1), (110 + 86 * Math.cos(g)).toFixed(1), (102 + 86 * Math.sin(g)).toFixed(1), chu[i]);
      }
      return cauSo(R, {
        vi: 'Cho ' + n + ' điểm như hình dưới đây, không có ba điểm nào thẳng hàng. Nối mỗi cặp điểm bằng một đoạn thẳng. Hỏi vẽ được tất cả bao nhiêu đoạn thẳng?',
        en: 'There are ' + n + ' points as shown below, and no three of them lie on one line. Every two points are joined by a line segment. How many line segments are drawn in total?',
        hinh: svg(220, 196, than, n + ' điểm xếp thành vòng'),
        gt: 'Các đoạn thẳng: ' + ds.join(', ') + '. Có ' + kq + ' đoạn thẳng.'
      }, kq, [n, 2 * n, kq + 1]);
    }
    than = '<line x1="14" y1="34" x2="' + (46 + (n - 1) * 56) + '" y2="34" stroke="' + NET + '" stroke-width="2.5"/>';
    for (i = 0; i < n; i++) than += diem(30 + i * 56, 34, 30 + i * 56, 20, chu[i]);
    return cauSo(R, {
      vi: 'Trên một đường thẳng có ' + n + ' điểm như hình dưới đây. Hỏi có tất cả bao nhiêu đoạn thẳng?',
      en: 'There are ' + n + ' points on a line as shown below. How many line segments are there in total?',
      hinh: svg(60 + (n - 1) * 56, 50, than, n + ' điểm nằm trên một đường thẳng'),
      gt: 'Các đoạn thẳng: ' + ds.join(', ') + '. Có ' + kq + ' đoạn thẳng.'
    }, kq, [n, n - 1, kq + 1]);
  });

  /* ----- 5. Tổ hợp ----- */
  them(4, 'Lập số có hai chữ số', function (R) {
    var coKhong = R.n(0, 1) === 1, cs = R.tron(day(1, 9)).slice(0, R.cao ? (coKhong ? 3 : 4) : (coKhong ? 2 : 3));
    if (coKhong) cs.push(0);
    cs.sort(function (a, b) { return a - b; });
    var tat = [], i, j, n = cs.length;
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (i !== j && cs[i] !== 0) tat.push(cs[i] * 10 + cs[j]);
    return cauSo(R, {
      vi: 'Từ các chữ số ' + cs.join(', ') + ' có thể lập được bao nhiêu số có hai chữ số khác nhau?',
      en: 'How many 2-digit numbers with different digits can be formed from the digits ' + vaEn(cs) + '?',
      gt: (cs[0] === 0 ? 'Chữ số 0 không đứng ở hàng chục. ' : '') + 'Các số lập được: ' + tat.join(', ') + '. Có ' + tat.length + ' số.'
    }, tat.length, [n * n, n * (n - 1), n]);
  });
  them(4, 'Chọn trang phục', function (R) {
    var t = R.ten(1)[0], a = R.n(2, 3), b = R.cao ? R.n(2, 3) : R.n(2, 4), ab = a * b;
    if (R.cao) {
      return cauSo(R, {
        vi: t + ' có ' + a + ' chiếc áo, ' + b + ' chiếc quần và 2 chiếc mũ, tất cả đều khác nhau. Hỏi ' + t + ' có bao nhiêu cách chọn một bộ gồm 1 áo, 1 quần và 1 mũ?',
        en: t + ' has ' + a + ' shirts, ' + b + ' pairs of trousers and 2 hats, all different. In how many ways can ' + t + ' choose an outfit of 1 shirt, 1 pair of trousers and 1 hat?',
        gt: 'Chọn áo và quần: ' + lap(b, a).join(' + ') + ' = ' + ab + ' cách. Mỗi cách đó đội được 2 chiếc mũ khác nhau: ' + ab + ' + ' + ab + ' = ' + 2 * ab + ' cách.'
      }, 2 * ab, [ab, a + b + 2, ab + 2]);
    }
    return cauSo(R, {
      vi: t + ' có ' + a + ' chiếc áo khác nhau và ' + b + ' chiếc quần khác nhau. Hỏi ' + t + ' có bao nhiêu cách chọn một bộ gồm 1 áo và 1 quần?',
      en: t + ' has ' + a + ' different shirts and ' + b + ' different pairs of trousers. In how many ways can ' + t + ' choose an outfit of 1 shirt and 1 pair of trousers?',
      gt: 'Mỗi chiếc áo ghép được với ' + b + ' chiếc quần. Có ' + a + ' chiếc áo nên có ' + lap(b, a).join(' + ') + ' = ' + ab + ' cách.'
    }, ab, [a + b, ab - 1]);
  });
  them(4, 'Bắt tay, tặng quà', function (R) {
    var n = R.n(3, 6), kq, bc = [], i, b;
    if (R.cao) {
      kq = n * (n - 1);
      b = R.chon([
        ['Có ' + n + ' bạn, mỗi bạn tặng cho mỗi bạn còn lại một tấm thiệp. Hỏi có tất cả bao nhiêu tấm thiệp được tặng?',
          'There are ' + n + ' friends. Each friend gives one card to each of the other friends. How many cards are given in total?', 'bạn tặng', 'tấm thiệp'],
        ['Có ' + n + ' bạn, mỗi bạn viết cho mỗi bạn còn lại một lá thư. Hỏi có tất cả bao nhiêu lá thư?',
          'There are ' + n + ' friends. Each friend writes one letter to each of the other friends. How many letters are written in total?', 'bạn viết', 'lá thư'],
        ['Có ' + n + ' đội bóng, mỗi đội đến sân của từng đội còn lại để đá đúng một trận. Hỏi có tất cả bao nhiêu trận đấu?',
          'There are ' + n + ' football teams. Each team plays exactly one away match at the ground of each of the other teams. How many matches are played in total?', 'đội đá sân khách', 'trận đấu']
      ]);
      return cauSo(R, {
        vi: b[0], en: b[1],
        gt: 'Mỗi ' + b[2] + ' ' + (n - 1) + ' ' + b[3] + '. Có ' + n + ' ' + b[2].split(' ')[0] + ' nên có ' + lap(n - 1, n).join(' + ') + ' = ' + kq + ' ' + b[3] + '.'
      }, kq, [kq / 2, n * n, n]);
    }
    kq = n * (n - 1) / 2;
    for (i = n - 1; i >= 1; i--) bc.push(i);
    b = R.chon([
      ['Có ' + n + ' bạn gặp nhau, hai bạn bất kì bắt tay nhau đúng một lần. Hỏi có tất cả bao nhiêu cái bắt tay?',
        n + ' friends meet. Every two friends shake hands exactly once. How many handshakes are there in total?', 'Bạn', 'bắt tay', 'bạn', 'cái bắt tay'],
      ['Có ' + n + ' bạn thi đấu cờ, hai bạn bất kì đấu với nhau đúng một ván. Hỏi có tất cả bao nhiêu ván cờ?',
        n + ' children play chess. Every two children play exactly one game against each other. How many games are played in total?', 'Bạn', 'đấu với', 'bạn', 'ván cờ'],
      ['Có ' + n + ' hòn đảo, giữa hai hòn đảo bất kì có đúng một cây cầu. Hỏi có tất cả bao nhiêu cây cầu?',
        'There are ' + n + ' islands. There is exactly one bridge between every two islands. How many bridges are there in total?', 'Đảo', 'nối với', 'đảo', 'cây cầu']
    ]);
    return cauSo(R, {
      vi: b[0], en: b[1],
      gt: b[2] + ' thứ nhất ' + b[3] + ' ' + (n - 1) + ' ' + b[4] + ', ' + b[4] + ' thứ hai ' + b[3] + ' thêm ' + (n - 2) + ' ' + b[4] + ', cứ thế tiếp tục: ' + bc.join(' + ') + ' = ' + kq + ' ' + b[5] + '.'
    }, kq, [n, n * (n - 1), kq + 1]);
  });
  them(4, 'Cách trả tiền', function (R) {
    var bo = R.cao ? R.chon([[[1, 2], [8, 9, 10, 11]], [[1, 2, 5], [8, 9, 10]], [[2, 5], [20, 22]]])
      : R.chon([[[1, 2], [4, 5, 6, 7]], [[1, 5], [6, 10, 11]], [[2, 5], [10, 12, 14]], [[1, 2, 5], [5, 6, 7]]]);
    var xu = bo[0], N = R.chon(bo[1]), cach = [], t = R.ten(1)[0];
    (function tim(k, con, dang) {
      if (k < 0) { if (con === 0) cach.push(dang.slice()); return; }
      for (var q = Math.floor(con / xu[k]); q >= 0; q--) tim(k - 1, con - q * xu[k], dang.concat(lap(xu[k], q)));
    })(xu.length - 1, N, []);
    var gon = function (c) { // 2 + 2 + 1 + 1 → "2 tờ 2 nghìn, 2 tờ 1 nghìn"
      var m = {}; c.forEach(function (v) { m[v] = (m[v] || 0) + 1; });
      return Object.keys(m).map(Number).sort(function (a, b) { return b - a; }).map(function (v) { return m[v] + ' tờ ' + v + ' nghìn'; }).join(', ');
    };
    return cauSo(R, {
      vi: t + ' chỉ có các tờ tiền loại ' + vaVi(xu.map(function (v) { return v + ' nghìn đồng'; })) + ' (mỗi loại có rất nhiều tờ). Hỏi ' + t + ' có bao nhiêu cách trả đúng ' + N + ' nghìn đồng?',
      en: t + ' only has ' + vaEn(xu.map(function (v) { return v + '-thousand-dong'; })) + ' notes (plenty of each). In how many ways can ' + t + ' pay exactly ' + N + ' thousand dong?',
      gt: 'Liệt kê theo số tờ mệnh giá lớn giảm dần: ' + cach.map(gon).join('; ') + '. Có ' + cach.length + ' cách.'
    }, cach.length, [cach.length + 2]);
  });
  them(4, 'Chia kẹo, chia đồ', function (R) {
    var vat = R.chon([['cái kẹo', 'sweets', 'sweet'], ['quả táo', 'apples', 'apple'], ['chiếc bút', 'pencils', 'pencil']]);
    if (R.cao) {
      var t = R.ten(2), N = R.n(5, 9), ds = [];
      for (var i = 1; i < N; i++) ds.push(t[0] + ' ' + i + ' – ' + t[1] + ' ' + (N - i));
      return cauSo(R, {
        vi: 'Có ' + N + ' ' + vat[0] + ' chia hết cho hai bạn ' + t[0] + ' và ' + t[1] + ', bạn nào cũng được ít nhất 1 ' + vat[0] + '. Hỏi có bao nhiêu cách chia?',
        en: N + ' ' + vat[1] + ' are shared between ' + t[0] + ' and ' + t[1] + ' so that each child gets at least 1 ' + vat[2] + '. In how many ways can this be done?',
        gt: 'Liệt kê số ' + vat[0] + ' của từng bạn: ' + ds.join('; ') + '. Có ' + (N - 1) + ' cách.'
      }, N - 1, [N, N - 2, N + 1]);
    }
    var k = R.n(2, 4), m = R.n(2, 5), T = k * m;
    return cauSo(R, {
      vi: 'Cô giáo chia đều ' + T + ' ' + vat[0] + ' cho ' + k + ' bạn. Hỏi mỗi bạn được bao nhiêu ' + vat[0] + '?',
      en: 'A teacher shares ' + T + ' ' + vat[1] + ' equally among ' + k + ' children. How many ' + vat[1] + ' does each child get?',
      gt: lap(m, k).join(' + ') + ' = ' + T + ' nên mỗi bạn được ' + m + ' ' + vat[0] + '.'
    }, m, [T - k, k, m + 1]);
  });
  them(4, 'Xếp hàng', function (R) {
    var kieu = R.cao ? R.n(3, 6) : R.n(0, 2), n = (kieu === 1 || kieu >= 4) ? 4 : 3, t = R.ten(n), hv = [], A = t[0], B = t[1];
    var dk = [
      ['', '', function () { return true; }],
      [', trong đó ' + A + ' luôn đứng đầu hàng', ', and ' + A + ' is always first', function (p) { return p[0] === A; }],
      [', trong đó ' + A + ' luôn đứng đầu hàng', ', and ' + A + ' is always first', function (p) { return p[0] === A; }],
      [', trong đó ' + A + ' không đứng đầu hàng', ', and ' + A + ' is never first', function (p) { return p[0] !== A; }],
      [', trong đó ' + A + ' đứng đầu hàng và ' + B + ' không đứng cuối hàng', ', where ' + A + ' is first and ' + B + ' is not last', function (p) { return p[0] === A && p[3] !== B; }],
      [', trong đó ' + A + ' và ' + B + ' đứng ở hai đầu hàng', ', where ' + A + ' and ' + B + ' stand at the two ends', function (p) { return (p[0] === A && p[3] === B) || (p[0] === B && p[3] === A); }],
      [', trong đó ' + A + ' luôn đứng thứ hai', ', and ' + A + ' is always second', function (p) { return p[1] === A; }]
    ][kieu];
    (function hoan(con, dang) {
      if (!con.length) { if (dk[2](dang)) hv.push(dang.join('–')); return; }
      con.forEach(function (x, i) { hoan(con.slice(0, i).concat(con.slice(i + 1)), dang.concat(x)); });
    })(t, []);
    return cauSo(R, {
      vi: (n === 3 ? 'Ba' : 'Bốn') + ' bạn ' + t.join(', ') + ' xếp thành một hàng dọc' + dk[0] + '. Hỏi có bao nhiêu cách xếp hàng khác nhau?',
      en: (n === 3 ? 'Three' : 'Four') + ' children, ' + vaEn(t) + ', stand in a line' + dk[1] + '. How many different ways can they line up?',
      gt: 'Các cách xếp (từ đầu hàng đến cuối hàng): ' + hv.join('; ') + '. Có ' + hv.length + ' cách.'
    }, hv.length, [n, hv.length + 2, n + 1]);
  });
  them(4, 'Đếm đường đi', function (R) {
    var a = R.n(2, 3), b = R.cao ? R.n(2, 3) : R.n(2, 4), ab = a * b, c;
    var P = R.chon([['nhà', 'trường', 'công viên', 'bể bơi', 'home', 'school', 'the park', 'the pool'],
      ['nhà Mai', 'chợ', 'bến xe', 'ga tàu', 'Mai\'s house', 'the market', 'the bus station', 'the railway station'],
      ['làng Xanh', 'làng Đỏ', 'làng Vàng', 'làng Tím', 'Green Village', 'Red Village', 'Yellow Village', 'Purple Village']]);
    if (R.cao) {
      c = R.n(2, 3);
      return cauSo(R, {
        vi: 'Từ ' + P[0] + ' đến ' + P[1] + ' có ' + a + ' con đường, từ ' + P[1] + ' đến ' + P[2] + ' có ' + b + ' con đường, từ ' + P[2] + ' đến ' + P[3] + ' có ' + c + ' con đường. Hỏi có bao nhiêu cách đi từ ' + P[0] + ' đến ' + P[3] + ', lần lượt qua ' + P[1] + ' và ' + P[2] + '?',
        en: 'There are ' + a + ' roads from ' + P[4] + ' to ' + P[5] + ', ' + b + ' roads from ' + P[5] + ' to ' + P[6] + ' and ' + c + ' roads from ' + P[6] + ' to ' + P[7] + '. How many ways are there to go from ' + P[4] + ' to ' + P[7] + ' through ' + P[5] + ' and then ' + P[6] + '?',
        gt: 'Từ ' + P[0] + ' đến ' + P[2] + ' có ' + lap(b, a).join(' + ') + ' = ' + ab + ' cách. Mỗi cách đó đi tiếp được ' + c + ' con đường đến ' + P[3] + ': ' + lap(ab, c).join(' + ') + ' = ' + ab * c + ' cách.'
      }, ab * c, [a + b + c, ab, ab + c]);
    }
    return cauSo(R, {
      vi: 'Từ ' + P[0] + ' đến ' + P[1] + ' có ' + a + ' con đường. Từ ' + P[1] + ' đến ' + P[2] + ' có ' + b + ' con đường. Hỏi có bao nhiêu cách đi từ ' + P[0] + ' đến ' + P[2] + ' mà đi qua ' + P[1] + '?',
      en: 'There are ' + a + ' roads from ' + P[4] + ' to ' + P[5] + ' and ' + b + ' roads from ' + P[5] + ' to ' + P[6] + '. How many ways are there to go from ' + P[4] + ' to ' + P[6] + ' through ' + P[5] + '?',
      gt: 'Mỗi con đường từ ' + P[0] + ' đến ' + P[1] + ' đi tiếp được ' + b + ' con đường đến ' + P[2] + '. Có ' + lap(b, a).join(' + ') + ' = ' + ab + ' cách.'
    }, ab, [a + b, ab + 1]);
  });

  /* ---------- Sinh câu, sinh bài, sinh đề ---------- */
  function sinh(R, cd, dang, cao) {
    R.cao = !!cao;
    var q = DANG[cd][dang].f(R);
    q.cd = cd; q.dang = dang; q.cao = !!cao;
    return q;
  }
  function khoa(q) { return q.vi + '|' + (q.hinh || '') + (/\d/.test(q.vi) || q.hinh ? '' : '|' + q.opts.join('|')); }
  /* Đề thi thử: mỗi chủ đề 5 dạng khác nhau, 3 câu Cơ bản rồi 2 câu Nâng cao. */
  function taoDe(ma) {
    var R = mkR(ma), de = [];
    CD.forEach(function (c, i) {
      R.tron(day(0, DANG[i].length - 1)).slice(0, SO_CAU / CD.length).forEach(function (d, k) { de.push(sinh(R, i, d, k >= 3)); });
    });
    return de;
  }
  /* Bài luyện một dạng: n câu, cố gắng không trùng nhau. */
  function taoBai(cd, dang, cao, seed, n) {
    var R = mkR(seed), ds = [], thay = {}, lan = 0, q;
    n = n || CAU_BAI;
    while (ds.length < n && lan++ < n * 40) { q = sinh(R, cd, dang, cao); if (!thay[khoa(q)] || lan > n * 30) { thay[khoa(q)] = 1; ds.push(q); } }
    return ds;
  }
  /* Kiểm tra chủ đề: 7 câu Cơ bản (mỗi dạng một câu) + 3 câu Nâng cao. */
  function taoKiemTra(cd, seed) {
    var R = mkR(seed), ds = [];
    R.tron(day(0, DANG[cd].length - 1)).forEach(function (d) { ds.push(sinh(R, cd, d, false)); });
    R.tron(day(0, DANG[cd].length - 1)).slice(0, 3).forEach(function (d) { ds.push(sinh(R, cd, d, true)); });
    return ds;
  }
  /* Luyện tuỳ chọn: so[i] câu cho chủ đề i; dạng bài lấy ngẫu nhiên, hết lượt mới lặp; muc = 'cb' | 'nc' | 'tron' (xen kẽ). */
  function taoTuyChon(so, muc, seed) {
    var R = mkR(seed), ds = [], thay = {};
    CD.forEach(function (c, i) {
      var n = Math.max(0, Math.min(30, so[i] | 0)), dang = [], k, q, lan;
      while (dang.length < n) dang = dang.concat(R.tron(day(0, DANG[i].length - 1)));
      for (k = 0; k < n; k++) { lan = 0; do { q = sinh(R, i, dang[k], muc === 'nc' || (muc === 'tron' && k % 2 === 1)); } while (thay[khoa(q)] && lan++ < 20); thay[khoa(q)] = 1; ds.push(q); }
    });
    return R.tron(ds);
  }
  /* Mười mã đề mẫu cố định, có sẵn PDF đề và đáp án (dựng bằng tools/ikmc/dung_pdf_timo.py). */
  var DE_MAU = [260201, 260202, 260203, 260204, 260205, 260206, 260207, 260208, 260209, 260210];
  function saoTheoDung(dung, tongCau) { var t = dung / tongCau; return t >= 0.9 ? 3 : t >= 0.7 ? 2 : t >= 0.5 ? 1 : 0; }

  var API = {
    BAN: BAN, CD: CD, DANG: DANG, SO_CAU: SO_CAU, PHUT: PHUT, DIEM_CAU: DIEM_CAU, CAU_BAI: CAU_BAI, PHUT_KT: PHUT_KT,
    taoDe: taoDe, taoBai: taoBai, taoKiemTra: taoKiemTra, taoTuyChon: taoTuyChon, DE_MAU: DE_MAU, saoTheoDung: saoTheoDung, esc: esc
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) root.TIMO = API;
})(typeof window !== 'undefined' ? window : null);
