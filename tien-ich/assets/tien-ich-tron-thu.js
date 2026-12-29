/* =====================================================================
   TIỆN ÍCH – LÕI IN THEO DANH SÁCH (28/12/2026), cc57. Không đụng trang, chạy được trong Node.
   Danh sách: { cot: [tên cột], hang: [{ in: 0|1, o: [chữ] }] }; cột 0 luôn là Họ và tên.
   Mẫu phiếu: { tieu, noi, canh: 'giua'|'trai', bang: null | [tên cột], yk: số dòng ý kiến, ky, kyTrai, moi: 1|2|4 }
     noi: mỗi dòng một đoạn; {Tên cột} được thay bằng dữ liệu từng em (không phân biệt dấu, hoa thường; viết HOA cả chữ thì dữ liệu cũng in hoa);
     dòng bắt đầu bằng "# " in lớn giữa dòng; dòng chỉ có {Bảng} là bảng các cột điểm. Ô trống in thành dòng chấm để viết tay.
   Có sẵn: {Họ và tên} {Tên} {STT} {Lớp} {Trường} {Ngày}.
   dan(p) xếp chữ vào khung phiếu, tự thu cỡ chữ cho vừa, trả về các lệnh vẽ. Kiểm bằng kiem/kiem_tron_thu.py.
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = goc.TIBG || require('./tien-ich-bang.js'), C = {}, CHAM = '……………………';
  C.TOI_DA = { hs: 200, cot: 40, o: 400 };
  C.MAU = [
    { id: 'thu', ten: 'Thư khen', bieu: '💌', tieu: 'THƯ KHEN', canh: 'giua', noi: 'Giáo viên chủ nhiệm lớp {Lớp} khen em\n# {Họ và tên}\n{Lý do khen}.\n\nChúc em luôn chăm ngoan, tự tin và tiếp tục tiến bộ.', bang: null, yk: 0, ky: 'Giáo viên chủ nhiệm', kyTrai: '', moi: 2 },
    { id: 'khen', ten: 'Phiếu khen', bieu: '⭐', tieu: 'PHIẾU KHEN', canh: 'giua', noi: '# {Họ và tên}\n{Lý do khen}', bang: null, yk: 0, ky: 'Thầy cô', kyTrai: '', moi: 4 },
    { id: 'kq', ten: 'Phiếu báo kết quả', bieu: '📊', tieu: 'PHIẾU BÁO KẾT QUẢ', canh: 'trai', noi: 'Kính gửi gia đình em {Họ và tên}, lớp {Lớp}.\nGiáo viên chủ nhiệm gửi gia đình kết quả của em:\n{Bảng}\nNhận xét: {Nhận xét}', bang: null, yk: 0, ky: 'Giáo viên chủ nhiệm', kyTrai: 'Phụ huynh học sinh', moi: 2 },
    { id: 'moi', ten: 'Giấy mời', bieu: '📨', tieu: 'GIẤY MỜI HỌP PHỤ HUYNH', canh: 'trai', noi: 'Kính mời phụ huynh em {Họ và tên}, học sinh lớp {Lớp}, đến dự họp phụ huynh.\nThời gian: 8 giờ 00, Chủ nhật, ngày …… tháng …… năm ………\nĐịa điểm: phòng học lớp {Lớp}\nNội dung: trao đổi kết quả học tập và kế hoạch phối hợp với gia đình.\nRất mong gia đình sắp xếp thời gian đến dự.', bang: null, yk: 0, ky: 'Giáo viên chủ nhiệm', kyTrai: '', moi: 2 },
    { id: 'll', ten: 'Phiếu liên lạc', bieu: '🏠', tieu: 'PHIẾU LIÊN LẠC', canh: 'trai', noi: 'Kính gửi gia đình em {Họ và tên}, lớp {Lớp}.\n{Nội dung trao đổi}', bang: null, yk: 3, ky: 'Giáo viên chủ nhiệm', kyTrai: 'Phụ huynh học sinh', moi: 2 }
  ];
  C.mau = function (id) { return C.MAU.filter(function (m) { return m.id === id; })[0] || C.MAU[0]; };
  function kh(s) { return B.khongDau(s).replace(/[^a-z0-9]+/g, ' ').trim(); }
  C.kh = kh;
  var TEN = { 'ho va ten': 1, 'ho ten': 1, 'ho va ten hoc sinh': 1, 'ten hoc sinh': 1, 'hoc sinh': 1 };

  /* ---------- tách mẫu, thay dữ liệu ---------- */
  C.tach = function (s) { var ra = [], re = /\{([^{}\n]{1,60})\}/g, i = 0, m; s = String(s || ''); while ((m = re.exec(s))) { if (!B.gon(m[1])) continue; if (m.index > i) ra.push({ chu: s.slice(i, m.index) }); ra.push({ tr: B.gon(m[1]) }); i = m.index + m[0].length; } if (i < s.length) ra.push({ chu: s.slice(i) }); return ra; };
  C.viTri = function (cot, ten) { var k = kh(ten); if (TEN[k]) return 0; for (var i = 0; i < cot.length; i++) if (kh(cot[i]) === k) return i; return -1; };
  /* số tiền viết liền trong cột có chữ tiền, quỹ, phí thì tách nhóm ba chữ số; số thập phân đổi dấu chấm thành dấu phẩy */
  function dep(cot, v) { v = B.gon(v); if (/^\d{4,}$/.test(v) && v[0] !== '0' && /(^| )(tien|quy|phi|dong)( |$)/.test(kh(cot))) return B.vietTien(+v); return /^\d+\.\d{1,2}$/.test(v) ? v.replace('.', ',') : v; }
  C.dep = dep;
  /* giá trị một trường của một em; null: danh sách không có trường này */
  C.lay = function (ten, cot, hang, bc) {
    var k = kh(ten), i = C.viTri(cot, ten), v = null; if (i >= 0) v = dep(cot[i], hang.o[i]);
    if (!v) { if (k === 'ten') v = B.tenGoi(hang.o[0]); else if (k === 'stt') v = String(bc.stt || ''); else if (k === 'lop') v = B.gon(bc.lop); else if (k === 'truong') v = B.gon(bc.truong); else if (k === 'ngay' || k === 'hom nay') v = B.gon(bc.ngay); else if (i < 0) return null; }
    return v && ten === ten.toUpperCase() && ten !== ten.toLowerCase() && k !== 'stt' ? v.toUpperCase() : v;
  };
  var CO = { ten: 1, stt: 1, lop: 1, truong: 1, ngay: 1, 'hom nay': 1, bang: 1 };
  /* các trường mẫu cần mà danh sách chưa có cột */
  C.thieuCot = function (mau, cot) { var ra = [], co = {}; C.tach(mau.noi).concat(C.tach(mau.tieu)).forEach(function (t) { if (!t.tr) return; var k = kh(t.tr); if (CO[k] || co[k] || C.viTri(cot, t.tr) >= 0) return; co[k] = 1; ra.push(t.tr); }); return ra; };
  /* một đoạn → các mẩu chữ { t, b: dữ liệu (in đậm), trong: ô trống } */
  C.ghep = function (doan, cot, hang, bc) { return C.tach(doan).map(function (x) { if (x.chu != null) return { t: x.chu }; var v = C.lay(x.tr, cot, hang, bc); return v ? { t: v, b: 1 } : { t: CHAM, trong: 1 }; }); };
  /* cột đưa vào bảng: danh sách đã chọn, hoặc mọi cột ngắn chưa dùng trong lời, bỏ cột tên, lớp, giới tính, số thứ tự */
  C.cotBang = function (mau, cot, hang) {
    if (mau.bang) return mau.bang.map(function (t) { return C.viTri(cot, t); }).filter(function (i) { return i > 0; });
    var dung = {}; C.tach(mau.noi).forEach(function (t) { if (t.tr) dung[kh(t.tr)] = 1; });
    return cot.map(function (t, i) { return i; }).filter(function (i) { var k = kh(cot[i]); if (!i || !k || dung[k] || /^(lop|gioi tinh|stt|tt|ngay sinh|truong|ten|ghi chu|tieu bieu|dieu kien.*|ly do.*)$/.test(k)) return false; return hang.some(function (h) { return B.gon(h.o[i]); }) && hang.every(function (h) { return B.gon(h.o[i]).length <= 24; }); }).slice(0, 24);
  };

  /* ---------- ngắt dòng chữ có mẩu đậm ----------
     manh: [{ t, b, trong }], do(chữ, cỡ, đậm) → bề rộng; khoảng trắng không ngắt (trong 100 000) giữ nguyên; trả về [[{ s, b, trong, x, w }]], mỗi dòng không rộng quá max (trừ khi một chữ dài hơn cả dòng: cắt chữ) */
  C.boc = function (manh, rong, cs, max) {
    var tu = [], dong = [[]], x = 0, cach = false;
    manh.forEach(function (m) { String(m.t).split(/([ \t\n]+)/).forEach(function (p) { if (!p) return; if (/^[ \t\n]+$/.test(p)) { cach = true; return; } var cuoi = tu[tu.length - 1]; if (cuoi && !cach) cuoi.p.push({ s: p, b: m.b, trong: m.trong }); else tu.push({ p: [{ s: p, b: m.b, trong: m.trong }] }); cach = false; }); });
    var kt = rong(' ', cs, 0);
    tu.forEach(function (t) {   /* một “từ” có thể gồm nhiều mẩu dính liền: An. → An (đậm) + dấu chấm */
      var w = 0; t.p.forEach(function (q) { q.w = rong(q.s, cs, q.b); w += q.w; });
      if (w > max) {   /* chữ dài hơn cả dòng: cắt theo ký tự */
        t.p.forEach(function (q) { var s = q.s; while (s) { var con = max - x - (x ? kt : 0), n = s.length; if (rong(s, cs, q.b) > con) { n = 0; while (n < s.length && rong(s.slice(0, n + 1), cs, q.b) <= con) n++; } if (!n) { if (!x) n = 1; else { dong.push([]); x = 0; continue; } } var y = { s: s.slice(0, n), b: q.b, trong: q.trong }; y.w = rong(y.s, cs, q.b); if (x) x += kt; y.x = x; x += y.w; dong[dong.length - 1].push(y); s = s.slice(n); if (s) { dong.push([]); x = 0; } } }); return;
      }
      if (x && x + kt + w > max + 1e-6) { dong.push([]); x = 0; } if (x) x += kt; t.p.forEach(function (q) { q.x = x; x += q.w; dong[dong.length - 1].push(q); });
    });
    return dong.map(function (d) { var ra = []; d.forEach(function (q) { var c = ra[ra.length - 1]; if (c && !c.b === !q.b && !c.trong === !q.trong) { c.s += (q.x - c.x - c.w > 1e-6 ? ' ' : '') + q.s; c.w = q.x + q.w - c.x; } else ra.push({ s: q.s, b: q.b ? 1 : 0, trong: q.trong ? 1 : 0, x: q.x, w: q.w }); }); return ra; });
  };

  /* ---------- xếp một phiếu ----------
     p: { W, H, moi, co, tren (chỗ dành cho hình ở đầu phiếu), mau, cot, hang, bc, bang: [chỉ số cột], do } → { ops, s (tỉ lệ chữ đã thu), cs, tran }
     ops: { l: 'chu', x, y, cs, s, b, k: 'tieu'|'lon'|'thuong'|'gia'|'nhat'|'cham', w, max } | { l: 'dong', x1, x2, y } | { l: 'o', x, y, w, h, dam } */
  var LE = { 1: 20, 2: 13, 4: 9 }, CO_CHU = { 1: 6.4, 2: 5, 4: 4.2 }, KY = { 1: 24, 2: 15, 4: 11 };
  C.CO_NHO = 2.9;   /* mm, khoảng 8,2 pt: nhỏ hơn mức này thì báo lời quá dài */
  /* phiếu canh giữa còn nhiều chỗ thì chữ phóng to tới 1,4 lần, chừa lại một phần sáu chiều cao */
  C.dan = function (p) { var s = p.mau.canh === 'giua' ? 1.4 : 1, r; for (;;) { r = thu(p, s); if ((!r.tran && (s <= 1 || r.du >= p.H / 6)) || s <= .4) break; s = Math.round((s - .04) * 100) / 100; } r.s = s; return r; };
  function thu(p, s) {
    var le = p.le || LE[p.moi] || 13, w = p.W - 2 * le, X = le, cs = CO_CHU[p.moi] * (p.co || 1) * s, lh = cs * 1.42, ops = [], y = le + (p.tren || 0), m = p.mau, giua = m.canh === 'giua', rong = p.do, bc = p.bc, i;
    function chu(t, x, yy, c, k, b, a, max) { var ww = rong(t, c, b); if (max && ww > max) { c = c * max / ww; ww = max; } ops.push({ l: 'chu', x: a === 'giua' ? x - ww / 2 : a === 'phai' ? x - ww : x, y: yy, cs: c, s: t, b: b ? 1 : 0, k: k, w: ww }); return ww; }
    var dau = [B.gon(bc.truong), bc.lop ? 'Lớp ' + B.gon(bc.lop).replace(/^lớp /i, '') : ''].filter(Boolean), c1 = cs * .76;
    if (dau.length) { if (giua) { y += c1; chu(dau.join(' · '), p.W / 2, y, c1, 'nhat', 0, 'giua', w); } else { y += c1; chu(dau.join(' – '), X, y, c1, 'nhat', 1, 'trai', w); } y += cs * .5; }
    var ct = cs * (giua ? 2.05 : 1.62), tieu = C.boc(C.ghep(m.tieu, p.cot, p.hang, bc).map(function (q) { return { t: q.t, b: 1 }; }), function (t, c) { return rong(t, c, 2); }, ct, w); tieu.forEach(function (d) { y += ct * 1.02; var ww = d.length ? d[d.length - 1].x + d[d.length - 1].w : 0; d.forEach(function (q) { ops.push({ l: 'chu', x: p.W / 2 - ww / 2 + q.x, y: y, cs: ct, s: q.s, b: 2, k: 'tieu', w: q.w }); }); }); y += cs * (giua ? .9 : .7);
    var dauThan = ops.length;
    String(m.noi || '').split('\n').forEach(function (doan) {
      if (!B.gon(doan)) { y += lh * .5; return; } var kd = kh(doan); if (kd === 'bang' && /^\s*\{/.test(doan)) { y = bang(y + cs * .25) + cs * .45; return; }
      var lon = /^#\s/.test(doan), c = lon ? cs * 1.72 : cs, l = lon ? c * 1.3 : lh, d = C.boc(C.ghep(lon ? doan.slice(2) : doan, p.cot, p.hang, bc), function (t, cc, b) { return rong(t, cc, lon ? 2 : b); }, c, w);
      d.forEach(function (g) { y += l; var ww = g.length ? g[g.length - 1].x + g[g.length - 1].w : 0, x0 = giua || lon ? p.W / 2 - ww / 2 : X; g.forEach(function (q) { ops.push({ l: 'chu', x: x0 + q.x, y: y - l * .24, cs: c, s: q.s, b: lon ? 2 : q.b, k: q.trong ? 'cham' : lon ? 'lon' : q.b ? 'gia' : 'thuong', w: q.w }); }); }); y += cs * .22;
    });
    function bang(y0) {
      var ds = p.bang || [], n = ds.length; if (!n) return y0; var cap = p.moi === 4 ? (n > 7 ? 2 : 1) : n > 9 ? 3 : n > 4 ? 2 : 1, dg = Math.ceil(n / cap), h = cs * 1.62, wc = w / cap, wt = wc * (cap === 1 ? .62 : .68);
      for (i = 0; i < dg * cap; i++) { var cc = Math.floor(i / dg), r = i % dg, x = X + cc * wc, yy = y0 + r * h; ops.push({ l: 'o', x: x, y: yy, w: wt, h: h, dam: 1 }, { l: 'o', x: x + wt, y: yy, w: wc - wt, h: h }); if (i >= n) continue; chu(p.cot[ds[i]], x + cs * .4, yy + h * .67, cs * .84, 'thuong', 0, 'trai', wt - cs * .7); var v = dep(p.cot[ds[i]], p.hang.o[ds[i]]); if (v) chu(v, x + wt + (wc - wt) / 2, yy + h * .67, cs * .9, 'gia', 1, 'giua', wc - wt - cs * .5); }
      return y0 + dg * h;
    }
    if (m.yk > 0) { y += lh * 1.05; chu('Ý kiến của gia đình:', X, y - lh * .24, cs * .92, 'thuong', 0, 'trai', w); for (i = 0; i < m.yk; i++) { y += Math.max(6.4, 7.6 * s); ops.push({ l: 'dong', x1: X, x2: X + w, y: y }); } y += cs * .3; }
    /* chữ ký nằm sát đáy phiếu */
    var ky = B.gon(m.ky), kt = B.gon(m.kyTrai), gv = B.gon(bc.gv), c2 = cs * .9, hk = 0, cot = ky || kt ? [] : null;
    if (cot) { hk = c2 * 1.2 + (B.gon(bc.ngay) && ky ? c2 * 1.3 : 0) + KY[p.moi] * Math.max(.72, s) + (gv && ky ? c2 * 1.1 : 0); }
    var day = p.H - le - hk, tran = y > day + .01, du = day - y; if (!tran && du > 0) { var dich = Math.min(du * (giua ? .5 : .28), giua ? 40 : 14); for (i = dauThan; i < ops.length; i++) { if (ops[i].y != null) ops[i].y += dich; } y += dich; }
    if (cot) {
      var yk = p.H - le - hk, wk = kt && ky ? w / 2 - 2 : w * (p.moi === 4 ? .8 : .56), xp = X + w - wk / 2, xt = X + wk / 2; if (B.gon(bc.ngay) && ky) { yk += c2 * 1.1; chu(B.gon(bc.ngay), xp, yk, c2 * .88, 'nhat', 0, 'giua', wk); yk += c2 * .2; } yk += c2 * 1.05; if (ky) chu(ky, xp, yk, c2, 'thuong', 1, 'giua', wk); if (kt) chu(kt, xt, yk, c2, 'thuong', 1, 'giua', wk); if (gv && ky) chu(gv, xp, p.H - le - c2 * .2, c2, 'thuong', 1, 'giua', wk);
    }
    return { ops: ops, cs: cs, tran: tran, du: du };
  }
  C.chia = function (n, moi) { var ra = []; for (var i = 0; i < n; i += moi) { var t = []; for (var j = i; j < Math.min(n, i + moi); j++) t.push(j); ra.push(t); } return ra.length ? ra : [[]]; };

  /* ---------- danh sách ---------- */
  C.moi = function () { return { cot: ['Họ và tên'], hang: [] }; };
  C.TRUONG = [{ ma: 'ten', ten: 'Họ và tên', tu: ['ho va ten', 'ho ten', 'ho va ten hoc sinh', 'ho ten hoc sinh', 'ten hoc sinh', 'hoc sinh', 'ho dem', 'ho va ten dem', 'ho'] }, { ma: 'ten2', ten: 'Tên (cột riêng)', tu: ['ten'] }, { ma: 'stt', ten: 'Số thứ tự', tu: ['stt', 'tt', 'so tt', 'so thu tu'] }];
  /* bảng đã ghép cột → danh sách: giữ mọi cột có tiêu đề và có dữ liệu */
  C.tuBang = function (g) {
    var ds = C.moi(), la = g.la.filter(function (x) { return g.dong.some(function (d) { return B.gon(d[x.i]); }); }).slice(0, C.TOI_DA.cot - 1), co = { 'ho va ten': 1 };
    la.forEach(function (x) { var t = B.gon(x.ten).slice(0, 40), k = kh(t), n = 2; if (!k || TEN[k]) { t = 'Cột ' + (x.i + 1); k = kh(t); } while (co[k]) { k = kh(t + ' ' + n); if (!co[k]) t += ' ' + n; n++; } co[k] = 1; ds.cot.push(t); });
    g.dong.slice(0, C.TOI_DA.hs).forEach(function (d) { ds.hang.push({ in: 1, o: [B.gon(d[g.cot.ten]).slice(0, 60)].concat(la.map(function (x) { return B.gon(d[x.i]).slice(0, C.TOI_DA.o); })) }); }); return ds;
  };
  C.themCot = function (ds, ten) { ten = B.gon(ten).replace(/[{}]/g, '').slice(0, 40); if (!kh(ten) || ds.cot.length >= C.TOI_DA.cot || C.viTri(ds.cot, ten) >= 0 || CO[kh(ten)]) return false; ds.cot.push(ten); ds.hang.forEach(function (h) { h.o.push(''); }); return true; };
  C.xoaCot = function (ds, i) { if (i < 1 || i >= ds.cot.length) return; ds.cot.splice(i, 1); ds.hang.forEach(function (h) { h.o.splice(i, 1); }); };
  C.themTen = function (ds, ten) { if (ds.hang.length >= C.TOI_DA.hs) return false; ds.hang.push({ in: 1, o: ds.cot.map(function (t, i) { return i ? '' : B.gon(ten).slice(0, 60); }) }); return true; };
  C.raBang = function (ds) { return [['STT'].concat(ds.cot)].concat(ds.hang.map(function (h, i) { return [i + 1].concat(h.o); })); };
  C.nhan = function (x) {
    if (!x || typeof x !== 'object' || !Array.isArray(x.cot) || !Array.isArray(x.hang)) return null; var ds = C.moi(), giu = [];
    x.cot.forEach(function (t, i) { if (!i) return; if (typeof t === 'string' && C.themCot(ds, t)) giu.push(i); }); x.hang.slice(0, C.TOI_DA.hs).forEach(function (h) { if (!h || !Array.isArray(h.o)) return; var chu = function (v) { return typeof v === 'string' || typeof v === 'number' ? B.gon(v).slice(0, C.TOI_DA.o) : ''; }; ds.hang.push({ in: h.in ? 1 : 0, o: [chu(h.o[0]).slice(0, 60)].concat(giu.map(function (i) { return chu(h.o[i]); })) }); }); return ds;
  };
  goc.TITT = C; if (typeof module !== 'undefined' && module.exports) module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
