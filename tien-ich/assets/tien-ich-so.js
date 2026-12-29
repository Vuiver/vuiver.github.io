/* =====================================================================
   TIỆN ÍCH – SỐ HỌC CHÍNH XÁC VÀ ĐỌC SỐ (gochoctap.vn/tien-ich), 25/12/2026
   Mọi phép tính làm trên chuỗi chữ số, không dùng số thực, nên không có sai số kiểu 0,1 + 0,2.
   window.TISO:
     Số tự nhiên là chuỗi chữ số ('0', '125', …):  ss, cong, tru, nhan, chia, ucln, luyThua10
     Số thập phân là { am, n, k } = (−1 nếu am) × n × 10^(−k):  tp, tpSS, tpCong, tpTru, tpNhan, tpChia, tpLamTron
     Phân số là { am, t, m } luôn tối giản:  ps, psCong, psTru, psNhan, psChia, psSS, psTuTP, psRaTP
     docNhap(chuỗi người gõ)  → { am, ng, le, so } hoặc null (chấp nhận 1 234,5 · 1.234,5 · 3.5)
     nhom('1234567') → '1 234 567';  viet(số thập phân) → '1 234,5'
     doc('345207') → 'ba trăm bốn mươi lăm nghìn hai trăm linh bảy' (đúng luật mốt, tư, lăm, linh của sách)
     docTP('12', '305') → { chinh, khac }   lời đọc số thập phân
     hang('3405') → hàng, lớp, giá trị từng chữ số;  lamTron('3405', 2) → làm tròn đến hàng trăm
   Tệp không đụng tới giao diện nên chạy được cả trong Node để kiểm thử (tools/tien-ich/kiem).
   ===================================================================== */
(function (goc) {
  'use strict';
  var S = {};
  var KC = '\u00a0';   /* khoảng trắng không ngắt dòng dùng tách lớp chữ số */

  function lap(c, n) { var s = ''; while (n-- > 0) s += c; return s; }
  S.lap = lap;

  /* ---------------- Số tự nhiên dạng chuỗi ---------------- */
  function bo0(a) { a = String(a).replace(/^0+/, ''); return a || '0'; }
  function ss(a, b) {
    a = bo0(a); b = bo0(b);
    if (a.length !== b.length) return a.length < b.length ? -1 : 1;
    return a < b ? -1 : a > b ? 1 : 0;
  }
  function cong(a, b) {
    var i = a.length - 1, j = b.length - 1, nho = 0, kq = '';
    while (i >= 0 || j >= 0 || nho) {
      var t = (i >= 0 ? +a.charAt(i) : 0) + (j >= 0 ? +b.charAt(j) : 0) + nho;
      kq = (t % 10) + kq; nho = t > 9 ? 1 : 0; i--; j--;
    }
    return bo0(kq);
  }
  function tru(a, b) {   /* cần a ≥ b */
    var i = a.length - 1, j = b.length - 1, nho = 0, kq = '';
    while (i >= 0) {
      var t = +a.charAt(i) - (j >= 0 ? +b.charAt(j) : 0) - nho;
      if (t < 0) { t += 10; nho = 1; } else nho = 0;
      kq = t + kq; i--; j--;
    }
    return bo0(kq);
  }
  function nhan(a, b) {
    a = bo0(a); b = bo0(b);
    if (a === '0' || b === '0') return '0';
    var o = [], i, j, k;
    for (k = 0; k < a.length + b.length; k++) o.push(0);
    for (i = a.length - 1; i >= 0; i--) for (j = b.length - 1; j >= 0; j--) o[i + j + 1] += (+a.charAt(i)) * (+b.charAt(j));
    for (k = o.length - 1; k > 0; k--) { o[k - 1] += Math.floor(o[k] / 10); o[k] %= 10; }
    return bo0(o.join(''));
  }
  function chia(a, b) {   /* → { t: thương, d: dư } hoặc null khi chia cho 0 */
    a = bo0(a); b = bo0(b);
    if (b === '0') return null;
    var t = '', d = '0';
    for (var i = 0; i < a.length; i++) {
      d = bo0(d + a.charAt(i));
      var q = 0;
      while (ss(d, b) >= 0) { d = tru(d, b); q++; }
      t += q;
    }
    return { t: bo0(t), d: d };
  }
  function ucln(a, b) { a = bo0(a); b = bo0(b); while (b !== '0') { var r = chia(a, b).d; a = b; b = r; } return a; }
  function luyThua10(k) { return '1' + lap('0', k); }
  S.bo0 = bo0; S.ss = ss; S.cong = cong; S.tru = tru; S.nhan = nhan; S.chia = chia; S.ucln = ucln; S.luyThua10 = luyThua10;

  /* ---------------- Số thập phân { am, n, k } ---------------- */
  function tp(n, k, am) {
    n = bo0(n); k = k || 0;
    while (k > 0 && n.charAt(n.length - 1) === '0') { n = n.slice(0, -1) || '0'; k--; }
    if (n === '0') { k = 0; am = false; }
    return { am: !!am, n: n, k: k };
  }
  function canK(a, b) { var k = Math.max(a.k, b.k); return [bo0(a.n + lap('0', k - a.k)), bo0(b.n + lap('0', k - b.k)), k]; }
  function tpSS(a, b) {   /* có xét dấu */
    if (a.am !== b.am) return a.am ? -1 : 1;
    var c = canK(a, b), r = ss(c[0], c[1]);
    return a.am ? -r : r;
  }
  function tpCong(a, b) {
    var c = canK(a, b);
    if (a.am === b.am) return tp(cong(c[0], c[1]), c[2], a.am);
    var r = ss(c[0], c[1]);
    if (r === 0) return tp('0', 0, false);
    return r > 0 ? tp(tru(c[0], c[1]), c[2], a.am) : tp(tru(c[1], c[0]), c[2], b.am);
  }
  function tpDoi(a) { return tp(a.n, a.k, !a.am); }
  function tpTru(a, b) { return tpCong(a, tpDoi(b)); }
  function tpNhan(a, b) { return tp(nhan(a.n, b.n), a.k + b.k, a.am !== b.am); }
  /* chia lấy soLe chữ số thập phân ở thương (không làm tròn): a = b × t + d  (a, b ≥ 0, b > 0) */
  function tpChia(a, b, soLe) {
    var c = canK(a, b), q = chia(c[0] + lap('0', soLe), c[1]);
    if (!q) return null;
    return { t: tp(q.t, soLe, false), d: tp(q.d, c[2] + soLe, false) };
  }
  /* làm tròn số thập phân không âm đến soLe chữ số thập phân; trả về { kq, xet, len } */
  function tpLamTron(a, soLe) {
    if (a.k <= soLe) return { kq: tp(a.n, a.k, a.am), xet: null, len: false };
    var bo = a.k - soLe, n = lap('0', Math.max(0, bo + 1 - a.n.length)) + a.n, giu = n.slice(0, n.length - bo) || '0', xet = +n.charAt(n.length - bo);
    if (xet >= 5) giu = cong(giu, '1');
    return { kq: tp(giu, soLe, a.am), xet: xet, len: xet >= 5 };
  }
  S.tp = tp; S.tpSS = tpSS; S.tpCong = tpCong; S.tpTru = tpTru; S.tpNhan = tpNhan; S.tpChia = tpChia; S.tpDoi = tpDoi; S.tpLamTron = tpLamTron;

  /* ---------------- Phân số { am, t, m } luôn tối giản, m ≥ 1 ---------------- */
  function ps(t, m, am) {
    t = bo0(t); m = bo0(m);
    if (m === '0') return null;
    if (t === '0') return { am: false, t: '0', m: '1' };
    var g = ucln(t, m);
    if (g !== '1') { t = chia(t, g).t; m = chia(m, g).t; }
    return { am: !!am, t: t, m: m };
  }
  function psCong(a, b) {
    var x = nhan(a.t, b.m), y = nhan(b.t, a.m), m = nhan(a.m, b.m);
    if (a.am === b.am) return ps(cong(x, y), m, a.am);
    var r = ss(x, y);
    if (r === 0) return ps('0', '1', false);
    return r > 0 ? ps(tru(x, y), m, a.am) : ps(tru(y, x), m, b.am);
  }
  function psDoi(a) { return { am: a.t === '0' ? false : !a.am, t: a.t, m: a.m }; }
  function psTru(a, b) { return psCong(a, psDoi(b)); }
  function psNhan(a, b) { return ps(nhan(a.t, b.t), nhan(a.m, b.m), a.am !== b.am); }
  function psChia(a, b) { return b.t === '0' ? null : ps(nhan(a.t, b.m), nhan(a.m, b.t), a.am !== b.am); }
  function psSS(a, b) {
    if (a.am !== b.am) return a.am ? -1 : 1;
    var r = ss(nhan(a.t, b.m), nhan(b.t, a.m));
    return a.am ? -r : r;
  }
  function psTuTP(x) { return ps(x.n, luyThua10(x.k), x.am); }
  /* phân số → số thập phân hữu hạn (tối đa 12 chữ số thập phân), không được thì null */
  function psRaTP(p) {
    for (var k = 0; k <= 12; k++) {
      var q = chia(nhan(p.t, luyThua10(k)), p.m);
      if (q.d === '0') return tp(q.t, k, p.am);
    }
    return null;
  }
  S.ps = ps; S.psCong = psCong; S.psTru = psTru; S.psNhan = psNhan; S.psChia = psChia; S.psSS = psSS; S.psDoi = psDoi; S.psTuTP = psTuTP; S.psRaTP = psRaTP;

  /* ---------------- Đọc chuỗi người dùng gõ ---------------- */
  /* Dấu phẩy là dấu thập phân; dấu chấm hoặc khoảng trắng tách lớp ("1.234.567", "1 234 567");
     chỉ có một dấu chấm và không đúng kiểu tách lớp ("3.5", "12.75") thì hiểu là dấu thập phân.
     o.toiDaNg, o.toiDaLe: số chữ số tối đa của phần nguyên, phần thập phân (mặc định 15 và 6). */
  function docNhap(s, o) {
    o = o || {};
    s = String(s == null ? '' : s).replace(/[\s\u00a0\u2009\u202f]/g, '').replace(/[−–]/g, '-');
    var am = false;
    if (s.charAt(0) === '-') { am = true; s = s.slice(1); }
    if (!s) return null;
    var ng, le = '', kieu = 'tn', m;
    if (/^\d+$/.test(s)) ng = s;
    else if (s.indexOf(',') >= 0) {
      m = /^(\d{1,3}(?:\.\d{3})+|\d+),(\d+)$/.exec(s);
      if (!m) return null;
      ng = m[1].replace(/\./g, ''); le = m[2]; kieu = 'tp';
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) { ng = s.replace(/\./g, ''); kieu = 'nhom'; }
    else { m = /^(\d+)\.(\d+)$/.exec(s); if (!m) return null; ng = m[1]; le = m[2]; kieu = 'cham'; }
    ng = bo0(ng);
    if (ng.length > (o.toiDaNg || 15) || le.length > (o.toiDaLe == null ? 6 : o.toiDaLe)) return null;
    return { am: am, ng: ng, le: le, kieu: kieu, so: tp(ng + le, le.length, am) };
  }
  S.docNhap = docNhap;

  /* ---------------- Viết số kiểu Việt Nam ---------------- */
  function nhom(n, cach) {   /* tách lớp ba chữ số từ phải sang; số có đến 3 chữ số giữ nguyên */
    n = String(n);
    return n.length < 4 ? n : n.replace(/\B(?=(\d{3})+(?!\d))/g, cach == null ? KC : cach);
  }
  function tachTP(x) {   /* { am, n, k } → [phần nguyên, phần thập phân] dạng chuỗi */
    var n = lap('0', Math.max(0, x.k + 1 - x.n.length)) + x.n;
    return [bo0(n.slice(0, n.length - x.k)), x.k ? n.slice(n.length - x.k) : ''];
  }
  function viet(x, cach) {
    if (typeof x === 'string') return nhom(x, cach);
    var p = tachTP(x);
    return (x.am ? '−' : '') + nhom(p[0], cach) + (p[1] ? ',' + p[1] : '');
  }
  S.nhom = nhom; S.tachTP = tachTP; S.viet = viet; S.KC = KC;

  /* ---------------- Đọc số thành lời ---------------- */
  var CHU = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  S.CHU = CHU;
  /* ba chữ số 0–999; dayDu: đọc cả "không trăm" (dùng cho các lớp đứng sau lớp đầu tiên) */
  function docBa(n, dayDu) {
    var tr = Math.floor(n / 100), ch = Math.floor(n / 10) % 10, dv = n % 10, p = [];
    if (dayDu || tr > 0) p.push(CHU[tr] + ' trăm');
    if (ch === 0) { if (dv > 0) p.push((p.length ? 'linh ' : '') + CHU[dv]); }
    else if (ch === 1) p.push('mười' + (dv === 5 ? ' lăm' : dv > 0 ? ' ' + CHU[dv] : ''));
    else p.push(CHU[ch] + ' mươi' + (dv === 1 ? ' mốt' : dv === 4 ? ' tư' : dv === 5 ? ' lăm' : dv > 0 ? ' ' + CHU[dv] : ''));
    return p.join(' ');
  }
  function docDuoiTi(s, daCo) {   /* tối đa 9 chữ số; lớp bằng 0 thì bỏ qua như cách đọc trong sách */
    s = ('000000000' + s).slice(-9);
    var lop = [+s.slice(0, 3), +s.slice(3, 6), +s.slice(6, 9)], ten = [' triệu', ' nghìn', ''], p = [];
    for (var i = 0; i < 3; i++) {
      if (!lop[i]) continue;
      p.push(docBa(lop[i], daCo) + ten[i]); daCo = true;
    }
    return p.join(' ');
  }
  function doc(n) {   /* số tự nhiên đến 18 chữ số */
    n = bo0(n);
    if (n === '0') return 'không';
    if (n.length <= 9) return docDuoiTi(n, false);
    var tren = n.slice(0, -9), duoi = bo0(n.slice(-9));
    return doc(tren) + ' tỉ' + (duoi !== '0' ? ' ' + docDuoiTi(duoi, true) : '');
  }
  function hoaDau(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  /* phần thập phân: không có chữ số 0 đứng đầu thì đọc như số tự nhiên (2,35 → ba mươi lăm);
     có chữ số 0 đứng đầu: hai chữ số đọc "không bảy", ba chữ số đọc "không trăm linh năm", "không trăm hai mươi bảy" */
  function docLe(le) {
    if (le.charAt(0) !== '0') return doc(le);
    if (/^0+$/.test(le)) return le.split('').map(function () { return 'không'; }).join(' ');
    if (le.length === 2) return 'không ' + CHU[+le.charAt(1)];
    if (le.length === 3) return docBa(+le, true);
    var m = /^(0+)(\d+)$/.exec(le);
    return m[1].split('').map(function () { return 'không'; }).join(' ') + ' ' + doc(m[2]);
  }
  function docTungChuSo(le) { return le.split('').map(function (c) { return CHU[+c]; }).join(' '); }
  /* ng: phần nguyên, le: phần thập phân đúng như đã viết ('305', '80', '05') → { chinh, khac: [..] } */
  function docTP(ng, le) {
    var dau = doc(ng);
    if (!le) return { chinh: dau, khac: [] };
    var chinh = dau + ' phẩy ' + docLe(le), khac = [];
    if (le.charAt(0) === '0' && le.length >= 2) { var k = dau + ' phẩy ' + docTungChuSo(le); if (k !== chinh) khac.push(k); }
    return { chinh: chinh, khac: khac };
  }
  S.docBa = docBa; S.doc = doc; S.docLe = docLe; S.docTP = docTP; S.docTungChuSo = docTungChuSo; S.hoaDau = hoaDau;

  /* ---------------- Hàng, lớp, giá trị chữ số ---------------- */
  var TEN_HANG = ['đơn vị', 'chục', 'trăm', 'nghìn', 'chục nghìn', 'trăm nghìn', 'triệu', 'chục triệu', 'trăm triệu', 'tỉ', 'chục tỉ', 'trăm tỉ', 'nghìn tỉ', 'chục nghìn tỉ', 'trăm nghìn tỉ'];
  var TEN_LOP = ['đơn vị', 'nghìn', 'triệu', 'tỉ', 'nghìn tỉ'];
  var TEN_HANG_LE = ['phần mười', 'phần trăm', 'phần nghìn', 'phần mười nghìn', 'phần trăm nghìn', 'phần triệu'];
  S.TEN_HANG = TEN_HANG; S.TEN_LOP = TEN_LOP; S.TEN_HANG_LE = TEN_HANG_LE;
  /* số tự nhiên → mảng từ trái sang: { cs, vt (0 = đơn vị), hang, lop, gt (giá trị, chuỗi) } */
  function hang(n) {
    n = bo0(n);
    var kq = [];
    for (var i = 0; i < n.length; i++) {
      var vt = n.length - 1 - i;
      kq.push({ cs: n.charAt(i), vt: vt, hang: TEN_HANG[vt] || '', lop: TEN_LOP[Math.floor(vt / 3)] || '', gt: n.charAt(i) === '0' ? '0' : n.charAt(i) + lap('0', vt) });
    }
    return kq;
  }
  /* phần thập phân → mảng: { cs, vt (1 = phần mười), hang } */
  function hangLe(le) {
    var kq = [];
    for (var i = 0; i < le.length; i++) kq.push({ cs: le.charAt(i), vt: i + 1, hang: TEN_HANG_LE[i] || '' });
    return kq;
  }
  /* làm tròn số tự nhiên đến hàng vt (1 = chục, 2 = trăm, …) → { kq, xet (chữ số đem so với 5), len } */
  function lamTron(n, vt) {
    n = bo0(n);
    var s = lap('0', Math.max(0, vt + 1 - n.length)) + n, giu = s.slice(0, s.length - vt), xet = +s.charAt(s.length - vt);
    if (xet >= 5) giu = cong(giu, '1');
    return { kq: bo0(giu + lap('0', vt)), xet: xet, len: xet >= 5 };
  }
  S.hang = hang; S.hangLe = hangLe; S.lamTron = lamTron;

  /* ---------------- Số ngẫu nhiên có hạt giống (để đề in lặp lại được) ---------------- */
  S.ngau = function (hat) {
    var h = (hat >>> 0) || 1;
    function f() { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return ((h >>> 8) & 0xffffff) / 16777216; }
    f.nguyen = function (a, b) { return a + Math.floor(f() * (b - a + 1)); };
    f.chon = function (ds) { return ds[Math.floor(f() * ds.length)]; };
    f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(f() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    return f;
  };

  goc.TISO = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
