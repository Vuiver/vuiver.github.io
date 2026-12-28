/* =====================================================================
   TIỆN ÍCH – LÕI NĂM SINH, TUỔI, LỚP (28/12/2026), cc62. Không đụng trang, chạy được trong Node.
   Căn cứ: Điều lệ kèm Thông tư 15/2026/TT-BGDĐT, Điều 31: tuổi vào lớp 1 là 6, lớp 6 là 11, lớp 10 là 15, tính theo năm;
   một số trường hợp vào lớp 1 cao tuổi hơn, không quá 3 tuổi; không lưu ban quá 3 lần trong một cấp học; học vượt lớp trong phạm vi cấp học.
   Năm học ghi bằng năm bắt đầu: 2026 là năm học 2026–2027.
   window.TINS = {
     doc(s) → { nam, iso } | null (trống) | { loi }   '2019', '15/8/2019', '2019-08-15'
     namHoc(iso) → năm bắt đầu của năm học; từ tháng 6 tính năm học sắp tới
     lo(nam, cfg) → [{ y, loai: 'mg'|'cho'|'lop', lop, cap: 1|2|3, tuoi, lai }] từ mẫu giáo 3 tuổi tới lớp 12
     tra(nam, y, cfg) → mục của năm học đó, hoặc { loai: 'nho'|'xong' }
     kiem(cfg) → '' | câu báo sai     cfg: { muon: 0..3, lai: [lớp học lại], vuot: [lớp bỏ qua] }
     namSinh(lop, y), lech(lop, nam, y)
     tuoi(iso, homNay) → { nam, thang, ngay, con (số ngày tới sinh nhật sau), den }   ngayTron(iso, n) → iso ngày tròn n tuổi
     nha(ds, tu, den) → { hang: [{ y, o: [mục], chuyen: [chỉ số con vào lớp 1, 6, 10], cung: [[chỉ số] theo cấp có từ 2 con] }] } }
   Kiểm bằng kiem/kiem_nam_sinh.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var C = {}; C.TU = 1950; C.DEN = 2100;
  C.VUOT = [2, 3, 4, 7, 8, 11];   /* bỏ qua lớp này mà vẫn ở trong một cấp học */
  C.cap = function (lop) { return lop <= 5 ? 1 : lop <= 9 ? 2 : 3; }; C.TEN_CAP = ['', 'Tiểu học', 'THCS', 'THPT'];
  C.nam2 = function (y) { return y + '–' + (y + 1); };
  function nhuan(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  C.soNgay = function (y, m) { return [31, nhuan(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; };
  function hai(n) { return (n < 10 ? '0' : '') + n; }
  C.iso = function (y, m, d) { return y + '-' + hai(m) + '-' + hai(d); };
  function tach(iso) { return iso.split('-').map(Number); }
  C.viet = function (iso) { var p = tach(iso); return p[2] + '/' + p[1] + '/' + p[0]; };

  C.doc = function (s) {
    s = String(s == null ? '' : s).replace(/[\s\u00a0]+/g, ' ').trim(); if (!s) return null; var m, y, t, d;
    if ((m = /^(\d{4})$/.exec(s))) { y = +m[1]; return y < C.TU || y > C.DEN ? { loi: 'Năm sinh từ ' + C.TU + ' đến ' + C.DEN } : { nam: y, iso: null }; }
    if ((m = /^(\d{1,2}) ?[\/.\- ] ?(\d{1,2}) ?[\/.\- ] ?(\d{4})$/.exec(s))) { d = +m[1]; t = +m[2]; y = +m[3]; } else if ((m = /^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})$/.exec(s))) { y = +m[1]; t = +m[2]; d = +m[3]; } else return { loi: 'Ghi năm sinh, ví dụ 2019, hoặc ngày sinh 15/8/2019' };
    if (y < C.TU || y > C.DEN) return { loi: 'Năm sinh từ ' + C.TU + ' đến ' + C.DEN }; if (t < 1 || t > 12 || d < 1 || d > C.soNgay(y, t)) return { loi: 'Ngày ' + d + '/' + t + '/' + y + ' không có trong lịch' };
    return { nam: y, iso: C.iso(y, t, d) };
  };
  C.namHoc = function (iso) { var p = tach(iso); return p[1] >= 6 ? p[0] : p[0] - 1; };

  /* ---------- lộ trình ---------- */
  C.cfg = function (c) {   /* dọn cấu hình: số nguyên, không trùng, xếp tăng */
    c = c || {}; function ds(a, ok) { var co = {}; return (Array.isArray(a) ? a : []).map(Number).filter(function (x) { if (x !== Math.floor(x) || x < 1 || x > 12 || co[x] || (ok && ok.indexOf(x) < 0)) return false; co[x] = 1; return true; }).sort(function (x, y) { return x - y; }); }
    var v = ds(c.vuot, C.VUOT), l = ds(c.lai).filter(function (x) { return v.indexOf(x) < 0; }), m = Math.floor(+c.muon); return { muon: m > 0 && m <= 3 ? m : 0, lai: l, vuot: v };
  };
  C.kiem = function (c) { for (var k = 1; k <= 3; k++) if (c.lai.filter(function (x) { return C.cap(x) === k; }).length > 3) return 'Mỗi cấp học không ở lại lớp quá 3 lần'; for (var i = 1; i < c.vuot.length; i++) if (c.vuot[i] === c.vuot[i - 1] + 1) return 'Không vượt hai lớp liền nhau'; return ''; };
  C.lo = function (nam, c) {
    c = C.cfg(c); var ra = [], y = nam + 3, i, lop; for (i = 3; i < 6; i++, y++) ra.push({ y: y, loai: 'mg', tuoi: i, lop: 0, cap: 0, lai: false });
    for (i = 0; i < c.muon; i++, y++) ra.push({ y: y, loai: 'cho', tuoi: y - nam, lop: 0, cap: 0, lai: false });
    for (lop = 1; lop <= 12; lop++) { if (c.vuot.indexOf(lop) >= 0) continue; ra.push({ y: y, loai: 'lop', lop: lop, cap: C.cap(lop), tuoi: y - nam, lai: false }); y++; if (c.lai.indexOf(lop) >= 0) { ra.push({ y: y, loai: 'lop', lop: lop, cap: C.cap(lop), tuoi: y - nam, lai: true }); y++; } }
    return ra;
  };
  C.tra = function (nam, y, c) { var l = C.lo(nam, c); if (y < l[0].y) return { y: y, loai: 'nho', tuoi: y - nam, lop: 0, cap: 0 }; for (var i = 0; i < l.length; i++) if (l[i].y === y) return l[i]; return { y: y, loai: 'xong', tuoi: y - nam, lop: 0, cap: 0 }; };
  C.ten = function (o) { return o.loai === 'lop' ? 'Lớp ' + o.lop : o.loai === 'mg' ? 'Mẫu giáo ' + o.tuoi + '–' + (o.tuoi + 1) + ' tuổi' : o.loai === 'cho' ? 'Chưa vào lớp 1' : o.loai === 'nho' ? 'Chưa đến tuổi mẫu giáo' : 'Đã xong lớp 12'; };
  C.namSinh = function (lop, y) { return y - 5 - lop; };
  C.lech = function (lop, nam, y) { return y - nam - (lop + 5); };
  /* các mốc: năm vào lớp 1, 6, 10 và năm học xong lớp 12 */
  C.moc = function (nam, c) { var l = C.lo(nam, c), ra = {}; l.forEach(function (o) { if (o.loai === 'lop' && !o.lai && (o.lop === 1 || o.lop === 6 || o.lop === 10)) ra['l' + o.lop] = o.y; }); ra.xong = l[l.length - 1].y + 1; return ra; };

  /* ---------- tuổi tính theo ngày ---------- */
  function stt(iso) { var p = tach(iso), y = p[0] - 1, n = y * 365 + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) + p[2]; for (var i = 1; i < p[1]; i++) n += C.soNgay(p[0], i); return n; }
  C.stt = stt;
  /* sinh nhật năm y: người sinh 29/2 ở năm không nhuận tính ngày 1/3 */
  function sinhNhat(iso, y) { var p = tach(iso); return p[1] === 2 && p[2] === 29 && !nhuan(y) ? C.iso(y, 3, 1) : C.iso(y, p[1], p[2]); }
  C.ngayTron = function (iso, n) { return sinhNhat(iso, tach(iso)[0] + n); };
  C.tuoi = function (iso, nay) {
    if (nay < iso) return null; var a = tach(iso), b = tach(nay), n = b[0] - a[0], sn = sinhNhat(iso, b[0]); if (nay < sn) { n--; sn = sinhNhat(iso, b[0] - 1); }
    var y = tach(sn)[0], m = a[1], t = 0, ngay = a[2], moc = sn, kt;   /* từ sinh nhật gần nhất cộng từng tháng; tháng thiếu ngày thì lấy ngày cuối tháng */
    for (;;) { var m2 = m + t + 1, y2 = y + Math.floor((m2 - 1) / 12); m2 = (m2 - 1) % 12 + 1; kt = C.iso(y2, m2, Math.min(ngay, C.soNgay(y2, m2))); if (kt > nay || t === 11) break; moc = kt; t++; }
    var toi = sinhNhat(iso, b[0]); if (toi < nay) toi = sinhNhat(iso, b[0] + 1); return { nam: n, thang: t, ngay: stt(nay) - stt(moc), con: stt(toi) - stt(nay), den: toi };
  };

  /* ---------- các con trong nhà ---------- */
  C.nha = function (ds, tu, den) {
    var ra = []; for (var y = tu; y <= den; y++) {
      var o = ds.map(function (d) { return C.tra(d.nam, y, d.cfg); }), chuyen = [], cung = [[], [], [], []]; o.forEach(function (x, i) { if (x.loai !== 'lop') return; cung[x.cap].push(i); if (!x.lai && (x.lop === 1 || x.lop === 6 || x.lop === 10)) chuyen.push(i); });
      ra.push({ y: y, o: o, chuyen: chuyen, cung: cung.map(function (c) { return c.length > 1 ? c : []; }) });
    } return ra;
  };
  C.khoangNha = function (ds, y) { var cuoi = y; ds.forEach(function (d) { var l = C.lo(d.nam, d.cfg); cuoi = Math.max(cuoi, l[l.length - 1].y); }); return [y, Math.min(cuoi, y + 19)]; };
  goc.TINS = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
