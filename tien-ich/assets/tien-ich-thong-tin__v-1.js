/* =====================================================================
   TIỆN ÍCH – THÔNG TIN TRÊN PHIẾU IN (28/12/2026)
   Nguyên tắc: thông tin nào có dòng trên tờ in mà biết trước (họ tên, lớp, ngày, tuần, năm học, trường, môn, đề bài, hạn…) thì mục Tùy chỉnh phải có ô để điền.
   1. Ô gương: <input data-guong="#id"> trong khối in nối hai chiều với ô có sẵn của công cụ phía trên; gõ bên nào bên kia đổi theo, kể cả khi mã của trang gán giá trị.
   2. window.TITG = { iso(d), doc(iso) → Date | null, ngay(iso) 'd/m/yyyy', dm(d) 'd/m', thu2(d) thứ Hai của tuần, cong(d, n),
                      tuan(iso, n = 7) 'd/m – d/m/yyyy' tính từ thứ Hai, khoang(d, n) 'd/m – d/m', namHoc(d) '2026 – 2027' (từ tháng 7 là năm học mới) }
   Các hàm trả '' khi ngày trống hoặc sai để tờ in giữ dòng chấm cho người dùng viết tay.
   Nạp sau khối in, trước mã của trang. HTML do thong_tin.py sinh. Kiểm: kiem/trinh-duyet/do_o_trong.py
   ===================================================================== */
(function () {
  'use strict';
  var G = {}, hai = function (n) { return ('0' + n).slice(-2); };
  G.iso = function (d) { return d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()); };
  G.doc = function (s) {
    var p = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''), d = p && new Date(+p[1], +p[2] - 1, +p[3]);
    return d && +p[1] >= 1900 && d.getMonth() === +p[2] - 1 ? d : null;
  };
  G.dm = function (d) { return d.getDate() + '/' + (d.getMonth() + 1); };
  G.ngay = function (s) { var d = G.doc(s); return d ? G.dm(d) + '/' + d.getFullYear() : ''; };
  G.cong = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  G.thu2 = function (d) { return G.cong(d, -((d.getDay() + 6) % 7)); };
  G.khoang = function (d, n) { return G.dm(d) + ' – ' + G.dm(G.cong(d, n - 1)); };
  G.tuan = function (s, n) { var d = G.doc(s); if (!d) return ''; d = G.thu2(d); return G.khoang(d, n || 7) + '/' + G.cong(d, (n || 7) - 1).getFullYear(); };
  G.namHoc = function (d) { d = d || new Date(); var y = d.getFullYear() - (d.getMonth() < 6 ? 1 : 0); return y + ' – ' + (y + 1); };

  function noi(o) {
    var d = document.querySelector(o.dataset.guong), P = d && (d.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement).prototype, goc = P && Object.getOwnPropertyDescriptor(P, 'value'), dang = false;
    if (!d || !goc) return;
    function keo() { var v = goc.get.call(d); if (!dang && o.value !== v) o.value = v; }
    if (!d.__guong) {   /* mã của trang gán d.value = … thì ô gương cũng đổi */
      d.__guong = [];
      Object.defineProperty(d, 'value', { configurable: true, get: function () { return goc.get.call(this); }, set: function (v) { goc.set.call(this, v); d.__guong.forEach(function (f) { f(); }); } });
    }
    d.__guong.push(keo); d.addEventListener('input', keo); d.addEventListener('change', keo);
    ['input', 'change'].forEach(function (k) {
      o.addEventListener(k, function () { dang = true; try { goc.set.call(d, o.value); d.dispatchEvent(new Event(k, { bubbles: true })); } finally { dang = false; } });
    });
    o.addEventListener('blur', keo);   /* công cụ có thể đã sửa giá trị vừa gõ (cắt khoảng trắng, giới hạn số) */
    keo();
  }
  /* giá trị sẵn khi mở trang: data-mac = hom-nay | thu-2 (thứ Hai tuần này) | nam-hoc */
  [].forEach.call(document.querySelectorAll('[data-mac]'), function (e) {
    var k = e.dataset.mac, n = new Date(); if (e.value) return;
    e.value = k === 'hom-nay' ? G.iso(n) : k === 'thu-2' ? G.iso(G.thu2(n)) : k === 'nam-hoc' ? G.namHoc(n) : '';
  });
  [].forEach.call(document.querySelectorAll('[data-guong]'), noi);
  window.TITG = G;
})();
