/* =====================================================================
   TIỆN ÍCH – HỌC XEM LỊCH: phần tính toán lịch dương và đề luyện tập (25/12/2026)
   Không dùng đối tượng Date (tránh lệch múi giờ), không đụng tới giao diện; chạy được trong Node để kiểm thử (kiem/kiem_lich.py).
   Tuần bắt đầu từ thứ Hai: thứ = 0 (thứ Hai) … 6 (Chủ nhật).
   TILI.nhuan(y) · soNgay(m, y) · stt(d, m, y) (số thứ tự ngày, 01/01/1970 = 0) · tuStt(n) → { d, m, y } · thu(d, m, y)
   TILI.cong(ngay, n) · khoang(a, b) (b sau a bao nhiêu ngày) · thuTrongNam(d, m, y) · lich(m, y) → { tuan: [[1..7]…], dau, soNgay }
   TILI.viet(ngay, coNam) · TILI.NGAY_LE · TILI.taoCau(cap, thu, ngau, nam) → đề luyện tập 4 cấp
   ===================================================================== */
(function (goc) {
  'use strict';
  var L = {};
  var THU = ['thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy', 'Chủ nhật'];
  var THU_NGAN = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  L.THU = THU; L.THU_NGAN = THU_NGAN;
  function hoa(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  L.hoa = hoa;
  function fl(x) { return Math.floor(x); }

  L.nhuan = function (y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; };
  L.soNgay = function (m, y) { return m === 2 ? (L.nhuan(y) ? 29 : 28) : (m === 4 || m === 6 || m === 9 || m === 11) ? 30 : 31; };
  L.stt = function (d, m, y) {
    y -= m <= 2 ? 1 : 0;
    var era = fl(y / 400), yoe = y - era * 400, doy = fl((153 * (m + (m > 2 ? -3 : 9)) + 2) / 5) + d - 1, doe = yoe * 365 + fl(yoe / 4) - fl(yoe / 100) + doy;
    return era * 146097 + doe - 719468;
  };
  L.tuStt = function (z) {
    z += 719468;
    var era = fl(z / 146097), doe = z - era * 146097, yoe = fl((doe - fl(doe / 1460) + fl(doe / 36524) - fl(doe / 146096)) / 365), y = yoe + era * 400;
    var doy = doe - (365 * yoe + fl(yoe / 4) - fl(yoe / 100)), mp = fl((5 * doy + 2) / 153), d = doy - fl((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
    return { d: d, m: m, y: y + (m <= 2 ? 1 : 0) };
  };
  L.thu = function (d, m, y) { return ((L.stt(d, m, y) % 7) + 7 + 3) % 7; };   /* 01/01/1970 là thứ Năm */
  L.hopLe = function (d, m, y) { return y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= L.soNgay(m, y) && d === fl(d) && m === fl(m) && y === fl(y); };
  L.cong = function (n, k) { return L.tuStt(L.stt(n.d, n.m, n.y) + k); };
  L.khoang = function (a, b) { return L.stt(b.d, b.m, b.y) - L.stt(a.d, a.m, a.y); };
  L.thuTrongNam = function (d, m, y) { return L.stt(d, m, y) - L.stt(1, 1, y) + 1; };
  /* tờ lịch tháng: các tuần từ thứ Hai đến Chủ nhật, ô trống là 0 */
  L.lich = function (m, y) {
    var dau = L.thu(1, m, y), n = L.soNgay(m, y), tuan = [], t = [], i;
    for (i = 0; i < dau; i++) t.push(0);
    for (i = 1; i <= n; i++) { t.push(i); if (t.length === 7) { tuan.push(t); t = []; } }
    if (t.length) { while (t.length < 7) t.push(0); tuan.push(t); }
    return { tuan: tuan, dau: dau, soNgay: n, m: m, y: y };
  };
  L.viet = function (n, coNam) { return 'ngày ' + n.d + ' tháng ' + n.m + (coNam ? ' năm ' + n.y : ''); };
  L.vietDu = function (n) { return hoa(THU[L.thu(n.d, n.m, n.y)]) + ', ' + L.viet(n, true); };
  /* các ngày lễ, ngày kỷ niệm theo dương lịch quen thuộc với học sinh */
  L.NGAY_LE = [
    { d: 1, m: 1, ten: 'Tết Dương lịch' }, { d: 8, m: 3, ten: 'Ngày Quốc tế Phụ nữ' }, { d: 30, m: 4, ten: 'Ngày Giải phóng miền Nam, thống nhất đất nước' },
    { d: 1, m: 5, ten: 'Ngày Quốc tế Lao động' }, { d: 19, m: 5, ten: 'Ngày sinh Chủ tịch Hồ Chí Minh' }, { d: 1, m: 6, ten: 'Ngày Quốc tế Thiếu nhi' },
    { d: 2, m: 9, ten: 'Ngày Quốc khánh' }, { d: 20, m: 10, ten: 'Ngày Phụ nữ Việt Nam' }, { d: 20, m: 11, ten: 'Ngày Nhà giáo Việt Nam' },
    { d: 22, m: 12, ten: 'Ngày thành lập Quân đội nhân dân Việt Nam' }
  ];
  L.le = function (d, m) { for (var i = 0; i < L.NGAY_LE.length; i++) if (L.NGAY_LE[i].d === d && L.NGAY_LE[i].m === m) return L.NGAY_LE[i].ten; return ''; };

  /* ================= Đề luyện tập ================= */
  L.CAP = [
    { id: '1', ten: 'Cấp 1', phu: 'Các ngày trong tuần' },
    { id: '2', ten: 'Cấp 2', phu: 'Xem tờ lịch tháng' },
    { id: '3', ten: 'Cấp 3', phu: 'Tháng và năm' },
    { id: '4', ten: 'Cấp 4', phu: 'Tính ngày, tính tuần' }
  ];
  var DANG = {
    '1': ['mai', 'qua', 'tuan7', 'ngaymai', 'kia', 'homkia', 'tuden', 'ngayqua', 'dautuan', 'maiNguoc'],
    '2': ['thu', 'songay', 'demthu', 'tuansau', 'dautien', 'cuoi', 'tuantruoc', 'cacngay', 'maiLich', 'thu'],
    '3': ['ngaythang', 'thang31', 'thang2', 'namngay', 'quathang', 'conlai', 'bo30', 'ngaythang', 'cungthu', 'tuden2'],
    '4': ['sauN', 'tuanngay', 'khoang', 'thangsau', 'sinhnhat', 'truocN', 'tuan', 'ngaysau', 'demthu2', 'khoang']
  };
  L.DANG = DANG;
  var TEN = ['Lan', 'Minh', 'Hà', 'Nam', 'Mai', 'Bình', 'An', 'Vy'];
  function ngauMacDinh() { var f = function () { return Math.random(); }; f.nguyen = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }; f.chon = function (ds) { return ds[Math.floor(Math.random() * ds.length)]; }; f.tron = function (ds) { var a = ds.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }; return f; }
  /* bốn lựa chọn thứ trong tuần, xếp theo thứ tự trong tuần */
  function chonThu(R, dung) {
    var khac = R.tron([0, 1, 2, 3, 4, 5, 6].filter(function (x) { return x !== dung; })).slice(0, 3), ds = [dung].concat(khac).sort(function (a, b) { return a - b; });
    return { luaChon: ds.map(function (x) { return hoa(THU[x]); }), dung: ds.indexOf(dung) };
  }
  function mod7(x) { return ((x % 7) + 7) % 7; }
  function dsNgay(ds) { return ds.join(', '); }

  L.taoCau = function (cap, thu, ng0, nam) {
    var R = ng0 || ngauMacDinh(), dang = DANG[cap][thu % 10], y = (nam || 2026) + R.chon([0, 0, 0, 1, -1]), lan = 0;
    while (lan++ < 200) {
      var t = R.nguyen(0, 6), m = R.nguyen(1, 12), n = L.soNgay(m, y), d = R.nguyen(1, n), q = { cap: cap, dang: dang, dl: {} }, c, k, x, ds, i, lc;
      var chon4 = function (dung) { c = chonThu(R, dung); q.kieu = 'chon'; q.luaChon = c.luaChon; q.dung = c.dung; q.dap = hoa(THU[dung]); };
      var nhap = function (o) { q.kieu = 'nhap'; q.o = o; q.dap = o.map(function (z) { return (z.nhan && o.length > 1 ? z.nhan + ' ' : '') + z.dap + (z.dv ? ' ' + z.dv : ''); }).join(', '); };
      /* ---------------- Cấp 1: các ngày trong tuần ---------------- */
      if (dang === 'mai' || dang === 'qua' || dang === 'kia' || dang === 'homkia' || dang === 'maiNguoc') {
        var lech = { mai: 1, qua: -1, kia: 2, homkia: -2, maiNguoc: -1 }[dang], kq = mod7(t + lech);
        q.dl = { t: t, lech: lech };
        q.de = dang === 'maiNguoc' ? 'Ngày mai là ' + THU[t] + '. Hôm nay là thứ mấy?' : 'Hôm nay là ' + THU[t] + '. ' + { mai: 'Ngày mai', qua: 'Hôm qua', kia: 'Ngày kia', homkia: 'Hôm kia' }[dang] + ' là thứ mấy?';
        chon4(kq);
        q.goiY = ['Các ngày trong tuần lần lượt là: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật; sau Chủ nhật lại đến thứ Hai.',
          dang === 'kia' ? 'Ngày kia là ngày đến sau ngày mai.' : dang === 'homkia' ? 'Hôm kia là ngày đứng trước hôm qua.' : dang === 'maiNguoc' ? 'Hôm nay đứng ngay trước ngày mai.' : dang === 'mai' ? 'Ngày mai đến ngay sau hôm nay.' : 'Hôm qua đứng ngay trước hôm nay.'];
        q.giai = dang === 'maiNguoc' ? 'Ngày đứng ngay trước ' + THU[t] + ' là ' + THU[kq] + '.'
          : Math.abs(lech) === 1 ? 'Ngày ' + (lech > 0 ? 'đến ngay sau ' : 'đứng ngay trước ') + THU[t] + ' là ' + THU[kq] + '.'
            : (lech > 0 ? 'Ngày mai là ' + THU[mod7(t + 1)] + ', ngày kia là ' : 'Hôm qua là ' + THU[mod7(t - 1)] + ', hôm kia là ') + THU[kq] + '.';
        q.khoa = dang + t; q.tom = q.de; return q;
      }
      if (dang === 'tuan7') {
        k = R.nguyen(0, 2); q.dl = { k: k };
        q.de = ['Một tuần lễ có bao nhiêu ngày?', 'Từ thứ Hai đến Chủ nhật (kể cả hai ngày đó) có bao nhiêu ngày?', 'Trong một tuần, em đi học từ thứ Hai đến thứ Sáu. Mỗi tuần em đi học mấy ngày?'][k];
        nhap([{ nhan: 'Số ngày', dap: String([7, 7, 5][k]), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Em đếm lần lượt: thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật.'];
        q.giai = k === 2 ? 'Thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu: có 5 ngày.' : 'Thứ Hai, thứ Ba, thứ Tư, thứ Năm, thứ Sáu, thứ Bảy, Chủ nhật: có 7 ngày.';
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      if (dang === 'ngaymai' || dang === 'ngayqua') {
        d = R.nguyen(2, 27); x = dang === 'ngaymai' ? d + 1 : d - 1; q.dl = { d: d, t: t };
        q.de = 'Hôm nay là ' + THU[t] + ', ngày ' + d + '. ' + (dang === 'ngaymai' ? 'Ngày mai' : 'Hôm qua') + ' là ngày bao nhiêu?';
        nhap([{ nhan: 'Ngày', dap: String(x), phim: 'numeric', rong: 5 }]);
        q.goiY = [dang === 'ngaymai' ? 'Ngày mai là ngày liền sau hôm nay: lấy số chỉ ngày cộng thêm 1.' : 'Hôm qua là ngày liền trước hôm nay: lấy số chỉ ngày trừ đi 1.'];
        q.giai = dang === 'ngaymai' ? d + ' + 1 = ' + x + '. Ngày mai là ngày ' + x + '.' : d + ' − 1 = ' + x + '. Hôm qua là ngày ' + x + '.';
        q.khoa = dang + d; q.tom = q.de; return q;
      }
      if (dang === 'tuden') {
        var a = R.nguyen(0, 3), b = R.nguyen(a + 2, 6); q.dl = { a: a, b: b };
        q.de = 'Kể cả ' + THU[a] + ' và ' + THU[b] + ', từ ' + THU[a] + ' đến ' + THU[b] + ' có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(b - a + 1), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Em kể tên lần lượt các ngày, bắt đầu từ ' + THU[a] + ' và dừng ở ' + THU[b] + ', rồi đếm.'];
        q.giai = hoa(THU.slice(a, b + 1).join(', ')) + ': có ' + (b - a + 1) + ' ngày.';
        q.khoa = dang + a + b; q.tom = q.de; return q;
      }
      if (dang === 'dautuan') {
        k = R.nguyen(0, 1); q.dl = { k: k };
        q.de = k ? 'Ngày cuối cùng của một tuần là ngày nào?' : 'Ngày đầu tiên của một tuần là thứ mấy?';
        chon4(k ? 6 : 0);
        q.goiY = ['Một tuần bắt đầu từ thứ Hai và kết thúc vào Chủ nhật.'];
        q.giai = 'Một tuần bắt đầu từ thứ Hai và kết thúc vào Chủ nhật.';
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      /* ---------------- Cấp 2: tờ lịch tháng ---------------- */
      var lich = { m: m, y: y }, tt = L.thu(d, m, y), thang = 'tháng ' + m;
      if (dang === 'thu' || dang === 'maiLich') {
        if (dang === 'maiLich' && d >= n) continue;
        q.lich = lich; q.dl = { d: d, m: m, y: y };
        q.de = dang === 'thu' ? 'Xem tờ lịch. Ngày ' + d + ' ' + thang + ' là thứ mấy?' : 'Xem tờ lịch. Hôm nay là ngày ' + d + ' ' + thang + '. Ngày mai là thứ mấy?';
        chon4(dang === 'thu' ? tt : mod7(tt + 1));
        q.goiY = ['Tìm ô ghi số ' + (dang === 'thu' ? d : d + 1) + ' trên tờ lịch, rồi dóng thẳng lên dòng ghi tên các thứ ở trên cùng.'];
        q.giai = dang === 'thu' ? 'Ô ghi số ' + d + ' nằm ở cột ' + THU[tt] + ' nên ngày ' + d + ' ' + thang + ' là ' + THU[tt] + '.' : 'Ngày mai là ngày ' + (d + 1) + ' ' + thang + ', ô ghi số ' + (d + 1) + ' nằm ở cột ' + THU[mod7(tt + 1)] + '.';
        q.khoa = dang + d + '/' + m + '/' + y; q.tom = q.de.replace('Xem tờ lịch. ', '') + ' (' + thang + ' năm ' + y + ')'; return q;
      }
      if (dang === 'songay') {
        q.lich = lich; q.dl = { m: m, y: y };
        q.de = 'Xem tờ lịch. ' + hoa(thang) + ' năm ' + y + ' có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(n), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Số ghi ở ô cuối cùng của tờ lịch cho biết tháng có bao nhiêu ngày.'];
        q.giai = 'Ngày cuối cùng trên tờ lịch là ngày ' + n + ' nên ' + thang + ' năm ' + y + ' có ' + n + ' ngày.';
        q.khoa = dang + m + '/' + y; q.tom = hoa(thang) + ' năm ' + y + ' có bao nhiêu ngày?'; return q;
      }
      if (dang === 'demthu' || dang === 'cacngay' || dang === 'dautien' || dang === 'demthu2') {
        ds = []; for (i = 1; i <= n; i++) if (L.thu(i, m, y) === t) ds.push(i);
        q.dl = { t: t, m: m, y: y };
        if (dang === 'demthu2') {
          var dau = L.thu(1, m, y);
          q.de = hoa(thang) + ' năm ' + y + ' có ' + n + ' ngày, ngày 1 là ' + THU[dau] + '. Tháng đó có bao nhiêu ngày ' + THU[t] + '?';
          nhap([{ nhan: 'Số ngày ' + THU[t], dap: String(ds.length), phim: 'numeric', rong: 5 }]);
          q.goiY = ['Tìm ngày ' + THU[t] + ' đầu tiên của tháng, rồi cộng thêm 7 nhiều lần cho đến khi vượt quá ' + n + '.', 'Ngày ' + THU[t] + ' đầu tiên là ngày ' + ds[0] + '.'];
          q.giai = 'Các ngày ' + THU[t] + ' của tháng là: ' + dsNgay(ds) + '. Có ' + ds.length + ' ngày.';
          q.khoa = dang + t + '/' + m + '/' + y; q.tom = q.de; return q;
        }
        q.lich = lich;
        if (dang === 'demthu') {
          q.de = 'Xem tờ lịch. ' + hoa(thang) + ' có bao nhiêu ngày ' + THU[t] + '?';
          nhap([{ nhan: 'Số ngày ' + THU[t], dap: String(ds.length), phim: 'numeric', rong: 5 }]);
          q.goiY = ['Tìm cột ' + THU[t] + ' trên tờ lịch rồi đếm các ô có ghi số trong cột đó.'];
          q.giai = 'Cột ' + THU[t] + ' có các ngày: ' + dsNgay(ds) + '. Có ' + ds.length + ' ngày ' + THU[t] + '.';
        } else if (dang === 'dautien') {
          q.de = 'Xem tờ lịch. Ngày ' + THU[t] + ' đầu tiên của ' + thang + ' là ngày bao nhiêu?';
          nhap([{ nhan: 'Ngày', dap: String(ds[0]), phim: 'numeric', rong: 5 }]);
          q.goiY = ['Tìm cột ' + THU[t] + ' rồi xem ô có ghi số nằm trên cùng của cột đó.'];
          q.giai = 'Trong cột ' + THU[t] + ', số nằm trên cùng là ' + ds[0] + '. Ngày ' + THU[t] + ' đầu tiên của ' + thang + ' là ngày ' + ds[0] + '.';
        } else {
          /* các lựa chọn nhiễu: lệch một ngày, thiếu ngày cuối, lệch một tuần */
          var nhieu = [ds.map(function (z) { return z + 1; }).filter(function (z) { return z <= n; }), ds.map(function (z) { return z - 1; }).filter(function (z) { return z >= 1; }), ds.slice(0, -1), ds.slice(1)];
          var dung = dsNgay(ds), khac = [];
          R.tron(nhieu).forEach(function (z) { var s = dsNgay(z); if (s !== dung && khac.indexOf(s) < 0 && khac.length < 3) khac.push(s); });
          if (khac.length < 3) continue;
          lc = R.tron([dung].concat(khac));
          q.de = 'Xem tờ lịch. Các ngày ' + THU[t] + ' của ' + thang + ' là những ngày nào?';
          q.kieu = 'chon'; q.cot = 1; q.luaChon = lc.map(function (z) { return 'Ngày ' + z; }); q.dung = lc.indexOf(dung); q.dap = 'Ngày ' + dung;
          q.goiY = ['Tìm cột ' + THU[t] + ' trên tờ lịch rồi đọc các số trong cột đó từ trên xuống dưới.'];
          q.giai = 'Cột ' + THU[t] + ' có các ngày: ' + dung + '.';
        }
        q.khoa = dang + t + '/' + m + '/' + y; q.tom = q.de.replace('Xem tờ lịch. ', '') + ' (' + thang + ' năm ' + y + ')'; return q;
      }
      if (dang === 'tuansau' || dang === 'tuantruoc') {
        var sau = dang === 'tuansau';
        if (sau ? d + 7 > n : d - 7 < 1) continue;
        x = sau ? d + 7 : d - 7; q.lich = lich; q.dl = { d: d, m: m, y: y };
        q.de = hoa(THU[tt]) + ' tuần này là ngày ' + d + ' ' + thang + '. ' + hoa(THU[tt]) + ' tuần ' + (sau ? 'sau' : 'trước') + ' là ngày bao nhiêu?';
        nhap([{ nhan: 'Ngày', dap: String(x), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Hai ngày cùng thứ ở hai tuần liền nhau cách nhau đúng 7 ngày.'];
        q.giai = d + (sau ? ' + 7 = ' : ' − 7 = ') + x + '. ' + hoa(THU[tt]) + ' tuần ' + (sau ? 'sau' : 'trước') + ' là ngày ' + x + ' ' + thang + '.';
        q.khoa = dang + d + '/' + m + '/' + y; q.tom = q.de; return q;
      }
      if (dang === 'cuoi') {
        q.lich = lich; q.dl = { m: m, y: y };
        q.de = 'Xem tờ lịch. Ngày cuối cùng của ' + thang + ' là thứ mấy?';
        chon4(L.thu(n, m, y));
        q.goiY = ['Tìm ô ghi số lớn nhất trên tờ lịch, rồi dóng thẳng lên dòng ghi tên các thứ.'];
        q.giai = 'Ngày cuối cùng của ' + thang + ' là ngày ' + n + ', nằm ở cột ' + THU[L.thu(n, m, y)] + '.';
        q.khoa = dang + m + '/' + y; q.tom = q.de.replace('Xem tờ lịch. ', '') + ' (' + thang + ' năm ' + y + ')'; return q;
      }
      /* ---------------- Cấp 3: tháng và năm ---------------- */
      if (dang === 'ngaythang') {
        if (m === 2) continue;
        q.dl = { m: m };
        q.de = hoa(thang) + ' có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(n), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Các tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; các tháng 4, 6, 9, 11 có 30 ngày.'];
        q.giai = hoa(thang) + ' có ' + n + ' ngày. (Tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; tháng 4, 6, 9, 11 có 30 ngày; tháng 2 có 28 hoặc 29 ngày.)';
        q.khoa = dang + m; q.tom = q.de; return q;
      }
      if (dang === 'thang31') {
        var hoi = R.chon([30, 31]), dungM = R.chon(hoi === 31 ? [1, 3, 5, 7, 8, 10, 12] : [4, 6, 9, 11]), saiM = R.tron(hoi === 31 ? [2, 4, 6, 9, 11] : [1, 2, 3, 5, 7, 8, 10, 12]).slice(0, 3);
        ds = [dungM].concat(saiM).sort(function (p, r) { return p - r; });
        q.dl = { hoi: hoi, ds: ds };
        q.de = 'Tháng nào dưới đây có ' + hoi + ' ngày?';
        q.kieu = 'chon'; q.luaChon = ds.map(function (z) { return 'Tháng ' + z; }); q.dung = ds.indexOf(dungM); q.dap = 'Tháng ' + dungM;
        q.goiY = ['Các tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; các tháng 4, 6, 9, 11 có 30 ngày; tháng 2 có 28 hoặc 29 ngày.'];
        q.giai = 'Tháng ' + dungM + ' có ' + hoi + ' ngày. ' + saiM.sort(function (p, r) { return p - r; }).map(function (z) { return 'Tháng ' + z + ' có ' + (z === 2 ? '28 hoặc 29' : L.soNgay(z, 2025)) + ' ngày'; }).join('; ') + '.';
        q.khoa = dang + hoi + ds.join('-'); q.tom = q.de + ' (' + q.luaChon.join(', ') + ')'; return q;
      }
      if (dang === 'thang2') {
        var yy = R.chon([2024, 2025, 2026, 2027, 2028, 2030, 2032]), nh = L.nhuan(yy);
        q.dl = { y: yy };
        q.de = 'Năm ' + yy + ' là năm ' + (nh ? 'nhuận' : 'không nhuận') + '. Tháng 2 năm ' + yy + ' có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(nh ? 29 : 28), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Tháng 2 của năm thường có 28 ngày, của năm nhuận có 29 ngày.'];
        q.giai = 'Năm ' + yy + ' là năm ' + (nh ? 'nhuận nên tháng 2 có 29 ngày.' : 'thường (không nhuận) nên tháng 2 có 28 ngày.');
        q.khoa = dang + yy; q.tom = q.de; return q;
      }
      if (dang === 'namngay') {
        k = R.nguyen(0, 2); q.dl = { k: k };
        q.de = ['Một năm có bao nhiêu tháng?', 'Một năm thường (không nhuận) có bao nhiêu ngày?', 'Một năm nhuận có bao nhiêu ngày?'][k];
        nhap([{ nhan: k ? 'Số ngày' : 'Số tháng', dap: String([12, 365, 366][k]), phim: 'numeric', rong: 6 }]);
        q.goiY = [k ? 'Năm thường có 365 ngày; năm nhuận có thêm ngày 29 tháng 2.' : 'Em đọc lần lượt: tháng 1, tháng 2, … cho đến tháng cuối cùng của năm.'];
        q.giai = ['Một năm có 12 tháng: từ tháng 1 đến tháng 12.', 'Năm thường có 365 ngày (tháng 2 có 28 ngày).', 'Năm nhuận có 366 ngày (tháng 2 có 29 ngày).'][k];
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      if (dang === 'quathang') {
        if (m === 12) continue;
        d = n - R.nguyen(0, 3); k = R.nguyen(2, 6); var n2 = L.cong({ d: d, m: m, y: y }, k);
        if (n2.m !== m + 1) continue;
        q.dl = { d: d, m: m, y: y, k: k };
        q.de = 'Ngày ' + d + ' ' + thang + ' năm ' + y + ' là ' + THU[L.thu(d, m, y)] + '. Ngày ' + n2.d + ' tháng ' + n2.m + ' năm ' + y + ' là thứ mấy?';
        chon4(L.thu(n2.d, n2.m, n2.y));
        q.goiY = [hoa(thang) + (m === 2 ? ' năm ' + y : '') + ' có ' + n + ' ngày.', 'Từ ngày ' + d + ' ' + thang + ' đến ngày ' + n2.d + ' tháng ' + n2.m + ' là ' + k + ' ngày sau.'];
        q.giai = hoa(thang) + ' có ' + n + ' ngày nên ngày ' + n2.d + ' tháng ' + n2.m + ' đến sau ngày ' + d + ' ' + thang + ' ' + k + ' ngày. Đếm thêm ' + k + ' ngày kể từ ' + THU[L.thu(d, m, y)] + ' ta được ' + THU[L.thu(n2.d, n2.m, n2.y)] + '.';
        q.khoa = dang + d + '/' + m + '/' + y + k; q.tom = q.de; return q;
      }
      if (dang === 'conlai') {
        if (m === 2) continue;
        d = R.nguyen(Math.max(1, n - 20), n - 2); q.dl = { d: d, m: m };
        q.de = 'Hôm nay là ngày ' + d + ' ' + thang + '. Sau hôm nay, ' + thang + ' còn bao nhiêu ngày nữa?';
        nhap([{ nhan: 'Số ngày còn lại', dap: String(n - d), phim: 'numeric', rong: 5 }]);
        q.goiY = [hoa(thang) + ' có ' + n + ' ngày.', 'Lấy số ngày của tháng trừ đi số chỉ ngày hôm nay.'];
        q.giai = hoa(thang) + ' có ' + n + ' ngày. ' + n + ' − ' + d + ' = ' + (n - d) + '. Sau hôm nay, ' + thang + ' còn ' + (n - d) + ' ngày nữa.';
        q.khoa = dang + d + '/' + m; q.tom = q.de; return q;
      }
      if (dang === 'bo30') {
        k = R.nguyen(0, 1); var dung2 = k ? '1, 3, 5, 7, 8, 10, 12' : '4, 6, 9, 11';
        lc = R.tron(k ? [dung2, '1, 3, 5, 7, 9, 11', '2, 4, 6, 8, 10, 12', '1, 3, 5, 7, 8, 9, 12'] : [dung2, '4, 6, 8, 10', '2, 4, 6, 9', '3, 6, 9, 12']);
        q.dl = { k: k };
        q.de = 'Những tháng nào có ' + (k ? 31 : 30) + ' ngày?';
        q.kieu = 'chon'; q.cot = 1; q.luaChon = lc.map(function (z) { return 'Tháng ' + z; }); q.dung = lc.indexOf(dung2); q.dap = 'Tháng ' + dung2;
        q.goiY = ['Nắm bàn tay lại và đếm tháng trên các khớp và khe ngón tay: tháng rơi vào khớp nhô lên có 31 ngày, tháng rơi vào khe lõm có 30 ngày (riêng tháng 2 có 28 hoặc 29 ngày).'];
        q.giai = 'Các tháng 1, 3, 5, 7, 8, 10, 12 có 31 ngày; các tháng 4, 6, 9, 11 có 30 ngày; tháng 2 có 28 hoặc 29 ngày.';
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      if (dang === 'cungthu') {
        var d1 = R.nguyen(1, 10); k = R.chon([7, 14, 9, 10, 16, 5, 12]);
        if (d1 + k > n) continue;
        q.dl = { d: d1, m: m, y: y, k: k };
        q.de = 'Ngày ' + d1 + ' ' + thang + ' là ' + THU[L.thu(d1, m, y)] + '. Ngày ' + (d1 + k) + ' ' + thang + ' là thứ mấy?';
        chon4(L.thu(d1 + k, m, y));
        q.goiY = ['Ngày ' + (d1 + k) + ' đến sau ngày ' + d1 + ' là ' + k + ' ngày. Cứ 7 ngày thì thứ lặp lại.', k % 7 === 0 ? k + ' ngày là tròn ' + (k / 7) + ' tuần.' : k + ' ngày là ' + Math.floor(k / 7) + ' tuần và ' + (k % 7) + ' ngày.'];
        q.giai = (d1 + k) + ' − ' + d1 + ' = ' + k + ' (ngày)' + (k % 7 === 0 ? ', tròn ' + (k / 7) + ' tuần nên vẫn là ' : ', tức ' + Math.floor(k / 7) + ' tuần và ' + (k % 7) + ' ngày. Đếm thêm ' + (k % 7) + ' ngày kể từ ' + THU[L.thu(d1, m, y)] + ' ta được ') + THU[L.thu(d1 + k, m, y)] + '.';
        q.khoa = dang + d1 + '/' + m + '/' + y + k; q.tom = q.de; return q;
      }
      if (dang === 'tuden2') {
        if (m === 2) continue;   /* không nêu năm nên tránh tháng 2 */
        var da = R.nguyen(1, n - 5), db = R.nguyen(da + 3, Math.min(n, da + 18));
        q.dl = { a: da, b: db, m: m };
        q.de = 'Kể cả ngày ' + da + ' và ngày ' + db + ', từ ngày ' + da + ' đến ngày ' + db + ' ' + thang + ' có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(db - da + 1), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Lấy số chỉ ngày sau trừ số chỉ ngày trước rồi cộng thêm 1, vì phải tính cả ngày đầu tiên.'];
        q.giai = db + ' − ' + da + ' + 1 = ' + (db - da + 1) + '. Có ' + (db - da + 1) + ' ngày (tính cả ngày ' + da + ' và ngày ' + db + ').';
        q.khoa = dang + da + '-' + db + '/' + m; q.tom = q.de; return q;
      }
      /* ---------------- Cấp 4: tính ngày, tính tuần ---------------- */
      if (dang === 'sauN' || dang === 'truocN') {
        k = R.nguyen(8, 40); if (k % 7 === 0 && R() < .7) continue;
        var s2 = dang === 'sauN'; q.dl = { t: t, k: k };
        q.de = 'Hôm nay là ' + THU[t] + '. ' + (s2 ? k + ' ngày nữa' : k + ' ngày trước') + ' là thứ mấy?';
        chon4(mod7(t + (s2 ? k : -k)));
        q.goiY = ['Cứ 7 ngày thì thứ lặp lại. Em chia ' + k + ' cho 7 để xem có mấy tuần và dư mấy ngày.', k + ' : 7 = ' + Math.floor(k / 7) + ' (dư ' + (k % 7) + ').'];
        q.giai = k + ' ngày là ' + Math.floor(k / 7) + ' tuần' + (k % 7 ? ' và ' + (k % 7) + ' ngày. Đếm ' + (s2 ? 'tiếp ' : 'lùi ') + (k % 7) + ' ngày kể từ ' + THU[t] + ' ta được ' : ' tròn nên vẫn là ') + THU[mod7(t + (s2 ? k : -k))] + '.';
        q.khoa = dang + t + '-' + k; q.tom = q.de; return q;
      }
      if (dang === 'tuanngay') {
        k = R.nguyen(15, 69); if (k % 7 === 0) continue;
        q.dl = { k: k };
        q.de = k + ' ngày bằng bao nhiêu tuần và bao nhiêu ngày?';
        nhap([{ nhan: 'Số tuần', dap: String(Math.floor(k / 7)), phim: 'numeric', rong: 5 }, { nhan: 'Số ngày lẻ', dap: String(k % 7), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Một tuần có 7 ngày. Em lấy ' + k + ' chia cho 7: thương là số tuần, số dư là số ngày lẻ.'];
        q.giai = k + ' : 7 = ' + Math.floor(k / 7) + ' (dư ' + (k % 7) + '). Vậy ' + k + ' ngày bằng ' + Math.floor(k / 7) + ' tuần và ' + (k % 7) + ' ngày.';
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      if (dang === 'tuan') {
        k = R.nguyen(3, 12); q.dl = { k: k };
        q.de = k + ' tuần lễ có bao nhiêu ngày?';
        nhap([{ nhan: 'Số ngày', dap: String(7 * k), phim: 'numeric', rong: 5 }]);
        q.goiY = ['Một tuần có 7 ngày.'];
        q.giai = '7 × ' + k + ' = ' + (7 * k) + '. Vậy ' + k + ' tuần lễ có ' + (7 * k) + ' ngày.';
        q.khoa = dang + k; q.tom = q.de; return q;
      }
      if (dang === 'khoang' || dang === 'sinhnhat') {
        k = R.nguyen(12, 75); var A = { d: d, m: m, y: y }, B = L.cong(A, k);
        if (B.y !== y || B.m === m) continue;
        q.dl = { a: A, b: B };
        var ten = R.chon(TEN);
        q.de = dang === 'khoang' ? 'Trong năm ' + y + ', ' + L.viet(B) + ' đến sau ' + L.viet(A) + ' bao nhiêu ngày?'
          : 'Hôm nay là ' + L.viet(A, true) + '. Sinh nhật của ' + ten + ' là ' + L.viet(B) + ' năm nay. Còn bao nhiêu ngày nữa thì đến sinh nhật của ' + ten + '?';
        nhap([{ nhan: 'Số ngày', dap: String(k), phim: 'numeric', rong: 5 }]);
        /* lời giải: số ngày còn lại của tháng đầu + trọn các tháng ở giữa + số ngày của tháng cuối */
        var phan = [n - d], loi = ['Từ sau ngày ' + d + ' đến hết ' + thang + ': ' + n + ' − ' + d + ' = ' + (n - d) + ' (ngày)'];
        for (i = m + 1; i < B.m; i++) { phan.push(L.soNgay(i, y)); loi.push('Tháng ' + i + ': ' + L.soNgay(i, y) + ' ngày'); }
        phan.push(B.d); loi.push('Tháng ' + B.m + ' tính đến ngày ' + B.d + ': ' + B.d + ' ngày');
        q.goiY = ['Tính số ngày còn lại của ' + thang + ' (sau ngày ' + d + '), cộng số ngày của các tháng ở giữa (nếu có), rồi cộng số ngày của tháng ' + B.m + ' tính đến ngày ' + B.d + '.', hoa(thang) + (m === 2 ? ' năm ' + y : '') + ' có ' + n + ' ngày.'];
        q.giai = loi.join('. ') + '. Tất cả: ' + phan.join(' + ') + ' = ' + k + ' (ngày).';
        q.khoa = dang + d + '/' + m + '-' + B.d + '/' + B.m + '/' + y; q.tom = q.de; return q;
      }
      if (dang === 'thangsau') {
        if (m === 12 || d > 28) continue;
        q.dl = { d: d, m: m, y: y };
        q.de = hoa(L.viet({ d: d, m: m, y: y }, true)) + ' là ' + THU[tt] + '. ' + hoa(L.viet({ d: d, m: m + 1, y: y }, true)) + ' là thứ mấy?';
        chon4(L.thu(d, m + 1, y));
        q.goiY = [hoa(thang) + (m === 2 ? ' năm ' + y : '') + ' có ' + n + ' ngày nên hai ngày này cách nhau ' + n + ' ngày.', n + ' : 7 = ' + Math.floor(n / 7) + ' (dư ' + (n % 7) + ').'];
        q.giai = hoa(thang) + ' năm ' + y + ' có ' + n + ' ngày, tức ' + Math.floor(n / 7) + ' tuần' + (n % 7 ? ' và ' + (n % 7) + ' ngày. Đếm thêm ' + (n % 7) + ' ngày kể từ ' + THU[tt] + ' ta được ' : ' tròn nên vẫn là ') + THU[L.thu(d, m + 1, y)] + '.';
        q.khoa = dang + d + '/' + m + '/' + y; q.tom = q.de; return q;
      }
      if (dang === 'ngaysau') {
        k = R.nguyen(8, 30); var C = L.cong({ d: d, m: m, y: y }, k);
        if (C.y !== y || C.m !== m + 1) continue;   /* chỉ sang đúng tháng liền sau để lời giải một phép trừ là đủ */
        q.dl = { d: d, m: m, y: y, k: k };
        q.de = 'Hôm nay là ' + L.viet({ d: d, m: m, y: y }, true) + '. ' + k + ' ngày nữa là ngày nào?';
        nhap([{ nhan: 'Ngày', dap: String(C.d), phim: 'numeric', rong: 5 }, { nhan: 'Tháng', dap: String(C.m), phim: 'numeric', rong: 5 }]);
        q.goiY = [hoa(thang) + (m === 2 ? ' năm ' + y : '') + ' có ' + n + ' ngày: sau hôm nay, ' + thang + ' còn ' + (n - d) + ' ngày.', 'Lấy ' + k + ' trừ đi số ngày còn lại của ' + thang + ' để biết ngày của tháng sau.'];
        q.giai = 'Sau hôm nay, ' + thang + ' còn ' + n + ' − ' + d + ' = ' + (n - d) + ' (ngày). ' + k + ' − ' + (n - d) + ' = ' + C.d + '. Vậy ' + k + ' ngày nữa là ' + L.viet(C) + '.';
        q.dap = 'ngày ' + C.d + ' tháng ' + C.m;
        q.khoa = dang + d + '/' + m + '/' + y + k; q.tom = q.de; return q;
      }
    }
    return { cap: cap, dang: 'tuan7', dl: { k: 0 }, kieu: 'nhap', de: 'Một tuần lễ có bao nhiêu ngày?', o: [{ nhan: 'Số ngày', dap: '7', phim: 'numeric', rong: 5 }], dap: '7', goiY: [], giai: 'Một tuần lễ có 7 ngày.', khoa: 'tuan7x', tom: 'Một tuần lễ có bao nhiêu ngày?' };
  };

  goc.TILI = L;
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
