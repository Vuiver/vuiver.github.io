/* =====================================================================
   TIỆN ÍCH – LÕI CHẤM BÀI THEO CÂU (28/12/2026), cc58. Không đụng trang, chạy được trong Node.
   Mọi điểm là số nguyên phần trăm (0,25 → 25) nên cộng không sai số.
   Bài: { ten, cau: [{ id, ten, toi, muc: 0|1|2|3, nd }], hs: [{ id, ten, vang }], d: { 'idHs:idCau': điểm }, dat: % để tính là đạt một câu, tron: 'len'|'giu', ns }
   Kiểm bằng kiem/kiem_cham_cau.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {};
  C.TOI_DA = { hs: 120, cau: 60, bai: 40, diem: 10000 };
  C.MUC = ['Chưa xếp mức', 'Mức 1', 'Mức 2', 'Mức 3'];
  function k(h, c) { return h.id + ':' + c.id; }
  C.moi = function (ten, cau, hs) { var b = { ten: ten || 'Bài kiểm tra', cau: [], hs: [], d: {}, dat: 50, tron: 'len', ns: 1 }; (cau || []).forEach(function (c) { C.themCau(b, c); }); (hs || []).forEach(function (h) { C.themHs(b, h.ten || h); }); return b; };
  C.themHs = function (b, ten) { ten = B.gon(ten); if (!ten || b.hs.length >= C.TOI_DA.hs) return null; var h = { id: b.ns++, ten: ten.slice(0, 60), vang: false }; b.hs.push(h); return h; };
  C.themDs = function (b, ds) { var co = {}, n = 0; b.hs.forEach(function (h) { co[h.ten.toLowerCase()] = 1; }); ds.forEach(function (h) { var t = B.gon(h.ten || h).toLowerCase(); if (t && !co[t] && C.themHs(b, h.ten || h)) { co[t] = 1; n++; } }); return n; };
  C.themCau = function (b, c, vt) { if (b.cau.length >= C.TOI_DA.cau) return null; var x = { id: b.ns++, ten: B.gon(c.ten).slice(0, 24) || 'Câu ' + (b.cau.length + 1), toi: c.toi > 0 ? Math.min(Math.round(c.toi), C.TOI_DA.diem) : 100, muc: c.muc >= 1 && c.muc <= 3 ? c.muc : 0, nd: B.gon(c.nd).slice(0, 80) }; if (vt == null) b.cau.push(x); else b.cau.splice(vt, 0, x); return x; };
  C.xoaCau = function (b, i) { var c = b.cau.splice(i, 1)[0]; if (c) b.hs.forEach(function (h) { delete b.d[k(h, c)]; }); };
  C.xoaHs = function (b, i) { var h = b.hs.splice(i, 1)[0]; if (h) b.cau.forEach(function (c) { delete b.d[k(h, c)]; }); };
  /* sửa một câu; hạ điểm tối đa thì điểm đã nhập vượt mức bị hạ theo, trả về số ô bị hạ */
  C.suaCau = function (b, i, m) { var c = b.cau[i], n = 0; if (!c) return 0; if (m.ten != null) c.ten = B.gon(m.ten).slice(0, 24) || c.ten; if (m.nd != null) c.nd = B.gon(m.nd).slice(0, 80); if (m.muc != null) c.muc = m.muc >= 1 && m.muc <= 3 ? +m.muc : 0; if (m.toi > 0) { c.toi = Math.min(Math.round(m.toi), C.TOI_DA.diem); b.hs.forEach(function (h) { if (b.d[k(h, c)] > c.toi) { b.d[k(h, c)] = c.toi; n++; } }); } return n; };
  C.tongToi = function (b) { return b.cau.reduce(function (a, c) { return a + c.toi; }, 0); };
  C.lay = function (b, r, i) { var h = b.hs[r], c = b.cau[i]; return h && c ? b.d[k(h, c)] : undefined; };
  /* đọc điểm một câu → { v } (undefined: để trống) hoặc { loi }. Phím nhanh: đ, + là đủ điểm; s, - là 0 điểm. */
  C.doc = function (cau, chu) {
    var s = B.khongDau(chu); if (!s) return {}; if (/^(d|\+|x|✓|dung|du)$/.test(s)) return { v: cau.toi }; if (/^(s|-|–|sai)$/.test(s)) return { v: 0 };
    var n = B.so(s); if (n !== n) return { loi: cau.ten + ': cần điểm số, ví dụ 0,75' }; if (n < 0) return { loi: cau.ten + ': điểm không được âm' }; if (n > cau.toi) return { loi: cau.ten + ': tối đa ' + B.vietSo(cau.toi) + ' điểm' }; return { v: n };
  };
  C.dat = function (b, r, i, chu) { var h = b.hs[r], c = b.cau[i]; if (!h || !c) return 'Không có ô này'; if (h.vang && B.gon(chu)) return h.ten + ' đang ghi vắng'; var d = C.doc(c, chu); if (d.loi) return d.loi; if (d.v === undefined) delete b.d[k(h, c)]; else b.d[k(h, c)] = d.v; return ''; };
  C.vang = function (b, r, co) { var h = b.hs[r]; if (!h) return; h.vang = !!co; if (co) b.cau.forEach(function (c) { delete b.d[k(h, c)]; }); };
  /* làm tròn tới điểm nguyên; 0,5 trở lên thì làm tròn lên */
  C.tron = function (x, kieu) { return kieu === 'giu' ? x : Math.floor((x + 50) / 100) * 100; };
  /* tổng một em: tong (tổng các câu đã nhập), du (đã nhập đủ câu), diem (điểm ghi sổ, null khi vắng hoặc chưa đủ) */
  C.cuaEm = function (b, r) { var h = b.hs[r], t = 0, n = 0; b.cau.forEach(function (c) { var v = b.d[k(h, c)]; if (v != null) { t += v; n++; } }); var du = n === b.cau.length && n > 0 && !h.vang; return { tong: t, so: n, du: du, diem: du ? C.tron(t, b.tron) : null }; };
  /* một câu: số em có điểm, tổng điểm, tỉ lệ điểm đạt được (phần nghìn), số em đạt (≥ dat % điểm tối đa), đủ điểm, 0 điểm */
  C.cauHoi = function (b, i) {
    var c = b.cau[i], o = { n: 0, tong: 0, tile: null, dat: 0, du: 0, khong: 0, em: [] };
    b.hs.forEach(function (h, r) { var v = b.d[k(h, c)]; if (h.vang || v == null) return; o.n++; o.tong += v; if (v * 100 >= c.toi * b.dat) o.dat++; else o.em.push(r); if (v === c.toi) o.du++; if (v === 0) o.khong++; });
    if (o.n) { o.tile = Math.round(o.tong * 1000 / (o.n * c.toi)); o.tb = Math.round(o.tong / o.n); } return o;
  };
  /* gộp theo mức hoặc theo nội dung: [{ ten, toi, n (lượt làm), tile, cau: [chỉ số] }] */
  C.nhom = function (b, theo) {
    var ra = [], vt = {}; b.cau.forEach(function (c, i) { var t = theo === 'muc' ? C.MUC[c.muc] : c.nd || 'Chưa ghi nội dung', kh = theo === 'muc' ? c.muc : t.toLowerCase(); if (vt[kh] == null) { vt[kh] = ra.length; ra.push({ ma: kh, ten: t, toi: 0, tong: 0, chuan: 0, cau: [], tile: null }); } var g = ra[vt[kh]], x = C.cauHoi(b, i); g.toi += c.toi; g.tong += x.tong; g.chuan += x.n * c.toi; g.cau.push(i); });
    ra.forEach(function (g) { if (g.chuan) g.tile = Math.round(g.tong * 1000 / g.chuan); }); if (theo === 'muc') ra.sort(function (x, y) { return (x.ma || 9) - (y.ma || 9); }); return ra;
  };
  /* câu sai nhiều trước; bằng nhau thì câu nhiều điểm hơn trước, rồi theo thứ tự trong đề */
  C.saiNhieu = function (b) { return b.cau.map(function (c, i) { return { i: i, x: C.cauHoi(b, i) }; }).filter(function (o) { return o.x.n; }).sort(function (p, q) { return p.x.tile - q.x.tile || b.cau[q.i].toi - b.cau[p.i].toi || p.i - q.i; }); };
  C.lop = function (b) {
    var o = { siso: b.hs.length, vang: 0, xong: 0, dang: 0, chua: 0, tong: 0, tb: null, cao: null, thap: null, pho: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], toi: C.tongToi(b) }, thang = o.toi === 1000;
    b.hs.forEach(function (h, r) { if (h.vang) { o.vang++; return; } var e = C.cuaEm(b, r); if (!e.so) { o.chua++; return; } if (!e.du) { o.dang++; return; } o.xong++; o.tong += e.diem; o.cao = o.cao == null ? e.diem : Math.max(o.cao, e.diem); o.thap = o.thap == null ? e.diem : Math.min(o.thap, e.diem); if (o.toi) o.pho[Math.min(10, Math.floor((thang ? C.tron(e.tong) : e.tong * 1000 / o.toi) / 100))]++; });
    if (o.xong) o.tb = Math.round(o.tong / o.xong); return o;
  };
  /* câu, nội dung một em cần ôn lại: các câu dưới ngưỡng đạt */
  C.canOn = function (b, r) { var h = b.hs[r], ra = []; if (!h || h.vang) return ra; b.cau.forEach(function (c, i) { var v = b.d[k(h, c)]; if (v != null && v * 100 < c.toi * b.dat) ra.push(i); }); return ra; };

  /* ---------- Excel ---------- */
  C.raBang = function (b) {
    var x = [['STT', 'Họ và tên'].concat(b.cau.map(function (c) { return c.ten + ' (' + B.vietSo(c.toi) + (c.muc ? '; M' + c.muc : '') + (c.nd ? '; ' + c.nd.replace(/[();]/g, ' ') : '') + ')'; }), ['Tổng', 'Điểm ghi sổ', 'Ghi chú'])];
    b.hs.forEach(function (h, r) { var e = C.cuaEm(b, r); x.push([r + 1, h.ten].concat(b.cau.map(function (c) { var v = b.d[k(h, c)]; return v == null ? '' : v / 100; }), [e.so ? e.tong / 100 : '', e.diem == null ? '' : e.diem / 100, h.vang ? 'Vắng' : ''])); });
    x.push([]); x.push(['', 'Tỉ lệ điểm đạt được'].concat(b.cau.map(function (c, i) { var t = C.cauHoi(b, i).tile; return t == null ? '' : B.vietSo(t * 10) + '%'; }))); x.push(['', 'Số em đạt'].concat(b.cau.map(function (c, i) { var t = C.cauHoi(b, i); return t.n ? t.dat + '/' + t.n : ''; }))); return x;
  };
  /* tiêu đề cột trong tệp: “Câu 1 (0,5; M2; Phép chia)”, “Câu 1 [0,5]”, “Câu 3 - 1 điểm”, “Bài 2a” */
  C.docTieu = function (s) {
    s = B.gon(s); var o = { ten: s, toi: 0, muc: 0, nd: '' }, m = /^(.*?)\s*[(\[](.*)[)\]]\s*$/.exec(s) || /^(.+?)\s*[-–:]\s*(\d+(?:[.,]\d+)?\s*(?:đ|điểm))$/i.exec(s); if (!m) return o; o.ten = B.gon(m[1]) || s;
    m[2].split(/[;|]/).forEach(function (p) { p = B.gon(p); var kd = B.khongDau(p), x; if (!p) return; if ((x = /^(\d+(?:[.,]\d{1,2})?) ?(d|diem)?$/.exec(kd))) { o.toi = B.so(x[1]); return; } if ((x = /^(?:m|muc) ?([123])$/.exec(kd))) { o.muc = +x[1]; return; } o.nd = o.nd ? o.nd + ', ' + p : p; }); return o;
  };
  C.TRUONG = [{ ma: 'ten', ten: 'Họ và tên', tu: ['ho va ten', 'ho ten', 'ho va ten hoc sinh', 'ho ten hoc sinh', 'ten hoc sinh', 'hoc sinh', 'ho dem', 'ho va dem', 'ho va ten dem'] }, { ma: 'ten2', ten: 'Tên (ghép thêm)', tu: ['ten'] }];
  var RE_BO = /^(stt|tt|so tt|so thu tu|tong|tong diem|tong cong|cong|diem|diem ghi so|diem lam tron|ghi chu|gioi tinh|ngay sinh|lop|nu|xep loai|nhan xet)$/;
  C.tuBang = function (ten, g) {
    var b = C.moi(ten), bo = 0, la = g.la.filter(function (x) { return !RE_BO.test(B.khongDau(x.ten).replace(/ ?[(\[].*$/, '')); }), vg = g.la.filter(function (x) { return /^ghi chu$/.test(B.khongDau(x.ten)); })[0];
    la.slice(0, C.TOI_DA.cau).forEach(function (x) { var t = C.docTieu(x.ten), gt = g.dong.map(function (d) { return B.so(d[x.i]); }).filter(function (v) { return v != null && v === v; }), cao = gt.length ? Math.max.apply(null, gt) : 0; if (!t.toi) t.toi = cao > 0 ? (cao <= 100 ? Math.ceil(cao / 25) * 25 : Math.ceil(cao / 50) * 50) : 100; var c = C.themCau(b, t); c.cot = x.i; });
    g.dong.forEach(function (d) { var h = C.themHs(b, d[g.cot.ten]); if (!h) return; if (vg && /vang/.test(B.khongDau(d[vg.i]))) { h.vang = true; return; } b.cau.forEach(function (c) { var v = C.doc(c, d[c.cot]); if (v.loi) bo++; else if (v.v !== undefined) b.d[k(h, c)] = v.v; }); });
    b.cau.forEach(function (c) { delete c.cot; }); b.bo = bo; return b;
  };
  C.nhan = function (x) {
    if (!x || !Array.isArray(x.cau) || !Array.isArray(x.hs)) return null; var b = { ten: B.gon(x.ten).slice(0, 60) || 'Bài kiểm tra', cau: [], hs: [], d: {}, dat: x.dat >= 10 && x.dat <= 100 ? Math.round(x.dat) : 50, tron: x.tron === 'giu' ? 'giu' : 'len', ns: 1 }, ids = {}, m = 0;
    x.cau.slice(0, C.TOI_DA.cau).forEach(function (c) { if (!c || !(c.id > 0) || ids[c.id] || !(c.toi > 0)) return; ids[c.id] = 1; b.cau.push({ id: +c.id, ten: B.gon(c.ten).slice(0, 24) || 'Câu', toi: Math.min(Math.round(c.toi), C.TOI_DA.diem), muc: c.muc >= 1 && c.muc <= 3 ? +c.muc : 0, nd: B.gon(c.nd).slice(0, 80) }); m = Math.max(m, +c.id); });
    x.hs.slice(0, C.TOI_DA.hs).forEach(function (h) { if (!h || !(h.id > 0) || ids[h.id] || !B.gon(h.ten)) return; ids[h.id] = 1; b.hs.push({ id: +h.id, ten: B.gon(h.ten).slice(0, 60), vang: !!h.vang }); m = Math.max(m, +h.id); });
    b.hs.forEach(function (h) { if (!h.vang) b.cau.forEach(function (c) { var v = (x.d || {})[k(h, c)]; if (typeof v === 'number' && v >= 0 && v <= c.toi && Math.round(v) === v) b.d[k(h, c)] = v; }); }); b.ns = m + 1; return b;
  };
  /* khung đề mẫu; tạo nhanh từ dòng chữ: “10 câu 0,5; 3 câu 1; 1 câu 2” */
  C.docKhung = function (s) {
    var ra = [], loi = ''; String(s || '').split(/[;\n]+/).forEach(function (p) { var kd = B.khongDau(p), m; if (!kd || loi) return; m = /^(\d{1,2}) ?(?:cau|bai)? ?(?:x|×|\*|moi cau|,)? ?(\d+(?:[.,]\d{1,2})?) ?(?:d|diem)?(?: ?(?:muc|m) ?([123]))?$/.exec(kd); if (!m || !+m[1] || !(B.so(m[2]) > 0)) { loi = 'Chưa đọc được “' + B.gon(p) + '”. Mẫu: 10 câu 0,5; 3 câu 1 mức 2'; return; } for (var i = 0; i < +m[1]; i++) ra.push({ toi: B.so(m[2]), muc: m[3] ? +m[3] : 0 }); });
    if (!loi && !ra.length) loi = 'Hãy ghi số câu và số điểm'; if (!loi && ra.length > C.TOI_DA.cau) loi = 'Tối đa ' + C.TOI_DA.cau + ' câu'; ra.forEach(function (c, i) { c.ten = 'Câu ' + (i + 1); c.nd = ''; }); return loi ? { loi: loi } : { cau: ra };
  };
  C.MAU = [
    { ten: 'Toán cuối kì: 8 câu', khung: '4 câu 1 mức 1; 2 câu 1 mức 2; 1 câu 2 mức 2; 1 câu 2 mức 3' },
    { ten: 'Trắc nghiệm 20 câu', khung: '10 câu 0,5 mức 1; 6 câu 0,5 mức 2; 4 câu 0,5 mức 3' },
    { ten: 'Trắc nghiệm và tự luận', khung: '8 câu 0,5 mức 1; 2 câu 1 mức 2; 2 câu 1 mức 2; 1 câu 2 mức 3' }
  ];
  goc.TICC = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
