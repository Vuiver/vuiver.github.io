/* =====================================================================
   TIỆN ÍCH – BẢNG SỐ LIỆU DÙNG CHUNG (28/12/2026), dùng cho cc56, cc57, cc58, cc60
   Phần tính, không đụng trang (chạy được trong Node): đọc số kiểu Việt Nam, số tiền, chép – dán bảng,
   tìm dòng tiêu đề và ghép cột của tệp Excel với trường cần nhập. Kiểm bằng kiem/kiem_bang.py.
   window.TIBG = {
     gon(s), khongDau(s)                       bỏ khoảng trắng thừa / bỏ dấu, viết thường
     so(s) → số nguyên phần trăm, null (trống), NaN (không phải số)     '7,25' → 725
     vietSo(x)                                 725 → '7,25'
     tien(s) → số đồng, null, NaN              '50.000', '50 000đ', '50k', '1,2 triệu'
     vietTien(n)                               50000 → '50 000'
     docTsv(s) → [[ô]]                         chữ chép từ Excel, có ô nhiều dòng trong ngoặc kép
     raTsv(hang) → chữ
     ghepCot(hang, truong) → { dau, so, cot: { ma: chỉ số }, la: [{ i, ten }], tieu: [tên từng cột] }
     docDong(hang, ghep, maTen) → [[ô]] các dòng có tên
     tenGoi(ten)                               'Nguyễn Văn An' → 'An'
     xepTen(a, b)                              so sánh theo tên, rồi họ đệm, theo bảng chữ cái tiếng Việt
   }
   ===================================================================== */
(function (goc) {
  'use strict';
  var B = {}, NB = '\u00a0';
  B.gon = function (s) { s = String(s == null ? '' : s); return (s.normalize ? s.normalize('NFC') : s).replace(/[\s\u00a0\u200b]+/g, ' ').trim(); };
  B.khongDau = function (s) { return B.gon(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); };

  /* ---------- số ---------- */
  /* số thập phân kiểu Việt Nam hoặc kiểu Anh, tối đa 2 chữ số sau dấu phẩy, trả về số nguyên phần trăm để cộng không sai số */
  B.so = function (s) {
    s = B.gon(s).replace(/ /g, ''); if (!s) return null;
    var m = /^([+-]?)(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(s); if (!m) return NaN;
    var x = +m[2] * 100 + (m[3] ? +(m[3] + '0').slice(0, 2) : 0); return m[1] === '-' ? -x || 0 : x;
  };
  B.vietSo = function (x) {
    if (x == null || x !== x) return ''; x = Math.round(x); var am = x < 0, y = Math.abs(x), n = Math.floor(y / 100), d = y % 100;
    return (am ? '−' : '') + nhom(n) + (d ? ',' + (d % 10 ? (d < 10 ? '0' + d : d) : d / 10) : '');
  };
  function nhom(n) { var s = String(n); return s.length < 4 ? s : s.replace(/\B(?=(\d{3})+$)/g, NB); }
  /* tiền Việt Nam: số nguyên đồng. Dấu chấm, phẩy, khoảng trắng đứng trước đúng 3 chữ số là dấu ngăn nghìn. */
  B.tien = function (s) {
    s = B.khongDau(s).replace(/(vnd|dong|d|₫)$/, '').trim(); if (!s) return null;
    var m = /^(\d+(?:[.,]\d{1,2})?) ?(k|nghin|ngan|tr|trieu)$/.exec(s), he;
    if (m) { he = /^(tr|trieu)$/.test(m[2]) ? 1000000 : 1000; var p = m[1].split(/[.,]/), t = +p[0] * he; if (p[1]) t += +p[1] * he / Math.pow(10, p[1].length); return t <= 999999999 ? Math.round(t) : NaN; }
    if (/^\d{1,3}([ .,]\d{3})+$/.test(s)) s = s.replace(/[ .,]/g, '');
    return /^\d{1,9}$/.test(s) ? +s : NaN;
  };
  B.vietTien = function (n) { return n == null || n !== n ? '' : (n < 0 ? '−' : '') + nhom(Math.abs(n)); };

  /* ---------- chép, dán ---------- */
  B.docTsv = function (s) {
    s = String(s == null ? '' : s).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'); if (s.slice(-1) === '\n') s = s.slice(0, -1);
    var hang = [], o = [], f = '', q = false, i = 0, ch;
    if (!s) return [];
    for (; i < s.length; i++) {
      ch = s[i];
      if (q) { if (ch === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"' && f === '' && cuoiNgoac(s, i)) q = true;
      else if (ch === '\t') { o.push(f); f = ''; }
      else if (ch === '\n') { o.push(f); hang.push(o); o = []; f = ''; }
      else f += ch;
    }
    o.push(f); hang.push(o); return hang;
  };
  /* dấu ngoặc kép mở đầu ô chỉ là ký hiệu của Excel khi có ngoặc đóng đứng ngay trước dấu tab, xuống dòng hoặc cuối đoạn; “"Dế Mèn" hay” là chữ thường */
  function cuoiNgoac(s, i) { for (var j = i + 1; j < s.length; j++) if (s[j] === '"') { if (s[j + 1] === '"') { j++; continue; } return j + 1 === s.length || s[j + 1] === '\t' || s[j + 1] === '\n'; } return false; }
  B.raTsv = function (hang) { return hang.map(function (h) { return h.map(function (x) { x = String(x == null ? '' : x); return /[\t\n"]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join('\t'); }).join('\n'); };

  /* ---------- tìm dòng tiêu đề, ghép cột ----------
     truong: [{ ma, ten, tu: [mẫu] }]; mẫu là chuỗi không dấu (khớp trọn ô) hoặc biểu thức chính quy.
     Thử tiêu đề một dòng (dòng r) và hai dòng (ô gộp ở r, tên con ở r + 1); lấy cách khớp được nhiều trường nhất, bằng nhau thì lấy dòng trên, một dòng. */
  function nhan(s) { return B.khongDau(s).replace(/[*:()\[\]]/g, ' ').replace(/\s*[–—-]\s*/g, ' - ').replace(/[ ]+/g, ' ').trim(); }
  function khop(tieu, truong) {
    var cot = {}, dung = {}, dem = 0;
    truong.forEach(function (t) {
      for (var k = 0; k < t.tu.length; k++) for (var i = 0; i < tieu.length; i++) {
        if (dung[i] || !tieu[i]) continue; var m = t.tu[k];
        if (typeof m === 'string' ? tieu[i] === m : m.test(tieu[i])) { cot[t.ma] = i; dung[i] = 1; dem++; return; }
      }
    });
    return { cot: cot, dem: dem, dung: dung };
  }
  B.ghepCot = function (hang, truong) {
    var tot = null, r, n = Math.min(30, hang.length);
    function thu(goc, so, dau) {
      var k = khop(goc.map(nhan), truong); if (!k.dem) return;
      if (!tot || k.dem > tot.dem) tot = { dem: k.dem, dau: dau, so: so, cot: k.cot, tieu: goc.map(B.gon), dung: k.dung };
    }
    for (r = 0; r < n; r++) {
      var h = hang[r] || [], h2 = hang[r + 1] || [], w = Math.max(h.length, h2.length), g = [], truoc = '', i;
      thu(h, 1, r);
      if (r + 1 < hang.length && h.some(function (x) { return B.gon(x); })) {   /* ô gộp: tên nhóm kéo sang phải tới ô có chữ kế tiếp, chỉ khi dòng dưới có chữ */
        for (i = 0; i < w; i++) { var a = B.gon(h[i]), b = B.gon(h2[i]); if (a) truoc = a; g[i] = b ? (a || truoc ? (a || truoc) + ' ' + b : b) : a; }
        thu(g, 2, r);
      }
    }
    if (!tot) return { dau: -1, so: 0, cot: {}, la: [], tieu: [] };
    var la = []; tot.tieu.forEach(function (t, i) { if (t && !tot.dung[i]) la.push({ i: i, ten: t }); });
    return { dau: tot.dau, so: tot.so, cot: tot.cot, la: la, tieu: tot.tieu };
  };
  var RE_BO = /^(ti le |so em |so hoc sinh|trung binh( |$)|diem trung binh|tong so|tong cong|cong$|cong:|tong$|nguoi lap|giao vien|gvcn|hieu truong|ngay \d|ky ten|ky, ghi ro|xac nhan|danh sach|ghi chu)/;
  /* du: cột chính đã là “Họ và tên” đầy đủ, khi đó cột Tên lặp lại chữ cuối thì không ghép nữa; cột chính là “Họ đệm” thì luôn ghép */
  B.docDong = function (hang, ghep, maTen) {
    var ra = [], c = ghep.cot[maTen], d = ghep.cot[maTen + '2'], du = /\bten\b/.test(B.khongDau((ghep.tieu || [])[c]).replace(/ten (dem|lot)/, '')) && !/\b(dem|lot)\b/.test(B.khongDau((ghep.tieu || [])[c])), ten = ghep.dau >= 0 ? nhan((hang[ghep.dau] || [])[c]) : '';
    for (var r = ghep.dau + Math.max(1, ghep.so); r < hang.length; r++) {
      var h = hang[r] || [], t = B.gon(h[c]), t2 = d != null && d !== c ? B.gon(h[d]) : ''; if (t2 && !(du && (' ' + t).slice(-t2.length - 1) === ' ' + t2)) t = B.gon(t + ' ' + t2);
      if (!t || !/[A-Za-zÀ-ỹĐđ]/.test(t) || t.length > 60) continue;
      var k = B.khongDau(t); if (RE_BO.test(k) || nhan(t) === ten) continue;
      var o = h.slice(); o[c] = t; ra.push(o);
    }
    return ra;
  };

  /* ---------- tên người ---------- */
  B.tenGoi = function (ten) { var p = B.gon(ten).split(' '); return p[p.length - 1]; };
  var CC = 'aàảãáạăằẳẵắặâầẩẫấậbcdđeèẻẽéẹêềểễếệfghiìỉĩíịjklmnoòỏõóọôồổỗốộơờởỡớợpqrstuùủũúụưừửữứựvwxyỳỷỹýỵz', VT = {};
  CC.split('').forEach(function (c, i) { VT[c] = i + 1; });
  /* thứ tự danh sách lớp: chữ cái (a ă â … d đ e ê …) trước, dấu thanh (ngang, huyền, hỏi, ngã, sắc, nặng) sau */
  var NEN = {}; ['aàảãáạ', 'ăằẳẵắặ', 'âầẩẫấậ', 'eèẻẽéẹ', 'êềểễếệ', 'iìỉĩíị', 'oòỏõóọ', 'ôồổỗốộ', 'ơờởỡớợ', 'uùủũúụ', 'ưừửữứự', 'yỳỷỹýỵ'].forEach(function (b) { b.split('').forEach(function (c, i) { NEN[c] = [b[0], i]; }); });
  function soTu(a, b) {
    a = a.toLowerCase(); b = b.toLowerCase(); var n = Math.max(a.length, b.length), i, x, y;
    for (i = 0; i < n; i++) { x = a[i] ? VT[(NEN[a[i]] || [a[i]])[0]] || 200 + a.charCodeAt(i) : 0; y = b[i] ? VT[(NEN[b[i]] || [b[i]])[0]] || 200 + b.charCodeAt(i) : 0; if (x !== y) return x - y; }
    for (i = 0; i < n; i++) { x = (NEN[a[i]] || [0, 0])[1]; y = (NEN[b[i]] || [0, 0])[1]; if (x !== y) return x - y; }
    return 0;
  }
  B.xepTen = function (a, b) {
    var p = B.gon(a).split(' '), q = B.gon(b).split(' '), k = soTu(p[p.length - 1], q[q.length - 1]), i; if (k) return k;
    var u = p.slice(0, -1), v = q.slice(0, -1); for (i = 0; i < Math.max(u.length, v.length); i++) { k = soTu(u[i] || '', v[i] || ''); if (k) return k; } return 0;
  };
  goc.TIBG = B; if (typeof module !== 'undefined' && module.exports) module.exports = B;
})(typeof window !== 'undefined' ? window : globalThis);
