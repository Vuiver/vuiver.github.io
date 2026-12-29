/* =====================================================================
   TIỆN ÍCH – TRA TỪ KHÓ SÁCH TIẾNG VIỆT 1–5 (gochoctap.vn/tien-ich/tra-tu-kho-tieng-viet), 25/12/2026
   Lõi tra cứu và sinh câu đố, không đụng tới DOM. Dữ liệu: tien-ich-tu-kho-dl.js (tự sinh từ bài học). Kiểm bằng kiem/kiem_tu_kho.py.
   var kho = TITK.nap(TUKHO_DL)
   kho.tu[]: { ma, tu, rieng, nhieu, phu, nghia: [{ n, bai, cau }], lop: { 1: true … }, khoa[], dau[] }   (đã xếp theo thứ tự từ điển)
   kho.bai[]: { id, lop, tap, so, ten, tuan, url }
   kho.tim(q, { lop, tap, nghia })  → [{ tu, hang }]  hạng 0 = đúng cả từ đầu mục … 10 = chỉ thấy trong lời giải nghĩa
   kho.nhomChu(lop)                 → [{ chu, ds: [từ…] }] theo chữ cái đầu
   kho.khoDo(lop)                   → các nghĩa dùng được để ra câu đố
   kho.taoCau(muc, thu, ngau, lop)  → câu đố mức '1' chọn nghĩa, '2' chọn từ theo nghĩa, '3' điền từ vào câu
   TITK.khopTu(go, dap)             → học sinh gõ đúng từ chưa (không kể hoa thường, vị trí dấu thanh, khoảng trắng thừa)
   ===================================================================== */
(function (goc) {
  'use strict';
  var V = goc.TITV || (typeof require !== 'undefined' ? require('./tien-ich-tv.js') : null);
  var K = {};
  K.HANG_NGHIA = 10;   /* hạng của kết quả chỉ tìm thấy trong lời giải nghĩa */
  K.MUC = [
    { id: '1', ten: 'Mức 1', phu: 'Chọn nghĩa của từ' },
    { id: '2', ten: 'Mức 2', phu: 'Chọn từ theo nghĩa' },
    { id: '3', ten: 'Mức 3', phu: 'Điền từ vào câu' }
  ];
  function gon(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  /* dạng so sánh có dấu: chữ thường, mỗi tiếng đưa về khóa không phụ thuộc vị trí đặt dấu thanh */
  function sach(s) { return String(s).replace(/[,\/–()]/g, ' '); }   /* dấu ngăn giữa các từ của mục gộp và dấu ngoặc không tham gia so khớp */
  function coDau(s) { var g = gon(sach(s).toLowerCase()); return g ? g.split(' ').map(function (t) { return t.split('-').map(V.khoa).join('-'); }).join(' ') : ''; }
  function khongDau(s) { return gon(V.boDau(sach(s))); }
  K.coDau = coDau; K.khongDau = khongDau;
  function deCham(s) { return coDau(String(s).replace(/[^\p{L}\p{M}\d\s]/gu, ' ')); }   /* khi chấm: bỏ mọi dấu câu, kể cả gạch nối */
  K.khopTu = function (go, dap) { var a = deCham(go); return !!a && a === deCham(dap); };

  K.nap = function (DL) {
    var kho = {};
    kho.bai = DL.bai.map(function (b) { return { id: b[0], lop: b[1], tap: b[2], so: b[3], ten: b[4], tuan: b[5], url: '/tieng-viet-lop-' + b[1] + '?tap=' + b[2] + '&bai=' + encodeURIComponent(b[0]) }; });
    kho.tu = DL.tu.map(function (t, i) {
      var nhieu = !!(t[1] & 2), phan = nhieu ? t[0].split(/\s\/\s|,\s|\s–\s/).concat([t[0]]) : [t[0]], lop = {};
      if (t[2] && !/^\s*\d/.test(t[2])) phan = phan.concat([t[2]]);   /* tên gọi khác ghi trong ngoặc cũng tra được; năm sinh, năm mất thì không */
      var nghia = t[3].map(function (x) { var b = kho.bai[x[1]]; lop[b.lop] = true; return { n: x[0], bai: b, cau: x[2] || '' }; });
      return { ma: i, tu: t[0], rieng: !!(t[1] & 1), nhieu: nhieu, phu: t[2] || '', nghia: nghia, lop: lop, khoa: phan.map(khongDau), dau: phan.map(coDau), khoaChinh: khongDau(t[0]), dauChinh: coDau(t[0]) };
    });
    kho.tu.sort(function (a, b) { return V.soSanh(a.tu, b.tu) || a.ma - b.ma; });

    /* 0 đúng cả từ đầu mục, 1 đúng một từ trong mục gộp hoặc tên gọi khác, 2 từ bắt đầu bằng q, 3 một tiếng trong từ bắt đầu bằng q, 4 q nằm trong từ, -1 không khớp */
    function hangKhop(ds, q, chinh) {
      var tot = -1, i, s, h;
      if (chinh === q) return 0;
      for (i = 0; i < ds.length; i++) {
        s = ds[i];
        h = s === q ? 1 : s.indexOf(q) === 0 ? 2 : (' ' + s.replace(/-/g, ' ')).indexOf(' ' + q) >= 0 ? 3 : s.indexOf(q) >= 0 ? 4 : -1;
        if (h >= 0 && (tot < 0 || h < tot)) tot = h;
      }
      return tot;
    }
    kho.tim = function (q, o) {
      o = o || {};
      var qd = coDau(q), qk = khongDau(q), coDauQ = qd !== qk, ra = [];
      kho.tu.forEach(function (t) {
        if (o.lop && !t.lop[o.lop]) return;
        if (o.tap && !t.nghia.some(function (x) { return (!o.lop || x.bai.lop === o.lop) && x.bai.tap === o.tap; })) return;
        if (!qk) { ra.push({ tu: t, hang: 0 }); return; }
        var h = -1, a;
        if (coDauQ) { a = hangKhop(t.dau, qd, t.dauChinh); if (a >= 0) h = a; }
        if (h < 0) { a = hangKhop(t.khoa, qk, t.khoaChinh); if (a >= 0) h = a + (coDauQ ? 5 : 0); }
        if (h < 0 && o.nghia !== false && qk.length >= 3 && t.nghia.some(function (x) { return (' ' + khongDau(x.n)).indexOf(' ' + qk) >= 0; })) h = K.HANG_NGHIA;
        if (h >= 0) ra.push({ tu: t, hang: h });
      });
      ra.sort(function (x, y) { return x.hang - y.hang || V.soSanh(x.tu.tu, y.tu.tu) || x.tu.ma - y.tu.ma; });
      return ra;
    };

    kho.chuDau = function (tu) { var c = V.tachThanh(tu.toLowerCase().charAt(0)).goc; return /[a-zăâđêôơư]/.test(c) ? c : '#'; };
    kho.nhomChu = function (lop) {
      var nhom = [], theo = {};
      kho.tu.forEach(function (t) {
        if (lop && !t.lop[lop]) return;
        var c = kho.chuDau(t.tu);
        if (!theo[c]) { theo[c] = { chu: c, ds: [] }; nhom.push(theo[c]); }
        theo[c].ds.push(t);
      });
      return nhom;
    };

    /* ---------- Câu đố ---------- */
    function soTieng(s) { return gon(s).split(/[\s\-]+/).length; }
    var KHO_DO = {};
    kho.khoDo = function (lop) {
      var k = lop || 0;
      if (!KHO_DO[k]) {
        KHO_DO[k] = [];
        kho.tu.forEach(function (t) {
          if (t.rieng || t.nhieu || soTieng(t.tu) > 4 || /\d/.test(t.tu)) return;
          t.nghia.forEach(function (x) { if ((!lop || x.bai.lop === lop) && x.n.length <= 120) KHO_DO[k].push({ t: t, x: x }); });
        });
      }
      return KHO_DO[k];
    };
    function chuaTu(van, tu) { return (' ' + khongDau(van).replace(/[^a-z0-9]+/g, ' ') + ' ').indexOf(' ' + khongDau(tu).replace(/[^a-z0-9]+/g, ' ') + ' ') >= 0; }
    /* vị trí của từ trong câu (không phân biệt hoa thường, không dính chữ cái hai bên) */
    K.viTri = function (cau, tu) {
      var ra = [], thuong = cau.toLowerCase(), t = tu.toLowerCase(), i = 0, laChu = /[\p{L}\p{M}\d]/u;
      if (thuong.length !== cau.length) return ra;
      while ((i = thuong.indexOf(t, i)) >= 0) {
        if (!(i > 0 && laChu.test(cau.charAt(i - 1))) && !(i + t.length < cau.length && laChu.test(cau.charAt(i + t.length)))) ra.push(i);
        i += t.length;
      }
      return ra;
    };
    kho.taoCau = function (muc, thu, R, lop) {
      R = R || V.ngau(V.hatMoi());
      var ds = kho.khoDo(lop), ung = muc === '3' ? ds.filter(function (d) { return d.x.cau && K.viTri(d.x.cau, d.t.tu).length === 1; }) : ds;
      if (ung.length < 8) return null;
      var d = R.chon(ung), sai = [], lan = 0, st = soTieng(d.t.tu);
      while (sai.length < 3 && lan++ < 400) {
        var e = R.chon(ds);
        if (e.t === d.t || sai.some(function (s) { return s.t === e.t || s.x.n === e.x.n; }) || e.x.n === d.x.n) continue;
        if (chuaTu(e.x.n, d.t.tu) || chuaTu(d.x.n, e.t.tu)) continue;                 /* lời giải nghĩa nhắc tới từ kia: dễ thành hai đáp án đúng */
        if (muc !== '1' && lan < 200 && Math.abs(soTieng(e.t.tu) - st) > 1) continue;   /* các từ lựa chọn nên dài gần bằng nhau */
        if (muc === '3' && chuaTu(d.x.cau, e.t.tu)) continue;
        sai.push(e);
      }
      if (sai.length < 3) return null;
      var c = { muc: muc, tu: d.t.tu, nghia: d.x.n, bai: d.x.bai, cau: d.x.cau, ma: d.t.ma, khoa: muc + ':' + d.t.ma + ':' + d.x.bai.id };
      if (muc === '3') {
        var vt = K.viTri(d.x.cau, d.t.tu)[0];
        c.truoc = d.x.cau.slice(0, vt); c.sau = d.x.cau.slice(vt + d.t.tu.length); c.trongCau = d.x.cau.substr(vt, d.t.tu.length);
        c.dap = d.t.tu; c.soTieng = st; c.chuDau = d.t.tu.charAt(0);
        return c;
      }
      var lc = R.tron([d].concat(sai));
      c.dung = lc.indexOf(d);
      c.luaChon = lc.map(function (s) { return muc === '1' ? s.x.n : s.t.tu; });
      c.dap = c.luaChon[c.dung];
      return c;
    };
    return kho;
  };

  goc.TITK = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
