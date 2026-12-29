/* =====================================================================
   TIỆN ÍCH – KHỐI TẢI / IN DÙNG CHUNG (09/12/2026, sửa 10/12: Họ tên – Lớp – Ngày)
   Vẽ trang A4 bằng canvas theo đơn vị mm, xem trước, in ngay (300 dpi), tải PDF nhiều trang, tải PNG.
   27/12: xuất từng trang một rồi trả bộ nhớ ngay (trước vẽ sẵn mọi trang, phiếu 29 trang tốn khoảng 1 GB), nút ghi "Đang tạo i/n…".
   TIIN.tao({ ma, mau: [{ id, ngang, khung, dau, trang(o) → [..], ve(K, trang, o) }], doc() → o, tenTep(o, mau) })
   Đầu trang, chân trang Góc Học Tập (27/12/2026) do K.dauChan vẽ sau mỗi mẫu, cùng kiểu với tờ Đề kiểm tra, Phiếu bài tập.
   Mẫu chừa DAU mm ở mép trên, CHAN mm ở mép dưới (dùng K.dauTrang thì đã chừa). Mẫu vẽ kín trang: khai khung: [y trên, y dưới] (hoặc hàm của o)
   là vùng mẫu vẽ tới, khối in tự thu vừa khoảng giữa. dau: false (hoặc hàm của o) – không vẽ (giấy khen, bảng tên, thẻ báo giờ; nhãn vở có dòng riêng).
   ===================================================================== */
(function () {
  'use strict';
  var FB = '"Baloo 2","Be Vietnam Pro",Arial,sans-serif', FV = '"Be Vietnam Pro",Arial,sans-serif';
  var P = [['#3b8cff', '#1f5fd9', '#eef5ff'], ['#ffa24a', '#ee6a12', '#fff3e8'], ['#2fcf93', '#0c9a6c', '#e8faf2'], ['#a77bff', '#6f42e3', '#f3eeff'], ['#ff6b8b', '#e11d48', '#fff0f3'], ['#22c3ee', '#0891b2', '#e6f9fd']];
  var XAM = ['#64748b', '#334155', '#f4f5f7'];
  var DAU = 13.4, CHAN = 12;   /* mm dành cho đầu trang, chân trang chung */
  var CV = ['#ef4444', '#f97316', '#eaa000', '#65a30d', '#16a34a', '#0d9488', '#0891b2', '#2563eb', '#4f46e5', '#9333ea'];

  function kit(c, S, ngang) {
    var K = { c: c, S: S, W: ngang ? 297 : 210, H: ngang ? 210 : 297, P: P, XAM: XAM, CV: CV, FB: FB, FV: FV };
    /* vẽ theo tọa độ tờ giấy (nền, họa tiết sát mép giấy) kể cả khi phần vẽ của mẫu đang được thu theo khung */
    K.giay = function (fn) { if (!K.thu) { fn(); return; } c.save(); c.setTransform(S, 0, 0, S, 0, 0); fn(); c.restore(); };
    K.nen = function (m) { K.giay(function () { c.fillStyle = m || '#fff'; c.fillRect(0, 0, K.W, K.H); }); };
    K.troi = function (h, m1, m2) { K.giay(function () { c.fillStyle = K.gradDoc(0, h, m1, m2); c.fillRect(0, 0, K.W, h); }); };
    K.R = function (x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    K.hop = function (x, y, w, h, r, nen, vien, lw, bong) {
      if (bong) { c.save(); c.shadowColor = 'rgba(30,64,175,.14)'; c.shadowBlur = 2.4 * S; c.shadowOffsetY = .7 * S; }
      K.R(x, y, w, h, r); if (nen) { c.fillStyle = nen; c.fill(); }
      if (bong) c.restore();
      if (vien) { K.R(x, y, w, h, r); c.lineWidth = lw || .3; c.strokeStyle = vien; c.stroke(); }
    };
    K.font = function (cs, o) { o = o || {}; c.font = (o.w || 800) + ' ' + (o.i ? 'italic ' : '') + cs + 'px ' + (o.f === 'v' ? FV : FB); };
    K.rong = function (s, cs, o) { K.font(cs, o); return c.measureText(String(s)).width; };
    K.T = function (s, x, y, cs, o) {
      o = o || {}; K.font(cs, o); c.fillStyle = o.c || '#0f172a'; c.textAlign = o.a || 'left'; c.textBaseline = o.b || 'alphabetic';
      if (o.max) { var w = c.measureText(String(s)).width; if (w > o.max) { cs = cs * o.max / w; K.font(cs, o); } }
      c.fillText(String(s), x, y); return c.measureText(String(s)).width;
    };
    K.boc = function (s, max, cs, o) {
      K.font(cs, o); var dong = [], cau = String(s).split('\n');
      cau.forEach(function (doan) {
        var tu = doan.split(/\s+/), d = '';
        tu.forEach(function (t) { var thu = d ? d + ' ' + t : t; if (c.measureText(thu).width > max && d) { dong.push(d); d = t; } else d = thu; });
        dong.push(d);
      });
      return dong;
    };
    K.vanBan = function (s, x, y, max, cs, lh, o) { var d = K.boc(s, max, cs, o); d.forEach(function (l, i) { K.T(l, x, y + i * lh, cs, o); }); return d.length * lh; };
    K.duong = function (x1, y1, x2, y2, m, lw, gach) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = m || '#cbd5e1'; c.lineWidth = lw || .3; if (gach) c.setLineDash(gach); c.stroke(); c.setLineDash([]); };
    K.tron = function (x, y, r, nen, vien, lw) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); if (nen) { c.fillStyle = nen; c.fill(); } if (vien) { c.lineWidth = lw || .3; c.strokeStyle = vien; c.stroke(); } };
    K.sao = function (x, y, r, m) { var k = r * .3; c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x + k, y - k, x + k, y - k, x + r, y); c.bezierCurveTo(x + k, y + k, x + k, y + k, x, y + r); c.bezierCurveTo(x - k, y + k, x - k, y + k, x - r, y); c.bezierCurveTo(x - k, y - k, x - k, y - k, x, y - r); c.fillStyle = m; c.fill(); };
    K.may = function (x, y, k) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 5 * k, 0, 7); c.arc(x + 6 * k, y - 3 * k, 6.5 * k, 0, 7); c.arc(x + 13 * k, y, 5 * k, 0, 7); c.rect(x, y - k, 13 * k, 5 * k); c.fill(); };
    K.gradNgang = function (x, w, m1, m2) { var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, m1); g.addColorStop(1, m2); return g; };
    K.gradDoc = function (y, h, m1, m2) { var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, m1); g.addColorStop(1, m2); return g; };
    /* đầu trang chuẩn: nền trời, tiêu đề lớn, viên thuốc phụ đề; trả về y bắt đầu nội dung */
    K.dauTrang = function (tieuDe, phuDe, o) {
      o = o || {}; var den = o.den, cx = K.W / 2;
      if (!den) {
        K.troi(58, o.troi || '#d6ebff', '#ffffff');
        K.may(1, 24.5, .7); K.may(K.W - 13.5, 21.5, .66);
        K.sao(7, 34, 2, '#fbbf24'); K.sao(K.W - 7, 32, 1.9, '#fbbf24'); K.sao(K.W - 19, 16.6, 1.2, '#93c5fd'); K.sao(19, 17.2, 1.2, '#93c5fd');
      }
      K.T(tieuDe, cx, 25.2, Math.min(o.co || 11.4, 11.4), { c: den ? '#111827' : '#10326b', a: 'center', max: K.W - 44 });
      var y = 30;
      if (phuDe) {
        var cs = 4.8, w = Math.min(K.rong(phuDe, cs) + 14, K.W - 40), x = cx - w / 2;
        K.R(x, y, w, 8.6, 4.3);
        if (den) { c.lineWidth = .4; c.strokeStyle = '#111827'; c.stroke(); } else { c.fillStyle = K.gradNgang(x, w, o.m1 || '#ff9b3d', o.m2 || '#f2711c'); c.fill(); }
        K.T(phuDe, cx, y + 6.1, cs, { c: den ? '#111827' : '#fff', a: 'center', max: w - 8 }); y += 8.6;
      }
      return y + 8;
    };
    /* lời ghi riêng của mẫu ở giữa chân trang (cỡ chữ, cách cắt…); địa chỉ và số trang do dauChan vẽ */
    K.chan = function (s, den) { K.ghi = String(s || '').replace(/\s*·\s*gochoctap\.vn\s*$/, ''); K.chanCu = [s, den]; };
    K.logo = function (x, y, d, den) {
      c.save(); c.translate(x, y); c.scale(d / 48, d / 48);
      K.R(2, 2, 44, 44, 11); c.fillStyle = den ? '#6b7280' : '#12b886'; c.fill(); K.R(5.5, 5.5, 37, 37, 8); c.fillStyle = den ? '#111827' : '#1a3f9e'; c.fill();
      c.fillStyle = '#fff'; c.fill(new Path2D('M24 16c-3-2.4-7-3-11-2.4v17c4-.6 8 0 11 2.4 3-2.4 7-3 11-2.4v-17c-4-.6-8 0-11 2.4z'));
      c.strokeStyle = den ? '#111827' : '#1a3f9e'; c.lineWidth = 1.6; c.stroke(new Path2D('M24 16v17')); c.restore();
    };
    /* biểu tượng và tên trang đặt giữa: tờ có khung trang trí ở lề giấy, không đặt được đầu trang chung (luyện viết chữ có khung hoa lá) */
    K.hieu = function (cx, y, den) {
      var nho = { w: 600, f: 'v', c: den ? '#4b5563' : '#5b6b86' }, x = cx - (6.9 + Math.max(K.rong('gochoctap.vn', 3.7), K.rong('GÓC HỌC TẬP · TIỆN ÍCH', 2, nho))) / 2;
      K.logo(x, y, 5.4, den); K.T('gochoctap.vn', x + 6.9, y + 2.8, 3.7, { c: den ? '#111827' : '#10326b' }); K.T('GÓC HỌC TẬP · TIỆN ÍCH', x + 6.9, y + 5.1, 2, nho);
    };
    /* đầu trang, chân trang Góc Học Tập. o = { ten: tên công cụ, duong: địa chỉ công cụ, trang, tong, den, ghi } */
    K.dauChan = function (o) {
      var x1 = 10, x2 = K.W - 10, y = K.H - 10.4, dam = o.den ? '#111827' : '#10326b', nhat = o.den ? '#4b5563' : '#5b6b86';
      K.logo(x1, 4, 7.2, o.den);
      K.T('gochoctap.vn', x1 + 8.9, 7.6, 4, { c: dam }); K.T('GÓC HỌC TẬP · TIỆN ÍCH', x1 + 8.9, 10.6, 2.2, { w: 600, f: 'v', c: nhat });
      K.T(o.ten || '', x2, 9.2, 3.3, { w: 700, f: 'v', c: dam, a: 'right', max: K.W - 80 });
      K.duong(x1, 12.4, x2, 12.4, o.den ? '#111827' : '#1e3a6e', .35);
      K.duong(x1, y, x2, y, o.den ? '#9ca3af' : '#b9c8de', .2);
      var kieu = { w: 600, f: 'v', c: nhat }, w1 = K.T(o.duong || 'gochoctap.vn/tien-ich', x1, y + 4.1, 2.7, kieu), so = 'Trang ' + (o.trang || 1) + '/' + (o.tong || 1), w2 = K.rong(so, 2.7, kieu);
      K.T(so, x2, y + 4.1, 2.7, { w: 600, f: 'v', c: nhat, a: 'right' });
      if (o.ghi) K.T(o.ghi, (x1 + w1 + x2 - w2) / 2, y + 4.1, 2.6, { w: 500, f: 'v', c: nhat, a: 'center', max: x2 - x1 - w1 - w2 - 8 });
    };
    K.ghiChu = function (x, y, w, h, tieuDe) { /* ô nhận xét có dòng kẻ */
      K.hop(x, y, w, h, 3, '#fffdf5', '#f5d48a', .35); K.T(tieuDe || 'Nhận xét của thầy cô / phụ huynh', x + 4, y + 6.5, 3.8, { c: '#92400e' });
      for (var yy = y + 14; yy < y + h - 3; yy += 7.5) K.duong(x + 4, yy, x + w - 4, yy, '#e8c98a', .3, [.8, 1]);
    };
    /* dòng Họ và tên – Lớp – Ngày (10/12): hs = { ten, lop, ngay } lấy từ TIIN.hs(ma) (hoặc chuỗi tên);
       o.den: in đen trắng; o.boTen: bỏ cột họ tên (chỉ Lớp – Ngày); o.bo2 / o.bo3: bỏ cột 2 / 3; o.nhan2, o.nhan3: đổi nhãn cột 2, 3 (vd 'Tuần', 'Năm học');
       o.gt2, o.gt3: giá trị in sẵn cho cột 2, 3; o.trong2, o.trong3: chữ chấm khi cột để trống (mặc định kẻ dòng chấm);
       o là mảng chuỗi: cách cũ, in nguyên từng chuỗi. Trả về chiều cao đã dùng (mm). */
    K.oTen = function (x, y, hs, o) {
      if (Array.isArray(o)) { var vt0 = [x, x + 98, x + 128]; o.forEach(function (d, i) { if (d) K.T(d, vt0[i] || x, y, 4, { w: 700, f: 'v', c: '#1f2937' }); }); return 6; }
      hs = (typeof hs === 'string' || hs == null) ? { ten: hs || '' } : hs; o = o || {};
      var w = K.W - 2 * x, cs = o.co || 4, mau = o.den ? '#111827' : '#1f2937', xanh = o.den ? '#111827' : '#1d4ed8';
      var ds = o.boTen ? [] : [{ n: 'Họ và tên', g: hs.ten || '', p: 0, r: o.bo2 && o.bo3 ? 1 : o.bo2 ? .58 : .54 }];
      if (!o.bo2) ds.push({ n: o.nhan2 || 'Lớp', g: o.gt2 !== undefined ? o.gt2 : (hs.lop || ''), p: o.boTen ? 0 : .56, r: o.boTen ? .3 : o.bo3 ? .44 : .16, tr: o.trong2 || '' });
      if (!o.bo3) ds.push({ n: o.nhan3 || 'Ngày', g: o.gt3 !== undefined ? o.gt3 : (hs.ngay || ''), p: o.boTen ? .34 : o.bo2 ? .6 : .74, r: o.boTen ? .36 : o.bo2 ? .4 : .26, tr: o.trong3 !== undefined ? o.trong3 : (o.nhan3 ? '' : '……/……/………') });
      ds.forEach(function (d) {
        var xx = x + w * d.p, ww = w * d.r - 4, lw = K.T(d.n + ':', xx, y, cs, { w: 700, f: 'v', c: mau }), x1 = xx + lw + 1.5;
        if (d.g) K.T(d.g, x1, y, cs + .4, { c: xanh, max: ww - lw - 2 });
        else if (d.tr) K.T(d.tr, x1, y, cs, { w: 600, f: 'v', c: '#6b7280' });
        else K.duong(x1, y + .9, xx + ww, y + .9, '#9ca3af', .3, [.9, .9]);
      });
      return 6;
    };
    return K;
  }

  /* ---------- PDF từ ảnh JPEG (nhiều trang, dọc/ngang) ---------- */
  function taoPdf(ds) {
    var enc = new TextEncoder(), phan = [], dai = 0, vt = [];
    function them(x) { var b = typeof x === 'string' ? enc.encode(x) : x; phan.push(b); dai += b.length; }
    function obj(n, noi) { vt[n] = dai; them(n + ' 0 obj\n' + noi + '\nendobj\n'); }
    them('%PDF-1.4\n'); them(new Uint8Array([37, 226, 227, 207, 211, 10]));
    var n = ds.length, kids = [], i;
    for (i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>');
    ds.forEach(function (d, i) {
      var pg = 3 + i * 3, im = pg + 1, nd = pg + 2, w = d.ngang ? 841.89 : 595.28, h = d.ngang ? 595.28 : 841.89, ve = 'q ' + w + ' 0 0 ' + h + ' 0 0 cm /Im0 Do Q';
      obj(pg, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + w + ' ' + h + '] /Resources << /XObject << /Im0 ' + im + ' 0 R >> >> /Contents ' + nd + ' 0 R >>');
      vt[im] = dai; them(im + ' 0 obj\n<< /Type /XObject /Subtype /Image /Width ' + d.w + ' /Height ' + d.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + d.b.length + ' >>\nstream\n');
      them(d.b); them('\nendstream\nendobj\n');
      obj(nd, '<< /Length ' + ve.length + ' >>\nstream\n' + ve + '\nendstream');
    });
    var tong = 3 + n * 3, xref = dai, s = 'xref\n0 ' + tong + '\n0000000000 65535 f \n';
    for (i = 1; i < tong; i++) s += ('0000000000' + vt[i]).slice(-10) + ' 00000 n \n';
    them(s + 'trailer\n<< /Size ' + tong + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(phan, { type: 'application/pdf' });
  }
  function blob(cv, kieu, cl) { return new Promise(function (ok) { cv.toBlob(ok, kieu, cl); }); }
  var phong = null;
  var phongThem = [];
  function nap() {
    if (!phong) phong = document.fonts && document.fonts.load ? Promise.all(['800 20px "Baloo 2"', '700 20px "Baloo 2"', '400 20px "Be Vietnam Pro"', '600 20px "Be Vietnam Pro"', '700 20px "Be Vietnam Pro"', '800 20px "Be Vietnam Pro"'].concat(phongThem)
      .map(function (f) { return document.fonts.load(f, 'Bảng ỨỪữ 0123456789 ×÷'); })).catch(function () {}) : Promise.resolve();
    return phong;
  }

  /* bộ đo chữ dùng để chia trang trước khi vẽ (cùng phông, cùng đơn vị mm) */
  function kitDo(ngang) { var cv = document.createElement('canvas'); cv.width = cv.height = 8; return kit(cv.getContext('2d'), 1, ngang); }
  window.TIIN = {
    kitDo: kitDo,
    themPhong: function (ds) { phongThem = phongThem.concat(ds); phong = null; },   /* phông riêng của từng công cụ, nạp trước khi vẽ */
    kit: kit, taoPdf: taoPdf, nap: nap, DAU: DAU, CHAN: CHAN,
    /* đọc giá trị một điều khiển trong khối in: nhóm .tin-phan → data-v đang bật; checkbox → true/false; còn lại → value */
    gt: function (id) {
      var el = document.getElementById(id); if (!el) return null;
      if (el.classList.contains('tin-phan')) { var b = el.querySelector('[aria-pressed="true"]'); return b ? b.dataset.v : null; }
      if (el.type === 'checkbox') return el.checked;
      return el.value;
    },
    /* thông tin phiếu (khối tin_hoc_sinh trong trang.py): { ten, lop, ngay 'dd/mm/yyyy' hoặc '', ngayISO } */
    hs: function (ma) {
      var t = document.getElementById(ma + 'HsTen'), l = document.getElementById(ma + 'HsLop'), n = document.getElementById(ma + 'HsNgay'), ngay = '';
      if (n && n.value) { var p = n.value.split('-'); if (p.length === 3) ngay = (+p[2]) + '/' + (+p[1]) + '/' + p[0]; }
      return { ten: t ? t.value.trim() : '', lop: l ? l.value.trim() : '', ngay: ngay, ngayISO: n ? n.value : '' };
    },
    homNayISO: function () { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); },
    tao: function (cfg) {
      var ma = cfg.ma, $ = function (s) { return document.getElementById(ma + s); }, goc = $('In');
      var luu = (window.TI && TI.doc('in-' + ma, null)) || {};
      var mauDang = cfg.mau.some(function (m) { return m.id === luu.mau; }) ? luu.mau : cfg.mau[0].id, trang = 0, hen = 0;
      function mau() { return cfg.mau.filter(function (m) { return m.id === mauDang; })[0]; }
      /* tờ có in đen trắng không: hàng Màu in chỉ dành cho một số mẫu (data-cho) thì mẫu khác vẫn in màu, đầu trang cũng phải màu */
      function denMau(m, o) { var b = goc.querySelector('.tin-tc [data-v="den"]'), d = b && b.closest('[data-cho]'); return !!(o && o.den) && !(d && d.dataset.cho.split(' ').indexOf(m.id) < 0); }
      function veVao(cv, m, t, o, i, n) {
        var c = cv.getContext('2d'), S = cv.width / (m.ngang ? 297 : 210), K = kit(c, S, m.ngang), coDau = typeof m.dau === 'function' ? m.dau(o) : m.dau !== false, kh = !coDau ? null : typeof m.khung === 'function' ? m.khung(o) : m.khung;
        c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#fff'; c.fillRect(0, 0, cv.width, cv.height); c.setTransform(S, 0, 0, S, 0, 0);   /* nền trắng sẵn: mẫu nào quên K.nen thì PDF (ảnh JPEG) vẫn không ra nền đen */
        try {
          if (kh) { var k = Math.min(1, (K.H - DAU - CHAN) / (kh[1] - kh[0])); K.thu = true; c.setTransform(S * k, 0, 0, S * k, S * K.W * (1 - k) / 2, S * (DAU - kh[0] * k)); }
          m.ve(K, t, o); c.setTransform(S, 0, 0, S, 0, 0); K.thu = false;
          if (coDau) K.dauChan({ ten: goc.dataset.ten, duong: goc.dataset.duong, trang: i + 1, tong: n, den: denMau(m, o), ghi: K.ghi });
          else if (K.chanCu) K.T(K.chanCu[0] || 'gochoctap.vn  ·  Góc Học Tập – Vừa chơi vừa học', K.W / 2, K.H - 7, 3, { w: 600, f: 'v', c: K.chanCu[1] ? '#6b7280' : '#7b8db0', a: 'center' });   /* tờ không có đầu trang chung: giữ dòng cuối trang cũ */
        } catch (er) { if (window.console) console.error(er); }
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
      function kichThuoc(cv, m, k) { var w = Math.round((m.ngang ? 297 : 210) * k), h = Math.round((m.ngang ? 210 : 297) * k); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
      function dongBo() {
        goc.querySelectorAll('[data-mau]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.mau === mauDang); });
        goc.querySelectorAll('[data-cho]').forEach(function (d) { d.hidden = d.dataset.cho.split(' ').indexOf(mauDang) < 0; });
        var gc = $('GhiMau'), m = mau(); if (gc) gc.textContent = m.ghi || '';
      }
      function veXem() {
        var o = cfg.doc(), m = mau(), ds = m.trang(o); if (trang >= ds.length) trang = ds.length - 1; if (trang < 0) trang = 0;
        var cv = $('Xem'); kichThuoc(cv, m, 4); veVao(cv, m, ds[trang], o, trang, ds.length);
        cv.parentNode.classList.toggle('ngang', !!m.ngang);
        $('So').textContent = 'Trang ' + (trang + 1) + '/' + ds.length; $('Truoc').disabled = trang === 0; $('Sau').disabled = trang >= ds.length - 1;
      }
      function veMau() {
        var o = cfg.doc();
        goc.querySelectorAll('[data-mau]').forEach(function (b) {
          var m = cfg.mau.filter(function (x) { return x.id === b.dataset.mau; })[0], cv = b.querySelector('canvas');
          kichThuoc(cv, m, 2); var ds = m.trang(o); veVao(cv, m, ds[0], o, 0, ds.length);
        });
      }
      function ve() { clearTimeout(hen); hen = setTimeout(function () { nap().then(function () { dongBo(); veXem(); veMau(); }); }, 60); }
      function ghi() { if (window.TI) TI.luu('in-' + ma, { mau: mauDang }); }
      goc.addEventListener('click', function (e) {
        var b = e.target.closest('[data-mau]'); if (b) { mauDang = b.dataset.mau; trang = 0; ghi(); ve(); return; }
        var p = e.target.closest('.tin-phan button'); if (p) { p.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === p); }); ve(); return; }
      });
      /* khối Họ và tên – Lớp – Ngày: nhớ tên, lớp đã gõ cho mọi công cụ; ngày mặc định hôm nay */
      var hsT = $('HsTen'), hsL = $('HsLop'), hsN = $('HsNgay');
      if (hsT || hsL) {
        var nho = (window.TI && TI.doc('hs-phieu', null)) || {};
        if (hsT && !hsT.value && nho.ten) hsT.value = nho.ten;
        if (hsL && !hsL.value && nho.lop) hsL.value = nho.lop;
      }
      if (hsN && !hsN.value) hsN.value = TIIN.homNayISO();
      goc.addEventListener('input', function (e) {
        if (window.TI && (e.target === hsT || e.target === hsL)) TI.luu('hs-phieu', { ten: hsT ? hsT.value.trim() : '', lop: hsL ? hsL.value.trim() : '' });
        if (e.target.closest('.tin-tc')) ve();
      });
      goc.addEventListener('change', function (e) { if (e.target.closest('.tin-tc')) ve(); });
      $('Truoc').addEventListener('click', function () { trang--; veXem(); });
      $('Sau').addEventListener('click', function () { trang++; veXem(); });
      /* vẽ lần lượt từng trang ở 300 dpi, giao cho xuLy(canvas) → Promise, xong trang nào trả bộ nhớ trang ấy; chi: chỉ vẽ một trang (số thứ tự) */
      function tungTrang(nut, xuLy, chi) {
        return nap().then(function () {
          var o = cfg.doc(), m = mau(), ds = m.trang(o), n = ds.length, kq = [], i = 0;
          if (chi !== undefined) { ds = [ds[Math.min(chi, n - 1)]]; }
          function tiep() {
            if (i >= ds.length) return kq;
            if (ds.length > 3) nut.lastChild.textContent = 'Đang tạo ' + (i + 1) + '/' + ds.length + '…';
            var cv = document.createElement('canvas'), j = chi !== undefined ? Math.min(chi, n - 1) : i; cv.width = m.ngang ? 3508 : 2480; cv.height = m.ngang ? 2480 : 3508; veVao(cv, m, ds[i++], o, j, n);
            return xuLy(cv, n).then(function (x) { cv.width = cv.height = 0; kq.push(x); return tiep(); });
          }
          return tiep();
        });
      }
      function tenTep(duoi) { return (cfg.tenTep ? cfg.tenTep(cfg.doc(), mauDang) : ma + '-' + mauDang) + duoi; }
      function ban(nut, fn) {
        var cu = nut.innerHTML; nut.disabled = true; nut.lastChild.textContent = 'Đang tạo…';
        return fn().then(function () { nut.disabled = false; nut.innerHTML = cu; }, function (er) { nut.disabled = false; nut.innerHTML = cu; if (window.TI) TI.bao('Chưa tạo được tệp, vui lòng thử lại.'); if (window.console) console.error(er); });
      }
      $('Pdf').addEventListener('click', function () {
        var nut = this, m = mau();
        ban(nut, function () {
          return tungTrang(nut, function (cv) { var w = cv.width, h = cv.height; return blob(cv, 'image/jpeg', .93).then(function (b) { return b.arrayBuffer(); }).then(function (x) { return { b: new Uint8Array(x), w: w, h: h, ngang: !!m.ngang }; }); })
            .then(function (ds) { TI.taiXuong(taoPdf(ds), tenTep('.pdf')); TI.am.ok(); });
        });
      });
      $('Png').addEventListener('click', function () {
        var nut = this;
        ban(nut, function () {
          return tungTrang(nut, function (cv, n) { return blob(cv, 'image/png').then(function (b) { TI.taiXuong(b, tenTep(n > 1 ? '-trang-' + (Math.min(trang, n - 1) + 1) + '.png' : '.png')); TI.am.ok(); }); }, trang);
        });
      });
      $('InNgay').addEventListener('click', function () {
        var nut = this, m = mau();
        ban(nut, function () {
          return tungTrang(nut, function (cv) { return blob(cv, 'image/png'); }).then(function (bs) {
            var urls = bs.map(function (b) { return URL.createObjectURL(b); }), hop = document.createElement('div'), st = document.createElement('style'), w = m.ngang ? '297mm' : '210mm', h = m.ngang ? '210mm' : '297mm';
            hop.id = 'tinInAnh'; hop.innerHTML = urls.map(function (u) { return '<img src="' + u + '" alt="">'; }).join('');
            st.textContent = '@media print{@page{size:A4 ' + (m.ngang ? 'landscape' : 'portrait') + ';margin:0;@bottom-left{content:none}@bottom-right{content:none}}html,body.tin-dang-in{background:#fff!important;margin:0!important;padding:0!important;display:block!important;min-height:0!important}'
              + 'body.tin-dang-in>*{display:none!important}body.tin-dang-in>#tinInAnh{display:block!important}'
              + '#tinInAnh img{display:block;width:' + w + ';height:' + h + ';break-after:page;page-break-after:always}#tinInAnh img:last-child{break-after:auto;page-break-after:auto}}#tinInAnh{display:none}';
            document.body.appendChild(st); document.body.appendChild(hop);   /* đặt cuối trang để thắng @page của trang có le_in() (common.py) */
            return Promise.all(Array.prototype.map.call(hop.querySelectorAll('img'), function (im) { return im.decode ? im.decode().catch(function () {}) : Promise.resolve(); })).then(function () {
              var xong = false;
              function don() { if (xong) return; xong = true; document.body.classList.remove('tin-dang-in'); hop.remove(); st.remove(); urls.forEach(URL.revokeObjectURL); }
              window.addEventListener('afterprint', function f() { window.removeEventListener('afterprint', f); setTimeout(don, 300); });
              document.body.classList.add('tin-dang-in'); window.print();
              setTimeout(function () { if (!window.matchMedia || !window.matchMedia('print').matches) setTimeout(don, 60000); }, 1000);
            });
          });
        });
      });
      dongBo(); ve();
      return { ve: ve, mau: function () { return mauDang; }, chon: function (id) { mauDang = id; trang = 0; ghi(); ve(); } };
    }
  };
})();
