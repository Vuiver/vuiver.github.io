/* =====================================================================
   TIỆN ÍCH – LÕI BẢNG THEO DÕI THEO DANH SÁCH LỚP (28/12/2026), cc60. Không đụng trang, chạy được trong Node.
   Bảng: { ten, hs: [{ id, ten, gt }], cot: [{ id, ten, kieu: 'tich'|'tien'|'so'|'ghi', muc }], o: { 'idHs:idCot': giá trị }, ns: số id kế tiếp }
   Giá trị: tich 1 · tien số đồng · so số nguyên phần trăm (7,5 → 750) · ghi chữ. Ô trống thì không có khóa.
   Kiểm bằng kiem/kiem_theo_doi.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), T = {};
  T.TOI_DA = { hs: 120, cot: 40, bang: 30 };
  T.KIEU = { tich: 'Đánh dấu', tien: 'Số tiền', so: 'Số', ghi: 'Ghi chú' };
  function k(h, c) { return h.id + ':' + c.id; }
  T.chep = function (b) { return JSON.parse(JSON.stringify(b)); };
  T.moi = function (ten, dsHs, dsCot) {
    var b = { ten: ten || 'Bảng mới', hs: [], cot: [], o: {}, ns: 1 };
    (dsHs || []).forEach(function (h) { T.themHs(b, h.ten || h, h.gt); }); (dsCot || []).forEach(function (c) { T.themCot(b, c.ten, c.kieu, c.muc); }); return b;
  };
  T.themHs = function (b, ten, gt) { ten = B.gon(ten); if (!ten || b.hs.length >= T.TOI_DA.hs) return null; var h = { id: b.ns++, ten: ten.slice(0, 60), gt: gt === 'nu' || gt === 'nam' ? gt : '' }; b.hs.push(h); return h; };
  T.themCot = function (b, ten, kieu, muc, vt) {
    if (b.cot.length >= T.TOI_DA.cot) return null; var c = { id: b.ns++, ten: B.gon(ten).slice(0, 60) || 'Cột ' + (b.cot.length + 1), kieu: T.KIEU[kieu] ? kieu : 'tich', muc: kieu === 'tien' && muc > 0 ? muc : 0 };
    if (vt == null) b.cot.push(c); else b.cot.splice(vt, 0, c); return c;
  };
  T.xoaCot = function (b, i) { var c = b.cot.splice(i, 1)[0]; if (c) b.hs.forEach(function (h) { delete b.o[k(h, c)]; }); };
  T.xoaHs = function (b, i) { var h = b.hs.splice(i, 1)[0]; if (h) b.cot.forEach(function (c) { delete b.o[k(h, c)]; }); };
  T.doiCho = function (b, i, j) { if (j < 0 || j >= b.cot.length) return false; var c = b.cot.splice(i, 1)[0]; b.cot.splice(j, 0, c); return true; };
  /* đổi tên, kiểu, mức của cột; ô không đọc được theo kiểu mới thì bỏ trống. Trả về số ô bị bỏ */
  T.doiCot = function (b, i, m) {
    var c = b.cot[i], bo = 0; if (!c) return 0; var tho = b.hs.map(function (h, r) { return T.tho(b, r, i); }), cu = c.kieu;
    c.ten = B.gon(m.ten).slice(0, 60) || c.ten; if (T.KIEU[m.kieu]) c.kieu = m.kieu; c.muc = c.kieu === 'tien' && m.muc > 0 ? Math.round(m.muc) : 0;
    if (c.kieu !== cu) b.hs.forEach(function (h, r) { if (!tho[r]) return; var d = T.doc(c, tho[r]); if (d.loi || d.v === undefined) { delete b.o[k(h, c)]; bo++; } else b.o[k(h, c)] = d.v; });
    return bo;
  };
  /* thêm các em chưa có tên trong bảng (so theo tên viết liền, không phân biệt hoa thường); trả về số em thêm được */
  T.themDs = function (b, ds) { var co = {}, n = 0; b.hs.forEach(function (h) { co[h.ten.toLowerCase()] = 1; }); ds.forEach(function (h) { var t = B.gon(h.ten || h).toLowerCase(); if (t && !co[t] && T.themHs(b, h.ten || h, h.gt)) { co[t] = 1; n++; } }); return n; };
  T.xep = function (b) { b.hs.sort(function (x, y) { return B.xepTen(x.ten, y.ten); }); };
  T.lay = function (b, r, c) { var h = b.hs[r], x = b.cot[c]; return h && x ? b.o[k(h, x)] : undefined; };
  T.chu = function (b, r, c) { var v = T.lay(b, r, c), x = b.cot[c]; return v == null ? '' : x.kieu === 'tich' ? '✓' : x.kieu === 'tien' ? B.vietTien(v) : x.kieu === 'so' ? B.vietSo(v) : v; };
  T.tho = function (b, r, c) { var v = T.lay(b, r, c), x = b.cot[c]; return v == null ? '' : x.kieu === 'tich' ? 'x' : x.kieu === 'tien' ? String(v) : x.kieu === 'so' ? B.vietSo(v).replace(/\u00a0/g, '') : v; };
  /* đọc một giá trị theo kiểu cột → { v } (undefined là xóa ô) hoặc { loi } */
  T.doc = function (cot, chu) {
    var s = B.gon(chu), kd = B.khongDau(s); if (!s) return {};
    if (cot.kieu === 'tich') return /^(x|v|1|✓|✔|☑|co|roi|da nop|da xong|xong|du|true|dat)$/.test(kd) ? { v: 1 } : /^(0|-|–|khong|chua|chua nop|false|☐)$/.test(kd) ? {} : { loi: 'Cột “' + cot.ten + '” chỉ nhận dấu x (đã xong) hoặc để trống' };
    if (cot.kieu === 'tien') { if (cot.muc && /^(x|v|✓|du|da nop)$/.test(kd)) return { v: cot.muc }; if (/^(-|–|chua|chua nop)$/.test(kd)) return {}; var t = B.tien(s); return t !== t ? { loi: 'Cột “' + cot.ten + '” cần số tiền, ví dụ 50000 hoặc 50k' } : { v: t }; }
    if (cot.kieu === 'so') { var n = B.so(s); return n !== n ? { loi: 'Cột “' + cot.ten + '” cần một số, ví dụ 8 hoặc 7,5' } : { v: n }; }
    return { v: s.slice(0, 120) };
  };
  T.dat = function (b, r, c, chu) { var h = b.hs[r], x = b.cot[c]; if (!h || !x) return 'Không có ô này'; var d = T.doc(x, chu); if (d.loi) return d.loi; if (d.v === undefined) delete b.o[k(h, x)]; else b.o[k(h, x)] = d.v; return ''; };
  /* em đã xong cột này chưa: tích có dấu; tiền đủ mức (không đặt mức thì có số lớn hơn 0); số, ghi chú có nội dung */
  T.xong = function (cot, v) { return cot.kieu === 'tien' ? (cot.muc ? (v || 0) >= cot.muc : (v || 0) > 0) : v != null; };
  T.tong = function (b, c) {
    var x = b.cot[c], ra = { co: 0, thieu: 0, tong: 0, conThieu: 0, tb: null, so: 0 }; if (!x) return ra;
    b.hs.forEach(function (h) { var v = b.o[k(h, x)]; if (T.xong(x, v)) ra.co++; else ra.thieu++; if (x.kieu === 'tien') { ra.tong += v || 0; if (x.muc && (v || 0) < x.muc) ra.conThieu += x.muc - (v || 0); } if (x.kieu === 'so' && v != null) { ra.tong += v; ra.so++; } });
    if (ra.so) ra.tb = Math.round(ra.tong / ra.so); return ra;
  };
  T.dsThieu = function (b, c) { var x = b.cot[c]; return x ? b.hs.filter(function (h) { return !T.xong(x, b.o[k(h, x)]); }).map(function (h) { var v = b.o[k(h, x)]; return { id: h.id, ten: h.ten, con: x.kieu === 'tien' && x.muc ? x.muc - (v || 0) : 0 }; }) : []; };
  /* số cột đánh dấu, cột tiền có mức mà em r đã xong / tổng số cột loại đó */
  T.cuaEm = function (b, r) { var h = b.hs[r], n = 0, t = 0; b.cot.forEach(function (x) { if (x.kieu === 'tich' || (x.kieu === 'tien' && x.muc)) { t++; if (T.xong(x, b.o[k(h, x)])) n++; } }); return [n, t]; };
  T.chan = function (b, c) { var x = b.cot[c], t = T.tong(b, c), n = b.hs.length; if (!n) return ''; return x.kieu === 'tich' ? t.co + '/' + n : x.kieu === 'tien' ? B.vietTien(t.tong) : x.kieu === 'so' ? (t.so ? 'TB ' + B.vietSo(t.tb) : '') : t.co + '/' + n; };
  T.loiNhac = function (b, c, lop) {
    var x = b.cot[c], d = T.dsThieu(b, c); if (!x) return ''; var dau = (lop ? lop + ' – ' : '') + x.ten + ': ';
    if (!d.length) return dau + 'cả lớp đã xong (' + b.hs.length + ' em).';
    return dau + 'còn ' + d.length + ' em chưa xong' + (x.kieu === 'tien' && x.muc ? ', còn thiếu ' + B.vietTien(T.tong(b, c).conThieu) + ' đồng' : '') + '.\n' + d.map(function (h, i) { return (i + 1) + '. ' + h.ten + (h.con && h.con < x.muc ? ' (còn ' + B.vietTien(h.con) + ' đồng)' : ''); }).join('\n');
  };

  /* ---------- Excel: xuất rồi nhập lại giữ nguyên kiểu cột ---------- */
  var HAU = { tich: '[đánh dấu]', tien: '[tiền]', so: '[số]', ghi: '[ghi chú]' };
  T.tieuCot = function (c) { return c.ten + ' ' + (c.kieu === 'tien' && c.muc ? '[tiền ' + c.muc + ']' : HAU[c.kieu]); };
  T.raBang = function (b) {
    return [['STT', 'Họ và tên', 'Giới tính'].concat(b.cot.map(T.tieuCot))].concat(b.hs.map(function (h, r) {
      return [r + 1, h.ten, h.gt === 'nu' ? 'Nữ' : h.gt === 'nam' ? 'Nam' : ''].concat(b.cot.map(function (c, i) { var v = b.o[k(h, c)]; return v == null ? '' : c.kieu === 'tich' ? 'x' : c.kieu === 'so' ? v / 100 : v; }));
    }));
  };
  T.docTieu = function (s) {
    var m = /^(.*?)\s*\[(đánh dấu|tiền|số|ghi chú)(?:\s+(\d{1,9}))?\]$/i.exec(B.gon(s)); if (!m) return { ten: B.gon(s), kieu: '' };
    return { ten: m[1] || 'Cột', kieu: { 'đánh dấu': 'tich', 'tiền': 'tien', 'số': 'so', 'ghi chú': 'ghi' }[m[2].toLowerCase()], muc: m[3] ? +m[3] : 0 };
  };
  /* đoán kiểu cột chưa ghi rõ từ dữ liệu trong cột */
  T.doanKieu = function (ds) {
    var co = ds.map(B.gon).filter(Boolean); if (!co.length) return 'tich'; var T1 = { kieu: 'tich', ten: '' };
    if (co.every(function (x) { return !T.doc(T1, x).loi; }) && co.some(function (x) { return T.doc(T1, x).v; }) && !co.every(function (x) { return /^\d$/.test(x); })) return 'tich';
    if (co.every(function (x) { return /^1$/.test(x); })) return 'tich';
    if (co.some(function (x) { return /^0\d/.test(x); })) return 'ghi';   /* số điện thoại, mã số: giữ nguyên chữ số 0 đứng đầu */
    var tien = co.map(B.tien); if (tien.every(function (x) { return x === x; }) && Math.max.apply(null, tien) >= 1000) return 'tien';
    return co.every(function (x) { var n = B.so(x); return n === n; }) ? 'so' : 'ghi';
  };
  T.TRUONG = [{ ma: 'ten', ten: 'Họ và tên', tu: ['ho va ten', 'ho ten', 'ho va ten hoc sinh', 'ho ten hoc sinh', 'ten hoc sinh', 'hoc sinh', 'ho dem', 'ho va dem', 'ho va ten dem'] }, { ma: 'ten2', ten: 'Tên (ghép thêm)', tu: ['ten'] }, { ma: 'gt', ten: 'Giới tính', tu: ['gioi tinh', 'gt', 'nam/nu', 'gioi'] }];
  /* g = kết quả TILU.nhapBang: { dong, cot, la }; giữ các cột lạ làm cột theo dõi, bỏ cột số thứ tự */
  T.tuBang = function (ten, g) {
    var b = T.moi(ten), la = g.la.filter(function (x) { return !/^(stt|tt|so tt|so thu tu)$/.test(B.khongDau(x.ten)); }).slice(0, T.TOI_DA.cot), bo = 0;
    var ds = g.dong.slice(0, T.TOI_DA.hs).map(function (d) { var x = B.khongDau(d[g.cot.gt]); return [T.themHs(b, d[g.cot.ten], g.cot.gt == null ? '' : /^(nu|gai|x)$/.test(x) ? 'nu' : /^(nam|trai)$/.test(x) ? 'nam' : ''), d]; });
    la.forEach(function (x) { var t = T.docTieu(x.ten), gt = g.dong.map(function (d) { return d[x.i]; }), c = T.themCot(b, t.ten, t.kieu || T.doanKieu(gt), t.muc); ds.forEach(function (p) { if (!p[0]) return; var v = T.doc(c, p[1][x.i]); if (v.loi) bo++; else if (v.v !== undefined) b.o[k(p[0], c)] = v.v; }); });
    b.bo = bo; return b;
  };

  /* ---------- sao lưu ---------- */
  T.saoLuu = function (ds, ngay) { return JSON.stringify({ loai: 'gochoctap-theo-doi', ban: 1, ngay: ngay || '', bang: ds }); };
  /* kiểm và dọn dữ liệu đọc từ tệp hoặc bộ nhớ; sai dạng trả về null */
  T.nhanBang = function (x) {
    if (!x || typeof x !== 'object' || !Array.isArray(x.hs) || !Array.isArray(x.cot)) return null; var b = { ten: B.gon(x.ten).slice(0, 60) || 'Bảng', hs: [], cot: [], o: {}, ns: 1 }, ids = {}, m = 0;
    x.hs.slice(0, T.TOI_DA.hs).forEach(function (h) { if (h && h.id > 0 && !ids[h.id] && B.gon(h.ten)) { ids[h.id] = 1; b.hs.push({ id: +h.id, ten: B.gon(h.ten).slice(0, 60), gt: /^(nam|nu)$/.test(h.gt) ? h.gt : '' }); m = Math.max(m, +h.id); } });
    x.cot.slice(0, T.TOI_DA.cot).forEach(function (c) { if (c && c.id > 0 && !ids[c.id] && T.KIEU[c.kieu]) { ids[c.id] = 1; b.cot.push({ id: +c.id, ten: B.gon(c.ten).slice(0, 60) || 'Cột', kieu: c.kieu, muc: c.kieu === 'tien' && c.muc > 0 ? Math.round(c.muc) : 0 }); m = Math.max(m, +c.id); } });
    b.hs.forEach(function (h) { b.cot.forEach(function (c) { var v = (x.o || {})[k(h, c)]; if (v == null) return; if (c.kieu === 'ghi' ? typeof v === 'string' && v : typeof v === 'number' && isFinite(v) && Math.round(v) === v) b.o[k(h, c)] = c.kieu === 'tich' ? 1 : c.kieu === 'ghi' ? v.slice(0, 120) : v; }); });
    b.ns = m + 1; return b;
  };
  T.docSaoLuu = function (chu) { var d; try { d = JSON.parse(chu); } catch (er) { return null; } if (!d || d.loai !== 'gochoctap-theo-doi' || !Array.isArray(d.bang)) return null; var ds = d.bang.map(T.nhanBang).filter(Boolean).slice(0, T.TOI_DA.bang); return ds.length ? ds : null; };

  T.MAU = [
    { ma: 'nop', ten: 'Nộp hồ sơ, giấy tờ', cot: [{ ten: 'Giấy khai sinh', kieu: 'tich' }, { ten: 'Ảnh thẻ', kieu: 'tich' }, { ten: 'Phiếu thông tin', kieu: 'tich' }, { ten: 'Thẻ bảo hiểm y tế', kieu: 'tich' }, { ten: 'Ghi chú', kieu: 'ghi' }] },
    { ma: 'quy', ten: 'Thu quỹ, thu tiền', cot: [{ ten: 'Quỹ lớp kì I', kieu: 'tien', muc: 100000 }, { ten: 'Quỹ lớp kì II', kieu: 'tien', muc: 100000 }, { ten: 'Người nộp, ngày nộp', kieu: 'ghi' }] },
    { ma: 'bai', ten: 'Bài tập về nhà trong tuần', cot: ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu'].map(function (t) { return { ten: t, kieu: 'tich' }; }).concat([{ ten: 'Nhắc nhở', kieu: 'ghi' }]) },
    { ma: 'dk', ten: 'Đăng ký bán trú, câu lạc bộ', cot: [{ ten: 'Ăn bán trú', kieu: 'tich' }, { ten: 'Câu lạc bộ', kieu: 'tich' }, { ten: 'Xe đưa đón', kieu: 'tich' }, { ten: 'Dị ứng, lưu ý', kieu: 'ghi' }] },
    { ma: 'sach', ten: 'Mượn, trả sách thư viện', cot: [{ ten: 'Tên sách', kieu: 'ghi' }, { ten: 'Số cuốn', kieu: 'so' }, { ten: 'Đã trả', kieu: 'tich' }] },
    { ma: 'trong', ten: 'Bảng trống, tự thêm cột', cot: [] }
  ];
  goc.TITD = T; if (typeof module !== 'undefined' && module.exports) module.exports = T;
})(typeof window !== 'undefined' ? window : globalThis);
