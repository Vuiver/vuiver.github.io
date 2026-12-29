/* Luyện thi Toán Kangaroo IKMC cấp độ 1 (lớp 1–2) – Góc Học Tập (gochoctap.vn) · BỘ SINH CÂU HỎI (bản 10, 22/12/2026: phần sinh đề – chấm – in tách thành lamAPI(C) dùng chung với lớp 3–4; đề theo ma trận chủ đề × phần cho lớp 3–4; trang lớp 1–2 chuyển sang /ikmc-1-2, /ikmc là trang chọn lớp)
 * 8 chủ đề, 47 dạng bài × 2 mức (Cơ bản, Nâng cao). Mọi câu do máy sinh từ hạt giống (seed):
 * cùng mã đề luôn ra cùng một đề. Đề thi thử theo khung cấp độ 1: 18 câu, 3 phần (3 – 4 – 5 điểm), 5 đáp án A–E.
 * Chạy được trong trình duyệt (window.IKMC) và Node (module.exports).
 */
(function (root) {
  'use strict';

  var BAN = 10;
  var SO_CAU = 18, PHUT = 45, CAU_BAI = 10, PHUT_KT = 20, DIEM_GOC = 18, DIEM_MAX = 90, SO_DANG = 7; /* SO_DANG chỉ còn để tương thích; số dạng thật của chủ đề i là DANG[i].length */
  var PHAN = [
    { ten: 'A', diem: 3, tru: 0.75, mo: 'Khởi động' },
    { ten: 'B', diem: 4, tru: 1, mo: 'Vận dụng' },
    { ten: 'C', diem: 5, tru: 1.25, mo: 'Thử thách' }
  ];
  var CD = [
    { ma: 'sp', vi: 'Số và phép tính', en: 'Numbers & Operations', mau: '#1668e3', mau2: '#60a5fa', mo: 'So sánh kết quả, số bị che, số trong các hình, tháp số, phi tiêu, đô-mi-nô, quả thay số' },
    { ma: 'ql', vi: 'Quy luật và lô-gic', en: 'Patterns & Logic', mau: '#7c3aed', mau2: '#a78bfa', mo: 'Chuỗi quả, bảng không lặp, tất lẻ đôi, cân thăng bằng, cỗ máy số, đoàn tàu số, đổi chỗ' },
    { ma: 'hh', vi: 'Hình học và không gian', en: 'Geometry & Space', mau: '#ea580c', mau2: '#fb923c', mo: 'Đếm khối, đếm hình, đối xứng, xoay hình, nhìn từ trên xuống, chồng tấm kính' },
    { ma: 'dl', vi: 'Đo lường và thời gian', en: 'Measurement & Time', mau: '#0d9488', mau2: '#2dd4bf', mo: 'Đồng hồ, tiền, độ dài, lịch, đường ngắn nhất, cân đồng hồ, so sánh diện tích' },
    { ma: 'dm', vi: 'Đếm và quan sát', en: 'Counting & Observation', mau: '#db2777', mau2: '#f472b6', mo: 'Đếm có điều kiện, chọn bộ, lập số, đường đi, mảnh ghép, que diêm, chọn kệ' }
  ];
  var TEN = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Lan', 'Minh', 'Nam', 'Mai', 'Vy'];
  var THU = [['Thứ Hai', 'Monday'], ['Thứ Ba', 'Tuesday'], ['Thứ Tư', 'Wednesday'], ['Thứ Năm', 'Thursday'],
    ['Thứ Sáu', 'Friday'], ['Thứ Bảy', 'Saturday'], ['Chủ nhật', 'Sunday']];
  var HINH = [
    { ma: 'tron', vi: 'hình tròn', en: 'circle', mau: '#ffd43b' },
    { ma: 'vuong', vi: 'hình vuông', en: 'square', mau: '#74c0fc' },
    { ma: 'tamgiac', vi: 'hình tam giác', en: 'triangle', mau: '#ff8787' },
    { ma: 'sao', vi: 'ngôi sao', en: 'star', mau: '#8ce99a' },
    { ma: 'thoi', vi: 'hình thoi', en: 'diamond', mau: '#d0bfff' }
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
  function lap(x, k) { var a = []; for (var i = 0; i < k; i++) a.push(x); return a; }
  function day(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }
  function tong(a) { return a.reduce(function (s, v) { return s + v; }, 0); }
  function vaEn(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
  function vaVi(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' và ' + a[a.length - 1]; }
  function thuTu(n) { return n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'); }

  /* Năm đáp án số, xếp tăng dần. them = các đáp số sai dễ mắc. */
  function cauSo(R, o, x, them) {
    var ds = [x], i;
    var c = R.tron((them || []).filter(function (v) { return v >= 0 && v !== x && v === Math.floor(v); }));
    for (i = 0; i < c.length && ds.length < 4; i++) if (ds.indexOf(c[i]) < 0) ds.push(c[i]);
    var gan = R.tron([x + 1, x - 1, x + 2, x - 2]).concat([x + 3, x - 3, x + 4, x + 5, x + 6, x + 7]);
    for (i = 0; i < gan.length && ds.length < 5; i++) if (gan[i] >= 0 && ds.indexOf(gan[i]) < 0) ds.push(gan[i]);
    ds.sort(function (a, b) { return a - b; });
    o.opts = ds.map(String); o.dung = ds.indexOf(x);
    return o;
  }
  /* Năm đáp án chữ; giuThuTu = true thì giữ nguyên thứ tự đưa vào (đáp án đúng nằm ở vị trí viTri). */
  function cauChu(R, o, dung, khac) {
    var ds = R.tron([dung].concat(khac.slice(0, 4)));
    o.opts = ds; o.dung = ds.indexOf(dung);
    return o;
  }

  /* Đáp án là năm hình nhỏ: q.oh = [svg × 5], q.opts = A..E. */
  function nho(w, h, than, nhan) {
    return '<svg class="tm-hinh tm-oh" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(nhan) + '" xmlns="http://www.w3.org/2000/svg">' + than + '</svg>';
  }
  function cauHinh(o, ds, dung, rong) { o.oh = ds; o.opts = ['A', 'B', 'C', 'D', 'E']; o.dung = dung; if (rong) o.ohRong = true; return o; } // rong: hình đáp án là một hàng ngang dài

  /* ---------- Vẽ hình SVG ---------- */
  function svg(w, h, than, nhan) {
    return '<svg class="tm-hinh" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h +
      '" role="img" aria-label="' + esc(nhan) + '" xmlns="http://www.w3.org/2000/svg">' + than + '</svg>';
  }
  function net(mau, day_) { return 'fill="' + mau + '" stroke="' + NET + '" stroke-width="' + (day_ || 2.5) + '" stroke-linejoin="round"'; }
  function chu(x, y, s, co, them) {
    return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Be Vietnam Pro,Arial,sans-serif" font-weight="800" font-size="' + (co || 16) + '" fill="' + NET + '"' + (them || '') + '>' + esc(s) + '</text>';
  }
  /* Bộ tranh của Góc Học Tập: mỗi tranh vẽ trong khung 32×32 quanh gốc (0,0), có data-vat để công cụ kiểm thử đọc lại. */
  var N_ = 'stroke="' + NET + '" stroke-width="1.600" stroke-linejoin="round" stroke-linecap="round"';
  var VAT = {
    tao: '<path d="M0 -5C-9 -12 -15 -2 -13 6C-11 14 -4 16 0 13C4 16 11 14 13 6C15 -2 9 -12 0 -5Z" fill="#ff6b6b" ' + N_ + '/><path d="M0 -5C0 -9 2 -12 4 -13" fill="none" ' + N_ + '/><path d="M3 -11C7 -15 12 -13 12 -10C8 -8 5 -9 3 -11Z" fill="#69db7c" ' + N_ + '/>',
    cam: '<circle cx="0" cy="2" r="13" fill="#ffa94d" ' + N_ + '/><path d="M-2 -10C-1 -15 5 -16 8 -14C6 -10 2 -9 -2 -10Z" fill="#69db7c" ' + N_ + '/><circle cx="-4" cy="-1" r="1.200" fill="#e8590c"/><circle cx="3" cy="5" r="1.200" fill="#e8590c"/><circle cx="-5" cy="8" r="1.200" fill="#e8590c"/>',
    chuoi: '<path d="M-13 -9C-12 6 -2 14 13 9C15 8 15 5 13 4C4 6 -5 1 -8 -10C-9 -13 -13 -12 -13 -9Z" fill="#ffe066" ' + N_ + '/><path d="M-13 -9l-1 -4" fill="none" ' + N_ + '/>',
    dau: '<path d="M0 15C-13 8 -15 -4 -8 -8C-4 -10 4 -10 8 -8C15 -4 13 8 0 15Z" fill="#fa5252" ' + N_ + '/><path d="M-8 -8L-4 -13L0 -9L4 -13L8 -8C4 -6 -4 -6 -8 -8Z" fill="#51cf66" ' + N_ + '/><circle cx="-4" cy="0" r="1.100" fill="#fff3bf"/><circle cx="4" cy="1" r="1.100" fill="#fff3bf"/><circle cx="0" cy="6" r="1.100" fill="#fff3bf"/>',
    le: '<path d="M0 -11C5 -11 5 -4 8 1C13 9 7 15 0 15C-7 15 -13 9 -8 1C-5 -4 -5 -11 0 -11Z" fill="#c0eb75" ' + N_ + '/><path d="M0 -11C0 -14 1 -15 3 -16" fill="none" ' + N_ + '/>',
    meo: '<path d="M-11 -4L-12 -15L-4 -9ZM11 -4L12 -15L4 -9Z" fill="#ffc078" ' + N_ + '/><circle cx="0" cy="2" r="12" fill="#ffc078" ' + N_ + '/><circle cx="-4.500" cy="0" r="1.700" fill="' + NET + '"/><circle cx="4.500" cy="0" r="1.700" fill="' + NET + '"/><path d="M-2 5L0 7L2 5M-13 3h5M8 3h5M-13 7l5 -1M8 6l5 1" fill="none" ' + N_ + '/>',
    tho: '<ellipse cx="-5" cy="-9" rx="3.400" ry="8" fill="#fff0f6" ' + N_ + '/><ellipse cx="5" cy="-9" rx="3.400" ry="8" fill="#fff0f6" ' + N_ + '/><circle cx="0" cy="5" r="10.500" fill="#fff0f6" ' + N_ + '/><circle cx="-4" cy="3" r="1.600" fill="' + NET + '"/><circle cx="4" cy="3" r="1.600" fill="' + NET + '"/><path d="M-2 8Q0 10 2 8" fill="none" ' + N_ + '/><circle cx="0" cy="6.500" r="1.400" fill="#f783ac"/>',
    gau: '<circle cx="-9" cy="-8" r="5" fill="#c68a5b" ' + N_ + '/><circle cx="9" cy="-8" r="5" fill="#c68a5b" ' + N_ + '/><circle cx="0" cy="2" r="12.500" fill="#c68a5b" ' + N_ + '/><ellipse cx="0" cy="6" rx="5.500" ry="4.200" fill="#f1d7bd" ' + N_ + '/><circle cx="-5" cy="-1" r="1.600" fill="' + NET + '"/><circle cx="5" cy="-1" r="1.600" fill="' + NET + '"/><circle cx="0" cy="4.500" r="1.600" fill="' + NET + '"/>',
    vit: '<ellipse cx="-2" cy="7" rx="12" ry="8" fill="#ffe066" ' + N_ + '/><circle cx="4" cy="-6" r="7.500" fill="#ffe066" ' + N_ + '/><path d="M10 -7L16 -5L10 -3Z" fill="#fd7e14" ' + N_ + '/><circle cx="5" cy="-7.500" r="1.400" fill="' + NET + '"/><path d="M-9 6Q-3 11 3 6" fill="none" ' + N_ + '/>',
    ca: '<path d="M8 0L15 -8L15 8Z" fill="#4dabf7" ' + N_ + '/><ellipse cx="-2" cy="0" rx="12.500" ry="8.500" fill="#74c0fc" ' + N_ + '/><circle cx="-8" cy="-2" r="1.600" fill="' + NET + '"/><path d="M-2 -6Q2 0 -2 6" fill="none" ' + N_ + '/>',
    bong: '<circle cx="0" cy="0" r="13" fill="#ffffff" ' + N_ + '/><path d="M0 -13C-7 -6 -7 6 0 13C7 6 7 -6 0 -13Z" fill="#ff6b6b" ' + N_ + '/><path d="M-13 0C-6 -4 6 -4 13 0" fill="none" ' + N_ + '/>',
    oto: '<path d="M-14 6V0C-14 -2 -12 -3 -10 -3L-6 -10H5L10 -3C13 -3 15 -1 15 2V6Z" fill="#4dabf7" ' + N_ + '/><path d="M-4 -8H4L7 -3H-7Z" fill="#e7f5ff" ' + N_ + '/><circle cx="-7.500" cy="7" r="4" fill="#343a40" ' + N_ + '/><circle cx="8" cy="7" r="4" fill="#343a40" ' + N_ + '/>',
    thuyen: '<path d="M-14 4H14L9 13H-9Z" fill="#e8590c" ' + N_ + '/><path d="M0 4V-14" fill="none" ' + N_ + '/><path d="M2 -13L12 1H2Z" fill="#ffffff" ' + N_ + '/><path d="M-2 -9L-10 1H-2Z" fill="#ffe066" ' + N_ + '/>',
    dieu: '<path d="M0 -15L10 -3L0 9L-10 -3Z" fill="#b197fc" ' + N_ + '/><path d="M0 -15V9M-10 -3H10M0 9C-4 12 4 13 0 16" fill="none" ' + N_ + '/>',
    robot: '<path d="M0 -15V-11" fill="none" ' + N_ + '/><circle cx="0" cy="-15" r="1.800" fill="#fa5252"/><rect x="-9" y="-11" width="18" height="12" rx="2.500" fill="#ced4da" ' + N_ + '/><circle cx="-4" cy="-5" r="2" fill="#339af0"/><circle cx="4" cy="-5" r="2" fill="#339af0"/><rect x="-7" y="3" width="14" height="11" rx="2" fill="#adb5bd" ' + N_ + '/><path d="M-7 6H-12M7 6H12" fill="none" ' + N_ + '/>'
  };
  var TRAI = [{ ma: 'tao', vi: 'quả táo', en: 'apple' }, { ma: 'cam', vi: 'quả cam', en: 'orange' }, { ma: 'chuoi', vi: 'quả chuối', en: 'banana' }, { ma: 'dau', vi: 'quả dâu', en: 'strawberry' }, { ma: 'le', vi: 'quả lê', en: 'pear' }];
  var THU_ = [{ ma: 'meo', vi: 'con mèo', en: 'cat' }, { ma: 'tho', vi: 'con thỏ', en: 'rabbit' }, { ma: 'gau', vi: 'con gấu', en: 'bear' }, { ma: 'vit', vi: 'con vịt', en: 'duck' }, { ma: 'ca', vi: 'con cá', en: 'fish' }];
  var CHOI = [{ ma: 'bong', vi: 'quả bóng', en: 'ball' }, { ma: 'oto', vi: 'ô tô', en: 'car' }, { ma: 'thuyen', vi: 'thuyền buồm', en: 'boat' }, { ma: 'dieu', vi: 'con diều', en: 'kite' }, { ma: 'robot', vi: 'rô-bốt', en: 'robot' }];
  function veVat(ma, cx, cy, r) { return '<g data-vat="' + ma + '" transform="translate(' + cx + ',' + cy + ') scale(' + (r / 14).toFixed(3) + ')">' + VAT[ma] + '</g>'; }
  /* Đầu một bạn nhỏ (dạng Vị trí trong hàng): kieu 0–3 đổi màu tóc, màu áo. */
  function veBan(cx, cy, r, kieu) {
    var toc = ['#343a40', '#7c4a1e', '#e8590c', '#5f3dc4'][kieu % 4];
    return '<g data-ban="1" transform="translate(' + cx + ',' + cy + ') scale(' + (r / 14).toFixed(3) + ')"><circle cx="0" cy="1" r="11" fill="#ffe3c2" ' + N_ + '/><path d="M-11 0C-12 -9 -6 -13 0 -13C6 -13 12 -9 11 0C7 -5 -1 -8 -11 0Z" fill="' + toc + '" ' + N_ + '/><circle cx="-4" cy="3" r="1.400" fill="' + NET + '"/><circle cx="4" cy="3" r="1.400" fill="' + NET + '"/><path d="M-3 7Q0 9.500 3 7" fill="none" ' + N_ + '/></g>';
  }
  function veHinh(ma, cx, cy, r, mau) {
    if (VAT[ma]) return veVat(ma, cx, cy, r * 1.25);
    var a = net(mau), p = [], i, g, rr;
    if (ma === 'tron') return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" ' + a + '/>';
    if (ma === 'vuong') return '<rect x="' + (cx - r) + '" y="' + (cy - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" ' + a + '/>';
    if (ma === 'tamgiac') return '<polygon points="' + cx + ',' + (cy - r) + ' ' + (cx + r) + ',' + (cy + r) + ' ' + (cx - r) + ',' + (cy + r) + '" ' + a + '/>';
    if (ma === 'thoi') return '<polygon points="' + cx + ',' + (cy - r - 2) + ' ' + (cx + r - 2) + ',' + cy + ' ' + cx + ',' + (cy + r + 2) + ' ' + (cx - r + 2) + ',' + cy + '" ' + a + '/>';
    for (i = 0; i < 10; i++) {
      g = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? r * 0.48 : r * 1.12;
      p.push((cx + rr * Math.cos(g)).toFixed(1) + ',' + (cy + rr * Math.sin(g)).toFixed(1));
    }
    return '<polygon points="' + p.join(' ') + '" ' + a + '/>';
  }
  /* Lưới ô vuông: o[r][c] = 0 (không vẽ), 1 (ô trắng), 2 (ô tô màu). */
  function veLuoi(o, x0, y0, s, mauTo, mauNen) {
    var h = '', r, c;
    for (r = 0; r < o.length; r++) for (c = 0; c < o[r].length; c++) if (o[r][c]) {
      h += '<rect x="' + (x0 + c * s) + '" y="' + (y0 + r * s) + '" width="' + s + '" height="' + s + '" ' + net(o[r][c] === 2 ? mauTo : (mauNen || '#ffffff'), 2) + '/>';
    }
    return h;
  }

  /* ================= NGÂN HÀNG DẠNG BÀI: DANG[chủ đề][dạng] = { ten, f(R) }, R.cao = mức Nâng cao ================= */
  var DANG = [[], [], [], [], []];
  function them(cd, ten, f) { DANG[cd].push({ ten: ten, f: f }); }

  /* ----- 1. Số và phép tính ----- */
  them(0, 'So sánh kết quả phép tính', function (R) {
    var lon = R.n(0, 1) === 1, bt = [], gt = [], lan = 0, s, v, a, b, c;
    while (bt.length < 5 && lan++ < 400) {
      if (R.cao) {
        a = R.n(6, 18); b = R.n(2, 9); c = R.n(1, 8);
        if (R.n(0, 1)) { s = a + ' + ' + b + ' − ' + c; v = a + b - c; } else { s = a + ' − ' + c + ' + ' + b; v = a - c + b; if (a - c < 0) continue; }
      } else {
        a = R.n(3, 12); b = R.n(1, 9);
        if (R.n(0, 1)) { s = a + ' + ' + b; v = a + b; } else { if (a + 4 < b) continue; a += 4; s = a + ' − ' + b; v = a - b; }
      }
      if (v < 0 || gt.indexOf(v) >= 0 || bt.indexOf(s) >= 0) continue;
      bt.push(s); gt.push(v);
    }
    var d = lon ? Math.max.apply(null, gt) : Math.min.apply(null, gt);
    return {
      vi: 'Phép tính nào dưới đây có kết quả ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + '?',
      en: 'Which of these calculations gives the ' + (lon ? 'largest' : 'smallest') + ' result?',
      gt: 'Tính từng phép: ' + bt.map(function (x, i) { return x + ' = ' + gt[i]; }).join('; ') + '. Kết quả ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + ' là ' + d + '.',
      opts: bt, dung: gt.indexOf(d)
    };
  });
  them(0, 'Tìm số bị che', function (R) {
    var a, b, c, x, k;
    if (R.cao) {
      k = R.n(0, 1);
      if (k === 0) {
        x = R.n(2, 8); a = R.n(3, 12); c = a + x + x;
        return cauSo(R, {
          vi: 'Hai tấm thẻ ★ che cùng một số. Biết ' + a + ' + ★ + ★ = ' + c + '. Số bị che là số nào?',
          en: 'The two ★ cards cover the same number. ' + a + ' + ★ + ★ = ' + c + '. Which number is covered?',
          gt: 'Hai thẻ cộng lại bằng ' + c + ' − ' + a + ' = ' + (c - a) + '. Hai số giống nhau có tổng ' + (c - a) + ' nên mỗi thẻ che số ' + x + '.'
        }, x, [c - a, x + a, x * 2 + 1]);
      }
      x = R.n(3, 12); a = R.n(4, 14); b = R.n(2, Math.min(9, a + x - 1)); c = a + x - b;
      return cauSo(R, {
        vi: 'Một vết mực ● che mất một số: ' + a + ' + ● − ' + b + ' = ' + c + '. Số bị che là số nào?',
        en: 'An ink blot ● covers a number: ' + a + ' + ● − ' + b + ' = ' + c + '. Which number is covered?',
        gt: 'Trước khi trừ ' + b + ' thì có ' + c + ' + ' + b + ' = ' + (c + b) + '. Vậy ' + a + ' + ● = ' + (c + b) + ', số bị che là ' + (c + b) + ' − ' + a + ' = ' + x + '.'
      }, x, [c + b, c - a + b + 2, Math.abs(c - a)]);
    }
    if (R.n(0, 1)) {
      a = R.n(2, 9); x = R.n(2, 9); c = a + x;
      return cauSo(R, {
        vi: 'Một vết mực ● che mất một số: ' + a + ' + ● = ' + c + '. Số bị che là số nào?',
        en: 'An ink blot ● covers a number: ' + a + ' + ● = ' + c + '. Which number is covered?',
        gt: 'Số bị che bằng ' + c + ' − ' + a + ' = ' + x + '. Thử lại: ' + a + ' + ' + x + ' = ' + c + '.'
      }, x, [c + a, c]);
    }
    b = R.n(2, 8); c = R.n(2, 9); x = b + c;
    return cauSo(R, {
      vi: 'Một vết mực ● che mất một số: ● − ' + b + ' = ' + c + '. Số bị che là số nào?',
      en: 'An ink blot ● covers a number: ● − ' + b + ' = ' + c + '. Which number is covered?',
      gt: 'Số bị che bằng ' + c + ' + ' + b + ' = ' + x + '. Thử lại: ' + x + ' − ' + b + ' = ' + c + '.'
    }, x, [Math.abs(c - b), c]);
  });
  them(0, 'Số trong các hình', function (R) {
    // vị trí: 0,1 chỉ trong hình tròn · 2,3 trong cả hai hình · 4,5 chỉ trong hình chữ nhật · 6 nằm ngoài
    var so = R.tron(day(1, 9)).slice(0, 7), vt = [[78, 52], [84, 98], [150, 58], [148, 94], [208, 52], [216, 96], [274, 128]], i;
    var than = '<circle cx="110" cy="72" r="56" ' + net('#fff3bf', 2.5) + '/><rect x="128" y="30" width="124" height="84" rx="4" ' + net('#d0ebff', 2.5) + ' fill-opacity=".62"/>' +
      '<circle cx="110" cy="72" r="56" fill="none" stroke="' + NET + '" stroke-width="2.5"/>';
    for (i = 0; i < 7; i++) than += chu(vt[i][0], vt[i][1], String(so[i]), 19);
    var K = R.cao ? R.chon([2, 3, 4]) : R.n(0, 1);
    var D = [
      [[0, 1, 2, 3], 'nằm trong hình tròn', 'inside the circle', 'Các số nằm trong hình tròn (kể cả phần chung với hình chữ nhật)'],
      [[2, 3, 4, 5], 'nằm trong hình chữ nhật', 'inside the rectangle', 'Các số nằm trong hình chữ nhật (kể cả phần chung với hình tròn)'],
      [[0, 1], 'nằm trong hình tròn nhưng không nằm trong hình chữ nhật', 'inside the circle but not inside the rectangle', 'Bỏ các số ở phần chung, chỉ lấy các số nằm riêng trong hình tròn'],
      [[0, 1, 4, 5], 'chỉ nằm trong đúng một hình (hoặc hình tròn, hoặc hình chữ nhật)', 'inside exactly one of the two shapes', 'Bỏ các số ở phần chung và số nằm ngoài, lấy các số nằm riêng trong từng hình'],
      [[2, 3, 6], 'KHÔNG nằm riêng trong một hình nào (ở phần chung hoặc ở ngoài cả hai hình)', 'that are not inside exactly one shape (in the common part or outside both)', 'Lấy các số ở phần chung của hai hình và số nằm ngoài cả hai hình']
    ][K];
    var lay = D[0].map(function (v) { return so[v]; }), kq = tong(lay), t = function (a) { return tong(a.map(function (v) { return so[v]; })); };
    return cauSo(R, {
      vi: 'Tính tổng các số ' + D[1] + '.',
      en: 'What is the sum of the numbers ' + D[2] + '?',
      hinh: svg(300, 142, than, 'Một hình tròn và một hình chữ nhật đè lên nhau, có 7 số nằm trong và ngoài hai hình'),
      gt: D[3] + ': ' + lay.join(', ') + '. Tổng: ' + lay.join(' + ') + ' = ' + kq + '.'
    }, kq, [t([0, 1, 2, 3]), t([2, 3, 4, 5]), t([0, 1]), t([2, 3]), t([0, 1, 4, 5])]);
  });
  them(0, 'Tháp số', function (R) {
    var a = R.n(1, 6), b = R.n(1, 5), c = R.n(1, 6), ab = a + b, bc = b + c, top = ab + bc, W = 60, H = 36, x0 = 60, than = '';
    function gach(x, y, s, an) {
      return '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="5" ' + net(an ? '#fff3bf' : '#e7f1ff', 2) + '/>' + chu(x + W / 2, y + 24, s, 17);
    }
    if (R.cao) {
      than = gach(x0 + W, 8, String(top)) + gach(x0 + W / 2, 8 + H, '', false) + gach(x0 + W * 1.5, 8 + H, '', false) + gach(x0, 8 + 2 * H, String(a)) + gach(x0 + W, 8 + 2 * H, '?', true) + gach(x0 + 2 * W, 8 + 2 * H, String(c));
      return cauSo(R, {
        vi: 'Trong tháp số, mỗi viên gạch ghi tổng của hai viên gạch ngay bên dưới. Số ở viên gạch có dấu ? là số nào?',
        en: 'In the number tower, each brick shows the sum of the two bricks just below it. Which number is on the brick marked "?"',
        hinh: svg(300, 126, than, 'Tháp số ba tầng: đỉnh ' + top + ', đáy ' + a + ', dấu hỏi, ' + c),
        gt: 'Gọi số cần tìm là ?. Hàng giữa là ' + a + ' + ? và ? + ' + c + '. Đỉnh: ' + a + ' + ? + ? + ' + c + ' = ' + top + ', nên ? + ? = ' + top + ' − ' + (a + c) + ' = ' + (2 * b) + '. Vậy ? = ' + b + '.'
      }, b, [2 * b, top - a - c - 1, Math.abs(top - a - c - b) + 1]);
    }
    than = gach(x0 + W, 8, '?', true) + gach(x0 + W / 2, 8 + H, '', false) + gach(x0 + W * 1.5, 8 + H, '', false) + gach(x0, 8 + 2 * H, String(a)) + gach(x0 + W, 8 + 2 * H, String(b)) + gach(x0 + 2 * W, 8 + 2 * H, String(c));
    return cauSo(R, {
      vi: 'Trong tháp số, mỗi viên gạch ghi tổng của hai viên gạch ngay bên dưới. Số ở viên gạch trên cùng là số nào?',
      en: 'In the number tower, each brick shows the sum of the two bricks just below it. Which number is on the top brick?',
      hinh: svg(300, 126, than, 'Tháp số ba tầng: đáy ' + a + ', ' + b + ', ' + c + '; đỉnh là dấu hỏi'),
      gt: 'Hàng giữa: ' + a + ' + ' + b + ' = ' + ab + ' và ' + b + ' + ' + c + ' = ' + bc + '. Đỉnh tháp: ' + ab + ' + ' + bc + ' = ' + top + '.'
    }, top, [a + b + c, ab + c, top - b + 1]);
  });
  them(0, 'Bia phi tiêu', function (R) {
    var bo = R.chon(R.cao ? [[1, 3, 5], [2, 5, 10], [1, 4, 6], [2, 3, 7]] : [[1, 2, 3], [1, 3, 5], [2, 4, 6], [1, 2, 5]]);
    var r = [62, 42, 22], mau = ['#d0ebff', '#fff3bf', '#ffc9c9'], than = '', i, j, k;
    for (i = 0; i < 3; i++) than += '<circle cx="150" cy="70" r="' + r[i] + '" ' + net(mau[i], 2) + '/>';
    than += chu(150, 76, String(bo[2]), 17) + chu(150, 44, String(bo[1]), 15) + chu(150, 23, String(bo[0]), 15);
    if (R.cao) {
      var duoc = {}, khong = [], co = [];
      for (i = 0; i < 3; i++) for (j = i; j < 3; j++) for (k = j; k < 3; k++) duoc[bo[i] + bo[j] + bo[k]] = 1;
      for (i = 3 * bo[0] + 1; i < 3 * bo[2]; i++) (duoc[i] ? co : khong).push(i);
      var sai = R.chon(khong), ds = R.tron(co).slice(0, 4).concat(sai).sort(function (x, y) { return x - y; });
      return {
        vi: 'Mỗi phi tiêu trúng vòng nào thì được số điểm ghi ở vòng đó. ' + R.ten(1)[0] + ' ném 3 phi tiêu, cả 3 đều trúng bia. Tổng điểm nào dưới đây bạn ấy KHÔNG thể đạt được?',
        en: 'A dart scores the number written in the ring it hits. A child throws 3 darts and all 3 hit the board. Which total is NOT possible?',
        hinh: svg(300, 140, than, 'Bia phi tiêu ba vòng: ' + bo.join(', ') + ' điểm'),
        gt: 'Thử các cách cộng ba số lấy từ ' + bo.join(', ') + ' (được lặp lại): ' + ds.filter(function (v) { return v !== sai; }).map(function (v) {
          var x, y, z; for (x = 0; x < 3; x++) for (y = x; y < 3; y++) for (z = y; z < 3; z++) if (bo[x] + bo[y] + bo[z] === v) return v + ' = ' + bo[x] + ' + ' + bo[y] + ' + ' + bo[z];
        }).join('; ') + '. Không có cách nào được ' + sai + ' điểm.',
        opts: ds.map(String), dung: ds.indexOf(sai)
      };
    }
    var trung = [R.n(0, 2), R.n(0, 2), R.n(0, 2)], dem = [0, 0, 0], s = 0;
    trung.forEach(function (v, n) {
      var p = v === 0 ? [[-51, 6], [48, -16], [20, 49]][n] : v === 1 ? [[-31, 6], [26, -18], [8, 31]][n] : [[-9, 6], [9, -5], [3, 12]][n];
      than += '<circle cx="' + (150 + p[0]) + '" cy="' + (70 + p[1]) + '" r="5.5" fill="#10326b" stroke="#fff" stroke-width="1.5"/>';
      dem[v]++; s += bo[v];
    });
    return cauSo(R, {
      vi: 'Mỗi phi tiêu trúng vòng nào thì được số điểm ghi ở vòng đó. Ba chấm đen là ba phi tiêu đã ném. Tổng điểm là bao nhiêu?',
      en: 'A dart scores the number written in the ring it hits. The three black dots are three darts. What is the total score?',
      hinh: svg(300, 140, than, 'Bia phi tiêu ba vòng ' + bo.join(', ') + ' điểm; số phi tiêu ở mỗi vòng từ ngoài vào: ' + dem.join(', ')),
      gt: 'Ba phi tiêu trúng các vòng ' + trung.map(function (v) { return bo[v]; }).join(', ') + ' điểm. Tổng: ' + trung.map(function (v) { return bo[v]; }).join(' + ') + ' = ' + s + ' điểm.'
    }, s, [bo[0] + bo[1] + bo[2], 3]);
  });

  var CHAM = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  function nuaDomino(x, y, n, che) { // một nửa quân đô-mi-nô 34×34; che = true thì vẽ dấu ?
    var t = '<rect x="' + x + '" y="' + y + '" width="34" height="34" ' + net(che ? '#fff3bf' : '#ffffff', 2.2) + '/>';
    if (che) return t + chu(x + 17, y + 25, '?', 22);
    CHAM[n].forEach(function (c) { t += '<circle class="cham" cx="' + (x + 17 + c[0] * 9) + '" cy="' + (y + 17 + c[1] * 9) + '" r="3.300" fill="' + NET + '"/>'; });
    return t;
  }
  them(0, 'Quân đô-mi-nô', function (R) {
    var q = [], i, than = '', s_ = 0, an = R.cao ? R.n(0, 5) : -1, x;
    for (i = 0; i < 6; i++) { q.push(R.n(i === an ? 1 : 0, 6)); s_ += q[i]; }
    for (i = 0; i < 3; i++) { x = 18 + i * 96; than += nuaDomino(x, 10, q[2 * i], an === 2 * i) + nuaDomino(x + 34, 10, q[2 * i + 1], an === 2 * i + 1); }
    if (R.cao) return cauSo(R, {
      vi: 'Ba quân đô-mi-nô có tổng cộng ' + s_ + ' chấm. Một nửa quân bị che bằng thẻ có dấu ?. Nửa bị che có bao nhiêu chấm?',
      en: 'The three dominoes have ' + s_ + ' dots altogether. One half is hidden under the card marked "?". How many dots are on the hidden half?',
      hinh: svg(300, 54, than, 'Ba quân đô-mi-nô, một nửa bị che; các nửa nhìn thấy có ' + q.filter(function (v, k) { return k !== an; }).join(', ') + ' chấm'),
      gt: 'Các nửa nhìn thấy có ' + q.filter(function (v, k) { return k !== an; }).join(' + ') + ' = ' + (s_ - q[an]) + ' chấm. Nửa bị che có ' + s_ + ' − ' + (s_ - q[an]) + ' = ' + q[an] + ' chấm.'
    }, q[an], [s_ - q[an], 6, 0].filter(function (v) { return v <= 12; }));
    return cauSo(R, {
      vi: 'Ba quân đô-mi-nô trong hình có tất cả bao nhiêu chấm?',
      en: 'How many dots are there altogether on the three dominoes in the picture?',
      hinh: svg(300, 54, than, 'Ba quân đô-mi-nô với số chấm ở các nửa: ' + q.join(', ')),
      gt: 'Cộng số chấm của từng nửa quân: ' + q.join(' + ') + ' = ' + s_ + ' chấm.'
    }, s_, [s_ - q[5], s_ + q[0], 18]);
  });

  them(0, 'Quả thay cho số', function (R) {
    var a = R.n(2, 6), b = R.n(1, 7), c = R.n(1, 6), H = [['tao', 'quả táo', 'apple'], ['cam', 'quả cam', 'orange'], ['dau', 'quả dâu', 'strawberry']], dong, than = '', mo = [], y = 22;
    if (b === a) b = a + 1;
    if (c === a || c === b) c = Math.max(a, b) + 1;
    dong = R.cao ? [[[0, 0, 0], 3 * a], [[0, 1, 1], a + 2 * b], [[1, 2], b + c]] : [[[0, 0], 2 * a], [[0, 1], a + b]];
    dong.forEach(function (d, n) {
      var x = 150 - (d[0].length * 44 + 30) / 2;
      d[0].forEach(function (h, i) { than += veHinh(H[h][0], x + 14, y, 11) + (i < d[0].length - 1 ? chu(x + 36, y + 6, '+', 18) : ''); x += 44; });
      than += chu(x - 8, y + 6, '=', 18) + chu(x + 18, y + 6, String(d[1]), 18); y += 36;
      mo.push('dòng ' + (n + 1) + ': ' + d[0].map(function (h) { return H[h][1]; }).join(' + ') + ' = ' + d[1]);
    });
    var hoi = R.cao ? 2 : 1, kq = R.cao ? c : b;
    return cauSo(R, {
      vi: 'Mỗi loại quả thay cho một số, các quả giống nhau thay cho cùng một số. Hỏi ' + H[hoi][1] + ' thay cho số nào?',
      en: 'Each kind of fruit stands for a number, and identical fruits stand for the same number. Which number does the ' + H[hoi][2] + ' stand for?',
      hinh: svg(300, y - 8, than, 'Các phép cộng bằng tranh quả; ' + mo.join('; ')),
      gt: R.cao ? 'Dòng 1: ba quả táo bằng ' + (3 * a) + ' nên quả táo là ' + a + '. Dòng 2: hai quả cam bằng ' + (a + 2 * b) + ' − ' + a + ' = ' + (2 * b) + ' nên quả cam là ' + b + '. Dòng 3: quả dâu là ' + (b + c) + ' − ' + b + ' = ' + c + '.'
        : 'Dòng 1: hai quả táo bằng ' + (2 * a) + ' nên quả táo là ' + a + '. Dòng 2: quả cam là ' + (a + b) + ' − ' + a + ' = ' + b + '.'
    }, kq, R.cao ? [a, b, b + c, a + 2 * b] : [a, a + b, 2 * a]);
  });

  them(0, 'Hai loại con vật', function (R) {
    var V = R.chon([['gà', 'thỏ', 'chickens', 'rabbits', 2, 4, 'chân', 'legs'], ['xe đạp', 'xe ba bánh', 'bicycles', 'tricycles', 2, 3, 'bánh xe', 'wheels'], ['vịt', 'mèo', 'ducks', 'cats', 2, 4, 'chân', 'legs']]);
    var a = R.n(2, 5), b = R.n(1, 4), n = a + b, L = a * V[4] + b * V[5], them_ = V[5] - V[4];
    if (R.cao) return cauSo(R, {
      vi: 'Trong sân có ' + n + ' ' + (V[6] === 'chân' ? 'con vật' : 'chiếc xe') + ', gồm ' + V[0] + ' và ' + V[1] + '. Mỗi ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[0] + ' có ' + V[4] + ' ' + V[6] + ', mỗi ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[1] + ' có ' + V[5] + ' ' + V[6] + '. Đếm được tất cả ' + L + ' ' + V[6] + '. Hỏi có bao nhiêu ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[1] + '?',
      en: 'In a yard there are ' + n + ' ' + V[2] + ' and ' + V[3] + ' altogether. Each of the ' + V[2] + ' has ' + V[4] + ' ' + V[7] + ' and each of the ' + V[3] + ' has ' + V[5] + ' ' + V[7] + '. There are ' + L + ' ' + V[7] + ' in total. How many ' + V[3] + ' are there?',
      gt: 'Giả sử cả ' + n + ' đều là ' + V[0] + ' thì có ' + lap(V[4], n).join(' + ') + ' = ' + (n * V[4]) + ' ' + V[6] + ', còn thiếu ' + L + ' − ' + (n * V[4]) + ' = ' + (L - n * V[4]) + ' ' + V[6] + '. Mỗi lần đổi một ' + V[0] + ' thành ' + V[1] + ' thì thêm ' + them_ + ' ' + V[6] + ', nên có ' + b + ' ' + V[1] + '.'
    }, b, [a, n, L - n * V[4], b + 1]);
    return cauSo(R, {
      vi: 'Trong sân có ' + a + ' ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[0] + ' và ' + b + ' ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[1] + '. Mỗi ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[0] + ' có ' + V[4] + ' ' + V[6] + ', mỗi ' + (V[6] === 'chân' ? 'con ' : 'chiếc ') + V[1] + ' có ' + V[5] + ' ' + V[6] + '. Hỏi có tất cả bao nhiêu ' + V[6] + '?',
      en: 'In a yard there are ' + a + ' ' + V[2] + ' and ' + b + ' ' + V[3] + '. Each of the ' + V[2] + ' has ' + V[4] + ' ' + V[7] + ' and each of the ' + V[3] + ' has ' + V[5] + ' ' + V[7] + '. How many ' + V[7] + ' are there altogether?',
      gt: hoa(V[0]) + ': ' + lap(V[4], a).join(' + ') + ' = ' + (a * V[4]) + ' ' + V[6] + '. ' + hoa(V[1]) + ': ' + lap(V[5], b).join(' + ') + ' = ' + (b * V[5]) + ' ' + V[6] + '. Tổng: ' + (a * V[4]) + ' + ' + (b * V[5]) + ' = ' + L + ' ' + V[6] + '.'
    }, L, [n, n * V[4], n * V[5], a * V[5] + b * V[4]]);
  });
  them(0, 'Mê cung phép tính', function (R) {
    var N = R.cao ? 4 : 3, K = R.n(6, 12), S = R.cao ? 48 : 56, ra, duong, lan = 0, r, c, o, than = '', i;
    // cửa ra: bên phải mỗi hàng, còn lại ở đáy các cột đầu
    ra = []; for (r = 0; r < N; r++) ra.push([r, N - 1, 'p']); for (c = 0; ra.length < 5; c++) ra.push([N - 1, c, 'd']);
    function laRa(r_, c_) { return ra.some(function (x) { return x[0] === r_ && x[1] === c_; }); }
    do { // đường đi ngẫu nhiên từ ô (0,0), dừng ở ô có cửa ra đầu tiên gặp, không chạm cạnh vào chính nó
      duong = [[0, 0]]; var tham = { '0,0': 1 }, ket = false;
      while (!laRa(duong[duong.length - 1][0], duong[duong.length - 1][1]) && !ket) {
        var cu = duong[duong.length - 1], ke = [[0, 1], [1, 0], [0, -1], [-1, 0]].map(function (d) { return [cu[0] + d[0], cu[1] + d[1]]; }).filter(function (q) {
          if (q[0] < 0 || q[1] < 0 || q[0] >= N || q[1] >= N || tham[q.join()]) return false;
          return [[0, 1], [1, 0], [0, -1], [-1, 0]].every(function (d) { var t = [q[0] + d[0], q[1] + d[1]]; return (t[0] === cu[0] && t[1] === cu[1]) || !tham[t.join()]; });
        });
        if (!ke.length) ket = true; else { var q_ = R.chon(ke); duong.push(q_); tham[q_.join()] = 1; }
      }
    } while (lan++ < 200 && (ket || duong.length < (R.cao ? 5 : 3) || ra.filter(function (x) { return tham[x[0] + ',' + x[1]]; }).length !== 1 || (laRa(0, 0))));
    var trenDuong = {}; duong.forEach(function (q) { trenDuong[q.join()] = 1; });
    var x0 = 150 - N * S / 2 - 10, y0 = 10, cuoi = duong[duong.length - 1], dung = -1;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      var t = trenDuong[r + ',' + c] ? K : K + R.chon([-3, -2, -1, 1, 2, 3]), a = R.n(1, t - 1);
      if (t < 2) { t = K + 1; a = R.n(1, t - 1); }
      than += '<rect x="' + (x0 + c * S) + '" y="' + (y0 + r * S) + '" width="' + S + '" height="' + S + '" ' + net('#ffffff', 2) + '/>' + chu(x0 + c * S + S / 2, y0 + r * S + S / 2 + 6, a + ' + ' + (t - a), R.cao ? 14 : 16, ' data-o="' + r + ',' + c + '"');
    }
    than += '<path d="M' + (x0 - 22) + ' ' + (y0 + S / 2) + 'h16" stroke="#e03131" stroke-width="3.500" stroke-linecap="round"/><path d="M' + (x0 - 10) + ' ' + (y0 + S / 2 - 6) + 'l7 6-7 6" fill="none" stroke="#e03131" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>';
    ra.forEach(function (x, k) {
      var px = x[2] === 'p' ? x0 + N * S + 16 : x0 + x[1] * S + S / 2, py = x[2] === 'p' ? y0 + x[0] * S + S / 2 + 6 : y0 + N * S + 20;
      than += chu(px, py, 'ABCDE'[k], 17, ' data-ra="' + x[0] + ',' + x[1] + '" style="fill:#e03131"');
      if (x[0] === cuoi[0] && x[1] === cuoi[1]) dung = k;
    });
    return {
      vi: 'Bạn chuột đi vào mê cung theo mũi tên đỏ. Bạn ấy chỉ được bước sang phòng liền kề (chung một cạnh) và chỉ được vào những phòng có phép tính bằng ' + K + '. Bạn chuột ra khỏi mê cung ở cửa nào?',
      en: 'A mouse enters the maze at the red arrow. It may only step into a neighbouring room (sharing a side) and only into rooms whose sum equals ' + K + '. At which exit does the mouse leave the maze?',
      hinh: svg(300, y0 + N * S + 28, than, 'Mê cung ' + N + '×' + N + ' phòng, mỗi phòng ghi một phép cộng; lối vào ở góc trên bên trái; năm cửa ra A đến E ở bên phải và phía dưới'),
      gt: 'Tô màu các phòng có kết quả bằng ' + K + ' rồi đi lần lượt từ lối vào: bạn chuột đi qua ' + duong.length + ' phòng và tới phòng có cửa ' + 'ABCDE'[dung] + '. Các phòng cạnh đường đi đều có kết quả khác ' + K + ' nên không rẽ được sang cửa khác. Đáp án (' + 'ABCDE'[dung] + ').',
      opts: ['A', 'B', 'C', 'D', 'E'], dung: dung, laChu: true
    };
  });

  /* ----- 2. Quy luật và lô-gic ----- */
  them(1, 'Chuỗi quả lặp lại', function (R) {
    var p = R.cao ? R.n(3, 4) : R.n(2, 3), bo, hien, k, than = '', i, lan = 0;
    do { bo = []; for (i = 0; i < p; i++) bo.push(R.n(0, 4)); } while (lan++ < 50 && (bo.every(function (v) { return v === bo[0]; }) || (p === 4 && bo[0] === bo[2] && bo[1] === bo[3])));
    hien = R.cao ? 2 * p + R.n(1, 2) : 2 * p + R.n(0, 1);
    k = R.cao ? R.n(hien + 4, 24) : hien + 1;
    for (i = 0; i < hien; i++) than += veHinh(TRAI[bo[i % p]].ma, 22 + i * 34, 26, 11);
    than += chu(22 + hien * 34 + 2, 32, '…', 20);
    var d = bo[(k - 1) % p], so = (k - 1) % p + 1;
    return cauChu(R, {
      vi: 'Các loại quả được xếp thành hàng theo một quy luật lặp lại, bắt đầu từ bên trái. Quả thứ ' + k + ' là quả gì?',
      en: 'The fruits are placed in a row following a repeating pattern, starting from the left. What is the ' + thuTu(k) + ' fruit?',
      hinh: svg(Math.max(300, 44 + hien * 34), 52, than, 'Chuỗi quả: ' + day(0, hien - 1).map(function (j) { return TRAI[bo[j % p]].vi; }).join(', ')),
      gt: 'Cứ ' + p + ' quả thì lặp lại: ' + bo.map(function (v) { return TRAI[v].vi; }).join(', ') + '. ' + (k > p ? 'Đếm từng nhóm ' + p + ' quả đến quả thứ ' + k + ' thì rơi vào vị trí thứ ' + so + ' của nhóm. ' : '') + 'Đó là ' + TRAI[d].vi + '.'
    }, hoa(TRAI[d].vi), day(0, 4).filter(function (v) { return v !== d; }).map(function (v) { return hoa(TRAI[v].vi); }));
  });
  them(1, 'Bảng không lặp con vật', function (R) {
    var bo = R.tron(day(0, 4)).slice(0, 3), HV = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], tat = [], L, hien, r0, c0, r, c, i, lan = 0, hang, cot, o;
    HV.forEach(function (a) { HV.forEach(function (b) { HV.forEach(function (d) { if ([0, 1, 2].every(function (k) { return a[k] !== b[k] && a[k] !== d[k] && b[k] !== d[k]; })) tat.push([a, b, d]); }); }); });
    do {
      L = R.chon(tat); r0 = R.n(0, 2); c0 = R.n(0, 2);
      o = R.tron(day(0, 8).filter(function (v) { return v !== r0 * 3 + c0; })).slice(0, R.cao ? R.n(3, 4) : 4);
      hien = {}; o.forEach(function (v) { hien[v] = 1; });
      hang = []; cot = [];
      for (i = 0; i < 3; i++) { if (hien[r0 * 3 + i]) hang.push(L[r0][i]); if (hien[i * 3 + c0]) cot.push(L[i][c0]); }
    } while (lan++ < 300 && (R.cao ? !(hang.length === 1 && cot.length === 1 && hang[0] !== cot[0]) : !((hang.length === 2 && cot.length === 0) || (cot.length === 2 && hang.length === 0))));
    var S = 42, x0 = 150 - 1.5 * S, than = '', moTa = [], dong, kq = L[r0][c0], H = function (v) { return THU_[bo[v]]; };
    for (r = 0; r < 3; r++) {
      dong = [];
      for (c = 0; c < 3; c++) {
        var la = r === r0 && c === c0, co = hien[r * 3 + c];
        than += '<rect x="' + (x0 + c * S) + '" y="' + (8 + r * S) + '" width="' + S + '" height="' + S + '" ' + net(la ? '#fff3bf' : '#ffffff', 2) + '/>';
        if (la) than += chu(x0 + c * S + S / 2, 8 + r * S + S / 2 + 8, '?', 24);
        else if (co) than += veHinh(H(L[r][c]).ma, x0 + c * S + S / 2, 8 + r * S + S / 2, 12);
        dong.push(la ? 'dấu hỏi' : co ? H(L[r][c]).vi : 'ô trống');
      }
      moTa.push('hàng ' + (r + 1) + ': ' + dong.join(', '));
    }
    var da = R.tron(day(0, 4)), biet = hang.concat(cot);
    return cauHinh({
      vi: 'Trong bảng, mỗi hàng và mỗi cột đều có đủ ba con vật: ' + vaVi([0, 1, 2].map(function (v) { return H(v).vi; })) + ', mỗi con đúng một lần. Con vật nào nằm ở ô có dấu ?',
      en: 'In the grid, every row and every column contains a ' + [0, 1, 2].map(function (v) { return H(v).en; }).join(', a ').replace(/, a ([a-z]+)$/, ' and a $1') + ', each exactly once. Which animal belongs in the cell marked "?"',
      hinh: svg(300, 142, than, 'Bảng 3×3; ' + moTa.join('; ')),
      gt: (R.cao ? 'Hàng chứa dấu ? đã có ' + H(hang[0]).vi + ', cột chứa dấu ? đã có ' + H(cot[0]).vi : (hang.length ? 'Hàng' : 'Cột') + ' chứa dấu ? đã có ' + H(biet[0]).vi + ' và ' + H(biet[1]).vi) +
        ', nên ô đó chỉ có thể là ' + H(kq).vi + ': hình (' + 'ABCDE'[da.indexOf(bo[kq])] + ').'
    }, da.map(function (v) { return nho(46, 46, veHinh(THU_[v].ma, 23, 23, 14), THU_[v].vi); }), da.indexOf(bo[kq]));
  });
  /* Chiếc tất: kiểu hoa văn (5) × cổ tất đậm/nhạt (2) = 10 kiểu phân biệt được cả khi in đen trắng. */
  var TAT_MAU = ['#ff8787', '#74c0fc', '#ffd43b', '#8ce99a', '#d0bfff'], TAT_TEN = ['trơn', 'sọc ngang', 'chấm bi', 'sọc dọc', 'ca rô'];
  function veTat(x, y, k) { // k = { hv: 0..4, co: 0|1, mau }
    var t = '<g data-k="' + k.hv + '-' + k.co + '" transform="translate(' + x + ',' + y + ')"><path d="M8 2h13v17l8 6a5.500 5.500 0 0 1-3.500 10H13.500A5.500 5.500 0 0 1 8 29.500z" ' + net(k.mau, 2) + '/>';
    if (k.hv === 1) t += '<path d="M8 13h13M8 18h13" stroke="' + NET + '" stroke-width="2" fill="none"/>';
    if (k.hv === 2) t += '<circle cx="12.500" cy="14" r="1.900" fill="' + NET + '"/><circle cx="17" cy="20" r="1.900" fill="' + NET + '"/><circle cx="13" cy="27" r="1.900" fill="' + NET + '"/><circle cx="21" cy="29" r="1.900" fill="' + NET + '"/>';
    if (k.hv === 3) t += '<path d="M12.300 8v22M16.700 8v22" stroke="' + NET + '" stroke-width="2" fill="none"/>';
    if (k.hv === 4) t += '<path d="M8 14h13M8 20h13M14.500 8v20" stroke="' + NET + '" stroke-width="1.600" fill="none"/>';
    return t + '<rect x="8" y="2" width="13" height="6" fill="' + (k.co ? NET : '#ffffff') + '" stroke="' + NET + '" stroke-width="2"/></g>';
  }
  function tenTat(k) { return 'tất ' + TAT_TEN[k.hv] + ' cổ ' + (k.co ? 'đậm' : 'trắng'); }
  them(1, 'Chiếc tất lẻ đôi', function (R) {
    var n = R.cao ? 7 : 5, kieu = R.tron(day(0, 9)).slice(0, n).map(function (v) { return { hv: v % 5, co: v >= 5 ? 1 : 0, mau: TAT_MAU[R.n(0, 4)] }; });
    if (R.cao) { // nâng cao: có các cặp kiểu chỉ khác nhau ở cổ tất
      var g = R.tron(day(0, 4)), ds = [];
      g.slice(0, 3).forEach(function (h) { ds.push(h, h + 5); }); ds.push(g[3] + R.n(0, 1) * 5);
      kieu = R.tron(ds).map(function (v) { var m = TAT_MAU[v % 5]; return { hv: v % 5, co: v >= 5 ? 1 : 0, mau: m }; });
    }
    var le = 0, day_ = [], i, cot = R.cao ? 7 : 5, W = cot * 42 + 16, than = '';
    kieu.forEach(function (k, j) { day_.push(k); if (j !== le) day_.push(k); });
    day_ = R.tron(day_);
    than += '<path d="M4 9H' + (W - 4) + '" stroke="#94a3b8" stroke-width="2"/><path d="M4 59H' + (W - 4) + '" stroke="#94a3b8" stroke-width="2"/>';
    for (i = 0; i < day_.length; i++) than += veTat(10 + (i % cot) * 42 + (i >= cot ? 21 : 0), 8 + Math.floor(i / cot) * 50, day_[i]);
    var da = R.tron([0].concat(R.tron(day(1, n - 1)).slice(0, 4)));
    return cauHinh({
      vi: 'Trên dây phơi có ' + day_.length + ' chiếc tất. Hai chiếc giống hệt nhau thì thành một đôi. Chiếc tất nào không có đôi?',
      en: 'There are ' + day_.length + ' socks on the washing line. Two identical socks make a pair. Which sock has no partner?',
      hinh: svg(Math.max(300, W), 110, than, day_.length + ' chiếc tất phơi thành hai hàng: ' + day_.map(tenTat).join(', ')),
      gt: 'Ghép từng đôi giống hệt nhau (cùng hoa văn, cùng màu cổ tất) rồi gạch đi. Chỉ còn lại chiếc ' + tenTat(kieu[le]) + ': hình (' + 'ABCDE'[da.indexOf(0)] + ').'
    }, da.map(function (v) { return nho(38, 40, veTat(4, 1, kieu[v]), tenTat(kieu[v])); }), da.indexOf(0));
  });
  function veCan(x0, trai, phai) { // trai/phai = [mã hình, số lượng]; mỗi đĩa xếp tối đa 5 vật một hàng
    var t = '<path d="M' + (x0 + 10) + ' 66H' + (x0 + 134) + '" stroke="' + NET + '" stroke-width="4" stroke-linecap="round"/><polygon points="' + (x0 + 72) + ',68 ' + (x0 + 60) + ',90 ' + (x0 + 84) + ',90" ' + net('#ced4da', 2) + '/>';
    [[trai, x0 + 10], [phai, x0 + 78]].forEach(function (d) {
      var ma = d[0][0], n = d[0][1], i, r = ma === 'le' ? 9 : 5.5, buoc = ma === 'le' ? 22 : 11.5, moiHang = ma === 'le' ? 2 : 5;
      for (i = 0; i < n; i++) {
        var hang = Math.floor(i / moiHang), trong = Math.min(moiHang, n - hang * moiHang), cx = d[1] + 28 - (trong - 1) * buoc / 2 + (i % moiHang) * buoc, cy = 63 - r - hang * (2 * r + 2);
        t += veVat(ma, cx, cy, r * 1.1);
      }
    });
    return t;
  }
  them(1, 'Cân thăng bằng', function (R) {
    var a = R.n(2, 3), b = R.n(2, 4), k = R.cao ? R.n(2, 3) : 1, kq = R.cao ? a * b + b : a * b;
    var than = veCan(4, ['le', k], ['tao', k * a]) + veCan(152, ['tao', 1], ['dau', b]) + chu(76, 106, 'Cân 1', 12.5) + chu(224, 106, 'Cân 2', 12.5);
    return cauSo(R, {
      vi: 'Cả hai chiếc cân đều thăng bằng. Các quả cùng loại thì nặng như nhau. Hỏi ' + (R.cao ? '1 quả lê và 1 quả táo' : '1 quả lê') + ' nặng bằng bao nhiêu quả dâu?',
      en: 'Both scales are balanced. Fruits of the same kind weigh the same. How many strawberries weigh the same as ' + (R.cao ? '1 pear and 1 apple together' : '1 pear') + '?',
      hinh: svg(300, 112, than, 'Cân 1: ' + k + ' quả lê bằng ' + (k * a) + ' quả táo. Cân 2: 1 quả táo bằng ' + b + ' quả dâu'),
      gt: (R.cao ? 'Cân 1: ' + k + ' quả lê bằng ' + (k * a) + ' quả táo, nên 1 quả lê bằng ' + a + ' quả táo. ' : 'Cân 1: 1 quả lê bằng ' + a + ' quả táo. ') + 'Cân 2: mỗi quả táo bằng ' + b + ' quả dâu, nên 1 quả lê bằng ' + lap(b, a).join(' + ') + ' = ' + (a * b) + ' quả dâu.' +
        (R.cao ? ' Thêm 1 quả táo (' + b + ' quả dâu): ' + (a * b) + ' + ' + b + ' = ' + kq + ' quả dâu.' : '')
    }, kq, [a * b, a + b, a * b + b, k * a * b, b]);
  });
  them(1, 'Cỗ máy số', function (R) {
    var b = R.n(2, 7), v = R.tron(day(1, 9)).slice(0, 3).sort(function (x, y) { return x - y; }), x = v[2] + R.n(1, 3), f, mo;
    if (R.cao) { f = function (n) { return 2 * n + b; }; mo = 'Cỗ máy gấp đôi số bỏ vào rồi cộng thêm ' + b; }
    else { f = function (n) { return n + b; }; mo = 'Cỗ máy cộng thêm ' + b + ' vào số bỏ vào'; }
    var W = 300, than = '', i;
    for (i = 0; i < 3; i++) {
      than += '<rect x="' + (8 + i * 100) + '" y="10" width="84" height="40" rx="10" ' + net('#e7f1ff', 2) + '/>' + chu(50 + i * 100, 36, v[i] + ' → ' + f(v[i]), 17);
    }
    return cauSo(R, {
      vi: 'Một cỗ máy luôn biến đổi các số theo cùng một cách. Bỏ ' + v[0] + ' vào thì ra ' + f(v[0]) + ', bỏ ' + v[1] + ' vào thì ra ' + f(v[1]) + ', bỏ ' + v[2] + ' vào thì ra ' + f(v[2]) + '. Bỏ ' + x + ' vào thì ra số nào?',
      en: 'A machine always changes numbers in the same way. ' + v[0] + ' goes in and ' + f(v[0]) + ' comes out, ' + v[1] + ' gives ' + f(v[1]) + ', and ' + v[2] + ' gives ' + f(v[2]) + '. Which number comes out when ' + x + ' goes in?',
      hinh: svg(W, 60, than, 'Ba lần thử của cỗ máy: ' + v.map(function (n) { return n + ' ra ' + f(n); }).join(', ')),
      gt: mo + ' (thử lại: ' + v.map(function (n) { return n + ' → ' + f(n); }).join(', ') + '). Bỏ ' + x + ' vào thì ra ' + (R.cao ? x + ' + ' + x + ' + ' + b : x + ' + ' + b) + ' = ' + f(x) + '.'
    }, f(x), R.cao ? [x + b, 2 * x, f(v[2]) + 2] : [f(v[2]) + 1, x + b + b, x]);
  });

  them(1, 'Đoàn tàu số', function (R) {
    var ds = [], i, a, d, e, kq, k, mo, than = '', n;
    if (R.cao) {
      k = R.n(0, 2);
      if (k === 0) { a = R.n(1, 5); d = R.n(1, 3); ds = [a]; for (i = 0; i < 4; i++) ds.push(ds[i] + d + i); kq = ds[4] + d + 4; mo = 'Khoảng cách giữa hai toa liền nhau tăng dần: +' + day(d, d + 4).join(', +') + '.'; }
      else if (k === 1) { a = R.n(1, 3); ds = [a]; for (i = 0; i < 4; i++) ds.push(ds[i] * 2); kq = ds[4] * 2; mo = 'Số ở mỗi toa gấp đôi số ở toa đứng trước.'; }
      else { a = R.n(3, 8); d = R.n(3, 5); e = R.n(1, 2); ds = [a]; for (i = 0; i < 4; i++) ds.push(ds[i] + (i % 2 ? -e : d)); kq = ds[4] + (4 % 2 ? -e : d); mo = 'Xen kẽ: cộng ' + d + ' rồi trừ ' + e + '.'; }
    } else {
      d = R.n(2, 5);
      if (R.n(0, 2)) { a = R.n(1, 9); for (i = 0; i < 5; i++) ds.push(a + i * d); kq = a + 5 * d; mo = 'Số ở mỗi toa hơn số ở toa đứng trước ' + d + ' đơn vị.'; }
      else { a = R.n(5 * d + 1, 5 * d + 9); for (i = 0; i < 5; i++) ds.push(a - i * d); kq = a - 5 * d; mo = 'Số ở mỗi toa kém số ở toa đứng trước ' + d + ' đơn vị.'; }
    }
    n = ds.length;
    for (i = 0; i <= n; i++) {
      var x = 6 + i * 49;
      than += '<rect x="' + x + '" y="12" width="43" height="30" rx="6" ' + net(i === n ? '#fff3bf' : ['#d0ebff', '#ffe3e3', '#d3f9d8'][i % 3], 2.2) + '/>' + chu(x + 21.5, 33, i === n ? '?' : String(ds[i]), 16) +
        '<circle cx="' + (x + 11) + '" cy="46" r="5" fill="#495057"/><circle cx="' + (x + 32) + '" cy="46" r="5" fill="#495057"/>' + (i < n ? '<path d="M' + (x + 43) + ' 34h6" stroke="' + NET + '" stroke-width="3"/>' : '');
    }
    return cauSo(R, {
      vi: 'Các toa tàu được đánh số theo một quy luật. Toa cuối cùng có dấu ? mang số nào?',
      en: 'The carriages of the train are numbered following a rule. Which number is on the last carriage, marked "?"',
      hinh: svg(300, 56, than, 'Đoàn tàu có các toa mang số ' + ds.join(', ') + ' và một toa có dấu hỏi'),
      gt: mo + ' Toa cuối mang số ' + kq + '.'
    }, kq, [ds[n - 1] + 1, kq + (ds[1] - ds[0]), ds[n - 1] + (ds[1] - ds[0])]);
  });

  function hangHinh(ds, nhan) { var t = ''; ds.forEach(function (v, i) { t += veHinh(CHOI[v].ma, 16 + i * 28, 16, 9.5); }); return nho(8 + ds.length * 28, 32, t, nhan + ds.map(function (v) { return CHOI[v].vi; }).join(', ')); }
  them(1, 'Đổi chỗ đồ chơi', function (R) {
    var n = R.cao ? 5 : 4, dau = R.tron(day(0, 4)).slice(0, n), ds = dau.slice(), buoc = [], i, x, y, t, lan = 0, ung = [], thay_ = {}, than = '';
    for (i = 0; i < (R.cao ? 3 : 2); i++) { do { x = R.n(0, n - 1); y = R.n(0, n - 1); } while (x === y || (buoc.length && ((buoc[buoc.length - 1][0] === ds[x] && buoc[buoc.length - 1][1] === ds[y]) || (buoc[buoc.length - 1][0] === ds[y] && buoc[buoc.length - 1][1] === ds[x])))); buoc.push([ds[x], ds[y]]); t = ds[x]; ds[x] = ds[y]; ds[y] = t; }
    if (ds.join() === dau.join()) { x = 0; y = n - 1; buoc[buoc.length - 1] = null; ds = dau.slice(); buoc.pop(); buoc.forEach(function (b) { var p = ds.indexOf(b[0]), q = ds.indexOf(b[1]); t = ds[p]; ds[p] = ds[q]; ds[q] = t; }); buoc.push([ds[x], ds[y]]); t = ds[x]; ds[x] = ds[y]; ds[y] = t; if (ds.join() === dau.join()) { buoc.push([ds[0], ds[1]]); t = ds[0]; ds[0] = ds[1]; ds[1] = t; } }
    thay_[ds.join()] = 1;
    var mot = dau.slice(), p0 = mot.indexOf(buoc[0][0]), q0 = mot.indexOf(buoc[0][1]); t = mot[p0]; mot[p0] = mot[q0]; mot[q0] = t;
    [mot, dau, ds.slice().reverse()].forEach(function (m) { if (!thay_[m.join()]) { thay_[m.join()] = 1; ung.push(m); } });
    while (ung.length < 4 && lan++ < 200) { var m = ds.slice(); x = R.n(0, n - 1); y = R.n(0, n - 1); t = m[x]; m[x] = m[y]; m[y] = t; if (!thay_[m.join()]) { thay_[m.join()] = 1; ung.push(m); } }
    var d = R.tron([ds].concat(R.tron(ung).slice(0, 4)));
    dau.forEach(function (v, k) { than += veHinh(CHOI[v].ma, 150 - n * 24 + 24 + k * 48, 28, 15); });
    var T_ = ['Đầu tiên', 'Sau đó', 'Cuối cùng'], E_ = ['First', 'Then', 'Finally'];
    return cauHinh({
      vi: 'Các món đồ chơi được xếp thành một hàng như hình vẽ. ' + buoc.map(function (b, k) { return (k === buoc.length - 1 && k > 0 ? T_[2] : T_[Math.min(k, 1)]) + ', ' + CHOI[b[0]].vi + ' đổi chỗ với ' + CHOI[b[1]].vi + '.'; }).join(' ') + ' Lúc này hàng đồ chơi trông như thế nào?',
      en: 'The toys are in a row as shown. ' + buoc.map(function (b, k) { return (k === buoc.length - 1 && k > 0 ? E_[2] : E_[Math.min(k, 1)]) + ', the ' + CHOI[b[0]].en + ' swaps places with the ' + CHOI[b[1]].en + '.'; }).join(' ') + ' What does the row look like now?',
      hinh: svg(300, 58, than, 'Hàng đồ chơi lúc đầu, từ trái sang phải: ' + dau.map(function (v) { return CHOI[v].vi; }).join(', ')),
      gt: 'Làm lần lượt từng bước, mỗi bước chỉ có hai món đổi chỗ, các món khác đứng yên. Hàng cuối cùng từ trái sang phải: ' + ds.map(function (v) { return CHOI[v].vi; }).join(', ') + ', đúng với hình (' + 'ABCDE'[d.indexOf(ds)] + ').'
    }, d.map(function (m) { return hangHinh(m, 'Hàng đồ chơi: '); }), d.indexOf(ds), true);
  });

  them(1, 'Vị trí trong hàng', function (R) {
    var t = R.ten(2), n = R.n(9, 15), a = R.n(2, 5), b = R.n(2, 4), than = '', i, x;
    function hang(danhDau) { var q = ''; for (i = 0; i < n; i++) { x = 150 - n * 9.25 + 9.25 + i * 18.5; q += veBan(x, 20, 8.5, (i * 7 + n) % 4); } return q + chu(150 - n * 9 - 2, 44, 'Đầu hàng', 10.5, ' text-anchor="start"').replace('text-anchor="middle"', '') + chu(150 + n * 9 + 2, 44, 'Cuối hàng', 10.5).replace('text-anchor="middle"', 'text-anchor="end"'); }
    if (R.cao) {
      var kq = n - a - b;
      return cauSo(R, {
        vi: 'Có ' + n + ' bạn xếp thành một hàng dọc. ' + t[0] + ' đứng thứ ' + a + ' tính từ đầu hàng, ' + t[1] + ' đứng thứ ' + b + ' tính từ cuối hàng. Hỏi giữa ' + t[0] + ' và ' + t[1] + ' có bao nhiêu bạn?',
        en: n + ' children stand in a queue. ' + t[0] + ' is ' + thuTu(a) + ' from the front and ' + t[1] + ' is ' + thuTu(b) + ' from the back. How many children are between ' + t[0] + ' and ' + t[1] + '?',
        hinh: svg(300, 50, hang({}), 'Một hàng gồm ' + n + ' bạn nhỏ'),
        gt: 'Từ đầu hàng đến ' + t[0] + ' có ' + a + ' bạn, từ ' + t[1] + ' đến cuối hàng có ' + b + ' bạn. Số bạn đứng giữa: ' + n + ' − ' + a + ' − ' + b + ' = ' + kq + ' bạn.'
      }, kq, [n - a - b + 1, n - a - b - 1, n - a, n - b, a + b]);
    }
    return cauSo(R, {
      vi: 'Có ' + n + ' bạn xếp thành một hàng dọc. ' + t[0] + ' đứng thứ ' + a + ' tính từ đầu hàng. Hỏi phía sau ' + t[0] + ' có bao nhiêu bạn?',
      en: n + ' children stand in a queue. ' + t[0] + ' is ' + thuTu(a) + ' from the front. How many children are behind ' + t[0] + '?',
      hinh: svg(300, 50, hang({}), 'Một hàng gồm ' + n + ' bạn nhỏ'),
      gt: 'Tính đến ' + t[0] + ' đã có ' + a + ' bạn. Phía sau còn ' + n + ' − ' + a + ' = ' + (n - a) + ' bạn.'
    }, n - a, [n - a + 1, n - a - 1, a, n]);
  });
  them(1, 'Ai cao hơn ai', function (R) {
    var t = R.ten(5), xep = R.tron(day(0, 4)), cap = [], i, than = '', P = [[150, 22], [236, 62], [203, 128], [97, 128], [64, 62]], thay_ = {};
    // xep[0] cao nhất … xep[4] thấp nhất; mũi tên A → B nghĩa là A cao hơn B
    for (i = 0; i < 4; i++) { cap.push([xep[i], xep[i + 1]]); thay_[xep[i] + '>' + xep[i + 1]] = 1; }
    if (R.cao) { var a = R.n(0, 2), b = a + 2; cap.push([xep[a], xep[b]]); if (a !== 1) cap.push([xep[1], xep[4]]); }
    R.tron(cap).forEach(function (c) {
      var A = P[c[0]], B = P[c[1]], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, x1 = A[0] + ux * 21, y1 = A[1] + uy * 21, x2 = B[0] - ux * 23, y2 = B[1] - uy * 23;
      than += '<path data-m="' + t[c[0]] + '>' + t[c[1]] + '" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'M' + (x2 - ux * 9 - uy * 5).toFixed(1) + ' ' + (y2 - uy * 9 + ux * 5).toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + 'L' + (x2 - ux * 9 + uy * 5).toFixed(1) + ' ' + (y2 - uy * 9 - ux * 5).toFixed(1) + '" fill="none" stroke="' + NET + '" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    for (i = 0; i < 5; i++) than += '<circle cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="19" ' + net(['#ffd43b', '#74c0fc', '#ff8787', '#8ce99a', '#d0bfff'][i], 2.2) + '/>' + chu(P[i][0], P[i][1] + 5, t[i], 12.5);
    var hoi = R.cao ? R.chon([1, 2, 3]) : R.chon([0, 4]), H = [['cao nhất', 'the tallest'], ['cao thứ hai', 'the second tallest'], ['cao thứ ba', 'the third tallest'], ['thấp thứ hai', 'the second shortest'], ['thấp nhất', 'the shortest']][hoi];
    return cauChu(R, {
      vi: 'Trong hình, mũi tên đi từ bạn này đến bạn kia nghĩa là bạn ở gốc mũi tên cao hơn bạn ở đầu mũi tên. Không có hai bạn nào cao bằng nhau. Hỏi bạn nào ' + H[0] + '?',
      en: 'In the picture, an arrow from one child to another means that the first child is taller than the second. No two children have the same height. Who is ' + H[1] + '?',
      hinh: svg(300, 152, than, 'Năm bạn ' + t.join(', ') + ' nối với nhau bằng các mũi tên so sánh chiều cao'),
      gt: 'Lần theo các mũi tên, bắt đầu từ bạn không bị mũi tên nào chỉ vào: ' + xep.map(function (v) { return t[v]; }).join(' → ') + ' (từ cao đến thấp). Bạn ' + H[0] + ' là ' + t[xep[hoi]] + '.'
    }, t[xep[hoi]], t.filter(function (x, j) { return j !== xep[hoi]; }));
  });
  var TU3 = ['BAN', 'CAM', 'HOA', 'MAI', 'SAO', 'THU', 'BUT', 'CON', 'LAN', 'MUA', 'TIM', 'VUI'], TU4 = ['BANH', 'SACH', 'CUNG', 'HONG', 'MUOI', 'THIE', 'DUNG', 'KHOE', 'LINH', 'TRUC'].filter(function (w) { return w !== 'THIE'; });
  them(1, 'Bảng mã', function (R) {
    var tu = R.chon(R.cao ? TU4 : TU3), chu_ = tu.split(''), con = R.tron('ABCDEGHIKLMNOPRSTUVXY'.split('').filter(function (c) { return chu_.indexOf(c) < 0; })).slice(0, 9 - chu_.length), o = R.tron(chu_.concat(con)), S = 38, x0 = 150 - 1.5 * S + 10, than = '', r, c, HANG = ['A', 'B', 'C'];
    for (c = 0; c < 3; c++) than += chu(x0 + c * S + S / 2, 20, String(c + 1), 15, ' style="fill:#e03131"');
    for (r = 0; r < 3; r++) { than += chu(x0 - 14, 28 + r * S + S / 2 + 5, HANG[r], 15, ' style="fill:#e03131"'); for (c = 0; c < 3; c++) than += '<rect x="' + (x0 + c * S) + '" y="' + (28 + r * S) + '" width="' + S + '" height="' + S + '" ' + net('#ffffff', 2) + '/>' + chu(x0 + c * S + S / 2, 28 + r * S + S / 2 + 6, o[r * 3 + c], 18, ' data-o="' + HANG[r] + (c + 1) + '"'); }
    function ma(w) { return w.split('').map(function (ch) { var k = o.indexOf(ch); return HANG[Math.floor(k / 3)] + (k % 3 + 1); }).join(' '); }
    function tron_(w) { return R.tron(w.split('')).join(''); }
    var khac = [], thay_ = {}, lan = 0, w; thay_[tu] = 1;
    while (khac.length < 4 && lan++ < 200) { w = lan % 3 === 0 ? R.tron(o).slice(0, tu.length).join('') : lan % 3 === 1 ? tron_(tu) : tu.slice(0, -1) + R.chon(con); if (!thay_[w]) { thay_[w] = 1; khac.push(w); } }
    var hinh = svg(300, 34 + 3 * S, than, 'Bảng mã 3 hàng A, B, C và 3 cột 1, 2, 3; các ô lần lượt là ' + o.join(' '));
    if (R.cao) return cauChu(R, {
      vi: 'Trong bảng mã, mỗi chữ cái được thay bằng tên hàng và số cột của ô chứa nó. Ví dụ chữ ' + o[4] + ' có mã là B2. Mã của dãy chữ ' + tu + ' là gì?',
      en: 'In the code table, each letter is replaced by the row name and column number of its cell. For example, the letter ' + o[4] + ' has the code B2. What is the code for the letters ' + tu + '?',
      hinh: hinh, gt: 'Tìm từng chữ trong bảng: ' + chu_.map(function (ch) { return ch + ' là ' + ma(ch); }).join(', ') + '. Ghép lại được ' + ma(tu) + '.'
    }, ma(tu), khac.map(ma));
    return cauChu(R, {
      vi: 'Trong bảng mã, mỗi chữ cái được thay bằng tên hàng và số cột của ô chứa nó. Ví dụ chữ ' + o[4] + ' có mã là B2. Dãy mã ' + ma(tu) + ' là của dãy chữ nào?',
      en: 'In the code table, each letter is replaced by the row name and column number of its cell. For example, the letter ' + o[4] + ' has the code B2. Which letters does the code ' + ma(tu) + ' stand for?',
      hinh: hinh, gt: 'Tra từng mã trong bảng: ' + chu_.map(function (ch) { return ma(ch) + ' là ' + ch; }).join(', ') + '. Ghép lại được ' + tu + '.'
    }, tu, khac);
  });

  /* ----- 3. Hình học và không gian ----- */
  function khoiLapPhuong(H) { // H[x][y] = chiều cao cột; nhìn từ phía trước bên phải, cột gần người xem không cao hơn cột phía sau
    var a = 22, b = 11, h = 24, nx = H.length, ny = H[0].length, cot = [], x, y, z, than = '', cao = 0;
    for (x = 0; x < nx; x++) for (y = 0; y < ny; y++) { cot.push([x, y]); cao = Math.max(cao, H[x][y]); }
    cot.sort(function (p, q) { return (p[0] + p[1]) - (q[0] + q[1]); });
    var ox = 20 + ny * a, oy = 14 + cao * h;
    cot.forEach(function (p) {
      for (z = 0; z < H[p[0]][p[1]]; z++) {
        var cx = ox + (p[0] - p[1]) * a, cy = oy + (p[0] + p[1]) * b - (z + 1) * h;
        than += '<polygon points="' + cx + ',' + (cy - b) + ' ' + (cx + a) + ',' + cy + ' ' + cx + ',' + (cy + b) + ' ' + (cx - a) + ',' + cy + '" ' + net('#fff3bf', 2) + '/>' +
          '<polygon points="' + (cx - a) + ',' + cy + ' ' + cx + ',' + (cy + b) + ' ' + cx + ',' + (cy + b + h) + ' ' + (cx - a) + ',' + (cy + h) + '" ' + net('#ffd43b', 2) + '/>' +
          '<polygon points="' + cx + ',' + (cy + b) + ' ' + (cx + a) + ',' + cy + ' ' + (cx + a) + ',' + (cy + h) + ' ' + cx + ',' + (cy + b + h) + '" ' + net('#f59f00', 2) + '/>';
      }
    });
    return { than: than, w: 40 + (nx + ny) * a, h: 30 + cao * h + (nx + ny) * b };
  }
  them(2, 'Đếm khối lập phương', function (R) {
    var H = [], x, y, s = 0, v, cot = [];
    if (R.cao) {
      var nx = R.n(2, 3), ny = R.n(2, 3);
      for (x = 0; x < nx; x++) { H.push([]); for (y = 0; y < ny; y++) { v = x + y === 0 ? 3 : R.n(1, 3); if (x) v = Math.min(v, H[x - 1][y]); if (y) v = Math.min(v, H[x][y - 1]); H[x].push(v); } }
    } else {
      var n = R.n(3, 4);
      H = [[]]; for (y = 0; y < n; y++) H[0].push(R.n(1, 3));
      H[0].sort(function (p, q) { return q - p; }); if (H[0][0] === H[0][n - 1]) H[0][0] = Math.min(3, H[0][0] + 1);
      H[0].sort(function (p, q) { return q - p; });
    }
    for (x = 0; x < H.length; x++) { s += tong(H[x]); cot = cot.concat(H[x]); }
    var k = khoiLapPhuong(H);
    return cauSo(R, {
      vi: R.cao ? 'Các khối lập phương giống nhau được xếp sát vào góc tường như hình. Khối ở trên luôn có khối đỡ bên dưới. Có tất cả bao nhiêu khối, kể cả những khối bị che khuất?' : 'Các khối lập phương giống nhau được xếp thành các cột như hình. Có tất cả bao nhiêu khối?',
      en: R.cao ? 'Identical cubes are stacked in the corner of a room as shown. Every cube rests on the floor or on another cube. How many cubes are there altogether, including hidden ones?' : 'Identical cubes are stacked in columns as shown. How many cubes are there altogether?',
      hinh: svg(Math.max(k.w, 200), k.h, k.than, 'Các cột khối lập phương cao ' + cot.join(', ') + ' khối'),
      gt: 'Đếm theo từng cột' + (R.cao ? ' (cả cột phía sau)' : '') + ': ' + cot.join(' + ') + ' = ' + s + ' khối.'
    }, s, [s - (R.cao ? H[0][0] - 1 : 1), cot.length, s + H.length]);
  });
  function demVuong(o) { // đếm mọi hình vuông (cạnh 1, 2, 3...) mà mọi ô bên trong đều có
    var n = 0, R_ = o.length, C_ = o[0].length, r, c, k, i, j, ok, theo = {};
    for (k = 1; k <= Math.min(R_, C_); k++) for (r = 0; r + k <= R_; r++) for (c = 0; c + k <= C_; c++) {
      ok = true; for (i = 0; i < k && ok; i++) for (j = 0; j < k; j++) if (!o[r + i][c + j]) { ok = false; break; }
      if (ok) { n++; theo[k] = (theo[k] || 0) + 1; }
    }
    return { n: n, theo: theo };
  }
  them(2, 'Đếm hình vuông', function (R) {
    var kt = R.cao ? R.chon([[3, 3], [2, 4], [3, 4], [4, 3], [2, 5], [3, 5]]) : R.chon([[2, 2], [2, 3], [1, 4], [2, 4], [3, 2], [1, 3], [3, 3], [1, 5], [4, 2]]), o = [], r, c, s = 30, bo = null;
    for (r = 0; r < kt[0]; r++) { o.push([]); for (c = 0; c < kt[1]; c++) o[r].push(1); }
    if (R.cao) { bo = R.chon([[0, 0], [0, kt[1] - 1], [kt[0] - 1, 0], [kt[0] - 1, kt[1] - 1]]); o[bo[0]][bo[1]] = 0; }
    var d = demVuong(o), o1 = tong(o.map(tong));
    return cauSo(R, {
      vi: 'Hình dưới đây có tất cả bao nhiêu hình vuông (tính cả hình vuông lớn ghép từ nhiều ô)?',
      en: 'How many squares of any size are there in the figure below?',
      hinh: svg(Math.max(240, 40 + kt[1] * s), 20 + kt[0] * s, veLuoi(o, Math.max(240, 40 + kt[1] * s) / 2 - kt[1] * s / 2, 10, s, '#d0ebff', '#e7f1ff'), 'Lưới ' + kt[0] + ' hàng ' + kt[1] + ' cột' + (bo ? ', thiếu một ô ở góc' : '')),
      gt: Object.keys(d.theo).map(function (k) { return 'hình vuông cạnh ' + k + ' ô: ' + d.theo[k] + ' hình'; }).join('; ').replace(/^h/, 'H') + '. Tổng cộng ' + d.n + ' hình vuông.'
    }, d.n, [o1, d.n - 1, o1 + 1, d.n + 2]);
  });
  them(2, 'Tô màu cho đối xứng', function (R) {
    var hang = R.cao ? 4 : 3, cot = R.cao ? 6 : 4, o = [], r, c, thieu = 0, s = 28, lan = 0, daTo;
    do {
      o = []; thieu = 0; daTo = 0;
      for (r = 0; r < hang; r++) { o.push([]); for (c = 0; c < cot; c++) { o[r].push(R.n(0, 99) < (R.cao ? 38 : 42) ? 2 : 1); } }
      for (r = 0; r < hang; r++) for (c = 0; c < cot; c++) { if (o[r][c] === 2) { daTo++; if (o[r][cot - 1 - c] !== 2) thieu++; } }
    } while (lan++ < 200 && (thieu < (R.cao ? 3 : 1) || thieu > (R.cao ? 7 : 4) || daTo < 3));
    var W = Math.max(240, cot * s + 40), x0 = W / 2 - cot * s / 2;
    var than = veLuoi(o, x0, 12, s, '#4dabf7') + '<line x1="' + W / 2 + '" y1="2" x2="' + W / 2 + '" y2="' + (22 + hang * s) + '" stroke="#e03131" stroke-width="3" stroke-dasharray="7 5"/>';
    return cauSo(R, {
      vi: 'Cần tô màu thêm ít nhất bao nhiêu ô vuông để hình nhận đường nét đứt màu đỏ làm đường gấp đôi (hai nửa trùng khít lên nhau)?',
      en: 'What is the smallest number of extra squares that must be shaded so that the two halves match exactly when the figure is folded along the red dashed line?',
      hinh: svg(W, 24 + hang * s, than, 'Lưới ' + hang + ' hàng ' + cot + ' cột có ' + daTo + ' ô tô màu, đường gấp nằm dọc chính giữa'),
      gt: 'Mỗi ô đã tô phải có một ô tô màu ở vị trí đối diện qua đường gấp. Có ' + thieu + ' ô đã tô mà ô đối diện còn trắng, nên cần tô thêm ít nhất ' + thieu + ' ô.'
    }, thieu, [daTo, hang * cot / 2 - Math.floor(daTo / 2), thieu + 1]);
  });
  function bienHinh(o, k) { // k: 0 gốc, 1 xoay phải 1/4, 2 nửa vòng, 3 xoay trái 1/4, 4 lật trái–phải, 5..7 lật rồi xoay
    var n = 3, r, c, q, i, lat = k >= 4, lan = k % 4, m = o.map(function (h) { return lat ? h.slice().reverse() : h.slice(); });
    for (i = 0; i < lan; i++) { q = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (r = 0; r < n; r++) for (c = 0; c < n; c++) q[c][n - 1 - r] = m[r][c]; m = q; }
    return m;
  }
  function khoaHinh(o) { return o.map(function (h) { return h.join(''); }).join('|'); }
  them(2, 'Xoay và lật hình', function (R) {
    var o, i, lan = 0, tap, s = 22, x;
    do {
      o = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
      R.tron(day(0, 8)).slice(0, R.n(3, 4)).forEach(function (v) { o[Math.floor(v / 3)][v % 3] = 2; });
      tap = {}; for (i = 0; i < 8; i++) tap[khoaHinh(bienHinh(o, i))] = 1;
    } while (lan++ < 100 && Object.keys(tap).length < 8);
    var phep = R.cao ? R.chon([2, 3, 4]) : 1;
    var P = { 1: ['xoay một phần tư vòng theo chiều kim đồng hồ', 'is turned a quarter turn clockwise'], 2: ['xoay nửa vòng', 'is turned half a turn'], 3: ['xoay một phần tư vòng ngược chiều kim đồng hồ', 'is turned a quarter turn anticlockwise'], 4: ['lật sang phải như lật trang sách', 'is flipped over to the right like turning a page'] }[phep];
    var ung = R.tron([phep].concat(R.tron(day(0, 7).filter(function (v) { return v !== phep; })).slice(0, 4)));
    var than = veLuoi(o, 117, 6, s, '#7950f2');
    return {
      vi: 'Tấm bìa trong hình được ' + P[0] + '. Khi đó ta nhận được hình nào?',
      en: 'The card in the picture ' + P[1] + '. Which picture shows the result?',
      hinh: svg(300, 78, than, 'Tấm bìa là lưới 3×3 có một số ô tô màu'),
      gt: 'Theo dõi từng ô tô màu khi tấm bìa ' + P[0].replace(/^lật/, 'được lật') + ': ' + ({ 1: 'hàng trên cùng chuyển thành cột bên phải', 2: 'hàng trên cùng chuyển xuống dưới cùng và đảo chiều trái – phải', 3: 'hàng trên cùng chuyển thành cột bên trái', 4: 'cột bên trái đổi chỗ với cột bên phải, cột giữa giữ nguyên' }[phep]) + '. Chỉ có hình (' + 'ABCDE'[ung.indexOf(phep)] + ') khớp.',
      oh: ung.map(function (v, n) { return nho(60, 60, veLuoi(bienHinh(o, v), 3, 3, 18, '#7950f2'), 'Lưới 3×3 phương án ' + 'ABCDE'[n]); }), opts: ['A', 'B', 'C', 'D', 'E'], dung: ung.indexOf(phep)
    };
  });
  them(2, 'Đường viền của hình', function (R) {
    var n = R.cao ? R.n(5, 7) : R.n(3, 4), HANG = 3, COT = 5, o = [], r, c, ds, ke, cv = 0, i, s = 30;
    for (r = 0; r < HANG; r++) o.push(lap(0, COT));
    o[1][2] = 1; ds = [[1, 2]];
    while (ds.length < n) {
      ke = [];
      ds.forEach(function (p) { [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) { var a = p[0] + d[0], b = p[1] + d[1]; if (a >= 0 && a < HANG && b >= 0 && b < COT && !o[a][b]) ke.push([a, b]); }); });
      i = R.chon(ke); o[i[0]][i[1]] = 1; ds.push(i);
    }
    ds.forEach(function (p) { [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) { var a = p[0] + d[0], b = p[1] + d[1]; if (a < 0 || a >= HANG || b < 0 || b >= COT || !o[a][b]) cv++; }); });
    var cmin = COT, cmax = 0, rmin = HANG, rmax = 0;
    ds.forEach(function (p) { cmin = Math.min(cmin, p[1]); cmax = Math.max(cmax, p[1]); rmin = Math.min(rmin, p[0]); rmax = Math.max(rmax, p[0]); });
    var oo = o.slice(rmin, rmax + 1).map(function (h) { return h.slice(cmin, cmax + 1); }), w = (cmax - cmin + 1) * s, hh = (rmax - rmin + 1) * s;
    return cauSo(R, {
      vi: 'Hình dưới đây ghép từ ' + n + ' ô vuông bằng nhau. Mỗi cạnh ô vuông dài đúng 1 bước chân của bạn kiến. Kiến bò đúng một vòng theo đường viền ngoài của hình thì đi hết bao nhiêu bước?',
      en: 'The shape is made of ' + n + ' equal squares. Each side of a square is exactly 1 ant step long. How many steps does the ant take to walk once around the outside edge of the shape?',
      hinh: svg(240, hh + 20, veLuoi(oo, 120 - w / 2, 10, s, '#b2f2bb', '#b2f2bb'), 'Hình ghép từ ' + n + ' ô vuông'),
      gt: n + ' ô vuông rời nhau có ' + lap(4, n).join(' + ') + ' = ' + (4 * n) + ' cạnh. Mỗi chỗ hai ô dính nhau làm mất 2 cạnh khỏi đường viền; có ' + ((4 * n - cv) / 2) + ' chỗ dính nên đường viền dài ' + (4 * n) + ' − ' + (4 * n - cv) + ' = ' + cv + ' bước.'
    }, cv, [4 * n, n, cv - 2, cv + 2]);
  });

  function chuanHinh(o) { // dạng chuẩn của một hình ghép ô 3×3 dưới 8 phép xoay/lật và tịnh tiến
    var kq = null, k, m, r, c, ds, rm, cm, t;
    for (k = 0; k < 8; k++) {
      m = bienHinh(o, k); ds = []; rm = 9; cm = 9;
      for (r = 0; r < 3; r++) for (c = 0; c < 3; c++) if (m[r][c] === 2) { ds.push([r, c]); rm = Math.min(rm, r); cm = Math.min(cm, c); }
      t = ds.map(function (p) { return (p[0] - rm) + '' + (p[1] - cm); }).sort().join(' ');
      if (kq === null || t < kq) kq = t;
    }
    return kq;
  }
  them(2, 'Nhìn từ trên xuống', function (R) {
    var H, x, y, v, o, n, lan = 0, ung = [], thay_ = {}, m, i, j, tong_ = 0, cot = [];
    do {
      H = []; n = 0;
      for (x = 0; x < 3; x++) { H.push([]); for (y = 0; y < 3; y++) { v = x + y === 0 ? R.n(2, 3) : R.n(0, R.cao ? 3 : 2); if (x) v = Math.min(v, H[x - 1][y]); if (y) v = Math.min(v, H[x][y - 1]); H[x].push(v); if (v) n++; } }
    } while (lan++ < 200 && (n < 4 || n > 7));
    o = H.map(function (h) { return h.map(function (z) { return z ? 2 : 1; }); });
    thay_[chuanHinh(o)] = 1; lan = 0;
    while (ung.length < 4 && lan++ < 400) {
      m = o.map(function (h) { return h.slice(); });
      for (i = 0; i < (lan % 2 ? 1 : 2); i++) { j = R.n(0, 8); m[Math.floor(j / 3)][j % 3] = m[Math.floor(j / 3)][j % 3] === 2 ? 1 : 2; }
      var dem = tong(m.map(function (h) { return h.filter(function (z) { return z === 2; }).length; }));
      if (dem < 3 || (R.cao && dem !== n) || thay_[chuanHinh(m)]) continue;
      thay_[chuanHinh(m)] = 1; ung.push(m);
    }
    for (x = 0; x < 3; x++) for (y = 0; y < 3; y++) { tong_ += H[x][y]; cot.push('(' + (x + 1) + ',' + (y + 1) + ') cao ' + H[x][y]); }
    var k = khoiLapPhuong(H), d = R.tron([o].concat(ung)), ve = function (g, t) { // hàng trên của hình nhìn từ trên là phía xa người xem
      var q = '', a, b; for (a = 0; a < 3; a++) for (b = 0; b < 3; b++) if (g[a][b] === 2) q += '<rect x="' + (4 + (a - b + 2) * 0 + b * 17) + '" y="' + (4 + a * 17) + '" width="17" height="17" ' + net('#ffd43b', 2) + '/>';
      return nho(59, 59, q, 'Hình nhìn từ trên ' + 'ABCDE'[t]);
    };
    return cauHinh({
      vi: 'Các khối lập phương được xếp sát vào góc tường như hình, khối ở trên luôn có khối đỡ bên dưới. Nhìn thẳng từ trên xuống, ta thấy hình nào? (Hình có thể đã được xoay.)',
      en: 'Cubes are stacked in a corner as shown; every cube rests on the floor or on another cube. Which picture shows the view from directly above? (The picture may have been turned.)',
      hinh: svg(Math.max(k.w, 220), k.h, k.than, 'Khối xếp trên lưới 3×3, chiều cao từng cột (hàng, cột): ' + cot.join('; ')),
      gt: 'Nhìn từ trên xuống chỉ thấy mặt trên của mỗi cột, cột cao hay thấp đều thành một ô vuông. Có ' + n + ' cột khối, xếp thành đúng hình (' + 'ABCDE'[d.indexOf(o)] + '); các hình khác thừa, thiếu hoặc lệch ô.'
    }, d.map(ve), d.indexOf(o));
  });

  them(2, 'Chồng hai tấm kính', function (R) {
    var N = R.cao ? 4 : 3, S = R.cao ? 20 : 24, A, B, U, lan = 0, i, ung = [], thay_ = {}, m, k_ = function (g) { return g.map(function (h) { return h.join(''); }).join('|'); };
    function tam(soO) { var g = [], r; for (r = 0; r < N; r++) g.push(lap(1, N)); R.tron(day(0, N * N - 1)).slice(0, soO).forEach(function (v) { g[Math.floor(v / N)][v % N] = 2; }); return g; }
    do { A = tam(R.cao ? R.n(4, 5) : R.n(2, 3)); B = tam(R.cao ? R.n(4, 5) : R.n(2, 3)); U = A.map(function (h, r) { return h.map(function (v, c) { return v === 2 || B[r][c] === 2 ? 2 : 1; }); }); } while (lan++ < 100 && (k_(U) === k_(A) || k_(U) === k_(B) || k_(A) === k_(B)));
    thay_[k_(U)] = 1;
    var giao = A.map(function (h, r) { return h.map(function (v, c) { return v === 2 && B[r][c] === 2 ? 2 : 1; }); }), lech = A.map(function (h, r) { return h.map(function (v, c) { return (v === 2) !== (B[r][c] === 2) ? 2 : 1; }); });
    [A, B, lech, giao].forEach(function (g) { if (!thay_[k_(g)] && k_(g).indexOf('2') >= 0) { thay_[k_(g)] = 1; ung.push(g); } });
    lan = 0;
    while (ung.length < 4 && lan++ < 300) { m = U.map(function (h) { return h.slice(); }); i = R.n(0, N * N - 1); m[Math.floor(i / N)][i % N] = m[Math.floor(i / N)][i % N] === 2 ? 1 : 2; if (!thay_[k_(m)]) { thay_[k_(m)] = 1; ung.push(m); } }
    var d = R.tron([U].concat(ung.slice(0, 4))), W = N * S, than = veLuoi(A, 150 - W - 22, 8, S, '#495057') + chu(150, 8 + W / 2 + 8, '+', 26) + veLuoi(B, 150 + 22, 8, S, '#495057');
    return cauHinh({
      vi: 'Hai tấm kính trong suốt có một số ô được sơn đen. Đặt tấm này chồng khít lên tấm kia, không xoay và không lật. Khi đó ta nhìn thấy hình nào?',
      en: 'Two transparent sheets each have some squares painted black. One sheet is placed exactly on top of the other, without turning or flipping. What do we see?',
      hinh: svg(300, W + 16, than, 'Hai tấm kính ' + N + '×' + N + ' ô, mỗi tấm có một số ô sơn đen'),
      gt: 'Ô nào đen ở ít nhất một trong hai tấm thì khi chồng lên vẫn thấy đen; ô trong suốt ở cả hai tấm thì vẫn trong. Gom tất cả ô đen của hai tấm lại được hình (' + 'ABCDE'[d.indexOf(U)] + ').'
    }, d.map(function (g, n) { return nho(N * 16 + 6, N * 16 + 6, veLuoi(g, 3, 3, 16, '#495057'), 'Phương án ' + 'ABCDE'[n]); }), d.indexOf(U));
  });

  function toGiay(lo, S, x0, y0, N) { // tờ giấy N×N ô, lo = { 'r,c': 1 } là các lỗ tròn
    var t = '<rect x="' + x0 + '" y="' + y0 + '" width="' + (N * S) + '" height="' + (N * S) + '" ' + net('#fff9db', 2) + '/>', r, c;
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) if (lo[r + ',' + c]) t += '<circle data-o="' + r + ',' + c + '" cx="' + (x0 + c * S + S / 2) + '" cy="' + (y0 + r * S + S / 2) + '" r="' + (S * 0.28).toFixed(1) + '" fill="#ffffff" stroke="' + NET + '" stroke-width="1.800"/>';
    return t;
  }
  them(2, 'Gấp giấy đục lỗ', function (R) {
    var hai = R.cao, HG = hai ? 2 : 4, CG = 2, S = 26, lo = {}, mo = {}, k, i, n = hai ? R.n(1, 2) : R.n(2, 3), o = R.tron(day(0, HG * CG - 1)).slice(0, n), r, c, ung = [], thay_ = {}, lan = 0;
    o.forEach(function (v) { r = Math.floor(v / CG); c = v % CG; lo[r + ',' + c] = 1; mo[r + ',' + c] = 1; mo[r + ',' + (3 - c)] = 1; if (hai) { mo[(3 - r) + ',' + c] = 1; mo[(3 - r) + ',' + (3 - c)] = 1; } });
    function khoa_(m) { return Object.keys(m).sort().join(' '); }
    thay_[khoa_(mo)] = 1;
    var kLo = {}, tinhTien = {}, motNua = {};
    o.forEach(function (v) { r = Math.floor(v / CG); c = v % CG; kLo[r + ',' + c] = 1; tinhTien[r + ',' + c] = 1; tinhTien[r + ',' + (c + 2)] = 1; motNua[r + ',' + c] = 1; motNua[r + ',' + (3 - c)] = 1; if (hai) { tinhTien[(r + 2) + ',' + c] = 1; tinhTien[(r + 2) + ',' + (c + 2)] = 1; } });
    [tinhTien, motNua, kLo].forEach(function (m) { if (!thay_[khoa_(m)]) { thay_[khoa_(m)] = 1; ung.push(m); } });
    while (ung.length < 4 && lan++ < 300) { var m = {}; Object.keys(mo).forEach(function (q) { m[q] = 1; }); k = R.n(0, 3) + ',' + R.n(0, 3); if (m[k]) delete m[k]; else m[k] = 1; if (Object.keys(m).length && !thay_[khoa_(m)]) { thay_[khoa_(m)] = 1; ung.push(m); } }
    var d = R.tron([mo].concat(ung.slice(0, 4))), x0 = 150 - CG * S / 2, than = '<rect x="' + x0 + '" y="10" width="' + (CG * S) + '" height="' + (HG * S) + '" ' + net('#fff9db', 2) + '/>';
    Object.keys(lo).forEach(function (q) { var v_ = q.split(','); than += '<circle data-o="' + q + '" cx="' + (x0 + (+v_[1]) * S + S / 2) + '" cy="' + (10 + (+v_[0]) * S + S / 2) + '" r="' + (S * 0.28).toFixed(1) + '" fill="#ffffff" stroke="' + NET + '" stroke-width="1.800"/>'; });
    than += '<path d="M' + (x0 + CG * S) + ' 6V' + (14 + HG * S) + '" stroke="#e03131" stroke-width="3.500" stroke-dasharray="7 5"/>' + (hai ? '<path d="M' + (x0 - 4) + ' ' + (10 + HG * S) + 'H' + (x0 + CG * S + 4) + '" stroke="#e03131" stroke-width="3.500" stroke-dasharray="7 5"/>' : '');
    return cauHinh({
      vi: 'Một tờ giấy hình vuông được gấp ' + (hai ? 'đôi hai lần (gấp làm tư)' : 'đôi một lần') + ' theo nét đứt màu đỏ, rồi bị đục lỗ xuyên qua tất cả các lớp giấy như hình. Mở tờ giấy ra, ta thấy hình nào?',
      en: 'A square sheet of paper is folded ' + (hai ? 'in half twice (into quarters)' : 'in half once') + ' along the red dashed lines, and holes are punched through all the layers as shown. What does the sheet look like when it is unfolded?',
      hinh: svg(300, 20 + HG * S, than, 'Tờ giấy đã gấp ' + (hai ? 'làm tư' : 'làm đôi') + ', có ' + n + ' lỗ; nếp gấp ở mép phải' + (hai ? ' và mép dưới' : '')),
      gt: 'Mỗi lỗ xuyên qua ' + (hai ? 'bốn' : 'hai') + ' lớp giấy. Khi mở ra, các lỗ nằm đối xứng nhau qua nếp gấp' + (hai ? ' dọc và nếp gấp ngang' : '') + ', nên có ' + Object.keys(mo).length + ' lỗ như hình (' + 'ABCDE'[d.indexOf(mo)] + ').'
    }, d.map(function (m, j) { return nho(4 * 15 + 6, 4 * 15 + 6, toGiay(m, 15, 3, 3, 4) + '<path d="M33 3V63" stroke="#adb5bd" stroke-width="1" stroke-dasharray="3 3"/>' + (hai ? '<path d="M3 33H63" stroke="#adb5bd" stroke-width="1" stroke-dasharray="3 3"/>' : ''), 'Tờ giấy mở ra, phương án ' + 'ABCDE'[j]); }), d.indexOf(mo));
  });
  function daO(n, R, HG, CG, cam) { // hình ghép n ô liền nhau trong lưới HG×CG, tránh các ô trong cam
    var g = {}, ds, ke, lan = 0, bd;
    do { bd = [R.n(0, HG - 1), R.n(0, CG - 1)]; } while (cam && cam[bd.join()] && lan++ < 50);
    g[bd.join()] = 1; ds = [bd];
    while (ds.length < n) {
      ke = [];
      ds.forEach(function (p_) { [[0, 1], [0, -1], [1, 0], [-1, 0]].forEach(function (d) { var a = p_[0] + d[0], b = p_[1] + d[1]; if (a >= 0 && a < HG && b >= 0 && b < CG && !g[a + ',' + b] && !(cam && cam[a + ',' + b])) ke.push([a, b]); }); });
      if (!ke.length) return null;
      var q = R.chon(ke); g[q.join()] = 1; ds.push(q);
    }
    return ds;
  }
  function chuanO(ds) { var rm = Math.min.apply(null, ds.map(function (p_) { return p_[0]; })), cm = Math.min.apply(null, ds.map(function (p_) { return p_[1]; })); return ds.map(function (p_) { return (p_[0] - rm) + ',' + (p_[1] - cm); }).sort().join(' '); }
  function ghepDuoc(P, Q, T_) { // có đặt được P và Q (chỉ trượt) phủ kín đúng hình T_ không
    var t = {}, i, j, ok = false; T_.forEach(function (p_) { t[p_.join()] = 1; });
    T_.forEach(function (goc) { if (ok) return; var dr = goc[0] - P[0][0], dc = goc[1] - P[0][1], phu = {}, hop = P.every(function (p_) { var k = (p_[0] + dr) + ',' + (p_[1] + dc); phu[k] = 1; return t[k]; }); if (!hop) return;
      var con = T_.filter(function (p_) { return !phu[p_.join()]; }); if (con.length === Q.length && chuanO(con) === chuanO(Q)) ok = true; });
    return ok;
  }
  function veO(ds, S, x0, y0, mau) { var rm = Math.min.apply(null, ds.map(function (p_) { return p_[0]; })), cm = Math.min.apply(null, ds.map(function (p_) { return p_[1]; })); return ds.map(function (p_) { return '<rect x="' + (x0 + (p_[1] - cm) * S) + '" y="' + (y0 + (p_[0] - rm) * S) + '" width="' + S + '" height="' + S + '" ' + net(mau, 2) + '/>'; }).join(''); }
  them(2, 'Ghép hai mảnh', function (R) {
    var P, Q, T_, lan = 0, np = R.cao ? R.n(3, 4) : R.n(2, 3), nq = R.cao ? 3 : R.n(2, 3), ung, thay_, m, g;
    do {
      P = daO(np, R, 3, 4, null); g = {}; if (P) P.forEach(function (p_) { g[p_.join()] = 1; });
      Q = P ? daO(nq, R, 3, 4, g) : null;
      T_ = P && Q ? P.concat(Q) : null;
      if (T_) { var lien = false; P.forEach(function (a) { Q.forEach(function (b) { if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1) lien = true; }); }); if (!lien) T_ = null; }
      if (T_) { ung = []; thay_ = {}; thay_[chuanO(T_)] = 1; var l2 = 0; while (ung.length < 4 && l2++ < 300) { m = daO(np + nq, R, 3, 4, null); if (m && !thay_[chuanO(m)] && !ghepDuoc(P, Q, m) && !ghepDuoc(Q, P, m)) { thay_[chuanO(m)] = 1; ung.push(m); } } if (ung.length < 4) T_ = null; }
    } while (!T_ && lan++ < 300);
    var d = R.tron([T_].concat(ung)), S = 22, than = veO(P, S, 70, 10, '#74c0fc') + veO(Q, S, 180, 10, '#ffa94d');
    return cauHinh({
      vi: 'Bạn nhỏ có hai mảnh ghép như hình. Bạn ấy đặt hai mảnh sát nhau, không chồng lên nhau, không xoay và không lật mảnh nào. Bạn ấy có thể ghép được hình nào?',
      en: 'A child has the two pieces shown. The pieces are placed side by side without overlapping and without turning or flipping either piece. Which shape can be made?',
      hinh: svg(300, 86, than, 'Hai mảnh ghép: mảnh xanh gồm ' + np + ' ô vuông, mảnh cam gồm ' + nq + ' ô vuông'),
      gt: 'Hai mảnh có ' + np + ' + ' + nq + ' = ' + (np + nq) + ' ô. Thử đặt mảnh xanh vào từng hình rồi xem phần còn lại có đúng là mảnh cam không: chỉ hình (' + 'ABCDE'[d.indexOf(T_)] + ') ghép được.'
    }, d.map(function (m_, j) { var cr = Math.max.apply(null, m_.map(function (p_) { return p_[0]; })) - Math.min.apply(null, m_.map(function (p_) { return p_[0]; })) + 1, cc = Math.max.apply(null, m_.map(function (p_) { return p_[1]; })) - Math.min.apply(null, m_.map(function (p_) { return p_[1]; })) + 1; return nho(4 * 15 + 6, 3 * 15 + 6, veO(m_, 15, 3 + (4 - cc) * 7.5, 3 + (3 - cr) * 7.5, '#b2f2bb'), 'Hình ghép ' + 'ABCDE'[j]); }), d.indexOf(T_));
  });
  them(2, 'Thẻ xếp chồng', function (R) {
    var W = 58, thu, vt, lan = 0, i, j, ok, g0 = R.n(0, 71);
    function tam(k) { var g = (g0 + k * 72) * Math.PI / 180; return [150 + 24 * Math.cos(g), 70 + 24 * Math.sin(g)]; }
    function trong(k, x, y) { var t = tam(k); return Math.abs(x - t[0]) < W / 2 - 1 && Math.abs(y - t[1]) < W / 2 - 1; }
    do { // thu[0] nằm dưới cùng; mỗi cặp thẻ liền nhau trong thứ tự phải có chỗ chồng lên nhau còn nhìn thấy
      thu = R.tron(day(0, 4)); ok = true;
      for (i = 0; i < 4 && ok; i++) { var thay = false, x, y; for (x = 100; x <= 200 && !thay; x += 3) for (y = 20; y <= 120; y += 3) if (trong(thu[i], x, y) && trong(thu[i + 1], x, y)) { var che = false; for (j = i + 2; j < 5; j++) if (trong(thu[j], x, y)) che = true; if (!che) { thay = true; break; } } if (!thay) ok = false; }
    } while (!ok && lan++ < 200);
    var MAU = ['#ffd43b', '#74c0fc', '#ff8787', '#8ce99a', '#d0bfff'], than = '';
    thu.forEach(function (k) { var t = tam(k); than += '<rect data-the="' + (k + 1) + '" x="' + (t[0] - W / 2).toFixed(1) + '" y="' + (t[1] - W / 2).toFixed(1) + '" width="' + W + '" height="' + W + '" rx="4" ' + net(MAU[k], 2.2) + '/>'; });
    for (i = 0; i < 5; i++) { var g = (g0 + i * 72) * Math.PI / 180; than += chu((150 + 48 * Math.cos(g)).toFixed(1), (70 + 48 * Math.sin(g) + 5).toFixed(1), String(i + 1), 15); }
    var hoi = R.cao ? R.chon([1, 2, 3]) : R.chon([0, 4]), kq = hoi === 0 ? thu[0] : hoi === 4 ? thu[4] : thu[4 - (hoi === 1 ? 1 : hoi === 2 ? 2 : 3)];
    var CH = hoi === 0 ? ['Thẻ nào nằm dưới cùng?', 'Which card is at the bottom?'] : hoi === 4 ? ['Thẻ nào nằm trên cùng?', 'Which card is on top?'] : ['Bạn nhỏ nhặt lần lượt từng thẻ, luôn lấy thẻ đang nằm trên cùng. Thẻ được nhặt thứ ' + ['hai', 'ba', 'tư'][hoi - 1] + ' là thẻ nào?', 'A child picks up the cards one at a time, always taking the card on top. Which card is picked up ' + ['second', 'third', 'fourth'][hoi - 1] + '?'];
    return {
      vi: 'Năm tấm thẻ hình vuông đánh số 1 đến 5 được xếp chồng lên nhau trên bàn như hình. ' + CH[0],
      en: 'Five square cards numbered 1 to 5 are stacked on a table as shown. ' + CH[1],
      hinh: svg(300, 140, than, 'Năm tấm thẻ vuông đánh số 1 đến 5 xếp chồng lệch nhau'),
      gt: 'Thẻ nào che mất một phần thẻ khác thì nằm trên thẻ đó. Thứ tự từ trên xuống dưới là: ' + thu.slice().reverse().map(function (k) { return k + 1; }).join(', ') + '. Đáp án: thẻ số ' + (kq + 1) + '.',
      opts: ['Thẻ số 1', 'Thẻ số 2', 'Thẻ số 3', 'Thẻ số 4', 'Thẻ số 5'], dung: kq
    };
  });
  them(2, 'Sơn mặt khối', function (R) {
    var H = [], x, y, v, n = 0, mat = 0, cot = [], nx = R.cao ? 2 : 1, ny = R.cao ? R.n(2, 3) : R.n(2, 4);
    for (x = 0; x < nx; x++) { H.push([]); for (y = 0; y < ny; y++) { v = R.cao ? (x + y === 0 ? 2 : R.n(0, 2)) : 1; if (x) v = Math.min(v, H[x - 1][y]); if (y) v = Math.min(v, H[x][y - 1]); H[x].push(v); n += v; } }
    if (R.cao && n < 4) { H[0][1] = Math.max(H[0][1], 1); H[1][0] = Math.max(H[1][0], 1); n = 0; H.forEach(function (h) { n += tong(h); }); }
    function co(a, b, z) { return a >= 0 && b >= 0 && a < nx && b < ny && z >= 0 && z < H[a][b]; }
    for (x = 0; x < nx; x++) for (y = 0; y < ny; y++) { cot.push('(' + (x + 1) + ',' + (y + 1) + ') cao ' + H[x][y]); for (v = 0; v < H[x][y]; v++) [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (d) { if (!co(x + d[0], y + d[1], v + d[2])) mat++; }); }
    var k = khoiLapPhuong(H);
    return cauSo(R, {
      vi: n + ' khối lập phương giống nhau được dán lại thành một khối hình như hình vẽ. Người ta sơn toàn bộ mặt ngoài của khối hình, kể cả mặt đáy. Hỏi có tất cả bao nhiêu mặt vuông nhỏ được sơn?',
      en: n + ' identical cubes are glued together to make the solid shown. The whole outside of the solid is painted, including the bottom. How many small square faces are painted altogether?',
      hinh: svg(Math.max(k.w, 220), k.h, k.than, 'Khối hình ghép từ ' + n + ' khối lập phương, chiều cao từng cột (hàng, cột): ' + cot.join('; ')),
      gt: n + ' khối rời nhau có ' + lap(6, n).join(' + ') + ' = ' + (6 * n) + ' mặt. Mỗi chỗ hai khối dán vào nhau làm mất 2 mặt không sơn được; có ' + ((6 * n - mat) / 2) + ' chỗ dán nên số mặt được sơn là ' + (6 * n) + ' − ' + (6 * n - mat) + ' = ' + mat + '.'
    }, mat, [6 * n, mat - 2, mat + 2, mat - n, 5 * n]);
  });

  /* ----- 4. Đo lường và thời gian ----- */
  function dongHo(gio, phut) {
    var than = '<circle cx="150" cy="66" r="58" ' + net('#ffffff', 3) + '/>', i, g, r1;
    for (i = 1; i <= 12; i++) { g = i * Math.PI / 6; than += chu((150 + 45 * Math.sin(g)).toFixed(1), (66 - 45 * Math.cos(g) + 5).toFixed(1), String(i), 12.5); }
    g = ((gio % 12) + phut / 60) * Math.PI / 6; r1 = 26;
    than += '<line x1="150" y1="66" x2="' + (150 + r1 * Math.sin(g)).toFixed(1) + '" y2="' + (66 - r1 * Math.cos(g)).toFixed(1) + '" stroke="' + NET + '" stroke-width="5.5" stroke-linecap="round"/>';
    g = phut * Math.PI / 30; r1 = 37;
    than += '<line x1="150" y1="66" x2="' + (150 + r1 * Math.sin(g)).toFixed(1) + '" y2="' + (66 - r1 * Math.cos(g)).toFixed(1) + '" stroke="#e03131" stroke-width="3.5" stroke-linecap="round"/><circle cx="150" cy="66" r="4" fill="' + NET + '"/>';
    return svg(300, 132, than, 'Đồng hồ kim chỉ ' + gio + ' giờ' + (phut ? ' ' + phut + ' phút' : ''));
  }
  them(3, 'Xem đồng hồ', function (R) {
    var g = R.n(1, 11), n = R.n(2, 5), kq, V = R.chon([['Buổi học vẽ', 'The art class'], ['Bộ phim', 'The film'], ['Trận bóng', 'The match'], ['Chuyến xe', 'The bus trip']]);
    function gio(x) { return ((x - 1) % 12 + 12) % 12 + 1; }
    if (R.cao) {
      kq = gio(g + n + 1);
      return cauChu(R, {
        vi: V[0] + ' bắt đầu lúc đồng hồ chỉ như hình và kéo dài ' + n + ' giờ 30 phút. Hỏi lúc kết thúc là mấy giờ?',
        en: V[1] + ' starts at the time shown on the clock and lasts ' + n + ' hours 30 minutes. At what time does it end?',
        hinh: dongHo(g, 30),
        gt: 'Đồng hồ chỉ ' + g + ' giờ 30 phút. Thêm 30 phút là ' + gio(g + 1) + ' giờ đúng, thêm ' + n + ' giờ nữa là ' + kq + ' giờ đúng.'
      }, kq + ' giờ', [gio(g + n) + ' giờ', gio(g + n + 2) + ' giờ', gio(g + n) + ' giờ 30 phút', gio(g + n + 1) + ' giờ 30 phút']);
    }
    kq = gio(g + n);
    return cauChu(R, {
      vi: 'Bây giờ đồng hồ chỉ như hình. Hỏi sau ' + n + ' giờ nữa là mấy giờ?',
      en: 'The clock shows the time now. What time will it be ' + n + ' hours later?',
      hinh: dongHo(g, 0),
      gt: 'Đồng hồ chỉ ' + g + ' giờ đúng. Sau ' + n + ' giờ: ' + g + ' + ' + n + ' = ' + (g + n) + (g + n > 12 ? ', tức là ' + kq + ' giờ (qua số 12 thì đếm lại từ 1)' : ' giờ') + '.'
    }, kq + ' giờ', [gio(g + n + 1) + ' giờ', gio(g + n - 1) + ' giờ', gio(g + n + 2) + ' giờ', gio(g - n) === kq || [gio(g + n + 1), gio(g + n - 1), gio(g + n + 2)].indexOf(gio(g - n)) >= 0 ? gio(g + n + 3) + ' giờ' : gio(g - n) + ' giờ']);
  });
  them(3, 'Mua hàng và tiền thối', function (R) {
    var M = R.tron([['cây bút', 'pen'], ['quyển vở', 'notebook'], ['cục tẩy', 'eraser'], ['cái thước', 'ruler'], ['hộp màu', 'box of crayons']]).slice(0, 2);
    var a = R.n(2, 6), b = R.n(3, 8), t = R.ten(1)[0], n = R.n(2, 3), s, dua;
    var the = function (x, ten, gia) { return '<path d="M' + (x + 14) + ' 12h104a8 8 0 0 1 8 8v30a8 8 0 0 1-8 8H' + (x + 14) + 'L' + x + ' 35z" ' + net('#fff3bf', 2.2) + '/><circle cx="' + (x + 15) + '" cy="35" r="3.500" fill="#fff" stroke="' + NET + '" stroke-width="1.800"/>' + chu(x + 72, 31, hoa(ten), 13.5) + chu(x + 72, 50, gia + ' nghìn đồng', 13.5); };
    var hinhGia = svg(300, 68, the(8, M[0][0], a) + the(158, M[1][0], b), 'Hai thẻ giá: ' + M[0][0] + ' ' + a + ' nghìn đồng, ' + M[1][0] + ' ' + b + ' nghìn đồng');
    if (R.cao) {
      s = a + n * b; dua = s <= 18 ? 20 : s <= 28 ? 30 : 50;
      return cauSo(R, {
        vi: 'Một ' + M[0][0] + ' giá ' + a + ' nghìn đồng, một ' + M[1][0] + ' giá ' + b + ' nghìn đồng. ' + t + ' mua 1 ' + M[0][0] + ' và ' + n + ' ' + M[1][0] + ', đưa cô bán hàng ' + dua + ' nghìn đồng. Hỏi ' + t + ' được trả lại bao nhiêu nghìn đồng?',
        en: 'A ' + M[0][1] + ' costs ' + a + ' thousand dong and a ' + M[1][1] + ' costs ' + b + ' thousand dong. ' + t + ' buys 1 ' + M[0][1] + ' and ' + n + ' ' + M[1][1] + 's and pays with ' + dua + ' thousand dong. How many thousand dong does ' + t + ' get back?',
        hinh: hinhGia,
        gt: 'Tiền mua: ' + a + ' + ' + lap(b, n).join(' + ') + ' = ' + s + ' nghìn đồng. Tiền trả lại: ' + dua + ' − ' + s + ' = ' + (dua - s) + ' nghìn đồng.'
      }, dua - s, [s, dua - a - b, dua - s + b]);
    }
    s = a + b + b;
    return cauSo(R, {
      vi: 'Một ' + M[0][0] + ' giá ' + a + ' nghìn đồng, một ' + M[1][0] + ' giá ' + b + ' nghìn đồng. ' + t + ' mua 1 ' + M[0][0] + ' và 2 ' + M[1][0] + '. Hỏi ' + t + ' phải trả bao nhiêu nghìn đồng?',
      en: 'A ' + M[0][1] + ' costs ' + a + ' thousand dong and a ' + M[1][1] + ' costs ' + b + ' thousand dong. ' + t + ' buys 1 ' + M[0][1] + ' and 2 ' + M[1][1] + 's. How many thousand dong does ' + t + ' pay?',
      hinh: hinhGia,
      gt: 'Tiền phải trả: ' + a + ' + ' + b + ' + ' + b + ' = ' + s + ' nghìn đồng.'
    }, s, [a + b, a + a + b, s + a]);
  });
  them(3, 'Đo độ dài', function (R) {
    if (R.cao) {
      var d = R.n(2, 5), k = R.n(3, 6), L = d * k, V = R.chon([['Sợi dây', 'A rope'], ['Thanh gỗ', 'A wooden stick'], ['Dải ruy băng', 'A ribbon']]);
      return cauSo(R, {
        vi: V[0] + ' dài ' + L + ' cm được cắt thành các đoạn bằng nhau, mỗi đoạn dài ' + d + ' cm. Mỗi nhát cắt chỉ cắt một chỗ. Hỏi cần cắt bao nhiêu nhát?',
        en: V[1] + ' ' + L + ' cm long is cut into equal pieces, each ' + d + ' cm long. Each cut is made at one place only. How many cuts are needed?',
        gt: 'Đếm thêm ' + d + ': ' + day(1, k).map(function (i) { return i * d; }).join(', ') + ' → được ' + k + ' đoạn. Cắt ra ' + k + ' đoạn chỉ cần ' + k + ' − 1 = ' + (k - 1) + ' nhát.'
      }, k - 1, [k, L - d, k + 1]);
    }
    var s = R.n(1, 4), dai = R.n(3, 7), e = s + dai, than = '<rect x="10" y="56" width="280" height="34" rx="4" ' + net('#fff3bf', 2) + '/>', i, x;
    for (i = 0; i <= 12; i++) { x = 24 + i * 21; than += '<line x1="' + x + '" y1="56" x2="' + x + '" y2="68" stroke="' + NET + '" stroke-width="2"/>' + chu(x, 84, String(i), 11.5); }
    than += '<rect x="' + (24 + s * 21) + '" y="24" width="' + (dai * 21 - 16) + '" height="16" ' + net('#ff8787', 2) + '/><polygon points="' + (24 + e * 21 - 16) + ',24 ' + (24 + e * 21) + ',32 ' + (24 + e * 21 - 16) + ',40" ' + net('#ffe8cc', 2) + '/>' +
      '<line x1="' + (24 + s * 21) + '" y1="42" x2="' + (24 + s * 21) + '" y2="56" stroke="#e03131" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="' + (24 + e * 21) + '" y1="34" x2="' + (24 + e * 21) + '" y2="56" stroke="#e03131" stroke-width="1.5" stroke-dasharray="3 3"/>';
    return cauSo(R, {
      vi: 'Chiếc bút chì được đặt cạnh thước kẻ như hình, các số trên thước tính bằng xăng-ti-mét. Bút chì dài bao nhiêu xăng-ti-mét?',
      en: 'A pencil lies next to a ruler as shown; the ruler is marked in centimetres. How many centimetres long is the pencil?',
      hinh: svg(300, 98, than, 'Bút chì nằm từ vạch ' + s + ' đến vạch ' + e + ' của thước'),
      gt: 'Bút chì bắt đầu ở vạch ' + s + ' (không phải vạch 0) và kết thúc ở vạch ' + e + '. Độ dài: ' + e + ' − ' + s + ' = ' + dai + ' cm.'
    }, dai, [e, e + s, dai + 1]);
  });
  them(3, 'Xem lịch', function (R) {
    var a = R.n(1, 9), buoc = R.cao ? R.n(10, 20) : R.n(3, 9), b = a + buoc, t = R.n(0, 6), lui = R.cao && R.n(0, 1) === 1, kq, khac, x, y;
    if (lui) { x = b; y = a; kq = ((t - buoc) % 7 + 7) % 7; } else { x = a; y = b; kq = (t + buoc) % 7; }
    khac = R.tron(day(0, 6).filter(function (v) { return v !== kq; })).slice(0, 4);
    var than = '', i, d, TT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    for (i = 0; i < 7; i++) {
      d = x - t + i;
      than += '<rect x="' + (10 + i * 40) + '" y="6" width="40" height="24" ' + net(i === 6 ? '#ffc9c9' : '#d0ebff', 2) + '/>' + chu(30 + i * 40, 23, TT[i], 13) +
        '<rect x="' + (10 + i * 40) + '" y="30" width="40" height="34" ' + net(d === x ? '#fff3bf' : '#ffffff', 2) + '/>' + (d >= 1 && d <= 31 ? chu(30 + i * 40, 54, String(d), 17) : '');
    }
    return cauChu(R, {
      vi: 'Tờ lịch bị rách chỉ còn một hàng như hình: ngày ' + x + ' là ' + THU[t][0] + '. Hỏi ngày ' + y + ' của tháng đó là thứ mấy?',
      en: 'Only one row of a torn calendar is left, as shown: the ' + thuTu(x) + ' is a ' + THU[t][1] + '. What day of the week is the ' + thuTu(y) + ' of that month?',
      hinh: svg(300, 70, than, 'Một hàng của tờ lịch tháng, từ Thứ Hai đến Chủ nhật, ngày ' + x + ' được tô vàng'),
      gt: 'Từ ngày ' + a + ' đến ngày ' + b + ' cách nhau ' + buoc + ' ngày, tức là ' + Math.floor(buoc / 7) + ' tuần và ' + (buoc % 7) + ' ngày. Cứ 7 ngày thì thứ lặp lại, nên chỉ cần đếm ' + (lui ? 'lùi' : 'tiến') + ' ' + (buoc % 7) + ' ngày kể từ ' + THU[t][0] + ': được ' + THU[kq][0] + '.'
    }, THU[kq][0], khac.map(function (v) { return THU[v][0]; }));
  });
  them(3, 'Con đường ngắn nhất', function (R) {
    var COT = 6, HANG = 4, S = 13, ds = [], dai = [], lan = 0, y, i, p, d, len, dy, dungMax = R.cao && R.n(0, 1) === 1;
    function duong() {
      y = R.n(0, HANG); p = [[0, y]]; len = COT;
      for (i = 0; i < COT; i++) {
        if (R.n(0, 99) < (R.cao ? 62 : 45)) { dy = R.n(1, R.cao ? 3 : 2) * (R.n(0, 1) ? 1 : -1); if (y + dy < 0 || y + dy > HANG) dy = -dy; if (y + dy >= 0 && y + dy <= HANG) { y += dy; len += Math.abs(dy); p.push([i, y]); } }
        p.push([i + 1, y]);
      }
      return { p: p, len: len };
    }
    while (ds.length < 5 && lan++ < 500) { d = duong(); if (dai.indexOf(d.len) < 0 && d.len > COT) { ds.push(d); dai.push(d.len); } }
    var cuc = dungMax ? Math.max.apply(null, dai) : Math.min.apply(null, dai), dung = dai.indexOf(cuc);
    function ve(d, n) {
      var t = '', k;
      for (k = 0; k <= COT; k++) t += '<path d="M' + (8 + k * S) + ' 8V' + (8 + HANG * S) + '" stroke="#c5d3e8" stroke-width="1"/>';
      for (k = 0; k <= HANG; k++) t += '<path d="M8 ' + (8 + k * S) + 'H' + (8 + COT * S) + '" stroke="#c5d3e8" stroke-width="1"/>';
      t += '<polyline points="' + d.p.map(function (q) { return (8 + q[0] * S) + ',' + (8 + q[1] * S); }).join(' ') + '" fill="none" stroke="#e03131" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
      var a = d.p[0], b = d.p[d.p.length - 1];
      t += '<circle cx="' + (8 + a[0] * S) + '" cy="' + (8 + a[1] * S) + '" r="4.500" fill="#1c7ed6" stroke="#fff" stroke-width="1.500"/><circle cx="' + (8 + b[0] * S) + '" cy="' + (8 + b[1] * S) + '" r="4.500" fill="#fcc419" stroke="' + NET + '" stroke-width="1.500"/>';
      return nho(16 + COT * S, 16 + HANG * S, t, 'Đường bay ' + 'ABCDE'[n] + ' trên lưới ô vuông');
    }
    return cauHinh({
      vi: 'Bạn ong bay từ tổ (chấm xanh) đến bông hoa (chấm vàng) dọc theo đường kẻ đậm trên lưới ô vuông. Đường bay nào ' + (dungMax ? 'dài nhất' : 'ngắn nhất') + '?',
      en: 'A bee flies from its hive (blue dot) to a flower (yellow dot) along the thick line on the square grid. Which route is the ' + (dungMax ? 'longest' : 'shortest') + '?',
      gt: 'Đếm số cạnh ô vuông mà mỗi đường bay đi qua: ' + dai.map(function (v, n) { return '(' + 'ABCDE'[n] + ') ' + v; }).join(', ') + '. Đường ' + (dungMax ? 'dài nhất' : 'ngắn nhất') + ' là (' + 'ABCDE'[dung] + ') với ' + cuc + ' cạnh ô.'
    }, ds.map(ve), dung);
  });
  function canDongHo(x0, hop, bong, kg) { // cân bàn có màn hình số; hop/bong = số hộp vuông và số quả bóng đặt trên cân
    var t = '<rect x="' + (x0 + 8) + '" y="70" width="116" height="10" rx="3" ' + net('#ced4da', 2) + '/><rect x="' + (x0 + 26) + '" y="80" width="80" height="30" rx="6" ' + net('#e9ecef', 2) + '/>' +
      '<rect x="' + (x0 + 38) + '" y="86" width="56" height="18" rx="3" fill="#10326b"/>' + chu(x0 + 66, 100, kg + ' kg', 13, ' style="fill:#ffffff"'), i, x = x0 + 66 - (hop * 34 + bong * 26) / 2;
    for (i = 0; i < hop; i++) { t += '<rect class="hop" x="' + x + '" y="38" width="30" height="30" ' + net('#ffa94d', 2.2) + '/>'; x += 34; }
    for (i = 0; i < bong; i++) { t += '<circle class="bong" cx="' + (x + 11) + '" cy="57" r="11" ' + net('#74c0fc', 2.2) + '/>'; x += 26; }
    return t;
  }
  them(3, 'Cân đồng hồ', function (R) {
    var b = R.n(2, 5), h = R.n(3, 9), than, kq;
    if (R.cao) {
      than = canDongHo(8, 1, 1, h + b) + canDongHo(158, 1, 2, h + 2 * b); kq = h;
      return cauSo(R, {
        vi: 'Các quả bóng nặng như nhau. Dựa vào hai lần cân trong hình, hỏi chiếc hộp nặng bao nhiêu ki-lô-gam?',
        en: 'All the balls weigh the same. Using the two weighings in the picture, how many kilograms does the box weigh?',
        hinh: svg(300, 116, than, 'Cân 1: 1 hộp và 1 quả bóng nặng ' + (h + b) + ' kg. Cân 2: 1 hộp và 2 quả bóng nặng ' + (h + 2 * b) + ' kg'),
        gt: 'Cân 2 nhiều hơn cân 1 đúng một quả bóng, nên một quả bóng nặng ' + (h + 2 * b) + ' − ' + (h + b) + ' = ' + b + ' kg. Chiếc hộp nặng ' + (h + b) + ' − ' + b + ' = ' + h + ' kg.'
      }, kq, [b, h + b, h - b, 2 * b]);
    }
    than = canDongHo(8, 1, 0, h) + canDongHo(158, 1, 1, h + b); kq = b;
    return cauSo(R, {
      vi: 'Dựa vào hai lần cân trong hình, hỏi quả bóng nặng bao nhiêu ki-lô-gam?',
      en: 'Using the two weighings in the picture, how many kilograms does the ball weigh?',
      hinh: svg(300, 116, than, 'Cân 1: 1 hộp nặng ' + h + ' kg. Cân 2: 1 hộp và 1 quả bóng nặng ' + (h + b) + ' kg'),
      gt: 'Cân 2 chỉ hơn cân 1 một quả bóng, nên quả bóng nặng ' + (h + b) + ' − ' + h + ' = ' + b + ' kg.'
    }, kq, [h, h + b, h + b + h]);
  });

  them(3, 'So sánh diện tích', function (R) {
    var N = 4, S = 15, ds = [], dt = [], lan = 0, lon = R.n(0, 1) === 1, g, a, i, o, nua, t;
    function mot() { // ô: 0 trắng, 2 tô kín, 3..6 tô nửa ô (tam giác ở một trong bốn góc)
      g = []; a = 0; for (i = 0; i < N * N; i++) g.push(0);
      o = R.tron(day(0, N * N - 1)); t = R.n(3, 8); nua = R.cao ? R.n(1, 2) * 2 : 0;
      for (i = 0; i < t; i++) { g[o[i]] = 2; a += 2; }
      for (i = t; i < t + nua; i++) { g[o[i]] = 3 + R.n(0, 3); a += 1; }
      return { g: g, a: a };
    }
    while (ds.length < 5 && lan++ < 400) { var m = mot(); if (dt.indexOf(m.a) < 0) { ds.push(m); dt.push(m.a); } }
    var cuc = lon ? Math.max.apply(null, dt) : Math.min.apply(null, dt), dung = dt.indexOf(cuc);
    function ve(m, n) {
      var q = '', r, c, v, x, y, P;
      for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
        v = m.g[r * N + c]; x = 4 + c * S; y = 4 + r * S;
        q += '<rect x="' + x + '" y="' + y + '" width="' + S + '" height="' + S + '" fill="' + (v === 2 ? '#40c057' : '#ffffff') + '" stroke="' + NET + '" stroke-width="1.200"/>';
        if (v >= 3) { P = [[x, y], [x + S, y], [x + S, y + S], [x, y + S]]; P.splice(v - 3, 1); q += '<polygon points="' + P.map(function (p_) { return p_.join(','); }).join(' ') + '" fill="#40c057" stroke="' + NET + '" stroke-width="1.200"/>'; }
      }
      return nho(8 + N * S, 8 + N * S, q, 'Mảnh vườn ' + 'ABCDE'[n]);
    }
    return cauHinh({
      vi: 'Năm mảnh vườn hình vuông đều được chia thành các ô bằng nhau. Phần tô màu xanh là phần trồng cỏ' + (R.cao ? ' (có ô chỉ trồng cỏ một nửa)' : '') + '. Mảnh vườn nào có phần trồng cỏ ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + '?',
      en: 'Five square gardens are divided into equal squares. The green part is grass' + (R.cao ? ' (some squares are only half grass)' : '') + '. Which garden has the ' + (lon ? 'largest' : 'smallest') + ' area of grass?',
      gt: 'Đếm số ô trồng cỏ của từng mảnh' + (R.cao ? ', hai nửa ô tính là một ô' : '') + ': ' + dt.map(function (v, n) { return '(' + 'ABCDE'[n] + ') ' + soVi(v / 2) + ' ô'; }).join(', ') + '. Phần cỏ ' + (lon ? 'lớn nhất' : 'nhỏ nhất') + ' là ở mảnh (' + 'ABCDE'[dung] + ').'
    }, ds.map(ve), dung);
  });

  them(3, 'Bài toán về tuổi', function (R) {
    var t = R.ten(2), e = R.n(4, 8), d = R.n(2, 5), k = R.n(2, 5);
    if (R.cao) return cauSo(R, {
      vi: 'Năm nay tổng số tuổi của hai anh em ' + t[0] + ' và ' + t[1] + ' là ' + (2 * e + d) + '. Anh ' + t[0] + ' hơn em ' + t[1] + ' ' + d + ' tuổi. Hỏi ' + k + ' năm nữa em ' + t[1] + ' bao nhiêu tuổi?',
      en: 'This year the ages of ' + t[0] + ' and ' + t[1] + ' add up to ' + (2 * e + d) + '. ' + t[0] + ' is ' + d + ' years older than ' + t[1] + '. How old will ' + t[1] + ' be in ' + k + ' years?',
      gt: 'Bớt đi ' + d + ' tuổi hơn thì hai anh em bằng tuổi nhau: ' + (2 * e + d) + ' − ' + d + ' = ' + (2 * e) + ', nên năm nay em ' + e + ' tuổi. ' + k + ' năm nữa em ' + e + ' + ' + k + ' = ' + (e + k) + ' tuổi.'
    }, e + k, [e, e + d, e + d + k, 2 * e + d + k]);
    return cauSo(R, {
      vi: 'Năm nay ' + t[0] + ' ' + (e + d) + ' tuổi. Em ' + t[1] + ' kém ' + t[0] + ' ' + d + ' tuổi. Hỏi ' + k + ' năm nữa em ' + t[1] + ' bao nhiêu tuổi?',
      en: t[0] + ' is ' + (e + d) + ' years old this year. ' + t[1] + ' is ' + d + ' years younger than ' + t[0] + '. How old will ' + t[1] + ' be in ' + k + ' years?',
      gt: 'Năm nay em ' + (e + d) + ' − ' + d + ' = ' + e + ' tuổi. ' + k + ' năm nữa em ' + e + ' + ' + k + ' = ' + (e + k) + ' tuổi.'
    }, e + k, [e, e + d + k, e + d - k, e + k + d + d]);
  });
  them(3, 'Hành trình theo giờ', function (R) {
    var di = R.n(6, 8), ch = [R.n(1, 3), R.n(1, 2), R.n(1, 3)], den = di + tong(ch), an = R.cao ? R.n(0, 2) : -1, than = '', i, X = [26, 108, 190, 274], TEN_ = ['Bến A', 'Bến B', 'Bến C', 'Bến D'];
    than += '<path d="M26 44H274" stroke="' + NET + '" stroke-width="4" stroke-linecap="round"/>';
    for (i = 0; i < 4; i++) than += '<circle cx="' + X[i] + '" cy="44" r="7" ' + net('#ffd43b', 2.2) + '/>' + chu(X[i], 70, TEN_[i], 12);
    for (i = 0; i < 3; i++) than += chu((X[i] + X[i + 1]) / 2, 34, i === an ? '? giờ' : ch[i] + ' giờ', 13, ' data-chang="' + i + '"');
    than += chu(X[0] + 14, 16, 'Đi: ' + di + ' giờ', 12.5) + (R.cao ? chu(X[3] - 20, 16, 'Đến: ' + den + ' giờ', 12.5) : '');
    if (R.cao) return cauSo(R, {
      vi: 'Xe buýt rời bến A lúc ' + di + ' giờ và đến bến D lúc ' + den + ' giờ, không dừng nghỉ ở các bến giữa đường. Thời gian đi từng chặng ghi trên hình, một chặng bị che bằng dấu ?. Chặng đó đi hết bao nhiêu giờ?',
      en: 'A bus leaves stop A at ' + di + ' o\'clock and reaches stop D at ' + den + ' o\'clock without waiting at the stops in between. The time for each part of the trip is shown, but one is hidden by a "?". How many hours does that part take?',
      hinh: svg(300, 78, than, 'Tuyến xe buýt qua bốn bến A, B, C, D; đi lúc ' + di + ' giờ, đến lúc ' + den + ' giờ; thời gian các chặng: ' + ch.map(function (v, j) { return j === an ? 'dấu hỏi' : v + ' giờ'; }).join(', ')),
      gt: 'Cả chuyến đi hết ' + den + ' − ' + di + ' = ' + (den - di) + ' giờ. Hai chặng đã biết hết ' + ch.filter(function (v, j) { return j !== an; }).join(' + ') + ' = ' + (den - di - ch[an]) + ' giờ. Chặng bị che: ' + (den - di) + ' − ' + (den - di - ch[an]) + ' = ' + ch[an] + ' giờ.'
    }, ch[an], [den - di, den - di - ch[an], ch[an] + 1]);
    return cauChu(R, {
      vi: 'Xe buýt rời bến A lúc ' + di + ' giờ, đi qua bến B, bến C rồi đến bến D, không dừng nghỉ ở các bến giữa đường. Thời gian đi từng chặng ghi trên hình. Xe đến bến D lúc mấy giờ?',
      en: 'A bus leaves stop A at ' + di + ' o\'clock and travels through stops B and C to stop D without waiting at the stops in between. The time for each part of the trip is shown. At what time does the bus reach stop D?',
      hinh: svg(300, 78, than, 'Tuyến xe buýt qua bốn bến A, B, C, D; đi lúc ' + di + ' giờ; thời gian các chặng: ' + ch.map(function (v) { return v + ' giờ'; }).join(', ')),
      gt: 'Cả chuyến đi hết ' + ch.join(' + ') + ' = ' + tong(ch) + ' giờ. Xe đến bến D lúc ' + di + ' + ' + tong(ch) + ' = ' + den + ' giờ.'
    }, den + ' giờ', [(den + 1) + ' giờ', (den - 1) + ' giờ', (den + 2) + ' giờ', (di + ch[0] + ch[1]) === den - 1 || (di + ch[0] + ch[1]) === den ? (den - 2) + ' giờ' : (di + ch[0] + ch[1]) + ' giờ']);
  });

  /* ----- 5. Đếm và tổ hợp ----- */
  them(4, 'Đếm theo điều kiện', function (R) {
    var L = [['tron', 'hình tròn', 'circles'], ['vuong', 'hình vuông', 'squares'], ['tamgiac', 'hình tam giác', 'triangles']];
    var n = R.cao ? R.n(11, 14) : R.n(8, 11), o = R.tron(day(0, 17)).slice(0, n), ds = [], than = '', i, dem;
    o.forEach(function (v) {
      var h = R.n(0, 2), to = R.n(0, 1) === 1, cx = 28 + (v % 6) * 49 + R.n(-5, 5), cy = 24 + Math.floor(v / 6) * 40 + R.n(-3, 3);
      ds.push([h, to]); than += veHinh(L[h][0], cx, cy, 12, to ? '#4dabf7' : '#ffffff');
    });
    var h0 = R.n(0, 2), to0 = R.n(0, 1) === 1, k = R.cao ? R.n(0, 1) : 2, vi, en, gt;
    function d(f) { return ds.filter(f).length; }
    var soH = d(function (x) { return x[0] === h0; }), soTo = d(function (x) { return x[1] === to0; }), mau = to0 ? 'được tô màu' : 'để trắng', mauEn = to0 ? 'shaded' : 'white';
    if (k === 2) { dem = d(function (x) { return x[0] === h0 && x[1] === to0; }); vi = 'Trong hình có bao nhiêu ' + L[h0][1] + ' ' + mau + '?'; en = 'How many ' + mauEn + ' ' + L[h0][2] + ' are there in the picture?'; gt = 'Chỉ đếm những ' + L[h0][1] + ' ' + mau + ': có ' + dem + ' hình (trong tổng số ' + soH + ' ' + L[h0][1] + ').'; }
    else if (k === 0) { dem = d(function (x) { return x[0] !== h0 && x[1] !== to0; }); vi = 'Trong hình có bao nhiêu hình KHÔNG phải ' + L[h0][1] + ' và cũng KHÔNG ' + mau + '?'; en = 'How many shapes in the picture are NOT ' + L[h0][2] + ' and NOT ' + mauEn + '?'; gt = 'Bỏ đi mọi ' + L[h0][1] + ' và mọi hình ' + mau + '. Các hình còn lại (' + (to0 ? 'để trắng' : 'được tô màu') + ', không phải ' + L[h0][1] + '): ' + dem + ' hình.'; }
    else { dem = d(function (x) { return x[0] === h0 || x[1] === to0; }); vi = 'Trong hình có bao nhiêu hình là ' + L[h0][1] + ' hoặc ' + mau + ' (chỉ cần đúng một trong hai điều)?'; en = 'How many shapes in the picture are ' + L[h0][2] + ' or ' + mauEn + ' (at least one of the two)?'; gt = 'Có ' + soH + ' ' + L[h0][1] + ' và ' + soTo + ' hình ' + mau + ', trong đó ' + (soH + soTo - dem) + ' hình được đếm hai lần. Vậy có ' + soH + ' + ' + soTo + ' − ' + (soH + soTo - dem) + ' = ' + dem + ' hình.'; }
    void i;
    return cauSo(R, { vi: vi, en: en, hinh: svg(300, 132, than, n + ' hình tròn, hình vuông, hình tam giác; một số được tô màu, một số để trắng'), gt: gt }, dem, [soH, soTo, n - dem]);
  });
  them(4, 'Chọn bộ trang phục', function (R) {
    var a = R.n(2, 4), b = R.n(2, 3), c = 2, t = R.ten(1)[0], than = '', i, x = 8, MAU = ['#ff8787', '#74c0fc', '#ffd43b', '#8ce99a', '#d0bfff', '#ffa94d'];
    function dich(pts, dx) { return pts.split(' ').map(function (q) { var v = q.split(','); return (+v[0] + dx) + ',' + (+v[1] + 8); }).join(' '); }
    for (i = 0; i < a; i++) { than += '<polygon points="' + dich('6,4 12,2 18,2 24,4 29,10 25,14 22,11 22,28 8,28 8,11 5,14 1,10', x) + '" ' + net(MAU[i], 2) + '/>'; x += 34; }
    x += 10;
    for (i = 0; i < b; i++) { than += '<polygon points="' + dich('7,2 23,2 25,28 17,28 15,11 13,28 5,28', x) + '" ' + net(MAU[5 - i], 2) + '/>'; x += 32; }
    x += 10;
    if (R.cao) for (i = 0; i < c; i++) { than += '<path d="M' + (x + 4) + ' 30a11 11 0 0 1 22 0z" ' + net(MAU[i + 2], 2) + '/><path d="M' + (x + 1) + ' 30h28" stroke="' + NET + '" stroke-width="3" stroke-linecap="round"/>'; x += 34; }
    var hinhDo = svg(Math.max(300, x + 4), 46, than, a + ' chiếc áo, ' + b + ' chiếc quần' + (R.cao ? ', ' + c + ' chiếc mũ' : ''));
    if (R.cao) return cauSo(R, {
      vi: t + ' có ' + a + ' chiếc áo, ' + b + ' chiếc quần và ' + c + ' chiếc mũ, tất cả khác màu nhau. Mỗi bộ gồm 1 áo, 1 quần và 1 mũ. Hỏi ' + t + ' có bao nhiêu cách chọn một bộ?',
      en: t + ' has ' + a + ' shirts, ' + b + ' pairs of trousers and ' + c + ' hats, all different. An outfit is 1 shirt, 1 pair of trousers and 1 hat. In how many ways can ' + t + ' choose an outfit?',
      hinh: hinhDo,
      gt: 'Mỗi áo ghép được với ' + b + ' quần: ' + lap(b, a).join(' + ') + ' = ' + (a * b) + ' cách chọn áo và quần. Mỗi cách đó đội được ' + c + ' mũ: ' + (a * b) + ' + ' + (a * b) + ' = ' + (a * b * c) + ' bộ.'
    }, a * b * c, [a + b + c, a * b, a * b + c]);
    return cauSo(R, {
      vi: t + ' có ' + a + ' chiếc áo và ' + b + ' chiếc quần, tất cả khác màu nhau. Mỗi bộ gồm 1 áo và 1 quần. Hỏi ' + t + ' có bao nhiêu cách chọn một bộ?',
      en: t + ' has ' + a + ' shirts and ' + b + ' pairs of trousers, all different. An outfit is 1 shirt and 1 pair of trousers. In how many ways can ' + t + ' choose an outfit?',
      hinh: hinhDo,
      gt: 'Mỗi chiếc áo ghép được với ' + b + ' chiếc quần. Có ' + a + ' áo nên có ' + lap(b, a).join(' + ') + ' = ' + (a * b) + ' bộ.'
    }, a * b, [a + b, a * b + 1]);
  });
  them(4, 'Lập số từ các thẻ', function (R) {
    var n = R.cao ? 4 : 3, the = R.tron(day(0, 9)).slice(0, n).sort(function (x, y) { return x - y; }), ds = [], i, j, k = R.cao ? R.n(0, 1) : 2, moc, dk, vi, en, than = '';
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (i !== j && the[i] !== 0) ds.push(the[i] * 10 + the[j]);
    ds.sort(function (x, y) { return x - y; });
    if (k === 0) { dk = function (v) { return v % 2 === 0; }; vi = ' là số chẵn'; en = ' even'; }
    else if (k === 1) { moc = ds[R.n(2, ds.length - 3)]; dk = function (v) { return v > moc; }; vi = ' lớn hơn ' + moc; en = ' greater than ' + moc; }
    else { dk = function () { return true; }; vi = ''; en = ''; }
    var kq = ds.filter(dk);
    the.forEach(function (v, x) { than += '<rect x="' + (150 - n * 27 + x * 54 + 5) + '" y="8" width="44" height="54" rx="8" ' + net('#fff3bf', 2.5) + '/>' + chu(150 - n * 27 + x * 54 + 27, 45, String(v), 26); });
    return cauSo(R, {
      vi: 'Có ' + n + ' tấm thẻ ghi các chữ số ' + the.join(', ') + '. Lấy hai thẻ đặt cạnh nhau để tạo thành một số có hai chữ số' + (the[0] === 0 ? ' (thẻ 0 không được đứng đầu)' : '') + '. Hỏi lập được tất cả bao nhiêu số' + (k === 2 ? ' khác nhau' : vi) + '?',
      en: 'There are ' + n + ' cards with the digits ' + the.join(', ') + '. Two cards are placed side by side to make a two-digit number' + (the[0] === 0 ? ' (0 cannot be the first digit)' : '') + '. How many different' + en + ' numbers can be made' + (k === 1 ? '' : '') + '?',
      hinh: svg(300, 70, than, 'Các thẻ số ' + the.join(', ')),
      gt: (k === 2 ? 'Liệt kê theo chữ số hàng chục: ' : 'Các số thoả mãn: ') + (kq.length ? kq.join(', ') : 'không có số nào') + '. Có ' + kq.length + ' số.'
    }, kq.length, [n * n, ds.length, n * (n - 1), kq.length + 2]);
  });
  them(4, 'Đếm đường đi', function (R) {
    var kt = R.cao ? R.chon([[2, 2], [2, 3], [3, 2], [3, 3], [2, 4]]) : R.chon([[1, 2], [1, 3], [2, 2], [1, 4], [2, 1], [3, 1], [1, 5], [2, 3], [3, 2]]), h = kt[0], w = kt[1], chan = null, s = 44, D = [], r, c, than = '', lan = 0;
    do {
      if (R.cao) chan = [R.n(0, h), R.n(0, w)];
      D = [];
      for (r = 0; r <= h; r++) { D.push([]); for (c = 0; c <= w; c++) D[r].push(chan && chan[0] === r && chan[1] === c ? 0 : r === 0 && c === 0 ? 1 : (r ? D[r - 1][c] : 0) + (c ? D[r][c - 1] : 0)); }
    } while (R.cao && lan++ < 60 && (D[h][w] < 2 || D[h][w] > 12 || (chan[0] + chan[1] === 0)));
    var W = 300, x0 = W / 2 - w * s / 2, y0 = 22;
    for (r = 0; r <= h; r++) than += '<line x1="' + x0 + '" y1="' + (y0 + r * s) + '" x2="' + (x0 + w * s) + '" y2="' + (y0 + r * s) + '" stroke="' + NET + '" stroke-width="3" stroke-linecap="round"/>';
    for (c = 0; c <= w; c++) than += '<line x1="' + (x0 + c * s) + '" y1="' + y0 + '" x2="' + (x0 + c * s) + '" y2="' + (y0 + h * s) + '" stroke="' + NET + '" stroke-width="3" stroke-linecap="round"/>';
    for (r = 0; r <= h; r++) for (c = 0; c <= w; c++) than += '<circle cx="' + (x0 + c * s) + '" cy="' + (y0 + r * s) + '" r="4.5" fill="#fff" stroke="' + NET + '" stroke-width="2"/>';
    if (chan) than += '<circle cx="' + (x0 + chan[1] * s) + '" cy="' + (y0 + chan[0] * s) + '" r="11" fill="#e03131" stroke="#fff" stroke-width="2"/>' + chu(x0 + chan[1] * s, y0 + chan[0] * s + 5, '✕', 14, ' style="fill:#fff"');
    than += chu(x0 - 14, y0 + 2, 'A', 17) + chu(x0 + w * s + 15, y0 + h * s + 10, 'B', 17);
    return cauSo(R, {
      vi: 'Bạn kiến đi từ A đến B theo các đoạn đường kẻ, mỗi bước chỉ được đi sang phải hoặc đi xuống.' + (chan ? ' Giao lộ có dấu ✕ đang sửa nên không đi qua được.' : '') + ' Hỏi có bao nhiêu đường đi khác nhau?',
      en: 'An ant walks from A to B along the lines, moving only to the right or down at each step.' + (chan ? ' The junction marked ✕ is closed.' : '') + ' How many different routes are there?',
      hinh: svg(W, y0 + h * s + 22, than, 'Lưới đường ' + h + ' hàng ô, ' + w + ' cột ô; A ở góc trên bên trái, B ở góc dưới bên phải' + (chan ? '; một giao lộ bị chặn' : '')),
      gt: 'Ghi vào mỗi giao lộ số đường đi tới đó: bằng số ở giao lộ ngay bên trái cộng số ở giao lộ ngay phía trên (giao lộ bị chặn ghi 0). Các hàng lần lượt là: ' + D.map(function (x) { return x.join(' ' ); }).join(' | ') + '. Tại B được ' + D[h][w] + ' đường đi.'
    }, D[h][w], [h + w, (h + 1) * (w + 1), D[h][w] + 2, h * w]);
  });
  /* Ô thảm: 3 kiểu ô (trơn, chấm, gạch chéo) phân biệt được cả khi in đen trắng. */
  var THAM_MAU = ['#ffe066', '#74c0fc', '#ffa8a8'];
  function oTham(x, y, s, v) {
    var t = '<rect x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '" data-v="' + v + '" ' + net(THAM_MAU[v], 2) + '/>';
    if (v === 1) t += '<circle cx="' + (x + s / 2) + '" cy="' + (y + s / 2) + '" r="' + (s / 6).toFixed(1) + '" fill="' + NET + '"/>';
    if (v === 2) t += '<path d="M' + (x + s * 0.25) + ' ' + (y + s * 0.75) + 'L' + (x + s * 0.75) + ' ' + (y + s * 0.25) + '" stroke="' + NET + '" stroke-width="2.4" stroke-linecap="round"/>';
    return t;
  }
  them(4, 'Mảnh ghép còn thiếu', function (R) {
    var N = R.cao ? 5 : 4, ab = R.chon(R.cao ? [[1, 2], [2, 1], [1, 1]] : [[0, 1], [1, 0], [1, 1]]), k0 = R.n(0, 2), hr = R.n(0, N - 2), hc = R.n(0, N - 2), S = 24, x0 = 150 - N * S / 2, than = '', r, c;
    function v(r_, c_) { return (ab[0] * r_ + ab[1] * c_ + k0) % 3; }
    for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
      if (r >= hr && r < hr + 2 && c >= hc && c < hc + 2) than += '<rect x="' + (x0 + c * S) + '" y="' + (6 + r * S) + '" width="' + S + '" height="' + S + '" data-v="x" fill="#ffffff" stroke="#94a3b8" stroke-width="1.500" stroke-dasharray="4 3"/>';
      else than += oTham(x0 + c * S, 6 + r * S, S, v(r, c));
    }
    than += chu(x0 + (hc + 1) * S, 6 + (hr + 1) * S + 8, '?', 24);
    var M = [[v(hr, hc), v(hr, hc + 1)], [v(hr + 1, hc), v(hr + 1, hc + 1)]], khoa_ = function (m) { return m[0].join('') + m[1].join(''); }, ung = [], thay_ = {}, d;
    thay_[khoa_(M)] = 1;
    [1, 2, 0].forEach(function (k) {
      var A = M.map(function (h) { return h.map(function (z) { return (z + k) % 3; }); });
      [A, [[A[0][1], A[0][0]], [A[1][1], A[1][0]]], [[A[0][0], A[1][0]], [A[0][1], A[1][1]]], [[A[1][0], A[1][1]], [A[0][0], A[0][1]]]].forEach(function (m) { if (!thay_[khoa_(m)]) { thay_[khoa_(m)] = 1; ung.push(m); } });
    });
    d = R.tron([M].concat(R.tron(ung).slice(0, 4)));
    return cauHinh({
      vi: 'Tấm thảm được dệt theo một quy luật, nhưng bị cắt mất một mảnh hình vuông. Mảnh nào ghép vừa vào chỗ có dấu ? (không được xoay mảnh ghép)?',
      en: 'The rug is woven in a regular pattern, but a square piece has been cut out. Which piece fits the place marked "?" (pieces may not be turned)?',
      hinh: svg(300, 12 + N * S, than, 'Tấm thảm ' + N + '×' + N + ' ô gồm ba kiểu ô xếp theo quy luật, thiếu một mảnh 2×2'),
      gt: 'Lần theo từng hàng và từng cột để thấy ba kiểu ô (trơn, có chấm, có gạch chéo) lặp lại theo một thứ tự cố định. Điền tiếp vào bốn ô còn thiếu thì được đúng mảnh ở hình (' + 'ABCDE'[d.indexOf(M)] + ').'
    }, d.map(function (m, n) { return nho(52, 52, oTham(4, 4, 22, m[0][0]) + oTham(26, 4, 22, m[0][1]) + oTham(4, 26, 22, m[1][0]) + oTham(26, 26, 22, m[1][1]), 'Mảnh ghép ' + 'ABCDE'[n]); }), d.indexOf(M));
  });
  function queDiem(k, tamGiac) { // k hình vuông (hoặc tam giác) xếp liền nhau thành một hàng; trả về { than, so que, rộng }
    var S = 34, y1 = 12, y2 = 12 + (tamGiac ? 30 : S), ds = [], i, t = '', x0 = 150 - (tamGiac ? (k + 1) * S / 4 : k * S / 2);
    if (tamGiac) { for (i = 0; i < k; i++) { var xa = x0 + i * S / 2, len = i % 2 === 0; ds.push([xa, len ? y2 : y1, xa + S / 2, len ? y1 : y2]); ds.push([xa, len ? y2 : y1, xa + S, len ? y2 : y1]); } ds.push([x0 + k * S / 2, k % 2 ? y1 : y2, x0 + (k + 1) * S / 2, k % 2 ? y2 : y1]); }
    else { for (i = 0; i < k; i++) { ds.push([x0 + i * S, y1, x0 + i * S, y2]); ds.push([x0 + i * S, y1, x0 + (i + 1) * S, y1]); ds.push([x0 + i * S, y2, x0 + (i + 1) * S, y2]); } ds.push([x0 + k * S, y1, x0 + k * S, y2]); }
    ds.forEach(function (d) {
      var dx = d[2] - d[0], dy = d[3] - d[1], L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, a = [d[0] + ux * 4, d[1] + uy * 4], b = [d[2] - ux * 4, d[3] - uy * 4];
      t += '<line class="que" x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="#e8a33d" stroke-width="4.500" stroke-linecap="round"/><circle cx="' + b[0].toFixed(1) + '" cy="' + b[1].toFixed(1) + '" r="3.400" fill="#c92a2a"/>';
    });
    return { than: t, so: ds.length, cao: y2 + 12 };
  }
  them(4, 'Que diêm xếp hình', function (R) {
    var tg = R.n(0, 1) === 1, k = R.cao ? 3 : R.n(tg ? 3 : 2, tg ? 6 : 5), n = R.n(6, 9), q = queDiem(k, tg), H = tg ? ['hình tam giác', 'triangles'] : ['hình vuông', 'squares'], them_ = tg ? 2 : 3, kq = q.so + (n - k) * them_;
    if (R.cao) return cauSo(R, {
      vi: 'Bạn nhỏ dùng que diêm xếp ' + k + ' ' + H[0] + ' liền nhau thành một hàng như hình. Nếu xếp tiếp theo cách đó cho đủ ' + n + ' ' + H[0] + ' thì cần tất cả bao nhiêu que diêm?',
      en: 'A child makes a row of ' + k + ' joined ' + H[1] + ' from matchsticks as shown. Continuing in the same way, how many matchsticks are needed altogether for a row of ' + n + ' ' + H[1] + '?',
      hinh: svg(300, q.cao, q.than, k + ' ' + H[0] + ' xếp liền nhau thành một hàng bằng que diêm'),
      gt: k + ' ' + H[0] + ' dùng ' + q.so + ' que. Mỗi hình thêm vào chỉ cần ' + them_ + ' que vì dùng chung một cạnh với hình trước. Thêm ' + (n - k) + ' hình: ' + q.so + ' + ' + lap(them_, n - k).join(' + ') + ' = ' + kq + ' que.'
    }, kq, [n * (tg ? 3 : 4), kq - 1, kq + them_, n * them_]);
    return cauSo(R, {
      vi: 'Bạn nhỏ dùng que diêm xếp ' + k + ' ' + H[0] + ' liền nhau thành một hàng như hình. Bạn ấy đã dùng tất cả bao nhiêu que diêm?',
      en: 'A child makes a row of ' + k + ' joined ' + H[1] + ' from matchsticks as shown. How many matchsticks are used altogether?',
      hinh: svg(300, q.cao, q.than, k + ' ' + H[0] + ' xếp liền nhau thành một hàng bằng que diêm'),
      gt: 'Hình đầu tiên dùng ' + (tg ? 3 : 4) + ' que, mỗi hình tiếp theo chỉ thêm ' + them_ + ' que vì dùng chung một cạnh: ' + [tg ? 3 : 4].concat(lap(them_, k - 1)).join(' + ') + ' = ' + q.so + ' que.'
    }, q.so, [k * (tg ? 3 : 4), q.so - 1, k * them_]);
  });

  them(4, 'Chọn kệ theo điều kiện', function (R) {
    var cam = R.tron(day(0, 4)).slice(0, 2), con = day(0, 4).filter(function (v) { return cam.indexOf(v) < 0; }), s2 = R.chon(con), ds = [], thay_ = {}, lan = 0, k, i, x;
    function dem(a, v) { return a.filter(function (z) { return z === v; }).length; }
    function ok(a) { return dem(a, cam[0]) + dem(a, cam[1]) === 0 && (!R.cao || dem(a, s2) === 2); }
    function ke(loai) { // 0: kệ đúng · 1: có đúng một hình bị cấm · 2: có cả hai loại bị cấm · 3: không có hình cấm nhưng sai số lượng (nâng cao)
      var a = [];
      if (loai === 0) { if (R.cao) { a = [s2, s2]; var khac = con.filter(function (v) { return v !== s2; }); a.push(R.chon(khac), R.chon(khac)); } else for (i = 0; i < 4; i++) a.push(R.chon(con)); }
      else if (loai === 1) { a = [R.chon(cam)]; for (i = 0; i < 3; i++) a.push(R.chon(con)); }
      else if (loai === 2) { a = [cam[0], cam[1], R.chon(con), R.chon(con)]; }
      else { x = R.chon([1, 3]); for (i = 0; i < x; i++) a.push(s2); var kh = con.filter(function (v) { return v !== s2; }); while (a.length < 4) a.push(R.chon(kh)); }
      return R.tron(a);
    }
    var dungKe; do { dungKe = ke(0); } while (lan++ < 50 && !ok(dungKe));
    ds.push(dungKe); thay_[dungKe.slice().sort().join()] = 1; lan = 0;
    var kieu = R.cao ? [1, 1, 2, 3] : [1, 1, 1, 2];
    kieu.forEach(function (l) { do { k = ke(l); } while (lan++ < 300 && (ok(k) || thay_[k.slice().sort().join()])); thay_[k.slice().sort().join()] = 1; ds.push(k); });
    var d = R.tron(ds);
    function ve(a, n) {
      var q = '<path d="M3 32H' + (a.length * 26 + 9) + '" stroke="#8d6e63" stroke-width="4" stroke-linecap="round"/>';
      a.forEach(function (v, j) { q += veHinh(CHOI[v].ma, 19 + j * 26, 16, 9); });
      return nho(a.length * 26 + 12, 37, q, 'Kệ ' + 'ABCDE'[n] + ': ' + a.map(function (v) { return CHOI[v].vi; }).join(', '));
    }
    return cauHinh({
      vi: 'Trên kệ đồ chơi của bạn ' + R.ten(1)[0] + ' không có ' + CHOI[cam[0]].vi + ' và cũng không có ' + CHOI[cam[1]].vi + (R.cao ? ', nhưng có đúng hai ' + CHOI[s2].vi : '') + '. Kệ nào là kệ của bạn ấy?',
      en: 'On one child\'s toy shelf there is no ' + CHOI[cam[0]].en + ' and no ' + CHOI[cam[1]].en + (R.cao ? ', but there are exactly two ' + CHOI[s2].en + 's' : '') + '. Which shelf belongs to that child?',
      gt: 'Gạch đi các kệ có ' + CHOI[cam[0]].vi + ' hoặc ' + CHOI[cam[1]].vi + (R.cao ? ', rồi đếm ' + CHOI[s2].vi + ' ở các kệ còn lại: chỉ kệ (' + 'ABCDE'[d.indexOf(dungKe)] + ') có đúng hai.' : '. Chỉ còn lại kệ (' + 'ABCDE'[d.indexOf(dungKe)] + ').')
    }, d.map(ve), d.indexOf(dungKe), true);
  });

  them(4, 'Chắc chắn lấy được', function (R) {
    var M = R.tron([['đỏ', 'red', '#ff6b6b'], ['xanh', 'blue', '#4dabf7'], ['vàng', 'yellow', '#ffd43b'], ['tím', 'purple', '#b197fc']]).slice(0, R.cao ? 3 : R.n(2, 3)), so = M.map(function () { return R.n(2, 6); }), n = tong(so), than = '', i, j, x = 0, kq, vi, en, gt, k = R.cao ? R.n(0, 1) : 2;
    for (i = 0; i < M.length; i++) for (j = 0; j < so[i]; j++) { than += '<circle data-mau="' + i + '" cx="' + (150 - n * 8.5 + 8.5 + x * 17) + '" cy="20" r="7.500" ' + net(M[i][2], 1.8) + '/>'; x++; }
    var mo = so.map(function (v, a) { return v + ' viên bi ' + M[a][0]; }), moEn = so.map(function (v, a) { return v + ' ' + M[a][1]; });
    if (k === 2) { kq = M.length + 1; vi = 'chắc chắn có 2 viên bi cùng màu'; en = 'to be sure of getting 2 marbles of the same colour'; gt = 'Xui nhất là ' + M.length + ' viên đầu tiên mỗi viên một màu. Viên thứ ' + kq + ' phải trùng màu với một viên đã lấy. Cần lấy ít nhất ' + kq + ' viên.'; }
    else if (k === 0) { kq = n - so[0] + 1; vi = 'chắc chắn có 1 viên bi ' + M[0][0]; en = 'to be sure of getting 1 ' + M[0][1] + ' marble'; gt = 'Xui nhất là lấy hết các viên không phải màu ' + M[0][0] + ' trước: ' + so.slice(1).join(' + ') + ' = ' + (n - so[0]) + ' viên. Viên tiếp theo chắc chắn màu ' + M[0][0] + '. Cần lấy ít nhất ' + kq + ' viên.'; }
    else { kq = n - Math.min.apply(null, so) + 1; vi = 'chắc chắn có đủ cả ' + M.length + ' màu'; en = 'to be sure of getting all ' + M.length + ' colours'; gt = 'Xui nhất là lấy hết các viên của những màu có nhiều bi, chưa chạm tới màu ít bi nhất (' + Math.min.apply(null, so) + ' viên): ' + n + ' − ' + Math.min.apply(null, so) + ' = ' + (kq - 1) + ' viên. Viên tiếp theo chắc chắn là màu còn thiếu. Cần lấy ít nhất ' + kq + ' viên.'; if (so.filter(function (v) { return v === Math.min.apply(null, so); }).length > 1) gt = 'Xui nhất là lấy hết các viên của những màu khác trước, để lại trọn một màu ít bi nhất (' + Math.min.apply(null, so) + ' viên): ' + n + ' − ' + Math.min.apply(null, so) + ' = ' + (kq - 1) + ' viên. Viên tiếp theo chắc chắn là màu còn thiếu. Cần lấy ít nhất ' + kq + ' viên.'; }
    return cauSo(R, {
      vi: 'Trong túi kín có ' + vaVi(mo) + '. Không nhìn vào túi, bạn nhỏ phải lấy ra ít nhất bao nhiêu viên bi để ' + vi + '?',
      en: 'A closed bag contains ' + vaEn(moEn) + ' marbles. Without looking, what is the smallest number of marbles a child must take out ' + en + '?',
      hinh: svg(300, 40, than, 'Các viên bi trong túi: ' + mo.join(', ')),
      gt: gt
    }, kq, [M.length, n, kq - 1, so[0], 2]);
  });

  /* ---------- Chia lại thành 8 chủ đề (18/12/2026) ----------
     Các dạng ở trên được khai theo 5 nhóm cũ; ở đây gom lại theo 8 chủ đề. d.ma giữ mã cũ (nhóm cũ + số thứ tự) làm khoá lưu tiến độ. */
  var CD_CU = ['sp', 'ql', 'hh', 'dl', 'dm'], THEO_TEN = {};
  DANG.forEach(function (ds, i) { ds.forEach(function (d, j) { d.ma = CD_CU[i] + j; d.goc = i + '-' + j; THEO_TEN[d.ten] = d; }); });
  var CHIA = [
    [{ ma: 'pt', vi: 'Số và phép tính', en: 'Numbers & Operations', mau: '#1668e3', mau2: '#60a5fa' },
      ['So sánh kết quả phép tính', 'Tìm số bị che', 'Tháp số', 'Bia phi tiêu', 'Quân đô-mi-nô', 'Quả thay cho số', 'Mê cung phép tính']],
    [{ ma: 'lv', vi: 'Toán có lời văn', en: 'Word Problems', mau: '#0b7285', mau2: '#3bc9db' },
      ['Hai loại con vật', 'Bài toán về tuổi', 'Mua hàng và tiền thối', 'Cân đồng hồ', 'Cân thăng bằng']],
    [{ ma: 'ql', vi: 'Quy luật', en: 'Patterns', mau: '#7c3aed', mau2: '#a78bfa' },
      ['Chuỗi quả lặp lại', 'Đoàn tàu số', 'Cỗ máy số', 'Bảng không lặp con vật', 'Mảnh ghép còn thiếu']],
    [{ ma: 'lg', vi: 'Suy luận lô-gic', en: 'Logical Reasoning', mau: '#c2255c', mau2: '#f06595' },
      ['Ai cao hơn ai', 'Vị trí trong hàng', 'Bảng mã', 'Đổi chỗ đồ chơi', 'Chọn kệ theo điều kiện', 'Chiếc tất lẻ đôi']],
    [{ ma: 'hp', vi: 'Hình phẳng', en: 'Plane Shapes', mau: '#e67700', mau2: '#ffc078' },
      ['Đếm hình vuông', 'Đường viền của hình', 'So sánh diện tích', 'Que diêm xếp hình', 'Số trong các hình']],
    [{ ma: 'bd', vi: 'Biến đổi hình', en: 'Moving Shapes', mau: '#d9480f', mau2: '#ff8787' },
      ['Xoay và lật hình', 'Tô màu cho đối xứng', 'Gấp giấy đục lỗ', 'Ghép hai mảnh', 'Chồng hai tấm kính', 'Thẻ xếp chồng']],
    [{ ma: 'kg', vi: 'Khối không gian', en: 'Solids & Space', mau: '#5f3dc4', mau2: '#9775fa' },
      ['Đếm khối lập phương', 'Nhìn từ trên xuống', 'Sơn mặt khối']],
    [{ ma: 'td', vi: 'Thời gian và đếm', en: 'Time & Counting', mau: '#2b8a3e', mau2: '#69db7c' },
      ['Xem đồng hồ', 'Xem lịch', 'Hành trình theo giờ', 'Đo độ dài', 'Đếm đường đi', 'Con đường ngắn nhất', 'Lập số từ các thẻ', 'Chọn bộ trang phục', 'Đếm theo điều kiện', 'Chắc chắn lấy được']]
  ];
  CD = CHIA.map(function (x) { var c = x[0]; c.mo = x[1].join(', '); return c; });
  DANG = CHIA.map(function (x) { return x[1].map(function (t) { if (!THEO_TEN[t]) throw new Error('Thiếu dạng ' + t); var d = THEO_TEN[t]; delete THEO_TEN[t]; return d; }); });
  if (Object.keys(THEO_TEN).length) throw new Error('Dạng chưa được xếp chủ đề: ' + Object.keys(THEO_TEN).join(', '));

  /* ---------- Phiếu đề in A4 (dùng chung cho trang Tạo đề & in và cho bộ PDF đề mẫu) ---------- */
  function soVi(x) { return String(x).replace('.', ','); }
  function optDaiIn(q) { return q.opts.some(function (t) { return t.length > 9; }); }
  /* Lề giấy của tệp đề tải về, khung in riêng (27/12/2026): cùng nội dung với @page trong timo.css, ikmc.css, để bản in không có dòng ngày giờ, tên trang của trình duyệt */
  var CHAN_IN = '@page{size:A4;margin:14mm;@top-left{content:""}@top-center{content:""}@top-right{content:""}@bottom-left{content:"gochoctap.vn · Luyện thi IKMC";font:600 8pt "Be Vietnam Pro",Arial,sans-serif;color:#64748b;vertical-align:top;padding-top:1.4mm;border-top:.2mm solid #cbd5e1}' +
    '@bottom-right{content:"Trang " counter(page) "/" counter(pages);font:600 8pt "Be Vietnam Pro",Arial,sans-serif;color:#64748b;vertical-align:top;padding-top:1.4mm;border-top:.2mm solid #cbd5e1}}';
  var GIAY_CSS = '.tm-giay{background:#fff;color:#000;font-family:"Be Vietnam Pro",Arial,sans-serif;font-size:12pt;line-height:1.4;max-width:190mm;margin:0 auto;padding:10mm;box-sizing:border-box}' +
    '.tm-giay *{box-sizing:border-box}.tm-giay h1{font:800 14.5pt/1.3 "Be Vietnam Pro",Arial,sans-serif;text-align:center;margin:0 0 2pt;color:#000}.tm-giay h2{font:800 13pt/1.3 "Be Vietnam Pro",Arial,sans-serif;text-align:center;margin:0 0 6pt;color:#000}' +
    '.tm-g-phu{text-align:center;font-size:10.5pt;margin:0 0 8pt}.tm-g-tt{display:flex;justify-content:space-between;gap:6pt 14pt;flex-wrap:wrap;font-size:10.5pt;border-bottom:1.5pt solid #000;padding-bottom:6pt;margin-bottom:6pt}' +
    '.tm-g-luat{font-size:10pt;margin:0 0 6pt;color:#222}' +
    '.tm-g-cd{font-size:10.5pt;font-weight:700;margin:10pt 0 7pt;padding:4pt 7pt;background:#eee;border-left:4pt solid #000;break-inside:avoid;page-break-inside:avoid;break-after:avoid;page-break-after:avoid}.tm-g-cd p{margin:0}' +
    '.tm-g-cau{break-inside:avoid;page-break-inside:avoid;margin:0 0 10pt}.tm-g-cau p{margin:0}.tm-g-en{font-style:italic;color:#333;font-size:10.5pt}' +
    '.tm-g-cau svg{display:block;margin:5pt 0;max-width:112mm;height:auto}.tm-g-opts svg.tm-oh{display:inline-block;vertical-align:middle;margin:0 0 0 2pt;max-width:24mm}.tm-g-opts.hinh span{display:flex;align-items:center}.tm-g-opts.hinh.rong{grid-template-columns:repeat(3,1fr);gap:5pt 6pt}.tm-g-opts.hinh.rong svg.tm-oh{max-width:46mm}.tm-g-vi{font-style:italic}.tm-g-opts{display:grid;grid-template-columns:repeat(5,1fr);gap:2pt 6pt;margin-top:3pt}.tm-g-opts.dai{grid-template-columns:repeat(3,1fr)}' +
    '.tm-g-cuoi{break-inside:avoid;page-break-inside:avoid}.tm-g-pt{break-before:page;page-break-before:always;break-inside:avoid;page-break-inside:avoid;border:2pt solid #000;padding:9pt 11pt;margin-top:12pt}.tm-g-pt.dau{break-before:auto;page-break-before:auto;margin-top:0}.tm-g-pt h2{font-size:14pt;margin:0 0 1pt}.tm-g-pt .tm-g-phu{margin-bottom:7pt}.tm-g-pt-tt{display:grid;grid-template-columns:1.5fr 1fr;gap:6pt 14pt;font-size:10.5pt;margin-bottom:7pt}.tm-g-pt-tt span{border-bottom:1pt dotted #000;padding-bottom:9pt}.tm-g-pt-hd{display:flex;gap:10pt;align-items:center;font-size:9.5pt;border-top:1.5pt solid #000;border-bottom:1.5pt solid #000;padding:5pt 0;margin-bottom:8pt}.tm-g-pt-hd ul{margin:0;padding-left:14pt;flex:1}.tm-g-pt-hd b{white-space:nowrap}.tm-g-o.kin{background:#000;color:#000}.tm-g-pt-luoi{display:grid;grid-template-columns:repeat(3,1fr);gap:0 10pt}.tm-g-pt-cot{border:1pt solid #000}.tm-g-pt-cot h3{font:800 10pt/1.3 "Be Vietnam Pro",Arial,sans-serif;margin:0;padding:3pt 5pt;background:#e6e6e6;border-bottom:1pt solid #000;text-align:center}.tm-g-pt-cot>div{display:flex;align-items:center;justify-content:center;gap:6pt;font-size:11pt;padding:4.5pt 0}.tm-g-pt-cot>div:nth-child(odd){background:#f3f3f3}.tm-g-pt-cot>div>b{width:18pt;text-align:right}.tm-g-pt .tm-g-o{width:17pt;height:17pt;font-size:9pt}.tm-g-pt-cham{margin-top:9pt}.tm-g-pt-cham h3{font:800 10.5pt/1.3 "Be Vietnam Pro",Arial,sans-serif;margin:0 0 3pt}.tm-g-pt-cham table{border-collapse:collapse;width:100%;font-size:10pt}.tm-g-pt-cham td,.tm-g-pt-cham th{border:1pt solid #000;padding:4pt 5pt;text-align:center;height:19pt}.tm-g-phieu{margin-top:12pt;border:1.5pt solid #000;padding:6pt 8pt}.tm-g-phieu h2{font-size:11.5pt;margin-bottom:4pt}.tm-g-phieu-luoi{display:grid;grid-template-columns:repeat(3,1fr);gap:0 14pt}' +
    '.tm-g-phieu-luoi>div{display:flex;align-items:center;gap:5pt;font-size:10.5pt;padding:2.5pt 0}.tm-g-phieu-luoi>div>b{width:16pt;text-align:right}.tm-g-o{display:inline-flex;width:15pt;height:15pt;border:1pt solid #000;border-radius:50%;align-items:center;justify-content:center;font-size:8.5pt}' +
    '.tm-g-key{margin-top:4pt}.tm-g-key.trang-moi{break-before:page;page-break-before:always;margin-top:14pt}.tm-g-key table{border-collapse:collapse;width:100%;font-size:11pt;margin:6pt 0 10pt}.tm-g-key td,.tm-g-key th{border:1pt solid #000;padding:3pt;text-align:center}' +
    '.tm-g-key ol{padding-left:20pt;font-size:10.5pt;margin:0}.tm-g-key li{margin-bottom:4pt;break-inside:avoid}.tm-g-chan{margin-top:10pt;font-size:9pt;color:#444;text-align:center}';
  /* ---------- Bộ đề theo cấu hình lớp: C = { CD, DANG, SO_CAU, PHUT, DIEM_GOC, DIEM_MAX, SO (số câu mỗi chủ đề trong đề), DE_MAU, LOP } ---------- */
  function lamAPI(C) {
    var CD = C.CD, DANG = C.DANG, SO_CAU = C.SO_CAU, PHUT = C.PHUT, DIEM_GOC = C.DIEM_GOC, DIEM_MAX = C.DIEM_MAX, M = SO_CAU / 3, L = C.LOP;
    /* ---------- Sinh câu, sinh bài, sinh đề ---------- */
    function sinh(R, cd, dang, cao) {
      R.cao = !!cao;
      var q = DANG[cd][dang].f(R);
      q.cd = cd; q.dang = dang; q.cao = !!cao; q.goc = DANG[cd][dang].goc;
      return q;
    }
    function khoa(q) { return q.vi + '|' + (q.hinh || '') + '|' + (q.oh ? q.oh.join('') : q.opts.join('|')); }
    /* Đề thi thử SO_CAU câu (lớp 1–2: 18 câu, mỗi chủ đề 2 hoặc 3 câu; lớp 3–4: 24 câu, mỗi chủ đề 3 câu), xếp xoay vòng 8 chủ đề.
       Phần A (câu 1–6, 3 điểm): Cơ bản · Phần B (câu 7–12, 4 điểm): 3 Cơ bản + 3 Nâng cao · Phần C (câu 13–18, 5 điểm): Nâng cao. */
    /* Lớp có ma trận MA_TRAN[phần][chủ đề] (lớp 3–4): đúng số câu từng chủ đề ở từng phần như đề thật, các câu cùng chủ đề khác dạng. */
    function taoDeMT(ma) {
      var R = mkR(ma), de = [], dem = CD.map(function () { return 0; });
      var chon = CD.map(function (c, i) {
        var can = C.MA_TRAN[0][i] + C.MA_TRAN[1][i] + C.MA_TRAN[2][i], a = [];
        while (a.length < can) a = a.concat(R.tron(day(0, DANG[i].length - 1)));
        return a.slice(0, can);
      });
      for (var p = 0; p < 3; p++) {
        var o = [];
        CD.forEach(function (c, i) { for (var k = 0; k < C.MA_TRAN[p][i]; k++) o.push(i); });
        R.tron(o).forEach(function (i, k) { var q = sinh(R, i, chon[i][dem[i]++], p === 2 || (p === 1 && k % 2 === 1)); q.phan = p; q.diem = PHAN[p].diem; de.push(q); });
      }
      return de;
    }
    function taoDe(ma) {
      if (C.MA_TRAN) return taoDeMT(ma);
      var R = mkR(ma), de = [], so = R.tron(C.SO), chon, ds = [], k;
      chon = CD.map(function (c, i) { return R.tron(day(0, DANG[i].length - 1)).slice(0, so[i]).map(function (d) { return [i, d]; }); });
      for (k = 0; k < 3; k++) R.tron(day(0, CD.length - 1)).forEach(function (i) { if (chon[i][k]) ds.push(chon[i][k]); });
      ds.forEach(function (x, i) {
        var p = Math.floor(i / M), q = sinh(R, x[0], x[1], p === 2 || (p === 1 && i % M >= M / 2));
        q.phan = p; q.diem = PHAN[p].diem; de.push(q);
      });
      return de;
    }
    /* Chấm theo cách tính của kì thi: có sẵn 18 điểm, đúng cộng 3/4/5, sai trừ 1/4 số điểm của câu, bỏ trống không cộng không trừ. */
    function cham(de, tl) {
      var r = { diem: DIEM_GOC, dung: 0, sai: 0, bo: 0, phan: [[0, 0, 0], [0, 0, 0], [0, 0, 0]], cd: CD.map(function () { return [0, 0]; }) };
      de.forEach(function (q, i) {
        var p = q.phan || 0, a = tl[i];
        r.cd[q.cd][1]++;
        if (a === q.dung) { r.dung++; r.diem += PHAN[p].diem; r.phan[p][0]++; r.cd[q.cd][0]++; }
        else if (a == null || a < 0) { r.bo++; r.phan[p][2]++; }
        else { r.sai++; r.diem -= PHAN[p].tru; r.phan[p][1]++; }
      });
      return r;
    }
    function chamPhieu(tl, da) {
      var n = tl.length, moi = n / 3, r = { diem: n, toiDa: n * 5, dung: 0, sai: 0, bo: 0, chuaCo: 0, phan: [[0, 0, 0], [0, 0, 0], [0, 0, 0]] };
      tl.forEach(function (a, i) {
        var p = Math.min(2, Math.floor(i / moi));
        if (a == null || a < 0) { r.bo++; r.phan[p][2]++; }
        else if (da[i] == null || da[i] < 0) r.chuaCo++;
        else if (a === da[i]) { r.dung++; r.diem += PHAN[p].diem; r.phan[p][0]++; }
        else { r.sai++; r.diem -= PHAN[p].tru; r.phan[p][1]++; }
      });
      return r;
    }
    function saoTheoDiem(d) { return d >= DIEM_MAX * 0.9 ? 3 : d >= DIEM_MAX * 0.7 ? 2 : d >= DIEM_MAX * 0.5 ? 1 : 0; }
    /* Bài luyện một dạng: n câu, cố gắng không trùng nhau. */
    function taoBai(cd, dang, cao, seed, n) {
      var R = mkR(seed), ds = [], thay = {}, lan = 0, q;
      n = n || CAU_BAI;
      while (ds.length < n && lan++ < n * 40) { q = sinh(R, cd, dang, cao); if (!thay[khoa(q)] || lan > n * 30) { thay[khoa(q)] = 1; ds.push(q); } }
      return ds;
    }
    /* Kiểm tra chủ đề: 5 câu Cơ bản rồi 5 câu Nâng cao; chủ đề ít hơn 5 dạng thì có dạng lặp lại với câu khác. */
    function taoKiemTra(cd, seed) {
      var R = mkR(seed), ds = [];
      function namDang() { var a = []; while (a.length < 5) a = a.concat(R.tron(day(0, DANG[cd].length - 1))); return a.slice(0, 5); }
      namDang().forEach(function (d) { ds.push(sinh(R, cd, d, false)); });
      namDang().forEach(function (d) { ds.push(sinh(R, cd, d, true)); });
      return ds;
    }
    /* Luyện tuỳ chọn: so[i] = số câu của chủ đề i; muc = 'cb' (Cơ bản), 'nc' (Nâng cao) hoặc 'tron' (xen kẽ). Dạng bài và thứ tự câu đều ngẫu nhiên theo seed. */
    function taoTuyChon(so, muc, seed) {
      var R = mkR(seed), ds = [], thay = {};
      CD.forEach(function (c, i) {
        var n = Math.max(0, Math.min(30, so[i] | 0)), dang = [], k, q, lan;
        while (dang.length < n) dang = dang.concat(R.tron(day(0, DANG[i].length - 1)));
        for (k = 0; k < n; k++) { lan = 0; do { q = sinh(R, i, dang[k], muc === 'nc' || (muc === 'tron' && k % 2 === 1)); } while (thay[khoa(q)] && lan++ < 20); thay[khoa(q)] = 1; ds.push(q); }
      });
      return R.tron(ds);
    }
    function saoTheoDung(dung, tongCau) { var t = dung / tongCau; return t >= 0.9 ? 3 : t >= 0.7 ? 2 : t >= 0.5 ? 1 : 0; }

    /* Phiếu trả lời kiểu phiếu thi trắc nghiệm, kèm bảng chấm điểm cho người chấm. n = số câu (chia 3 phần bằng nhau), ma = mã đề (có thể bỏ trống). */
    function phieuHTML(n, ma, dau) {
      n = n || SO_CAU;
      var moi = n / 3, h = '<div class="tm-g-pt' + (dau ? ' dau' : '') + '"><h2>PHIẾU TRẢ LỜI TRẮC NGHIỆM</h2><p class="tm-g-phu">Luyện thi Toán Kangaroo (IKMC) · ' + n + ' câu · gochoctap.vn' + L.duong + '</p>' +
        '<div class="tm-g-pt-tt"><span>Họ và tên:</span><span>Lớp:</span><span>Trường:</span><span>Mã đề / Năm đề: ' + (ma ? '<b>' + esc(ma) + '</b>' : '') + '</span><span>Ngày làm bài:</span><span>Thời gian làm bài: ......... phút</span></div>' +
        '<div class="tm-g-pt-hd"><b>Tô đúng: <span class="tm-g-o kin">A</span></b><ul><li>Dùng bút chì, tô kín một ô tròn cho mỗi câu.</li><li>Muốn đổi đáp án thì tẩy thật sạch ô đã tô. Câu không chắc có thể để trống.</li></ul><b>Tô sai: <span class="tm-g-o">✓</span> <span class="tm-g-o">✗</span> <span class="tm-g-o">•</span></b></div><div class="tm-g-pt-luoi">';
      [0, 1, 2].forEach(function (p) {
        h += '<div class="tm-g-pt-cot"><h3>Phần ' + PHAN[p].ten + ' · ' + PHAN[p].diem + ' điểm mỗi câu</h3>';
        for (var i = 1; i <= moi; i++) h += '<div><b>' + (p * moi + i) + '</b>' + 'ABCDE'.split('').map(function (c) { return '<span class="tm-g-o">' + c + '</span>'; }).join('') + '</div>';
        h += '</div>';
      });
      h += '</div><div class="tm-g-pt-cham"><h3>BẢNG CHẤM ĐIỂM (dành cho người chấm)</h3><table><tr><th></th><th>Số câu đúng</th><th>Điểm cộng</th><th>Số câu sai</th><th>Điểm trừ</th><th>Bỏ trống</th></tr>';
      [0, 1, 2].forEach(function (p) { h += '<tr><th>Phần ' + PHAN[p].ten + '</th><td></td><td>× ' + PHAN[p].diem + ' =</td><td></td><td>× ' + soVi(PHAN[p].tru) + ' =</td><td></td></tr>'; });
      return h + '<tr><th colspan="2">Điểm có sẵn: ' + n + '</th><th colspan="4" style="text-align:left">TỔNG ĐIỂM = ' + n + ' + điểm cộng − điểm trừ = ................ / ' + (n * 5) + '</th></tr></table></div></div>';
    }
    /* o = { songNgu, de (mặc định true), phieu, dapAn, loiGiai, ten (tên hiển thị, ví dụ "Đề mẫu số 3") } */
    function giayHTML(ma, o) {
      o = o || {};
      var de = taoDe(ma), coDe = o.de !== false, ten = o.ten ? o.ten + ' · ' : '', h = '<div class="tm-giay">', r;
      var chan = '<p class="tm-g-chan">Đề do Góc Học Tập (gochoctap.vn) tự soạn bằng máy theo khung ' + SO_CAU + ' câu, 3 phần của ' + L.capNho + '; không phải đề chính thức của ban tổ chức IKMC.</p>', gan = false;
      if (coDe) {
        h += '<h1>ĐỀ LUYỆN THEO CẤU TRÚC KỲ THI TOÁN QUỐC TẾ KANGAROO (IKMC)</h1><h2>' + L.capTieuDe + '</h2><p class="tm-g-phu">' + esc(ten) + 'Mã đề ' + ma + ' · gochoctap.vn' + L.duong + '</p>' +
          '<div class="tm-g-tt"><span>Họ và tên: ..........................................................</span><span>Lớp: ...............</span><span>Thời gian: ' + PHUT + ' phút</span><span>Số câu: ' + SO_CAU + '</span></div>' +
          '<p class="tm-g-luat">Mỗi câu chỉ có một đáp án đúng trong năm đáp án (A), (B), (C), (D), (E). Em có sẵn ' + DIEM_GOC + ' điểm; điểm tối đa là ' + DIEM_MAX + '.</p>';
        de.forEach(function (q, i) {
          var P = PHAN[q.phan];
          if (i % M === 0) h += '<div class="tm-g-cd">' + (o.songNgu ? '<p>Part ' + P.ten + ' (questions ' + (i + 1) + '–' + (i + M) + '): ' + P.diem + ' points for each correct answer, ' + P.tru + ' point' + (P.tru > 1 ? 's' : '') + ' off for each wrong answer, nothing added or taken away for a blank answer.</p>' : '') +
            '<p>Phần ' + P.ten + ' (câu ' + (i + 1) + '–' + (i + M) + '): mỗi câu đúng được ' + P.diem + ' điểm, mỗi câu sai bị trừ ' + soVi(P.tru) + ' điểm, câu bỏ trống không được điểm và không bị trừ điểm.</p></div>';
          h += '<div class="tm-g-cau">' + (o.songNgu ? '<p><b>Câu ' + (i + 1) + '.</b> ' + esc(q.en) + '</p><p class="tm-g-vi">' + esc(q.vi) + '</p>' : '<p><b>Câu ' + (i + 1) + '.</b> ' + esc(q.vi) + '</p>') + (q.hinh || '') +
            '<div class="tm-g-opts' + (q.oh ? ' hinh' + (q.ohRong ? ' rong' : '') : optDaiIn(q) ? ' dai' : '') + '">' + q.opts.map(function (t, k) { return '<span><b>(' + 'ABCDE'[k] + ')</b> ' + (q.oh ? q.oh[k] : esc(t)) + '</span>'; }).join('') + '</div></div>';
        });
        if (o.phieu) {
          h += phieuHTML(SO_CAU, String(ma));
        }
      }
      if (o.dapAn || o.loiGiai) {
        h += '<div class="tm-g-key' + (coDe ? ' trang-moi' : '') + '"><h2>ĐÁP ÁN' + (o.loiGiai ? ' VÀ LỜI GIẢI' : '') + ' – ' + esc(ten.toUpperCase()) + 'MÃ ĐỀ ' + ma + '</h2>';
        if (o.dapAn) {
          h += '<table>';
          for (r = 0; r < 3; r++) {
            h += '<tr><th>Phần ' + PHAN[r].ten + ' · câu</th>' + de.slice(r * M, r * M + M).map(function (q, k) { return '<td>' + (r * M + k + 1) + '</td>'; }).join('') + '</tr><tr><th>Đáp án</th>' +
              de.slice(r * M, r * M + M).map(function (q) { return '<td><b>' + 'ABCDE'[q.dung] + '</b></td>'; }).join('') + '</tr>';
          }
          h += '</table><p class="tm-g-luat"><b>Cách tính điểm:</b> ' + DIEM_GOC + ' điểm có sẵn; mỗi câu đúng ở phần A, B, C được cộng 3, 4, 5 điểm; mỗi câu sai bị trừ 0,75 – 1 – 1,25 điểm; câu bỏ trống không cộng, không trừ. Đúng cả ' + SO_CAU + ' câu được ' + DIEM_MAX + ' điểm.</p>';
        }
        if (o.loiGiai) h += '<ol>' + de.map(function (q) { return '<li><b>' + 'ABCDE'[q.dung] + (q.oh ? '' : ' (' + esc(q.opts[q.dung]) + ')') + '.</b> ' + esc(q.gt) + '</li>'; }).join('') + '</ol>';
        h += '</div>';
      }
      return h + (gan ? '' : chan) + '</div>';
    }
    /* ma có thể là một mã đề hoặc một mảng mã đề (in cả bộ, mỗi đề bắt đầu ở trang mới). */
    function trangIn(ma, o, tieuDe) {
      var than = [].concat(ma).map(function (m, i) { return '<div' + (i ? ' style="break-before:page;page-break-before:always"' : '') + '>' + giayHTML(m, o) + '</div>'; }).join('');
      return '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + esc(tieuDe) +
        '</title><style>body{margin:0;background:#fff}' + CHAN_IN + '@media print{.tm-giay{padding:0!important;max-width:none!important}}' + GIAY_CSS + '</style></head><body>' + than + '</body></html>';
    }
    return {
      BAN: BAN, LOP: L, CD: CD, DANG: DANG, PHAN: PHAN, SO_CAU: SO_CAU, PHUT: PHUT, CAU_BAI: CAU_BAI, PHUT_KT: PHUT_KT, DIEM_GOC: DIEM_GOC, DIEM_MAX: DIEM_MAX,
      SO_DANG: SO_DANG, DE_MAU: C.DE_MAU, GIAY_CSS: GIAY_CSS, CHAN_IN: CHAN_IN, giayHTML: giayHTML, phieuHTML: phieuHTML, trangIn: trangIn, soVi: soVi, taoDe: taoDe, taoBai: taoBai, taoKiemTra: taoKiemTra, taoTuyChon: taoTuyChon, cham: cham, chamPhieu: chamPhieu, saoTheoDung: saoTheoDung, saoTheoDiem: saoTheoDiem, esc: esc, sinh: sinh, khoa: khoa
    };
  }

  /* Mười đề mẫu cố định (có sẵn tệp PDF trên trang): mã đề không đổi để bản in và bản làm trực tuyến luôn khớp nhau. */
  var DE_MAU = [260101, 260102, 260103, 260104, 260105, 260106, 260107, 260108, 260109, 260110];
  var LOP12 = { ma: '1-2', ten: '1–2', mon: 'ikmc-1', kho: 'ikmc1', tep: 'ikmc', duong: '/ikmc-1-2', cap: 'Cấp độ 1 (Pre-Ecolier)', capNho: 'cấp độ 1', capTieuDe: 'Cấp độ 1 – Lớp 1 và Lớp 2' };
  var API = lamAPI({ CD: CD, DANG: DANG, SO_CAU: SO_CAU, PHUT: PHUT, DIEM_GOC: DIEM_GOC, DIEM_MAX: DIEM_MAX, SO: [3, 3, 2, 2, 2, 2, 2, 2], DE_MAU: DE_MAU, LOP: LOP12 });
  /* Cho ikmc34-engine.js dựng bộ lớp 3–4 trên cùng nền: tiện ích sinh câu, vẽ hình và hàm lamAPI. */
  API.lamAPI = lamAPI;
  API._noi = { mkR: mkR, esc: esc, hoa: hoa, lap: lap, day: day, tong: tong, vaVi: vaVi, vaEn: vaEn, cauSo: cauSo, cauChu: cauChu, nho: nho, cauHinh: cauHinh, svg: svg, net: net, chu: chu, veLuoi: veLuoi, veHinh: veHinh, veVat: veVat, TEN: TEN, THU: THU, HINH: HINH, NET: NET, TRAI: TRAI, THU_: THU_, CHOI: CHOI };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (root) { root.IKMC = API; root.IKMC12 = API; }
})(typeof window !== 'undefined' ? window : null);
