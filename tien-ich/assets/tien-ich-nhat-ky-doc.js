/* =====================================================================
   TIỆN ÍCH – PHIẾU ĐỌC SÁCH, NHẬT KÝ ĐỌC: lõi mẫu phiếu, bố trí trang, đếm văn bản đã đọc theo năm học (25/12/2026)
   Không đụng tới DOM, chạy được cả trên trang lẫn trong Node. Kiểm bằng tools/tien-ich/kiem/kiem_nhat_ky_doc.py.

   TINK.YEU_CAU[lớp]        → { vh, tt }: số văn bản văn học, văn bản thông tin tối thiểu cần đọc mở rộng trong một năm học
                              (Chương trình môn Ngữ văn 2018, Thông tư 32/2018/TT-BGDĐT: lớp 1 là 10 và 5; lớp 2–5 là 35 và 18)
   TINK.PHIEU['<mức>-<loại>'] → { tieu, phu, khoi[] }   6 mẫu phiếu: mức 1, 2, 3 × văn bản văn học (vh), văn bản thông tin (tt)
        khối: { k: 've' | 'dong' | 'ba' | 'chon' | 'sao', nhan, tl (tỉ lệ chia chỗ), dong (số dòng kẻ tối thiểu), o[] (nhãn 3 ô), lua[] (lựa chọn) }
   TINK.boTri(mã, y0, y1)   → [{ …khối, y, h, soDong }]   xếp các khối cho kín vùng [y0, y1] của trang A4 (mm)
   TINK.hopLe(ngày)         → 'YYYY-MM-DD' có phải ngày thật (2000–2100)
   TINK.namHoc(ngày)        → năm bắt đầu của năm học chứa ngày đó: từ 1/8 năm N đến 31/7 năm N+1 thuộc năm học N–(N+1)
   TINK.thang(ngày)         → vị trí tháng trong năm học: tháng 8 là 0 … tháng 7 là 11
   TINK.chuanMuc(o)         → mục nhật ký đã dọn { ten, tg, loai, the, ngay, trang, sao, ghi } hoặc null nếu thiếu tên hay ngày sai
   TINK.dem(ds, năm)        → { vh, tt, tong, trang, thang[12] }   đếm các mục thuộc năm học đó
   TINK.tienDo(đếm, lớp)    → { vh: { co, can, pc }, tt: { co, can, pc }, thieuVh, thieuTt, dat }
   ===================================================================== */
(function (goc) {
  'use strict';
  var K = {};

  K.YEU_CAU = { 1: { vh: 10, tt: 5 }, 2: { vh: 35, tt: 18 }, 3: { vh: 35, tt: 18 }, 4: { vh: 35, tt: 18 }, 5: { vh: 35, tt: 18 } };
  K.TOI_DA = 500;
  K.LOAI = [
    { id: 'vh', ten: 'Văn bản văn học', ngan: 'Văn học', vd: 'truyện, thơ, kịch', the: ['Truyện', 'Truyện tranh', 'Truyện cổ tích', 'Thơ', 'Kịch'] },
    { id: 'tt', ten: 'Văn bản thông tin', ngan: 'Thông tin', vd: 'khoa học, lịch sử, hướng dẫn', the: ['Khoa học', 'Lịch sử', 'Địa lí', 'Hướng dẫn', 'Báo, tạp chí'] }
  ];
  K.MUC = [
    { id: '1', ten: 'Mức 1', lop: 'Lớp 1–2', phu: 'Vẽ và viết 2–3 câu', kc: 11, nhan: 9 },
    { id: '2', ten: 'Mức 2', lop: 'Lớp 3', phu: 'Nhân vật, chi tiết em thích', kc: 9.5, nhan: 9 },
    { id: '3', ten: 'Mức 3', lop: 'Lớp 4–5', phu: 'Tóm tắt, bài học, nhận xét', kc: 8, nhan: 8 }
  ];
  K.CAO_SAO = 15; K.CAO_CHON = 13; K.CACH = 4; K.NHAN_O = 6;     /* mm: khối tô sao, khối đánh dấu chọn, khoảng cách giữa hai khối, nhãn của từng ô trong khối 3 ô */
  K.VUNG = { y0: 72, y1: 283 };                                   /* vùng đặt các khối trên trang A4 dọc */
  var SAO = { k: 'sao', nhan: 'Em tô màu số ngôi sao em tặng cho cuốn sách' }, SAO_TT = { k: 'sao', nhan: 'Em tô màu số ngôi sao em tặng cho bài đọc' };
  K.PHIEU = {
    '1-vh': { tieu: 'Phiếu đọc sách của em', phu: 'Em vẽ và viết về cuốn sách', khoi: [
      { k: 've', nhan: 'Em vẽ nhân vật hoặc cảnh em thích nhất', tl: 5 },
      { k: 'dong', nhan: 'Em viết 2–3 câu về điều em thích', dong: 3, tl: 3 }, SAO] },
    '1-tt': { tieu: 'Phiếu đọc sách của em', phu: 'Em vẽ và viết về điều mới biết', khoi: [
      { k: 've', nhan: 'Em vẽ điều thú vị nhất em vừa biết', tl: 5 },
      { k: 'dong', nhan: 'Bài đọc nói về', dong: 1, tl: 1 },
      { k: 'dong', nhan: 'Điều em mới biết là', dong: 2, tl: 2 }, SAO_TT] },
    '2-vh': { tieu: 'Phiếu đọc sách', phu: 'Nhân vật và chi tiết em thích', khoi: [
      { k: 'dong', nhan: 'Nhân vật chính là ai? Em thấy nhân vật ấy thế nào?', dong: 2, tl: 2 },
      { k: 'ba', nhan: 'Chuyện gì đã xảy ra?', o: ['Đầu tiên', 'Sau đó', 'Cuối cùng'], dong: 3, tl: 4 },
      { k: 'dong', nhan: 'Chi tiết em thích nhất. Vì sao em thích?', dong: 3, tl: 3 },
      { k: 'dong', nhan: 'Từ ngữ, câu văn hay em muốn ghi lại', dong: 2, tl: 2 }, SAO] },
    '2-tt': { tieu: 'Phiếu đọc sách', phu: 'Những điều em mới biết', khoi: [
      { k: 'dong', nhan: 'Bài đọc nói về điều gì?', dong: 2, tl: 2 },
      { k: 'ba', nhan: 'Ba điều em mới biết', o: ['Điều thứ nhất', 'Điều thứ hai', 'Điều thứ ba'], dong: 3, tl: 4 },
      { k: 'dong', nhan: 'Điều em còn thắc mắc, muốn hỏi thêm', dong: 2, tl: 2 },
      { k: 'dong', nhan: 'Từ ngữ mới em học được', dong: 2, tl: 2 }, SAO_TT] },
    '3-vh': { tieu: 'Phiếu đọc sách', phu: 'Tóm tắt, bài học và nhận xét', khoi: [
      { k: 'dong', nhan: 'Tóm tắt nội dung (3–5 câu)', dong: 5, tl: 5 },
      { k: 'dong', nhan: 'Nhân vật em ấn tượng nhất. Vì sao?', dong: 3, tl: 3 },
      { k: 'dong', nhan: 'Bài học, thông điệp em rút ra', dong: 3, tl: 3 },
      { k: 'dong', nhan: 'Nhận xét của em: điều em thích, điều em chưa thích', dong: 3, tl: 3 },
      { k: 'chon', nhan: 'Em có muốn giới thiệu cuốn sách này cho bạn bè không?', lua: ['Rất muốn', 'Có', 'Chưa chắc'] }, SAO] },
    '3-tt': { tieu: 'Phiếu đọc sách', phu: 'Ý chính và thông tin quan trọng', khoi: [
      { k: 'dong', nhan: 'Ý chính của văn bản', dong: 3, tl: 3 },
      { k: 'dong', nhan: 'Những thông tin quan trọng (3–4 ý)', dong: 5, tl: 5 },
      { k: 'dong', nhan: 'Điều em thấy bổ ích, có thể áp dụng', dong: 3, tl: 3 },
      { k: 'dong', nhan: 'Câu hỏi em muốn tìm hiểu thêm', dong: 2, tl: 2 },
      { k: 'chon', nhan: 'Thông tin trong bài được trình bày bằng', lua: ['Chữ', 'Hình ảnh', 'Bảng, sơ đồ', 'Số liệu'] }, SAO_TT] }
  };

  K.boTri = function (ma, y0, y1) {
    var p = K.PHIEU[ma], muc = K.MUC[+String(ma).charAt(0) - 1], ra = [], coDinh = 0, tongTl = 0, y, conLai;
    if (!p || !muc) return ra;
    if (y0 == null) y0 = K.VUNG.y0; if (y1 == null) y1 = K.VUNG.y1;
    p.khoi.forEach(function (b) { if (b.k === 'sao') coDinh += K.CAO_SAO; else if (b.k === 'chon') coDinh += K.CAO_CHON; else tongTl += b.tl; });
    conLai = (y1 - y0) - coDinh - K.CACH * (p.khoi.length - 1);
    y = y0;
    p.khoi.forEach(function (b) {
      var h = b.k === 'sao' ? K.CAO_SAO : b.k === 'chon' ? K.CAO_CHON : conLai * b.tl / tongTl, o = { k: b.k, nhan: b.nhan, y: y, h: h, soDong: 0 };
      if (b.k === 'dong') o.soDong = Math.floor((h - muc.nhan) / muc.kc + 1e-9);
      if (b.k === 'ba') { o.soDong = Math.floor((h - muc.nhan - K.NHAN_O) / muc.kc + 1e-9); o.o = b.o; }
      if (b.lua) o.lua = b.lua;
      o.toiThieu = b.dong || 0; o.kc = muc.kc; o.caoNhan = muc.nhan;
      ra.push(o); y += h + K.CACH;
    });
    return ra;
  };

  K.hopLe = function (s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s)); if (!m) return false;
    var y = +m[1], mo = +m[2], d = +m[3], n = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= n[mo - 1];
  };
  K.namHoc = function (s) { if (!K.hopLe(s)) return null; var y = +s.slice(0, 4), mo = +s.slice(5, 7); return mo >= 8 ? y : y - 1; };
  K.thang = function (s) { if (!K.hopLe(s)) return -1; var mo = +s.slice(5, 7); return (mo + 4) % 12; };
  K.tenNam = function (n) { return n + '–' + (n + 1); };
  K.ngayVN = function (s) { return K.hopLe(s) ? s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4) : ''; };
  K.TEN_THANG = ['T8', 'T9', 'T10', 'T11', 'T12', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  function gon(s, dai) { return String(s == null ? '' : s).normalize('NFC').replace(/[\s\u00a0]+/g, ' ').trim().slice(0, dai).trim(); }
  K.chuanMuc = function (o) {
    if (!o || typeof o !== 'object') return null;
    var ten = gon(o.ten, 80), ngay = String(o.ngay || ''), trang = Math.floor(+o.trang), sao = Math.floor(+o.sao);
    if (!ten || !K.hopLe(ngay)) return null;
    return { ten: ten, tg: gon(o.tg, 60), loai: o.loai === 'tt' ? 'tt' : 'vh', the: gon(o.the, 30), ngay: ngay,
      trang: trang >= 1 && trang <= 2000 ? trang : 0, sao: sao >= 1 && sao <= 5 ? sao : 0, ghi: gon(o.ghi, 200) };
  };
  K.dem = function (ds, nam) {
    var k = { vh: 0, tt: 0, tong: 0, trang: 0, thang: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] };
    (ds || []).forEach(function (x) {
      if (!x || K.namHoc(x.ngay) !== nam) return;
      k[x.loai === 'tt' ? 'tt' : 'vh']++; k.tong++; k.trang += x.trang > 0 ? x.trang : 0; k.thang[K.thang(x.ngay)]++;
    });
    return k;
  };
  K.tienDo = function (dem, lop) {
    var c = K.YEU_CAU[lop] || K.YEU_CAU[3];
    function mot(co, can) { return { co: co, can: can, pc: Math.min(100, Math.round(co * 100 / can)) }; }
    return { vh: mot(dem.vh, c.vh), tt: mot(dem.tt, c.tt), thieuVh: Math.max(0, c.vh - dem.vh), thieuTt: Math.max(0, c.tt - dem.tt), dat: dem.vh >= c.vh && dem.tt >= c.tt };
  };
  K.cacNam = function (ds, homNay) {
    var co = {}, n = K.namHoc(homNay); if (n != null) co[n] = 1;
    (ds || []).forEach(function (x) { var y = x && K.namHoc(x.ngay); if (y != null) co[y] = 1; });
    return Object.keys(co).map(Number).sort(function (a, b) { return b - a; });
  };
  K.sapXep = function (ds) {   /* mới đọc xếp trước; cùng ngày thì mục thêm sau xếp trước */
    return (ds || []).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return a[0].ngay < b[0].ngay ? 1 : a[0].ngay > b[0].ngay ? -1 : b[1] - a[1]; }).map(function (x) { return x[0]; });
  };

  goc.TINK = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
