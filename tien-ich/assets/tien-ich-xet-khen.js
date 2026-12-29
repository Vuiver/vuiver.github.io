/* =====================================================================
   TIỆN ÍCH – LÕI XÉT MỨC ĐÁNH GIÁ, KHEN THƯỞNG TIỂU HỌC (28/12/2026), cc56. Không đụng trang, chạy được trong Node.
   Quy tắc: Thông tư 27/2020/TT-BGDĐT, điểm a khoản 2 Điều 9 (bốn mức) và Điều 13 (khen thưởng);
   Thông tư 89/2026/TT-BGDĐT (hiệu lực 01/12/2026) không sửa hai điểm này.
   Lớp: { ten, khoi: 1–5, mon: { mã: 0|1 }, kt: { mã: 0|1 }, hs: [{ id, ten, gt, tb, v: { mã: 'T'|'H'|'D'|'C'|'-', 'mã.d': 0–10 } }], ns }
     tb: thầy cô xác nhận em có thành tích xuất sắc ở một môn hoặc tiến bộ rõ rệt ở một phẩm chất, năng lực, được tập thể lớp công nhận.
   Bậc: 3 Hoàn thành xuất sắc, 2 Hoàn thành tốt, 1 Hoàn thành, 0 Chưa hoàn thành; mức của em là bậc thấp nhất trong mọi điều kiện.
   Kiểm bằng kiem/kiem_xet_khen.py (vét cạn tổ hợp so với bộ quy tắc viết độc lập).
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {};
  C.TOI_DA = { hs: 120, lop: 30 };
  C.MUC = ['Chưa hoàn thành', 'Hoàn thành', 'Hoàn thành tốt', 'Hoàn thành xuất sắc'];
  C.DANH = { xs: 'Học sinh Xuất sắc', tb: 'Học sinh Tiêu biểu hoàn thành tốt trong học tập và rèn luyện' };
  /* lop: khối bắt buộc có môn; kt: khối có bài kiểm tra định kì; tu: cách ghi khác trong tệp Excel (không dấu) */
  C.MON = [
    { ma: 'tv', ten: 'Tiếng Việt', ngan: 'TV', lop: '12345', kt: '12345', tu: 'tieng viet|tv' }, { ma: 'to', ten: 'Toán', ngan: 'Toán', lop: '12345', kt: '12345', tu: 'toan' },
    { ma: 'nn', ten: 'Ngoại ngữ 1', ngan: 'NN1', lop: '345', kt: '345', chon: '12', tu: 'ngoai ngu(?: 1)?|tieng anh|nn ?1?|ta' }, { ma: 'dd', ten: 'Đạo đức', ngan: 'ĐĐ', lop: '12345', kt: '', tu: 'dao duc|dd' },
    { ma: 'xh', ten: 'Tự nhiên và Xã hội', ngan: 'TNXH', lop: '123', kt: '', tu: 'tu nhien (?:va |& ?)?xa hoi|tn ?& ?xh|tnxh|tn - xh' }, { ma: 'su', ten: 'Lịch sử và Địa lí', ngan: 'LS&ĐL', lop: '45', kt: '45', tu: 'lich su (?:va |& ?)?dia l[iy]|ls ?& ?dl|lsdl|ls - dl' },
    { ma: 'kh', ten: 'Khoa học', ngan: 'KH', lop: '45', kt: '45', tu: 'khoa hoc|kh' }, { ma: 'ti', ten: 'Tin học', ngan: 'Tin', lop: '345', kt: '345', tu: '(?:tin hoc (?:va |& ?)cong nghe )?tin hoc|tin' }, { ma: 'cn', ten: 'Công nghệ', ngan: 'CN', lop: '345', kt: '345', tu: '(?:tin hoc (?:va |& ?)cong nghe )?cong nghe|cn' },
    { ma: 'gd', ten: 'Giáo dục thể chất', ngan: 'GDTC', lop: '12345', kt: '', tu: 'giao duc the chat|gdtc|the duc' }, { ma: 'an', ten: 'Âm nhạc', ngan: 'ÂN', lop: '12345', kt: '', tu: '(?:nghe thuat (?:- )?)?am nhac|an' }, { ma: 'mt', ten: 'Mĩ thuật', ngan: 'MT', lop: '12345', kt: '', tu: '(?:nghe thuat (?:- )?)?m[iy] thuat|mt' },
    { ma: 'hd', ten: 'Hoạt động trải nghiệm', ngan: 'HĐTN', lop: '12345', kt: '', tu: 'hoat dong trai nghiem|hdtn' }, { ma: 'dt', ten: 'Tiếng dân tộc thiểu số', ngan: 'TDT', lop: '', kt: '', chon: '12345', tu: 'tieng dan toc(?: thieu so)?|tdt(?:ts)?' }
  ];
  C.PC = [['yn', 'Yêu nước', 'YN', 'yeu nuoc|yn'], ['na', 'Nhân ái', 'NA', 'nhan ai|na'], ['cc', 'Chăm chỉ', 'CC', 'cham chi|cc'], ['tr', 'Trung thực', 'TT', 'trung thuc'], ['ng', 'Trách nhiệm', 'TN', 'trach nhiem']];
  C.NL = [['tc', 'Tự chủ và tự học', 'TC-TH', 'tu chu (?:va |& ?)?tu hoc|tcth|tc - th'], ['gt', 'Giao tiếp và hợp tác', 'GT-HT', 'giao tiep (?:va |& ?)?hop tac|gtht|gt - ht'], ['vd', 'Giải quyết vấn đề và sáng tạo', 'GQVĐ-ST', 'giai quyet van de (?:va |& ?)?sang tao|gqvd(?: ?&? ?st)?|gqvd - st'],
    ['nk', 'Ngôn ngữ', 'NNg', 'ngon ngu'], ['tt', 'Tính toán', 'TTo', 'tinh toan'], ['kk', 'Khoa học', 'NLKH', 'khoa hoc'], ['ck', 'Công nghệ', 'NLCN', 'cong nghe'], ['tk', 'Tin học', 'NLTin', 'tin hoc'], ['tm', 'Thẩm mĩ', 'TMĩ', 'tham m[iy]'], ['tl', 'Thể chất', 'TCh', 'the chat']];
  C.monCua = function (khoi) { return C.MON.filter(function (m) { return m.lop.indexOf(khoi) >= 0 || (m.chon || '').indexOf(khoi) >= 0; }); };
  C.moi = function (ten, khoi, hs) { var l = { ten: ten || 'Lớp', khoi: khoi >= 1 && khoi <= 5 ? +khoi : 1, mon: {}, kt: {}, hs: [], ns: 1 }; C.macDinh(l); (hs || []).forEach(function (h) { C.themHs(l, h); }); return l; };
  C.macDinh = function (l) { l.mon = {}; l.kt = {}; C.monCua(l.khoi).forEach(function (m) { l.mon[m.ma] = m.lop.indexOf(l.khoi) >= 0 ? 1 : 0; l.kt[m.ma] = m.kt.indexOf(l.khoi) >= 0 ? 1 : 0; }); };
  C.themHs = function (l, h) { var t = B.gon(h && h.ten || h); if (!t || typeof t !== 'string' || l.hs.length >= C.TOI_DA.hs) return null; var x = { id: l.ns++, ten: t.slice(0, 60), gt: h && (h.gt === 'nu' || h.gt === 'nam') ? h.gt : '', tb: 0, v: {} }; l.hs.push(x); return x; };
  C.themDs = function (l, ds) { var co = {}, n = 0; l.hs.forEach(function (h) { co[h.ten.toLowerCase()] = h; }); ds.forEach(function (h) { var t = B.gon(h.ten || h).toLowerCase(); if (!t) return; if (co[t]) { if (h.gt && !co[t].gt) co[t].gt = h.gt; return; } var x = C.themHs(l, h); if (x) { co[t] = x; n++; } }); return n; };
  /* các điều kiện của một lớp theo thứ tự cột: { ma, loai: 'mon'|'diem'|'pc'|'nl', ten, ngan } */
  C.cot = function (l) {
    var ra = []; C.monCua(l.khoi).forEach(function (m) { if (!l.mon[m.ma]) return; ra.push({ ma: m.ma, loai: 'mon', ten: m.ten, ngan: m.ngan }); if (l.kt[m.ma]) ra.push({ ma: m.ma + '.d', loai: 'diem', ten: 'Điểm ' + m.ten, ngan: 'Điểm', mon: m.ma, tenMon: m.ten }); });
    C.PC.forEach(function (p) { ra.push({ ma: p[0], loai: 'pc', ten: p[1], ngan: p[2] }); }); C.NL.forEach(function (p, i) { ra.push({ ma: p[0], loai: 'nl', ten: p[1], ngan: p[2], dacThu: i > 2 }); }); return ra;
  };
  C.CHU = { mon: { T: 'Hoàn thành tốt', H: 'Hoàn thành', C: 'Chưa hoàn thành', '-': 'Không học' }, pc: { T: 'Tốt', D: 'Đạt', C: 'Cần cố gắng' } };
  C.chuMuc = function (loai, v) { return (loai === 'mon' ? C.CHU.mon : C.CHU.pc)[v] || ''; };
  /* đọc một ô → { v } hoặc { loi } */
  C.doc = function (loai, chu, ten) {
    var s = B.khongDau(chu).replace(/\.$/, ''); if (!s) return {};
    if (loai === 'diem') { s = s.replace(/[,.]0+$/, ''); if (!/^\d+$/.test(s) || +s > 10) return { loi: (ten || 'Điểm') + ': điểm kiểm tra định kì là số nguyên từ 0 đến 10' }; return { v: +s }; }
    if (loai === 'mon') { if (/^(t|htt|hoan thanh tot|tot)$/.test(s)) return { v: 'T' }; if (/^(h|ht|hoan thanh)$/.test(s)) return { v: 'H' }; if (/^(c|cht|chua hoan thanh)$/.test(s)) return { v: 'C' }; if (/^(-|–|—|khong hoc|mien)$/.test(s)) return { v: '-' }; return { loi: (ten || 'Môn học') + ': gõ T, H hoặc C (dấu – nếu em không học môn này)' }; }
    if (/^(t|tot)$/.test(s)) return { v: 'T' }; if (/^(d|dat)$/.test(s)) return { v: 'D' }; if (/^(c|ccg|can co gang)$/.test(s)) return { v: 'C' }; return { loi: (ten || 'Phẩm chất, năng lực') + ': gõ T, Đ hoặc C' };
  };
  C.dat = function (h, c, chu) { var d = C.doc(c.loai, chu, c.ten); if (d.loi) return d.loi; if (c.loai === 'diem' && h.v[c.mon] === '-' && d.v != null) return 'Em ' + h.ten + ' không học môn này'; if (d.v === undefined) delete h.v[c.ma]; else h.v[c.ma] = d.v; if (d.v === '-') delete h.v[c.ma + '.d']; return ''; };
  function bac(loai, v) { return loai === 'diem' ? (v >= 9 ? 3 : v >= 7 ? 2 : v >= 5 ? 1 : 0) : v === 'T' ? 3 : v === 'C' ? 0 : 1; }
  C.bac = bac;
  /* xét một em: { muc: 0–3 hoặc null khi chưa đủ dữ liệu, tran: mức cao nhất còn có thể, thieu: [cột trống], danh: 'xs'|'tb'|'xet'|'', can: { 1:[], 2:[], 3:[] } các điều kiện chưa đạt của từng mức } */
  C.xet = function (l, h, cot) {
    var o = { muc: null, tran: 3, thieu: [], danh: '', can: { 1: [], 2: [], 3: [] }, co: 0 };
    (cot || C.cot(l)).forEach(function (c) { var v = h.v[c.ma]; if (v === '-' || (c.mon && h.v[c.mon] === '-')) return; if (v == null) { o.thieu.push(c); return; } o.co++; var b = bac(c.loai, v); if (b < o.tran) o.tran = b; for (var m = 1; m <= 3; m++) if (b < m) o.can[m].push(c); });
    if (o.co && (!o.thieu.length || o.tran === 0)) o.muc = o.tran; if (o.muc === 3) o.danh = 'xs'; else if (o.muc === 2) o.danh = h.tb ? 'tb' : 'xet'; return o;
  };
  /* câu giải thích một điều kiện chưa đạt của mức m */
  C.viSao = function (h, c, m) { var v = h.v[c.ma]; if (c.loai === 'diem') return 'bài kiểm tra ' + c.tenMon + ' được ' + v + ' điểm, cần từ ' + (m === 3 ? 9 : m === 2 ? 7 : 5); if (c.loai === 'mon') return 'môn ' + c.ten + ' ở mức ' + C.CHU.mon[v] + ', cần ' + (m > 1 ? 'Hoàn thành tốt' : 'Hoàn thành trở lên'); return (c.loai === 'pc' ? 'phẩm chất ' : 'năng lực ') + c.ten + ' ở mức ' + C.CHU.pc[v] + ', cần ' + (m > 1 ? 'Tốt' : 'Đạt trở lên'); };
  C.vietTat = function (h, c) { var v = h.v[c.ma]; return c.loai === 'diem' ? c.tenMon + ' ' + v + ' điểm' : c.ten + ' ' + (v === 'D' ? 'Đ' : v); };
  C.thongKe = function (l) {
    var cot = C.cot(l), o = { siso: l.hs.length, nu: 0, muc: [0, 0, 0, 0], mucNu: [0, 0, 0, 0], chua: 0, danh: { xs: 0, tb: 0, xet: 0 }, danhNu: { xs: 0, tb: 0, xet: 0 }, cot: cot.map(function (c) { return { c: c, T: 0, H: 0, C: 0, khong: 0, trong: 0, n: 0, tong: 0, dai: [0, 0, 0, 0] }; }), suyt: [], em: [] };
    l.hs.forEach(function (h, r) {
      var x = C.xet(l, h, cot), nu = h.gt === 'nu'; o.em.push(x); if (nu) o.nu++; if (x.muc == null) o.chua++; else { o.muc[x.muc]++; if (nu) o.mucNu[x.muc]++; } if (x.danh) { o.danh[x.danh]++; if (nu) o.danhNu[x.danh]++; }
      if (x.muc != null && x.muc < 3 && x.can[x.muc + 1].length === 1) o.suyt.push({ r: r, len: x.muc + 1, c: x.can[x.muc + 1][0] });
      cot.forEach(function (c, i) { var v = h.v[c.ma], q = o.cot[i]; if (v === '-' || (c.mon && h.v[c.mon] === '-')) q.khong++; else if (v == null) q.trong++; else if (c.loai === 'diem') { q.n++; q.tong += v; q.dai[bac('diem', v)]++; } else { q.n++; q[v === 'D' ? 'H' : v]++; } });
    }); return o;
  };

  /* ---------- Excel ---------- */
  function re(s) { return new RegExp('^(?:' + s + ')$'); }
  C.truong = function (l) {
    var ra = [{ ma: 'ten', ten: 'Họ và tên', tu: ['ho va ten', 'ho ten', 'ho va ten hoc sinh', 'ho ten hoc sinh', 'ten hoc sinh', 'hoc sinh', 'ho dem', 'ho va ten dem', 'ho'] }, { ma: 'ten2', ten: 'Tên (cột riêng)', tu: ['ten'] }, { ma: 'phai', ten: 'Giới tính', tu: ['gioi tinh', 'gt', 'nu', 'nam/nu', 'phai'] }], mon = C.monCua(l.khoi).filter(function (m) { return l.mon[m.ma]; });
    mon.forEach(function (m) { if (l.kt[m.ma]) ra.push({ ma: m.ma + '.d', ten: 'Điểm ' + m.ten, tu: [re('(?:' + m.tu + ') (?:- )?(?:diem.*|d|kt.*|ktdk.*|bkt.*)'), re('(?:diem|d|ktdk|kt)(?: ktdk| kt| bkt| dinh ki| cuoi nam| cuoi ki(?: \\w+)?| mon)* (?:- )?(?:' + m.tu + ')')] }); });
    mon.forEach(function (m) { ra.push({ ma: m.ma, ten: m.ten, tu: [re('(?:mon )?(?:' + m.tu + ')(?: (?:- )?(?:muc.*|mdd|xl|xep loai|danh gia|nhan xet))?')] }); });
    C.PC.concat(C.NL).forEach(function (p, i) { ra.push({ ma: p[0], ten: (i < 5 ? 'PC ' : 'NL ') + p[1], tu: [re('(?:nhung )?' + (i < 5 ? '(?:pham chat|pc)' : '(?:nang luc|nl)') + '(?: (?:chu yeu|chung|cot loi|dac thu|cua hoc sinh))*(?: -)? (?:' + p[3] + ')(?: (?:- )?muc.*)?'), re(p[3])] }); });
    ra.push({ ma: 'tb', ten: 'Tiêu biểu', tu: ['tieu bieu', 'tieu bieu x', 'xac nhan tieu bieu'] }); return ra;
  };
  /* gộp bảng đã ghép cột (TILU.nhapBang) vào lớp: em có sẵn thì cập nhật, chưa có thì thêm. Cột môn chỉ có điểm số thì ghi vào điểm. → { them, sua, o, bo } */
  C.tuBang = function (l, g) {
    var kq = { them: 0, sua: 0, o: 0, bo: 0 }, co = {}, cot = C.cot(l); l.hs.forEach(function (h) { var t = h.ten.toLowerCase(); (co[t] = co[t] || []).push(h); });
    g.dong.forEach(function (d) {
      var ten = B.gon(d[g.cot.ten]); if (!ten) return; var ds = co[ten.toLowerCase().slice(0, 60)], h = ds && ds.length ? ds.shift() : null, gt = B.khongDau(g.cot.phai == null ? '' : d[g.cot.phai]); if (h) kq.sua++; else { h = C.themHs(l, ten); if (!h) return; kq.them++; }
      if (/^(nu|x|n)$/.test(gt)) h.gt = 'nu'; else if (/^nam$/.test(gt)) h.gt = 'nam';
      if (g.cot.tb != null) h.tb = B.gon(d[g.cot.tb]) && !/^(0|khong|k)$/.test(B.khongDau(d[g.cot.tb])) ? 1 : 0;
      cot.forEach(function (c) { var i = g.cot[c.ma]; if (i == null) return; var s = B.gon(d[i]); if (!s) return; var x = c, dc = null; if (c.loai === 'mon' && /^\d+([.,]\d+)?$/.test(s) && l.kt[c.ma] && g.cot[c.ma + '.d'] == null) { cot.forEach(function (y) { if (y.ma === c.ma + '.d') dc = y; }); x = dc || c; } if (C.dat(h, x, s)) kq.bo++; else kq.o++; });
    }); return kq;
  };
  C.raBang = function (l) {
    var cot = C.cot(l), x = [['STT', 'Họ và tên', 'Giới tính'].concat(cot.map(function (c) { return (c.loai === 'pc' ? 'PC ' : c.loai === 'nl' ? 'NL ' : '') + c.ten; }), ['Tiêu biểu', 'Mức đánh giá', 'Danh hiệu', 'Điều kiện chưa đạt mức kế tiếp'])];
    l.hs.forEach(function (h, r) { var o = C.xet(l, h, cot); x.push([r + 1, h.ten, h.gt === 'nu' ? 'Nữ' : h.gt === 'nam' ? 'Nam' : ''].concat(cot.map(function (c) { var v = h.v[c.ma]; return v == null ? '' : v === 'D' ? 'Đ' : v; }), [h.tb ? 'x' : '', o.muc == null ? 'Còn trống ' + o.thieu.length + ' ô' : C.MUC[o.muc], C.DANH[o.danh] || '', o.muc != null && o.muc < 3 ? o.can[o.muc + 1].map(function (c) { return C.vietTat(h, c); }).join('; ') : ''])); });
    return x;
  };
  C.nhan = function (x) {
    if (!x || typeof x !== 'object' || !Array.isArray(x.hs) || !(x.khoi >= 1 && x.khoi <= 5)) return null; var l = C.moi(B.gon(x.ten).slice(0, 60) || 'Lớp', Math.floor(x.khoi)), id = {}, lon = 0;
    C.monCua(l.khoi).forEach(function (m) { if (x.mon && x.mon[m.ma] != null) l.mon[m.ma] = x.mon[m.ma] ? 1 : 0; if (x.kt && x.kt[m.ma] != null) l.kt[m.ma] = x.kt[m.ma] ? 1 : 0; });
    var loai = {}; C.MON.forEach(function (m) { loai[m.ma] = 'mon'; loai[m.ma + '.d'] = 'diem'; }); C.PC.concat(C.NL).forEach(function (p) { loai[p[0]] = 'pc'; });
    x.hs.slice(0, C.TOI_DA.hs).forEach(function (h) { if (!h || typeof h !== 'object' || typeof h.ten !== 'string' || !B.gon(h.ten)) return; var i = h.id > 0 && !id[h.id] ? h.id : null, o = { id: i, ten: B.gon(h.ten).slice(0, 60), gt: h.gt === 'nu' || h.gt === 'nam' ? h.gt : '', tb: h.tb ? 1 : 0, v: {} }; if (i) { id[i] = 1; lon = Math.max(lon, i); } if (h.v && typeof h.v === 'object') Object.keys(h.v).forEach(function (k) { var v = h.v[k], t = loai[k]; if (t === 'diem' ? typeof v === 'number' && v >= 0 && v <= 10 && v % 1 === 0 : t === 'mon' ? v === 'T' || v === 'H' || v === 'C' || v === '-' : t === 'pc' && (v === 'T' || v === 'D' || v === 'C')) o.v[k] = v; }); l.hs.push(o); });
    l.hs.forEach(function (h) { if (!h.id) h.id = ++lon; }); l.ns = lon + 1; return l;
  };
  goc.TIXM = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
