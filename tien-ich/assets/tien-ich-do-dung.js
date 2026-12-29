/* =====================================================================
   TIỆN ÍCH – ĐỒ DÙNG TOÁN ẢO: phần lõi (cc53), 27/12/2026
   Không đụng tới DOM, chạy được trong Node (kiem/kiem_do_dung.py). window.TIDD:
   Bàn "hàng" (que tính, khối): danh sách vật [{ id, h: 't' trăm | 'c' chục | 'd' đơn vị, n: nhóm 0 | 1, m: màu 'a' | 'b' }]
     them(ds, h, n, m) · bot(ds, h, n) · bo(ds, id) · gop10(ds, h) đổi 10 vật hàng h thành 1 vật hàng trên · tach10(ds, h | id) đổi 1 vật thành 10 vật hàng dưới
     dem(ds, n) → { t, c, d } · giaTri(ds, n) · tuSo(số, hai hàng?, n, m)
   Bàn "khung 10": danh sách chấm [{ id, o: ô 0–19, m }]
   Bài mẫu: MUC (5 mức), DANG, hopLe(dạng, a, b), chonSo(dạng, R), buoc(dạng, a, b) → [{ ban: 'khung' | 'hang' | 'thanh', …trạng thái, loi, tinh }]
     Vật giữ nguyên id qua các bước nên giao diện trượt từng vật từ chỗ cũ sang chỗ mới.
   Thử sức: CAP (5 cấp), taoCau(cấp, thứ tự, R)
   ===================================================================== */
(function (goc) {
  'use strict';
  var D = {}, dem0 = 0;
  D.TREN = { d: 'c', c: 't' }; D.DUOI = { t: 'c', c: 'd' }; D.GIA = { t: 100, c: 10, d: 1 }; D.TEN = { t: 'trăm', c: 'chục', d: 'đơn vị' };
  D.TOI_DA = { t: 9, c: 20, d: 20 };
  function moi(h, n, m) { return { id: 'v' + (++dem0), h: h, n: n || 0, m: m || 'a' }; }
  D.chep = function (ds) { return ds.map(function (v) { var r = {}; for (var k in v) r[k] = v[k]; return r; }); };
  D.dem = function (ds, n) { var r = { t: 0, c: 0, d: 0 }; ds.forEach(function (v) { if (n == null || v.n === n) r[v.h]++; }); return r; };
  D.giaTri = function (ds, n) { var r = D.dem(ds, n); return r.t * 100 + r.c * 10 + r.d; };
  D.them = function (ds, h, n, m) { if (D.dem(ds)[h] >= D.TOI_DA[h]) return null; return ds.concat([moi(h, n, m)]); };
  D.bot = function (ds, h, n) { for (var i = ds.length - 1; i >= 0; i--) if (ds[i].h === h && (n == null || ds[i].n === n)) return ds.slice(0, i).concat(ds.slice(i + 1)); return null; };
  D.bo = function (ds, id) { var r = ds.filter(function (v) { return v.id !== id; }); return r.length === ds.length ? null : r; };
  D.gop10 = function (ds, h) {   /* 10 vật cuối của hàng h → 1 vật hàng trên; vật mới nhớ 10 vật đã gộp (tu) để giao diện vẽ chúng chụm lại */
    var tr = D.TREN[h]; if (!tr || D.dem(ds)[h] < 10 || D.dem(ds)[tr] >= D.TOI_DA[tr]) return null;
    var lay = ds.filter(function (v) { return v.h === h; }).slice(0, 10), v = moi(tr, 0, lay[0].m); v.tu = lay.map(function (x) { return x.id; });
    return ds.filter(function (x) { return lay.indexOf(x) < 0; }).concat([v]);
  };
  D.tach10 = function (ds, x) {   /* x: hàng ('t', 'c') hoặc id của vật */
    var v = null, i; for (i = ds.length - 1; i >= 0 && !v; i--) if (ds[i].id === x || ds[i].h === x) v = ds[i];
    if (!v || !D.DUOI[v.h]) return null; var du = D.DUOI[v.h]; if (D.dem(ds)[du] + 10 > D.TOI_DA[du]) return null;
    var r = ds.filter(function (y) { return y !== v; }); for (i = 0; i < 10; i++) { var y = moi(du, v.n, v.m); y.tu = [v.id]; r.push(y); } return r;
  };
  D.tuSo = function (so, n, m) { var r = [], t = Math.floor(so / 100), c = Math.floor(so / 10) % 10, d = so % 10, i; for (i = 0; i < t; i++) r.push(moi('t', n, m)); for (i = 0; i < c; i++) r.push(moi('c', n, m)); for (i = 0; i < d; i++) r.push(moi('d', n, m)); return r; };
  D.docHang = function (so, hang) { var p = [], t = Math.floor(so / 100), c = Math.floor(so / 10) % 10, d = so % 10; if (t || hang === 3) p.push(t + ' trăm'); if (c || t || hang >= 2) p.push(c + ' chục'); p.push(d + ' đơn vị'); return p.join(', '); };
  D.vietTong = function (so) { var p = [], t = Math.floor(so / 100) * 100, c = Math.floor(so / 10) % 10 * 10, d = so % 10; if (t) p.push(t); if (c) p.push(c); if (d || !p.length) p.push(d); return p.join(' + '); };

  /* ---------- khung 10 ---------- */
  D.chams = function (ds) { return ds.map(function (x) { return { id: 'k' + (++dem0), o: x[0], m: x[1] }; }); };
  D.day = function (n, tu, m) { var r = []; for (var i = 0; i < n; i++) r.push([(tu || 0) + i, m || 'a']); return D.chams(r); };
  D.oTrong = function (ds, tu, den) { var co = {}; ds.forEach(function (x) { co[x.o] = 1; }); for (var i = tu || 0; i < (den || 20); i++) if (!co[i]) return i; return -1; };

  /* ---------- 5 mức bài mẫu ---------- */
  D.MUC = [
    { ten: 'Mức 1', phu: 'Tách, gộp số đến 10', dang: ['tach', 'du10'] }, { ten: 'Mức 2', phu: 'Cộng, trừ qua 10', dang: ['cong20', 'tru20'] },
    { ten: 'Mức 3', phu: 'Cộng, trừ có nhớ đến 100', dang: ['cong100', 'tru100'] }, { ten: 'Mức 4', phu: 'Cộng, trừ có nhớ đến 1000', dang: ['cong1000', 'tru1000'] },
    { ten: 'Mức 5', phu: 'Phân số bằng nhau', dang: ['bangnhau'] }
  ];
  D.DANG = {
    tach: { ten: 'Tách số', dau: 'gồm', nhanA: 'Số', nhanB: 'Phần thứ nhất' }, du10: { ten: 'Thêm cho đủ 10', nhanA: 'Đang có', mot: 1 },
    cong20: { ten: 'Cộng qua 10', dau: '+', nhanA: 'Số thứ nhất', nhanB: 'Số thứ hai' }, tru20: { ten: 'Trừ qua 10', dau: '−', nhanA: 'Số bị trừ', nhanB: 'Số trừ' },
    cong100: { ten: 'Cộng có nhớ', dau: '+', nhanA: 'Số thứ nhất', nhanB: 'Số thứ hai' }, tru100: { ten: 'Trừ có nhớ', dau: '−', nhanA: 'Số bị trừ', nhanB: 'Số trừ' },
    cong1000: { ten: 'Cộng có nhớ', dau: '+', nhanA: 'Số thứ nhất', nhanB: 'Số thứ hai' }, tru1000: { ten: 'Trừ có nhớ', dau: '−', nhanA: 'Số bị trừ', nhanB: 'Số trừ' },
    bangnhau: { ten: 'Phân số bằng nhau', nhanA: 'Tử số', nhanB: 'Mẫu số', nhanC: 'Chia mỗi phần thành' }
  };
  function ng(x) { return typeof x === 'number' && isFinite(x) && Math.floor(x) === x; }
  /* '' khi dùng được, còn lại là câu báo cho người dùng */
  D.hopLe = function (d, a, b, c) {
    if (!ng(a) || (!D.DANG[d].mot && !ng(b))) return 'Điền số tự nhiên vào các ô.';
    if (d === 'tach') return a < 2 || a > 10 ? 'Số cần tách từ 2 đến 10.' : b < 1 || b >= a ? 'Phần thứ nhất từ 1 đến ' + (a - 1) + '.' : '';
    if (d === 'du10') return a < 1 || a > 9 ? 'Số đang có từ 1 đến 9.' : '';
    if (d === 'cong20') return a < 2 || a > 9 || b < 2 || b > 9 ? 'Mỗi số hạng từ 2 đến 9.' : a + b <= 10 ? 'Chọn hai số có tổng lớn hơn 10.' : '';
    if (d === 'tru20') return a < 11 || a > 18 ? 'Số bị trừ từ 11 đến 18.' : b < 2 || b > 9 ? 'Số trừ từ 2 đến 9.' : b <= a - 10 ? 'Chọn số trừ lớn hơn ' + (a - 10) + ' để phải trừ qua 10.' : '';
    if (d === 'cong100') return a < 1 || b < 1 || a > 98 || b > 98 ? 'Mỗi số hạng từ 1 đến 98.' : a + b > 99 ? 'Tổng không quá 99.' : a % 10 + b % 10 < 10 ? 'Chọn hai số mà cộng hàng đơn vị được từ 10 trở lên.' : '';
    if (d === 'tru100') return a < 11 || a > 99 ? 'Số bị trừ từ 11 đến 99.' : b < 1 || b >= a ? 'Số trừ phải bé hơn số bị trừ.' : a % 10 >= b % 10 ? 'Chọn số trừ có hàng đơn vị lớn hơn hàng đơn vị của số bị trừ.' : '';
    if (d === 'cong1000') return a < 10 || b < 1 || a > 989 || b > 989 ? 'Số hạng thứ nhất từ 10, số hạng thứ hai từ 1, đều không quá 989.' : a + b > 999 ? 'Tổng không quá 999.' : a % 10 + b % 10 < 10 && a % 100 + b % 100 < 100 ? 'Chọn hai số có nhớ ở hàng đơn vị hoặc hàng chục.' : '';
    if (d === 'tru1000') return a < 100 || a > 999 ? 'Số bị trừ từ 100 đến 999.' : b < 1 || b >= a ? 'Số trừ phải bé hơn số bị trừ.' : a % 10 >= b % 10 && a % 100 >= b % 100 ? 'Chọn hai số có nhớ ở hàng đơn vị hoặc hàng chục.' : '';
    if (d === 'bangnhau') return b < 2 || b > 6 ? 'Mẫu số từ 2 đến 6.' : a < 1 || a >= b ? 'Tử số từ 1 đến ' + (b - 1) + '.' : !ng(c) || c < 2 || b * c > 12 ? 'Chia mỗi phần thành 2 đến ' + Math.floor(12 / b) + ' phần nhỏ.' : '';
    return 'Dạng lạ';
  };
  D.chonSo = function (d, R) {
    var a, b, c, lan = 0;
    while (lan++ < 2000) {
      if (d === 'tach') { a = R.nguyen(4, 10); b = R.nguyen(1, a - 1); } else if (d === 'du10') { a = R.nguyen(2, 9); b = 0; } else if (d === 'cong20') { a = R.nguyen(6, 9); b = R.nguyen(3, 9); } else if (d === 'tru20') { a = R.nguyen(11, 17); b = R.nguyen(3, 9); }
      else if (d === 'cong100') { a = R.nguyen(14, 69); b = R.nguyen(5, 59); } else if (d === 'tru100') { a = R.nguyen(23, 95); b = R.nguyen(6, 68); } else if (d === 'cong1000') { a = R.nguyen(115, 588); b = R.nguyen(35, 390); } else if (d === 'tru1000') { a = R.nguyen(210, 935); b = R.nguyen(35, 680); }
      else { b = R.nguyen(2, 5); a = R.nguyen(1, b - 1); c = R.nguyen(2, Math.floor(12 / b)); }
      if (!D.hopLe(d, a, b, c)) return [a, b, c];
    }
    return null;
  };

  function congHang(a, b) {   /* cộng bằng khối hoặc que tính: gộp đơn vị, đổi 10, gộp chục, đổi 10, gộp trăm */
    var B = [], ds = D.tuSo(a, 0, 'a').concat(D.tuSo(b, 1, 'b')), x = D.dem(ds, 0), y = D.dem(ds, 1), nhoC = 0, nhoT = 0, kq = a + b, ba = a > 99 || b > 99 || kq > 99;
    function them(loi, tinh) { B.push({ ban: 'hang', ds: D.chep(ds), hai: ds.some(function (v) { return v.n === 1; }), loi: loi, tinh: tinh || '' }); }
    function gop(h) { ds = D.chep(ds).map(function (v) { if (v.h === h) v.n = 0; return v; }); }
    them('Bày ' + a + ' ở hàng trên, ' + b + ' ở hàng dưới: ' + D.docHang(a) + '; ' + D.docHang(b) + '.', a + ' + ' + b);
    var dv = x.d + y.d; gop('d'); them('Gộp hàng đơn vị: ' + x.d + ' + ' + y.d + ' = ' + dv + '.' + (dv >= 10 ? ' Có ' + (dv === 10 ? 'đủ' : 'hơn') + ' 10 đơn vị.' : ''), x.d + ' + ' + y.d + ' = ' + dv);
    if (dv >= 10) { ds = D.gop10(ds, 'd'); nhoC = 1; them('Đổi 10 đơn vị thành 1 chục. Hàng đơn vị còn ' + (dv - 10) + ', nhớ 1 sang hàng chục.', 'viết ' + (dv - 10) + ', nhớ 1'); }
    var c = x.c + y.c + nhoC; if (x.c + y.c || nhoC) { gop('c'); them('Gộp hàng chục: ' + [x.c, y.c].join(' + ') + (nhoC ? ' + 1' : '') + ' = ' + c + ' chục.' + (c >= 10 ? ' Có ' + (c === 10 ? 'đủ' : 'hơn') + ' 10 chục.' : ''), x.c + ' + ' + y.c + (nhoC ? ' + 1' : '') + ' = ' + c); }
    if (c >= 10) { ds = D.gop10(ds, 'c'); nhoT = 1; them('Đổi 10 chục thành 1 trăm. Hàng chục còn ' + (c - 10) + ', nhớ 1 sang hàng trăm.', 'viết ' + (c - 10) + ', nhớ 1'); }
    if (ba) { gop('t'); them('Gộp hàng trăm: ' + x.t + ' + ' + y.t + (nhoT ? ' + 1' : '') + ' = ' + (x.t + y.t + nhoT) + ' trăm.', x.t + ' + ' + y.t + (nhoT ? ' + 1' : '') + ' = ' + (x.t + y.t + nhoT)); }
    them('Đếm lại: ' + D.docHang(kq) + '. Vậy ' + a + ' + ' + b + ' = ' + kq + '.', a + ' + ' + b + ' = ' + kq); return B;
  }
  function truHang(a, b) {   /* trừ: thiếu thì tách 1 vật hàng trên thành 10 rồi bớt */
    var B = [], ds = D.tuSo(a, 0, 'a'), s = D.dem(ds), t = { t: Math.floor(b / 100), c: Math.floor(b / 10) % 10, d: b % 10 }, kq = a - b, ba = a > 99;
    function them(loi, tinh) { B.push({ ban: 'hang', ds: D.chep(ds), hai: false, loi: loi, tinh: tinh || '' }); }
    function bot(h, k) { for (var i = 0; i < k; i++) ds = D.bot(ds, h); }
    them('Bày ' + a + ': ' + D.docHang(a) + '. Cần bớt ' + b + ': ' + D.docHang(b) + '.', a + ' − ' + b);
    if (s.d < t.d) {
      if (!s.c) { ds = D.tach10(ds, 't'); them('Có ' + s.d + ' đơn vị, chưa đủ để bớt ' + t.d + '. Hàng chục đang là 0 nên tách 1 trăm thành 10 chục.', '1 trăm = 10 chục'); s = D.dem(ds); }
      ds = D.tach10(ds, 'c'); them('Có ' + s.d + ' đơn vị, chưa đủ để bớt ' + t.d + '. Tách 1 chục thành 10 đơn vị, được ' + (s.d + 10) + ' đơn vị.', s.d + ' + 10 = ' + (s.d + 10)); s = D.dem(ds);
    }
    bot('d', t.d); them(t.d ? 'Bớt ' + t.d + ' đơn vị: ' + s.d + ' − ' + t.d + ' = ' + (s.d - t.d) + '.' : 'Không bớt đơn vị nào, hàng đơn vị giữ nguyên ' + s.d + '.', s.d + ' − ' + t.d + ' = ' + (s.d - t.d)); s = D.dem(ds);
    if (s.c < t.c) { ds = D.tach10(ds, 't'); them('Có ' + s.c + ' chục, chưa đủ để bớt ' + t.c + ' chục. Tách 1 trăm thành 10 chục, được ' + (s.c + 10) + ' chục.', s.c + ' + 10 = ' + (s.c + 10)); s = D.dem(ds); }
    if (t.c) { bot('c', t.c); them('Bớt ' + t.c + ' chục: ' + s.c + ' − ' + t.c + ' = ' + (s.c - t.c) + ' chục.', s.c + ' − ' + t.c + ' = ' + (s.c - t.c)); s = D.dem(ds); }
    if (ba && t.t) { bot('t', t.t); them('Bớt ' + t.t + ' trăm: ' + s.t + ' − ' + t.t + ' = ' + (s.t - t.t) + ' trăm.', s.t + ' − ' + t.t + ' = ' + (s.t - t.t)); }
    them('Còn lại ' + D.docHang(kq) + '. Vậy ' + a + ' − ' + b + ' = ' + kq + '.', a + ' − ' + b + ' = ' + kq); return B;
  }
  function khungBuoc(d, a, b) {
    var B = [], ds, r, i; function them(loi, tinh, hai) { B.push({ ban: 'khung', ds: D.chep(ds), hai: hai, loi: loi, tinh: tinh || '' }); }
    if (d === 'tach') {
      r = a - b; ds = D.day(a, 0, 'a'); them('Đặt ' + a + ' chấm tròn vào khung.', String(a)); for (i = 0; i < b; i++) ds[i].m = 'b'; them('Tô ' + b + ' chấm sang màu xanh.', b + ' xanh'); them('Còn ' + r + ' chấm màu đỏ. ' + a + ' gồm ' + b + ' và ' + r + '.', a + ' gồm ' + b + ' và ' + r);
      them('Gộp lại: ' + b + ' + ' + r + ' = ' + a + '. Đổi chỗ hai phần: ' + r + ' + ' + b + ' = ' + a + '.', b + ' + ' + r + ' = ' + a);
    } else if (d === 'du10') {
      ds = D.day(a, 0, 'a'); them('Khung có 10 ô. Đang có ' + a + ' chấm tròn.', String(a)); r = 10 - a; them('Đếm ô trống: còn ' + r + ' ô.', '10 gồm ' + a + ' và ?'); ds = ds.concat(D.day(r, a, 'b')); them('Đặt thêm ' + r + ' chấm thì đủ 10. Vậy ' + a + ' + ' + r + ' = 10.', a + ' + ' + r + ' = 10');
    } else if (d === 'cong20') {
      ds = D.day(a, 0, 'a').concat(D.day(b, 10, 'b')); r = 10 - a; them('Khung thứ nhất có ' + a + ' chấm, khung thứ hai có ' + b + ' chấm.', a + ' + ' + b, 1); them('Khung thứ nhất còn ' + r + ' ô trống. Tách ' + b + ' thành ' + r + ' và ' + (b - r) + '.', b + ' gồm ' + r + ' và ' + (b - r), 1);
      ds = D.chep(ds); for (i = 0; i < r; i++) ds[a + b - 1 - i].o = a + i; them('Chuyển ' + r + ' chấm sang cho đủ 10: ' + a + ' + ' + r + ' = 10.', a + ' + ' + r + ' = 10', 1); them('Còn ' + (b - r) + ' chấm ở khung thứ hai: 10 + ' + (b - r) + ' = ' + (a + b) + '. Vậy ' + a + ' + ' + b + ' = ' + (a + b) + '.', a + ' + ' + b + ' = ' + (a + b), 1);
    } else {
      var le = a - 10; ds = D.day(a, 0, 'a'); them(a + ' gồm 10 và ' + le + ': đầy khung thứ nhất, khung thứ hai có ' + le + ' chấm.', a + ' − ' + b, 1); them('Tách ' + b + ' thành ' + le + ' và ' + (b - le) + '.', b + ' gồm ' + le + ' và ' + (b - le), 1);
      ds = ds.slice(0, 10); them('Bớt ' + le + ' chấm ở khung thứ hai: ' + a + ' − ' + le + ' = 10.', a + ' − ' + le + ' = 10', 1); ds = ds.slice(0, 10 - (b - le)); them('Bớt tiếp ' + (b - le) + ' chấm: 10 − ' + (b - le) + ' = ' + (a - b) + '. Vậy ' + a + ' − ' + b + ' = ' + (a - b) + '.', a + ' − ' + b + ' = ' + (a - b), 1);
    }
    return B;
  }
  D.buoc = function (d, a, b, c) {
    if (D.hopLe(d, a, b, c)) return [];
    if (d === 'cong100' || d === 'cong1000') return congHang(a, b); if (d === 'tru100' || d === 'tru1000') return truHang(a, b); if (d !== 'bangnhau') return khungBuoc(d, a, b);
    var P = function (t, m) { return t + '/' + m; }, B = [{ ban: 'thanh', hang: [{ m: 1, to: 0 }], loi: 'Đây là 1 thanh, coi là 1 đơn vị.', tinh: '1' }];
    B.push({ ban: 'thanh', hang: [{ m: 1, to: 0 }, { m: b, to: 0 }], loi: 'Chia thanh thành ' + b + ' phần bằng nhau, mỗi phần là ' + P(1, b) + ' thanh.', tinh: P(1, b) });
    B.push({ ban: 'thanh', hang: [{ m: 1, to: 0 }, { m: b, to: a }], loi: 'Tô ' + a + ' phần, được ' + P(a, b) + ' thanh.', tinh: P(a, b) });
    B.push({ ban: 'thanh', hang: [{ m: 1, to: 0 }, { m: b, to: a }, { m: b * c, to: a * c }], vach: [a, b], loi: 'Chia mỗi phần thành ' + c + ' phần nhỏ. Cả thanh có ' + b * c + ' phần nhỏ, đã tô ' + a * c + ' phần nhỏ.', tinh: P(a * c, b * c) });
    B.push({ ban: 'thanh', hang: [{ m: 1, to: 0 }, { m: b, to: a }, { m: b * c, to: a * c }], vach: [a, b], loi: 'Hai phần tô dài bằng nhau. Vậy ' + P(a, b) + ' = ' + P(a * c, b * c) + ': nhân cả tử số và mẫu số với ' + c + '.', tinh: P(a, b) + ' = ' + P(a * c, b * c) }); return B;
  };

  /* ---------- tia số ---------- */
  D.TIA = [[0, 10, 1], [0, 20, 1], [0, 50, 5], [0, 100, 10], [0, 1000, 100]];   /* từ, đến, khoảng ghi số */
  /* ---------- bảng 100: các số cách đều, bắt đầu từ `tu` ---------- */
  D.cachDeu = function (tu, buoc) { var r = []; for (var i = tu; i <= 100; i += buoc) r.push(i); return r; };
  /* ---------- thanh phân số: các phân số bằng t/m với mẫu trong danh sách ---------- */
  D.MAU = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  D.bangNhau = function (t, m) { return D.MAU.filter(function (x) { return x * t % m === 0; }).map(function (x) { return [x * t / m, x]; }); };
  function ucln(a, b) { while (b) { var c = a % b; a = b; b = c; } return a; }

  /* ---------- thử sức ---------- */
  D.CAP = [{ id: '1', ten: 'Cấp 1', phu: 'Khung 10, số đến 20' }, { id: '2', ten: 'Cấp 2', phu: 'Chục và đơn vị' }, { id: '3', ten: 'Cấp 3', phu: 'Cộng, trừ có nhớ trong 100' }, { id: '4', ten: 'Cấp 4', phu: 'Trăm, chục, đơn vị' }, { id: '5', ten: 'Cấp 5', phu: 'Phân số trên thanh' }];
  var DC = { 1: ['datKhung', 'demKhung', 'du10', 'congKhung'], 2: ['xepQue', 'demQue', 'doiQue', 'demQue'], 3: ['congQue', 'truQue'], 4: ['xepKhoi', 'demKhoi', 'doiKhoi', 'congKhoi'], 5: ['toThanh', 'docThanh', 'bangThanh', 'soThanh'] };
  D.DANG_CAU = DC;
  /* câu: { dang, hoi, ban, ds | hang, lam: true nếu trả lời bằng thao tác, dich: giá trị bàn cần đạt, dap: đáp số phải điền, luaChon, dung, giai, goiY, khoa } */
  D.taoCau = function (cap, thu, R) {
    var ds = DC[cap], d = ds[thu % ds.length], q = { cap: String(cap), dang: d, lam: false }, a, b, k, x;
    if (d === 'datKhung') { a = thu < 5 ? R.nguyen(4, 10) : R.nguyen(11, 20); q.ban = 'khung'; q.hai = a > 10; q.ds = []; q.lam = true; q.dich = a; q.hoi = 'Đặt <b>' + a + ' chấm tròn</b> vào khung'; q.giai = a > 10 ? a + ' gồm 10 và ' + (a - 10) + ': đầy một khung và thêm ' + (a - 10) + ' chấm.' : a === 10 ? '10 chấm là vừa đầy khung.' : a + ' chấm, còn ' + (10 - a) + ' ô trống trong khung 10.'; q.goiY = ['Bấm vào ô trống để đặt một chấm, bấm vào chấm để lấy ra.', 'Mỗi hàng có 5 ô, đầy một khung là 10.']; q.khoa = d + a; }
    else if (d === 'demKhung') { a = thu < 5 ? R.nguyen(5, 10) : R.nguyen(11, 19); q.ban = 'khung'; q.hai = a > 10; q.ds = D.day(a, 0, 'a'); q.hoi = 'Trong khung có bao nhiêu chấm tròn?'; q.dap = a; q.giai = a > 10 ? 'Khung thứ nhất đầy là 10, thêm ' + (a - 10) + ' là ' + a + '.' : a === 10 ? 'Khung đầy là 10.' : 'Một khung 10 ô còn ' + (10 - a) + ' ô trống, vậy có ' + a + ' chấm.'; q.goiY = ['Mỗi hàng đầy có 5 chấm.', a > 10 ? 'Khung thứ nhất đầy là 10. Đếm tiếp từ 11.' : 'Đếm số ô trống rồi lấy 10 trừ đi.']; q.khoa = d + a; }
    else if (d === 'du10') { a = R.nguyen(1, 9); q.ban = 'khung'; q.ds = D.day(a, 0, 'a'); q.co = a; q.lam = true; q.dich = 10; q.hoi = 'Khung có ' + a + ' chấm. Đặt thêm cho <b>đủ 10</b>'; q.giai = a + ' + ' + (10 - a) + ' = 10, vậy cần thêm ' + (10 - a) + ' chấm.'; q.goiY = ['Đếm xem còn mấy ô trống.', 'Khung đầy 10 ô là đủ 10 chấm.']; q.khoa = d + a; }
    else if (d === 'congKhung') { x = D.chonSo(thu % 8 < 4 ? 'cong20' : 'tru20', R); a = x[0]; b = x[1]; k = thu % 8 < 4; q.ban = 'khung'; q.hai = true; q.ds = k ? D.day(a, 0, 'a').concat(D.day(b, 10, 'b')) : D.day(a, 0, 'a'); q.dap = k ? a + b : a - b; q.hoi = 'Dùng khung 10 để tính <b>' + a + (k ? ' + ' : ' − ') + b + '</b>'; q.giai = k ? 'Chuyển ' + (10 - a) + ' chấm sang cho đủ 10, còn ' + (a + b - 10) + ' chấm: 10 + ' + (a + b - 10) + ' = ' + (a + b) + '.' : 'Bớt ' + (a - 10) + ' được 10, bớt tiếp ' + (b - a + 10) + ' được ' + (a - b) + '.'; q.goiY = k ? ['Kéo chấm từ khung thứ hai sang lấp đầy khung thứ nhất.', b + ' gồm ' + (10 - a) + ' và ' + (a + b - 10) + '.'] : ['Bấm vào chấm để bớt đi, bớt ở khung thứ hai trước.', b + ' gồm ' + (a - 10) + ' và ' + (b - a + 10) + '.']; q.thaoTac = true; q.khoa = d + a + '-' + b; }
    else if (d === 'xepQue' || d === 'xepKhoi') { k = d === 'xepKhoi'; a = k ? (thu < 5 ? R.nguyen(1, 9) * 100 + R.nguyen(1, 9) * 10 + R.nguyen(1, 9) : R.chon([R.nguyen(1, 9) * 100 + R.nguyen(1, 9), R.nguyen(1, 9) * 100 + R.nguyen(1, 9) * 10])) : R.nguyen(11, 99); q.ban = 'hang'; q.kieu = k ? 'khoi' : 'que'; q.ds = []; q.lam = true; q.dich = a; q.hoi = k ? 'Xếp khối biểu diễn số <b>' + a + '</b>' : 'Lấy ra <b>' + a + ' que tính</b>'; q.giai = a + ' gồm ' + D.docHang(a, k ? 3 : 2) + '.'; q.goiY = [k ? 'Chữ số đầu chỉ số trăm, chữ số giữa chỉ số chục, chữ số cuối chỉ số đơn vị.' : 'Chữ số đầu chỉ số chục (số bó), chữ số sau chỉ số que rời.', a + ' = ' + D.vietTong(a) + '.']; q.khoa = d + a; }
    else if (d === 'demQue' || d === 'demKhoi') { k = d === 'demKhoi'; a = k ? R.nguyen(101, 999) : R.nguyen(12, 98); q.ban = 'hang'; q.kieu = k ? 'khoi' : 'que'; q.ds = D.tuSo(a, 0, 'a'); q.anSo = true; q.hoi = k ? 'Các khối này biểu diễn số nào?' : 'Có tất cả bao nhiêu que tính?'; q.dap = a; q.giai = D.docHang(a, k ? 3 : 2) + ': ' + (D.vietTong(a) === String(a) ? '' : D.vietTong(a) + ' = ') + a + '.'; q.giai = q.giai.charAt(0).toUpperCase() + q.giai.slice(1); q.goiY = [k ? 'Tấm vuông là 100, thanh dài là 10, khối nhỏ là 1.' : 'Mỗi bó là 10 que.', 'Đếm số ' + (k ? 'tấm trăm, rồi thanh chục, rồi khối lẻ' : 'bó trước, rồi đếm que rời') + '.']; q.khoa = d + a; }
    else if (d === 'doiQue' || d === 'doiKhoi') {   /* có hơn 10 đơn vị (hoặc chục): đổi rồi đọc số */
      k = d === 'doiKhoi'; q.ban = 'hang'; q.kieu = k ? 'khoi' : 'que'; var dv = R.nguyen(11, 18), c = k ? R.nguyen(1, 7) : R.nguyen(1, 7), t = k ? R.nguyen(1, 7) : 0, i; if (k && thu % 8 >= 4) { c = R.nguyen(11, 17); dv = R.nguyen(1, 9); }
      a = t * 100 + c * 10 + dv; q.ds = []; for (i = 0; i < t; i++) q.ds.push(moi('t')); for (i = 0; i < c; i++) q.ds.push(moi('c')); for (i = 0; i < dv; i++) q.ds.push(moi('d')); q.anSo = true; q.thaoTac = true; x = dv > 9 ? 'd' : 'c';
      q.hoi = 'Đổi 10 ' + (k ? D.TEN[x] : 'que rời') + ' thành 1 ' + (k ? D.TEN[D.TREN[x]] : 'bó chục') + ' rồi cho biết đây là số nào'; q.dap = a; q.giai = (t ? t + ' trăm, ' : '') + c + ' chục, ' + dv + ' đơn vị: đổi 10 ' + D.TEN[x] + ' thành 1 ' + D.TEN[D.TREN[x]] + ' được ' + D.docHang(a, k ? 3 : 2) + ', là số ' + a + '.'; q.goiY = ['Bấm nút Đổi 10 ' + (x === 'd' ? 'đơn vị' : 'chục') + ' phía dưới bàn.', 'Đổi xong thì mỗi hàng có không quá 9.']; q.khoa = d + a;
    }
    else if (d === 'congQue' || d === 'truQue' || d === 'congKhoi') { k = d === 'congKhoi'; var cong = d !== 'truQue' && (!k || thu % 8 < 4); x = D.chonSo((cong ? 'cong' : 'tru') + (k ? '1000' : '100'), R); a = x[0]; b = x[1]; q.ban = 'hang'; q.kieu = k ? 'khoi' : 'que'; q.hai = cong; q.ds = cong ? D.tuSo(a, 0, 'a').concat(D.tuSo(b, 1, 'b')) : D.tuSo(a, 0, 'a'); q.anSo = true; q.thaoTac = true; q.dap = cong ? a + b : a - b; q.hoi = 'Tính <b>' + a + (cong ? ' + ' : ' − ') + b + '</b>, dùng ' + (k ? 'khối' : 'que tính') + ' để kiểm tra';
      var bc = D.buoc((cong ? 'cong' : 'tru') + (k ? '1000' : '100'), a, b); q.giai = bc.slice(1).map(function (s) { return s.loi; }).join(' '); q.goiY = cong ? ['Gộp hàng đơn vị trước: ' + a % 10 + ' + ' + b % 10 + '.', 'Đủ 10 của một hàng thì đổi thành 1 của hàng bên trái.'] : ['Hàng đơn vị: ' + a % 10 + ' chưa đủ để bớt ' + b % 10 + ' thì tách 1 chục.', 'Bớt đơn vị trước, rồi bớt chục.']; if (!cong && a % 10 >= b % 10) q.goiY[0] = 'Bớt hàng đơn vị trước: ' + a % 10 + ' − ' + b % 10 + '.'; q.khoa = d + a + (cong ? '+' : '-') + b; }
    else if (d === 'toThanh') { b = R.chon([2, 3, 4, 5, 6, 8, 10]); a = R.nguyen(1, b - 1); q.ban = 'thanh'; q.hang = [{ m: b, to: 0 }]; q.lam = true; q.dich = a; q.hoi = 'Tô <b>' + a + '/' + b + '</b> của thanh'; q.giai = 'Thanh chia thành ' + b + ' phần bằng nhau, tô ' + a + ' phần được ' + a + '/' + b + '.'; q.goiY = ['Mẫu số ' + b + ' cho biết thanh chia thành ' + b + ' phần bằng nhau.', 'Tử số ' + a + ' cho biết cần tô ' + a + ' phần.']; q.khoa = d + a + '/' + b; }
    else if (d === 'docThanh') { b = R.chon([3, 4, 5, 6, 8, 10]); a = R.nguyen(1, b - 1); q.ban = 'thanh'; q.hang = [{ m: b, to: a }]; q.hoi = 'Đã tô mấy phần của thanh?'; q.dung = a + '/' + b; x = [a + '/' + b, (b - a) + '/' + b, a + '/' + (b - a), (a + 1) + '/' + (b + 1), a + '/' + (b + 1), (a % (b - 1) + 1) + '/' + b].filter(function (s, i, z) { return z.indexOf(s) === i && s.split('/')[1] > 0; }); x = x.filter(function (s, i) { var p = s.split('/'); return !i || p[0] * b !== a * p[1]; }).slice(0, 4); q.luaChon = R.tron(x); q.giai = 'Thanh có ' + b + ' phần bằng nhau, đã tô ' + a + ' phần, vậy đã tô ' + a + '/' + b + '.'; q.goiY = ['Đếm tất cả các phần để có mẫu số.', 'Đếm số phần đã tô để có tử số.']; q.khoa = d + a + '/' + b; }
    else if (d === 'bangThanh') { x = R.chon([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [1, 6]]); a = x[0]; b = x[1]; x = D.bangNhau(a, b).filter(function (p) { return p[1] !== b; }); k = R.chon(x); q.ban = 'thanh'; q.hang = [{ m: b, to: a }, { m: k[1], to: 0 }]; q.co1 = 1; q.lam = true; q.dich = k[0]; q.vach = [a, b]; q.hoi = 'Tô thanh dưới sao cho <b>dài bằng ' + a + '/' + b + '</b>'; q.giai = 'Tô ' + k[0] + ' phần của thanh dưới: ' + a + '/' + b + ' = ' + k[0] + '/' + k[1] + '.'; q.goiY = ['Đường kẻ dọc chỉ chỗ thanh trên kết thúc phần tô.', 'Thanh dưới chia thành ' + k[1] + ' phần bằng nhau.']; q.khoa = d + a + '/' + b + '-' + k[1]; }
    else { do { b = R.chon([2, 3, 4, 5, 6, 8]); a = R.nguyen(1, b - 1); k = R.chon([2, 3, 4, 5, 6, 8, 10]); x = R.nguyen(1, k - 1); } while (k === b || (thu < 8 ? !(a === x || a * k === x * b) : false) || Math.abs(a / b - x / k) > .5); q.ban = 'thanh'; q.hang = [{ m: b, to: a }, { m: k, to: x }]; q.hoi = 'So sánh <b>' + a + '/' + b + '</b> và <b>' + x + '/' + k + '</b>'; q.luaChon = [a + '/' + b + ' > ' + x + '/' + k, a + '/' + b + ' = ' + x + '/' + k, a + '/' + b + ' < ' + x + '/' + k]; q.dung = q.luaChon[a * k > x * b ? 0 : a * k === x * b ? 1 : 2]; q.giai = 'Nhìn độ dài hai phần tô: ' + q.dung + '.' + (a === x ? ' Hai phân số cùng tử số, mẫu số bé hơn thì mỗi phần dài hơn.' : ''); q.goiY = ['So độ dài phần tô của hai thanh.', 'Chia càng nhiều phần thì mỗi phần càng ngắn.']; q.khoa = d + a + '/' + b + '-' + x + '/' + k; }
    if (q.luaChon && typeof q.dung === 'string') { q.dapChu = q.dung; q.dung = q.luaChon.indexOf(q.dung); }
    return q;
  };
  D.ucln = ucln;
  goc.TIDD = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
