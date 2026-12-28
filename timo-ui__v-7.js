/* Luyện thi TIMO lớp 1 – Góc Học Tập (gochoctap.vn) · GIAO DIỆN (bản 5, 18/12/2026: thêm Luyện tuỳ chọn, Đề theo năm, Đề mẫu & PDF giống /ikmc; màn làm bài hai cột giống /ikmc, khung điều khiển cố định bên phải; đồng bộ tiến độ lên máy chủ qua dong-bo-tu-duy.js, nút tài khoản chung TaiKhoanHS)
 * Chương trình luyện 5 chủ đề × 7 dạng × 2 mức, màn chơi từng câu có sao, kiểm tra chủ đề, thi thử 25 câu,
 * tạo đề & in, nối mô-đun Bộ sưu tập (sticker · danh hiệu · huy hiệu) qua môn 'timo-1'.
 * Tiến độ lưu localStorage theo học sinh đang đăng nhập ở Góc Học Tập (hoặc 'khach').
 */
(function () {
  'use strict';
  var T = window.TIMO, app = document.getElementById('tmApp');
  if (!T || !app) return;
  var CD = T.CD, DANG = T.DANG, esc = T.esc;
  var BST = (window.BoSuuTap && window.BoSuuTap.khoiTao) ? window.BoSuuTap : null;
  var MON = 'timo-1', SO_BAI = 35, SAO_CD = 7 * 6 + 3, SAO_MAX = CD.length * SAO_CD + 3;
  var NGUON_CHUAN = 'https://codemath.vn/tin-tuc/tong-hop-cac-de-on-thi-toan-timo-lop-1-kem-loi-giai';
  var GIAM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lưu trữ ---------- */
  function docLS(k, md) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? md : v; } catch (e) { return md; } }
  function ghiLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bộ nhớ bị chặn */ } }
  function docTK() {
    try {
      var dn = JSON.parse(sessionStorage.getItem('toan_dn') || localStorage.getItem('toan_dn') || 'null');
      var hs = JSON.parse(localStorage.getItem('gc_hoc_sinh') || 'null') || {};
      if (dn && dn.sdt && dn.pass) return { sdt: dn.sdt, pass: dn.pass, tenHs: hs.ten || '', gioiTinh: hs.gt || '' };
    } catch (e) { /* bỏ qua */ }
    return null;
  }
  var TK = docTK(), KHOA = BST ? BST.chuanKhoaHS(TK) : 'khach', KHO = 'timo1_td_v2_' + KHOA;
  var TD = docLS(KHO, null) || {};
  function chuanTD() {
    ['bai', 'kt', 'ktDiem', 'yt', 'dung'].forEach(function (k) { TD[k] = TD[k] || {}; });
    TD.nam = TD.nam || {}; TD.thi = TD.thi || { sao: 0, diem: 0, so: 0, qua: 0 }; TD.ls = TD.ls || []; TD.ngay = TD.ngay || [];
  }
  chuanTD();
  function luu() { ghiLS(KHO, TD); if (DBTD) DBTD.daDoi(); }
  /* Đồng bộ lên máy chủ khi đã đăng nhập (dong-bo-tu-duy.js): bản máy chủ về thì gộp, lưu, vẽ lại */
  var DBTD = null, DA_VE = false;
  if (window.DongBoTuDuy) DBTD = window.DongBoTuDuy.khoiTao({ mon: MON, tk: TK, lay: function () { return TD; },
    nap: function (m) { Object.keys(TD).forEach(function (k) { delete TD[k]; }); Object.assign(TD, m); chuanTD(); ghiLS(KHO, TD); if (DA_VE) { capNhatBST(true); if (typeof G === 'undefined' || !G) ve(); } } });
  var CAI = docLS('timo1_cai_dat_v1', {}) || {};
  if (CAI.songNgu === undefined) CAI.songNgu = true;
  if (CAI.am === undefined) CAI.am = true;

  /* ---------- Tiện ích ---------- */
  function mmss(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
  function haiSo(n) { return (n < 10 ? '0' : '') + n; }
  function homNay() { var d = new Date(); return d.getFullYear() + '-' + haiSo(d.getMonth() + 1) + '-' + haiSo(d.getDate()); }
  function ngayGio(t) { var d = new Date(t); return haiSo(d.getDate()) + '/' + haiSo(d.getMonth() + 1) + ' ' + haiSo(d.getHours()) + ':' + haiSo(d.getMinutes()); }
  function maMoi() { return 100000 + Math.floor(Math.random() * 900000); }
  function hatGiong() { return Math.floor(Math.random() * 4294967296); }
  function kBai(cd, dg) { return CD[cd].ma + dg; }
  function saoBai(cd, dg) { var s = TD.bai[kBai(cd, dg)] || [0, 0]; return [s[0] || 0, s[1] || 0]; }
  function optDai(q) { return q.opts.some(function (t) { return t.length > 7; }); }
  function tinh() {
    var o = { sao: 0, soBai: 0, baSao: 0, thuThach: 0, phan3: 0, cd: [] };
    CD.forEach(function (c, i) {
      var x = { sao: 0, hoc: 0, kt: TD.kt[c.ma] || 0 };
      DANG[i].forEach(function (d, j) {
        var s = saoBai(i, j);
        x.sao += s[0] + s[1];
        if (s[0] + s[1] > 0) { x.hoc++; o.soBai++; }
        if (s[0] >= 3) o.baSao++;
        if (s[1] >= 3) o.baSao++;
        if (s[1] > 0) o.thuThach++;
      });
      x.sao += x.kt; if (x.kt >= 3) o.baSao++; if (x.kt > 0) o.thuThach++;
      o.sao += x.sao; o.cd.push(x);
    });
    o.sao += TD.thi.sao || 0; if ((TD.thi.sao || 0) >= 3) o.baSao++;
    o.thuThach += TD.thi.qua || 0;
    return o;
  }
  function chuoiNgay() {
    if (bst.kq && bst.kq.tong) return bst.kq.tong.chuoiHienTai || 0;
    var n = 0, d = new Date(), co = function (x) { return TD.ngay.indexOf(x.getFullYear() + '-' + haiSo(x.getMonth() + 1) + '-' + haiSo(x.getDate())) >= 0; };
    if (!co(d)) d.setDate(d.getDate() - 1);
    while (co(d)) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function baiTiep() { // bài nên học tiếp: dạng chưa có sao Cơ bản → chưa có sao Nâng cao
    var i, j, m;
    for (m = 0; m < 2; m++) for (i = 0; i < CD.length; i++) for (j = 0; j < 7; j++) if (!saoBai(i, j)[m]) return { cd: i, dg: j, cao: m === 1 };
    return null;
  }

  /* ---------- Hình vẽ ---------- */
  var IC = {
    nha: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    but: '<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14.5 6.5l3 3"/>',
    thi: '<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5h6M8.5 10h7M8.5 14h3.5"/><path d="M13 17.5l1.6 1.5 3-3.6"/>',
    in_: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
    sach: '<path d="M4 5.5c3-1 5.5-.5 8 1.5 2.5-2 5-2.5 8-1.5v13c-3-1-5.5-.5-8 1.5-2.5-2-5-2.5-8-1.5z"/><path d="M12 7v13"/>',
    cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5a3 3 0 0 0 3 4M16 5.5h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 20h7M10 17h4"/>',
    lua: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.3 1.8 2.6C10.5 8.5 11 5.5 12 3z"/>',
    lui: '<path d="M15 5l-7 7 7 7"/>', toi: '<path d="M9 5l7 7-7 7"/>', xuong: '<path d="M5 9l7 7 7-7"/>',
    loa: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    tat: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    co: '<path d="M6 21V4M6 5h11l-2 3.5 2 3.5H6"/>',
    bieu: '<path d="M5 20v-8M12 20V5M19 20v-5"/>',
    tim: '<path d="M12 20s-7-4.3-7-9.5A4 4 0 0 1 12 8a4 4 0 0 1 7 2.500C19 15.700 12 20 12 20z"/>',
    dung: '<path d="M5 12.5l4.5 4.500L19 7.500"/>', sai: '<path d="M6 6l12 12M18 6L6 18"/>',
    choi: '<path d="M8 5.500v13l11-6.500z" fill="currentColor"/>', dongho: '<circle cx="12" cy="13" r="7.500"/><path d="M12 9v4l2.500 2M9.500 3h5"/>'
  };
  function ic(n) { return '<svg class="tm-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + IC[n] + '</svg>'; }
  var SAO_D = 'M12 2.6l2.9 6 6.600.900-4.800 4.600 1.200 6.500L12 17.500 6.100 20.600l1.200-6.500L2.500 9.500l6.600-.900z';
  function sao(bat, lop) { return '<svg class="tm-sao' + (bat ? ' bat' : '') + (lop ? ' ' + lop : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + SAO_D + '"/></svg>'; }
  function baSao(n, lop) { return '<span class="tm-3sao' + (lop ? ' ' + lop : '') + '" role="img" aria-label="' + n + ' trên 3 sao">' + sao(n >= 1) + sao(n >= 2) + sao(n >= 3) + '</span>'; }
  var VUONG_MIEN = '<svg viewBox="0 0 64 48" aria-hidden="true"><ellipse cx="32" cy="27" rx="27" ry="18" fill="#3b82f6" stroke="#bfdbfe" stroke-width="2"/><path d="M15 34h34l3.5-17-10 7L32 9 21.500 24l-10-7z" fill="#fde047" stroke="#d97706" stroke-width="1.6" stroke-linejoin="round"/><rect x="15.500" y="35" width="33" height="4.500" rx="2.200" fill="#f59e0b"/><circle cx="32" cy="8" r="2.800" fill="#f43f5e"/><circle cx="11" cy="16" r="2.200" fill="#f43f5e"/><circle cx="53" cy="16" r="2.200" fill="#f43f5e"/></svg>';
  var TEN_LUA = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3c8 6 11 15 9 26H15C13 18 16 9 24 3z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.5"/><path d="M24 3c3.300 2.500 5.800 5.800 7.300 9.500H16.700C18.200 8.800 20.700 5.500 24 3z" fill="#ef4444"/><circle cx="24" cy="18" r="4.200" fill="#38bdf8" stroke="#0369a1" stroke-width="1.500"/><path d="M15 24l-6 8 7-1.500zM33 24l6 8-7-1.500z" fill="#ef4444"/><path d="M19 30h10l-2 5h-6z" fill="#64748b"/><path d="M21 35c0 4 3 5 3 9 0-4 3-5 3-9z" fill="#fb923c"/></svg>';
  var BIEU_CD = [
    '<svg viewBox="0 0 44 44" aria-hidden="true"><path d="M22 5a12 12 0 0 0-7 21.700V31h14v-4.300A12 12 0 0 0 22 5z" fill="#fde047" stroke="#ca8a04" stroke-width="1.600"/><rect x="16" y="32.500" width="12" height="3.600" rx="1.800" fill="#a78bfa"/><rect x="18" y="37.300" width="8" height="3.200" rx="1.600" fill="#7c3aed"/><path d="M18.500 20l3.500 4 3.500-4" fill="none" stroke="#ca8a04" stroke-width="1.800" stroke-linecap="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4.500" fill="#38bdf8"/><rect x="23" y="3" width="18" height="18" rx="4.500" fill="#4ade80"/><rect x="3" y="23" width="18" height="18" rx="4.500" fill="#fbbf24"/><rect x="23" y="23" width="18" height="18" rx="4.500" fill="#fb7185"/><path d="M12 8v8M8 12h8M28 12h8M8.500 28.500l7 7M15.500 28.500l-7 7M28 32h8" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><circle cx="32" cy="28.200" r="1.300" fill="#fff"/><circle cx="32" cy="35.800" r="1.300" fill="#fff"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="3" y="9" width="38" height="26" rx="7" fill="#14b8a6" stroke="#0f766e" stroke-width="1.600"/><text x="22" y="28.500" text-anchor="middle" fill="#fff" font-family="Baloo 2,Arial,sans-serif" font-weight="800" font-size="17">123</text></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="4" y="5" width="19" height="19" rx="3.500" fill="#60a5fa" stroke="#1d4ed8" stroke-width="1.500"/><circle cx="31" cy="15" r="9.500" fill="#f9a8d4" stroke="#be185d" stroke-width="1.500"/><path d="M22 20l15 20H7z" fill="#fbbf24" stroke="#b45309" stroke-width="1.500" stroke-linejoin="round"/></svg>',
    '<svg viewBox="0 0 44 44" aria-hidden="true"><rect x="5" y="5" width="34" height="34" rx="8" fill="#f472b6" stroke="#be185d" stroke-width="1.600"/><g fill="#fff"><circle cx="14" cy="14" r="3.200"/><circle cx="30" cy="14" r="3.200"/><circle cx="22" cy="22" r="3.200"/><circle cx="14" cy="30" r="3.200"/><circle cx="30" cy="30" r="3.200"/></g></svg>'
  ];

  /* ---------- Âm thanh & hiệu ứng (GameFX dùng chung) ---------- */
  function fx() { return window.GameFX || null; }
  function am(loai, i) {
    var g = fx(); if (!CAI.am || !g || !g.sound) return;
    try {
      if (loai === 'dung') g.sound.playSuccess();
      else if (loai === 'cham') g.sound.playTap();
      else if (loai === 'sao') g.sound.playStarDing(i || 0);
      else if (loai === 'cup') g.sound.playWinFanfare();
      else if (loai === 'sai') {
        g.sound.init(); var c = g.sound.ctx; if (!c) return;
        var t = c.currentTime, o = c.createOscillator(), ga = c.createGain();
        o.type = 'sine'; o.frequency.setValueAtTime(300, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.22);
        ga.gain.setValueAtTime(0.14, t); ga.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        o.connect(ga); ga.connect(c.destination); o.start(t); o.stop(t + 0.27);
      }
    } catch (e) { /* trình duyệt chặn âm thanh */ }
  }
  function khen(el) {
    var g = fx(); if (!g || GIAM || !el) return;
    try { var r = el.getBoundingClientRect(); g.sparkle(r.left + r.width / 2, r.top + r.height / 2, 12); g.praise(r.left + r.width / 2, r.top - 6); } catch (e) { /* bỏ qua */ }
  }

  /* ---------- Bộ sưu tập (sticker · danh hiệu · huy hiệu) ---------- */
  var bst = { khoi: false, kq: null };
  function duLieuBST() {
    var t = tinh();
    return { tk: TK, sao: t.sao, soBai: t.soBai, tongBai: SO_BAI, soBaSao: t.baSao, soThuThach: t.thuThach, thongKe: { ngayHoc: TD.ngay } };
  }
  function capNhatBST(imLang) {
    if (!BST) return;
    var dl = duLieuBST();
    try {
      if (!bst.khoi) { bst.khoi = true; BST.khoiTao({ mon: MON, nutId: '', nutPhuId: '', tk: TK, duLieu: dl }); bst.kq = BST.capNhat(dl, { imLang: true }); }
      else bst.kq = BST.capNhat(dl, { imLang: !!imLang });
    } catch (e) { /* mô-đun Bộ sưu tập lỗi thì trang vẫn chạy */ }
  }
  function ghiLuot(toiDa) {
    var h = homNay();
    if (TD.ngay.indexOf(h) < 0) { TD.ngay.push(h); TD.ngay = TD.ngay.slice(-400); }
    luu();
    if (BST) try { BST.ghiNhanLuotHoc({ diemToiDa: !!toiDa, demNgay: true }); } catch (e) { /* bỏ qua */ }
  }

  /* ================= TRANG CHÍNH ================= */
  var S = { view: 'home', tab: 'ct', mo: {}, thiMa: maMoi(), in_: { ma: maMoi(), dapAn: true, loiGiai: false }, xem: null, nam: null, tuy: { so: [2, 2, 2, 2, 2], muc: 'tron' } };
  var VIEW = { 'tong-quan': 'home', 'thi-thu': 'thi', 'tao-de': 'in', 'de-chuan': 'chuan', 'de-mau': 'chuan', 'de-theo-nam': 'nam', 'luyen-tuy-chon': 'tuy', 'tien-do': 'td', 'xem-lai': 'xem' };
  var HASH = { home: 'tong-quan', thi: 'thi-thu', 'in': 'tao-de', chuan: 'de-mau', nam: 'de-theo-nam', tuy: 'luyen-tuy-chon', td: 'tien-do', xem: 'xem-lai' };
  (function () { var t = baiTiep(); S.mo[t ? t.cd : 0] = true; })();

  function vSide() {
    var kq = bst.kq, dh = kq && kq.danhHieu, t = tinh();
    var muc = [['home', 'nha', 'Trang chủ'], ['ct', 'but', 'Luyện tập'], ['tuy', 'co', 'Luyện tuỳ chọn'], ['thi', 'thi', 'Thi thử'], ['in', 'in_', 'Tạo đề & in'], ['chuan', 'sach', 'Đề mẫu & PDF'], ['nam', 'dongho', 'Đề theo năm'], ['td', 'bieu', 'Tiến độ']];
    var h = '<aside class="tm-side no-print" aria-label="Điều hướng Toán TIMO lớp 1"><a class="tm-side-ve" href="/">' + ic('lui') + 'Góc Học Tập</a>' +
      '<div class="tm-brand">' + VUONG_MIEN + '<b>Toán TIMO</b><span>LỚP 1</span></div><nav>';
    muc.forEach(function (m) {
      var bat = m[0] === S.view || (m[0] === 'ct' && false);
      h += '<button type="button" class="tm-side-nut' + (bat ? ' bat' : '') + '" data-a="view" data-v="' + m[0] + '"' + (bat ? ' aria-current="page"' : '') + '>' + ic(m[1]) + '<span>' + m[2] + '</span></button>';
    });
    h += '<button type="button" class="tm-side-nut" data-a="bst">' + ic('cup') + '<span>Thành tích</span>' + (kq ? '<em>' + kq.soStickerMo + '/' + kq.tongSticker + '</em>' : '') + '</button></nav>';
    h += '<button type="button" class="tm-hang" data-a="bst" title="Xem Bộ sưu tập & Huy hiệu">';
    if (dh) {
      h += '<span class="tm-hang-vong" style="--pt:' + dh.pct + '"><span class="tm-hang-bieu">' + dh.hienTai.svg + '</span></span>' +
        '<small>DANH HIỆU ' + dh.hienTai.lv + '/5 · ' + dh.pct + '%</small><b>' + esc(dh.hienTai.ten) + '</b>' +
        '<i>' + (dh.tiepTheo ? 'Còn ' + dh.conLai + ' ' + dh.donVi + ' lên cấp ' + dh.tiepTheo.lv : 'Đã đạt cấp cao nhất') + '</i>' +
        '<span class="tm-thanh"><span style="width:' + dh.pct + '%"></span></span>';
    } else {
      h += '<span class="tm-hang-vong" style="--pt:' + Math.round(t.sao * 100 / SAO_MAX) + '"><span class="tm-hang-bieu">' + sao(true) + '</span></span><small>TỔNG NGÔI SAO</small><b>' + t.sao + '/' + SAO_MAX + '</b>';
    }
    return h + '</button></aside>';
  }
  function vDau() {
    var kq = bst.kq, ten = TK && TK.tenHs ? 'Bé ' + TK.tenHs : (TK ? 'Học sinh' : 'Khách');
    return '<header class="tm-dau no-print"><div class="tm-dau-ten"><span class="tm-dau-bieu">' + TEN_LUA + '</span><div><h1>Toán TIMO lớp 1</h1><p>Luyện 5 chủ đề · 35 dạng bài · thi thử 25 câu</p></div></div>' +
      '<div class="tm-dau-chip"><button type="button" class="tm-chip lua" data-a="view" data-v="td" title="Chuỗi ngày học liên tiếp">' + ic('lua') + '<b>' + chuoiNgay() + ' ngày</b></button>' +
      '<button type="button" class="tm-chip cup" data-a="bst" title="Mở Bộ sưu tập & Huy hiệu">' + ic('cup') + '<b>' + (kq ? kq.soStickerMo + '/' + kq.tongSticker : tinh().sao + ' sao') + '</b></button>' +
      '<label class="tm-chip gat" title="Hiện thêm đề bài tiếng Anh"><input type="checkbox" id="tmSongNgu"' + (CAI.songNgu ? ' checked' : '') + '><span>Song ngữ</span></label>' +
      '<button type="button" class="tm-chip tron" data-a="am" aria-pressed="' + (CAI.am ? 'true' : 'false') + '" aria-label="' + (CAI.am ? 'Tắt âm thanh' : 'Bật âm thanh') + '">' + ic(CAI.am ? 'loa' : 'tat') + '</button>' +
      htmlNutTK() +
      '</div></header>';
  }
  function vBang() {
    var t = tinh(), tiep = baiTiep(), pt = Math.round(t.soBai * 100 / SO_BAI), cn = chuoiNgay();
    var tenTiep = tiep ? 'Dạng ' + (tiep.dg + 1) + '. ' + DANG[tiep.cd][tiep.dg].ten + (tiep.cao ? ' · Nâng cao' : '') : 'Thi thử toàn đề 25 câu';
    return '<section class="tm-bang" aria-label="Tổng quan học tập"><div class="tm-o td"><div class="tm-o-dau">' + ic('bieu') + '<b>Tiến độ luyện tập</b><span class="tm-pt">' + pt + '%</span></div>' +
      '<span class="tm-thanh"><span style="width:' + pt + '%"></span></span><div class="tm-o-chan"><span>Đã học: ' + t.soBai + '/' + SO_BAI + ' dạng</span><span>' + sao(true) + ' Trọn 3 sao: <b>' + t.baSao + '/' + (SO_BAI * 2 + 6) + '</b></span></div></div>' +
      '<div class="tm-o sao">' + sao(true, 'to') + '<div><b>' + t.sao + '<small>/' + SAO_MAX + '</small></b><span>Tổng ngôi sao</span></div></div>' +
      '<div class="tm-o ngay">' + ic('lua') + '<div><b>' + cn + ' ngày</b><span>' + (cn ? 'Học liên tiếp' : 'Bắt đầu hôm nay!') + '</span></div></div>' +
      '<button type="button" class="tm-cta" data-a="' + (tiep ? 'choi' : 'view') + '"' + (tiep ? ' data-cd="' + tiep.cd + '" data-dg="' + tiep.dg + '" data-cao="' + (tiep.cao ? 1 : 0) + '"' : ' data-v="thi"') + '>' +
      '<span class="tm-cta-nut">' + ic('choi') + '</span><span><b>' + (t.soBai ? 'Tiếp tục luyện' : 'Bắt đầu luyện') + '</b><small>' + esc(tenTiep) + '</small></span>' + ic('toi') + '</button></section>';
  }
  function hangBai(cd, dg, tiep) {
    var s = saoBai(cd, dg), d = DANG[cd][dg], k = kBai(cd, dg), xong = s[0] > 0, laTiep = tiep && tiep.cd === cd && tiep.dg === dg;
    return '<div class="tm-hang-bai' + (laTiep ? ' tiep' : '') + (xong ? ' xong' : '') + '"><span class="tm-tt">' + (laTiep ? ic('choi') : xong ? ic('dung') : dg + 1) + '</span>' +
      '<div class="tm-hb-nd"><div class="tm-hb-ten">Dạng ' + (dg + 1) + '. ' + esc(d.ten) + (laTiep ? '<span class="tm-the">Tiếp theo</span>' : '') + '</div>' +
      '<div class="tm-hb-sao"><span>Cơ bản ' + baSao(s[0]) + '</span><span>Nâng cao ' + baSao(s[1]) + '</span></div></div>' +
      '<div class="tm-hb-nut"><button type="button" class="tm-yt' + (TD.yt[k] ? ' bat' : '') + '" data-a="yt" data-k="' + k + '" aria-pressed="' + (TD.yt[k] ? 'true' : 'false') + '" aria-label="Yêu thích dạng ' + (dg + 1) + '">' + ic('tim') + '</button>' +
      '<button type="button" class="tm-nut xanh" data-a="choi" data-cd="' + cd + '" data-dg="' + dg + '" data-cao="0">' + (xong ? 'Luyện lại' : 'Luyện ngay') + '</button>' +
      '<button type="button" class="tm-nut vien" data-a="choi" data-cd="' + cd + '" data-dg="' + dg + '" data-cao="1">Nâng cao</button></div></div>';
  }
  function vChuongTrinh() {
    var t = tinh(), tiep = baiTiep(), tab = S.tab, h = '';
    var loc = function (cd, dg) { var s = saoBai(cd, dg); return tab === 'dh' ? s[0] + s[1] > 0 : tab === 'yt' ? !!TD.yt[kBai(cd, dg)] : true; };
    if (tab !== 'ct') {
      var ds = '', dem = 0;
      CD.forEach(function (c, i) { for (var j = 0; j < 7; j++) if (loc(i, j)) { dem++; ds += '<div class="tm-loc-cd" style="--cd:' + c.mau + '">' + hangBai(i, j, null) + '</div>'; } });
      return '<section class="tm-khung" id="tmCT"><div class="tm-khung-dau"><h2>' + (tab === 'dh' ? 'Bài đã học' : 'Bài yêu thích') + ' <small>(' + dem + ')</small></h2><button type="button" class="tm-nut vien" data-a="tab" data-t="ct">' + ic('lui') + 'Chương trình luyện</button></div>' +
        (dem ? '<div class="tm-ds-loc">' + ds + '</div>' : '<p class="tm-trong">' + (tab === 'dh' ? 'Em chưa học bài nào. Bấm “Bắt đầu luyện” ở trên để làm bài đầu tiên.' : 'Chưa có bài yêu thích. Bấm hình trái tim cạnh tên bài để lưu lại những dạng em muốn luyện thêm.') + '</p>') + '</section>';
    }
    h = '<section class="tm-khung" id="tmCT"><div class="tm-khung-dau"><h2>Chương trình luyện</h2><span class="tm-phu">Mỗi bài 10 câu · đúng 9 câu trở lên được 3 sao</span></div>';
    CD.forEach(function (c, i) {
      var x = t.cd[i], mo = !!S.mo[i], pt = Math.round(x.sao * 100 / SAO_CD);
      h += '<div class="tm-cd' + (mo ? ' mo' : '') + '" style="--cd:' + c.mau + ';--cd2:' + c.mau2 + '"><div class="tm-cd-dau" role="button" tabindex="0" data-a="mo" data-cd="' + i + '" aria-expanded="' + mo + '">' +
        '<span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><span class="tm-cd-so">' + (i + 1) + '</span><span class="tm-cd-tt"><b>' + c.vi + ' <i lang="en">' + c.en + '</i></b>' +
        '<span class="tm-cd-tien"><span class="tm-thanh"><span style="width:' + pt + '%"></span></span><em>Đã học: ' + x.hoc + '/7 dạng · ' + x.sao + '/' + SAO_CD + '★</em></span></span>' +
        '<span class="tm-cd-mui">' + ic('xuong') + '</span></div>';
      if (mo) {
        h += '<div class="tm-cd-than">';
        for (var j = 0; j < 7; j++) h += hangBai(i, j, tiep);
        h += '<div class="tm-hang-bai kt"><span class="tm-tt">' + ic('thi') + '</span><div class="tm-hb-nd"><div class="tm-hb-ten">Kiểm tra chủ đề ' + (i + 1) + '</div>' +
          '<div class="tm-hb-sao"><span>10 câu · ' + T.PHUT_KT + ' phút</span><span>Điểm cao ' + baSao(x.kt) + (TD.ktDiem[c.ma] != null ? ' <b>' + TD.ktDiem[c.ma] + '/10</b>' : '') + '</span></div></div>' +
          '<div class="tm-hb-nut"><button type="button" class="tm-nut vang" data-a="kt" data-cd="' + i + '">Vào kiểm tra</button></div></div></div>';
      }
      h += '</div>';
    });
    h += '<div class="tm-thi-dai"><span class="tm-thi-bieu">' + ic('cup') + '</span><div><b>THI THỬ TOÀN ĐỀ</b><span>25 câu (15 cơ bản, 10 nâng cao) · ' + T.PHUT + ' phút · ' + baSao(TD.thi.sao || 0) +
      (TD.thi.so ? ' · Điểm cao nhất <b>' + TD.thi.diem + '/100</b>' : '') + '</span></div><button type="button" class="tm-nut vang" data-a="view" data-v="thi">Vào phòng thi</button></div>';
    return h + '</section>';
  }
  function vHome() {
    var kq = bst.kq, t = tinh();
    var o = [['ct', 'sach', 'Chương trình', ''], ['dh', 'dung', 'Bài đã học', t.soBai || ''], ['yt', 'tim', 'Yêu thích', Object.keys(TD.yt).filter(function (k) { return TD.yt[k]; }).length || '']];
    var h = vDau() + vBang() + '<div class="tm-o-tab no-print" role="tablist" aria-label="Lọc bài luyện">';
    o.forEach(function (x) { h += '<button type="button" role="tab" aria-selected="' + (S.tab === x[0]) + '" class="tm-o-t ' + x[0] + (S.tab === x[0] ? ' bat' : '') + '" data-a="tab" data-t="' + x[0] + '">' + ic(x[1]) + '<span>' + x[2] + '</span>' + (x[3] !== '' ? '<em>' + x[3] + '</em>' : '') + '</button>'; });
    h += '<button type="button" class="tm-o-t td" data-a="view" data-v="td">' + ic('bieu') + '<span>Tiến độ</span></button>' +
      '<button type="button" class="tm-o-t tt" data-a="bst">' + ic('cup') + '<span>Thành tích</span>' + (kq ? '<em>' + kq.soStickerMo + '/' + kq.tongSticker + '</em>' : '') + '</button></div>';
    return h + vChuongTrinh();
  }

  /* ----- Thi thử: màn chuẩn bị ----- */
  function vThi() {
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Thi thử toàn đề</h2><span class="tm-phu">Cấu trúc vòng loại quốc gia TIMO lớp 1</span></div>' +
      '<div class="tm-thi-o"><ul class="tm-luat"><li><b>25 câu</b> trắc nghiệm A–D, 5 chủ đề, mỗi chủ đề 5 câu (3 cơ bản, 2 nâng cao).</li><li>Thời gian <b>' + T.PHUT + ' phút</b>. Hết giờ hệ thống tự nộp bài.</li>' +
      '<li>Mỗi câu đúng <b>' + T.DIEM_CAU + ' điểm</b>, tổng 100 điểm (thang điểm của Góc Học Tập). Từ 90 điểm được 3 sao, từ 70 điểm 2 sao, từ 50 điểm 1 sao.</li><li>Làm từng câu, đánh dấu câu cần xem lại, nộp bài xong xem được lời giải.</li></ul>' +
      '<div class="tm-ma"><label for="tmMa">Mã đề</label><input id="tmMa" type="text" inputmode="numeric" maxlength="6" value="' + S.thiMa + '"><button type="button" class="tm-nut vien" data-a="ma-moi">Đổi mã khác</button></div>' +
      '<p class="tm-phu">Cùng một mã đề luôn ra cùng một đề, tiện cho cả lớp làm chung hoặc làm lại.</p>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="thi-bat-dau">' + ic('choi') + 'Bắt đầu làm bài</button><button type="button" class="tm-nut vien" data-a="in-ma">' + ic('in_') + 'In đề này ra giấy</button></div></div></section>';
    h += '<section class="tm-khung"><div class="tm-khung-dau"><h2>Lịch sử thi thử</h2></div>';
    if (!TD.ls.length) h += '<p class="tm-trong">Chưa có bài thi nào. Sau mỗi lần nộp bài, điểm và thời gian làm sẽ hiện ở đây.</p>';
    else {
      h += '<div class="tm-bang-khung"><table class="tm-bang-ls"><thead><tr><th>Ngày</th><th>Mã đề</th><th>Điểm</th><th>Sao</th><th>Đúng</th><th>Thời gian</th>' + CD.map(function (c) { return '<th title="' + c.vi + '">' + c.ma.toUpperCase() + '</th>'; }).join('') + '<th></th></tr></thead><tbody>';
      TD.ls.slice(0, 12).forEach(function (r) {
        h += '<tr><td>' + ngayGio(r.t) + '</td><td>' + r.ma + '</td><td><b>' + r.diem + '</b></td><td>' + baSao(r.sao || 0) + '</td><td>' + r.dung + '/25</td><td>' + mmss(r.tg) + '</td>' + r.cd.map(function (v) { return '<td>' + v + '/5</td>'; }).join('') +
          '<td><button type="button" class="tm-lk" data-a="lam-lai" data-ma="' + r.ma + '">Làm lại</button></td></tr>';
      });
      h += '</tbody></table></div><p class="tm-phu">LT: Tư duy lô-gic · SH: Số học · LS: Lý thuyết số · HH: Hình học · TH: Tổ hợp.</p>';
    }
    return h + '</section>';
  }

  /* ----- Tiến độ ----- */
  function vTd() {
    var t = tinh(), h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Tiến độ học</h2><span class="tm-phu">' + t.sao + '/' + SAO_MAX + ' sao · ' + chuoiNgay() + ' ngày học liên tiếp · ' + TD.ngay.length + ' ngày đã học</span></div><div class="tm-td-luoi">';
    CD.forEach(function (c, i) {
      var x = t.cd[i], d = TD.dung[c.ma] || [0, 0], pt = d[1] ? Math.round(d[0] * 100 / d[1]) : 0;
      h += '<div class="tm-td-o" style="--cd:' + c.mau + '"><div class="tm-td-dau"><span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><b>' + c.vi + '</b></div>' +
        '<dl><div><dt>Ngôi sao</dt><dd>' + x.sao + '/' + SAO_CD + '</dd></div><div><dt>Dạng đã học</dt><dd>' + x.hoc + '/7</dd></div><div><dt>Kiểm tra</dt><dd>' + (TD.ktDiem[c.ma] != null ? TD.ktDiem[c.ma] + '/10' : 'Chưa làm') + '</dd></div></dl>' +
        '<div class="tm-td-ti"><span>Tỉ lệ làm đúng</span><b>' + (d[1] ? pt + '% (' + d[0] + '/' + d[1] + ' câu)' : 'Chưa có số liệu') + '</b></div><span class="tm-thanh"><span style="width:' + pt + '%"></span></span>' +
        '<button type="button" class="tm-nut vien" data-a="luyen-cd" data-cd="' + i + '">Luyện chủ đề này</button></div>';
    });
    h += '</div><p class="tm-phu tm-ghi">' + (TK && DBTD && DBTD.bat ? 'Tiến độ TIMO lưu trên máy này và trên máy chủ theo tài khoản học sinh, đăng nhập ở máy khác vẫn thấy đủ sao và lịch sử thi. ' + esc(DBTD.trangThai()) + '.' : TK ? 'Tiến độ TIMO lưu trên máy này theo tài khoản học sinh đang đăng nhập.' : 'Khách vẫn luyện và thi thử thoải mái, tiến độ chỉ lưu trên máy này. <button type="button" class="tm-lk" data-a="dang-nhap">Đăng nhập</button> để tiến độ lưu lên máy chủ theo tên bé, đổi máy vẫn còn.') + '</p></section>';
    return h;
  }

  /* ----- Tạo đề & in ----- */
  /* Lề giấy của tệp đề tải về, khung in riêng (27/12/2026): cùng nội dung với @page trong timo.css, ikmc.css, để bản in không có dòng ngày giờ, tên trang của trình duyệt */
  var CHAN_IN = '@page{size:A4;margin:14mm;@top-left{content:""}@top-center{content:""}@top-right{content:""}@bottom-left{content:"gochoctap.vn · Luyện thi TIMO";font:600 8pt "Be Vietnam Pro",Arial,sans-serif;color:#64748b;vertical-align:top;padding-top:1.4mm;border-top:.2mm solid #cbd5e1}' +
    '@bottom-right{content:"Trang " counter(page) "/" counter(pages);font:600 8pt "Be Vietnam Pro",Arial,sans-serif;color:#64748b;vertical-align:top;padding-top:1.4mm;border-top:.2mm solid #cbd5e1}}';
  var GIAY_CSS = '.tm-giay{background:#fff;color:#000;font-family:"Be Vietnam Pro",Arial,sans-serif;font-size:12pt;line-height:1.4;max-width:190mm;margin:0 auto;padding:10mm;box-sizing:border-box}' +
    '.tm-giay *{box-sizing:border-box}.tm-giay h1{font:800 15pt/1.3 "Be Vietnam Pro",Arial,sans-serif;text-align:center;margin:0 0 2pt;color:#000}.tm-giay h2{font:800 13pt/1.3 "Be Vietnam Pro",Arial,sans-serif;text-align:center;margin:0 0 6pt;color:#000}' +
    '.tm-g-phu{text-align:center;font-size:10.5pt;margin:0 0 8pt}.tm-g-tt{display:flex;justify-content:space-between;gap:6pt 14pt;flex-wrap:wrap;font-size:10.5pt;border-bottom:1.5pt solid #000;padding-bottom:6pt;margin-bottom:8pt}' +
    '.tm-g-cd{font-size:11.5pt;font-weight:800;margin:10pt 0 5pt;padding:3pt 6pt;background:#eee;border-left:4pt solid #000;break-after:avoid}' +
    '.tm-g-cau{break-inside:avoid;page-break-inside:avoid;margin:0 0 9pt}.tm-g-cau p{margin:0}.tm-g-en{font-style:italic;color:#333;font-size:10.5pt}' +
    '.tm-g-cau svg{display:block;margin:4pt 0;max-width:80mm;height:auto}.tm-g-opts{display:grid;grid-template-columns:repeat(4,1fr);gap:2pt 8pt;margin-top:3pt}.tm-g-opts.dai{grid-template-columns:repeat(2,1fr)}' +
    '.tm-g-key{break-before:page;page-break-before:always;margin-top:14pt}.tm-g-key table{border-collapse:collapse;width:100%;font-size:11pt;margin:6pt 0 10pt}.tm-g-key td,.tm-g-key th{border:1pt solid #000;padding:3pt;text-align:center}' +
    '.tm-g-key.dau{break-before:auto;page-break-before:auto;margin-top:0}.tm-g-key ol{padding-left:20pt;font-size:10.5pt;margin:0}.tm-g-key li{margin-bottom:4pt;break-inside:avoid}.tm-g-chan{margin-top:10pt;font-size:9pt;color:#444;text-align:center}' +
    '.tm-g-pt{display:grid;grid-template-columns:repeat(5,1fr);gap:8pt;margin:10pt 0}.tm-g-pt table{border-collapse:collapse;width:100%;font-size:11pt}.tm-g-pt td,.tm-g-pt th{border:1pt solid #000;padding:3pt 2pt;text-align:center}.tm-g-pt th{background:#eee}.tm-g-o{display:inline-block;width:14pt;height:14pt;border:1pt solid #000;border-radius:50%;font-size:8pt;line-height:12pt}' +
    '.tm-g-bang{border-collapse:collapse;width:100%;margin-top:10pt;font-size:11pt}.tm-g-bang td{border:1pt solid #000;padding:6pt}';
  (function () { var st = document.createElement('style'); st.textContent = GIAY_CSS; document.head.appendChild(st); })();
  function giayHTML(ma, o) {
    var de = T.taoDe(ma), sn = o.songNgu != null ? o.songNgu : CAI.songNgu, h = '<div class="tm-giay"><h1>' + (o.de === false ? 'ĐÁP ÁN VÀ LỜI GIẢI – ' : 'ĐỀ LUYỆN TẬP ') + 'TOÁN TƯ DUY LỚP 1 – CẤU TRÚC TIMO</h1><p class="tm-g-phu">' + (o.ten ? esc(o.ten) + ' · ' : 'Vòng loại quốc gia · ') + 'Mã đề ' + ma + ' · gochoctap.vn/timo</p>' +
      (o.de === false ? '' : '<div class="tm-g-tt"><span>Họ và tên: ..........................................................</span><span>Lớp: ...............</span><span>Thời gian: ' + T.PHUT + ' phút</span><span>Số câu: 25</span></div>');
    if (o.de !== false) de.forEach(function (q, i) {
      if (i % 5 === 0) h += '<div class="tm-g-cd">' + CD[q.cd].vi + (sn ? ' / ' + CD[q.cd].en : '') + '</div>';
      h += '<div class="tm-g-cau"><p><b>Câu ' + (i + 1) + '.</b> ' + esc(q.vi) + '</p>' + (sn ? '<p class="tm-g-en">' + esc(q.en) + '</p>' : '') + (q.hinh || '') +
        '<div class="tm-g-opts' + (optDai(q) ? ' dai' : '') + '">' + q.opts.map(function (t, k) { return '<span><b>' + 'ABCD'[k] + '.</b> ' + esc(t) + '</span>'; }).join('') + '</div></div>';
    });
    if (o.phieu && o.de !== false && !(o.dapAn || o.loiGiai)) h += phieuHTML(true);
    if (o.dapAn || o.loiGiai) {
      h += (o.phieu && o.de !== false ? phieuHTML(true) : '') + '<div class="tm-g-key' + (o.de === false ? ' dau' : '') + '"><h2>ĐÁP ÁN – MÃ ĐỀ ' + ma + '</h2>';
      if (o.dapAn) {
        h += '<table>';
        for (var r = 0; r < 5; r++) {
          h += '<tr><th>Câu</th>' + de.slice(r * 5, r * 5 + 5).map(function (q, k) { return '<td>' + (r * 5 + k + 1) + '</td>'; }).join('') + '</tr><tr><th>Đáp án</th>' +
            de.slice(r * 5, r * 5 + 5).map(function (q) { return '<td><b>' + 'ABCD'[q.dung] + '</b></td>'; }).join('') + '</tr>';
        }
        h += '</table>';
      }
      if (o.loiGiai) h += '<ol>' + de.map(function (q) { return '<li><b>' + 'ABCD'[q.dung] + '.</b> ' + (o.de === false ? '<i>' + esc(q.vi) + '</i> ' : '') + esc(q.gt) + '</li>'; }).join('') + '</ol>';
      h += '</div>';
    }
    return h + '<p class="tm-g-chan">Đề do Góc Học Tập (gochoctap.vn) tự soạn bằng máy theo cấu trúc 5 chủ đề, không phải đề chính thức của ban tổ chức TIMO.</p></div>';
  }
  /* Phiếu trả lời 25 câu kèm bảng chấm điểm (in kèm đề hoặc in riêng) */
  function phieuHTML(trangMoi) {
    var h = '<div' + (trangMoi ? ' style="break-before:page;page-break-before:always"' : '') + '><h2>PHIẾU TRẢ LỜI – 25 CÂU</h2><div class="tm-g-tt"><span>Họ và tên: ..........................................................</span><span>Lớp: ...............</span><span>Mã đề: ...............</span></div>' +
      '<p class="tm-g-luat">Tô kín một ô cho mỗi câu. Mỗi câu đúng được ' + T.DIEM_CAU + ' điểm; câu sai hoặc bỏ trống không bị trừ điểm. Tổng điểm tối đa ' + T.SO_CAU * T.DIEM_CAU + '.</p><div class="tm-g-pt">', p, i;
    for (p = 0; p < 5; p++) {
      h += '<table><tr><th>Câu</th><th>Đáp án</th></tr>';
      for (i = p * 5; i < p * 5 + 5; i++) h += '<tr><td><b>' + (i + 1) + '</b></td><td>' + 'ABCD'.split('').map(function (c) { return '<span class="tm-g-o">' + c + '</span>'; }).join(' ') + '</td></tr>';
      h += '</table>';
    }
    return h + '</div><table class="tm-g-bang"><tr><td>Số câu đúng: ........ / 25</td><td>Điểm: ........ × ' + T.DIEM_CAU + ' = ........ / ' + T.SO_CAU * T.DIEM_CAU + '</td><td>Người chấm: ....................</td></tr></table></div>';
  }
  T.giayHTML = giayHTML; T.phieuHTML = phieuHTML; T.GIAY_CSS = GIAY_CSS; // cho công cụ dựng bộ PDF đề mẫu
  function vIn() {
    var I = S.in_;
    return '<section class="tm-khung no-print"><div class="tm-khung-dau"><h2>Tạo đề & in</h2><span class="tm-phu">Sinh đề mới không giới hạn theo đúng cấu trúc 25 câu, 5 chủ đề</span></div>' +
      '<div class="tm-ma"><label for="tmInMa">Mã đề</label><input id="tmInMa" type="text" inputmode="numeric" maxlength="6" value="' + I.ma + '"><button type="button" class="tm-nut vien" data-a="in-moi">Tạo đề mới</button></div>' +
      '<div class="tm-tuy"><label><input type="checkbox" id="tmInPh"' + (I.phieu ? ' checked' : '') + '> Kèm phiếu trả lời và bảng chấm điểm (trang riêng)</label><label><input type="checkbox" id="tmInDa"' + (I.dapAn ? ' checked' : '') + '> Kèm bảng đáp án (trang riêng)</label><label><input type="checkbox" id="tmInLg"' + (I.loiGiai ? ' checked' : '') + '> Kèm lời giải chi tiết</label></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam" data-a="in">' + ic('in_') + 'In / Lưu PDF</button><button type="button" class="tm-nut vien" data-a="tai">Tải tệp đề (.html)</button><button type="button" class="tm-nut vien" data-a="lam-lai" data-ma="' + I.ma + '">Làm đề này trực tuyến</button></div>' +
      '<p class="tm-phu">Muốn có tệp PDF: bấm “In / Lưu PDF”, ở mục Máy in chọn “Lưu dưới dạng PDF”. Bật hoặc tắt “Song ngữ” ở trang chủ để in kèm tiếng Anh. Cần tệp PDF có sẵn? <button type="button" class="tm-lk" data-a="view" data-v="chuan">Tải 10 đề mẫu kèm đáp án</button> hoặc <a href="/timo-phieu-tra-loi-25.pdf" download>phiếu trả lời 25 câu (PDF)</a>.</p></section>' +
      '<div class="tm-giay-khung">' + giayHTML(I.ma, I) + '</div>';
  }
  function taiTep() {
    var I = S.in_, html = '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Đề luyện TIMO lớp 1 – mã ' + I.ma +
      '</title><style>body{margin:0;background:#fff}' + CHAN_IN + '@media print{.tm-giay{padding:0!important;max-width:none!important}}' + GIAY_CSS + '</style></head><body>' + giayHTML(I.ma, I) + '</body></html>';
    var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), a = document.createElement('a');
    a.href = u; a.download = 'de-timo-lop-1-ma-' + I.ma + '.html'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 3000);
  }
  function haiChu(n) { return (n < 10 ? '0' : '') + n; }
  function vChuan() {
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>10 đề mẫu kèm PDF</h2><span class="tm-phu">25 câu · 5 chủ đề · song ngữ Anh – Việt</span></div>' +
      '<p class="tm-phu">Mười đề cố định do Góc Học Tập soạn theo cấu trúc vòng loại quốc gia TIMO lớp 1. Mỗi đề có tệp PDF phiếu đề (kèm phiếu trả lời) và tệp PDF đáp án, lời giải; làm trực tuyến thì được chấm điểm ngay.</p>' +
      '<div class="tm-hanh tm-tron-bo"><a class="tm-nut cam" href="/timo-10-de-mau.pdf" download>' + ic('in_') + 'Tải trọn bộ 10 đề (PDF)</a><a class="tm-nut vien" href="/timo-10-dap-an.pdf" download>Tải trọn bộ đáp án & lời giải (PDF)</a><a class="tm-nut vien" href="/timo-phieu-tra-loi-25.pdf" download>Phiếu trả lời 25 câu (PDF)</a></div><ol class="tm-chuan tm-mau">';
    T.DE_MAU.forEach(function (ma, i) {
      var r = null; TD.ls.forEach(function (x) { if (x.ma === ma && (!r || x.diem > r.diem)) r = x; });
      h += '<li><div><b>Đề mẫu số ' + (i + 1) + '</b><small>Mã đề ' + ma + ' · ' + T.PHUT + ' phút' + (r ? ' · Điểm cao nhất của em: <b class="tm-diem-cao">' + r.diem + '/' + T.SO_CAU * T.DIEM_CAU + '</b>' : '') + '</small></div><div class="tm-mau-nut">' +
        '<a class="tm-nut vien" href="/timo-de-mau-' + haiChu(i + 1) + '.pdf" download>Phiếu đề PDF</a><a class="tm-nut vien" href="/timo-dap-an-' + haiChu(i + 1) + '.pdf" download>Đáp án PDF</a>' +
        '<button type="button" class="tm-nut xanh" data-a="lam-lai" data-ma="' + ma + '">' + (r ? 'Làm lại' : 'Làm trực tuyến') + '</button></div></li>';
    });
    h += '</ol><p class="tm-phu">Muốn thêm đề? <button type="button" class="tm-lk" data-a="view" data-v="in">Tạo đề mới cùng cấu trúc</button> với mã đề bất kì rồi in hoặc lưu PDF.</p></section>' +
      '<section class="tm-khung"><div class="tm-khung-dau"><h2>Đề chuẩn tham khảo</h2></div><p class="tm-phu">Năm đề vòng loại quốc gia TIMO lớp 1 kèm lời giải do CodeMath tổng hợp. Góc Học Tập không lưu bản sao các tệp này; nút bên dưới mở trang nguồn để tải trực tiếp từ nơi phát hành.</p><ol class="tm-chuan">';
    for (var i = 1; i <= 5; i++) {
      h += '<li><div><b>Đề thi TIMO Vòng loại quốc gia số ' + i + '</b><small>25 câu · 5 chủ đề · song ngữ Anh – Việt · tệp PDF</small></div>' +
        '<a class="tm-nut vien" href="' + NGUON_CHUAN + '#muc-' + i + '-de-thi-timo-vong-loai-quoc-gia-so-' + i + '" target="_blank" rel="noopener nofollow">Mở trang tải đề số ' + i + ' ↗</a></li>';
    }
    return h + '</ol><p class="tm-phu">Nguồn: codemath.vn. Làm đề giấy xong, em có thể ghi đáp án và chấm điểm ở mục <button type="button" class="tm-lk" data-a="view" data-v="nam">Đề theo năm</button>.</p></section>';
  }

  /* ----- Luyện tuỳ chọn: chọn số câu cho từng chủ đề, hệ thống lấy ngẫu nhiên dạng bài và câu hỏi ----- */
  function vTuy() {
    var U = S.tuy, tongCau = U.so.reduce(function (a, b) { return a + b; }, 0);
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Luyện tuỳ chọn</h2><span class="tm-phu">Chọn số câu cho từng chủ đề · câu hỏi lấy ngẫu nhiên</span></div>' +
      '<p class="tm-phu">Mỗi lần bấm “Bắt đầu luyện” là một bộ câu mới: hệ thống chọn ngẫu nhiên dạng bài trong chủ đề, sinh câu hỏi cùng đáp án rồi trộn thứ tự. Làm xong mỗi câu là biết đúng sai và xem được lời giải. Bài luyện này không tính sao.</p><div class="tm-tc">';
    CD.forEach(function (c, i) {
      h += '<div class="tm-tc-hang" style="--cd:' + c.mau + '"><span class="tm-cd-bieu">' + BIEU_CD[i] + '</span><div><b>' + c.vi + '</b><small>' + DANG[i].length + ' dạng: ' + esc(c.mo) + '</small></div>' +
        '<div class="tm-buoc"><button type="button" data-a="tuy-so" data-cd="' + i + '" data-d="-1" aria-label="Bớt một câu ' + c.vi + '"' + (U.so[i] <= 0 ? ' disabled' : '') + '>−</button><output aria-label="Số câu ' + c.vi + '">' + U.so[i] + '</output><button type="button" data-a="tuy-so" data-cd="' + i + '" data-d="1" aria-label="Thêm một câu ' + c.vi + '"' + (U.so[i] >= 20 ? ' disabled' : '') + '>+</button></div></div>';
    });
    h += '</div><div class="tm-ma"><label for="tmMuc">Mức độ</label><select id="tmMuc">' + [['tron', 'Xen kẽ Cơ bản và Nâng cao'], ['cb', 'Chỉ Cơ bản'], ['nc', 'Chỉ Nâng cao']].map(function (m) { return '<option value="' + m[0] + '"' + (U.muc === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select>' +
      '<button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="2">Mỗi chủ đề 2 câu</button><button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="5">Mỗi chủ đề 5 câu</button><button type="button" class="tm-nut vien" data-a="tuy-deu" data-n="0">Xoá hết</button></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="tuy-bat-dau"' + (tongCau ? '' : ' disabled') + '>' + ic('choi') + (tongCau ? 'Bắt đầu luyện ' + tongCau + ' câu' : 'Hãy chọn ít nhất 1 câu') + '</button></div></section>';
    return h;
  }
  function choiTuy() {
    var U = S.tuy, tongCau = U.so.reduce(function (a, b) { return a + b; }, 0); if (!tongCau) return;
    moChoi({ kieu: 'tuy', de: T.taoTuyChon(U.so, U.muc, hatGiong()), ten: 'Luyện tuỳ chọn', nhan: tongCau + ' CÂU', phu: U.muc === 'cb' ? 'Mức Cơ bản' : U.muc === 'nc' ? 'Mức Nâng cao' : 'Cơ bản và Nâng cao' });
  }

  /* ----- Đề theo năm: em làm trên đề giấy, trang này bấm giờ, ghi đáp án và chấm điểm theo đáp án do người lớn nhập ----- */
  var NAM = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019];
  function namTD(y) { TD.nam[y] = TD.nam[y] || { n: 25, da: [], ls: [] }; return TD.nam[y]; }
  function hangPhieu(i, chon, a, khoa, da) {
    var h = '<div class="tm-hp' + (da != null && da >= 0 && chon >= 0 ? (chon === da ? ' dung' : ' sai') : '') + '"><b>' + (i + 1) + '</b>';
    for (var k = 0; k < 4; k++) h += '<button type="button" class="tm-po' + (chon === k ? ' chon' : '') + (khoa && da === k ? ' dapan' : '') + '" data-a="' + a + '" data-c="' + i + '" data-k="' + k + '"' + (khoa ? ' disabled' : '') + ' aria-pressed="' + (chon === k) + '" aria-label="Câu ' + (i + 1) + ' đáp án ' + 'ABCD'[k] + '">' + 'ABCD'[k] + '</button>';
    return h + '</div>';
  }
  function luoiPhieu(n, tl, a, khoa, da) {
    var h = '<div class="tm-phieu nam5">', p, i;
    for (p = 0; p * 5 < n; p++) { h += '<div class="tm-phan"><h3>Câu ' + (p * 5 + 1) + '–' + Math.min(n, p * 5 + 5) + '</h3>'; for (i = p * 5; i < Math.min(n, p * 5 + 5); i++) h += hangPhieu(i, tl[i] == null ? -1 : tl[i], a, khoa, da ? da[i] : null); h += '</div>'; }
    return h + '</div>';
  }
  function chamNam(tl, da, n) {
    var r = { dung: 0, sai: 0, bo: 0, chuaCo: 0, diem: 0, toiDa: n * T.DIEM_CAU };
    for (var i = 0; i < n; i++) {
      var c = tl[i] == null ? -1 : tl[i], d = da[i] == null ? -1 : da[i];
      if (c < 0) r.bo++; else if (d < 0) r.chuaCo++; else if (c === d) r.dung++; else r.sai++;
    }
    r.diem = r.dung * T.DIEM_CAU; return r;
  }
  function vNam() {
    var N = S.nam, h, d, coDa;
    if (!N) {
      h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Luyện đề theo năm</h2><span class="tm-phu">Làm đề giấy · trang này bấm giờ, ghi đáp án, chấm điểm</span></div>' +
        '<p class="tm-phu">Em làm bài trên đề của năm đã in ra (bản của gia đình, thầy cô hoặc các đề tham khảo ở mục <button type="button" class="tm-lk" data-a="view" data-v="chuan">Đề mẫu & PDF</button>). Trong lúc làm, em bấm đáp án vào phiếu trả lời trên màn hình như khi tô phiếu thi. Hết giờ, hệ thống chấm theo cách tính điểm của vòng loại (mỗi câu đúng ' + T.DIEM_CAU + ' điểm) dựa trên đáp án mà bố mẹ, thầy cô đã nhập. Góc Học Tập không đăng lại nội dung đề chính thức.</p><ol class="tm-chuan tm-mau">';
      NAM.forEach(function (y) {
        d = TD.nam[y]; coDa = d && d.da.filter(function (v) { return v >= 0; }).length; var tot = null;
        if (d) d.ls.forEach(function (x) { if (x.diem != null && (tot == null || x.diem > tot)) tot = x.diem; });
        h += '<li><div><b>Đề TIMO ' + y + ' · lớp 1</b><small>' + (coDa ? 'Đã nhập đáp án ' + coDa + '/' + d.n + ' câu' : 'Chưa nhập đáp án') + (d && d.ls.length ? ' · Đã làm ' + d.ls.length + ' lần' : '') + (tot != null ? ' · Điểm cao nhất <b class="tm-diem-cao">' + tot + '/' + (d.n * T.DIEM_CAU) + '</b>' : '') + '</small></div><div class="tm-mau-nut">' +
          '<button type="button" class="tm-nut xanh" data-a="nam-mo" data-y="' + y + '">Làm bài</button><button type="button" class="tm-nut vien" data-a="nam-key" data-y="' + y + '">' + (coDa ? 'Sửa đáp án' : 'Nhập đáp án') + '</button></div></li>';
      });
      return h + '</ol><p class="tm-phu">Cần phiếu giấy? <a href="/timo-phieu-tra-loi-25.pdf" download>Tải phiếu trả lời 25 câu (PDF)</a>, có sẵn bảng chấm điểm. Muốn làm đề có sẵn câu hỏi trên màn hình, vào <button type="button" class="tm-lk" data-a="view" data-v="thi">Thi thử</button>: đề sinh theo cùng cấu trúc.</p></section>';
    }
    d = namTD(N.y);
    var dau = '<section class="tm-khung"><div class="tm-khung-dau"><h2>Đề TIMO ' + N.y + ' · lớp 1</h2><button type="button" class="tm-nut vien" data-a="nam-thoat">' + ic('lui') + 'Danh sách năm</button></div>';
    var chonSo = '<label for="tmSoCau">Số câu' + (N.che === 'key' ? ' của đề' : '') + '</label><select id="tmSoCau">' + [20, 25, 30].map(function (n) { return '<option value="' + n + '"' + (d.n === n ? ' selected' : '') + '>' + n + ' câu</option>'; }).join('') + '</select>';
    if (N.che === 'key') {
      return dau + '<p class="tm-phu">Dành cho bố mẹ, thầy cô: bấm đáp án đúng của từng câu theo bảng đáp án của đề năm ' + N.y + '. Đáp án lưu theo tài khoản của em và dùng để chấm các lần làm sau. Câu chưa có đáp án sẽ không được tính điểm.</p>' +
        '<div class="tm-ma">' + chonSo + '</div>' + luoiPhieu(d.n, d.da, 'nam-key-da', false, null) + '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="nam-thoat">Lưu đáp án</button></div></section>';
    }
    if (N.che === 'kq') {
      var r = N.kq;
      return dau + '<div class="tm-pkq"><b>' + (r.dung + r.sai === 0 && r.chuaCo ? 'Chưa có đáp án để chấm' : r.diem + '/' + r.toiDa + ' điểm') + '</b><span>Đúng ' + r.dung + ' · Sai ' + r.sai + ' · Bỏ trống ' + r.bo + (r.chuaCo ? ' · ' + r.chuaCo + ' câu chưa có đáp án nên chưa chấm' : '') + ' · Thời gian ' + mmss(N.tg) + '</span></div>' +
        '<p class="tm-phu">Mỗi câu đúng được ' + T.DIEM_CAU + ' điểm; câu sai hoặc bỏ trống không bị trừ. Ô viền xanh là đáp án đúng.</p>' + luoiPhieu(d.n, N.tl, 'x', true, d.da) +
        '<div class="tm-hanh"><button type="button" class="tm-nut cam" data-a="nam-mo" data-y="' + N.y + '">Làm lại</button><button type="button" class="tm-nut vien" data-a="nam-key" data-y="' + N.y + '">' + (r.chuaCo ? 'Nhập đáp án rồi chấm lại' : 'Sửa đáp án') + '</button></div></section>';
    }
    if (N.che === 'lam') {
      var lam = N.tl.filter(function (v) { return v >= 0; }).length;
      return dau + '<div class="tm-pdong"><span class="tm-chip">' + ic('dongho') + '<b id="tmGioNam" role="timer" aria-label="Thời gian còn lại">' + mmss(Math.max(0, Math.round((N.het - Date.now()) / 1000))) + '</b></span><span>Đã trả lời ' + lam + '/' + d.n + ' câu. Bấm lại ô đã chọn để bỏ trống.</span></div>' +
        luoiPhieu(d.n, N.tl, 'nam-da', false, null) + '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="nam-nop">' + (N.xacNhan ? 'Bấm lần nữa để nộp phiếu' : 'Nộp phiếu (' + lam + '/' + d.n + ')') + '</button></div></section>';
    }
    return dau + '<ul class="tm-luat"><li>Chuẩn bị đề năm ' + N.y + ' đã in ra giấy, bút chì và giấy nháp.</li><li>Bấm “Bắt đầu tính giờ”, làm bài trên đề giấy và bấm đáp án vào phiếu trên màn hình.</li><li>Hết giờ hệ thống tự nộp phiếu' + (d.da.some(function (v) { return v >= 0; }) ? ' và chấm điểm theo đáp án đã nhập.' : '. Đề này <b>chưa nhập đáp án</b> nên chưa chấm được; phiếu vẫn được lưu để chấm sau.') + '</li></ul>' +
      '<div class="tm-ma">' + chonSo + '<label for="tmPhut">Thời gian</label><select id="tmPhut">' + [60, 75, 90].map(function (n) { return '<option value="' + n + '"' + (N.phut === n ? ' selected' : '') + '>' + n + ' phút</option>'; }).join('') + '</select></div>' +
      '<div class="tm-hanh"><button type="button" class="tm-nut cam lon" data-a="nam-bat-dau">' + ic('choi') + 'Bắt đầu tính giờ</button><button type="button" class="tm-nut vien" data-a="nam-key" data-y="' + N.y + '">Nhập đáp án</button></div></section>';
  }
  function namNop() {
    var N = S.nam; if (!N || N.che !== 'lam') return;
    var d = namTD(N.y); N.tg = Math.min(N.phut * 60, Math.round((Date.now() - N.batDau) / 1000)); N.kq = chamNam(N.tl, d.da, d.n); N.che = 'kq';
    d.ls.unshift({ t: Date.now(), tl: N.tl.slice(), tg: N.tg, diem: N.kq.dung + N.kq.sai ? N.kq.diem : null }); d.ls = d.ls.slice(0, 10);
    ghiLuot(false); ve(); window.scrollTo(0, 0);
  }
  setInterval(function () {
    var N = S.nam; if (!N || N.che !== 'lam') return;
    var con = Math.max(0, Math.round((N.het - Date.now()) / 1000)), e = document.getElementById('tmGioNam');
    if (e) e.textContent = mmss(con);
    if (con <= 0) namNop();
  }, 1000);

  /* ----- Xem lại bài làm ----- */
  function theCau(q, so, chon) {
    var tt = chon === q.dung ? 'dung' : chon < 0 || chon == null ? 'bo' : 'sai';
    var h = '<article class="tm-cau ' + tt + '" style="--cd:' + CD[q.cd].mau + '"><header><span class="tm-so">Câu ' + so + '</span><span class="tm-nhan">' + CD[q.cd].vi + (q.cao ? ' · Nâng cao' : '') + '</span>' +
      '<span class="tm-kq">' + (tt === 'dung' ? ic('dung') + 'Đúng' : tt === 'bo' ? 'Chưa làm' : ic('sai') + 'Sai') + '</span></header>' +
      '<p class="tm-de">' + esc(q.vi) + '</p>' + (CAI.songNgu ? '<p class="tm-en" lang="en">' + esc(q.en) + '</p>' : '') + (q.hinh ? '<div class="tm-hinh-khung">' + q.hinh + '</div>' : '') +
      '<div class="tm-opts' + (optDai(q) ? ' dai' : '') + '">';
    q.opts.forEach(function (t, k) { h += '<span class="tm-opt' + (k === q.dung ? ' dung' : k === chon ? ' sai' : '') + '"><b>' + 'ABCD'[k] + '</b><span>' + esc(t) + '</span></span>'; });
    return h + '</div><div class="tm-gt"><b>Lời giải.</b> ' + esc(q.gt) + '</div></article>';
  }
  function vXem() {
    var X = S.xem;
    if (!X) return '<section class="tm-khung"><p class="tm-trong">Chưa có bài làm nào để xem lại.</p></section>';
    var h = '<section class="tm-khung"><div class="tm-khung-dau"><h2>' + esc(X.ten) + '</h2><button type="button" class="tm-nut vien" data-a="view" data-v="home">' + ic('lui') + 'Về trang chủ</button></div>' +
      '<p class="tm-phu">Đúng ' + X.dung + '/' + X.de.length + ' câu' + (X.diem != null ? ' · ' + X.diem + ' điểm' : '') + '. Câu sai có khung đỏ, đáp án đúng tô xanh.</p><div class="tm-ds-cau">';
    X.de.forEach(function (q, i) { h += theCau(q, i + 1, X.tl[i]); });
    return h + '</div></section>';
  }

  function vNav() {
    var muc = [['home', 'nha', 'Trang chủ'], ['thi', 'thi', 'Thi thử'], ['in', 'in_', 'Tạo đề'], ['td', 'bieu', 'Tiến độ']];
    return '<nav class="tm-nav-duoi no-print" aria-label="Điều hướng">' + muc.map(function (m) {
      return '<button type="button" class="' + (S.view === m[0] ? 'bat' : '') + '" data-a="view" data-v="' + m[0] + '">' + ic(m[1]) + '<span>' + m[2] + '</span></button>';
    }).join('') + '<button type="button" data-a="bst">' + ic('cup') + '<span>Thành tích</span></button></nav>';
  }
  function ve() {
    var v = S.view;
    app.innerHTML = vSide() + '<div class="tm-chinh">' + (v === 'thi' ? vDau() + vThi() : v === 'in' ? vIn() : v === 'chuan' ? vDau() + vChuan() : v === 'td' ? vDau() + vTd() : v === 'xem' ? vXem() : v === 'nam' ? vDau() + vNam() : v === 'tuy' ? vDau() + vTuy() : vHome()) + '</div>' + vNav();
    document.body.setAttribute('data-view', v);
  }
  function doiView(v, giuCuon) {
    S.view = v;
    try { history.replaceState(null, '', location.pathname + location.search.replace(/[?&]de=\d+/, '') + '#' + HASH[v]); } catch (e) { /* bỏ qua */ }
    ve();
    if (!giuCuon) window.scrollTo(0, 0);
  }
  function docMa(id, md) { var e = document.getElementById(id), n = e ? parseInt(e.value, 10) : NaN; return n >= 1 && n <= 999999 ? n : md; }

  /* ----- Tài khoản học sinh: nút chung TaiKhoanHS (tai-khoan-hs.js) ----- */
  function tkHien() { // thông tin hiển thị trên nút và bảng tài khoản (đọc từ gc_hoc_sinh như các môn khác)
    if (!TK) return null;
    var c = docLS('gc_hoc_sinh', {}) || {};
    return { sdt: TK.sdt, tenHs: TK.tenHs || c.ten || '', gioiTinh: TK.gioiTinh || c.gt || '', tenPh: c.ph || '', email: c.email || '', hanDen: c.han || '', conNgay: c.con };
  }
  function htmlNutTK() {
    var api = window.TaiKhoanHS;
    if (api && api.htmlNutTK) return api.htmlNutTK('tmNutTK', tkHien(), { lop: 'tm-nut-tk' });
    return TK ? '<span class="tm-chip tk"><span class="tm-avt">' + esc((TK.tenHs || 'H').trim().charAt(0).toUpperCase()) + '</span><b>' + esc(TK.tenHs || 'Học sinh') + '</b></span>'
      : '<a class="tm-chip tk" href="/hoc-tap"><span class="tm-avt">K</span><b>Khách</b><em>Đăng nhập</em></a>';
  }
  /* Khách đăng nhập: gộp tiến độ khách trên máy này vào tài khoản rồi tải lại trang để đồng bộ theo tài khoản */
  function gopKhachVao(sdt, pass) {
    try {
      var tien = KHO.slice(0, KHO.length - KHOA.length), moi = BST ? BST.chuanKhoaHS({ sdt: sdt, pass: pass }) : 'khach';
      if (KHOA !== 'khach' || moi === 'khach') return;
      var a = docLS(tien + 'khach', null), b = docLS(tien + moi, null);
      if (!a) return;
      ghiLS(tien + moi, window.DongBoTuDuy ? window.DongBoTuDuy.tron(b || {}, a) : (b || a));
      localStorage.removeItem(tien + 'khach');
    } catch (e) { /* bỏ qua */ }
  }
  function moTaiKhoan() {
    var api = window.TaiKhoanHS;
    if (!api || !api.moDangNhapHS) { location.href = '/hoc-tap'; return; }
    if (!TK) {
      api.moDangNhapHS({ lop: 1, nhe: true, chao: false,
        onThanhCong: function (sdt, pass) { gopKhachVao(sdt, pass); setTimeout(function () { location.reload(); }, 60); } });
      return;
    }
    api.moBangTK({ tk: tkHien(), onDangXuat: function () { setTimeout(function () { location.reload(); }, 60); } });
  }

  /* ================= MÀN CHƠI ================= */
  var G = null, hen = 0, lopChoi = document.createElement('div'), lopHop = document.createElement('div');
  lopChoi.className = 'tm-choi'; lopChoi.id = 'tmChoi'; lopChoi.hidden = true; lopChoi.setAttribute('role', 'dialog'); lopChoi.setAttribute('aria-modal', 'true'); lopChoi.setAttribute('aria-label', 'Màn làm bài');
  lopHop.className = 'tm-hop'; lopHop.id = 'tmHop'; lopHop.hidden = true; lopHop.setAttribute('role', 'dialog'); lopHop.setAttribute('aria-modal', 'true'); lopHop.setAttribute('aria-label', 'Kết quả');
  document.body.appendChild(lopChoi); document.body.appendChild(lopHop);

  function moChoi(g) {
    G = g; G.i = 0; G.tl = []; G.dung = 0; G.khoa = false; G.batDau = Date.now(); G.co = {}; G.hoiThoat = false; G.xacNhan = false;
    for (var i = 0; i < G.de.length; i++) G.tl.push(-1);
    if (G.phut) G.het = Date.now() + G.phut * 60000;
    lopHop.hidden = true; lopChoi.hidden = false; document.body.classList.add('tm-khoa-cuon');
    veChoi(); am('cham');
  }
  function dongChoi() { clearTimeout(hen); G = null; lopChoi.hidden = true; lopChoi.innerHTML = ''; document.body.classList.remove('tm-khoa-cuon'); }
  function choiBai(cd, dg, cao) {
    moChoi({ kieu: 'bai', cd: cd, dg: dg, cao: !!cao, de: T.taoBai(cd, dg, !!cao, hatGiong()), ten: 'Dạng ' + (dg + 1), nhan: cao ? 'NÂNG CAO' : 'CƠ BẢN', phu: DANG[cd][dg].ten });
  }
  function choiKT(cd) { moChoi({ kieu: 'kt', cd: cd, de: T.taoKiemTra(cd, hatGiong()), phut: T.PHUT_KT, ten: 'Kiểm tra', nhan: 'CHỦ ĐỀ ' + (cd + 1), phu: CD[cd].vi }); }
  function choiThi(ma) { S.thiMa = ma; moChoi({ kieu: 'thi', ma: ma, de: T.taoDe(ma), phut: T.PHUT, ten: 'Thi thử', nhan: 'MÃ ĐỀ ' + ma, phu: '25 câu · ' + T.PHUT + ' phút' }); }

  function veChoi() {
    if (!G) return;
    var q = G.de[G.i], n = G.de.length, thi = G.kieu !== 'bai' && G.kieu !== 'tuy', daLam = G.tl.filter(function (v) { return v >= 0; }).length, chon = G.tl[G.i];
    var pt = Math.round((thi ? daLam : G.i + (G.khoa ? 1 : 0)) * 100 / n);
    var h = '<div class="tm-c-sao-nen" aria-hidden="true"></div><div class="tm-c-in" style="--cd:' + CD[q.cd].mau + ';--cd2:' + CD[q.cd].mau2 + '">' +
      '<header class="tm-c-dau"><button type="button" class="tm-c-ve" data-a="thoat" aria-label="Thoát về danh sách">' + ic('lui') + '</button>' +
      '<div class="tm-c-ten"><b>' + esc(G.ten) + '</b><span class="tm-c-muc">' + esc(G.nhan) + '</span><i>' + esc(G.phu) + '</i></div>' +
      (thi ? '<div class="tm-c-diem gio">' + ic('dongho') + '<b id="tmGio" role="timer" aria-label="Thời gian còn lại">' + mmss(Math.max(0, Math.round((G.het - Date.now()) / 1000))) + '</b></div>'
        : '<div class="tm-c-diem"><b>' + G.dung + '</b><span>ĐÚNG</span></div>') + '</header>';
    if (G.hoiThoat) h += '<div class="tm-c-hoi-thoat" role="alert"><span>Thoát bây giờ thì bài này không được tính sao.</span><button type="button" class="tm-nut do" data-a="thoat-that">Thoát</button><button type="button" class="tm-nut xanh" data-a="thoat-huy">Làm tiếp</button></div>';
    h += '<div class="tm-c-thanh" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + (thi ? daLam : G.i) + '"><i style="width:' + pt + '%"></i><span class="tm-c-tau" style="left:' + pt + '%">' + TEN_LUA + '</span></div>' +
      '<div class="tm-c-2cot"><div class="tm-c-trai"><section class="tm-c-hoi"><div class="tm-c-so"><span>CÂU ' + (G.i + 1) + ' TRÊN ' + n + '</span><em>' + CD[q.cd].vi + (q.cao ? ' · Nâng cao' : '') + '</em></div>' +
      '<div class="tm-c-bong"><p class="tm-c-de">' + esc(q.vi) + '</p>' + (CAI.songNgu ? '<p class="tm-c-en" lang="en">' + esc(q.en) + '</p>' : '') + '</div>' +
      (q.hinh ? '<div class="tm-c-hinh">' + q.hinh + '</div>' : '') + '</section><div class="tm-c-da' + (optDai(q) ? ' dai' : '') + '" role="group" aria-label="Các đáp án">';
    q.opts.forEach(function (t, k) {
      var c = 'tm-da';
      if (!thi && G.khoa) { if (k === q.dung) c += ' dung'; else if (k === chon) c += ' sai'; else c += ' mo'; } else if (k === chon) c += ' chon';
      h += '<button type="button" class="' + c + '" data-a="da" data-k="' + k + '"' + (!thi && G.khoa ? ' disabled' : '') + ' aria-pressed="' + (k === chon) + '"><b>' + 'ABCD'[k] + '</b><span>' + esc(t) + '</span></button>';
    });
    h += '</div></div><div class="tm-c-pb" aria-live="polite">';
    if (!thi && !G.khoa) h += '<div class="tm-c-cho"><b>Câu ' + (G.i + 1) + '/' + n + '</b><span>Chọn một đáp án từ A đến D. Lời giải và nút “Câu tiếp theo” sẽ hiện ở khung này.</span></div>';
    if (!thi && G.khoa) {
      var ok = chon === q.dung;
      h += '<div class="tm-c-nx ' + (ok ? 'dung' : 'sai') + '"><b>' + (ok ? ic('dung') + 'Chính xác!' : ic('sai') + 'Chưa đúng. Đáp án đúng là ' + 'ABCD'[q.dung] + '.') + '</b><p>' + esc(q.gt) + '</p></div>' +
        '<button type="button" class="tm-nut cam lon" id="tmTiep" data-a="tiep">' + (G.i + 1 < n ? 'Câu tiếp theo' : 'Xem kết quả') + ic('toi') + '</button>';
    }
    if (thi) {
      h += '<p class="tm-c-meo">Câu sai không bị trừ điểm, nên đừng bỏ trống câu nào. Bấm số câu ở bảng dưới để chuyển nhanh.</p><div class="tm-c-dh"><button type="button" class="tm-nut kinh" data-a="truoc"' + (G.i === 0 ? ' disabled' : '') + '>' + ic('lui') + 'Câu trước</button>' +
        '<button type="button" class="tm-nut kinh' + (G.co[G.i] ? ' bat' : '') + '" data-a="co" aria-pressed="' + !!G.co[G.i] + '">' + ic('co') + 'Xem lại sau</button>' +
        '<button type="button" class="tm-nut kinh" data-a="sau"' + (G.i === n - 1 ? ' disabled' : '') + '>Câu sau' + ic('toi') + '</button></div>' +
        '<div class="tm-c-o" aria-label="Bảng câu hỏi">' + G.de.map(function (x, i) {
          return '<button type="button" class="' + (G.tl[i] >= 0 ? 'xong' : '') + (G.co[i] ? ' co' : '') + (i === G.i ? ' day' : '') + '" style="--cd:' + CD[x.cd].mau2 + '" data-a="toi" data-c="' + i + '" aria-label="Câu ' + (i + 1) + (G.tl[i] >= 0 ? ', đã làm' : ', chưa làm') + '">' + (i + 1) + '</button>';
        }).join('') + '</div><button type="button" class="tm-nut cam lon" data-a="nop">' + (G.xacNhan ? (n - daLam ? 'Còn ' + (n - daLam) + ' câu chưa làm – bấm lần nữa để nộp' : 'Bấm lần nữa để nộp bài') : 'Nộp bài (' + daLam + '/' + n + ')') + '</button>';
    }
    lopChoi.innerHTML = h + '</div></div></div>';
  }
  function chonDa(k, nut) {
    var q = G.de[G.i];
    if (G.kieu !== 'bai' && G.kieu !== 'tuy') { G.tl[G.i] = k; G.xacNhan = false; am('cham'); veChoi(); return; }
    if (G.khoa) return;
    G.khoa = true; G.tl[G.i] = k;
    var ok = k === q.dung;
    if (ok) { G.dung++; am('dung'); } else { am('sai'); var g = fx(); if (g && !GIAM) try { g.vibrate(40); } catch (e) { /* bỏ qua */ } }
    veChoi();
    if (ok) khen(lopChoi.querySelector('.tm-da.dung'));
    var t = document.getElementById('tmTiep');
    if (t) { t.focus({ preventScroll: true }); if (!ok) t.scrollIntoView({ block: 'nearest', behavior: GIAM ? 'auto' : 'smooth' }); }
  }
  function tiepCau() {
    if (!G) return;
    if (G.i + 1 < G.de.length) { G.i++; G.khoa = false; veChoi(); lopChoi.scrollTop = 0; } else ketThuc();
  }
  setInterval(function () {
    if (!G || !G.het) return;
    var con = Math.max(0, Math.round((G.het - Date.now()) / 1000)), e = document.getElementById('tmGio');
    if (e) { e.textContent = mmss(con); e.parentNode.classList.toggle('gap', con < 60); }
    if (con <= 0) ketThuc();
  }, 1000);
  window.addEventListener('beforeunload', function (e) { if ((G && G.kieu !== 'bai' && G.kieu !== 'tuy') || (S.nam && S.nam.che === 'lam')) { e.preventDefault(); e.returnValue = ''; } });

  /* ----- Chấm bài, cộng sao ----- */
  function ketThuc() {
    if (!G) return;
    var g = G, n = g.de.length, dung = 0, cd = [0, 0, 0, 0, 0], saoMoi, saoCu = 0, kyLuc = false, diem = null, k;
    g.de.forEach(function (q, i) { if (g.tl[i] === q.dung) { dung++; cd[q.cd]++; } var d = TD.dung[CD[q.cd].ma] || [0, 0]; if (g.tl[i] === q.dung) d[0]++; d[1]++; TD.dung[CD[q.cd].ma] = d; });
    var tg = Math.round((Date.now() - g.batDau) / 1000);
    if (g.kieu === 'tuy') { saoMoi = T.saoTheoDung(dung, n); saoCu = saoMoi; }
    else if (g.kieu === 'bai') {
      saoMoi = T.saoTheoDung(dung, n); k = kBai(g.cd, g.dg);
      var s = saoBai(g.cd, g.dg), m = g.cao ? 1 : 0; saoCu = s[m];
      if (saoMoi > s[m]) { s[m] = saoMoi; TD.bai[k] = s; }
    } else if (g.kieu === 'kt') {
      saoMoi = T.saoTheoDung(dung, n); diem = dung; k = CD[g.cd].ma; saoCu = TD.kt[k] || 0;
      if (saoMoi > saoCu) TD.kt[k] = saoMoi;
      if (TD.ktDiem[k] == null || dung > TD.ktDiem[k]) { kyLuc = TD.ktDiem[k] != null; TD.ktDiem[k] = dung; }
    } else {
      diem = dung * T.DIEM_CAU; saoMoi = diem >= 90 ? 3 : diem >= 70 ? 2 : diem >= 50 ? 1 : 0; saoCu = TD.thi.sao || 0;
      TD.thi.so = (TD.thi.so || 0) + 1; if (diem >= 50) TD.thi.qua = (TD.thi.qua || 0) + 1;
      if (saoMoi > saoCu) TD.thi.sao = saoMoi;
      if (diem > (TD.thi.diem || 0)) { kyLuc = TD.thi.so > 1; TD.thi.diem = diem; }
      TD.ls.unshift({ t: Date.now(), ma: g.ma, dung: dung, diem: diem, sao: saoMoi, tg: Math.min(T.PHUT * 60, tg), cd: cd });
      TD.ls = TD.ls.slice(0, 30);
    }
    ghiLuot(dung === n);
    S.xem = { ten: g.kieu === 'tuy' ? 'Xem lại: Luyện tuỳ chọn ' + n + ' câu' : g.kieu === 'bai' ? 'Xem lại: ' + g.ten + '. ' + g.phu + (g.cao ? ' (Nâng cao)' : '') : g.kieu === 'kt' ? 'Xem lại: Kiểm tra ' + g.phu : 'Xem lại: Thi thử mã đề ' + g.ma, de: g.de, tl: g.tl, dung: dung, diem: g.kieu === 'thi' ? diem : null };
    dongChoi();
    ve();
    moHop({ g: g, dung: dung, n: n, sao: saoMoi, them: Math.max(0, saoMoi - saoCu), diem: diem, kyLuc: kyLuc, cd: cd, tg: tg });
    setTimeout(function () { capNhatBST(false); ve(); }, GIAM ? 300 : 1900);
  }
  function moHop(r) {
    var g = r.g, bai = g.kieu === 'bai', td = r.sao === 3 ? 'Tuyệt vời!' : r.sao === 2 ? 'Làm tốt lắm!' : r.sao === 1 ? 'Cố lên, sắp giỏi rồi!' : 'Xong rồi';
    var loi = r.sao === 3 ? (r.dung === r.n ? 'Em làm đúng tất cả các câu.' : 'Em đã nắm chắc dạng bài này.') : r.sao === 2 ? 'Thêm một chút nữa là đủ 3 sao.' : r.sao === 1 ? 'Xem lại lời giải các câu sai rồi thử lại nhé.' : 'Chưa có sao nào. Đừng lo, xem lời giải rồi làm lại là sẽ quen.';
    var h = '<div class="tm-hop-in"><div class="tm-hop-bieu' + (r.sao === 3 ? ' sang' : '') + '">' + (r.sao >= 2 ? '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 12H8c0 9 4.500 14 10 15M47 12h9c0 9-4.500 14-10 15" fill="none" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/><path d="M17 8h30v15c0 10-6.500 17-15 17s-15-7-15-17z" fill="#fbbf24" stroke="#d97706" stroke-width="2"/><path d="M32 40v8" stroke="#d97706" stroke-width="5"/><rect x="20" y="48" width="24" height="7" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="1.500"/><path d="M32 14l2.600 5.300 5.800.800-4.200 4.100 1 5.800-5.200-2.800-5.200 2.800 1-5.800-4.200-4.100 5.800-.800z" fill="#fff7d6"/></svg>' : TEN_LUA) + '</div>' +
      '<h2>' + td + '</h2><div class="tm-hop-sao" role="img" aria-label="' + r.sao + ' trên 3 sao">' + [1, 2, 3].map(function (i) { return sao(r.sao >= i, 's' + i); }).join('') + '</div>' +
      '<p class="tm-hop-kq">Đúng <b>' + r.dung + '/' + r.n + '</b> câu' + (r.diem != null ? ' · Điểm <b>' + r.diem + (g.kieu === 'kt' ? '/10' : '/100') + '</b>' : '') + (g.kieu !== 'bai' ? ' · ' + mmss(r.tg) : '') + '</p><p class="tm-hop-loi">' + loi + '</p>' +
      (r.them || r.kyLuc ? '<p class="tm-hop-moi">' + (r.them ? '+' + r.them + ' ngôi sao mới' : '') + (r.them && r.kyLuc ? ' · ' : '') + (r.kyLuc ? 'Kỷ lục mới!' : '') + '</p>' : '');
    if (g.kieu === 'tuy') {
      h += '<div class="tm-hop-cd">' + CD.map(function (c, i) { var tg_ = g.de.filter(function (q) { return q.cd === i; }).length; return tg_ ? '<div style="--cd:' + c.mau + '"><span>' + c.vi + '</span><span class="tm-thanh"><span style="width:' + Math.round(r.cd[i] * 100 / tg_) + '%"></span></span><b>' + r.cd[i] + '/' + tg_ + '</b></div>' : ''; }).join('') + '</div>';
    }
    if (g.kieu === 'thi') {
      h += '<div class="tm-hop-cd">' + CD.map(function (c, i) { return '<div style="--cd:' + c.mau + '"><span>' + c.vi + '</span><span class="tm-thanh"><span style="width:' + r.cd[i] * 20 + '%"></span></span><b>' + r.cd[i] + '/5</b></div>'; }).join('') + '</div>';
    }
    h += '<div class="tm-hop-nut">';
    if (g.kieu === 'tuy') h += '<button type="button" class="tm-nut cam lon" data-a="tuy-bat-dau">Luyện bộ câu khác</button><button type="button" class="tm-nut xanh" data-a="view" data-v="tuy">Đổi số câu</button>';
    else if (bai) {
      var tiepDg = g.dg + 1 < 7 ? { cd: g.cd, dg: g.dg + 1 } : (g.cd + 1 < CD.length ? { cd: g.cd + 1, dg: 0 } : null);
      if (r.sao < 3) h += '<button type="button" class="tm-nut cam lon" data-a="choi" data-cd="' + g.cd + '" data-dg="' + g.dg + '" data-cao="' + (g.cao ? 1 : 0) + '">Làm lại để đủ 3 sao</button>';
      if (!g.cao && r.sao >= 2) h += '<button type="button" class="tm-nut ' + (r.sao === 3 ? 'cam lon' : 'xanh') + '" data-a="choi" data-cd="' + g.cd + '" data-dg="' + g.dg + '" data-cao="1">Thử mức Nâng cao</button>';
      if (g.dg === 6 && !g.cao) h += '<button type="button" class="tm-nut vang" data-a="kt" data-cd="' + g.cd + '">Kiểm tra chủ đề ' + (g.cd + 1) + '</button>';
      if (tiepDg) h += '<button type="button" class="tm-nut xanh" data-a="choi" data-cd="' + tiepDg.cd + '" data-dg="' + tiepDg.dg + '" data-cao="' + (g.cao ? 1 : 0) + '">Sang dạng tiếp theo</button>';
    } else if (g.kieu === 'kt') h += '<button type="button" class="tm-nut ' + (r.sao < 3 ? 'cam lon' : 'xanh') + '" data-a="kt" data-cd="' + g.cd + '">Kiểm tra lại với đề mới</button>';
    else h += '<button type="button" class="tm-nut cam lon" data-a="thi-moi">Thi đề khác</button><button type="button" class="tm-nut xanh" data-a="in-ma-hop" data-ma="' + g.ma + '">In đề này</button>';
    h += '<button type="button" class="tm-nut xanh" data-a="xem">Xem lời giải từng câu</button><button type="button" class="tm-nut vien" data-a="dong-hop">Về danh sách</button></div></div>';
    lopHop.innerHTML = h; lopHop.hidden = false; document.body.classList.add('tm-khoa-cuon');
    var b = lopHop.querySelector('.tm-nut'); if (b) b.focus({ preventScroll: true });
    if (!GIAM) for (var i = 0; i < r.sao; i++) (function (k) { setTimeout(function () { am('sao', k); }, 420 + k * 330); })(i);
    if (r.sao === 3) setTimeout(function () { am('cup'); }, GIAM ? 0 : 1450);
  }
  function dongHop() { lopHop.hidden = true; lopHop.innerHTML = ''; if (!G) document.body.classList.remove('tm-khoa-cuon'); }

  /* ================= SỰ KIỆN ================= */
  function xuLy(ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a'), cd = +b.getAttribute('data-cd'), e;
    switch (a) {
      case 'view':
        var v = b.getAttribute('data-v');
        dongHop();
        if (v === 'ct') { S.tab = 'ct'; doiView('home', true); e = document.getElementById('tmCT'); if (e) e.scrollIntoView({ behavior: GIAM ? 'auto' : 'smooth', block: 'start' }); }
        else doiView(v);
        break;
      case 'tab': S.tab = b.getAttribute('data-t'); ve(); e = document.getElementById('tmCT'); if (e && ev.target.closest('.tm-khung-dau')) e.scrollIntoView({ block: 'nearest' }); break;
      case 'mo': S.mo[cd] = !S.mo[cd]; ve(); break;
      case 'luyen-cd': S.tab = 'ct'; S.mo = {}; S.mo[cd] = true; doiView('home', true); e = app.querySelectorAll('.tm-cd')[cd]; if (e) e.scrollIntoView({ behavior: GIAM ? 'auto' : 'smooth', block: 'start' }); break;
      case 'yt': var k = b.getAttribute('data-k'); TD.yt[k] = !TD.yt[k]; if (!TD.yt[k]) delete TD.yt[k]; TD.tYt = Date.now(); luu(); am('cham'); ve(); break;
      case 'bst': if (BST) { capNhatBST(true); try { BST.mo(); } catch (x) { /* bỏ qua */ } } else doiView('td'); break;
      case 'am': CAI.am = !CAI.am; ghiLS('timo1_cai_dat_v1', CAI); ve(); am('cham'); break;
      case 'choi': dongHop(); choiBai(cd, +b.getAttribute('data-dg'), b.getAttribute('data-cao') === '1'); break;
      case 'kt': dongHop(); choiKT(cd); break;
      case 'ma-moi': S.thiMa = maMoi(); ve(); break;
      case 'thi-bat-dau': choiThi(docMa('tmMa', S.thiMa)); break;
      case 'thi-moi': dongHop(); S.thiMa = maMoi(); doiView('thi'); break;
      case 'lam-lai': S.thiMa = +b.getAttribute('data-ma'); doiView('thi'); break;
      case 'in-ma': S.in_.ma = docMa('tmMa', S.thiMa); doiView('in'); break;
      case 'in-ma-hop': dongHop(); S.in_.ma = +b.getAttribute('data-ma'); doiView('in'); break;
      case 'in-moi': S.in_.ma = maMoi(); ve(); break;
      case 'in': window.print(); break;
      case 'tai': taiTep(); break;
      case 'xem': dongHop(); doiView('xem'); break;
      case 'dong-hop': dongHop(); break;
      case 'tuy-so': S.tuy.so[cd] = Math.max(0, Math.min(20, S.tuy.so[cd] + (+b.getAttribute('data-d')))); ve(); break;
      case 'tuy-deu': S.tuy.so = CD.map(function () { return +b.getAttribute('data-n'); }); ve(); break;
      case 'tuy-bat-dau': dongHop(); choiTuy(); break;
      case 'nam-mo': S.nam = { y: +b.getAttribute('data-y'), che: 'san', phut: T.PHUT }; namTD(S.nam.y); ve(); window.scrollTo(0, 0); break;
      case 'nam-key': S.nam = { y: +b.getAttribute('data-y'), che: 'key' }; namTD(S.nam.y); ve(); window.scrollTo(0, 0); break;
      case 'nam-key-da': e = namTD(S.nam.y); cd = +b.getAttribute('data-c'); e.da[cd] = e.da[cd] === +b.getAttribute('data-k') ? -1 : +b.getAttribute('data-k'); luu(); ve(); break;
      case 'nam-bat-dau': e = namTD(S.nam.y); S.nam.tl = []; for (cd = 0; cd < e.n; cd++) S.nam.tl.push(-1); S.nam.che = 'lam'; S.nam.batDau = Date.now(); S.nam.het = Date.now() + S.nam.phut * 60000; am('cham'); ve(); break;
      case 'nam-da': if (S.nam && S.nam.che === 'lam') { cd = +b.getAttribute('data-c'); S.nam.tl[cd] = S.nam.tl[cd] === +b.getAttribute('data-k') ? -1 : +b.getAttribute('data-k'); S.nam.xacNhan = false; ve(); } break;
      case 'nam-nop': if (S.nam.xacNhan) namNop(); else { S.nam.xacNhan = true; ve(); } break;
      case 'nam-thoat': luu(); S.nam = null; ve(); window.scrollTo(0, 0); break;
      /* --- trong màn chơi --- */
      case 'da': if (G) chonDa(+b.getAttribute('data-k'), b); break;
      case 'tiep': tiepCau(); break;
      case 'truoc': if (G && G.i > 0) { G.i--; veChoi(); } break;
      case 'sau': if (G && G.i < G.de.length - 1) { G.i++; veChoi(); } break;
      case 'toi': if (G) { G.i = +b.getAttribute('data-c'); veChoi(); lopChoi.scrollTop = 0; } break;
      case 'co': if (G) { G.co[G.i] = !G.co[G.i]; veChoi(); } break;
      case 'nop': if (G) { if (G.xacNhan) ketThuc(); else { G.xacNhan = true; veChoi(); } } break;
      case 'thoat': if (G) { if (G.tl.some(function (x) { return x >= 0; })) { G.hoiThoat = true; veChoi(); lopChoi.scrollTop = 0; } else dongChoi(); } break;
      case 'thoat-that': dongChoi(); break;
      case 'thoat-huy': if (G) { G.hoiThoat = false; veChoi(); } break;
    }
  }
  app.addEventListener('click', xuLy);
  app.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#tmNutTK, [data-a="dang-nhap"]')) moTaiKhoan(); }); lopChoi.addEventListener('click', xuLy); lopHop.addEventListener('click', xuLy);
  app.addEventListener('keydown', function (ev) {
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.getAttribute('role') === 'button' && ev.target.getAttribute('data-a')) { ev.preventDefault(); ev.target.click(); }
  });
  function bstDangMo() {
    var le = document.getElementById('bstLeMoKhoa'), hop = document.getElementById('bstLopModal');
    return !!((le && le.classList.contains('hien')) || (hop && hop.classList.contains('mo')));
  }
  document.addEventListener('keydown', function (ev) {
    if (bstDangMo()) return; // lễ mở khoá / hộp Bộ sưu tập đang mở thì để mô-đun đó xử lý phím
    if (G && !lopChoi.hidden && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      var k = 'abcd'.indexOf(ev.key.toLowerCase()); if (k < 0) k = '1234'.indexOf(ev.key);
      if (k >= 0 && ev.key.length === 1 && !((G.kieu === 'bai' || G.kieu === 'tuy') && G.khoa)) { ev.preventDefault(); chonDa(k); }
      else if (ev.key === 'Escape') { var t = lopChoi.querySelector('[data-a="thoat"]'); if (t) t.click(); }
    } else if (!lopHop.hidden && ev.key === 'Escape') dongHop();
  });
  app.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'tmSongNgu') { CAI.songNgu = t.checked; ghiLS('timo1_cai_dat_v1', CAI); ve(); }
    else if (t.id === 'tmInDa') { S.in_.dapAn = t.checked; ve(); }
    else if (t.id === 'tmInPh') { S.in_.phieu = t.checked; ve(); }
    else if (t.id === 'tmMuc') { S.tuy.muc = t.value; }
    else if (t.id === 'tmSoCau' && S.nam) { var dn = namTD(S.nam.y); dn.n = +t.value; dn.da = dn.da.slice(0, dn.n); luu(); ve(); }
    else if (t.id === 'tmPhut' && S.nam) { S.nam.phut = +t.value; }
    else if (t.id === 'tmInLg') { S.in_.loiGiai = t.checked; ve(); }
    else if (t.id === 'tmInMa') { S.in_.ma = docMa('tmInMa', S.in_.ma); ve(); }
    else if (t.id === 'tmMa') { S.thiMa = docMa('tmMa', S.thiMa); }
  });
  window.addEventListener('hashchange', function () {
    var v = VIEW[location.hash.replace('#', '')];
    if (v && v !== S.view && !G) { S.view = v; ve(); }
  });

  /* ---------- Khởi động ---------- */
  var m = /[?&]de=(\d{1,6})/.exec(location.search), hv = VIEW[location.hash.replace('#', '')];
  if (m) { S.thiMa = +m[1]; S.view = 'thi'; } else if (hv && hv !== 'xem') S.view = hv;
  capNhatBST(true);
  ve();
  DA_VE = true;
})();
