/* =====================================================================
   TIỆN ÍCH – BIỂU ĐỒ VÀ MÔ PHỎNG XÁC SUẤT (gochoctap.vn/tien-ich/bieu-do-xac-suat), 27/12/2026
   Phần tính, không đụng trang: phần trăm, góc quạt, thang trục, đơn vị biểu đồ tranh, đọc số liệu dán từ Excel,
   dựng hình (danh sách nét vẽ chung cho màn hình và bản in), nhận xét, câu hỏi từ số liệu, câu luyện 5 cấp, tung đồng xu – xúc xắc – lấy bóng.
   Bộ số liệu D = { ten, dv, hang: [{ ten, so }] }. Kiểm bằng kiem/kiem_bieu_do.py.
   ===================================================================== */
(function () {
  'use strict';
  var B = {}, NB = '\u00a0';
  B.MAU = ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];   /* thứ tự cố định, đã qua bộ kiểm màu cho người mù màu */
  B.XAM = ['#ffffff', '#c9ced6', '#8b93a1', '#e6e9ee', '#6b7280', '#f4f5f7', '#aab1bd', '#4b5563'];
  B.TOI_DA = 8; B.SO_LON = 99999;
  function so(x) { var s = String(Math.round(x * 100) / 100).split('.'), n = s[0]; if (n.length > 3) n = n.replace(/\B(?=(\d{3})+$)/g, NB); return n + (s[1] ? ',' + s[1] : ''); }
  B.so = so;
  function tong(D) { return D.hang.reduce(function (a, h) { return a + h.so; }, 0); }
  B.tong = tong;
  function ucln(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }
  B.rutGon = function (a, b) { var g = ucln(a, b) || 1; return [a / g, b / g]; };

  /* ---------- Tính ---------- */
  /* phần trăm làm tròn tới le chữ số thập phân, tổng luôn đúng 100 (phần dư lớn nhất được nhận thêm trước) */
  B.phanTram = function (ds, le) {
    var T = ds.reduce(function (a, b) { return a + b; }, 0), k = Math.pow(10, le || 0), r, thieu; if (!T) return ds.map(function () { return 0; });
    r = ds.map(function (v, i) { var x = v * 100 * k; return { i: i, n: Math.floor(x / T), d: x % T }; }); thieu = 100 * k - r.reduce(function (a, b) { return a + b.n; }, 0);
    r.slice().sort(function (a, b) { return b.d - a.d || a.i - b.i; }).slice(0, thieu).forEach(function (x) { x.n++; }); return r.map(function (x) { return x.n / k; });
  };
  B.tronChan = function (ds, le) { var T = ds.reduce(function (a, b) { return a + b; }, 0), k = Math.pow(10, le || 0); return !!T && ds.every(function (v) { return v * 100 * k % T === 0; }); };
  /* góc quạt tính theo phần của vòng tròn, bắt đầu từ vị trí 12 giờ, đi theo chiều kim đồng hồ */
  B.goc = function (ds) { var T = ds.reduce(function (a, b) { return a + b; }, 0), c = 0; return ds.map(function (v) { var a = T ? c / T : 0; c += v; return [a, T ? c / T : 0]; }); };
  /* thang trục số: bước đẹp 1, 2, 5 × 10^k, không quá n khoảng */
  B.truc = function (max, n) { n = n || 8; if (!(max > 0)) return { buoc: 1, dinh: 5 }; var k = 1; for (;;) { var a = [1, 2, 5]; for (var i = 0; i < 3; i++) { var b = a[i] * k; if (Math.ceil(max / b) <= n) return { buoc: b, dinh: Math.ceil(max / b) * b }; } k *= 10; } };
  /* đơn vị biểu đồ tranh: mỗi hình ứng với u; chan: mọi số chia được thành hình đủ hoặc nửa hình */
  B.donVi = function (ds, toiDa) {
    var max = Math.max.apply(null, ds.concat([0])), ra = [], u, k; toiDa = toiDa || 10;
    for (k = 1; k <= 1e5; k *= 10) [1, 2, 5].forEach(function (a) { u = a * k; if (ra.length < 4 && Math.ceil(max / u) <= toiDa) ra.push({ u: u, chan: ds.every(function (v) { return v % u === 0 || (u % 2 === 0 && v % (u / 2) === 0); }) }); }); return ra;
  };
  B.donViHop = function (ds, toiDa) { var a = B.donVi(ds, toiDa), c = a.filter(function (x) { return x.chan; }); return (c[0] || a[0]).u; };

  /* ---------- Đọc số liệu ---------- */
  B.docSo = function (s) { s = String(s).replace(/[\s\u00a0\u202f]/g, ''); if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); if (!/^\d+$/.test(s)) return null; var n = +s; return n <= B.SO_LON ? n : null; };
  /* dán từ Excel, Word hoặc gõ: mỗi dòng "tên [tab ; : ,] số"; bảng hai hàng ngang cũng nhận. Trả về { hang, boQua: [dòng không đọc được], dong } */
  B.docDan = function (t) {
    var dong = String(t).replace(/\r/g, '').split('\n').filter(function (d) { return d.trim(); }), hang = [], bo = [], tieu = null, o = dong.map(function (d) { return d.split('\t').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }); });
    if (o.length === 2 && o[0].length >= 3 && o[0].length === o[1].length && o[0].every(function (x) { return B.docSo(x) === null; })) { var c0 = B.docSo(o[1][0]) === null ? 1 : 0; for (var j = c0; j < o[0].length; j++) { var v = B.docSo(o[1][j]); if (v !== null && o[0][j]) hang.push({ ten: o[0][j].slice(0, 30), so: v }); } if (hang.length) return { hang: hang.slice(0, B.TOI_DA), boQua: [], thua: Math.max(0, hang.length - B.TOI_DA) }; }
    dong.forEach(function (d, i) {
      var c = o[i].filter(function (x) { return x; }), ten, s, m; if (c.length >= 2) { for (var k = 1; k < c.length && s == null; k++) { s = B.docSo(c[k]); } ten = c[0]; if (s != null && B.docSo(ten) !== null && c.length >= 3 && B.docSo(c[1]) === null) { ten = c[1]; s = null; for (k = 2; k < c.length && s == null; k++) s = B.docSo(c[k]); } }
      else { m = d.trim().match(/^(.*?)\s*[;:,\-–]?\s*(\d[\d. \u00a0]*)$/); if (m && m[1]) { ten = m[1].replace(/\s+/g, ' ').trim(); s = B.docSo(m[2]); } }
      if (s == null || !ten) { if (i === 0 && dong.length > 1) tieu = d.trim(); else bo.push(d.trim()); } else hang.push({ ten: ten.slice(0, 30), so: s });
    });
    return { hang: hang.slice(0, B.TOI_DA), boQua: bo, thua: Math.max(0, hang.length - B.TOI_DA) };
  };
  B.vach = function (n) { return [Math.floor(n / 5), n % 5]; };   /* kiểm đếm: số nhóm 5 vạch và số vạch lẻ */

  /* ---------- Hình ---------- */
  /* Biểu tượng của biểu đồ tranh, khung 24 × 24 */
  B.BIEU = {
    nguoi: ['Bạn nhỏ', 'M12 2.2a4.6 4.6 0 1 1 0 9.200 4.600 4.600 0 0 1 0-9.200zM3.500 21.800c0-5.300 3.600-9 8.500-9s8.500 3.700 8.500 9z'],
    tron: ['Hình tròn', 'M12 2.500a9.500 9.500 0 1 1 0 19 9.500 9.500 0 0 1 0-19z'],
    sao: ['Ngôi sao', 'M12 1.800l3.100 6.500 7.100.9-5.200 4.900 1.300 7.100L12 17.800l-6.300 3.400L7 14.100 1.800 9.200l7.100-.9z'],
    qua: ['Quả táo', 'M12.800 6.600c.1-2.300 1.300-4 3.600-4.600.3 2.300-1 4.300-3 4.800 3.900-1.500 8.400.4 8.400 6.300 0 4.700-3.300 8.900-6.300 8.900-1.500 0-2-.8-3.500-.8s-2 .8-3.500.8c-3 0-6.300-4.200-6.300-8.900 0-5.900 4.700-7.900 8.500-6.300.8.300 1.400.300 2.100-.2z'],
    hoa: ['Bông hoa', 'M12 1.800a4 4 0 0 1 3.800 5.100 4 4 0 0 1 4.800 6.200 4 4 0 0 1-3.400 1.300 4 4 0 0 1-1.200 6.400A4 4 0 0 1 12 19.500a4 4 0 0 1-6.900-1.300 4 4 0 0 1 1.700-3.800 4 4 0 0 1-3.400-6.500 4 4 0 0 1 4.800-1A4 4 0 0 1 12 1.800z'],
    sach: ['Quyển sách', 'M2 4.200c3.600-1 7-.6 10 1.300 3-1.900 6.400-2.300 10-1.300v15.300c-3.600-.8-7-.4-10 1.500-3-1.900-6.400-2.300-10-1.500z'],
    cay: ['Cây xanh', 'M12 1.500c3 0 5 2.200 4.900 4.700 2.800.5 4.300 2.700 4.100 5.100-.2 2.700-2.500 4.400-5.200 4.400h-2.300V22h-3v-6.300H8.200C5.500 15.700 3.200 14 3 11.300c-.2-2.400 1.300-4.600 4.100-5.100C7 3.700 9 1.500 12 1.500z']
  };
  function muc(m) { var r = parseInt(m.slice(1, 3), 16), g = parseInt(m.slice(3, 5), 16), b = parseInt(m.slice(5, 7), 16); function f(x) { x /= 255; return x <= .04 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); } var L = .2126 * f(r) + .7152 * f(g) + .0722 * f(b); return 1.05 / (L + .05) >= 4 ? '#ffffff' : '#0b1b3a'; }
  B.mucTren = muc;
  function doSo(s, cs) { return String(s).length * cs * .54; }
  /* xuống dòng theo bề rộng; từ quá dài thì thu cỡ chữ; trả về { d: dòng, cs } */
  function boc(s, max, cs, toiDaDong, doC) {
    function thu(c) { var r = [], d = ''; String(s).split(/\s+/).forEach(function (t) { var x = d ? d + ' ' + t : t; if (d && doC(x, c) > max) { r.push(d); d = t; } else d = x; }); if (d || !r.length) r.push(d); return r; }
    var c = cs, r; for (;;) { r = thu(c); if ((r.length <= toiDaDong && r.every(function (x) { return doC(x, c) <= max + .01; })) || c <= cs * .62) break; c -= cs * .04; }
    if (r.length > toiDaDong) { r = r.slice(0, toiDaDong); r[toiDaDong - 1] += '…'; } r = r.map(function (x) { if (doC(x, c) <= max + .01) return x; while (x.length > 1 && doC(x + '…', c) > max) x = x.slice(0, -1); return x + '…'; }); return { d: r, cs: c };
  }
  B.boc = boc;
  /* o: { W, H, co: cỡ chữ, do: hàm đo bề rộng chữ(s, cỡ), hienSo, motMau, den, donVi, bieu, le, tieuDe, kyVong: [số mong đợi], an: chỉ số mục bị che (dấu ?) } */
  B.hinh = function (kieu, D, o) {
    var v = [], W = o.W, H = o.H, cs = o.co, doC = o.do || doSo, y0 = 0, ink = o.den ? '#111827' : '#10326b', nhat = o.den ? '#4b5563' : '#53698f', luoi = o.den ? '#d1d5db' : '#dfe8f4';
    function mau(i) { return o.den ? B.XAM[i % 8] : o.motMau ? B.MAU[0] : B.MAU[i % 8]; } function vien(i) { return o.den ? '#111827' : null; }
    function T(s, x, y, c, neo, m, w, i) { v.push({ k: 't', s: String(s), x: x, y: y, cs: c || cs, a: neo || 'l', c: m || ink, w: w || 700, i: i }); }
    if (o.tieuDe !== false && D.ten) { var td = boc(D.ten, W - cs, cs * 1.35, 2, function (s, c) { return doC(s, c) * 1.06; }); td.d.forEach(function (s, i) { T(s, W / 2, cs * 1.35 + i * td.cs * 1.25, td.cs, 'c', ink, 800); }); y0 = cs * 1.35 + (td.d.length - 1) * td.cs * 1.25 + cs * .95; }
    B['_' + kieu](v, D, { W: W, H: H, y0: y0, cs: cs, doC: doC, T: T, mau: mau, vien: vien, ink: ink, nhat: nhat, luoi: luoi, o: o }); return { w: W, h: H, vat: v };
  };
  function nua(x) { return Math.round(x * 100) / 100; }
  B._cot = function (v, D, g) {
    var o = g.o, cs = g.cs, n = D.hang.length, max = Math.max.apply(null, D.hang.map(function (h) { return h.so; }).concat(o.kyVong || [0])), t = o.truc || B.truc(max, Math.max(3, Math.min(8, Math.floor((g.H - g.y0) / (cs * 2.6))))), x0 = g.doC(so(t.dinh), cs) + cs * 1.1, y1 = g.y0 + cs * 2.1, W = g.W - x0 - cs * .5, khe = W / n, rong = Math.min(khe * .62, cs * 5.2), nh = D.hang.map(function (h) { return boc(h.ten, khe - cs * .35, cs, 3, g.doC); }), dong = Math.max.apply(null, nh.map(function (x) { return x.d.length; }).concat([1])), y2 = g.H - dong * cs * 1.22 - cs * .7, k = (y2 - y1) / t.dinh, i, q;
    g.T('(' + D.dv + ')', Math.max(x0, g.doC('(' + D.dv + ')', cs * .95) / 2 + cs * .1), g.y0 + cs * .9, cs * .95, 'c', g.nhat, 700);
    for (q = 0; q <= t.dinh + 1e-9; q += t.buoc) { var y = y2 - q * k; if (q) v.push({ k: 'l', x1: x0, y1: y, x2: g.W - cs * .3, y2: y, c: g.luoi, d: cs * .07 }); v.push({ k: 'l', x1: x0 - cs * .28, y1: y, x2: x0, y2: y, c: g.ink, d: cs * .1 }); g.T(so(q), x0 - cs * .5, y + cs * .35, cs, 'r', g.ink, 700); }
    D.hang.forEach(function (h, j) { var cx = x0 + khe * (j + .5), c = h.so * k; v.push({ k: 'r', x: nua(cx - rong / 2), y: y2 - c, w: rong, h: c, c: g.mau(j), v: g.vien(j), d: cs * .1, r: Math.min(cs * .3, rong / 4, c), i: j });
      if (o.kyVong) v.push({ k: 'l', x1: cx - rong * .66, x2: cx + rong * .66, y1: y2 - o.kyVong[j] * k, y2: y2 - o.kyVong[j] * k, c: '#0b1b3a', d: cs * .15, g: 1 });
      if (o.hienSo || o.an === j) g.T(o.an === j ? '?' : so(h.so), cx, y2 - (o.kyVong ? Math.max(c, o.kyVong[j] * k + (Math.abs(o.kyVong[j] * k - c) < cs * 1.3 && o.kyVong[j] * k > c ? 0 : -1e9)) : c) - cs * .4, cs * 1.05, 'c', g.ink, 800, j); nh[j].d.forEach(function (s, l) { g.T(s, cx, y2 + cs * 1.25 + l * nh[j].cs * 1.22, nh[j].cs, 'c', g.ink, 700, j); }); });
    v.push({ k: 'l', x1: x0, y1: y1 - cs * .7, x2: x0, y2: y2, c: g.ink, d: cs * .14 }); v.push({ k: 'l', x1: x0, y1: y2, x2: g.W - cs * .1, y2: y2, c: g.ink, d: cs * .14 }); v.truc = { x0: x0, y1: y1, y2: y2, k: k, t: t };
  };
  B._quat = function (v, D, g) {
    var o = g.o, cs = g.cs, ds = D.hang.map(function (h) { return h.so; }), pt = o.phanTram || B.phanTram(ds, o.le), gc = B.goc(ds), T = tong(D), n = ds.length, ngang = g.W - 0 > (g.H - g.y0) * 1.25 || g.W >= 34 * cs, hh = g.H - g.y0, lw, R, cx, cy, lx, ly, ch = cs * 1.75;
    if (ngang) { R = Math.min(hh / 2 - cs * .3, g.W * .27); lw = Math.min(g.W - 2 * R - cs * 3, cs * 19); var tw = 2 * R + cs * 2 + lw; cx = Math.max(R + cs * .3, (g.W - tw) / 2 + R); cy = g.y0 + hh / 2; lx = cx + R + cs * 2; if (n * ch > hh) ch = hh / n; ly = cy - n * ch / 2 + ch * .68; }
    else { lw = Math.min(g.W - cs, cs * 21); var cot = 1; R = Math.max(cs * 3, Math.min(g.W * .42, (hh - Math.ceil(n / cot) * ch - cs * 1.4) / 2)); cx = g.W / 2; cy = g.y0 + R + cs * .3; lx = (g.W - lw) / 2; ly = cy + R + cs * 1.9; }
    if (!T) v.push({ k: 'q', x: cx, y: cy, r: R, a: 0, b: 1, c: '#eef3fa', v: g.nhat, d: cs * .08 });
    D.hang.forEach(function (h, i) { if (!h.so) return; v.push({ k: 'q', x: cx, y: cy, r: R, a: gc[i][0], b: gc[i][1], c: o.motMau && !o.den ? B.MAU[i % 8] : g.mau(i), v: o.den ? '#111827' : '#ffffff', d: cs * (o.den ? .1 : .16), i: i }); });
    D.hang.forEach(function (h, i) {
      if (h.so && T) { var a = (gc[i][0] + gc[i][1]) / 2 * 2 * Math.PI, rong = gc[i][1] - gc[i][0], s = o.an === i ? '?' : so(pt[i]) + '%', nho = rong < .075, r = nho ? R * .84 : R * .63, c = nho ? cs * .74 : cs * 1.05; if (rong >= .035 && (o.hienSo !== false || o.an === i)) g.T(s, cx + r * Math.sin(a), cy - r * Math.cos(a) + c * .35, c, 'c', o.den ? (/^#(8b|6b|4b)/.test(B.XAM[i]) ? '#ffffff' : '#111827') : muc(B.MAU[i % 8]), 800, i); }
      var y = ly + i * ch, kq = o.an === i ? '?' : o.chuGiai === 'ten' ? '' : (o.hienSo === false ? '' : so(pt[i]) + '%'), wk = kq ? g.doC(kq, cs) + cs * .9 : 0, tn = boc(h.ten, lw - cs * 1.7 - wk, cs, 1, g.doC); v.push({ k: 'r', x: lx, y: y - cs * .82, w: cs * 1.05, h: cs * 1.05, c: o.den ? B.XAM[i] : B.MAU[i % 8], v: g.vien(i), d: cs * .08, r: cs * .2, i: i }); g.T(tn.d[0], lx + cs * 1.6, y, tn.cs, 'l', g.ink, 700, i); if (kq) g.T(kq, lx + lw, y, cs, 'r', g.ink, 800, i);
    }); v.tam = [cx, cy, R];
  };
  B._tranh = function (v, D, g) {
    var o = g.o, cs = g.cs, ds = D.hang.map(function (h) { return h.so; }), n = ds.length, u = o.donVi || B.donViHop(ds), nhieu = Math.max(1, Math.ceil(Math.max.apply(null, ds.concat([0])) / u)), wt = Math.min(g.W * .3, Math.max.apply(null, D.hang.map(function (h) { return g.doC(h.ten, cs); })) + cs * 1.4), chuSo = o.hienSo ? g.doC(so(Math.max.apply(null, ds.concat([0]))), cs * 1.1) + cs * 1.3 : 0, day = cs * 2.5, ch = (g.H - g.y0 - day) / n, W = g.W - wt - chuSo - cs * .8, co = Math.min(ch * .72, W / nhieu * .9, cs * 3.4), buoc = Math.min(W / nhieu, co * 1.18), bt = B.BIEU[o.bieu || 'nguoi'][1], i, j;
    v.push({ k: 'r', x: cs * .1, y: g.y0, w: g.W - cs * .2, h: ch * n, c: o.den ? '#ffffff' : '#fbfdff', v: g.luoi === '#d1d5db' ? '#6b7280' : '#c9daf0', d: cs * .1, r: 0 });
    for (i = 0; i < n; i++) { var y = g.y0 + i * ch, tn = boc(D.hang[i].ten, wt - cs * .9, cs, 2, g.doC); if (i) v.push({ k: 'l', x1: cs * .1, x2: g.W - cs * .1, y1: y, y2: y, c: o.den ? '#6b7280' : '#c9daf0', d: cs * .07 }); tn.d.forEach(function (s, l) { g.T(s, cs * .6, y + ch / 2 + cs * .35 + (l - (tn.d.length - 1) / 2) * tn.cs * 1.15, tn.cs, 'l', g.ink, 700, i); });
      var du = Math.floor(ds[i] / u), le = ds[i] % u / u; for (j = 0; j < du + (le ? 1 : 0); j++) v.push({ k: 'i', p: bt, x: wt + cs * .4 + j * buoc, y: y + (ch - co) / 2, s: co, c: o.den ? '#374151' : g.mau(i), f: j < du ? 1 : le, i: i }); if (o.hienSo) g.T(so(ds[i]), g.W - cs * .7, y + ch / 2 + cs * .38, cs * 1.1, 'r', g.ink, 800, i); }
    v.push({ k: 'l', x1: wt, x2: wt, y1: g.y0, y2: g.y0 + ch * n, c: o.den ? '#6b7280' : '#c9daf0', d: cs * .1 });
    var ghi = 'biểu diễn ' + so(u) + ' ' + D.dv, wg = g.doC('Mỗi', cs) + cs * 2.5 + g.doC(ghi, cs), x = (g.W - wg) / 2, yy = g.H - cs * .75; g.T('Mỗi', x, yy, cs, 'l', g.nhat); x += g.doC('Mỗi', cs) + cs * .45; v.push({ k: 'i', p: bt, x: x, y: yy - cs * 1.15, s: cs * 1.5, c: o.den ? '#374151' : B.MAU[0], f: 1 }); g.T(ghi, x + cs * 1.95, yy, cs, 'l', g.nhat); v.donVi = u;
  };
  B._bang = function (v, D, g) {
    var o = g.o, cs = g.cs, n = D.hang.length, vien = o.den ? '#6b7280' : '#b9cfeb', ch = Math.min(cs * 3, (g.H - g.y0 - cs * .4) / (n + (o.tongCong ? 2 : 1))), coVach = !o.khongVach && D.hang.every(function (h) { return h.so <= 50; }), w1 = Math.min(g.W * .34, Math.max.apply(null, D.hang.map(function (h) { return g.doC(h.ten, cs); }).concat([cs * 5])) + cs * 1.6), w3 = Math.max(cs * 6.5, g.doC('Số ' + D.dv, cs) + cs * 1.4), x2 = coVach ? g.W - w3 : w1, i, y = g.y0, hd = [['Loại', cs * .7, 'l'], ['Số ' + D.dv, (x2 + g.W) / 2, 'c']]; if (coVach) hd.push(['Kiểm đếm', (w1 + x2) / 2, 'c']);
    v.push({ k: 'r', x: cs * .05, y: y, w: g.W - cs * .1, h: ch, c: o.den ? '#e5e7eb' : '#e3eeff', r: 0 }); hd.forEach(function (h) { g.T(h[0], h[1], y + ch / 2 + cs * .35, cs, h[2], g.ink, 800); });
    var tc = n + (o.tongCong ? 1 : 0); for (i = 0; i < tc; i++) { y += ch; v.push({ k: 'l', x1: cs * .05, x2: g.W - cs * .05, y1: y, y2: y, c: vien, d: cs * .08 }); if (i === n) { g.T('Tất cả', cs * .7, y + ch / 2 + cs * .35, cs, 'l', g.ink, 800); g.T(so(tong(D)), (x2 + g.W) / 2, y + ch / 2 + cs * .35, cs * 1.1, 'c', g.ink, 800); break; }
      var h = D.hang[i], tn = boc(h.ten, w1 - cs * 1.2, cs, 2, g.doC); tn.d.forEach(function (s, l) { g.T(s, cs * .7, y + ch / 2 + cs * .35 + (l - (tn.d.length - 1) / 2) * tn.cs * 1.1, tn.cs, 'l', g.ink, 700, i); }); if (o.an === i || o.hienSo === false) g.T(o.an === i ? '?' : '', (x2 + g.W) / 2, y + ch / 2 + cs * .38, cs * 1.1, 'c', '#c2410c', 800, i); else g.T(so(h.so), (x2 + g.W) / 2, y + ch / 2 + cs * .38, cs * 1.1, 'c', g.ink, 800, i);
      if (coVach) { var nh = B.vach(h.so), a = Math.min(ch * .56, cs * 1.5), b = Math.min(cs * .42, (x2 - w1 - cs) / Math.max(1, nh[0] * 6 + nh[1] + 1)), tt = nh[0] + (nh[1] ? 1 : 0), dai = nh[0] * b * 6 + (nh[1] ? nh[1] * b : -b * 2), x = (w1 + x2) / 2 - dai / 2, yy = y + (ch - a) / 2, q, z; for (q = 0; q < tt; q++) { var k = q < nh[0] ? 4 : nh[1]; for (z = 0; z < k; z++) v.push({ k: 'l', x1: x + z * b, x2: x + z * b, y1: yy, y2: yy + a, c: g.ink, d: cs * .15, i: i }); if (q < nh[0]) v.push({ k: 'l', x1: x - b * .5, x2: x + 3.5 * b, y1: yy + a * .85, y2: yy + a * .15, c: o.den ? '#111827' : '#c2410c', d: cs * .15, i: i }); x += 6 * b; } } }
    y = g.y0; v.push({ k: 'r', x: cs * .05, y: y, w: g.W - cs * .1, h: ch * (tc + 1), c: null, v: vien, d: cs * .12, r: 0 }); v.push({ k: 'l', x1: w1, x2: w1, y1: y, y2: y + ch * (tc + 1), c: vien, d: cs * .08 }); if (coVach) v.push({ k: 'l', x1: x2, x2: x2, y1: y, y2: y + ch * (tc + 1), c: vien, d: cs * .08 });
  };
  function cungTron(x, y, r, a, b) { if (b - a >= .99999) return 'M' + nua(x) + ' ' + nua(y - r) + 'A' + nua(r) + ' ' + nua(r) + ' 0 1 1 ' + nua(x) + ' ' + nua(y + r) + 'A' + nua(r) + ' ' + nua(r) + ' 0 1 1 ' + nua(x) + ' ' + nua(y - r) + 'Z'; var A = a * 2 * Math.PI, C = b * 2 * Math.PI; return 'M' + nua(x) + ' ' + nua(y) + 'L' + nua(x + r * Math.sin(A)) + ' ' + nua(y - r * Math.cos(A)) + 'A' + nua(r) + ' ' + nua(r) + ' 0 ' + (b - a > .5 ? 1 : 0) + ' 1 ' + nua(x + r * Math.sin(C)) + ' ' + nua(y - r * Math.cos(C)) + 'Z'; }
  B.cung = cungTron;
  function duongCot(q) { var r = q.r || 0; return 'M' + nua(q.x) + ' ' + nua(q.y + q.h) + 'V' + nua(q.y + r) + 'Q' + nua(q.x) + ' ' + nua(q.y) + ' ' + nua(q.x + r) + ' ' + nua(q.y) + 'H' + nua(q.x + q.w - r) + 'Q' + nua(q.x + q.w) + ' ' + nua(q.y) + ' ' + nua(q.x + q.w) + ' ' + nua(q.y + r) + 'V' + nua(q.y + q.h) + 'Z'; }
  function ma(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* ra SVG */
  B.svg = function (H, nhan) {
    var id = 'bc' + Math.random().toString(36).slice(2, 8), n = 0; return '<svg viewBox="0 0 ' + nua(H.w) + ' ' + nua(H.h) + '" role="img" aria-label="' + ma(nhan || 'Biểu đồ') + '">' + H.vat.map(function (q) {
      var di = q.i != null ? ' data-i="' + q.i + '"' : ''; if (q.k === 't') return '<text x="' + nua(q.x) + '" y="' + nua(q.y) + '" font-size="' + nua(q.cs) + '" font-weight="' + q.w + '" fill="' + q.c + '" text-anchor="' + { l: 'start', c: 'middle', r: 'end' }[q.a] + '"' + di + '>' + ma(q.s) + '</text>';
      if (q.k === 'l') return '<line x1="' + nua(q.x1) + '" y1="' + nua(q.y1) + '" x2="' + nua(q.x2) + '" y2="' + nua(q.y2) + '" stroke="' + q.c + '" stroke-width="' + nua(q.d) + '"' + (q.g ? ' stroke-dasharray="' + nua(q.d * 2) + ' ' + nua(q.d * 1.4) + '"' : ' stroke-linecap="round"') + di + '/>';
      if (q.k === 'r') return '<path d="' + duongCot(q) + '" fill="' + (q.c || 'none') + '"' + (q.v ? ' stroke="' + q.v + '" stroke-width="' + nua(q.d) + '"' : '') + di + '/>';
      if (q.k === 'q') return '<path d="' + cungTron(q.x, q.y, q.r, q.a, q.b) + '" fill="' + q.c + '" stroke="' + q.v + '" stroke-width="' + nua(q.d) + '" stroke-linejoin="round"' + di + '/>';
      var k = q.s / 24, cl = ''; if (q.f < 1) { n++; cl = '<clipPath id="' + id + n + '"><rect x="0" y="0" width="' + nua(24 * q.f) + '" height="24"/></clipPath>'; } return cl + '<g transform="translate(' + nua(q.x) + ' ' + nua(q.y) + ') scale(' + nua(k * 100) / 100 + ')"' + di + '>' + (q.f < 1 ? '<path d="' + q.p + '" fill="none" stroke="' + q.c + '" stroke-width="1" stroke-dasharray="2 1.6" opacity=".55"/>' : '') + '<path d="' + q.p + '" fill="' + q.c + '"' + (cl ? ' clip-path="url(#' + id + n + ')"' : '') + '/></g>';
    }).join('') + '</svg>';
  };
  /* vẽ lên canvas, gốc tại (x, y) */
  B.canvas = function (c, H, x, y, phong) {
    c.save(); c.translate(x, y); H.vat.forEach(function (q) {
      c.setLineDash([]); if (q.k === 't') { c.font = q.w + ' ' + q.cs + 'px ' + phong; c.fillStyle = q.c; c.textAlign = { l: 'left', c: 'center', r: 'right' }[q.a]; c.textBaseline = 'alphabetic'; c.fillText(q.s, q.x, q.y); return; }
      if (q.k === 'l') { c.beginPath(); c.moveTo(q.x1, q.y1); c.lineTo(q.x2, q.y2); c.strokeStyle = q.c; c.lineWidth = q.d; c.lineCap = q.g ? 'butt' : 'round'; if (q.g) c.setLineDash([q.d * 2, q.d * 1.4]); c.stroke(); return; }
      if (q.k === 'r' || q.k === 'q') { var p = new Path2D(q.k === 'r' ? duongCot(q) : cungTron(q.x, q.y, q.r, q.a, q.b)); if (q.c) { c.fillStyle = q.c; c.fill(p); } if (q.v) { c.strokeStyle = q.v; c.lineWidth = q.d; c.lineJoin = 'round'; c.stroke(p); } return; }
      c.save(); c.translate(q.x, q.y); c.scale(q.s / 24, q.s / 24); var i = new Path2D(q.p); if (q.f < 1) { c.strokeStyle = q.c; c.lineWidth = 1; c.setLineDash([2, 1.6]); c.globalAlpha = .55; c.stroke(i); c.globalAlpha = 1; c.beginPath(); c.rect(0, 0, 24 * q.f, 24); c.clip(); } c.fillStyle = q.c; c.fill(i); c.restore();
    }); c.restore();
  };

  /* ---------- Nhận xét và câu hỏi từ số liệu của lớp ---------- */
  function dau(D, lon) { var m = (lon ? Math.max : Math.min).apply(null, D.hang.map(function (h) { return h.so; })); return D.hang.filter(function (h) { return h.so === m; }); }
  function liet(ds) { return ds.length < 2 ? ds.join('') : ds.slice(0, -1).join(', ') + ' và ' + ds[ds.length - 1]; }
  B.nhanXet = function (D) {
    var T = tong(D), a = dau(D, true), b = dau(D, false), r = []; if (D.hang.length < 2 || !T) return r;
    r.push('Có tất cả ' + so(T) + ' ' + D.dv + '.'); if (a[0].so === b[0].so) { r.push('Các mục bằng nhau, mỗi mục ' + so(a[0].so) + ' ' + D.dv + '.'); return r; }
    r.push('Nhiều nhất: ' + liet(a.map(function (h) { return h.ten; })) + ' (' + so(a[0].so) + ' ' + D.dv + ').'); r.push('Ít nhất: ' + liet(b.map(function (h) { return h.ten; })) + ' (' + so(b[0].so) + ' ' + D.dv + ').'); r.push('Mục nhiều nhất hơn mục ít nhất ' + so(a[0].so - b[0].so) + ' ' + D.dv + '.'); return r;
  };
  B.MUC_HOI = ['Đọc trực tiếp', 'So sánh, tính tổng', 'Tỉ số'];
  B.hoiLop = function (D, mucHoi, R) {   /* → { hoi, dap, giai } hoặc null khi số liệu chưa đủ */
    var hs = D.hang, T = tong(D), dv = D.dv, ds = []; if (hs.length < 2 || !T) return null;
    function duy(v) { return hs.filter(function (h) { return h.so === v; }).length === 1; } function them(h, d, g) { ds.push({ hoi: h, dap: d, giai: g || '' }); } var cap = [], i, j; for (i = 0; i < hs.length; i++) for (j = 0; j < hs.length; j++) if (i !== j) cap.push([hs[i], hs[j]]);
    if (mucHoi === 0) { hs.forEach(function (h) { them('“' + h.ten + '” có bao nhiêu ' + dv + '?', so(h.so) + ' ' + dv); if (duy(h.so)) them('Mục nào có ' + so(h.so) + ' ' + dv + '?', h.ten); }); them('Có mấy mục được thống kê?', hs.length + ' mục', liet(hs.map(function (h) { return h.ten; })) + '.'); }
    if (mucHoi === 1) {
      var a = dau(D, true), b = dau(D, false); if (a.length === 1) them('Mục nào có nhiều ' + dv + ' nhất?', a[0].ten, so(a[0].so) + ' là số lớn nhất.'); if (b.length === 1) them('Mục nào có ít ' + dv + ' nhất?', b[0].ten, so(b[0].so) + ' là số bé nhất.');
      cap.forEach(function (c) { if (c[0].so > c[1].so) them('“' + c[0].ten + '” nhiều hơn “' + c[1].ten + '” bao nhiêu ' + dv + '?', so(c[0].so - c[1].so) + ' ' + dv, so(c[0].so) + ' − ' + so(c[1].so) + ' = ' + so(c[0].so - c[1].so)); if (hs.indexOf(c[0]) < hs.indexOf(c[1])) them('“' + c[0].ten + '” và “' + c[1].ten + '” có tất cả bao nhiêu ' + dv + '?', so(c[0].so + c[1].so) + ' ' + dv, so(c[0].so) + ' + ' + so(c[1].so) + ' = ' + so(c[0].so + c[1].so)); });
      them('Có tất cả bao nhiêu ' + dv + '?', so(T) + ' ' + dv, hs.map(function (h) { return so(h.so); }).join(' + ') + ' = ' + so(T)); if (T % hs.length === 0) them('Trung bình mỗi mục có bao nhiêu ' + dv + '?', so(T / hs.length) + ' ' + dv, so(T) + ' : ' + hs.length + ' = ' + so(T / hs.length));
      if (hs.every(function (h) { return duy(h.so); })) them('Đọc tên các mục theo thứ tự số ' + dv + ' từ bé đến lớn.', hs.slice().sort(function (x, y) { return x.so - y.so; }).map(function (h) { return h.ten; }).join(', '), hs.map(function (h) { return h.so; }).sort(function (x, y) { return x - y; }).map(so).join(' < '));
    }
    if (mucHoi === 2) {
      hs.forEach(function (h) { if (!h.so) return; var p = h.so / T * 100, d = Math.abs(p * 100 - Math.round(p * 100)) < 1e-9; them('Tìm tỉ số phần trăm của số ' + dv + ' ở mục “' + h.ten + '” và tổng số ' + dv + '.', (d ? '' : 'khoảng ') + so(Math.round(p * 100) / 100) + '%', so(h.so) + ' : ' + so(T) + ' × 100% ' + (d ? '=' : '≈') + ' ' + so(Math.round(p * 100) / 100) + '%'); var r = B.rutGon(h.so, T); them('Số ' + dv + ' ở mục “' + h.ten + '” bằng mấy phần tổng số ' + dv + '?', r[1] === 1 ? 'Bằng tổng số' : r[0] + '/' + r[1], so(h.so) + '/' + so(T) + (r[1] !== T ? ' = ' + r[0] + '/' + r[1] : '')); });
      cap.forEach(function (c) { if (!c[0].so || !c[1].so) return; var r = B.rutGon(c[0].so, c[1].so); if (r[1] === 1 && r[0] > 1) them('Số ' + dv + ' ở mục “' + c[0].ten + '” gấp mấy lần ở mục “' + c[1].ten + '”?', r[0] + ' lần', so(c[0].so) + ' : ' + so(c[1].so) + ' = ' + r[0]); else if (r[1] <= 100) them('Tìm tỉ số của số ' + dv + ' ở mục “' + c[0].ten + '” và mục “' + c[1].ten + '”.', r[0] + '/' + r[1], so(c[0].so) + ' : ' + so(c[1].so) + ' = ' + r[0] + '/' + r[1]); });
    }
    return ds.length ? R.chon(ds) : null;
  };

  /* ---------- Số liệu ví dụ ---------- */
  B.VI_DU = [
    { ten: 'Loại quả các bạn thích nhất', dv: 'bạn', bieu: 'nguoi', hang: [['Cam', 8], ['Táo', 12], ['Chuối', 6], ['Dưa hấu', 10]] },
    { ten: 'Cách đến trường của lớp', dv: 'bạn', bieu: 'nguoi', hang: [['Đi bộ', 9], ['Xe đạp', 6], ['Xe máy', 15], ['Xe buýt', 5], ['Ô tô', 5]] },
    { ten: 'Số sách mỗi tổ đã đọc', dv: 'quyển', bieu: 'sach', hang: [['Tổ 1', 15], ['Tổ 2', 20], ['Tổ 3', 10], ['Tổ 4', 25]] },
    { ten: 'Số cây các lớp trồng được', dv: 'cây', bieu: 'cay', hang: [['Lớp 4A', 40], ['Lớp 4B', 35], ['Lớp 4C', 50], ['Lớp 4D', 25]] },
    { ten: 'Môn thể thao yêu thích', dv: 'bạn', bieu: 'sao', hang: [['Bóng đá', 14], ['Cầu lông', 8], ['Bơi', 6], ['Đá cầu', 7], ['Cờ vua', 5]] },
    { ten: 'Thời tiết trong tháng', dv: 'ngày', bieu: 'tron', hang: [['Nắng', 14], ['Có mây', 9], ['Mưa', 7]] }
  ].map(function (d) { d.hang = d.hang.map(function (h) { return { ten: h[0], so: h[1] }; }); return d; });

  /* ---------- Mô phỏng ---------- */
  B.MAU_BONG = [['Đỏ', '#ec4647'], ['Xanh', '#257de0'], ['Vàng', '#f2a600']];
  B.TN = { xu: 'Tung đồng xu', xu2: 'Tung 2 đồng xu', xuc: 'Gieo xúc xắc', xuc2: 'Gieo 2 xúc xắc', bong: 'Lấy bóng trong hộp' };
  B.TOI_DA_LAN = 1000;
  /* kết quả có thể xảy ra và số phần (tử) trên tổng số phần (mẫu) của từng kết quả */
  B.ketQua = function (loai, hop) {
    if (loai === 'xu') return { ten: ['Mặt sấp', 'Mặt ngửa'], tu: [1, 1], mau: 2 }; if (loai === 'xu2') return { ten: ['2 mặt sấp', '1 sấp, 1 ngửa', '2 mặt ngửa'], tu: [1, 2, 1], mau: 4 };
    if (loai === 'xuc') return { ten: ['1', '2', '3', '4', '5', '6'], tu: [1, 1, 1, 1, 1, 1], mau: 6 }; if (loai === 'xuc2') { var t = [], n = [], i; for (i = 2; i <= 12; i++) { n.push(String(i)); t.push(6 - Math.abs(7 - i)); } return { ten: n, tu: t, mau: 36 }; }
    var r = { ten: [], tu: [], mau: 0, bong: [] }; hop.forEach(function (k, j) { if (k > 0) { r.ten.push('Bóng ' + B.MAU_BONG[j][0].toLowerCase()); r.tu.push(k); r.mau += k; r.bong.push(j); } }); return r;
  };
  /* một lần: trả về { k: chỉ số kết quả, ct: chi tiết để vẽ } */
  B.motLan = function (loai, R, hop) {
    if (loai === 'xu') { var a = R.nguyen(0, 1); return { k: a, ct: [a] }; } if (loai === 'xu2') { var b = [R.nguyen(0, 1), R.nguyen(0, 1)]; return { k: b[0] + b[1], ct: b }; }
    if (loai === 'xuc') { var c = R.nguyen(1, 6); return { k: c - 1, ct: [c] }; } if (loai === 'xuc2') { var d = [R.nguyen(1, 6), R.nguyen(1, 6)]; return { k: d[0] + d[1] - 2, ct: d }; }
    var q = B.ketQua('bong', hop), x = R.nguyen(1, q.mau), i = 0; while (x > q.tu[i]) { x -= q.tu[i]; i++; } return { k: i, ct: [q.bong[i]] };
  };
  B.nhieuLan = function (loai, n, R, hop) { var m = B.ketQua(loai, hop).ten.length, dem = [], ds = [], i, x; for (i = 0; i < m; i++) dem.push(0); for (i = 0; i < n; i++) { x = B.motLan(loai, R, hop); dem[x.k]++; ds.push(x); } return { dem: dem, ds: ds }; };

  /* ---------- Luyện 5 cấp ---------- */
  B.CAP = [{ id: '1', ten: 'Cấp 1', phu: 'Kiểm đếm, biểu đồ tranh' }, { id: '2', ten: 'Cấp 2', phu: 'Bảng số liệu' }, { id: '3', ten: 'Cấp 3', phu: 'Biểu đồ cột' }, { id: '4', ten: 'Cấp 4', phu: 'Biểu đồ quạt tròn' }, { id: '5', ten: 'Cấp 5', phu: 'Khả năng xảy ra' }];
  B.DANG_CAU = { 1: ['demVach', 'docTranh', 'nhatTranh', 'honTranh', 'tongTranh'], 2: ['docBang', 'tongBang', 'honBang', 'xepBang', 'tbBang'], 3: ['docCot', 'nhatCot', 'honCot', 'tongCot', 'hoacHon', 'tbCot'], 4: ['docQuat', 'conLai', 'soTuPt', 'tongTuPt', 'gapQuat'], 5: ['chacChan', 'deHon', 'demKq', 'tiSoLan', 'tiSoBong'] };
  function lop(k) { return ['A', 'B', 'C', 'D', 'E'].map(function (c) { return 'Lớp ' + k + c; }); }
  B.CHU_DE = [
    { ten: 'Loại quả các bạn thích', dv: 'bạn', bieu: 'nguoi', muc: ['Cam', 'Táo', 'Chuối', 'Nho', 'Xoài', 'Dưa hấu'], cua: function (x) { return 'bạn thích ' + x.toLowerCase(); }, nao: 'Loại quả nào', co: 'được', dt: 'bạn thích' },
    { ten: 'Số cây các lớp trồng được', dv: 'cây', bieu: 'cay', muc: lop(4), cua: function (x) { return 'cây ' + x.replace('L', 'l') + ' trồng được'; }, nao: 'Lớp nào', co: 'trồng được', dt: 'cây' },
    { ten: 'Số sách các tổ đã đọc', dv: 'quyển', bieu: 'sach', muc: ['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4', 'Tổ 5'], cua: function (x) { return 'quyển sách ' + x.replace('T', 't') + ' đã đọc'; }, nao: 'Tổ nào', co: 'đọc được', dt: 'quyển sách' },
    { ten: 'Môn thể thao yêu thích', dv: 'bạn', bieu: 'nguoi', muc: ['Bóng đá', 'Cầu lông', 'Bơi', 'Đá cầu', 'Cờ vua'], cua: function (x) { return 'bạn thích môn ' + x.toLowerCase(); }, nao: 'Môn nào', co: 'được', dt: 'bạn thích' },
    { ten: 'Vật nuôi trong trang trại', dv: 'con', bieu: 'tron', muc: ['Gà', 'Vịt', 'Ngan', 'Ngỗng', 'Thỏ'], cua: function (x) { return 'con ' + x.toLowerCase(); }, nao: 'Loài vật nào', co: 'có', dt: 'con' },
    { ten: 'Số hoa điểm tốt của các tổ', dv: 'bông', bieu: 'hoa', muc: ['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'], cua: function (x) { return 'bông hoa của ' + x.replace('T', 't'); }, nao: 'Tổ nào', co: 'có', dt: 'bông hoa' }
  ];
  function khac(R, n, a, b, buoc) { var s = {}, r = [], v, lan = 0; while (r.length < n && lan++ < 999) { v = R.nguyen(Math.ceil(a / buoc), Math.floor(b / buoc)) * buoc; if (!s[v]) { s[v] = 1; r.push(v); } } return r; }
  B.taoCau = function (cap, thu, R) {
    var dang = B.DANG_CAU[cap][thu % B.DANG_CAU[cap].length], cd = R.chon(B.CHU_DE), n = Math.min(cd.muc.length, R.nguyen(cap === '1' ? 3 : 4, cap === '1' ? 4 : 5)), ten = R.tron(cd.muc.slice()).slice(0, n), D = { ten: cd.ten, dv: cd.dv, hang: [] }, q = { dang: dang, cap: cap, D: D, bieu: cd.bieu, hinh: null, o: {} }, i, j, a, b, t; if (/^(Lớp|Tổ) /.test(ten[0])) ten.sort();
    function dat(ds) { D.hang = ds.map(function (s, k) { return { ten: ten[k], so: s }; }); } function hai() { do { i = R.nguyen(0, n - 1); j = R.nguyen(0, n - 1); } while (i === j || D.hang[i].so < D.hang[j].so); a = D.hang[i]; b = D.hang[j]; }
    function nhap(d, hoi, giai, goi) { q.dap = d; q.donVi = dv(); q.hoi = hoi; q.giai = giai; q.goiY = goi; } function dv() { return cd.dv; } function chon(lc, dung, hoi, giai, goi) { var th = R.tron(lc.map(function (x, k) { return k; })); q.luaChon = th.map(function (k) { return lc[k]; }); q.dung = th.indexOf(dung); q.hoi = hoi; q.giai = giai; q.goiY = goi; }
    function nhat(lon) { var h = dau(D, lon)[0], k = D.hang.indexOf(h); chon(D.hang.map(function (x) { return x.ten; }), k, '<b>' + cd.nao + '</b> ' + cd.co + ' <b>' + (lon ? 'nhiều' : 'ít') + '</b> ' + cd.dt + ' <b>nhất</b>?', h.ten + ' có ' + so(h.so) + ' ' + cd.dv + ', ' + (lon ? 'nhiều' : 'ít') + ' nhất trong các mục.', [q.hinh === 'cot' ? 'Tìm cột ' + (lon ? 'cao' : 'thấp') + ' nhất.' : 'Tìm hàng có ' + (lon ? 'nhiều' : 'ít') + ' hình nhất.', 'Dóng xem mục đó tên là gì.']); }
    function hon(g1) { hai(); nhap(a.so - b.so, 'Số ' + cd.cua(a.ten) + ' <b>nhiều hơn</b> số ' + cd.cua(b.ten) + ' là bao nhiêu?', so(a.so) + ' − ' + so(b.so) + ' = ' + so(a.so - b.so) + ' (' + cd.dv + ').', [g1, 'Lấy số lớn trừ số bé: ' + so(a.so) + ' − ' + so(b.so) + '.']); }
    function tatCa(g1) { t = tong(D); nhap(t, 'Có <b>tất cả</b> bao nhiêu ' + cd.dv + '?', D.hang.map(function (h) { return so(h.so); }).join(' + ') + ' = ' + so(t) + ' (' + cd.dv + ').', [g1, 'Cộng các số: ' + D.hang.map(function (h) { return so(h.so); }).join(' + ') + '.']); }
    function doc(g) { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; nhap(a.so, 'Có bao nhiêu ' + cd.cua(a.ten) + '?', g[2](a), [g[0](a), g[1](a)]); }
    function tb(g1) { t = tong(D); nhap(t / n, '<b>Trung bình</b> mỗi ' + (/^Lớp/.test(ten[0]) ? 'lớp' : /^Tổ/.test(ten[0]) ? 'tổ' : 'mục') + ' có bao nhiêu ' + cd.dv + '?', '(' + D.hang.map(function (h) { return so(h.so); }).join(' + ') + ') : ' + n + ' = ' + so(t / n) + ' (' + cd.dv + ').', [g1, 'Tổng là ' + so(t) + ', chia cho ' + n + '.']); }
    function tbDs(lo, hi, bc) { var ds, x; do { ds = khac(R, n, lo, hi, bc); x = ds.reduce(function (p, c) { return p + c; }, 0); } while (x % n); return ds; }
    if (cap === '1') {
      if (dang === 'demVach') { q.hinh = 'bang'; dat(khac(R, n, 4, 19, 1)); i = R.nguyen(0, n - 1); q.o = { an: i, khongVach: false }; q.i = i; a = D.hang[i]; var v5 = B.vach(a.so); nhap(a.so, 'Đếm vạch rồi cho biết có bao nhiêu ' + cd.cua(a.ten) + '.', (v5[0] ? v5[0] + ' nhóm 5 vạch là ' + v5[0] * 5 : '') + (v5[0] && v5[1] ? ', thêm ' + v5[1] + ' vạch lẻ là ' + a.so : v5[1] && !v5[0] ? 'Có ' + a.so + ' vạch' : '') + '.', ['Mỗi nhóm có vạch chéo là 5.', 'Đếm thêm 5 theo từng nhóm, rồi đếm các vạch lẻ.']); }
      else {
        var u = R.chon([1, 2, 5, 10]), max = 8; dat(khac(R, n, u, max * u, u % 2 || dang === 'tongTranh' ? u : R.nguyen(0, 2) ? u : u / 2)); q.hinh = 'tranh'; q.o = { donVi: u, bieu: cd.bieu }; var g0 = 'Mỗi hình biểu diễn ' + u + ' ' + cd.dv + '.';
        if (dang === 'docTranh') doc([function () { return g0; }, function (h) { var d = Math.floor(h.so / u); return 'Đếm số hình ở hàng ' + h.ten + (h.so % u ? '. Nửa hình là ' + u / 2 + ' ' + cd.dv : '') + '.'; }, function (h) { var d = Math.floor(h.so / u); return (d ? d + ' hình: ' + u + ' × ' + d + ' = ' + u * d : '') + (h.so % u ? (d ? '. Thêm nửa hình: ' + u * d + ' + ' + u / 2 + ' = ' + h.so : 'Nửa hình là ' + u / 2) : '') + ' (' + cd.dv + ').'; }]);
        else if (dang === 'nhatTranh') nhat(!!R.nguyen(0, 1)); else if (dang === 'honTranh') hon(g0 + ' Tìm số của từng hàng trước.'); else tatCa(g0 + ' Tìm số của từng hàng trước.');
      }
    } else if (cap === '2') {
      q.hinh = 'bang'; q.o = { khongVach: true }; var lo = R.chon([[10, 60, 1], [100, 400, 5], [20, 95, 1]]); dat(dang === 'tbBang' ? tbDs(lo[0], lo[1], lo[2]) : khac(R, n, lo[0], lo[1], lo[2]));
      if (dang === 'docBang') { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; chon(D.hang.map(function (h) { return h.ten; }), i, '<b>' + cd.nao + '</b> ' + cd.co + ' <b>' + so(a.so) + '</b> ' + cd.dt + '?', 'Số ' + so(a.so) + ' nằm ở hàng ' + a.ten + '.', ['Tìm số ' + so(a.so) + ' trong cột số.', 'Dóng ngang sang trái để đọc tên.']); }
      else if (dang === 'tongBang') tatCa('Đọc lần lượt từng số trong bảng.'); else if (dang === 'honBang') hon('Tìm hai số cần so sánh trong bảng.'); else if (dang === 'tbBang') tb('Tính tổng trước, rồi chia cho số mục.');
      else { var s1 = D.hang.slice().sort(function (x, y) { return x.so - y.so; }), giam = !!R.nguyen(0, 1); if (giam) s1.reverse(); var dg = s1.map(function (h) { return h.ten; }).join(', '), lc = [dg], tr, lan = 0; while (lc.length < 3 && lan++ < 99) { tr = R.tron(s1.slice()).map(function (h) { return h.ten; }).join(', '); if (lc.indexOf(tr) < 0) lc.push(tr); } chon(lc, 0, 'Xếp tên các mục theo số ' + cd.dv + ' <b>từ ' + (giam ? 'lớn đến bé' : 'bé đến lớn') + '</b>.', s1.map(function (h) { return so(h.so); }).join(giam ? ' > ' : ' < ') + '.', ['Tìm số ' + (giam ? 'lớn' : 'bé') + ' nhất: ' + so(s1[0].so) + '.', 'Tiếp theo là ' + so(s1[1].so) + '.']); q.cot = 1; }
    } else if (cap === '3') {
      var bc = R.chon([1, 2, 5, 10, 20, 50]), kh = 8, le2 = bc % 2 === 0 && R.nguyen(0, 1), dd; q.hinh = 'cot'; if (dang === 'tbCot') dd = tbDs(bc, kh * bc, bc); else dd = khac(R, n, bc, kh * bc, le2 ? bc / 2 : bc); dat(dd); q.o = { truc: { buoc: bc, dinh: Math.ceil(Math.max.apply(null, dd) / bc) * bc }, hienSo: false }; var g3 = 'Mỗi khoảng trên trục đứng là ' + bc + ' ' + cd.dv + '.';
      if (dang === 'docCot') doc([function (h) { return 'Từ đỉnh cột ' + h.ten + ' dóng ngang sang trục số.'; }, function (h) { return g3 + (h.so % bc ? ' Đỉnh cột nằm chính giữa hai vạch.' : ''); }, function (h) { return h.so % bc ? 'Đỉnh cột nằm giữa vạch ' + so(h.so - bc / 2) + ' và vạch ' + so(h.so + bc / 2) + ' nên là ' + so(h.so) + ' (' + cd.dv + ').' : 'Đỉnh cột ngang vạch ' + so(h.so) + '.'; }]);
      else if (dang === 'nhatCot') nhat(!!R.nguyen(0, 1)); else if (dang === 'honCot') hon(g3 + ' Đọc hai cột trước.'); else if (dang === 'tongCot') tatCa(g3 + ' Đọc từng cột trước.'); else if (dang === 'tbCot') tb(g3 + ' Đọc từng cột, tính tổng rồi chia.');
      else { var moc = R.nguyen(2, 6) * bc, lon = D.hang.filter(function (h) { return h.so > moc; }); nhap(lon.length, 'Có mấy mục có số ' + cd.dv + ' <b>nhiều hơn ' + so(moc) + '</b>?', lon.length ? 'Các cột cao hơn vạch ' + so(moc) + ': ' + lon.map(function (h) { return h.ten; }).join(', ') + '.' : 'Không có cột nào cao hơn vạch ' + so(moc) + '.', ['Tìm vạch ' + so(moc) + ' trên trục đứng, dóng ngang.', 'Đếm các cột cao hơn vạch đó.']); q.donVi = 'mục'; q.moc = moc; }
    } else if (cap === '4') {
      var pt, x, con; n = Math.min(n, 4); ten = ten.slice(0, n); do { pt = []; con = 100; for (x = 0; x < n - 1; x++) { t = R.nguyen(2, 10) * 5; pt.push(t); con -= t; } pt.push(con); } while (con < 10 || con > 60 || pt.some(function (p, k) { return pt.indexOf(p) !== k; }) || (dang === 'gapQuat' && !pt.some(function (p) { return pt.some(function (r) { return p > r && p % r; }); }))); dat(pt); q.hinh = 'quat'; q.o = { phanTram: pt }; q.pt = pt; var tg = R.chon([20, 40, 60, 80, 100, 200, 300, 400, 500]);
      if (dang === 'docQuat') { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; q.o.chuGiai = 'ten'; nhap(a.so, 'Số ' + cd.cua(a.ten) + ' chiếm bao nhiêu <b>phần trăm</b>?', 'Phần của ' + a.ten + ' ghi ' + a.so + '%.', ['Xem chú giải để biết ' + a.ten + ' là màu nào.', 'Đọc số ghi trên phần có màu đó.']); q.donVi = '%'; }
      else if (dang === 'conLai') { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; q.o.an = i; nhap(a.so, 'Phần ghi dấu <b>?</b> chiếm bao nhiêu phần trăm?', '100% − ' + pt.filter(function (p, k) { return k !== i; }).map(function (p) { return p + '%'; }).join(' − ') + ' = ' + a.so + '%.', ['Cả hình tròn là 100%.', 'Lấy 100% trừ các phần đã biết.']); q.donVi = '%'; }
      else if (dang === 'soTuPt') { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; q.tong = tg; nhap(tg * a.so / 100, 'Có tất cả <b>' + so(tg) + ' ' + cd.dv + '</b>. Hỏi có bao nhiêu ' + cd.cua(a.ten) + '?', so(tg) + ' × ' + a.so + ' : 100 = ' + so(tg * a.so / 100) + ' (' + cd.dv + ').', [a.ten + ' chiếm ' + a.so + '%.', 'Tìm ' + a.so + '% của ' + so(tg) + ': lấy ' + so(tg) + ' nhân ' + a.so + ' rồi chia 100.']); }
      else if (dang === 'tongTuPt') { i = R.nguyen(0, n - 1); a = D.hang[i]; q.i = i; q.tong = tg; q.biet = tg * a.so / 100; nhap(tg, 'Biết có <b>' + so(q.biet) + ' ' + cd.cua(a.ten) + '</b>. Hỏi có tất cả bao nhiêu ' + cd.dv + '?', so(q.biet) + ' : ' + a.so + ' × 100 = ' + so(tg) + ' (' + cd.dv + ').', [a.ten + ' chiếm ' + a.so + '% tổng số.', 'Lấy ' + so(q.biet) + ' chia ' + a.so + ' rồi nhân 100.']); }
      else { do { hai(); } while (a.so % b.so === 0); var r = B.rutGon(a.so, b.so), dg4 = r[0] + '/' + r[1], sai = [r[1] + '/' + r[0], (r[0] + 1) + '/' + r[1], r[0] + '/' + (r[1] + 1), (r[0] + 1) + '/' + (r[1] + 2)].filter(function (s) { var z = s.split('/'); return z[0] * r[1] !== z[1] * r[0]; }), l4 = [dg4]; sai.forEach(function (s) { if (l4.length < 4 && l4.indexOf(s) < 0) l4.push(s); }); chon(l4, 0, 'Tỉ số của số ' + cd.cua(a.ten) + ' và số ' + cd.cua(b.ten) + ' là bao nhiêu?', a.so + '/' + b.so + ' = ' + dg4 + '.', ['Hai phần chiếm ' + a.so + '% và ' + b.so + '%.', 'Viết ' + a.so + '/' + b.so + ' rồi rút gọn.']); q.cap2 = [a.so, b.so]; }
    } else {
      var hop, k5 = B.ketQua, T5; q.D = null; delete q.bieu; function hopNgau(ds) { return ds; }
      if (dang === 'chacChan') { var kh5 = R.nguyen(0, 2), c1 = R.nguyen(0, 2), c2 = (c1 + R.nguyen(1, 2)) % 3; hop = [0, 0, 0]; if (kh5 === 0) hop[c1] = R.nguyen(4, 8); else if (kh5 === 1) { hop[c1] = R.nguyen(1, 5); hop[c2] = R.nguyen(1, 5); } else { hop[c2] = R.nguyen(2, 5); hop[3 - c1 - c2] = R.nguyen(1, 4); } var m5 = B.MAU_BONG[c1][0].toLowerCase(); q.luaChon = ['Chắc chắn', 'Có thể', 'Không thể']; q.dung = kh5; q.cot = 3; q.mauHoi = c1; q.hoi = 'Không nhìn vào hộp, lấy ra 1 bóng. Bạn … lấy được <b>bóng ' + m5 + '</b>.'; q.giai = kh5 === 0 ? 'Trong hộp chỉ có bóng ' + m5 + ' nên chắc chắn lấy được bóng ' + m5 + '.' : kh5 === 1 ? 'Trong hộp có bóng ' + m5 + ' và bóng màu khác nên có thể lấy được bóng ' + m5 + '.' : 'Trong hộp không có bóng ' + m5 + ' nên không thể lấy được bóng ' + m5 + '.'; q.goiY = ['Trong hộp có bóng ' + m5 + ' không?', 'Trong hộp có bóng màu khác không?']; }
      else if (dang === 'deHon') { do { hop = [R.nguyen(1, 8), R.nguyen(1, 8), R.nguyen(0, 1) ? R.nguyen(1, 8) : 0]; } while (hop[0] === hop[1] || hop[0] === hop[2] || hop[1] === hop[2] || Math.max.apply(null, hop) < 3); var nh5 = !!R.nguyen(0, 1), co = [0, 1, 2].filter(function (z) { return hop[z]; }), dg5 = co.slice().sort(function (x, y) { return nh5 ? hop[y] - hop[x] : hop[x] - hop[y]; })[0]; q.nhieu = nh5; chon(co.map(function (z) { return 'Bóng ' + B.MAU_BONG[z][0].toLowerCase(); }), co.indexOf(dg5), 'Lấy ra 1 bóng. Bóng màu nào có khả năng lấy được <b>' + (nh5 ? 'cao' : 'thấp') + ' nhất</b>?', 'Bóng ' + B.MAU_BONG[dg5][0].toLowerCase() + ' có ' + hop[dg5] + ' quả, ' + (nh5 ? 'nhiều' : 'ít') + ' nhất trong hộp.', ['Đếm số bóng từng màu.', 'Màu có ' + (nh5 ? 'nhiều' : 'ít') + ' bóng nhất thì khả năng lấy được ' + (nh5 ? 'cao' : 'thấp') + ' nhất.']); if (co.length === 3) q.cot = 3; }
      else if (dang === 'demKq') { var tk = R.chon([['Gieo 1 xúc xắc. Mặt trên có thể là <b>mấy số khác nhau</b>?', 6, 'Mặt trên có thể là 1, 2, 3, 4, 5 hoặc 6: có 6 khả năng.', 'xuc'], ['Gieo 1 xúc xắc. Có mấy khả năng ra <b>số chẵn</b>?', 3, 'Các số chẵn là 2, 4, 6: có 3 khả năng.', 'xuc'], ['Gieo 1 xúc xắc. Có mấy khả năng ra số <b>lớn hơn 4</b>?', 2, 'Các số lớn hơn 4 là 5, 6: có 2 khả năng.', 'xuc'], ['Gieo 1 xúc xắc. Có mấy khả năng ra số <b>bé hơn 4</b>?', 3, 'Các số bé hơn 4 là 1, 2, 3: có 3 khả năng.', 'xuc'], ['Tung 1 đồng xu. Có mấy khả năng xảy ra?', 2, 'Có 2 khả năng: mặt sấp, mặt ngửa.', 'xu'], ['Gieo 2 xúc xắc. Tổng số chấm <b>lớn nhất</b> là bao nhiêu?', 12, 'Mỗi xúc xắc nhiều nhất 6 chấm: 6 + 6 = 12.', 'xuc2'], ['Gieo 2 xúc xắc. Tổng số chấm <b>bé nhất</b> là bao nhiêu?', 2, 'Mỗi xúc xắc ít nhất 1 chấm: 1 + 1 = 2.', 'xuc2'], ['Gieo 2 xúc xắc. Tổng số chấm có thể là <b>mấy số khác nhau</b>?', 11, 'Tổng có thể là mọi số từ 2 đến 12: có 11 số.', 'xuc2']]); q.hinh = tk[3]; q.dap = tk[1]; q.donVi = ''; q.hoi = tk[0]; q.giai = tk[2]; q.goiY = tk[3] === 'xu' ? ['Đồng xu có hai mặt.', 'Mỗi mặt là một khả năng.'] : ['Xúc xắc có 6 mặt, từ 1 đến 6 chấm.', tk[3] === 'xuc2' ? 'Xem tổng bé nhất và lớn nhất có thể là bao nhiêu.' : 'Viết ra các số phù hợp rồi đếm.']; }
      else if (dang === 'tiSoLan') { var xu = R.nguyen(0, 1), N5 = R.chon(xu ? [10, 20, 50] : [12, 20, 30]), kq, tn5 = k5(xu ? 'xu' : 'xuc').ten, c5; do { kq = B.nhieuLan(xu ? 'xu' : 'xuc', N5, R).dem; c5 = R.nguyen(0, tn5.length - 1); } while (!kq[c5] || kq[c5] === N5); q.D = { ten: (xu ? 'Tung đồng xu ' : 'Gieo xúc xắc ') + N5 + ' lần', dv: 'lần', hang: tn5.map(function (s, z) { return { ten: xu ? s : 'Mặt ' + s + ' chấm', so: kq[z] }; }) }; q.hinh = 'bang'; q.o = { khongVach: true }; q.i = c5; var dg6 = kq[c5] + '/' + N5, l6 = [dg6]; [(N5 - kq[c5]) + '/' + N5, N5 + '/' + kq[c5], kq[c5] + '/' + (N5 - kq[c5]), (kq[c5] + 1) + '/' + N5, (kq[c5] + 2) + '/' + N5].forEach(function (s) { var z = s.split('/'); if (l6.length < 4 && l6.every(function (y) { y = y.split('/'); return y[0] * z[1] !== y[1] * z[0]; })) l6.push(s); }); chon(l6, 0, 'Tỉ số của số lần ra <b>' + (xu ? tn5[c5].toLowerCase() : 'mặt ' + tn5[c5] + ' chấm') + '</b> và tổng số lần ' + (xu ? 'tung' : 'gieo') + ' là bao nhiêu?', 'Ra ' + kq[c5] + ' lần trong ' + N5 + ' lần: ' + dg6 + '.', ['Tổng số lần ' + (xu ? 'tung' : 'gieo') + ' là ' + N5 + '.', 'Viết số lần xảy ra ở tử số, tổng số lần ở mẫu số.']); }
      else { do { hop = [R.nguyen(1, 7), R.nguyen(1, 7), R.nguyen(0, 5)]; T5 = hop[0] + hop[1] + hop[2]; } while (T5 > 15); var c7 = R.chon([0, 1, 2].filter(function (z) { return hop[z]; })), m7 = B.MAU_BONG[c7][0].toLowerCase(), dg7 = hop[c7] + '/' + T5, l7 = [dg7]; [(T5 - hop[c7]) + '/' + T5, hop[c7] + '/' + (T5 - hop[c7]), T5 + '/' + hop[c7], (hop[c7] + 1) + '/' + T5, (hop[c7] + 2) + '/' + (T5 + 1)].forEach(function (s) { var z = s.split('/'); if (l7.length < 4 && l7.every(function (y) { y = y.split('/'); return y[0] * z[1] !== y[1] * z[0]; })) l7.push(s); }); q.mauHoi = c7; chon(l7, 0, 'Tỉ số của số <b>bóng ' + m7 + '</b> và tổng số bóng trong hộp là bao nhiêu?', 'Có ' + hop[c7] + ' bóng ' + m7 + ' trong ' + T5 + ' bóng: ' + dg7 + '.', ['Đếm tất cả số bóng: ' + T5 + '.', 'Đếm bóng ' + m7 + ' rồi viết vào tử số.']); }
      if (hop) { q.hinh = 'hop'; q.hop = hop; }
    }
    q.khoa = dang + '|' + (q.D ? q.D.hang.map(function (h) { return h.ten + h.so; }).join() : (q.hop || '').toString()) + '|' + q.hoi; return q;
  };

  if (typeof window !== 'undefined') window.TIBC = B; if (typeof module !== 'undefined' && module.exports) module.exports = B;
})();
