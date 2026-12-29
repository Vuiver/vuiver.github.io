/* =====================================================================
   TIỆN ÍCH – LÕI CHỌN CỠ BÀN GHẾ (28/12/2026), cc61. Không đụng trang, chạy được trong Node.
   Nguồn số đo: Thông tư liên tịch 26/2011/TTLT-BGDĐT-BKHCN-BYT, Điều 3 (cỡ số theo chiều cao, kích thước, sai số ±0,5 cm).
   Mọi số đo tính bằng milimét nguyên (0,1 cm) để không sai số thập phân.
   window.TIBN = {
     CO                         6 cỡ: { so, tu, den, ghe, gs (sâu ghế), gr (rộng ghế), ban, bs (sâu bàn) } tính bằng cm
     doc(s) → mm | null | NaN   '125' '125,5' '1m25' '1m2' (120) '1,25 m' '1250 mm'
     viet(mm) → '125,5'
     co(mm) → 0..5 | -1 (dưới 100 cm) | 6 (trên 175 cm); số lẻ tính theo số cm đã đủ (109,6 cm vẫn là 109)
     gan(mm) → 0..5             cỡ dùng để xếp khi ở ngoài bảng: cỡ đầu hoặc cỡ cuối
     con(mm) → mm còn lại trước khi sang cỡ kế tiếp, null ở cỡ VI
     ke(mm, ghe, ban) → { i, dung, dem, ke, buc }  cách kê bàn ghế đang có cho đúng số đo của em
     gion(ghe, ban) → 0..5      bộ bàn ghế đang có gần cỡ nào nhất
     moi / nhan / themDs / dat / tong / chia / raBang / tuBang / tongCacLop   sổ chiều cao của lớp }
   Kiểm bằng kiem/kiem_ban_ghe.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {};
  C.CO = [
    { so: 'I', tu: 100, den: 109, ghe: 26, gs: 26, gr: 23, ban: 45, bs: 45 }, { so: 'II', tu: 110, den: 119, ghe: 28, gs: 27, gr: 25, ban: 48, bs: 45 },
    { so: 'III', tu: 120, den: 129, ghe: 30, gs: 29, gr: 27, ban: 51, bs: 45 }, { so: 'IV', tu: 130, den: 144, ghe: 34, gs: 33, gr: 31, ban: 57, bs: 50 },
    { so: 'V', tu: 145, den: 159, ghe: 37, gs: 36, gr: 34, ban: 63, bs: 50 }, { so: 'VI', tu: 160, den: 175, ghe: 41, gs: 40, gr: 36, ban: 69, bs: 50 }
  ];
  C.SAI = 5; C.TOI_DA = { hs: 120, lop: 60, bo: 999 };
  C.ma = function (i) { var c = C.CO[i]; return c.so + '/' + c.tu + ' - ' + c.den; };

  /* ---------- số đo ---------- */
  C.THAP = 500; C.CAO = 2300;
  C.doc = function (s) {
    s = B.khongDau(s).replace(/ /g, '').replace(/\.(?=$|c|m)/g, ''); if (!s) return null;
    var m, v = NaN;
    if ((m = /^(\d)(?:m|met)(\d{0,3})(?:cm)?$/.exec(s))) v = +m[1] * 1000 + (m[2] ? +(m[2] + '00').slice(0, 3) : 0);            /* 1m25, 1m2 là 1 mét 20, 1m255 */
    else if ((m = /^(\d)[.,](\d{1,3})(?:m|met)?$/.exec(s))) v = +m[1] * 1000 + +(m[2] + '00').slice(0, 3);                          /* 1,25 hoặc 1,25 m */
    else if ((m = /^(\d{2,3})(?:[.,](\d))?0?(?:cm)?$/.exec(s))) v = +m[1] * 10 + (m[2] ? +m[2] : 0);                                /* 125 hoặc 125,5 */
    else if ((m = /^(\d{3,4})mm$/.exec(s)) || (m = /^([12]\d{3})$/.exec(s))) v = +m[1];                                             /* 1250 mm */
    return v >= C.THAP && v <= C.CAO ? v : NaN;
  };
  C.viet = function (x) { if (x == null || x !== x) return ''; var a = Math.abs(x); return (x < 0 ? '−' : '') + Math.floor(a / 10) + (a % 10 ? ',' + a % 10 : ''); };
  /* chiều cao ghế, chiều cao bàn (cm): 20–110 */
  C.docCm = function (s) { s = B.khongDau(s).replace(/ /g, '').replace(/cm$/, ''); if (!s) return null; var m = /^(\d{2,3})(?:[.,](\d))?$/.exec(s), v = m ? +m[1] * 10 + (m[2] ? +m[2] : 0) : NaN; return v >= 100 && v <= 1200 ? v : NaN; };

  /* ---------- tra cỡ ---------- */
  C.co = function (x) { var cm = Math.floor(x / 10); if (cm < C.CO[0].tu) return -1; for (var i = 0; i < 6; i++) if (cm <= C.CO[i].den) return i; return 6; };
  C.gan = function (x) { return Math.max(0, Math.min(5, C.co(x))); };
  C.con = function (x) { var i = C.co(x); return i < 0 ? C.CO[0].tu * 10 - x : i >= 5 ? null : (C.CO[i].den + 1) * 10 - x; };
  C.gion = function (ghe, ban) { var t = 0, d = Infinity; C.CO.forEach(function (c, i) { var k = Math.abs(ghe - c.ghe * 10) + Math.abs(ban - c.ban * 10); if (k < d) { d = k; t = i; } }); return t; };
  /* Kê tạm: chỉ thêm được (đệm mặt ghế, kê chân bàn, bục để chân), không cưa bớt được.
     Cần: (mặt ghế sau kê) − (bục) = chiều cao ghế của cỡ; (mặt bàn sau kê) − (mặt ghế sau kê) = hiệu số bàn ghế của cỡ. Chọn cách phải kê ít nhất. */
  C.ke = function (x, ghe, ban) {
    var i = C.gan(x), c = C.CO[i], S = c.ghe * 10, D = (c.ban - c.ghe) * 10, dung = Math.abs(ghe - S) <= C.SAI && Math.abs(ban - c.ban * 10) <= C.SAI;
    if (dung) return { i: i, dung: true, dem: 0, ke: 0, buc: 0 };
    var g = Math.max(ghe, S, ban - D), b = g + D;
    return { i: i, dung: false, dem: g - ghe, ke: b - ban, buc: g - S };
  };

  /* ---------- sổ chiều cao của lớp ----------
     lớp: { ten, cho: 1|2 (bàn mấy chỗ), hs: [{ ten, cao (mm) | null }], bo: [[số bàn, số ghế] × 6] } */
  function boTrong() { return C.CO.map(function () { return [0, 0]; }); }
  C.moi = function (ten, ds, cho) { var l = { ten: B.gon(ten).slice(0, 60) || 'Lớp', cho: cho === 1 ? 1 : 2, hs: [], bo: boTrong() }; C.themDs(l, ds || []); return l; };
  C.themDs = function (l, ds) {
    var co = {}, n = 0; l.hs.forEach(function (h) { co[B.khongDau(h.ten)] = h; });
    ds.forEach(function (h) { h = typeof h === 'string' ? { ten: h } : h; var t = B.gon(h.ten).slice(0, 60), k = B.khongDau(t), v = h.cao == null || h.cao !== h.cao ? null : h.cao; if (!t) return; if (co[k]) { if (v != null) { co[k].cao = v; n++; } return; } if (l.hs.length >= C.TOI_DA.hs) return; co[k] = { ten: t, cao: v }; l.hs.push(co[k]); n++; });
    return n;
  };
  C.dat = function (l, r, s) { var v = C.doc(s); if (v !== v) return l.hs[r].ten + ': chiều cao phải từ 50 đến 230 cm, ví dụ 125 hoặc 1m25'; l.hs[r].cao = v; return ''; };
  C.nhan = function (l) {
    if (!l || typeof l !== 'object' || !Array.isArray(l.hs)) return null; var x = C.moi(l.ten, [], +l.cho); x.hs = l.hs.filter(function (h) { return h && B.gon(h.ten); }).slice(0, C.TOI_DA.hs).map(function (h) { var v = Math.round(+h.cao); return { ten: B.gon(h.ten).slice(0, 60), cao: h.cao != null && v >= C.THAP && v <= C.CAO ? v : null }; });
    if (Array.isArray(l.bo)) x.bo = x.bo.map(function (b, i) { return [0, 1].map(function (j) { var v = l.bo[i] ? Math.round(+l.bo[i][j]) : 0; return v > 0 && v <= C.TOI_DA.bo ? v : 0; }); }); return x;
  };
  /* n: số em mỗi cỡ (em dưới 100 cm xếp cỡ I, trên 175 cm xếp cỡ VI); can, thieu, thua: [bàn, ghế] mỗi cỡ */
  C.tong = function (l) {
    var t = { siso: l.hs.length, do_: 0, duoi: 0, tren: 0, n: [0, 0, 0, 0, 0, 0], can: [], thieu: [], thua: [] };
    l.hs.forEach(function (h) { if (h.cao == null) return; var i = C.co(h.cao); t.do_++; if (i < 0) t.duoi++; if (i > 5) t.tren++; t.n[C.gan(h.cao)]++; });
    t.n.forEach(function (n, i) { var c = [Math.ceil(n / l.cho), n]; t.can.push(c); t.thieu.push([0, 1].map(function (j) { return Math.max(0, c[j] - l.bo[i][j]); })); t.thua.push([0, 1].map(function (j) { return Math.max(0, l.bo[i][j] - c[j]); })); });
    return t;
  };
  /* Xếp bàn ghế đang có cho các em: mỗi em một chỗ, tổng độ lệch cỡ nhỏ nhất; lệch bằng nhau thì ưu tiên cỡ lớn hơn.
     Lệch lên d cỡ tính 10d, lệch xuống d cỡ tính 11d; em không có chỗ tính 1000. Xếp em theo chiều cao rồi quy hoạch động trên (cỡ, số em đã xét). */
  C.CHI = function (d) { return d > 0 ? 10 * d : -11 * d; };
  C.cho = function (l) { return l.bo.map(function (b) { return Math.min(b[1], b[0] * l.cho); }); };
  C.chia = function (l) {
    var cap = C.cho(l), em = [], i, j, k; l.hs.forEach(function (h, r) { if (h.cao != null) em.push({ r: r, cao: h.cao, i: C.gan(h.cao) }); }); em.sort(function (a, b) { return a.cao - b.cao || a.r - b.r; });
    var n = em.length, M = 1000, f = [new Array(n + 1)], vet = []; for (j = 0; j <= n; j++) f[0][j] = j * M;   /* chưa dùng cỡ nào: j em đầu không có chỗ */
    for (i = 0; i < 6; i++) {
      var g = new Array(n + 1).fill(Infinity), v = new Array(n + 1);
      for (j = 0; j <= n; j++) { var cp = 0; for (k = 0; k <= Math.min(cap[i], j); k++) { if (k) cp += C.CHI(i - em[j - k].i); var x = f[i][j - k] + cp; if (x < g[j]) { g[j] = x; v[j] = k; } } if (j && g[j - 1] + M < g[j]) { g[j] = g[j - 1] + M; v[j] = -1; } }
      f.push(g); vet.push(v);
    }
    var ngoi = l.hs.map(function () { return null; }); j = n; i = 5;
    while (i >= 0) { k = vet[i][j]; if (k === -1) { j--; continue; } for (var q = 0; q < k; q++) ngoi[em[j - 1 - q].r] = i; j -= k; i--; }
    var lech = 0, thieu = 0; em.forEach(function (x) { var z = ngoi[x.r]; if (z == null) thieu++; else if (z !== x.i) lech++; });
    return { ngoi: ngoi, chi: f[6][n], lech: lech, thieu: thieu, cho: cap.reduce(function (a, b) { return a + b; }, 0) };
  };
  C.tongCacLop = function (ds) {
    var ra = { hang: ds.map(function (l) { return { ten: l.ten, t: C.tong(l), cho: l.cho }; }), can: boTrong(), co: boTrong(), n: [0, 0, 0, 0, 0, 0], ban: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]] };
    ds.forEach(function (l, r) { ra.hang[r].t.n.forEach(function (n, i) { ra.n[i] += n; ra.ban[l.cho - 1][i] += ra.hang[r].t.can[i][0]; [0, 1].forEach(function (j) { ra.can[i][j] += ra.hang[r].t.can[i][j]; ra.co[i][j] += l.bo[i][j]; }); }); });
    ra.thieu = ra.can.map(function (c, i) { return [0, 1].map(function (j) { return Math.max(0, c[j] - ra.co[i][j]); }); }); return ra;
  };

  /* ---------- Excel ---------- */
  C.TRUONG = [{ ma: 'ten', ten: 'Họ và tên', tu: ['ho va ten', 'ho ten', 'ho va ten hoc sinh', 'ho ten hoc sinh', 'ten hoc sinh', 'hoc sinh', 'ho dem', 'ho va dem', 'ho va ten dem'] }, { ma: 'ten2', ten: 'Tên (ghép thêm)', tu: ['ten'] }, { ma: 'cao', ten: 'Chiều cao', tu: ['chieu cao', /^chieu cao/, /^cao( |$)/, /^c\.? ?cao/, 'cm', /height/] }];
  C.tuBang = function (g) { var bo = 0, ds = g.dong.map(function (d) { var v = g.cot.cao == null ? null : C.doc(d[g.cot.cao]); if (v !== v) { bo++; v = null; } return { ten: B.gon(d[g.cot.ten]), cao: v }; }); return { ds: ds, bo: bo, cao: ds.filter(function (h) { return h.cao != null; }).length }; };
  C.raBang = function (l, ngoi) {
    var ra = [['STT', 'Họ và tên', 'Chiều cao (cm)', 'Cỡ số', 'Mã số'].concat(ngoi ? ['Ngồi bàn ghế cỡ'] : [])];
    l.hs.forEach(function (h, r) { var i = h.cao == null ? null : C.gan(h.cao); ra.push([r + 1, h.ten, h.cao == null ? '' : h.cao / 10, i == null ? '' : C.CO[i].so, i == null ? '' : C.ma(i)].concat(ngoi ? [ngoi[r] == null ? '' : C.CO[ngoi[r]].so] : [])); }); return ra;
  };
  C.raTong = function (ds) {
    var t = C.tongCacLop(ds), ra = [['Lớp', 'Sĩ số', 'Đã đo'].concat(C.CO.map(function (c) { return 'Cỡ ' + c.so; }))]; t.hang.forEach(function (h) { ra.push([h.ten, h.t.siso, h.t.do_].concat(h.t.n)); });
    function hang(ten, f) { ra.push([ten, '', ''].concat(C.CO.map(function (c, i) { return f(i); }))); } hang('Cộng số học sinh', function (i) { return t.n[i]; }); hang('Bàn cần có', function (i) { return t.can[i][0]; }); hang('Ghế cần có', function (i) { return t.can[i][1]; }); hang('Bàn đang có', function (i) { return t.co[i][0]; }); hang('Ghế đang có', function (i) { return t.co[i][1]; }); hang('Bàn còn thiếu', function (i) { return t.thieu[i][0]; }); hang('Ghế còn thiếu', function (i) { return t.thieu[i][1]; }); return ra;
  };
  goc.TIBN = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
