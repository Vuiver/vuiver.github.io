/* =====================================================================
   TIỆN ÍCH – LÕI LỊCH 35 TUẦN HỌC (28/12/2026), cc59. Không đụng trang, chạy được trong Node.
   Khung thời gian: Quyết định 2308/QĐ-BGDĐT ngày 06/8/2026 (từ năm học 2026–2027): khai giảng 5/9, 35 tuần thực học = 18 + 17,
   xong học kì I trước 18/1, kết thúc năm học trước 31/5. Ngày nghỉ Tết của học sinh do từng tỉnh, thành phố quyết định nên mọi mốc đều sửa được.
   Cấu hình: { nam, bd1, bd2 ('' = ngay sau tuần 18), buoi: 5|6 ngày một tuần, toiThieu: số ngày học ít nhất để đánh số tuần,
     nghi: [{ tu, den, ten }], bu: [{ ngay, ten }] (ngày học bù), ep: { 'ngày thứ Hai': 1 tính là tuần học | 0 không tính } }; ngày dạng 'yyyy-mm-dd'.
   Kiểm bằng kiem/kiem_tuan_hoc.py (lịch Python, tính trăng non độc lập).
   ===================================================================== */
(function (goc) {
  'use strict';
  var C = {}, SO1 = 18, SO2 = 17;
  C.SO1 = SO1; C.SO2 = SO2; C.NAM = [2026, 2027, 2028, 2029, 2030, 2031];
  C.THU = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'];
  /* mùng 1 Tết và mùng 10 tháng Ba âm lịch (giờ Việt Nam) theo năm dương */
  C.TET = { 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-02', 2031: '2031-01-23', 2032: '2032-02-11' };
  C.GIO_TO = { 2027: '2027-04-16', 2028: '2028-04-04', 2029: '2029-04-23', 2030: '2030-04-12', 2031: '2031-04-01', 2032: '2032-04-19' };
  /* ---------- ngày: số nguyên tính từ 1/1/1970 ---------- */
  function so(s) { var p = String(s).split('-'); return Math.round(Date.UTC(+p[0], p[1] - 1, +p[2]) / 864e5); }
  function chu(n) { var d = new Date(n * 864e5); return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2); }
  function thu(n) { return ((n + 3) % 7 + 7) % 7; }   /* 0 = thứ Hai */
  function dung(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && chu(so(s)) === s; }
  C.so = so; C.chu = chu; C.thu = function (s) { return thu(typeof s === 'number' ? s : so(s)); }; C.dung = dung; C.cong = function (s, n) { return chu(so(s) + n); };
  C.ngan = function (s) { var p = s.split('-'); return +p[2] + '/' + +p[1]; }; C.day = function (s) { return C.ngan(s) + '/' + s.slice(0, 4); };
  /* ---------- ngày nghỉ mặc định ----------
     Ngày lễ trùng thứ Bảy, Chủ nhật thì nghỉ bù vào ngày làm việc kế tiếp. Tết Nguyên đán: 5 ngày từ trước mùng 1 hai ngày. */
  function le(ds) {   /* ds: các số ngày liền nhau của một dịp → { tu, den } đã gồm nghỉ bù */
    var co = {}, them = 0, n = ds[ds.length - 1]; ds.forEach(function (d) { co[d] = 1; if (thu(d) > 4) them++; }); while (them) { n++; if (thu(n) < 5) { co[n] = 1; them--; } }
    var ra = [], cu = null; Object.keys(co).map(Number).sort(function (a, b) { return a - b; }).forEach(function (d) { if (cu && (d === cu[1] + 1 || (thu(cu[1]) >= 4 && d - cu[1] <= 3 && thu(d) === 0))) cu[1] = d; else ra.push(cu = [d, d]); }); return ra;
  }
  C.nghiMacDinh = function (y) {
    var ra = [], them = function (ten, ds) { le(ds).forEach(function (k, i) { ra.push({ tu: chu(k[0]), den: chu(k[1]), ten: i ? 'Nghỉ bù ' + ten : ten }); }); }, t = so(C.TET[y + 1]), g = so(C.GIO_TO[y + 1]), l = so((y + 1) + '-04-30');
    them('Ngày Văn hóa Việt Nam', [so(y + '-11-24')]); them('Tết Dương lịch', [so((y + 1) + '-01-01')]); them('Tết Nguyên đán', [t - 2, t - 1, t, t + 1, t + 2]); them('Giỗ Tổ Hùng Vương', [g]); them('Ngày 30/4 và 1/5', [l, l + 1]); return ra;
  };
  C.macDinh = function (y) { y = C.NAM.indexOf(+y) >= 0 ? +y : C.NAM[0]; var k = so(y + '-09-05'), t = thu(k); return { nam: y, bd1: chu(t ? k + 7 - t : k), bd2: '', buoi: 5, toiThieu: 3, nghi: C.nghiMacDinh(y), bu: [], ep: {} }; };
  /* năm học của một ngày (từ tháng Bảy là năm học mới) */
  C.namCua = function (s) { var y = +s.slice(0, 4); return +s.slice(5, 7) >= 7 ? y : y - 1; };

  /* ---------- xếp tuần ----------
     → { tuan: [{ so (0 khi không đánh số), hk, t2, cn, hoc: [ngày học], nghi: [{ ngay, ten }], bu: [{ ngay, ten }], loai: 'hoc'|'nghi'|'dp', ep }], het1, bd2, ket, thieu: số ngày nghỉ giữa tuần chưa có học bù, bao: [câu] } */
  C.lich = function (cfg) {
    var y = cfg.nam, d1 = so(cfg.bd1), t2 = d1 - thu(d1), d2 = cfg.bd2 && dung(cfg.bd2) ? so(cfg.bd2) : null, off = {}, bu = {}, ra = { tuan: [], het1: '', bd2: '', ket: '', thieu: 0, bao: [] }, dem = 0, hk = 1, han = so((y + 1) + '-05-31'), i, w;
    cfg.nghi.forEach(function (n) { if (!dung(n.tu)) return; var a = so(n.tu), b = dung(n.den) ? so(n.den) : a; for (var k = a; k <= b && k < a + 60; k++) off[k] = off[k] || n.ten || 'Nghỉ'; }); cfg.bu.forEach(function (b) { if (dung(b.ngay)) bu[so(b.ngay)] = b.ten || 'Học bù'; });
    for (w = 0; w < 70; w++, t2 += 7) {
      var o = { so: 0, hk: hk, t2: chu(t2), cn: chu(t2 + 6), hoc: [], nghi: [], bu: [], loai: 'hoc' }, het = dem >= SO1 + SO2; if (het && t2 >= han) break;
      if (hk === 1 && dem >= SO1) hk = o.hk = 2;
      var cho = !het && dem === SO1 && d2 != null && t2 + 6 < d2;   /* chờ tới ngày bắt đầu học kì II */
      for (i = 0; i < 7; i++) { var d = t2 + i, thuong = i < cfg.buoi && d >= d1 && !(dem === SO1 && d2 != null && !het && d < d2); if (bu[d]) { o.bu.push({ ngay: chu(d), ten: bu[d] }); o.hoc.push(chu(d)); } else if (off[d] && i < cfg.buoi) o.nghi.push({ ngay: chu(d), ten: off[d] }); else if (thuong) o.hoc.push(chu(d)); }
      if (het || cho) { o.loai = 'dp'; ra.tuan.push(o); continue; }
      var ep = cfg.ep[o.t2]; o.ep = ep === 0 || ep === 1 ? ep : null; if (ep === 1 ? o.hoc.length > 0 : ep !== 0 && o.hoc.length >= cfg.toiThieu) { o.so = ++dem; ra.thieu += o.nghi.length - o.bu.length; if (dem === SO1) ra.het1 = o.hoc[o.hoc.length - 1]; if (dem === SO1 + 1) ra.bd2 = o.hoc[0]; if (dem === SO1 + SO2) ra.ket = o.hoc[o.hoc.length - 1]; } else o.loai = 'nghi';
      ra.tuan.push(o);
    }
    if (ra.thieu < 0) ra.thieu = 0;
    if (d1 < so(y + '-08-22')) ra.bao.push('Ngày bắt đầu ' + C.day(cfg.bd1) + ' sớm hơn mốc tựu trường: sớm nhất trước khai giảng 5/9 một tuần, riêng lớp 1 hai tuần.');
    if (!ra.het1 || ra.het1 >= (y + 1) + '-01-18') ra.bao.push((ra.het1 ? 'Học kì I kết thúc ngày ' + C.day(ra.het1) : 'Chưa xếp đủ 18 tuần học kì I') + ', khung của Bộ là trước 18/1.');
    if (d2 != null && ra.het1 && cfg.bd2 <= ra.het1) ra.bao.push('Ngày bắt đầu học kì II ' + C.day(cfg.bd2) + ' nằm trong 18 tuần của học kì I nên chưa được dùng.');
    if (!ra.ket || ra.ket >= (y + 1) + '-05-31') ra.bao.push((ra.ket ? 'Tuần 35 kết thúc ngày ' + C.day(ra.ket) : 'Chưa xếp đủ 35 tuần') + ', khung của Bộ là trước 31/5.');
    return ra;
  };
  /* vị trí tuần chứa một ngày, −1 khi ngoài năm học */
  C.tim = function (l, s) { for (var i = 0; i < l.tuan.length; i++) if (s >= l.tuan[i].t2 && s <= l.tuan[i].cn) return i; return -1; };
  /* chữ ngày nghỉ gộp theo dịp: "nghỉ thứ Sáu 1/1 (Tết Dương lịch)" */
  C.chuNghi = function (o) { var nhom = []; o.nghi.forEach(function (n) { var c = nhom[nhom.length - 1]; if (c && c.ten === n.ten) c.den = n.ngay; else nhom.push({ ten: n.ten, tu: n.ngay, den: n.ngay }); }); return nhom.map(function (n) { return (n.tu === n.den ? C.THU[thu(so(n.tu))] + ' ' + C.ngan(n.tu) : C.ngan(n.tu) + ' – ' + C.ngan(n.den)) + ': ' + n.ten; }); };
  C.nhan = function (x, y) {
    var m = C.macDinh(y); if (!x || typeof x !== 'object' || x.nam !== m.nam) return m; var moc = function (s) { return dung(s) && s >= m.nam + '-07-01' && s <= (m.nam + 1) + '-06-30'; };
    if (moc(x.bd1)) m.bd1 = x.bd1; if (x.bd2 === '' || moc(x.bd2)) m.bd2 = x.bd2; if (x.buoi === 6) m.buoi = 6; if (x.toiThieu >= 1 && x.toiThieu <= 5) m.toiThieu = Math.floor(x.toiThieu); var ten = function (s, md) { return typeof s === 'string' && s.trim() ? s.trim().slice(0, 60) : md; };
    if (Array.isArray(x.nghi)) m.nghi = x.nghi.filter(function (n) { return n && moc(n.tu) && (!n.den || (moc(n.den) && n.den >= n.tu)); }).slice(0, 40).map(function (n) { return { tu: n.tu, den: n.den || n.tu, ten: ten(n.ten, 'Nghỉ') }; });
    if (Array.isArray(x.bu)) m.bu = x.bu.filter(function (n) { return n && moc(n.ngay); }).slice(0, 40).map(function (n) { return { ngay: n.ngay, ten: ten(n.ten, 'Học bù') }; });
    if (x.ep && typeof x.ep === 'object') Object.keys(x.ep).forEach(function (k) { if (moc(k) && thu(so(k)) === 0 && (x.ep[k] === 0 || x.ep[k] === 1)) m.ep[k] = x.ep[k]; }); return m;
  };
  goc.TITU = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
